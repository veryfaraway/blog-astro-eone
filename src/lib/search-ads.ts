import { SEARCH_ADS, type SearchAdItem } from '../data/search-ads';

function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function scoreKeyword(
  normQ: string,
  compactQ: string,
  tokens: string[],
  keyword: string
): number {
  const normKw = normalizeText(keyword);
  const compactKw = normKw.replace(/\s+/g, '');
  if (!compactKw) return 0;

  // 1글자 키워드("듄" 등)도 완전 일치 시 매칭 허용
  if (normKw === normQ || compactKw === compactQ) {
    return 100;
  }

  // 1글자 검색어("루" 등)나 1글자 키워드의 부분 문자열 오매칭 방지
  if (compactQ.length < 2 || compactKw.length < 2) {
    return 0;
  }

  if (normQ.includes(normKw) || compactQ.includes(compactKw)) {
    return 60 + Math.min(compactKw.length, 20);
  }

  if (normKw.includes(normQ) || compactKw.includes(compactQ)) {
    return 40 + Math.min(compactQ.length, 20);
  }

  const kwWords = new Set(normKw.split(' '));
  let tokenScore = 0;

  for (const token of tokens) {
    if (token === normKw || kwWords.has(token)) {
      tokenScore += 30;
    } else if (normKw.includes(token)) {
      tokenScore += 15;
    }
  }

  return tokenScore;
}

/**
 * 검색어와 가장 잘 매칭되는 쿠팡 파트너스 광고 1건을 반환합니다.
 * 매칭되는 키워드가 없으면 null을 반환합니다.
 */
export function matchSearchAd(
  query: string,
  ads: SearchAdItem[] = SEARCH_ADS
): SearchAdItem | null {
  const normQ = normalizeText(query);
  const compactQ = normQ.replace(/\s+/g, '');
  if (!compactQ) return null;

  const tokens = Array.from(
    new Set(normQ.split(' ').filter((token) => token.length >= 2))
  );

  let bestAd: SearchAdItem | null = null;
  let bestScore = 0;
  let bestPriority = -Infinity;

  for (const ad of ads) {
    if (ad.enabled === false) continue;

    let adScore = 0;
    for (const keyword of ad.keywords) {
      const kwScore = scoreKeyword(normQ, compactQ, tokens, keyword);
      if (kwScore > adScore) {
        adScore = kwScore;
      }
    }

    if (adScore <= 0) continue;

    const priority = ad.priority ?? 0;
    if (
      adScore > bestScore ||
      (adScore === bestScore && priority > bestPriority)
    ) {
      bestAd = ad;
      bestScore = adScore;
      bestPriority = priority;
    }
  }

  return bestAd;
}
