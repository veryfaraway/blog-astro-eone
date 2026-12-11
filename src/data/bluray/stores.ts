import type {
  CountryCode,
  Edition,
  KrReleaseStatus,
  RegionCode,
  SubtitleStatus,
  VerificationTier,
} from './types';

export interface CountryMeta {
  labelKo: string;
  short: string;
  flag: string;
  amazonDomain?: string;
  defaultRegion: RegionCode;
  affiliateTag?: string;
}

export const COUNTRY_META: Record<CountryCode, CountryMeta> = {
  US: {
    labelKo: '미국',
    short: 'US',
    flag: '🇺🇸',
    amazonDomain: 'amazon.com',
    defaultRegion: 'A',
    affiliateTag: 'ultimate002-20',
  },
  CA: {
    labelKo: '캐나다',
    short: 'CA',
    flag: '🇨🇦',
    amazonDomain: 'amazon.ca',
    defaultRegion: 'A',
    affiliateTag: 'products0909-20',
  },
  UK: {
    labelKo: '영국',
    short: 'UK',
    flag: '🇬🇧',
    amazonDomain: 'amazon.co.uk',
    defaultRegion: 'B',
    affiliateTag: 'bluray0eb-21',
  },
  DE: {
    labelKo: '독일',
    short: 'DE',
    flag: '🇩🇪',
    amazonDomain: 'amazon.de',
    defaultRegion: 'B',
    affiliateTag: 'bluray014-21',
  },
  FR: {
    labelKo: '프랑스',
    short: 'FR',
    flag: '🇫🇷',
    amazonDomain: 'amazon.fr',
    defaultRegion: 'B',
    affiliateTag: 'bluray0f8-21',
  },
  JP: {
    labelKo: '일본',
    short: 'JP',
    flag: '🇯🇵',
    amazonDomain: 'amazon.co.jp',
    defaultRegion: 'A',
    affiliateTag: 'products018a-22',
  },
  IT: {
    labelKo: '이탈리아',
    short: 'IT',
    flag: '🇮🇹',
    amazonDomain: 'amazon.it',
    defaultRegion: 'B',
    affiliateTag: 'products0c3-21',
  },
  ES: {
    labelKo: '스페인',
    short: 'ES',
    flag: '🇪🇸',
    amazonDomain: 'amazon.es',
    defaultRegion: 'B',
    affiliateTag: 'products0b5-21',
  },
  HK: {
    labelKo: '홍콩',
    short: 'HK',
    flag: '🇭🇰',
    defaultRegion: 'A',
  },
  TW: {
    labelKo: '대만',
    short: 'TW',
    flag: '🇹🇼',
    defaultRegion: 'A',
  },
};

export interface VerificationMeta {
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
}

export const VERIFICATION_META: Record<VerificationTier, VerificationMeta> = {
  owner: {
    label: '소장·직접 재생 확인',
    shortLabel: '소장 확인',
    description: '운영자가 실물 디스크를 보유하고 국내 플레이어에서 직접 재생·자막을 확인했습니다.',
    badgeClass:
      'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-300',
  },
  'cross-verified': {
    label: '다중 출처 교차검증',
    shortLabel: '교차검증',
    description: 'Blu-ray.com 스펙, 디비디프라임 실물 후기, 스튜디오 공용 디스크 정보를 교차 확인했습니다.',
    badgeClass:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300',
  },
  'community-db': {
    label: '해외 DB 표기 (구매 전 확인)',
    shortLabel: '커뮤니티 DB',
    description: '해외 DB 위키·수입사 정보 기준입니다. 재발매·판본별 변동 여지가 있어 구매 전 재확인을 권합니다.',
    badgeClass:
      'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300',
  },
  'legacy-2013': {
    label: '2013 DP 아카이브 수집본',
    shortLabel: '2013 아카이브',
    description: '2013년 디비디프라임 등 국내 커뮤니티에서 수집한 2K/3D 블루레이 판본 기록입니다.',
    badgeClass:
      'border-border bg-muted text-muted-foreground',
  },
};

export const KR_STATUS_META: Record<
  KrReleaseStatus,
  { label: string; badgeClass: string }
> = {
  released: {
    label: '국내 정발',
    badgeClass: 'border-border bg-muted/60 text-muted-foreground',
  },
  oop: {
    label: '국내 절판·품절',
    badgeClass:
      'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300',
  },
  unreleased: {
    label: '국내 미정발',
    badgeClass:
      'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-300',
  },
};

export const SUBTITLE_STATUS_META: Record<
  SubtitleStatus,
  { label: string; short: string; toneClass: string }
> = {
  yes: {
    label: '한글자막 수록',
    short: 'O',
    toneClass: 'text-emerald-700 dark:text-emerald-400 font-semibold',
  },
  partial: {
    label: '판본·디스크별 일부 수록',
    short: '일부',
    toneClass: 'text-amber-700 dark:text-amber-400 font-semibold',
  },
  no: {
    label: '한글자막 미수록',
    short: '미수록',
    toneClass: 'text-rose-700 dark:text-rose-400 font-semibold',
  },
  unknown: {
    label: '미확인',
    short: '미확인',
    toneClass: 'text-muted-foreground',
  },
};

export function isKoreaPlayable(region: RegionCode): boolean {
  return region === 'FREE' || region === 'A' || region === 'AB';
}

export function formatRegionLabel(region: RegionCode): string {
  switch (region) {
    case 'FREE':
      return 'Region Free';
    case 'A':
      return 'Region A';
    case 'B':
      return 'Region B';
    case 'C':
      return 'Region C';
    case 'AB':
      return 'Region A/B';
    default:
      return '코드 미확인';
  }
}

export function hasAffiliateTag(country: CountryCode): boolean {
  return Boolean(COUNTRY_META[country]?.affiliateTag);
}

export function getAmazonLinkRel(country: CountryCode): string {
  return hasAffiliateTag(country) ? 'sponsored noopener noreferrer' : 'noopener noreferrer';
}

export function buildAmazonUrl(edition: Edition, fallbackQuery: string): string | null {
  const meta = COUNTRY_META[edition.country];
  if (!meta?.amazonDomain) return null;

  const base = edition.amazonAsin
    ? `https://www.${meta.amazonDomain}/dp/${encodeURIComponent(edition.amazonAsin)}`
    : `https://www.${meta.amazonDomain}/s?k=${encodeURIComponent(edition.amazonQuery ?? fallbackQuery)}`;

  if (!meta.affiliateTag) return base;
  const separator = base.includes('?') ? '&' : '?';
  return `${base}${separator}tag=${encodeURIComponent(meta.affiliateTag)}`;
}
