// @ts-check
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const CATALOG_PATH = join(ROOT, 'src', 'data', 'bluray', 'catalog.json');

const VALID_FORMATS = new Set(['4K UHD', '2K BD', '3D BD']);
const VALID_COUNTRIES = new Set(['US', 'UK', 'DE', 'FR', 'CA', 'JP', 'IT', 'ES', 'HK', 'TW']);
const VALID_REGIONS = new Set(['FREE', 'A', 'B', 'C', 'AB', 'UNKNOWN']);
const VALID_SUB_STATUS = new Set(['yes', 'partial', 'no', 'unknown']);
const VALID_VERIFICATIONS = new Set(['owner', 'cross-verified', 'community-db', 'legacy-2013']);
const VALID_KR_STATUS = new Set(['released', 'oop', 'unreleased']);
const VALID_HDR = new Set(['Dolby Vision', 'HDR10+', 'HDR10']);
const VALID_AUDIO = new Set(['Dolby Atmos', 'DTS:X', 'DTS-HD MA', 'TrueHD']);
const VALID_PACKAGING = new Set(['Standard', 'Steelbook', 'Boxset', 'Collector']);
const VALID_SECTIONS = new Set(['life', 'money', 'culture', 'tools', 'dev']);

/**
 * Recursively collects lowercase slugs of Korean .md/.mdx files under a directory.
 * @param {string} dir
 * @returns {Set<string>}
 */
function collectPostSlugs(dir) {
  /** @type {Set<string>} */
  const slugs = new Set();
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return slugs;
  }

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      for (const s of collectPostSlugs(fullPath)) {
        slugs.add(s);
      }
    } else if (entry.isFile() && /\.(md|mdx)$/i.test(entry.name) && !/\.en\.(md|mdx)$/i.test(entry.name)) {
      slugs.add(entry.name.replace(/\.(md|mdx)$/i, '').toLowerCase());
    }
  }
  return slugs;
}

/** @type {Map<string, Set<string>>} */
const sectionSlugsCache = new Map();

/**
 * Checks whether a published/ko markdown post exists for section + slug.
 * @param {string} section
 * @param {string} slug
 * @returns {boolean}
 */
function postExists(section, slug) {
  let cached = sectionSlugsCache.get(section);
  if (!cached) {
    cached = collectPostSlugs(join(ROOT, 'src', 'content', section));
    sectionSlugsCache.set(section, cached);
  }
  return cached.has(slug.toLowerCase());
}

/**
 * Checks whether string is valid YYYY-MM-DD calendar date.
 * @param {unknown} value
 * @returns {boolean}
 */
function isValidDateStr(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

function main() {
  /** @type {string[]} */
  const errors = [];

  /** @type {unknown} */
  let catalog;
  try {
    catalog = JSON.parse(readFileSync(CATALOG_PATH, 'utf-8'));
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[bluray:check] JSON 파싱 실패 (${CATALOG_PATH}): ${msg}`);
    process.exit(1);
  }

  if (!Array.isArray(catalog) || catalog.length === 0) {
    console.error('[bluray:check] catalog.json은 비어 있지 않은 배열이어야 합니다.');
    process.exit(1);
  }

  /** @type {Set<string>} */
  const seenSlugs = new Set();
  /** @type {Set<string>} */
  const seenEditionIds = new Set();
  /** @type {Record<string, number>} */
  const tierCounts = {
    owner: 0,
    'cross-verified': 0,
    'community-db': 0,
    'legacy-2013': 0,
  };
  let totalEditions = 0;
  let uhdTitleCount = 0;

  catalog.forEach((rawItem, idx) => {
    const item = /** @type {Record<string, any>} */ (rawItem);
    const ctx = `[#${idx} ${item?.slug ?? 'unknown'}]`;

    if (!item || typeof item !== 'object') {
      errors.push(`${ctx} 항목이 객체가 아닙니다.`);
      return;
    }

    // Required string fields
    for (const field of ['slug', 'titleKo', 'titleEn', 'director', 'studio', 'summary', 'updatedAt']) {
      if (typeof item[field] !== 'string' || item[field].trim() === '') {
        errors.push(`${ctx} 필수 문자열 필드 누락: ${field}`);
      }
    }

    if (typeof item.slug === 'string') {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) {
        errors.push(`${ctx} slug는 영문 소문자·숫자·하이픈(kebab-case)이어야 합니다.`);
      }
      if (seenSlugs.has(item.slug)) {
        errors.push(`${ctx} 중복 slug: ${item.slug}`);
      }
      seenSlugs.add(item.slug);
    }

    if (typeof item.year !== 'number' || !Number.isInteger(item.year) || item.year < 1920 || item.year > 2035) {
      errors.push(`${ctx} 유효하지 않은 개봉 연도(year): ${item.year}`);
    }

    if (
      !Array.isArray(item.genres) ||
      item.genres.length === 0 ||
      item.genres.some((/** @type {unknown} */ g) => typeof g !== 'string' || !g.trim())
    ) {
      errors.push(`${ctx} genres는 1개 이상의 문자열 배열이어야 합니다.`);
    }

    if (!VALID_KR_STATUS.has(item.krReleaseStatus)) {
      errors.push(`${ctx} 유효하지 않은 krReleaseStatus: ${item.krReleaseStatus}`);
    }

    if (!isValidDateStr(item.updatedAt)) {
      errors.push(`${ctx} updatedAt은 유효한 YYYY-MM-DD 형식이어야 합니다: ${item.updatedAt}`);
    }

    // Check no ASCII ~ in Korean prose fields
    for (const textField of ['titleKo', 'summary', 'collectorNote']) {
      const val = item[textField];
      if (typeof val === 'string' && val.includes('~')) {
        errors.push(`${ctx} ${textField}에 ASCII 물결표(~)가 포함되어 있습니다. 전각 물결표(～) 또는 대시(–)를 사용하세요.`);
      }
    }

    // Verify relatedPost link target exists on disk
    if (item.relatedPost !== undefined) {
      const href = item.relatedPost?.href;
      const title = item.relatedPost?.title;
      if (typeof title !== 'string' || !title.trim() || typeof href !== 'string' || !href.startsWith('/')) {
        errors.push(`${ctx} relatedPost 형식이 잘못되었습니다.`);
      } else {
        const match = href.match(/^\/([a-z]+)\/([^/]+)\/?$/);
        if (match && VALID_SECTIONS.has(match[1])) {
          const [, section, postSlug] = match;
          if (!postExists(section, postSlug)) {
            errors.push(`${ctx} relatedPost 대상 파일 없음: ${href}`);
          }
        }
      }
    }

    // Validate editions
    if (!Array.isArray(item.editions) || item.editions.length === 0) {
      errors.push(`${ctx} editions 배열이 비어 있습니다.`);
      return;
    }

    if (item.editions.some((/** @type {Record<string, any>} */ e) => e?.format === '4K UHD')) {
      uhdTitleCount += 1;
    }

    item.editions.forEach((/** @type {unknown} */ rawEd, /** @type {number} */ eIdx) => {
      const ed = /** @type {Record<string, any>} */ (rawEd);
      const eCtx = `${ctx} edition[#${eIdx} ${ed?.id ?? 'unknown'}]`;
      totalEditions += 1;

      if (!ed || typeof ed !== 'object') {
        errors.push(`${eCtx} 판본이 객체가 아닙니다.`);
        return;
      }

      if (typeof ed.id !== 'string' || !ed.id.trim()) {
        errors.push(`${eCtx} edition.id 누락`);
      } else {
        if (seenEditionIds.has(ed.id)) {
          errors.push(`${eCtx} 중복 edition.id: ${ed.id}`);
        }
        seenEditionIds.add(ed.id);
      }

      if (!VALID_COUNTRIES.has(ed.country)) errors.push(`${eCtx} 잘못된 country: ${ed.country}`);
      if (!VALID_FORMATS.has(ed.format)) errors.push(`${eCtx} 잘못된 format: ${ed.format}`);
      if (typeof ed.label !== 'string' || !ed.label.trim()) errors.push(`${eCtx} label 누락`);

      if (!VALID_REGIONS.has(ed.regionMain)) errors.push(`${eCtx} 잘못된 regionMain: ${ed.regionMain}`);
      if (ed.regionBonus !== undefined && !VALID_REGIONS.has(ed.regionBonus)) {
        errors.push(`${eCtx} 잘못된 regionBonus: ${ed.regionBonus}`);
      }

      if (!VALID_SUB_STATUS.has(ed.koreanSubMain)) {
        errors.push(`${eCtx} 잘못된 koreanSubMain: ${ed.koreanSubMain}`);
      }
      if (!VALID_SUB_STATUS.has(ed.koreanSubBonus)) {
        errors.push(`${eCtx} 잘못된 koreanSubBonus: ${ed.koreanSubBonus}`);
      }

      if (!VALID_VERIFICATIONS.has(ed.verification)) {
        errors.push(`${eCtx} 잘못된 verification: ${ed.verification}`);
      } else {
        tierCounts[ed.verification] = (tierCounts[ed.verification] ?? 0) + 1;
      }

      if (ed.hdr !== undefined) {
        if (
          !Array.isArray(ed.hdr) ||
          ed.hdr.some((/** @type {string} */ h) => !VALID_HDR.has(h))
        ) {
          errors.push(`${eCtx} 잘못된 hdr 값`);
        }
      }

      if (ed.audio !== undefined) {
        if (
          !Array.isArray(ed.audio) ||
          ed.audio.some((/** @type {string} */ a) => !VALID_AUDIO.has(a))
        ) {
          errors.push(`${eCtx} 잘못된 audio 값`);
        }
      }

      if (ed.packaging !== undefined && !VALID_PACKAGING.has(ed.packaging)) {
        errors.push(`${eCtx} 잘못된 packaging: ${ed.packaging}`);
      }

      for (const textField of ['label', 'caution']) {
        const val = ed[textField];
        if (typeof val === 'string' && val.includes('~')) {
          errors.push(`${eCtx} ${textField}에 ASCII 물결표(~)가 포함되어 있습니다. 전각 물결표(～) 또는 대시(–)를 사용하세요.`);
        }
      }
    });
  });

  console.log('=== Blu-ray Catalog Summary ===');
  console.log(`Titles: ${catalog.length} (4K UHD included: ${uhdTitleCount})`);
  console.log(`Editions: ${totalEditions}`);
  console.log(
    `Verification breakdown: owner=${tierCounts.owner}, cross-verified=${tierCounts['cross-verified']}, community-db=${tierCounts['community-db']}, legacy-2013=${tierCounts['legacy-2013']}`
  );

  if (errors.length > 0) {
    console.error(`\n[bluray:check] ${errors.length}개 오류 발견:`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log('\n[bluray:check] 모든 스키마 · 링크 · 표기 규칙 검증 통과!');
}

main();
