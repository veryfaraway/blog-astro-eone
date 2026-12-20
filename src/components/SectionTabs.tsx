import { useEffect, useState } from 'react';
import { getTagUrl } from '../lib/tags';

type Section = 'life' | 'money' | 'culture' | 'tools' | 'dev';

interface Post {
  title: string;
  description?: string;
  date: Date | string;
  slug: string;
  section: Section;
  tags?: string[];
  thumbnail?: string;
  category?: string;
  draft?: boolean;
}

interface Props {
  posts: Post[];
  section: Section;
}

const sectionLabel: Record<Section, string> = {
  life: 'Life',
  money: 'Money',
  culture: 'Culture',
  tools: 'Tools',
  dev: 'Dev',
};

const sectionAccentColor: Record<Section, string> = {
  life:    'oklch(0.72 0.18 145)',
  money:   'oklch(0.80 0.18 86)',
  culture: 'oklch(0.63 0.27 303)',
  tools:   'oklch(0.56 0.024 265)',
  dev:     'oklch(0.72 0.14 215)',
};

const sectionAccentLight: Record<Section, string> = {
  life:    'oklch(0.96 0.044 156)',
  money:   'oklch(0.97 0.063 96)',
  culture: 'oklch(0.94 0.069 303)',
  tools:   'oklch(0.97 0.007 247)',
  dev:     'oklch(0.95 0.051 203)',
};

const PAGE_SIZE = 12;

export default function SectionTabs({ posts, section }: Props) {
  const accent = sectionAccentColor[section];
  const accentLight = sectionAccentLight[section];

  // 카테고리 목록 추출
  const categories = ['전체', ...Array.from(new Set(posts.map(p => p.category).filter(Boolean) as string[]))];

  const [activeCategory, setActiveCategory] = useState('전체');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // SSR 하이드레이션 안전을 위해 마운트 후 URL 쿼리에서 카테고리·노출 개수 복원
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat');
    if (cat && categories.includes(cat)) {
      setActiveCategory(cat);
    }

    const rawCount = params.get('count');
    const parsedCount = rawCount ? Number(rawCount) : NaN;
    if (Number.isInteger(parsedCount) && parsedCount > PAGE_SIZE) {
      setVisibleCount(parsedCount);
    }
  }, []);

  const filtered = activeCategory === '전체'
    ? posts
    : posts.filter(p => p.category === activeCategory);

  const visiblePosts = filtered.slice(0, visibleCount);
  const hasMore = visiblePosts.length < filtered.length;

  function syncUrl(category: string, count: number) {
    const url = new URL(window.location.href);
    if (category === '전체') {
      url.searchParams.delete('cat');
    } else {
      url.searchParams.set('cat', category);
    }

    if (count <= PAGE_SIZE) {
      url.searchParams.delete('count');
    } else {
      url.searchParams.set('count', String(count));
    }

    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }

  function handleCategoryClick(cat: string) {
    setActiveCategory(cat);
    setVisibleCount(PAGE_SIZE);
    syncUrl(cat, PAGE_SIZE);
  }

  function handleLoadMore() {
    const nextCount = Math.min(filtered.length, visibleCount + PAGE_SIZE);
    setVisibleCount(nextCount);
    syncUrl(activeCategory, nextCount);
  }

  function formatDate(date: Date | string) {
    return new Date(date).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  return (
    <div>
      {/* Category tabs */}
      <div className="border-b border-[var(--border)]">
        <div className="flex gap-0 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryClick(cat)}
              className="relative shrink-0 px-4 py-3 text-base font-medium transition-colors cursor-pointer"
              style={{
                color: activeCategory === cat ? 'var(--foreground)' : 'var(--muted-foreground)',
              }}
            >
              {cat}
              {activeCategory === cat && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                  style={{ backgroundColor: accent }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Post grid */}
      <div className={filtered.length <= PAGE_SIZE ? 'pt-10 pb-16' : 'py-10'}>
        {visiblePosts.length === 0 ? (
          <p className="text-sm py-12 text-center" style={{ color: 'var(--muted-foreground)' }}>
            아직 글이 없습니다.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {visiblePosts.map((post) => {
              const postUrl = `/${section}/${post.slug}/`;
              return (
                <article key={post.slug} className="group flex flex-col">
                  {/* Thumbnail */}
                  <a
                    href={postUrl}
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
                        <span
                          className="text-3xl font-bold opacity-20"
                          style={{ color: accent }}
                        >
                          {sectionLabel[section][0]}
                        </span>
                      </div>
                    )}
                  </a>

                  {/* Meta */}
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="text-[11px] font-semibold uppercase tracking-wide"
                      style={{ color: accent }}
                    >
                      {sectionLabel[section]}
                    </span>
                    {post.draft && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        Draft
                      </span>
                    )}
                    <span className="text-xs" style={{ color: 'var(--muted-foreground)', opacity: 0.4 }}>·</span>
                    <time className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                      {formatDate(post.date)}
                    </time>
                  </div>

                  {/* Title */}
                  <a href={postUrl} className="block mb-2">
                    <h2
                      className="text-base font-semibold leading-snug line-clamp-2 transition-colors group-hover:opacity-70"
                      style={{ color: 'var(--foreground)' }}
                    >
                      {post.title}
                    </h2>
                  </a>

                  {/* Description */}
                  {post.description && (
                    <p
                      className="text-sm line-clamp-2 mb-3 leading-relaxed"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      {post.description}
                    </p>
                  )}

                  {/* Tags */}
                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-auto pt-1">
                      {post.tags.slice(0, 3).map((tag) => (
                        <a
                          key={tag}
                          href={getTagUrl(tag)}
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium transition-colors"
                          style={{ backgroundColor: 'var(--muted)', color: 'var(--muted-foreground)' }}
                        >
                          {tag}
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Load more */}
      {filtered.length > PAGE_SIZE && (() => {
        const loadMoreClassName =
          'inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-border bg-background text-sm font-medium text-foreground hover:bg-muted/60 transition-colors cursor-pointer';
        const loadMoreLabel = (
          <>
            <span>더 보기</span>
            <span className="text-xs text-muted-foreground font-normal">
              ({visiblePosts.length} / {filtered.length})
            </span>
          </>
        );
        const nextPageNum = Math.floor(visiblePosts.length / PAGE_SIZE) + 1;
        const nextPageHref = `/${section}/page/${nextPageNum}/`;

        return (
          <div className="flex flex-col items-center gap-3 pb-16">
            {hasMore ? (
              <>
                <div className="w-36 h-0.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${(visiblePosts.length / filtered.length) * 100}%`,
                      backgroundColor: accent,
                    }}
                  />
                </div>
                {activeCategory === '전체' ? (
                  <a
                    href={nextPageHref}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      handleLoadMore();
                    }}
                    className={loadMoreClassName}
                  >
                    {loadMoreLabel}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className={loadMoreClassName}
                  >
                    {loadMoreLabel}
                  </button>
                )}
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                모든 글 {filtered.length}개를 확인했습니다.
              </p>
            )}
          </div>
        );
      })()}
    </div>
  );
}
