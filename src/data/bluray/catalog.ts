import rawCatalog from './catalog.json';
import type { BlurayTitle } from './types';

export const BLURAY_CATALOG: BlurayTitle[] = rawCatalog as BlurayTitle[];

export function getBlurayBySlug(slug: string): BlurayTitle | undefined {
  return BLURAY_CATALOG.find((item) => item.slug === slug);
}

export function getLatestBlurayUpdatedAt(): string {
  return BLURAY_CATALOG.reduce(
    (latest, item) => (item.updatedAt > latest ? item.updatedAt : latest),
    '2026-12-08'
  );
}
