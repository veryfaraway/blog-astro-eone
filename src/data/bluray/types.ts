export type DiscFormat = '4K UHD' | '2K BD' | '3D BD';

export type CountryCode =
  | 'US'
  | 'UK'
  | 'DE'
  | 'FR'
  | 'CA'
  | 'JP'
  | 'IT'
  | 'ES'
  | 'HK'
  | 'TW';

export type RegionCode = 'FREE' | 'A' | 'B' | 'C' | 'AB' | 'UNKNOWN';

export type VerificationTier =
  | 'owner'
  | 'cross-verified'
  | 'community-db'
  | 'legacy-2013';

export type SubtitleStatus = 'yes' | 'partial' | 'no' | 'unknown';

export type KrReleaseStatus = 'released' | 'oop' | 'unreleased';

export type HdrFormat = 'Dolby Vision' | 'HDR10+' | 'HDR10';
export type AudioFormat = 'Dolby Atmos' | 'DTS:X' | 'DTS-HD MA' | 'TrueHD';
export type PackagingType = 'Standard' | 'Steelbook' | 'Boxset' | 'Collector';

export interface EditionSource {
  name: string;
  url?: string;
}

export interface Edition {
  id: string;
  country: CountryCode;
  format: DiscFormat;
  label: string;
  releaseYear?: number;
  regionMain: RegionCode;
  regionBonus?: RegionCode;
  koreanSubMain: SubtitleStatus;
  koreanSubBonus: SubtitleStatus;
  koreanDub?: boolean;
  hdr?: HdrFormat[];
  audio?: AudioFormat[];
  imaxEnhanced?: boolean;
  packaging?: PackagingType;
  verification: VerificationTier;
  sources?: EditionSource[];
  caution?: string;
  amazonQuery?: string;
  amazonAsin?: string;
}

export interface BlurayTitle {
  slug: string;
  titleKo: string;
  titleEn: string;
  year: number;
  director: string;
  studio: string;
  imdbId?: string;
  genres: string[];
  krReleaseStatus: KrReleaseStatus;
  summary: string;
  collectorNote?: string;
  relatedPost?: {
    title: string;
    href: string;
  };
  editions: Edition[];
  updatedAt: string;
}
