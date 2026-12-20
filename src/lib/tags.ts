/**
 * Normalizes a tag label for grouping and matching across case, whitespace,
 * and hyphen variations (e.g., "macOS", "macos", "Apple Silicon", "apple-silicon").
 */
export function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase().replace(/[\s-]+/g, '');
}

/**
 * Returns the canonical tag filter URL using a fragment so search crawlers
 * converge on the single `/tags/` page instead of indexing per-tag URLs.
 */
export function getTagUrl(tag: string): string {
  return `/tags/#${encodeURIComponent(tag)}`;
}

/**
 * Safely extracts and decodes a tag query from `window.location.hash`.
 */
export function decodeTagFromHash(hash: string): string | null {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!raw) return null;

  try {
    return decodeURIComponent(raw).trim() || null;
  } catch {
    return raw.trim() || null;
  }
}
