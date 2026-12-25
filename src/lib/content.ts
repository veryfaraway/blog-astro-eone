import { getCollection, type CollectionEntry } from 'astro:content';
import { isVisiblePost } from './utils';

export const SECTIONS = ['life', 'money', 'culture', 'tools', 'dev'] as const;
export type Section = (typeof SECTIONS)[number];

export type PostEntry<S extends Section = Section> = CollectionEntry<S>;

/**
 * Extracts URL slug from entry id (e.g., '2026/11/my-post' or '2026/11/my-post.en' -> 'my-post')
 */
export function getPostSlug(id: string): string {
  return id
    .replace(/\.(md|mdx)$/i, '')
    .split('/')
    .pop()!
    .replace(/\.en$/i, '');
}

interface PostQueryOptions {
  lang?: 'ko' | 'en';
}

/**
 * Validates that there are no duplicate slugs within the same section and language,
 * and warns if a filename's `.en` suffix disagrees with its frontmatter `lang`.
 */
function validateSlugUniqueness<S extends Section>(posts: CollectionEntry<S>[], section: S, lang?: string) {
  const seen = new Map<string, string>();
  for (const post of posts) {
    const hasEnSuffix = /\.en(\.(md|mdx))?$/i.test(post.id);
    if ((hasEnSuffix && post.data.lang !== 'en') || (!hasEnSuffix && post.data.lang === 'en')) {
      console.warn(
        `[Content Warning] Filename suffix and frontmatter lang mismatch in section "${section}":\n` +
        `  - id: ${post.id}, lang: ${post.data.lang}`
      );
    }

    const slug = getPostSlug(post.id);
    const key = lang ? slug : `${post.data.lang}:${slug}`;
    if (seen.has(key)) {
      console.warn(
        `[Content Warning] Duplicate slug "${slug}" detected in section "${section}" (${lang ?? post.data.lang}):\n` +
        `  - First: ${seen.get(key)}\n` +
        `  - Conflicting: ${post.id}`
      );
    } else {
      seen.set(key, post.id);
    }
  }
}

/**
 * Compares two posts for reverse-chronological listing (newest first).
 *
 * When multiple posts share the exact same timestamp (e.g., YYYY-MM-DD),
 * posts in the same series are grouped together and ordered by `series_order`
 * descending (latest part first) so lists and prev/next links stay consistent
 * with multi-day series.
 */
export function comparePosts(
  a: CollectionEntry<Section>,
  b: CollectionEntry<Section>
): number {
  const timeDiff = b.data.date.getTime() - a.data.date.getTime();
  if (timeDiff !== 0) return timeDiff;

  const groupA = a.data.series
    ? `series:${a.data.series}`
    : `post:${a.collection}/${getPostSlug(a.id)}`;
  const groupB = b.data.series
    ? `series:${b.data.series}`
    : `post:${b.collection}/${getPostSlug(b.id)}`;
  if (groupA !== groupB) {
    return groupA < groupB ? -1 : 1;
  }

  const orderDiff = (b.data.series_order ?? 0) - (a.data.series_order ?? 0);
  if (orderDiff !== 0) return orderDiff;

  const keyA = `${a.collection}/${a.id}`;
  const keyB = `${b.collection}/${b.id}`;
  return keyA < keyB ? -1 : keyA > keyB ? 1 : 0;
}

/**
 * Builds the ordered series TOC/navigation list (1st -> last) for a post.
 * Supports both same-section and cross-section series (e.g., dev Part 1 + money Part 2).
 */
export function getSeriesPosts(
  allPosts: { post: PostEntry; section: Section }[],
  seriesName: string | undefined
) {
  if (!seriesName) return undefined;

  return allPosts
    .filter(({ post }) => post.data.series === seriesName)
    .sort((a, b) => {
      const orderDiff =
        (a.post.data.series_order ?? Number.MAX_SAFE_INTEGER) -
        (b.post.data.series_order ?? Number.MAX_SAFE_INTEGER);
      if (orderDiff !== 0) return orderDiff;

      const timeDiff = a.post.data.date.getTime() - b.post.data.date.getTime();
      if (timeDiff !== 0) return timeDiff;

      const keyA = `${a.section}/${a.post.id}`;
      const keyB = `${b.section}/${b.post.id}`;
      return keyA < keyB ? -1 : keyA > keyB ? 1 : 0;
    })
    .map(({ post, section }) => ({
      title: post.data.title,
      slug: getPostSlug(post.id),
      section,
      series_order: post.data.series_order,
    }));
}

/**
 * Fetches and filters posts for a given section, sorted by date descending.
 */
export async function getSectionPosts<S extends Section>(
  section: S,
  options?: PostQueryOptions
): Promise<CollectionEntry<S>[]> {
  const lang = options?.lang;
  const posts = await getCollection(section, (entry) => {
    if (lang && entry.data.lang !== lang) return false;
    return isVisiblePost(entry);
  });

  validateSlugUniqueness(posts, section, lang);

  return (posts as CollectionEntry<S>[]).sort(comparePosts);
}

/**
 * Fetches all posts across all sections, sorted by date descending.
 */
export async function getAllPosts(
  options?: PostQueryOptions
): Promise<CollectionEntry<Section>[]> {
  const lists = await Promise.all(
    SECTIONS.map((section) => getSectionPosts(section, options))
  );

  return lists.flat().sort(comparePosts);
}
