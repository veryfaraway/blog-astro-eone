import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { CornerDownLeft, ExternalLink, Loader2, Search, X } from 'lucide-react';
import { matchSearchAd } from '../lib/search-ads';
import type { SearchAdItem } from '../data/search-ads';
import { cn } from '../lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface PagefindSubResult {
  title: string;
  url: string;
  excerpt: string;
}

interface PagefindSearchFragment {
  url: string;
  excerpt: string;
  meta: {
    title?: string;
    image?: string;
    image_alt?: string;
  };
  sub_results?: PagefindSubResult[];
}

interface PagefindSearchResult {
  id: string;
  data: () => Promise<PagefindSearchFragment>;
}

interface PagefindModule {
  init: () => Promise<void>;
  search: (term: string) => Promise<{ results: PagefindSearchResult[] }>;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const PAGE_SIZE = 8;
const DEBOUNCE_MS = 180;

const SECTION_LABELS: Record<string, string> = {
  life: '일상',
  money: '경제',
  culture: '문화',
  tools: '도구',
  dev: '개발',
};

let pagefindPromise: Promise<PagefindModule> | null = null;

function loadPagefind(): Promise<PagefindModule> {
  if (!pagefindPromise) {
    pagefindPromise = (async () => {
      const url = `${window.location.origin}/pagefind/pagefind.js`;
      const mod = (await import(/* @vite-ignore */ url)) as PagefindModule;
      await mod.init();
      return mod;
    })().catch((err) => {
      pagefindPromise = null;
      throw err;
    });
  }
  return pagefindPromise;
}

function getSectionLabel(url: string): string | null {
  try {
    const pathname = new URL(url, window.location.origin).pathname;
    const match = pathname.match(/^(?:\/en)?\/(life|money|culture|tools|dev)(?:\/|$)/);
    return match ? (SECTION_LABELS[match[1]] ?? null) : null;
  } catch {
    return null;
  }
}

function trackAdClick(ad: SearchAdItem, searchTerm: string) {
  window.gtag?.('event', 'search_ad_click', {
    ad_id: ad.id,
    ad_title: ad.title,
    search_term: searchTerm.trim(),
  });
}

export default function SearchModal({ open, onClose }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pagefindRef = useRef<PagefindModule | null>(null);
  const searchSeqRef = useRef(0);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const [query, setQuery] = useState('');
  const [isEn, setIsEn] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [searching, setSearching] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [rawResults, setRawResults] = useState<PagefindSearchResult[]>([]);
  const [results, setResults] = useState<PagefindSearchFragment[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  const matchedAd = useMemo(
    () => (isEn ? null : matchSearchAd(query)),
    [query, isEn]
  );

  // 모달 열림/닫힘 상태 초기화 및 Pagefind JS API 로드
  useEffect(() => {
    if (!open) {
      searchSeqRef.current += 1;
      setQuery('');
      setRawResults([]);
      setResults([]);
      setSearching(false);
      setLoadingMore(false);
      setActiveIndex(-1);
      return;
    }

    let cancelled = false;
    setIsEn(document.documentElement.lang === 'en');
    setLoadError(false);

    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    if (pagefindRef.current) {
      setEngineReady(true);
      return;
    }

    loadPagefind()
      .then((mod) => {
        if (cancelled) return;
        pagefindRef.current = mod;
        setEngineReady(true);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  // Escape 닫기 및 바디 스크롤 잠금
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.key === 'Process') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  // 검색어 변경 시 디바운스 후 Pagefind 검색 실행
  useEffect(() => {
    if (!open) return;

    const trimmed = query.trim();
    setActiveIndex(-1);

    if (!trimmed) {
      searchSeqRef.current += 1;
      setRawResults([]);
      setResults([]);
      setSearching(false);
      setLoadingMore(false);
      return;
    }

    const pagefind = pagefindRef.current;
    if (!engineReady || !pagefind) {
      return;
    }

    const seq = ++searchSeqRef.current;
    setSearching(true);

    const timer = window.setTimeout(async () => {
      try {
        const searchResp = await pagefind.search(trimmed);
        if (searchSeqRef.current !== seq) return;

        const all = searchResp.results ?? [];
        setRawResults(all);

        const initialSlice = all.slice(0, PAGE_SIZE);
        const fragments = await Promise.all(initialSlice.map((item) => item.data()));
        if (searchSeqRef.current !== seq) return;

        setResults(fragments);
      } catch {
        if (searchSeqRef.current !== seq) return;
        setRawResults([]);
        setResults([]);
      } finally {
        if (searchSeqRef.current === seq) {
          setSearching(false);
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [open, query, engineReady]);

  // 키보드 선택 항목이 스크롤 뷰포트에 보이도록 유지
  useEffect(() => {
    if (activeIndex < 0) return;
    itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const handleLoadMore = async () => {
    if (loadingMore || results.length >= rawResults.length) return;
    const seq = searchSeqRef.current;
    setLoadingMore(true);

    try {
      const nextSlice = rawResults.slice(results.length, results.length + PAGE_SIZE);
      const loaded = await Promise.all(nextSlice.map((item) => item.data()));
      if (searchSeqRef.current === seq) {
        setResults((prev) => [...prev, ...loaded]);
      }
    } finally {
      if (searchSeqRef.current === seq) {
        setLoadingMore(false);
      }
    }
  };

  const totalItems = (matchedAd ? 1 : 0) + results.length;

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement | HTMLInputElement>) => {
    // 한글 IME 조합 중 키 이벤트 오작동 방지
    if (e.nativeEvent.isComposing || e.key === 'Process') return;

    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    if (totalItems === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % totalItems);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? totalItems - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && activeIndex < totalItems) {
      e.preventDefault();
      if (matchedAd && activeIndex === 0) {
        trackAdClick(matchedAd, query);
        window.open(matchedAd.href, '_blank', 'noopener,noreferrer');
        onClose();
        return;
      }

      const resultIdx = matchedAd ? activeIndex - 1 : activeIndex;
      const target = results[resultIdx];
      if (target) {
        onClose();
        window.location.assign(target.url);
      }
    }
  };

  if (!open) return null;

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] sm:pt-[15vh] px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm"
        aria-hidden="true"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEn ? 'Search blog' : '블로그 검색'}
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-xl bg-card border border-border rounded-xl shadow-xl overflow-hidden flex flex-col max-h-[75vh]"
      >
        {/* Sticky Search Header */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border bg-card shrink-0">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isEn ? 'Search posts...' : '검색어를 입력하세요...'}
            aria-label={isEn ? 'Search query' : '검색어 입력'}
            autoComplete="off"
            spellCheck={false}
            className="flex-1 min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none appearance-none [&::-webkit-search-cancel-button]:hidden"
          />
          {hasQuery && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={isEn ? 'Clear search' : '검색어 지우기'}
              className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close search' : '검색 닫기'}
            className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground bg-muted hover:text-foreground rounded border border-border transition-colors"
          >
            ESC
          </button>
        </div>

        {/* Scrollable Results Area */}
        <div className="overflow-y-auto max-h-[60vh] p-3 sm:p-4 space-y-2.5">
          {/* Dev mode / Pagefind unavailable banner */}
          {loadError && (
            <div className="rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground leading-relaxed">
              <p className="font-medium text-foreground mb-0.5">
                {isEn ? 'Search index unavailable in dev mode.' : '검색 인덱스를 불러올 수 없습니다.'}
              </p>
              <p>
                {isEn ? (
                  <>
                    Pagefind index is not generated during <code>pnpm dev</code>. Run{' '}
                    <code>pnpm build && pnpm preview</code> to test full post search.
                  </>
                ) : (
                  <>
                    로컬 개발 환경(<code>pnpm dev</code>)에서는 Pagefind 검색 인덱스가 생성되지 않습니다.{' '}
                    <code>pnpm build && pnpm preview</code>로 실행하면 블로그 글 검색을 확인할 수 있습니다.
                  </>
                )}
              </p>
            </div>
          )}

          {/* Initial empty state */}
          {!hasQuery && !loadError && !engineReady && (
            <div className="py-10 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{isEn ? 'Loading search engine...' : '검색 엔진을 불러오는 중입니다...'}</span>
            </div>
          )}

          {!hasQuery && (engineReady || loadError) && (
            <div className="py-10 text-center text-sm text-muted-foreground">
              {isEn
                ? 'Type keywords to search articles across the blog.'
                : '검색어를 입력해 블로그 글과 관련 정보를 찾아보세요.'}
            </div>
          )}

          {/* Row 1: Keyword-matched Coupang Partners Native Card */}
          {hasQuery && matchedAd && (
            <div>
              <a
                ref={(el) => {
                  itemRefs.current[0] = el;
                }}
                href={matchedAd.href}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                onClick={() => trackAdClick(matchedAd, query)}
                onMouseEnter={() => setActiveIndex(0)}
                className={cn(
                  'group block rounded-lg border p-3.5 transition-colors',
                  activeIndex === 0
                    ? 'border-amber-500/60 bg-amber-500/10 dark:bg-amber-500/15'
                    : 'border-amber-500/30 bg-amber-500/[0.04] hover:border-amber-500/50 hover:bg-amber-500/[0.08] dark:bg-amber-500/[0.07]'
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wide bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                      AD
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      쿠팡 파트너스
                    </span>
                    {matchedAd.category && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground">
                        {matchedAd.category}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground/80 group-hover:text-foreground shrink-0">
                    <img
                      src="https://www.google.com/s2/favicons?domain=coupang.com&sz=32"
                      alt=""
                      width={14}
                      height={14}
                      className="rounded-sm"
                    />
                    <span>쿠팡에서 보기</span>
                    <ExternalLink className="w-3 h-3 text-muted-foreground" />
                  </span>
                </div>

                <p className="text-sm font-semibold text-foreground leading-snug">
                  {matchedAd.title}
                </p>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {matchedAd.description}
                </p>
              </a>
              <p className="mt-1.5 px-1 text-[11px] text-muted-foreground leading-snug">
                이 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.
              </p>
            </div>
          )}

          {/* Pagefind Search Results */}
          {hasQuery && !loadError && (
            <>
              {searching && results.length === 0 && (
                <div className="py-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isEn ? 'Searching...' : '검색 중...'}</span>
                </div>
              )}

              {!searching && engineReady && results.length === 0 && (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  {matchedAd
                    ? '일치하는 블로그 글은 없지만, 위 추천 상품을 확인해 보세요.'
                    : isEn
                      ? 'No results found.'
                      : '검색 결과가 없습니다.'}
                </div>
              )}

              {results.length > 0 && (
                <div className="space-y-2">
                  {results.map((item, idx) => {
                    const navIdx = (matchedAd ? 1 : 0) + idx;
                    const isActive = activeIndex === navIdx;
                    const sectionLabel = getSectionLabel(item.url);

                    return (
                      <a
                        key={`${item.url}-${idx}`}
                        ref={(el) => {
                          itemRefs.current[navIdx] = el;
                        }}
                        href={item.url}
                        onClick={onClose}
                        onMouseEnter={() => setActiveIndex(navIdx)}
                        className={cn(
                          'block rounded-lg border p-3.5 transition-colors',
                          isActive
                            ? 'border-border bg-muted/80'
                            : 'border-border/70 bg-card hover:border-border hover:bg-muted/50'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {sectionLabel && (
                              <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-muted text-muted-foreground">
                                {sectionLabel}
                              </span>
                            )}
                            <span className="text-sm font-medium text-foreground truncate">
                              {item.meta?.title || item.url}
                            </span>
                          </div>
                          {isActive && (
                            <CornerDownLeft className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                          )}
                        </div>

                        {item.excerpt && (
                          <p
                            className="mt-1.5 text-xs text-muted-foreground leading-relaxed line-clamp-2 [&_mark]:bg-primary/15 [&_mark]:text-foreground [&_mark]:font-medium [&_mark]:rounded-sm [&_mark]:px-0.5"
                            dangerouslySetInnerHTML={{ __html: item.excerpt }}
                          />
                        )}
                      </a>
                    );
                  })}

                  {results.length < rawResults.length && (
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      disabled={loadingMore}
                      className="w-full py-2.5 rounded-lg border border-border bg-muted/40 hover:bg-muted text-xs font-medium text-foreground transition-colors disabled:opacity-60 flex items-center justify-center gap-1.5"
                    >
                      {loadingMore && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>
                        {isEn
                          ? `Load more (${results.length}/${rawResults.length})`
                          : `결과 더 보기 (${results.length}/${rawResults.length})`}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-border bg-muted/30 flex items-center justify-between text-[11px] text-muted-foreground shrink-0">
          <span>
            {hasQuery && !loadError && engineReady
              ? isEn
                ? `${rawResults.length} post${rawResults.length === 1 ? '' : 's'} found`
                : `블로그 글 ${rawResults.length}건`
              : isEn
                ? 'Search powered by Pagefind'
                : '블로그 통합 검색'}
          </span>
          <span className="hidden sm:inline-flex items-center gap-2">
            <span>↑↓ {isEn ? 'Navigate' : '이동'}</span>
            <span>·</span>
            <span>Enter {isEn ? 'Open' : '열기'}</span>
            <span>·</span>
            <span>ESC {isEn ? 'Close' : '닫기'}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
