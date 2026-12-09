/**
 * fetch-market-sentiment.mjs
 *
 * GHA 또는 로컬에서 실행.
 * Tier 1 공식/원천 출처(CNN Fear & Greed, Cboe VIX/VXN CSV, Alternative.me Crypto F&G)에서
 * 최신 시장 심리·변동성 지표를 수집해 public/data/market-sentiment.json으로 저장합니다.
 *
 * API 키 불필요. 개별 출처 오류 시 기존 JSON 섹션을 보존합니다.
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT_PATH = join(ROOT, 'public/data/market-sentiment.json');

const CNN_URL = 'https://production.dataviz.cnn.io/index/fearandgreed/graphdata';
const CBOE_URLS = {
  vix: 'https://cdn.cboe.com/api/global/us_indices/daily_prices/VIX_History.csv',
  vxn: 'https://cdn.cboe.com/api/global/us_indices/daily_prices/VXN_History.csv',
};
const CRYPTO_URL = 'https://api.alternative.me/fng/?limit=2';

const CNN_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
  Referer: 'https://edition.cnn.com/markets/fear-and-greed',
  Origin: 'https://edition.cnn.com',
};

const INDICATOR_KEYS = [
  'market_momentum_sp500',
  'stock_price_strength',
  'stock_price_breadth',
  'put_call_options',
  'market_volatility_vix',
  'junk_bond_demand',
  'safe_haven_demand',
];

const round1 = (n) => Math.round(Number(n) * 10) / 10;
const round2 = (n) => Math.round(Number(n) * 100) / 100;

async function readPreviousData() {
  try {
    const raw = await readFile(OUT_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function fetchCnnFearGreed() {
  const res = await fetch(CNN_URL, {
    headers: CNN_HEADERS,
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const fg = data?.fear_and_greed;
  if (!fg || typeof fg.score !== 'number') {
    throw new Error('CNN 응답에 fear_and_greed.score가 없습니다.');
  }

  const ts = fg.timestamp || new Date().toISOString();
  const date = new Date(ts).toISOString().slice(0, 10);

  const indicators = [];
  for (const key of INDICATOR_KEYS) {
    const item = data[key];
    if (item && typeof item.score === 'number') {
      indicators.push({
        key,
        score: round1(item.score),
        rating: String(item.rating ?? '').toLowerCase(),
      });
    }
  }

  return {
    score: round1(fg.score),
    scoreInt: Math.round(fg.score),
    rating: String(fg.rating ?? '').toLowerCase(),
    date,
    timestamp: ts,
    previousClose: round1(fg.previous_close ?? fg.score),
    previous1Week: round1(fg.previous_1_week ?? fg.score),
    previous1Month: round1(fg.previous_1_month ?? fg.score),
    previous1Year: round1(fg.previous_1_year ?? fg.score),
    indicators,
  };
}

function parseCboeDate(rawDate) {
  const trimmed = rawDate.trim();
  if (trimmed.includes('/')) {
    const [m, d, y] = trimmed.split('/');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return trimmed;
}

async function fetchCboeCsv(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': CNN_HEADERS['User-Agent'] },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  const lines = text.trim().split(/\r?\n/).slice(1);

  const rows = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    const [rawDate, o, h, l, c] = line.split(',');
    const open = Number(o);
    const high = Number(h);
    const low = Number(l);
    const close = Number(c);
    if (!rawDate || [open, high, low, close].some(Number.isNaN)) continue;
    rows.push({
      date: parseCboeDate(rawDate),
      open,
      high,
      low,
      close,
    });
  }

  if (rows.length < 2) {
    throw new Error('CSV 데이터가 충분하지 않습니다.');
  }

  const prev = rows[rows.length - 2];
  const latest = rows[rows.length - 1];
  const close = round2(latest.close);
  const prevClose = round2(prev.close);
  const change = round2(close - prevClose);
  const changePercent = prevClose > 0 ? round2(((close - prevClose) / prevClose) * 100) : 0;

  return {
    date: latest.date,
    open: round2(latest.open),
    high: round2(latest.high),
    low: round2(latest.low),
    close,
    prevClose,
    change,
    changePercent,
  };
}

async function fetchCryptoFearGreed() {
  const res = await fetch(CRYPTO_URL, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const list = json?.data;
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error('Alternative.me 응답 형식 오류');
  }

  const curr = list[0];
  const prev = list[1];
  const score = parseInt(curr.value, 10);
  if (Number.isNaN(score)) {
    throw new Error('크립토 지수 점수 파싱 실패');
  }
  const tsIso = new Date(Number(curr.timestamp) * 1000).toISOString();

  return {
    score,
    rating: String(curr.value_classification ?? ''),
    previousScore: prev ? parseInt(prev.value, 10) : null,
    date: tsIso.slice(0, 10),
    timestamp: tsIso,
  };
}

const prevData = await readPreviousData();
let successCount = 0;

let cnn = prevData?.cnn ?? null;
try {
  cnn = await fetchCnnFearGreed();
  successCount += 1;
  console.log(`[fetch-market-sentiment] ✓ CNN F&G: ${cnn.scoreInt} (${cnn.score}, ${cnn.rating}) [${cnn.date}]`);
} catch (err) {
  console.warn(`[fetch-market-sentiment] ✗ CNN F&G 실패 (기존값 유지): ${err.message}`);
}

const prevCboe = prevData?.cboe ?? {};
let vix = prevCboe.vix ?? null;
try {
  vix = await fetchCboeCsv(CBOE_URLS.vix);
  successCount += 1;
  console.log(`[fetch-market-sentiment] ✓ Cboe VIX: ${vix.close} (${vix.change >= 0 ? '+' : ''}${vix.change}) [${vix.date}]`);
} catch (err) {
  console.warn(`[fetch-market-sentiment] ✗ Cboe VIX 실패 (기존값 유지): ${err.message}`);
}

let vxn = prevCboe.vxn ?? null;
try {
  vxn = await fetchCboeCsv(CBOE_URLS.vxn);
  successCount += 1;
  console.log(`[fetch-market-sentiment] ✓ Cboe VXN: ${vxn.close} (${vxn.change >= 0 ? '+' : ''}${vxn.change}) [${vxn.date}]`);
} catch (err) {
  console.warn(`[fetch-market-sentiment] ✗ Cboe VXN 실패 (기존값 유지): ${err.message}`);
}

let crypto = prevData?.crypto ?? null;
try {
  crypto = await fetchCryptoFearGreed();
  successCount += 1;
  console.log(`[fetch-market-sentiment] ✓ Crypto F&G: ${crypto.score} (${crypto.rating}) [${crypto.date}]`);
} catch (err) {
  console.warn(`[fetch-market-sentiment] ✗ Crypto F&G 실패 (기존값 유지): ${err.message}`);
}

if (successCount === 0 && !prevData) {
  console.error('[fetch-market-sentiment] 모든 출처 수집 실패 및 기존 데이터 없음.');
  process.exit(1);
}

const output = {
  updatedAt: new Date().toISOString(),
  ...(cnn ? { cnn } : {}),
  ...(vix || vxn ? { cboe: { ...(vix ? { vix } : {}), ...(vxn ? { vxn } : {}) } } : {}),
  ...(crypto ? { crypto } : {}),
};

await mkdir(dirname(OUT_PATH), { recursive: true });
await writeFile(OUT_PATH, JSON.stringify(output, null, 2) + '\n', 'utf-8');
console.log(`[fetch-market-sentiment] 저장 완료: public/data/market-sentiment.json (신규 수집 ${successCount}/4개)`);
