// @ts-check
/**
 * 폴백 썸네일(brand/fallback-*) 사용 포스트 및 재생성 대기 프롬프트 큐 검증·조회 스크립트.
 *
 * SSOT 큐 파일: src/data/fallback-images.json
 *
 * 사용법:
 *   pnpm check:fallbacks             # 대기 목록 출력 + 실제 포스트와 정합성 대조
 *   pnpm check:fallbacks --prompts   # 각 항목의 원본 재생성 프롬프트 전문 함께 출력
 *   pnpm check:fallbacks --json      # 에이전트/자동화용 JSON 출력
 *   pnpm check:fallbacks --strict    # 미등록(UNTRACKED) 또는 잔여(STALE) 항목 발견 시 exit 1
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const QUEUE_PATH = join(ROOT, 'src', 'data', 'fallback-images.json');
const CONTENT_DIR = join(ROOT, 'src', 'content');

const FALLBACK_URL_RE = /brand\/fallback-(life|money|culture|tools|dev)\b/;

/**
 * 디렉터리를 재귀 순회하며 모든 .md / .mdx 파일을 수집한다.
 * @param {string} dir
 * @param {string[]} out
 * @returns {string[]}
 */
function walkContentFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  for (const entry of entries) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkContentFiles(abs, out);
    } else if (entry.isFile() && /\.(mdx|md)$/.test(entry.name)) {
      out.push(abs);
    }
  }
  return out;
}

/**
 * 포스트 파일에서 frontmatter의 thumbnail 및 title을 간단히 추출한다.
 * @param {string} absPath
 */
function parseFrontmatterMeta(absPath) {
  const raw = readFileSync(absPath, 'utf8');
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = fmMatch ? fmMatch[1] : '';
  const thumbMatch = fm.match(/^thumbnail:\s*["']?([^"'\r\n]+)["']?/m);
  const titleMatch = fm.match(/^title:\s*["']?(.+?)["']?\s*$/m);
  const hasBodyFallback = FALLBACK_URL_RE.test(raw);
  return {
    thumbnail: thumbMatch ? thumbMatch[1].trim() : null,
    title: titleMatch ? titleMatch[1].trim() : '(제목 없음)',
    usesFallback:
      (thumbMatch ? FALLBACK_URL_RE.test(thumbMatch[1]) : false) || hasBodyFallback,
  };
}

/**
 * 큐 파일을 로드하고 필수 필드를 검증한다.
 */
function loadQueue() {
  if (!existsSync(QUEUE_PATH)) {
    throw new Error(`큐 파일이 없습니다: ${relative(ROOT, QUEUE_PATH)}`);
  }
  const parsed = JSON.parse(readFileSync(QUEUE_PATH, 'utf8'));
  if (!parsed || !Array.isArray(parsed.items)) {
    throw new Error('src/data/fallback-images.json 형식이 올바르지 않습니다 ("items" 배열 필요).');
  }
  return parsed.items;
}

function main() {
  const args = new Set(process.argv.slice(2));
  const showPrompts = args.has('--prompts');
  const asJson = args.has('--json');
  const strict = args.has('--strict');

  const items = loadQueue();
  const contentFiles = walkContentFiles(CONTENT_DIR);

  /** @type {Map<string, { thumbnail: string | null, title: string }>} */
  const actualFallbackPosts = new Map();
  for (const abs of contentFiles) {
    const meta = parseFrontmatterMeta(abs);
    if (meta.usesFallback) {
      actualFallbackPosts.set(relative(ROOT, abs), {
        thumbnail: meta.thumbnail,
        title: meta.title,
      });
    }
  }

  /** @type {Set<string>} */
  const trackedPostPaths = new Set();
  /** @type {Array<{ id: string, postPath: string, reason: string }>} */
  const staleItems = [];
  /** @type {Array<{ id: string, missingFields: string[] }>} */
  const invalidItems = [];

  const requiredFields = [
    'id',
    'postPath',
    'section',
    'year',
    'slug',
    'slot',
    'targetFolder',
    'targetPublicId',
    'prompt',
  ];

  for (const item of items) {
    const missingFields = requiredFields.filter(
      (f) => typeof item[f] !== 'string' || item[f].trim().length === 0,
    );
    if (missingFields.length > 0) {
      invalidItems.push({ id: item.id || '(no-id)', missingFields });
    }

    const allPaths = [
      item.postPath,
      ...(Array.isArray(item.pairedPostPaths) ? item.pairedPostPaths : []),
    ].filter(Boolean);

    for (const p of allPaths) trackedPostPaths.add(p);

    const absMain = join(ROOT, item.postPath || '');
    if (!existsSync(absMain)) {
      staleItems.push({
        id: item.id,
        postPath: item.postPath,
        reason: '포스트 파일이 존재하지 않음',
      });
    } else if (!actualFallbackPosts.has(item.postPath)) {
      staleItems.push({
        id: item.id,
        postPath: item.postPath,
        reason: '포스트에서 더 이상 brand/fallback-*을 사용하지 않음 (이미 교체 완료됨)',
      });
    }
  }

  /** @type {Array<{ postPath: string, title: string, thumbnail: string | null }>} */
  const untrackedPosts = [];
  for (const [postPath, meta] of actualFallbackPosts.entries()) {
    if (!trackedPostPaths.has(postPath)) {
      untrackedPosts.push({ postPath, ...meta });
    }
  }

  const hasIssues =
    invalidItems.length > 0 || staleItems.length > 0 || untrackedPosts.length > 0;

  if (asJson) {
    console.log(
      JSON.stringify(
        {
          queuePath: relative(ROOT, QUEUE_PATH),
          pendingCount: items.length,
          items,
          untrackedPosts,
          staleItems,
          invalidItems,
        },
        null,
        2,
      ),
    );
    if (strict && hasIssues) process.exit(1);
    return;
  }

  console.log(`=== 폴백 이미지 재생성 대기 큐 (${items.length}건) ===`);
  if (items.length === 0) {
    console.log('현재 재생성 대기 중인 폴백 이미지가 없습니다.');
  } else {
    items.forEach((item, idx) => {
      const paired =
        Array.isArray(item.pairedPostPaths) && item.pairedPostPaths.length > 0
          ? ` (+ ${item.pairedPostPaths.join(', ')})`
          : '';
      console.log(
        `\n[${idx + 1}] ${item.id} (${item.createdAt || '날짜 미기재'})`,
      );
      console.log(`    포스트  : ${item.postPath}${paired}`);
      console.log(`    제목    : ${item.title || '(제목 없음)'}`);
      console.log(`    대상 ID : ${item.targetFolder}/${item.targetPublicId} (${item.aspectRatio || '16:9'})`);
      console.log(`    사유    : ${item.reason || '(사유 미기재)'}`);
      if (showPrompts) {
        console.log('    프롬프트:');
        for (const line of String(item.prompt).split('\n')) {
          console.log(`      ${line}`);
        }
      }
    });
  }

  if (untrackedPosts.length > 0) {
    console.log(`\n[WARN] 큐에 미등록된 폴백 이미지 포스트 (${untrackedPosts.length}건):`);
    for (const u of untrackedPosts) {
      console.log(`  - ${u.postPath} (${u.thumbnail || 'body'}) — src/data/fallback-images.json에 등록 필요`);
    }
  }

  if (staleItems.length > 0) {
    console.log(`\n[WARN] 이미 교체되었거나 파일이 없는 잔여 큐 항목 (${staleItems.length}건):`);
    for (const s of staleItems) {
      console.log(`  - ${s.id} (${s.postPath}): ${s.reason}`);
    }
  }

  if (invalidItems.length > 0) {
    console.log(`\n[FAIL] 필수 필드가 누락된 큐 항목 (${invalidItems.length}건):`);
    for (const inv of invalidItems) {
      console.log(`  - ${inv.id}: 누락 필드 = ${inv.missingFields.join(', ')}`);
    }
  }

  if (!hasIssues) {
    console.log('\nOK: 모든 폴백 이미지 포스트와 큐 항목이 정확히 일치합니다.');
  } else if (strict) {
    process.exit(1);
  }
}

main();
