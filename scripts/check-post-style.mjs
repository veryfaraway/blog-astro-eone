// @ts-check
/**
 * 블로그 포스트(.mdx / .md) 결정적 스타일 · 탈-AI · CommonMark 안전성 점검 스크립트.
 *
 * toss/technical-writing + epoko77-ai/im-not-ai 실증 지표 + blog-astro-eone MDX 규격을 통합하여
 * LLM 호출 없이 0원으로 구조적 AI 티, 고위험 은유/번역투, 문장 리듬, CommonMark 파싱 함정을 점검한다.
 *
 * 사용법:
 *   pnpm check:style src/content/dev/2026/12/example.mdx
 *   pnpm check:style src/content/dev/2026/12/a.mdx src/content/tools/2026/12/b.mdx
 *   pnpm check:style --strict <파일...>   # WARN 발생 시에도 exit 1
 *   pnpm check:style --json <파일...>     # JSON 요약 출력
 *
 * 종료 코드:
 *   0 — ERROR 없음 (기본 모드에서는 WARN이 있어도 0)
 *   1 — ERROR 발견 (또는 --strict 모드에서 WARN 발견)
 *   2 — 잘못된 인자 / 파일 없음
 */

import { readFileSync, statSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const ROOT = process.cwd();

/**
 * @typedef {'ERROR' | 'WARN' | 'INFO'} Severity
 * @typedef {{ severity: Severity, rule: string, message: string, line?: number, sample?: string }} Finding
 */

/**
 * Frontmatter를 파싱하고 본문 시작 라인(1-indexed)을 반환한다.
 * @param {string[]} lines
 */
function parseFrontmatter(lines) {
  /** @type {Record<string, string>} */
  const meta = {};
  if (lines[0]?.trim() !== '---') {
    return { meta, bodyStartLine: 1 };
  }
  let endIdx = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === '---') {
      endIdx = i;
      break;
    }
    const m = lines[i].match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (m) {
      meta[m[1]] = m[2].replace(/^['"]|['"]$/g, '').trim();
    }
  }
  if (endIdx === -1) return { meta, bodyStartLine: 1 };
  return { meta, bodyStartLine: endIdx + 2 };
}

/**
 * 인라인 코드와 마크다운 링크 URL을 마스킹해 오탐을 방지한다.
 * @param {string} line
 */
function stripInlineCodeAndUrls(line) {
  return line
    .replace(/`[^`]*`/g, ' CODE ')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' URL ');
}

/**
 * 직접 인용문("...", “...”, 「...」)을 마스킹한다 (Do-NOT list).
 * @param {string} text
 */
function maskDirectQuotes(text) {
  return text
    .replace(/“[^”]{2,}”/g, ' QUOTE ')
    .replace(/「[^」]{2,}」/g, ' QUOTE ')
    .replace(/"[^"\n]{4,}"/g, ' QUOTE ');
}

/**
 * 인라인 마크다운 강조/JSX 인라인 컴포넌트 태그를 벗겨 순수 산문 텍스트로 만든다.
 * @param {string} line
 */
function toPlainProse(line) {
  return stripInlineCodeAndUrls(line)
    .replace(/<(?:LinkInline|PersonInline|StockInline|PlayerInline)\b[^>]*label="([^"]+)"[^>]*\/?>/g, '$1')
    .replace(/<(?:PersonInline|StockInline|PlayerInline)\b[^>]*name="([^"]+)"[^>]*\/?>/g, '$1')
    .replace(/<\/?[A-Za-z][A-Za-z0-9_-]*(?:\s[^>]*)?\/?>/g, ' ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * MDX 본문을 스캔해 코드 블록, SVG, 멀티라인 JSX, 표, 헤딩, 산문 라인으로 분류한다.
 * @param {string[]} lines
 * @param {number} bodyStartLine 1-indexed
 */
function scanMdxBody(lines, bodyStartLine) {
  let inCodeFence = false;
  let fenceChar = '';
  let inSvg = false;
  let inHtmlComment = false;
  let inJsxOpenTag = false;

  /** @type {{ lineNo: number, raw: string, masked: string, inTable: boolean, isBlockquote: boolean, isHeading: boolean, headingLevel: number }[]} */
  const textLines = [];
  /** @type {{ lineNo: number, raw: string, plain: string, paraId: number }[]} */
  const proseLines = [];
  /** @type {{ lineNo: number, level: number, text: string }[]} */
  const headings = [];
  /** @type {{ lineNo: number, raw: string }[]} */
  const rawBodyLines = [];

  let paraId = 0;
  let inPara = false;

  for (let idx = bodyStartLine - 1; idx < lines.length; idx += 1) {
    const lineNo = idx + 1;
    const raw = lines[idx];
    const trimmed = raw.trim();

    rawBodyLines.push({ lineNo, raw });

    // HTML comment
    if (inHtmlComment) {
      if (trimmed.includes('-->')) inHtmlComment = false;
      inPara = false;
      continue;
    }
    if (trimmed.startsWith('<!--')) {
      if (!trimmed.includes('-->')) inHtmlComment = true;
      inPara = false;
      continue;
    }

    // JSX comment
    if (/^\{\/\*.*\*\/\}$/.test(trimmed)) {
      inPara = false;
      continue;
    }

    // Code fence
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
    if (fenceMatch) {
      if (!inCodeFence) {
        inCodeFence = true;
        fenceChar = fenceMatch[1][0];
      } else if (fenceMatch[1][0] === fenceChar) {
        inCodeFence = false;
        fenceChar = '';
      }
      inPara = false;
      continue;
    }
    if (inCodeFence) continue;

    // Inline SVG / figure blocks
    if (inSvg) {
      if (/<\/(?:svg|figure)>/i.test(trimmed)) inSvg = false;
      inPara = false;
      continue;
    }
    if (/<svg[\s>]/i.test(trimmed) || (/<figure[\s>]/i.test(trimmed) && !trimmed.includes('</figure>'))) {
      if (!/<\/(?:svg|figure)>/i.test(trimmed)) inSvg = true;
      inPara = false;
      continue;
    }

    // Top-level imports / exports
    if (/^(?:import|export)\s+/.test(trimmed)) {
      inPara = false;
      continue;
    }

    // Multiline JSX block component open tag (e.g. <CloudinaryImage\n ... \n/>)
    if (inJsxOpenTag) {
      if (trimmed.includes('>')) inJsxOpenTag = false;
      inPara = false;
      continue;
    }
    if (
      /^<[A-Z][A-Za-z0-9]*\b/.test(trimmed) &&
      !/^<(?:LinkInline|PersonInline|StockInline|PlayerInline)\b/.test(trimmed)
    ) {
      if (!trimmed.includes('>')) {
        inJsxOpenTag = true;
        inPara = false;
        continue;
      }
      // Single-line block JSX tag like <MovieCard ... /> or <Alert type="tip">
      if (/^<[A-Z][A-Za-z0-9]*\b[^>]*\/?>$/.test(trimmed)) {
        inPara = false;
        continue;
      }
    }
    if (/^<\/[A-Za-z][A-Za-z0-9]*>$/.test(trimmed) || /^<div\b[^>]*>$/.test(trimmed)) {
      inPara = false;
      continue;
    }

    if (trimmed === '' || /^[-*_]{3,}$/.test(trimmed)) {
      inPara = false;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    const isHeading = Boolean(headingMatch);
    const headingLevel = headingMatch ? headingMatch[1].length : 0;
    const isTable = /^\|.*\|$/.test(trimmed) || /^\|?[\s:-]+\|[\s|:-]+$/.test(trimmed);
    const isBlockquote = trimmed.startsWith('>');

    const masked = stripInlineCodeAndUrls(raw);
    textLines.push({
      lineNo,
      raw,
      masked,
      inTable: isTable,
      isBlockquote,
      isHeading,
      headingLevel,
    });

    if (isHeading && headingMatch) {
      headings.push({ lineNo, level: headingLevel, text: headingMatch[2].trim() });
      inPara = false;
      continue;
    }

    if (isTable || isBlockquote) {
      inPara = false;
      continue;
    }

    // List items start their own logical block so rhythm/paragraph checks stay clean
    const isListItem = /^(?:[-*+]|\d+[.)])\s+/.test(trimmed);
    const contentLine = isListItem ? trimmed.replace(/^(?:[-*+]|\d+[.)])\s+/, '') : trimmed;
    const plain = toPlainProse(contentLine);

    if (!plain || plain.length < 2) {
      inPara = false;
      continue;
    }

    if (!inPara || isListItem) {
      paraId += 1;
      inPara = !isListItem;
    }

    proseLines.push({ lineNo, raw, plain, paraId });
  }

  return { textLines, proseLines, headings, rawBodyLines };
}

/**
 * 문단을 문장 단위로 분리한다 (소수점·버전번호·약어 오분할 방지).
 * @param {string} text
 * @returns {string[]}
 */
function splitKoreanSentences(text) {
  const protectedText = text
    .replace(/(\d)\.(\d)/g, '$1<DOT>$2')
    .replace(/\b([A-Za-z])\.([A-Za-z])\./g, '$1<DOT>$2<DOT>');
  const parts = protectedText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/<DOT>/g, '.').trim())
    .filter((s) => s.length >= 4 && /[가-힣]/.test(s));
  return parts;
}

/** @type {{ id: string, label: string, regex: RegExp, exclude?: RegExp }[]} */
const FORBIDDEN_CLICHES = [
  { id: 'CLICHE-INTRO', label: '상투적 거대 담론 도입', regex: /현대\s*(?:사회|소프트웨어\s*개발|소프트웨어|웹\s*개발|웹|개발)\s*(?:환경)?에서|눈부신\s*발전/ },
  { id: 'CLICHE-META', label: '메타 담화(안내/말에 대한 말)', regex: /(?:자세히\s*)?(?:알아보겠|살펴보겠)습니다|본격적으로\s*살펴보기에\s*앞서|앞서\s*설명했듯이|여러분도\s*아실\s*것입니다/ },
  { id: 'CLICHE-HYPE', label: '인위적 감탄·의의 과장', regex: /놀랍게도|흥미롭게도|주목할\s*만한\s*(?:점은|사실은|부분은)|시사하는\s*바가\s*크/ },
  { id: 'CLICHE-END', label: '기계적 맺음말', regex: /지금까지\s*.{1,30}(?:알아보았|살펴보았)습니다|도움이\s*되셨길\s*바랍니다|결론적으로\s*말씀드리면|요약하자면/ },
  { id: 'CLICHE-SLOT', label: '내용 없는 반론 슬롯(D-12)', regex: /(?:^|[.!?]\s*)(?:과제도\s*남아\s*있|한계도\s*분명하|아쉬운\s*점도\s*있)(?:다|습니다)/ },
];

/** @type {{ id: string, label: string, regex: RegExp, exclude?: RegExp }[]} */
const HIGH_RISK_LEXICON = [
  {
    id: 'LEX-UNLOCK',
    label: '비유 "잠금 해제"(AST-01)',
    regex: /잠금\s*해제/,
    exclude: /스마트폰|화면|계정|기능|비밀번호|기기|아이폰|iPhone|안드로이드|앱|단말|지문|패턴|부트로더|Mac|윈도우|Windows|잠금\s*화면|자동\s*잠금/i,
  },
  {
    id: 'LEX-LENS',
    label: '생성형 은유 "렌즈"(L-17)',
    regex: /(?:세|두|네|여러|다양한|새로운)\s*(?:가지\s*)?렌즈|렌즈로\s*(?:보면|바라보|살펴보|읽)/,
    exclude: /카메라|망원|광각|안경|콘택트|초점|조리개/,
  },
  {
    id: 'LEX-WHEEL',
    label: '생성형 은유 "바퀴"(WEB-001)',
    regex: /(?:두|세)\s*(?:개의\s*)?바퀴|성장의\s*바퀴|바퀴를\s*굴리/,
    exclude: /자전거|자동차|차량|수레|쳇바퀴|역사의\s*수레바퀴|타이어|마차|휠/,
  },
  {
    id: 'LEX-LAYER',
    label: '추상 은유 "층위"(L-34)',
    regex: /층위/,
    exclude: /지층|고고학|퇴적/,
  },
  {
    id: 'LEX-PILLAR',
    label: '생성형 은유 "기둥"(X-14)',
    regex: /(?:세|두|핵심|중대한)\s*(?:개의\s*)?기둥/,
    exclude: /건물|석조|건축|성당|신전|집안의\s*기둥|팀의\s*기둥/,
  },
  { id: 'LEX-TAPESTRY', label: '생성형 은유 "태피스트리"(L-23)', regex: /태피스트리/ },
  { id: 'LEX-ERODE', label: '사전 은유 "잠식"(D-14)', regex: /잠식(?:하[는고다며]|한|되)/ },
  { id: 'LEX-BLUEPRINT', label: '사전 은유 "청사진"(D-14)', regex: /청사진/ },
  { id: 'LEX-SIGNAL', label: '사전 은유 "신호탄"(WEB-043)', regex: /신호탄/ },
  {
    id: 'LEX-SENSORY',
    label: '감각 술어 평가문(D-14)',
    regex: /(?:진단|평가|현실|수치)(?:은|는)\s*(?:서늘하|냉혹하|차갑|아프)/,
  },
  { id: 'LEX-REASON', label: 'LLM 순우리말 "까닭"(WEB-024)', regex: /까닭(?:은|이|이다)/ },
  { id: 'LEX-READ-AS', label: 'LLM 말투 "~로 읽힌다"(WEB-018)', regex: /(?:으)?로\s*읽힌다/ },
  { id: 'LEX-CLOSE-ON', label: 'LLM 은유 "~에 닫힌다"(WEB-006)', regex: /에\s*닫힌다/ },
  { id: 'LEX-ANKLE', label: '관용 은유 "발목을 잡다"(WEB-042)', regex: /발목을\s*잡/ },
  { id: 'LEX-POINT-OUT', label: '훈수체 "짚고 가자"(WEB-107)', regex: /짚고\s*(?:가자|갑시다|넘어가)/ },
  { id: 'LEX-LOCK-SCOPE', label: '직역 "범위를 잠그다"(ISS)', regex: /범위를\s*잠그/ },
  { id: 'LEX-NEXT-STEP', label: '직역 "좋은 다음 걸음"(ISS)', regex: /좋은\s*다음\s*걸음/ },
  { id: 'LEX-ACHIEVE', label: '직역 "성공을 달성"(AST-34)', regex: /성공을\s*달성/ },
  { id: 'LEX-BENEFIT', label: '직역 "혜택을 경험"(AST-36)', regex: /혜택을\s*경험/ },
  { id: 'LEX-INFORMED', label: '직역 "정보에 입각한 결정"(AST-38)', regex: /정보에\s*입각한\s*결정/ },
  { id: 'TR-IN-TERMS', label: '번역투 "~에 있어서"(A-3)', regex: /에\s*있어서/ },
  { id: 'TR-DBL-PASSIVE', label: '이중 피동 "~되어지다/~지게 된다"(A-8)', regex: /되어지|되어진|지게\s*된다/ },
  {
    id: 'TR-HAVE',
    label: 'have 직역 "가지고 있다"(A-7)',
    regex: /(?:경쟁력|장점|특징|영향력|가능성|가치|의미|효과|성능)(?:을|를)\s*가지고\s*있/,
  },
];

/**
 * 단일 포스트 파일을 점검한다.
 * @param {string} filePath
 */
function analyzeFile(filePath) {
  const absPath = resolve(ROOT, filePath);
  const relPath = relative(ROOT, absPath);
  const content = readFileSync(absPath, 'utf8');
  const lines = content.split(/\r?\n/);

  const { meta, bodyStartLine } = parseFrontmatter(lines);
  const isEnglish = meta.lang === 'en' || relPath.endsWith('.en.mdx') || relPath.endsWith('.en.md');

  const { textLines, proseLines, headings, rawBodyLines } = scanMdxBody(lines, bodyStartLine);

  /** @type {Finding[]} */
  const findings = [];

  // ── 1. MDX / CommonMark 안전성 (한/영 공통) ─────────────────────
  for (const { lineNo, raw } of rawBodyLines) {
    if (/(?:import\s+Callout\b|<Callout[\s>])/.test(raw)) {
      findings.push({
        severity: 'ERROR',
        rule: 'MDX-CALLOUT',
        line: lineNo,
        message: '폐기된 Callout 컴포넌트 사용 금지 (Alert.astro 사용)',
        sample: raw.trim().slice(0, 80),
      });
    }
  }

  for (const h of headings) {
    if (h.level === 1) {
      findings.push({
        severity: 'ERROR',
        rule: 'MDX-H1',
        line: h.lineNo,
        message: '본문에 H1(#) 사용 금지 (포스트 제목과 중복)',
        sample: `# ${h.text}`,
      });
    } else if (h.level >= 4) {
      findings.push({
        severity: 'WARN',
        rule: 'IA-H4-DEPTH',
        line: h.lineNo,
        message: `H${h.level} 과다 깊이 — Toss IA 원칙: 섹션 평탄화 또는 시리즈 분할 검토`,
        sample: `${'#'.repeat(h.level)} ${h.text}`,
      });
    }
  }

  for (const tl of textLines) {
    // 1) ASCII '~' GFM strikethrough trap (outside inline code / URLs)
    // Strip inline JSX attributes on the same line (e.g. href="..." alt="...")
    const noJsxAttrs = tl.masked.replace(/<[^>]+>/g, ' ');
    const tildeMatches = noJsxAttrs.match(/~/g) || [];
    const rangeTilde = /(?:\d|[가-힣])\s*~\s*(?:\d|[가-힣])/.test(noJsxAttrs);
    if (tildeMatches.length >= 2 || rangeTilde) {
      findings.push({
        severity: 'ERROR',
        rule: 'CM-TILDE',
        line: tl.lineNo,
        message: '코드 밖 ASCII 물결표(~) — GFM 취소선(<del>) 오인 위험 (전각 ～ 또는 – 사용)',
        sample: tl.raw.trim().slice(0, 90),
      });
    }

    // 2) Bold/Italic closing punctuation followed immediately by Korean josa
    //    대칭 마커(** / *) 교차 오탐 방지를 위해 앞쪽부터 순차적으로 쌍을 소비한다.
    const boldRe = /\*\*([^*\n]+?)\*\*/g;
    /** @type {RegExpExecArray | null} */
    let bm;
    while ((bm = boldRe.exec(noJsxAttrs)) !== null) {
      const inner = bm[1];
      const nextChar = noJsxAttrs[bm.index + bm[0].length] || '';
      if (/[)"'”’]$/.test(inner) && /^[가-힣]$/.test(nextChar)) {
        findings.push({
          severity: 'ERROR',
          rule: 'CM-DELIM-JOSA',
          line: tl.lineNo,
          message: '볼드(**) 닫는 구두점 뒤 한글 조사 밀착 — CommonMark 미파싱 노출 위험',
          sample: `${bm[0]}${nextChar}`,
        });
      }
    }
    const withoutBold = noJsxAttrs.replace(/\*\*[^*\n]+?\*\*/g, ' ');
    const italicRe = /\*([^*\n]+?)\*/g;
    /** @type {RegExpExecArray | null} */
    let im;
    while ((im = italicRe.exec(withoutBold)) !== null) {
      const inner = im[1];
      const nextChar = withoutBold[im.index + im[0].length] || '';
      if (/[)"'”’]$/.test(inner) && /^[가-힣]$/.test(nextChar)) {
        findings.push({
          severity: 'ERROR',
          rule: 'CM-DELIM-JOSA',
          line: tl.lineNo,
          message: '이탤릭(*) 닫는 구두점 뒤 한글 조사 밀착 — CommonMark 미파싱 노출 위험',
          sample: `${im[0]}${nextChar}`,
        });
      }
    }
  }

  // 영문 포스트는 CommonMark·구조 점검만 수행
  if (isEnglish) {
    return {
      relPath,
      lang: 'en',
      metrics: null,
      findings,
    };
  }

  // ── 2. 순수 본문 통계 & 분량 점검 ───────────────────────────────
  const pureProseText = proseLines.map((p) => p.plain).join(' ');
  const pureCharCount = pureProseText.length;
  const wordCount = pureProseText ? pureProseText.split(/\s+/).length : 0;
  const estMinutes = Math.max(1, Math.round(wordCount / 200));

  if (pureCharCount < 1500) {
    findings.push({
      severity: 'WARN',
      rule: 'SEO-THIN',
      message: `순수 본문 ${pureCharCount.toLocaleString('en-US')}자 — SEO Thin Content 주의 (최소 1,500자 권장)`,
    });
  } else if (pureCharCount > 7000) {
    findings.push({
      severity: 'WARN',
      rule: 'IA-OVERLONG',
      message: `순수 본문 ${pureCharCount.toLocaleString('en-US')}자 (약 ${estMinutes}분) — 7,000자 초과, 압축 또는 series 분할 검토`,
    });
  }

  // ── 3. 금지 상투어 · 메타 담화 & 고위험 어휘/번역투 ────────────
  let nominalWeedCount = 0;
  let doubleParticleCount = 0;

  for (const pl of proseLines) {
    const cleanForLex = maskDirectQuotes(pl.plain);

    for (const item of FORBIDDEN_CLICHES) {
      const m = cleanForLex.match(item.regex);
      if (m && (!item.exclude || !item.exclude.test(cleanForLex))) {
        findings.push({
          severity: 'WARN',
          rule: item.id,
          line: pl.lineNo,
          message: `${item.label}: "${m[0]}"`,
          sample: pl.plain.slice(0, 90),
        });
      }
    }

    for (const item of HIGH_RISK_LEXICON) {
      const globalRe = new RegExp(
        item.regex.source,
        item.regex.flags.includes('g') ? item.regex.flags : `${item.regex.flags}g`,
      );
      for (const m of cleanForLex.matchAll(globalRe)) {
        if (m.index === undefined) continue;
        const winStart = Math.max(0, m.index - 25);
        const winEnd = Math.min(cleanForLex.length, m.index + m[0].length + 25);
        const contextWindow = cleanForLex.slice(winStart, winEnd);
        if (!item.exclude || !item.exclude.test(contextWindow)) {
          findings.push({
            severity: 'WARN',
            rule: item.id,
            line: pl.lineNo,
            message: `${item.label}: "${m[0]}"`,
            sample: pl.plain.slice(0, 90),
          });
          break;
        }
      }
    }

    const weeds = cleanForLex.match(/(?:수행|진행|실시)(?:합니다|한다|해야|하는\s*것이|이\s*필요)/g);
    if (weeds) nominalWeedCount += weeds.length;

    const dblParts = cleanForLex.match(/[가-힣]+(?:에서의|으로의|에로의|으로부터의)/g);
    if (dblParts) doubleParticleCount += dblParts.length;
  }

  if (nominalWeedCount >= 3) {
    findings.push({
      severity: 'WARN',
      rule: 'TW-NOMINAL-WEED',
      message: `한자어 명사화 잡초(수행/진행/실시) ${nominalWeedCount}회 — 직접 동사로 환원 검토 (Toss 가이드)`,
    });
  }

  if (doubleParticleCount >= 3) {
    findings.push({
      severity: 'WARN',
      rule: 'TR-DBL-PARTICLE',
      message: `이중 조사(~에서의/~으로의 등, A-19) ${doubleParticleCount}회 — 절·구로 풀어쓰기 검토`,
    });
  }

  // ── 4. 구조적 AI 티 정량 지표 (im-not-ai 실증 기반) ─────────────
  const cleanWholeProse = maskDirectQuotes(pureProseText);
  const per1kFactor = pureCharCount > 0 ? 1000 / pureCharCount : 0;

  // 4-1. A-21 범위 상승 ("단순한 X를 넘어 Y")
  for (const pl of proseLines) {
    const clean = maskDirectQuotes(pl.plain);
    const m = clean.match(/단순(?:한|히)\s+.{1,25}넘어/);
    if (m) {
      findings.push({
        severity: 'WARN',
        rule: 'AI-A21-BEYOND',
        line: pl.lineNo,
        message: `범위 상승 번역투(A-21, 사람 글 0건): "${m[0]}" — 넘어-구 삭제 후 직서 권장`,
        sample: pl.plain.slice(0, 90),
      });
    }
  }

  // 4-2. C-8 대칭 대구 ("A가 아니라 B", "것이 아니라")
  const antithesisMatches =
    cleanWholeProse.match(/[가-힣0-9A-Za-z)\]]+(?:이|가)\s*아니라\s+|[가-힣]+\s*(?:것이|게)\s*아니라\s+/g) || [];
  const antithesisPer1k = antithesisMatches.length * per1kFactor;
  if (antithesisMatches.length >= 4 && antithesisPer1k >= 1.5) {
    findings.push({
      severity: 'WARN',
      rule: 'AI-C8-ANTITHESIS',
      message: `대칭 대구("A가 아니라 B", C-8) ${antithesisMatches.length}회 (${antithesisPer1k.toFixed(1)}/1k자) — 1～2회만 남기고 비대칭 평서문으로 해체 검토`,
    });
  }

  // 4-3. C-11 연결어미 직후 쉼표 밀도
  const endingCommaMatches =
    cleanWholeProse.match(/[가-힣]{2,}(?:고|며|지만|면서|아서|어서|는데),/g) || [];
  const endingCommaPer1k = endingCommaMatches.length * per1kFactor;
  if (endingCommaMatches.length >= 4 && endingCommaPer1k >= 4.0) {
    findings.push({
      severity: 'WARN',
      rule: 'AI-C11-COMMA',
      message: `연결어미 뒤 쉼표(C-11) ${endingCommaMatches.length}회 (${endingCommaPer1k.toFixed(1)}/1k자 ≥ 4.0) — 습관적 쉼표 절반가량 축소 검토`,
    });
  }

  // 4-4. D-8 분열문 & D-10 도치 결산 & I-4 당위 결말
  const cleftMatches =
    cleanWholeProse.match(/(?:핵심|중요한\s*것|문제|관건)은\s+.{2,35}(?:이다|입니다|점이다|데\s*있다)/g) || [];
  if (cleftMatches.length >= 3) {
    findings.push({
      severity: 'WARN',
      rule: 'AI-D8-CLEFT',
      message: `분열문 공식("핵심은/중요한 것은 ~이다", D-8) ${cleftMatches.length}회 — 주어·서술어 직결 검토`,
    });
  }

  const invertedReasonMatches = cleanWholeProse.match(/(?:하는|인|된)\s*이유(?:다|입니다)/g) || [];
  if (invertedReasonMatches.length >= 2) {
    findings.push({
      severity: 'WARN',
      rule: 'AI-D10-REASON',
      message: `역방향 도치 결산("~하는 이유다", D-10) ${invertedReasonMatches.length}회 — 문서당 1회 이하 권장`,
    });
  }

  // 문단별 그룹핑
  /** @type {Map<number, { lineNo: number, plain: string, raw: string }[]>} */
  const paragraphs = new Map();
  for (const pl of proseLines) {
    if (!paragraphs.has(pl.paraId)) paragraphs.set(pl.paraId, []);
    paragraphs.get(pl.paraId)?.push(pl);
  }

  let deonticParaEndCount = 0;
  let consecutiveEndingHits = 0;
  let boldOveruseParas = 0;
  /** @type {number[]} */
  const sentenceLengths = [];

  for (const [, pLines] of paragraphs) {
    const pText = pLines.map((x) => x.plain).join(' ');
    const pRaw = pLines.map((x) => x.raw).join(' ');
    const sentences = splitKoreanSentences(pText);

    if (sentences.length > 0) {
      const lastSent = sentences[sentences.length - 1];
      if (/(?:할\s*필요가\s*있|해야\s*(?:한다|합니다)|해야\s*해요)/.test(lastSent)) {
        deonticParaEndCount += 1;
      }
    }

    // E-1 문장 길이 수집 & E-2 동일 종결어미 연속 (합쇼체 3글자 단위 구분)
    let prevEnding = '';
    let streak = 0;
    for (const s of sentences) {
      sentenceLengths.push(s.length);
      const endMatch = s.match(/([가-힣]{2,3})[.!?]$/);
      const rawEnd = endMatch ? endMatch[1] : '';
      const ending = rawEnd.endsWith('니다') ? rawEnd : rawEnd.slice(-2);
      const streakLimit = ending.endsWith('니다') ? 5 : 4;
      if (ending && ending === prevEnding) {
        streak += 1;
        if (streak === streakLimit) {
          consecutiveEndingHits += 1;
          findings.push({
            severity: 'WARN',
            rule: 'AI-E2-ENDING',
            line: pLines[0].lineNo,
            message: `동일 종결어미("...${ending}.") ${streakLimit}문장 이상 연속 — 문장 호흡·어미 변주 권장`,
          });
        }
      } else {
        prevEnding = ending;
        streak = 1;
      }
    }

    // J-1 문단당 볼드 과밀 (정보형 블로그 특성을 고려해 7회+ 밀집 기준 적용)
    const boldSpans = pRaw.match(/\*\*[^*\n]+\*\*/g) || [];
    if (boldSpans.length >= 7) {
      boldOveruseParas += 1;
    }
  }

  if (deonticParaEndCount >= 3) {
    findings.push({
      severity: 'WARN',
      rule: 'AI-I4-DEONTIC',
      message: `당위("~해야 한다/~할 필요가 있다")로 끝나는 문단 ${deonticParaEndCount}개(I-4) — 문단 중간 이동 또는 구체 동사화 검토`,
    });
  }

  if (boldOveruseParas >= 2) {
    findings.push({
      severity: 'WARN',
      rule: 'AI-J1-BOLD',
      message: `볼드(**) 7회 이상 밀집 문단 ${boldOveruseParas}개(J-1) — 핵심 키워드 1～3곳만 남기고 절제 검토`,
    });
  }

  // E-1 장문 결핍 체크
  const longSentenceCount = sentenceLengths.filter((len) => len >= 90).length;
  const avgSentLen =
    sentenceLengths.length > 0
      ? sentenceLengths.reduce((acc, n) => acc + n, 0) / sentenceLengths.length
      : 0;
  const sentStdDev =
    sentenceLengths.length > 1
      ? Math.sqrt(
          sentenceLengths.reduce((acc, n) => acc + (n - avgSentLen) ** 2, 0) / sentenceLengths.length,
        )
      : 0;

  if (sentenceLengths.length >= 15 && longSentenceCount === 0) {
    findings.push({
      severity: 'WARN',
      rule: 'AI-E1-NO-LONG',
      message: `90자 이상 장문 0개 (총 ${sentenceLengths.length}문장, 평균 ${avgSentLen.toFixed(1)}자) — 단조로운 리듬 주의, 인접 문장 자연 결합 검토`,
    });
  }

  // C-10 콜론 부제 헤딩 도배 체크
  const h2Headings = headings.filter((h) => h.level === 2);
  const colonH2Count = h2Headings.filter((h) => /:\s+\S/.test(h.text)).length;
  if (h2Headings.length >= 4 && colonH2Count / h2Headings.length >= 0.7) {
    findings.push({
      severity: 'WARN',
      rule: 'AI-C10-COLON-H2',
      message: `H2 소제목 중 콜론 부제("X: Y") 비율 ${colonH2Count}/${h2Headings.length} (${Math.round((colonH2Count / h2Headings.length) * 100)}%) — 단조로운 소제목 공식 완화 검토`,
    });
  }

  return {
    relPath,
    lang: 'ko',
    metrics: {
      pureCharCount,
      wordCount,
      estMinutes,
      sentenceCount: sentenceLengths.length,
      avgSentLen: Number(avgSentLen.toFixed(1)),
      sentStdDev: Number(sentStdDev.toFixed(1)),
      longSentenceCount,
      antithesisCount: antithesisMatches.length,
      antithesisPer1k: Number(antithesisPer1k.toFixed(2)),
      endingCommaCount: endingCommaMatches.length,
      endingCommaPer1k: Number(endingCommaPer1k.toFixed(2)),
      consecutiveEndingHits,
    },
    findings,
  };
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const jsonMode = args.includes('--json');
  const files = args.filter((a) => !a.startsWith('--'));

  if (files.length === 0) {
    console.error('사용법: pnpm check:style [--strict] [--json] <파일경로...>');
    process.exit(2);
  }

  const results = [];
  let totalErrors = 0;
  let totalWarns = 0;

  for (const file of files) {
    const abs = resolve(ROOT, file);
    try {
      if (!statSync(abs).isFile()) {
        console.error(`오류: 파일이 아닙니다 — ${file}`);
        process.exit(2);
      }
    } catch {
      console.error(`오류: 파일을 찾을 수 없습니다 — ${file}`);
      process.exit(2);
    }

    const res = analyzeFile(file);
    results.push(res);
    totalErrors += res.findings.filter((f) => f.severity === 'ERROR').length;
    totalWarns += res.findings.filter((f) => f.severity === 'WARN').length;
  }

  if (jsonMode) {
    console.log(JSON.stringify({ totalErrors, totalWarns, results }, null, 2));
  } else {
    for (const r of results) {
      const errs = r.findings.filter((f) => f.severity === 'ERROR');
      const warns = r.findings.filter((f) => f.severity === 'WARN');
      const badge = errs.length > 0 ? '[FAIL]' : warns.length > 0 ? '[WARN]' : '[OK]  ';

      console.log(`\n${badge} ${r.relPath} (${r.lang})`);
      if (r.metrics) {
        const m = r.metrics;
        console.log(
          `       본문 ${m.pureCharCount.toLocaleString('en-US')}자 (~${m.estMinutes}분) | ` +
            `${m.sentenceCount}문장 (평균 ${m.avgSentLen}자, σ=${m.sentStdDev}, 90자+ ${m.longSentenceCount}개) | ` +
            `대구 ${m.antithesisCount}회(${m.antithesisPer1k}/1k) | 연결어미쉼표 ${m.endingCommaCount}회(${m.endingCommaPer1k}/1k)`,
        );
      } else {
        console.log('       영문 포스트 — MDX·CommonMark 안전성 및 헤딩 구조만 점검');
      }

      if (r.findings.length === 0) {
        console.log('       이슈 없음');
      } else {
        for (const f of r.findings) {
          const loc = f.line ? `L${f.line} ` : '';
          console.log(`       - [${f.severity}] (${f.rule}) ${loc}${f.message}`);
          if (f.sample) {
            console.log(`         ↳ ${f.sample}`);
          }
        }
      }
    }

    console.log(`\n요약: ${results.length}개 파일 점검 완료 — ERROR ${totalErrors}건, WARN ${totalWarns}건`);
  }

  if (totalErrors > 0 || (strict && totalWarns > 0)) {
    process.exit(1);
  }
}

main();
