import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export type CachePersist = 'repo' | 'ephemeral';

export const CACHE_TTL = {
  HOURS_12: 12 * 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
  WEEK: 7 * 24 * 60 * 60 * 1000,
  MONTH: 30 * 24 * 60 * 60 * 1000,
  QUARTER: 90 * 24 * 60 * 60 * 1000,
} as const;

export interface CachedFetchOptions {
  /** 캐시 네임스페이스 (저장 파일명: `<namespace>.json`) */
  namespace: string;
  /** 네임스페이스 내 고유 캐시 키 */
  key: string;
  /** 유효 기간(ms). 기본 30일. 0 이하이면 만료 없음 */
  ttlMs?: number;
  /**
   * 저장 위치:
   * - `'repo'`: `src/data/meta-cache/<namespace>.json` (Git 추적 대상, 불변·저빈도 메타데이터 권장)
   * - `'ephemeral'`: `node_modules/.cache/blog-meta/<namespace>.json` (Git 미추적, 주가·스타 등 변동 데이터 권장)
   */
  persist?: CachePersist;
  /** `null` 반환 시에도 디스크에 저장할지 여부 (기본 `false` — 일시적 장애가 유효 캐시를 덮어쓰지 않도록 보호) */
  cacheNull?: boolean;
}

interface DiskCacheEntry {
  fetchedAt: number;
  value: unknown;
}

type DiskCacheStore = Record<string, DiskCacheEntry>;

interface NamespaceState {
  persist: CachePersist;
  store: DiskCacheStore;
  dirty: boolean;
}

interface GlobalBuildCacheState {
  inflight: Map<string, Promise<unknown>>;
  namespaces: Map<string, NamespaceState>;
  flushTimer: ReturnType<typeof setTimeout> | null;
  exitHooked: boolean;
}

const g = globalThis as unknown as {
  __blogBuildCacheState?: GlobalBuildCacheState;
};

const state: GlobalBuildCacheState = (g.__blogBuildCacheState ??= {
  inflight: new Map(),
  namespaces: new Map(),
  flushTimer: null,
  exitHooked: false,
});

function getCacheDir(persist: CachePersist): string {
  if (persist === 'repo') {
    return join(process.cwd(), 'src', 'data', 'meta-cache');
  }
  return (
    process.env.BUILD_META_CACHE_DIR ||
    join(process.cwd(), 'node_modules', '.cache', 'blog-meta')
  );
}

function getNamespaceFilePath(namespace: string, persist: CachePersist): string {
  const safeName = namespace.replace(/[^a-zA-Z0-9._-]/g, '_');
  return join(getCacheDir(persist), `${safeName}.json`);
}

function shouldForceRefresh(namespace: string): boolean {
  const raw = process.env.BUILD_CACHE_REFRESH?.trim();
  if (!raw) return false;
  if (raw === '1' || raw.toLowerCase() === 'true' || raw === '*') return true;
  return raw
    .split(',')
    .map((s) => s.trim())
    .includes(namespace);
}

function loadNamespace(namespace: string, persist: CachePersist): NamespaceState {
  const mapKey = `${persist}:${namespace}`;
  const existing = state.namespaces.get(mapKey);
  if (existing) return existing;

  let store: DiskCacheStore = {};
  const filePath = getNamespaceFilePath(namespace, persist);
  try {
    const raw = readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      store = parsed as DiskCacheStore;
    }
  } catch {
    // 최초 실행이거나 손상된 캐시 파일이면 빈 스토어로 시작
  }

  const nsState: NamespaceState = { persist, store, dirty: false };
  state.namespaces.set(mapKey, nsState);
  return nsState;
}

function flushNamespace(namespace: string, nsState: NamespaceState): void {
  if (!nsState.dirty) return;
  const dir = getCacheDir(nsState.persist);
  const filePath = getNamespaceFilePath(namespace, nsState.persist);

  try {
    mkdirSync(dir, { recursive: true });
    // Git diff 안정성을 위해 키를 알파벳 순으로 정렬해 직렬화
    const sorted: DiskCacheStore = {};
    for (const k of Object.keys(nsState.store).sort()) {
      sorted[k] = nsState.store[k];
    }
    writeFileSync(filePath, `${JSON.stringify(sorted, null, 2)}\n`, 'utf-8');
    nsState.dirty = false;
  } catch {
    // 읽기 전용 환경 등 디스크 기록 불가 시 빌드 실패를 유발하지 않음
  }
}

export function flushAllBuildCaches(): void {
  if (state.flushTimer) {
    clearTimeout(state.flushTimer);
    state.flushTimer = null;
  }
  for (const [mapKey, nsState] of state.namespaces.entries()) {
    if (!nsState.dirty) continue;
    const colonIdx = mapKey.indexOf(':');
    const namespace = colonIdx === -1 ? mapKey : mapKey.slice(colonIdx + 1);
    flushNamespace(namespace, nsState);
  }
}

function scheduleFlush(): void {
  if (!state.exitHooked) {
    state.exitHooked = true;
    process.once('beforeExit', flushAllBuildCaches);
    process.once('exit', flushAllBuildCaches);
  }
  if (state.flushTimer) return;
  state.flushTimer = setTimeout(() => {
    state.flushTimer = null;
    flushAllBuildCaches();
  }, 250);
  state.flushTimer.unref?.();
}

/**
 * 빌드 타임 외부 API/메타데이터 조회용 공통 캐시 래퍼.
 *
 * 동작 순서:
 * 1. 동일 빌드 내 중복 요청은 인메모리 Promise로 병합(dedupe)
 * 2. 디스크 캐시에 TTL 내 유효 데이터가 있으면 네트워크 호출 없이 즉시 반환
 * 3. 캐시 미스 또는 TTL 만료 시 `fetcher()` 실행 후 성공 결과를 디스크에 배치 저장
 * 4. `fetcher()` 실패·`null` 반환 시 만료된(stale) 캐시가 있으면 폴백 반환해 카드 깨짐 방지
 */
export async function cachedFetch<T>(
  options: CachedFetchOptions,
  fetcher: () => Promise<T | null | undefined>,
): Promise<T | null> {
  const {
    namespace,
    key,
    ttlMs = CACHE_TTL.MONTH,
    persist = 'ephemeral',
    cacheNull = false,
  } = options;

  const inflightKey = `${persist}:${namespace}:${key}`;
  const existingPromise = state.inflight.get(inflightKey);
  if (existingPromise) {
    return existingPromise as Promise<T | null>;
  }

  const task = (async (): Promise<T | null> => {
    const nsState = loadNamespace(namespace, persist);
    const cached = Object.prototype.hasOwnProperty.call(nsState.store, key)
      ? nsState.store[key]
      : undefined;

    const forceRefresh = shouldForceRefresh(namespace);
    const isFresh =
      cached !== undefined &&
      !forceRefresh &&
      (ttlMs <= 0 || Date.now() - cached.fetchedAt < ttlMs);

    if (isFresh) {
      return (cached.value as T | null) ?? null;
    }

    let fetched: T | null | undefined = null;
    try {
      fetched = await fetcher();
    } catch {
      fetched = null;
    }

    if (fetched !== null && fetched !== undefined) {
      nsState.store[key] = { fetchedAt: Date.now(), value: fetched };
      nsState.dirty = true;
      scheduleFlush();
      return fetched;
    }

    // 네트워크 실패·레이트리밋 시 만료된(stale) 유효 캐시가 있으면 그대로 폴백
    if (cached !== undefined && cached.value !== null && cached.value !== undefined) {
      return cached.value as T;
    }

    if (cacheNull) {
      nsState.store[key] = { fetchedAt: Date.now(), value: null };
      nsState.dirty = true;
      scheduleFlush();
    }

    return null;
  })();

  state.inflight.set(inflightKey, task);
  return task;
}
