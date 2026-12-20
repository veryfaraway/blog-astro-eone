import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import { decodeTagFromHash, getTagUrl, normalizeTag } from '../lib/tags';

export type Section = 'life' | 'money' | 'culture' | 'tools' | 'dev';

export interface TagSummary {
  key: string;
  label: string;
  count: number;
}

interface RawTagPostItem {
  title: string;
  description?: string;
  date: string;
  url: string;
  section: Section;
  lang: 'ko' | 'en';
  tags: string[];
  thumbnail?: string;
  draft?: boolean;
}

export interface TagPostItem extends RawTagPostItem {
  tagKeys: string[];
}

interface Props {
  tags: TagSummary[];
}

const sectionLabel: Record<Section, string> = {
  life: 'Life',
  money: 'Money',
  culture: 'Culture',
  tools: 'Tools',
  dev: 'Dev',
};

const sectionAccentColor: Record<Section, string> = {
  life: 'oklch(0.72 0.18 145)',
  money: 'oklch(0.80 0.18 86)',
  culture: 'oklch(0.63 0.27 303)',
  tools: 'oklch(0.56 0.024 265)',
  dev: 'oklch(0.72 0.14 215)',
};

const sectionAccentLight: Record<Section, string> = {
  life: 'oklch(0.96 0.044 156)',
  money: 'oklch(0.97 0.063 96)',
  culture: 'oklch(0.94 0.069 303)',
  tools: 'oklch(0.97 0.007 247)',
  dev: 'oklch(0.95 0.051 203)',
};

let cachedPosts: TagPostItem[] | null = null;
let inflightRequest: Promise<TagPostItem[]> | null = null;

async function ensurePostsLoaded(): Promise<TagPostItem[]> {
  if (cachedPosts) return cachedPosts;
  if (inflightRequest) return inflightRequest;

  inflightRequest = fetch('/tags-data.json')
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return res.json() as Promise<RawTagPostItem[]>;
    })
    .then((rawPosts) => {
      const normalized = rawPosts.map((post) => ({
        ...post,
        tagKeys: Array.from(new Set(post.tags.map(normalizeTag).filter(Boolean))),
      }));
      cachedPosts = normalized;
      return normalized;
    })
    .finally(() => {
      inflightRequest = null;
    });

  return inflightRequest;
}

function getTagSizeClass(count: number, maxCount: number): string {
  const ratio = maxCount > 0 ? count / maxCount : 0;
  if (ratio > 0.65) return 'text-base sm:text-lg font-bold px-3 py-1.5';
  if (ratio > 0.35) return 'text-sm sm:text-base font-semibold px-2.5 py-1';
  if (ratio > 0.15) return 'text-sm font-medium px-2.5 py-1';
  return 'text-xs px-2 py-1';
}

function formatPostDate(date: string, lang: 'ko' | 'en'): string {
  return new Date(date).toLocaleDateString(lang === 'en' ? 'en-US' : 'ko-KR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function TagExplorer({ tags }: Props) {
  const [activeTagKey, setActiveTagKey] = useState<string | null>(null);
  const [unmatchedTag, setUnmatchedTag] = useState<string | null>(null);
  const [posts, setPosts] = useState<TagPostItem[] | null>(cachedPosts);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [showAllTags, setShowAllTags] = useState(false);
  const resultsRef = useRef<HTMLElement | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const tagByKey = useMemo(() => {
    const map = new Map<string, TagSummary>();
    for (const tag of tags) {
      map.set(tag.key, tag);
    }
    return map;
  }, [tags]);

  const majorTags = useMemo(() => tags.filter((tag) => tag.count >= 2), [tags]);
  const maxCount = tags[0]?.count ?? 1;

  const loadPosts = useCallback(async () => {
    if (cachedPosts) {
      setPosts(cachedPosts);
      setLoadError(false);
      setIsLoadingPosts(false);
      return;
    }

    setIsLoadingPosts(true);
    setLoadError(false);
    try {
      const loaded = await ensurePostsLoaded();
      if (!mountedRef.current) return;
      setPosts(loaded);
    } catch {
      if (!mountedRef.current) return;
      setLoadError(true);
    } finally {
      if (mountedRef.current) {
        setIsLoadingPosts(false);
      }
    }
  }, []);

  useEffect(() => {
    function syncFromUrl() {
      const hashTag = decodeTagFromHash(window.location.hash);
      const searchTag = !hashTag
        ? new URLSearchParams(window.location.search).get('tag')?.trim() || null
        : null;
      const rawTag = hashTag ?? searchTag;

      if (!rawTag) {
        setActiveTagKey(null);
        setUnmatchedTag(null);
        return;
      }

      const key = normalizeTag(rawTag);
      const matched = key ? tagByKey.get(key) : undefined;

      if (matched) {
        setActiveTagKey(matched.key);
        setUnmatchedTag(null);
        if (searchTag) {
          window.history.replaceState(null, '', getTagUrl(matched.label));
        }
      } else {
        setActiveTagKey(null);
        setUnmatchedTag(rawTag);
        if (searchTag) {
          window.history.replaceState(null, '', getTagUrl(rawTag));
        }
      }
    }

    syncFromUrl();
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, [tagByKey]);

  useEffect(() => {
    if (activeTagKey && !posts) {
      void loadPosts();
    }
  }, [activeTagKey, loadPosts, posts]);

  const activeTag = activeTagKey ? tagByKey.get(activeTagKey) ?? null : null;

  const filteredPosts = useMemo(() => {
    if (!activeTagKey || !posts) return [];
    return posts.filter((post) => post.tagKeys.includes(activeTagKey));
  }, [activeTagKey, posts]);

  const visibleTags = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return showAllTags || majorTags.length === 0 ? tags : majorTags;
    }

    const qLower = trimmed.toLowerCase();
    const qNorm = normalizeTag(trimmed);
    return tags.filter(
      (tag) =>
        tag.label.toLowerCase().includes(qLower) ||
        (qNorm.length > 0 && tag.key.includes(qNorm))
    );
  }, [majorTags, query, showAllTags, tags]);

  function clearSelection() {
    setActiveTagKey(null);
    setUnmatchedTag(null);
    if (window.location.hash || window.location.search) {
      window.history.pushState(null, '', '/tags/');
    }
  }

  function selectTagByKey(key: string, fallbackLabel?: string) {
    if (activeTagKey === key) {
      clearSelection();
      return;
    }

    const matched = tagByKey.get(key);
    if (matched) {
      setActiveTagKey(matched.key);
      setUnmatchedTag(null);
      window.history.pushState(null, '', getTagUrl(matched.label));
      requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    } else if (fallbackLabel) {
      setActiveTagKey(null);
      setUnmatchedTag(fallbackLabel);
      window.history.pushState(null, '', getTagUrl(fallbackLabel));
    }
  }

  const isSearching = query.trim().length > 0;
  const hiddenMinorCount = tags.length - majorTags.length;

  return (
    <div className="space-y-10">
      {/* Search bar */}
      <div className="relative">
        <Search
          className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--muted-foreground)' }}
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="태그 검색 (예: 용아맥, macOS, Spring Boot)..."
          aria-label="태그 검색"
          className="w-full pl-10 pr-10 py-2.5 text-sm rounded-lg border transition-colors focus:outline-none focus:ring-2"
          style={{
            backgroundColor: 'var(--background)',
            borderColor: 'var(--border)',
            color: 'var(--foreground)',
          }}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="검색어 지우기"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded hover:opacity-80 cursor-pointer"
            style={{ color: 'var(--muted-foreground)' }}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Selected tag posts */}
      {(activeTag || unmatchedTag) && (
        <section
          ref={resultsRef}
          className="scroll-mt-20 pb-10 border-b"
          style={{ borderColor: 'var(--border)' }}
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                #{activeTag ? activeTag.label : unmatchedTag}
              </h2>
              <p className="text-sm mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                {activeTag
                  ? `${posts ? filteredPosts.length : activeTag.count}개의 포스트`
                  : '해당 태그와 일치하는 포스트가 없습니다.'}
              </p>
            </div>
            <button
              type="button"
              onClick={clearSelection}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors hover:bg-muted/60 cursor-pointer"
              style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
            >
              <X className="w-3.5 h-3.5" />
              <span>전체 태그 보기</span>
            </button>
          </div>

          {activeTag && isLoadingPosts ? (
            <div
              className="flex items-center justify-center gap-2 rounded-lg border p-10 text-sm"
              style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>포스트를 불러오는 중...</span>
            </div>
          ) : activeTag && loadError ? (
            <div
              className="rounded-lg border p-8 text-center"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--muted)' }}
            >
              <p className="text-sm mb-4" style={{ color: 'var(--muted-foreground)' }}>
                포스트 목록을 불러오지 못했습니다. 네트워크 상태를 확인한 뒤 다시 시도해 주세요.
              </p>
              <button
                type="button"
                onClick={() => void loadPosts()}
                className="px-4 py-2 rounded-md text-xs font-medium transition-opacity hover:opacity-85 cursor-pointer"
                style={{ backgroundColor: 'var(--foreground)', color: 'var(--background)' }}
              >
                다시 시도
              </button>
            </div>
          ) : activeTag && filteredPosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((post) => {
                const accent = sectionAccentColor[post.section];
                const accentLight = sectionAccentLight[post.section];
                return (
                  <article key={post.url} className="group flex flex-col">
                    <a
                      href={post.url}
                      className="block overflow-hidden rounded-lg mb-4"
                      style={{ aspectRatio: '16/9', backgroundColor: 'var(--muted)' }}
                    >
                      {post.thumbnail ? (
                        <img
                          src={post.thumbnail}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center"
                          style={{ backgroundColor: accentLight }}
                        >
                          <span className="text-3xl font-bold opacity-20" style={{ color: accent }}>
                            {sectionLabel[post.section][0]}
                          </span>
                        </div>
                      )}
                    </a>

                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="text-[11px] font-semibold uppercase tracking-wide"
                        style={{ color: accent }}
                      >
                        {sectionLabel[post.section]}
                      </span>
                      {post.lang === 'en' && (
                        <span
                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded border"
                          style={{
                            borderColor: 'var(--border)',
                            color: 'var(--muted-foreground)',
                          }}
                        >
                          EN
                        </span>
                      )}
                      {post.draft && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                          Draft
                        </span>
                      )}
                      <span className="text-xs" style={{ color: 'var(--muted-foreground)', opacity: 0.4 }}>
                        ·
                      </span>
                      <time className="text-xs" style={{ color: 'var(--muted-foreground)' }} dateTime={post.date}>
                        {formatPostDate(post.date, post.lang)}
                      </time>
                    </div>

                    <a href={post.url} className="block mb-2">
                      <h3
                        className="text-base font-semibold leading-snug line-clamp-2 transition-opacity group-hover:opacity-70"
                        style={{ color: 'var(--foreground)' }}
                      >
                        {post.title}
                      </h3>
                    </a>

                    {post.description && (
                      <p
                        className="text-sm line-clamp-2 mb-3 leading-relaxed"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        {post.description}
                      </p>
                    )}

                    {post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-auto pt-1">
                        {post.tags.slice(0, 3).map((tag) => {
                          const key = normalizeTag(tag);
                          const isSelected = key === activeTagKey;
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => selectTagByKey(key, tag)}
                              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium transition-colors cursor-pointer"
                              style={
                                isSelected
                                  ? {
                                      backgroundColor: 'var(--foreground)',
                                      color: 'var(--background)',
                                    }
                                  : {
                                      backgroundColor: 'var(--muted)',
                                      color: 'var(--muted-foreground)',
                                    }
                              }
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div
              className="rounded-lg border p-8 text-center"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--muted)' }}
            >
              <p className="text-sm mb-4" style={{ color: 'var(--muted-foreground)' }}>
                요청하신 태그에 연결된 포스트를 찾지 못했습니다. 아래 태그 목록에서 주제를 선택해보세요.
              </p>
              <button
                type="button"
                onClick={clearSelection}
                className="px-4 py-2 rounded-md text-xs font-medium transition-opacity hover:opacity-85 cursor-pointer"
                style={{ backgroundColor: 'var(--foreground)', color: 'var(--background)' }}
              >
                전체 태그 보기
              </button>
            </div>
          )}
        </section>
      )}

      {/* Tag cloud */}
      <section aria-label="태그 목록">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-sm font-semibold text-foreground">
            {isSearching
              ? `검색 결과 (${visibleTags.length}개)`
              : showAllTags
                ? `전체 태그 (${tags.length}개)`
                : `주요 태그 (${majorTags.length}개)`}
          </h2>
          {activeTag && (
            <button
              type="button"
              onClick={clearSelection}
              className="text-xs underline underline-offset-4 cursor-pointer"
              style={{ color: 'var(--muted-foreground)' }}
            >
              선택 해제
            </button>
          )}
        </div>

        {visibleTags.length === 0 ? (
          <p className="text-sm py-8 text-center" style={{ color: 'var(--muted-foreground)' }}>
            '{query.trim()}'에 해당하는 태그가 없습니다.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2 items-center">
            {visibleTags.map((tag) => {
              const isSelected = tag.key === activeTagKey;
              return (
                <button
                  key={tag.key}
                  type="button"
                  onClick={() => selectTagByKey(tag.key, tag.label)}
                  aria-pressed={isSelected}
                  title={`${tag.count}개의 포스트`}
                  className={`${getTagSizeClass(tag.count, maxCount)} inline-flex items-baseline gap-1 rounded-md border transition-colors cursor-pointer`}
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'var(--foreground)',
                          borderColor: 'var(--foreground)',
                          color: 'var(--background)',
                        }
                      : {
                          backgroundColor: 'var(--muted)',
                          borderColor: 'transparent',
                          color: 'var(--muted-foreground)',
                        }
                  }
                >
                  <span>{tag.label}</span>
                  <span className="text-[11px] opacity-65">{tag.count}</span>
                </button>
              );
            })}
          </div>
        )}

        {!isSearching && hiddenMinorCount > 0 && (
          <div className="mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              onClick={() => setShowAllTags((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-medium transition-colors hover:bg-muted/60 cursor-pointer"
              style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
            >
              {showAllTags
                ? `주요 태그만 보기 (${majorTags.length})`
                : `1개 글 태그 포함 전체 보기 (${tags.length})`}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
