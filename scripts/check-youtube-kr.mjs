// @ts-check
/**
 * YouTubeEmbed 한국(KR) 재생 가능 여부·외부 임베드 허용·지역 제한 검증 스크립트.
 *
 * 사용법:
 *   pnpm check:youtube <videoId> [videoId ...]
 *   pnpm check:youtube --json <videoId> [videoId ...]
 */

const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const REQUEST_TIMEOUT_MS = 15_000;
const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

/**
 * CLI 인자에서 옵션(--json)과 YouTube 영상 ID 목록을 분리·검증한다.
 * @param {string[]} argv
 * @returns {{ jsonOutput: boolean, ids: string[] }}
 */
function parseArgs(argv) {
  let jsonOutput = false;
  /** @type {string[]} */
  const ids = [];

  for (const arg of argv) {
    if (arg === '--json') {
      jsonOutput = true;
      continue;
    }
    if (!VIDEO_ID_RE.test(arg)) {
      console.error(
        `Invalid YouTube video ID: "${arg}". Expected exactly 11 characters [A-Za-z0-9_-].`,
      );
      process.exit(2);
    }
    ids.push(arg);
  }

  if (ids.length === 0) {
    console.error('Usage: pnpm check:youtube [--json] <videoId> [videoId ...]');
    process.exit(2);
  }

  return { jsonOutput, ids };
}

/**
 * HTML 내 ytInitialPlayerResponse JSON 객체를 문자열·이스케이프를 인식해 추출한다.
 * 영상 설명 등에 `;` 또는 `}`가 포함돼도 정규식 조기 종료 없이 정확히 파싱한다.
 * @param {string} html
 * @returns {Record<string, any> | null}
 */
function extractPlayerResponse(html) {
  const match = /\bytInitialPlayerResponse\s*=\s*\{/.exec(html);
  if (!match) return null;

  const startIdx = match.index + match[0].length - 1;
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = startIdx; i < html.length; i++) {
    const ch = html[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(startIdx, i + 1));
        } catch {
          return null;
        }
      }
    }
  }

  return null;
}

/**
 * 단일 YouTube 영상 ID에 대해 한국(gl=KR) 재생·임베드·국가 제한을 조회한다.
 * @param {string} id
 */
async function checkVideo(id) {
  const url = `https://www.youtube.com/watch?v=${id}&gl=KR`;
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': USER_AGENT,
        'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8',
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      return {
        id,
        ok: false,
        status: `HTTP_${response.status}`,
        reason: response.statusText || 'HTTP request failed',
        playableInEmbed: false,
        krAllowed: false,
        availableCountries: /** @type {string | number} */ ('unknown'),
        channel: '',
        title: '',
      };
    }

    const html = await response.text();
    const data = extractPlayerResponse(html);
    if (!data) {
      return {
        id,
        ok: false,
        status: 'PARSE_ERROR',
        reason: 'ytInitialPlayerResponse not found or invalid JSON',
        playableInEmbed: false,
        krAllowed: false,
        availableCountries: /** @type {string | number} */ ('unknown'),
        channel: '',
        title: '',
      };
    }

    const ps = data.playabilityStatus ?? {};
    const mf = data.microformat?.playerMicroformatRenderer ?? {};
    const vd = data.videoDetails ?? {};

    const status = typeof ps.status === 'string' ? ps.status : 'UNKNOWN';
    const reason = typeof ps.reason === 'string' ? ps.reason : null;
    const playableInEmbed = ps.playableInEmbed === true;
    const countries = Array.isArray(mf.availableCountries) ? mf.availableCountries : null;
    const krAllowed = countries === null ? true : countries.includes('KR');
    const availableCountries = countries === null ? 'unrestricted' : countries.length;
    const ok = status === 'OK' && playableInEmbed && krAllowed;

    return {
      id,
      ok,
      status,
      reason,
      playableInEmbed,
      krAllowed,
      availableCountries,
      channel: typeof vd.author === 'string' ? vd.author : '',
      title: typeof vd.title === 'string' ? vd.title : '',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      id,
      ok: false,
      status: 'FETCH_ERROR',
      reason: message,
      playableInEmbed: false,
      krAllowed: false,
      availableCountries: /** @type {string | number} */ ('unknown'),
      channel: '',
      title: '',
    };
  }
}

async function main() {
  const { jsonOutput, ids } = parseArgs(process.argv.slice(2));
  const results = await Promise.all(ids.map((id) => checkVideo(id)));
  const allOk = results.every((r) => r.ok);

  if (jsonOutput) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    for (const r of results) {
      const badge = r.ok ? '[PASS]' : '[FAIL]';
      const countriesInfo =
        typeof r.availableCountries === 'number'
          ? `${r.availableCountries} countries`
          : r.availableCountries;
      const parts = [
        `${badge} ${r.id}`,
        `status=${r.status}`,
        `playableInEmbed=${r.playableInEmbed}`,
        `krAllowed=${r.krAllowed} (${countriesInfo})`,
      ];
      if (r.reason) parts.push(`reason=${JSON.stringify(r.reason)}`);
      if (r.channel) parts.push(`channel=${JSON.stringify(r.channel)}`);
      if (r.title) parts.push(`title=${JSON.stringify(r.title)}`);
      console.log(parts.join(' | '));
    }
  }

  process.exit(allOk ? 0 : 1);
}

await main();
