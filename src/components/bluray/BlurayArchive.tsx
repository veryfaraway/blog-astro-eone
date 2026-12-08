import {
  useEffect,
  useMemo,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Columns2,
  Disc3,
  ExternalLink,
  Filter,
  HelpCircle,
  Info,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type {
  BlurayTitle,
  CountryCode,
  DiscFormat,
  Edition,
  VerificationTier,
} from '../../data/bluray/types';
import {
  buildAmazonUrl,
  COUNTRY_META,
  formatRegionLabel,
  getAmazonLinkRel,
  isKoreaPlayable,
  KR_STATUS_META,
  SUBTITLE_STATUS_META,
  VERIFICATION_META,
} from '../../data/bluray/stores';

interface Props {
  titles: BlurayTitle[];
}

type BookmarkState = 'wish' | 'owned';
type BookmarkMap = Record<string, BookmarkState>;
type SortMode = 'updated' | 'year-desc' | 'title-asc' | 'editions-desc';
type ViewMode = 'card' | 'table';

const STORAGE_KEY = 'eone-bluray-marks';

const FORMAT_OPTIONS: Array<'ALL' | DiscFormat> = ['ALL', '4K UHD', '2K BD', '3D BD'];

const COUNTRY_FILTER_LIST: CountryCode[] = [
  'US',
  'UK',
  'DE',
  'FR',
  'JP',
  'CA',
  'ES',
];

const VERIFICATION_PRIORITY: Record<VerificationTier, number> = {
  owner: 4,
  'cross-verified': 3,
  'community-db': 2,
  'legacy-2013': 1,
};

function getBestVerification(editions: Edition[]): VerificationTier {
  let best: VerificationTier = 'legacy-2013';
  for (const ed of editions) {
    if (VERIFICATION_PRIORITY[ed.verification] > VERIFICATION_PRIORITY[best]) {
      best = ed.verification;
    }
  }
  return best;
}

function getEditionChipStyle(ed: Edition): {
  chipClass: string;
  statusText: string;
  isTrap: boolean;
  isWarn: boolean;
} {
  if (ed.koreanSubMain === 'no') {
    return {
      chipClass:
        'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/10 dark:text-rose-300',
      statusText: '한자막 X',
      isTrap: true,
      isWarn: false,
    };
  }

  const bonusRestricted = ed.regionBonus ? !isKoreaPlayable(ed.regionBonus) : false;
  const mainRestricted = !isKoreaPlayable(ed.regionMain);
  const hasCaution =
    ed.koreanSubMain === 'partial' ||
    mainRestricted ||
    bonusRestricted ||
    Boolean(ed.caution);

  if (hasCaution) {
    return {
      chipClass:
        'border-amber-500/35 bg-amber-500/10 text-amber-800 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-300',
      statusText: ed.koreanSubMain === 'partial' ? '일부' : '주의',
      isTrap: false,
      isWarn: true,
    };
  }

  if (ed.koreanSubMain === 'yes' && isKoreaPlayable(ed.regionMain)) {
    return {
      chipClass:
        'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300',
      statusText: '한자막 O',
      isTrap: false,
      isWarn: false,
    };
  }

  return {
    chipClass: 'border-border bg-muted/60 text-muted-foreground',
    statusText: '미확인',
    isTrap: false,
    isWarn: false,
  };
}

function getFormatBadgeClass(format: DiscFormat): string {
  switch (format) {
    case '4K UHD':
      return 'border-violet-500/35 bg-violet-500/10 text-violet-700 dark:border-violet-400/35 dark:bg-violet-400/15 dark:text-violet-300';
    case '3D BD':
      return 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-300';
    default:
      return 'border-border bg-muted/70 text-foreground/80';
  }
}

export default function BlurayArchive({ titles }: Props) {
  const [query, setQuery] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<'ALL' | DiscFormat>('ALL');
  const [selectedCountry, setSelectedCountry] = useState<'ALL' | CountryCode>('ALL');

  const [onlyKoreanSub, setOnlyKoreanSub] = useState(false);
  const [onlyBonusSub, setOnlyBonusSub] = useState(false);
  const [onlyDub, setOnlyDub] = useState(false);
  const [onlyPremiumAv, setOnlyPremiumAv] = useState(false);
  const [onlyPlayable, setOnlyPlayable] = useState(false);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const [sortMode, setSortMode] = useState<SortMode>('updated');
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [guideOpen, setGuideOpen] = useState(false);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<BookmarkMap>({});

  // Load saved bookmarks and restore ?q= / ?fmt= / ?country= after mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (parsed && typeof parsed === 'object') {
          setBookmarks(parsed as BookmarkMap);
        }
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    }

    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get('q');
    if (initialQ) setQuery(initialQ);

    const initialFmt = params.get('fmt');
    if (initialFmt === '4K UHD' || initialFmt === '2K BD' || initialFmt === '3D BD') {
      setSelectedFormat(initialFmt);
    }

    const initialCountry = params.get('country');
    if (initialCountry && COUNTRY_FILTER_LIST.includes(initialCountry as CountryCode)) {
      setSelectedCountry(initialCountry as CountryCode);
    }
  }, []);

  function syncUrl(nextQ: string, nextFmt: 'ALL' | DiscFormat, nextCountry: 'ALL' | CountryCode) {
    try {
      const url = new URL(window.location.href);
      const trimmed = nextQ.trim();
      if (trimmed) url.searchParams.set('q', trimmed);
      else url.searchParams.delete('q');

      if (nextFmt !== 'ALL') url.searchParams.set('fmt', nextFmt);
      else url.searchParams.delete('fmt');

      if (nextCountry !== 'ALL') url.searchParams.set('country', nextCountry);
      else url.searchParams.delete('country');

      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Ignore URL history errors
    }
  }

  // Modal keyboard escape + body scroll lock
  useEffect(() => {
    if (!activeSlug) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveSlug(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeSlug]);

  function toggleBookmark(slug: string) {
    setBookmarks((prev) => {
      const current = prev[slug];
      const next = { ...prev };
      if (!current) {
        next[slug] = 'wish';
      } else if (current === 'wish') {
        next[slug] = 'owned';
      } else {
        delete next[slug];
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }

  function resetFilters() {
    setQuery('');
    setSelectedFormat('ALL');
    setSelectedCountry('ALL');
    setOnlyKoreanSub(false);
    setOnlyBonusSub(false);
    setOnlyDub(false);
    setOnlyPremiumAv(false);
    setOnlyPlayable(false);
    setOnlyBookmarked(false);
    syncUrl('', 'ALL', 'ALL');
  }

  function handleQueryChange(nextQ: string) {
    setQuery(nextQ);
    syncUrl(nextQ, selectedFormat, selectedCountry);
  }

  function handleFormatChange(nextFmt: 'ALL' | DiscFormat) {
    setSelectedFormat(nextFmt);
    syncUrl(query, nextFmt, selectedCountry);
  }

  function handleCountryChange(nextCountry: 'ALL' | CountryCode) {
    setSelectedCountry(nextCountry);
    syncUrl(query, selectedFormat, nextCountry);
  }

  const hasActiveFilters =
    query.trim() !== '' ||
    selectedFormat !== 'ALL' ||
    selectedCountry !== 'ALL' ||
    onlyKoreanSub ||
    onlyBonusSub ||
    onlyDub ||
    onlyPremiumAv ||
    onlyPlayable ||
    onlyBookmarked;

  // Aggregate summary metrics across full catalog
  const summaryStats = useMemo(() => {
    const totalTitles = titles.length;
    const uhdTitles = titles.filter((t) =>
      t.editions.some((e) => e.format === '4K UHD')
    ).length;
    const bonusSubTitles = titles.filter((t) =>
      t.editions.some((e) => e.koreanSubBonus === 'yes')
    ).length;
    const dubTitles = titles.filter((t) =>
      t.editions.some((e) => e.koreanDub)
    ).length;
    const bookmarkCount = Object.keys(bookmarks).filter((slug) =>
      titles.some((t) => t.slug === slug)
    ).length;
    return { totalTitles, uhdTitles, bonusSubTitles, dubTitles, bookmarkCount };
  }, [titles, bookmarks]);

  // Per-country title counts for filter badges
  const countryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of COUNTRY_FILTER_LIST) {
      counts[c] = titles.filter((t) =>
        t.editions.some(
          (e) =>
            e.country === c &&
            (selectedFormat === 'ALL' || e.format === selectedFormat)
        )
      ).length;
    }
    return counts;
  }, [titles, selectedFormat]);

  // Filtered and sorted titles
  const filteredTitles = useMemo(() => {
    const q = query.trim().toLowerCase();

    const editionMatchesFacet = (ed: Edition) => {
      if (selectedFormat !== 'ALL' && ed.format !== selectedFormat) return false;
      if (selectedCountry !== 'ALL' && ed.country !== selectedCountry) return false;
      if (onlyKoreanSub && ed.koreanSubMain !== 'yes') return false;
      if (onlyBonusSub && ed.koreanSubBonus !== 'yes') return false;
      if (onlyDub && !ed.koreanDub) return false;
      if (
        onlyPremiumAv &&
        !(
          ed.hdr?.includes('Dolby Vision') ||
          ed.audio?.includes('Dolby Atmos') ||
          ed.audio?.includes('DTS:X')
        )
      ) {
        return false;
      }
      if (onlyPlayable && !isKoreaPlayable(ed.regionMain)) return false;
      return true;
    };

    const result = titles.filter((t) => {
      if (onlyBookmarked && !bookmarks[t.slug]) return false;

      if (q) {
        const haystack = [
          t.titleKo,
          t.titleEn,
          t.director,
          t.studio,
          t.summary,
          t.collectorNote ?? '',
          ...t.genres,
          ...t.editions.map((e) => `${e.label} ${e.caution ?? ''}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      const needsEditionCheck =
        selectedFormat !== 'ALL' ||
        selectedCountry !== 'ALL' ||
        onlyKoreanSub ||
        onlyBonusSub ||
        onlyDub ||
        onlyPremiumAv ||
        onlyPlayable;

      if (needsEditionCheck) {
        return t.editions.some(editionMatchesFacet);
      }

      return true;
    });

    const sorted = [...result];
    sorted.sort((a, b) => {
      switch (sortMode) {
        case 'year-desc':
          return b.year - a.year;
        case 'title-asc':
          return a.titleKo.localeCompare(b.titleKo, 'ko');
        case 'editions-desc':
          return b.editions.length - a.editions.length;
        default:
          return b.updatedAt.localeCompare(a.updatedAt);
      }
    });

    return sorted;
  }, [
    titles,
    query,
    selectedFormat,
    selectedCountry,
    onlyKoreanSub,
    onlyBonusSub,
    onlyDub,
    onlyPremiumAv,
    onlyPlayable,
    onlyBookmarked,
    bookmarks,
    sortMode,
  ]);

  const activeTitle = useMemo(
    () => titles.find((t) => t.slug === activeSlug) ?? null,
    [titles, activeSlug]
  );

  function handleSearchKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape' && query) {
      e.stopPropagation();
      handleQueryChange('');
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Summary Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <button
          type="button"
          onClick={resetFilters}
          className={`text-left rounded-xl border p-3.5 transition-colors ${
            !hasActiveFilters
              ? 'border-violet-500/40 bg-violet-500/5 dark:border-violet-400/40 dark:bg-violet-400/10'
              : 'border-border bg-card hover:border-foreground/25'
          }`}
        >
          <div className="text-xs text-muted-foreground">수록 작품</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-foreground">
              {summaryStats.totalTitles}
            </span>
            <span className="text-xs text-muted-foreground">편</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            handleFormatChange(selectedFormat === '4K UHD' ? 'ALL' : '4K UHD')
          }
          className={`text-left rounded-xl border p-3.5 transition-colors ${
            selectedFormat === '4K UHD'
              ? 'border-violet-500/45 bg-violet-500/5 dark:border-violet-400/45 dark:bg-violet-400/10'
              : 'border-border bg-card hover:border-foreground/25'
          }`}
        >
          <div className="text-xs text-muted-foreground">4K UHD 판본</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-foreground">
              {summaryStats.uhdTitles}
            </span>
            <span className="text-xs text-muted-foreground">작품</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setOnlyBonusSub((v) => !v)}
          className={`text-left rounded-xl border p-3.5 transition-colors ${
            onlyBonusSub
              ? 'border-violet-500/45 bg-violet-500/5 dark:border-violet-400/45 dark:bg-violet-400/10'
              : 'border-border bg-card hover:border-foreground/25'
          }`}
        >
          <div className="text-xs text-muted-foreground">서플 자막 포함</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-foreground">
              {summaryStats.bonusSubTitles}
            </span>
            <span className="text-xs text-muted-foreground">작품</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setOnlyDub((v) => !v)}
          className={`text-left rounded-xl border p-3.5 transition-colors ${
            onlyDub
              ? 'border-violet-500/45 bg-violet-500/5 dark:border-violet-400/45 dark:bg-violet-400/10'
              : 'border-border bg-card hover:border-foreground/25'
          }`}
        >
          <div className="text-xs text-muted-foreground">한국어 더빙</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-foreground">
              {summaryStats.dubTitles}
            </span>
            <span className="text-xs text-muted-foreground">작품</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setOnlyBookmarked((v) => !v)}
          className={`col-span-2 sm:col-span-1 text-left rounded-xl border p-3.5 transition-colors ${
            onlyBookmarked
              ? 'border-violet-500/45 bg-violet-500/5 dark:border-violet-400/45 dark:bg-violet-400/10'
              : 'border-border bg-card hover:border-foreground/25'
          }`}
        >
          <div className="text-xs text-muted-foreground">내 위시 · 보유</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-foreground">
              {summaryStats.bookmarkCount}
            </span>
            <span className="text-xs text-muted-foreground">개 저장됨</span>
          </div>
        </button>
      </div>

      {/* 2. Collapsible Quick Guide Panel */}
      <div className="rounded-xl border border-border bg-card">
        <button
          type="button"
          onClick={() => setGuideOpen((v) => !v)}
          aria-expanded={guideOpen}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-foreground hover:bg-muted/40 transition-colors rounded-xl"
        >
          <span className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-violet-600 dark:text-violet-400 shrink-0" />
            <span>해외 블루레이 직구 체크리스트 · 검증 등급 안내</span>
          </span>
          {guideOpen ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
        </button>

        {guideOpen && (
          <div className="border-t border-border px-4 py-4 space-y-4 text-xs leading-relaxed text-muted-foreground">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg border border-border/80 bg-muted/30 p-3.5 space-y-1.5">
                <div className="font-semibold text-foreground flex items-center gap-1.5">
                  <Disc3 className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                  <span>4K UHD 코드프리와 동봉 2K 디스크 함정</span>
                </div>
                <p>
                  4K UHD 규격은 기본적으로 <strong>코드 프리(Region Free)</strong>라 전 세계
                  플레이어에서 재생됩니다. 다만 영국·독일·프랑스 4K 콤보팩에 함께 들어있는{' '}
                  <strong>동봉 2K 블루레이(부가영상 포함)</strong>는 <strong>Region B</strong>로
                  잠긴 경우가 많아 국내 기기에서 재생되지 않을 수 있습니다.
                </p>
              </div>

              <div className="rounded-lg border border-border/80 bg-muted/30 p-3.5 space-y-1.5">
                <div className="font-semibold text-foreground flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                  <span>2K 블루레이 지역코드 (한국 = Region A)</span>
                </div>
                <p>
                  한국은 <strong>미국·캐나다·일본·홍콩·대만</strong>과 동일한{' '}
                  <strong>Region A</strong>입니다. 일반 블루레이(2K BD)는 북미·일본 직구 시
                  국내 정발 플레이어와 100% 호환되지만, 유럽(영국·독일·프랑스) 2K 판본은 올코드
                  표기가 없는 한 Region B 제한 여부를 확인해야 합니다.
                </p>
              </div>
            </div>

            <div>
              <div className="mb-2 font-semibold text-foreground">검증 신뢰도 4단계 기준</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {(Object.keys(VERIFICATION_META) as VerificationTier[]).map((tier) => {
                  const meta = VERIFICATION_META[tier];
                  return (
                    <div
                      key={tier}
                      className="rounded-lg border border-border/70 bg-background/60 p-2.5 space-y-1"
                    >
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <p className="text-[11px] text-muted-foreground">{meta.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg border border-border/80 bg-muted/30 p-3 text-[11px] leading-relaxed text-muted-foreground">
              <strong className="font-semibold text-foreground">
                아마존 상품 페이지 스펙란에 <code className="font-mono">Korean</code> 표기가 빠져 있어도 실제 디스크에 수록된 경우가 많습니다.
              </strong>{' '}
              해외판 겉면(J-card) 표기 누락 관행 때문이며, 주문 전 본 아카이브의 판본명과 동봉 디스크 지역코드를 함께 확인해 주세요.
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
              <span className="font-medium text-foreground/80">직구 가이드 &amp; AV 스펙 참고</span>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <a
                  href="/culture/amazon-bluray-import-guide-1-setup/"
                  className="inline-flex items-center gap-0.5 font-medium text-violet-700 hover:underline dark:text-violet-300"
                >
                  <span>직구 준비·결제·프라임 가이드</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href="/culture/amazon-bluray-import-guide-2-shipping-refund/"
                  className="inline-flex items-center gap-0.5 font-medium text-violet-700 hover:underline dark:text-violet-300"
                >
                  <span>직배송·VAT·관세·환불 가이드</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href="/culture/dolby-vision-atmos-cinema-guide/"
                  className="inline-flex items-center gap-0.5 font-medium text-violet-700 hover:underline dark:text-violet-300"
                >
                  <span>Dolby Vision · Atmos 가이드</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href="/money/4k-bluray-player-tv-home-theater-guide/"
                  className="inline-flex items-center gap-0.5 font-medium text-violet-700 hover:underline dark:text-violet-300"
                >
                  <span>4K 플레이어·TV·사운드 입문 가이드</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Search & Multi-Facet Filter Bar */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-3.5">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="작품명(한/영), 감독, 스튜디오, 특이사항 검색..."
              aria-label="블루레이 작품 검색"
              className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleQueryChange('')}
                aria-label="검색어 지우기"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Sort & View controls */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="정렬 기준"
              className="rounded-lg border border-input bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-violet-500 focus:outline-none"
            >
              <option value="updated">최신 업데이트순</option>
              <option value="year-desc">개봉 최신순</option>
              <option value="title-asc">가나다순</option>
              <option value="editions-desc">해외 판본 많은순</option>
            </select>

            <div
              className="inline-flex rounded-lg border border-border bg-background p-0.5"
              role="group"
              aria-label="보기 방식"
            >
              <button
                type="button"
                onClick={() => setViewMode('card')}
                aria-label="카드 보기"
                aria-pressed={viewMode === 'card'}
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === 'card'
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="테이블 보기"
                aria-pressed={viewMode === 'table'}
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === 'table'
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Format & Country pills */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 pt-1 border-t border-border/60">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-muted-foreground">포맷</span>
            {FORMAT_OPTIONS.map((fmt) => {
              const active = selectedFormat === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => handleFormatChange(fmt)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-violet-500/45 bg-violet-500/10 text-violet-700 dark:border-violet-400/45 dark:bg-violet-400/15 dark:text-violet-300'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`}
                >
                  {fmt === 'ALL' ? '전체' : fmt}
                </button>
              );
            })}
          </div>

          <span className="hidden lg:block h-4 w-px bg-border" />

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-muted-foreground">발매국</span>
            <button
              type="button"
              onClick={() => handleCountryChange('ALL')}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                selectedCountry === 'ALL'
                  ? 'border-violet-500/45 bg-violet-500/10 text-violet-700 dark:border-violet-400/45 dark:bg-violet-400/15 dark:text-violet-300'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              전체
            </button>
            {COUNTRY_FILTER_LIST.map((code) => {
              const meta = COUNTRY_META[code];
              const count = countryCounts[code] ?? 0;
              const active = selectedCountry === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleCountryChange(active ? 'ALL' : code)}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs transition-colors ${
                    active
                      ? 'border-violet-500/45 bg-violet-500/10 font-medium text-violet-700 dark:border-violet-400/45 dark:bg-violet-400/15 dark:text-violet-300'
                      : count === 0
                        ? 'border-border/60 bg-background/50 text-muted-foreground/50 hover:text-muted-foreground'
                        : 'border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`}
                >
                  <span>{meta.flag}</span>
                  <span>{meta.labelKo}</span>
                  <span className="font-mono text-[10px] opacity-70">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Boolean toggle chips + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border/60">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <Filter className="h-3 w-3" />
              조건
            </span>
            {[
              {
                label: '본편 한자막 O',
                active: onlyKoreanSub,
                onClick: () => setOnlyKoreanSub((v) => !v),
              },
              {
                label: '서플 자막',
                active: onlyBonusSub,
                onClick: () => setOnlyBonusSub((v) => !v),
              },
              {
                label: '한국어 더빙',
                active: onlyDub,
                onClick: () => setOnlyDub((v) => !v),
              },
              {
                label: 'Dolby Vision / Atmos',
                active: onlyPremiumAv,
                onClick: () => setOnlyPremiumAv((v) => !v),
              },
              {
                label: '국내 바로 재생(코드프리·A)',
                active: onlyPlayable,
                onClick: () => setOnlyPlayable((v) => !v),
              },
              {
                label: '내 북마크',
                active: onlyBookmarked,
                onClick: () => setOnlyBookmarked((v) => !v),
              },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                aria-pressed={chip.active}
                onClick={chip.onClick}
                className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                  chip.active
                    ? 'border-violet-500/45 bg-violet-500/10 font-medium text-violet-700 dark:border-violet-400/45 dark:bg-violet-400/15 dark:text-violet-300'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>
              검색 결과 <strong className="font-mono text-foreground">{filteredTitles.length}</strong>편
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/60 transition-colors"
              >
                <RotateCcw className="h-3 w-3" />
                초기화
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Empty State */}
      {filteredTitles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 py-14 px-6 text-center space-y-3">
          <p className="text-sm font-medium text-foreground">
            선택한 조건에 맞는 타이틀이 없습니다.
          </p>
          <p className="text-xs text-muted-foreground">
            현재 아카이브에 등록된 {summaryStats.totalTitles}편 중 일치하는 결과가 없습니다. 국가·포맷 조건을 완화하거나 필터를 초기화해 보세요.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            필터 전체 초기화
          </button>
        </div>
      ) : viewMode === 'card' ? (
        /* 5A. Card Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTitles.map((item) => {
            const formats = Array.from(new Set(item.editions.map((e) => e.format)));
            const bestTier = getBestVerification(item.editions);
            const tierMeta = VERIFICATION_META[bestTier];
            const krMeta = KR_STATUS_META[item.krReleaseStatus];
            const mark = bookmarks[item.slug];

            const hasDolbyVision = item.editions.some((e) =>
              e.hdr?.includes('Dolby Vision')
            );
            const hasAtmos = item.editions.some((e) =>
              e.audio?.includes('Dolby Atmos')
            );
            const hasBonusSub = item.editions.some(
              (e) => e.koreanSubBonus === 'yes'
            );
            const hasDub = item.editions.some((e) => e.koreanDub);

            return (
              <article
                key={item.slug}
                className="group flex flex-col justify-between rounded-xl border border-border bg-card p-4 transition-colors hover:border-violet-500/40 dark:hover:border-violet-400/40"
              >
                <div className="space-y-3">
                  {/* Top metadata row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {formats.map((fmt) => (
                        <span
                          key={fmt}
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${getFormatBadgeClass(fmt)}`}
                        >
                          {fmt}
                        </span>
                      ))}
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {item.year} · {item.studio}
                      </span>
                    </div>

                    <span
                      className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${krMeta.badgeClass}`}
                    >
                      {krMeta.label}
                    </span>
                  </div>

                  {/* Title + Director */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveSlug(item.slug)}
                      className="text-left group-hover:text-violet-700 dark:group-hover:text-violet-300 transition-colors"
                    >
                      <h2 className="text-base font-bold leading-snug text-foreground group-hover:text-violet-700 dark:group-hover:text-violet-300">
                        {item.titleKo}
                      </h2>
                    </button>
                    <p className="mt-0.5 text-xs text-muted-foreground truncate">
                      {item.titleEn} · {item.director}
                    </p>
                  </div>

                  {/* Summary */}
                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {item.summary}
                  </p>

                  {/* Country Edition Matrix Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {item.editions.map((ed) => {
                      const cMeta = COUNTRY_META[ed.country];
                      const style = getEditionChipStyle(ed);
                      const shortFmt = ed.format === '4K UHD' ? '4K' : ed.format === '3D BD' ? '3D' : '2K';
                      return (
                        <button
                          key={ed.id}
                          type="button"
                          onClick={() => setActiveSlug(item.slug)}
                          title={`${cMeta.labelKo} ${ed.label} — ${style.statusText}`}
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-80 ${style.chipClass}`}
                        >
                          <span>{cMeta.flag}</span>
                          <span className="font-mono">{cMeta.short}</span>
                          <span className="font-mono text-[10px] opacity-80">{shortFmt}</span>
                          {style.isTrap && (
                            <span className="line-through opacity-80">한</span>
                          )}
                          {style.isWarn && (
                            <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-4 pt-3 border-t border-border/70 space-y-2.5">
                  {/* Feature & Verification row */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1">
                      {hasDolbyVision && (
                        <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground/80">
                          DV
                        </span>
                      )}
                      {hasAtmos && (
                        <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground/80">
                          Atmos
                        </span>
                      )}
                      {hasBonusSub && (
                        <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground/80">
                          서플자막
                        </span>
                      )}
                      {hasDub && (
                        <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground/80">
                          더빙
                        </span>
                      )}
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${tierMeta.badgeClass}`}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      {tierMeta.shortLabel}
                    </span>
                  </div>

                  {/* Actions row */}
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleBookmark(item.slug)}
                      aria-label={`${item.titleKo} 북마크 전환`}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                        mark === 'owned'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-400/10 dark:text-emerald-300'
                          : mark === 'wish'
                            ? 'border-violet-500/40 bg-violet-500/10 text-violet-700 dark:border-violet-400/40 dark:bg-violet-400/10 dark:text-violet-300'
                            : 'border-border bg-background text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {mark ? (
                        <BookmarkCheck className="h-3.5 w-3.5" />
                      ) : (
                        <Bookmark className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {mark === 'owned' ? '보유중' : mark === 'wish' ? '위시' : '저장'}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setActiveSlug(item.slug)}
                        className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                      >
                        <Columns2 className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>판본 비교</span>
                      </button>
                      <a
                        href={`/bluray/${item.slug}/`}
                        className="inline-flex items-center gap-0.5 rounded-md border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-700 hover:bg-violet-500/15 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-300 transition-colors"
                      >
                        <span>상세</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* 5B. Compact Table View */
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">작품명</th>
                <th className="px-3 py-3 font-medium">포맷</th>
                <th className="px-3 py-3 font-medium">해외 판본 · 한글자막 현황</th>
                <th className="px-3 py-3 font-medium">서플 / 더빙</th>
                <th className="px-3 py-3 font-medium">검증 등급</th>
                <th className="px-4 py-3 text-right font-medium">비교 · 상세</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filteredTitles.map((item) => {
                const formats = Array.from(new Set(item.editions.map((e) => e.format)));
                const bestTier = getBestVerification(item.editions);
                const tierMeta = VERIFICATION_META[bestTier];
                const hasBonusSub = item.editions.some(
                  (e) => e.koreanSubBonus === 'yes'
                );
                const hasDub = item.editions.some((e) => e.koreanDub);

                return (
                  <tr key={item.slug} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 align-top">
                      <button
                        type="button"
                        onClick={() => setActiveSlug(item.slug)}
                        className="text-left font-semibold text-foreground hover:text-violet-700 dark:hover:text-violet-300"
                      >
                        {item.titleKo}
                      </button>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        {item.titleEn} ({item.year})
                      </div>
                    </td>

                    <td className="px-3 py-3 align-top">
                      <div className="flex flex-wrap gap-1">
                        {formats.map((fmt) => (
                          <span
                            key={fmt}
                            className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${getFormatBadgeClass(fmt)}`}
                          >
                            {fmt}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-3 py-3 align-top">
                      <div className="flex flex-wrap gap-1">
                        {item.editions.map((ed) => {
                          const cMeta = COUNTRY_META[ed.country];
                          const style = getEditionChipStyle(ed);
                          const shortFmt =
                            ed.format === '4K UHD'
                              ? '4K'
                              : ed.format === '3D BD'
                                ? '3D'
                                : '2K';
                          return (
                            <span
                              key={ed.id}
                              className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] ${style.chipClass}`}
                            >
                              <span>{cMeta.flag}</span>
                              <span className="font-mono">{cMeta.short}</span>
                              <span className="font-mono text-[10px] opacity-80">
                                {shortFmt}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </td>

                    <td className="px-3 py-3 align-top text-[11px] text-muted-foreground">
                      <div className="space-y-0.5">
                        <div>서플 자막: {hasBonusSub ? 'O' : '판본별 확인'}</div>
                        {hasDub && <div className="text-foreground">한국어 더빙 O</div>}
                      </div>
                    </td>

                    <td className="px-3 py-3 align-top">
                      <span
                        className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${tierMeta.badgeClass}`}
                      >
                        {tierMeta.shortLabel}
                      </span>
                    </td>

                    <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveSlug(item.slug)}
                          className="rounded border border-border bg-background px-2 py-1 text-[11px] font-medium text-foreground hover:bg-muted"
                        >
                          비교
                        </button>
                        <a
                          href={`/bluray/${item.slug}/`}
                          className="rounded border border-violet-500/30 bg-violet-500/10 px-2 py-1 text-[11px] font-medium text-violet-700 hover:bg-violet-500/15 dark:text-violet-300"
                        >
                          상세
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 6. Edition Comparison Modal */}
      {activeTitle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bluray-modal-title"
          onClick={() => setActiveSlug(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${KR_STATUS_META[activeTitle.krReleaseStatus].badgeClass}`}
                  >
                    {KR_STATUS_META[activeTitle.krReleaseStatus].label}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {activeTitle.year} · {activeTitle.studio}
                  </span>
                  {activeTitle.genres.map((g) => (
                    <span
                      key={g}
                      className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                    >
                      {g}
                    </span>
                  ))}
                </div>
                <h3
                  id="bluray-modal-title"
                  className="text-lg sm:text-xl font-bold text-foreground"
                >
                  {activeTitle.titleKo}{' '}
                  <span className="font-normal text-sm text-muted-foreground">
                    ({activeTitle.titleEn})
                  </span>
                </h3>
                <p className="text-xs text-muted-foreground">
                  감독: {activeTitle.director} · 수록 판본 {activeTitle.editions.length}종
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveSlug(null)}
                aria-label="판본 비교 닫기"
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              <p className="text-sm leading-relaxed text-foreground/90">
                {activeTitle.summary}
              </p>

              {activeTitle.collectorNote && (
                <div className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-3.5 text-xs leading-relaxed text-foreground/90 dark:border-violet-400/25 dark:bg-violet-400/10">
                  <div className="mb-1 flex items-center gap-1.5 font-semibold text-violet-700 dark:text-violet-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>수집 메모</span>
                  </div>
                  <p className="text-muted-foreground">{activeTitle.collectorNote}</p>
                </div>
              )}

              {activeTitle.relatedPost && (
                <a
                  href={activeTitle.relatedPost.href}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-2.5 text-xs hover:bg-muted/70 transition-colors"
                >
                  <span className="truncate">
                    <span className="mr-2 font-semibold text-violet-700 dark:text-violet-300">
                      연관 포스트
                    </span>
                    <span className="text-foreground">{activeTitle.relatedPost.title}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </a>
              )}

              {/* Editions Side-by-Side Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeTitle.editions.map((ed) => {
                  const cMeta = COUNTRY_META[ed.country];
                  const tMeta = VERIFICATION_META[ed.verification];
                  const mainSub = SUBTITLE_STATUS_META[ed.koreanSubMain];
                  const bonusSub = SUBTITLE_STATUS_META[ed.koreanSubBonus];
                  const mainPlayable = isKoreaPlayable(ed.regionMain);
                  const bonusPlayable = ed.regionBonus
                    ? isKoreaPlayable(ed.regionBonus)
                    : null;
                  const amazonUrl = buildAmazonUrl(
                    ed,
                    `${activeTitle.titleEn} ${ed.format}`
                  );

                  return (
                    <div
                      key={ed.id}
                      className="flex flex-col justify-between rounded-xl border border-border bg-background p-4 space-y-3"
                    >
                      <div className="space-y-3">
                        {/* Edition header */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-sm">{cMeta.flag}</span>
                              <span className="text-xs font-semibold text-foreground">
                                {cMeta.labelKo}
                              </span>
                              <span
                                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${getFormatBadgeClass(ed.format)}`}
                              >
                                {ed.format}
                              </span>
                              {ed.packaging && ed.packaging !== 'Standard' && (
                                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                  {ed.packaging}
                                </span>
                              )}
                              {ed.releaseYear && (
                                <span className="font-mono text-[10px] text-muted-foreground">
                                  {ed.releaseYear}
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-medium text-foreground">
                              {ed.label}
                            </div>
                          </div>
                        </div>

                        {/* Main vs Bonus Matrix */}
                        <div className="grid grid-cols-2 gap-2 rounded-lg border border-border/70 bg-muted/30 p-2.5 text-[11px]">
                          <div className="space-y-1">
                            <div className="text-[10px] font-medium text-muted-foreground">
                              메인 디스크
                            </div>
                            <div className={mainSub.toneClass}>{mainSub.label}</div>
                            <div className="flex items-center gap-1 text-[10px]">
                              <span className="font-mono text-foreground">
                                {formatRegionLabel(ed.regionMain)}
                              </span>
                              <span
                                className={
                                  mainPlayable
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-rose-700 dark:text-rose-400'
                                }
                              >
                                ({mainPlayable ? '국내 재생 O' : '제한 주의'})
                              </span>
                            </div>
                          </div>

                          <div className="space-y-1 border-l border-border/60 pl-2.5">
                            <div className="text-[10px] font-medium text-muted-foreground">
                              서플 · 동봉 디스크
                            </div>
                            <div className={bonusSub.toneClass}>
                              서플: {bonusSub.short}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                              {ed.regionBonus && (
                                <span
                                  className={
                                    bonusPlayable
                                      ? 'font-mono text-emerald-700 dark:text-emerald-400'
                                      : 'font-mono text-amber-700 dark:text-amber-400'
                                  }
                                >
                                  동봉 {formatRegionLabel(ed.regionBonus)}
                                </span>
                              )}
                              {ed.koreanDub && (
                                <span className="inline-flex items-center gap-0.5 text-foreground font-medium">
                                  <Volume2 className="h-3 w-3" />
                                  더빙 O
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* HDR / Audio chips */}
                        {(ed.hdr?.length || ed.audio?.length || ed.imaxEnhanced) && (
                          <div className="flex flex-wrap gap-1">
                            {ed.hdr?.map((h) => (
                              <span
                                key={h}
                                className="rounded border border-border/70 bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] text-foreground/80"
                              >
                                {h}
                              </span>
                            ))}
                            {ed.audio?.map((a) => (
                              <span
                                key={a}
                                className="rounded border border-border/70 bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] text-foreground/80"
                              >
                                {a}
                              </span>
                            ))}
                            {ed.imaxEnhanced && (
                              <span className="rounded border border-violet-500/30 bg-violet-500/10 px-1.5 py-0.5 font-mono text-[10px] text-violet-700 dark:text-violet-300">
                                IMAX Enhanced
                              </span>
                            )}
                          </div>
                        )}

                        {/* Caution alert */}
                        {ed.caution && (
                          <div className="flex items-start gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11px] leading-relaxed text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200">
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>{ed.caution}</span>
                          </div>
                        )}
                      </div>

                      {/* Footer: Verification + Amazon Store Link */}
                      <div className="space-y-2 pt-2 border-t border-border/60">
                        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
                          <span
                            className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-medium ${tMeta.badgeClass}`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {tMeta.label}
                          </span>
                          {ed.sources && ed.sources.length > 0 && (
                            <span className="text-muted-foreground truncate">
                              출처: {ed.sources.map((s) => s.name).join(' · ')}
                            </span>
                          )}
                        </div>

                        {amazonUrl ? (
                          <a
                            href={amazonUrl}
                            target="_blank"
                            rel={getAmazonLinkRel(ed.country)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground hover:border-violet-500/40 hover:bg-muted/60 transition-colors"
                          >
                            <span>{cMeta.flag}</span>
                            <span>Amazon {cMeta.short}에서 판본 확인</span>
                            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                          </a>
                        ) : (
                          <div className="rounded-lg border border-dashed border-border px-3 py-1.5 text-center text-[11px] text-muted-foreground">
                            아마존 미지원 지역 (현지 전문몰·오픈마켓 참고)
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/30 px-5 py-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                <span>
                  갱신일: <span className="font-mono">{activeTitle.updatedAt}</span>
                </span>
                <span aria-hidden="true">·</span>
                <a
                  href="/culture/amazon-bluray-import-guide-1-setup/"
                  className="font-medium text-violet-700 hover:underline dark:text-violet-300"
                >
                  직구 처음이라면? 가이드
                </a>
              </div>
              <a
                href={`/bluray/${activeTitle.slug}/`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-medium text-background hover:opacity-90 transition-opacity"
              >
                <span>전체 스펙 상세 페이지 열기</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
