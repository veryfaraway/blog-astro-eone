// @ts-check
/**
 * Antigravity 에이전트 가이드(AGENTS.md / GEMINI.md / .agents/rules) 및 스킬(SKILL.md) 크기 점검 스크립트.
 *
 * Antigravity 공식 규칙 파일 제한:
 * - 파일당 하드 상한: 24,000 bytes (초과 시 줄 경계에서 자동 절삭)
 * - Always-on 규칙 총합 예산: 20,000 tokens
 *
 * 사용법:
 *   pnpm check:agents
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();

const ANTIGRAVITY_RULE_HARD_LIMIT = 24_000;
const RULE_WARN_BYTES = 10_240; // 10 KB 권장 상한
const RULE_FAIL_BYTES = 16_384; // 16 KB 실패 기준
const SKILL_WARN_BYTES = 20_480; // 20 KB 권장 상한
const SKILL_FAIL_BYTES = 24_000; // 24,000 bytes 실패 기준

/**
 * 경로가 존재하는 일반 파일인지 확인한다.
 * @param {string} absPath
 * @returns {boolean}
 */
function isRegularFile(absPath) {
  try {
    return statSync(absPath).isFile();
  } catch {
    return false;
  }
}

/**
 * 디렉터리의 직속 하위 엔트리를 정렬해 반환한다.
 * @param {string} absDir
 * @returns {import('node:fs').Dirent[]}
 */
function safeReadDir(absDir) {
  try {
    return readdirSync(absDir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  } catch {
    return [];
  }
}

/**
 * Always-on 규칙 파일, 스킬 메인 파일, 레퍼런스 문서를 수집한다.
 */
function collectTargets() {
  /** @type {string[]} */
  const ruleFiles = [];
  for (const name of ['AGENTS.md', 'GEMINI.md']) {
    const abs = join(ROOT, name);
    if (isRegularFile(abs)) ruleFiles.push(abs);
  }

  for (const entry of safeReadDir(join(ROOT, '.agents', 'rules'))) {
    if (entry.isFile() && entry.name.endsWith('.md')) {
      ruleFiles.push(join(ROOT, '.agents', 'rules', entry.name));
    }
  }

  /** @type {string[]} */
  const skillFiles = [];
  /** @type {string[]} */
  const referenceFiles = [];

  for (const skillEntry of safeReadDir(join(ROOT, '.agents', 'skills'))) {
    if (!skillEntry.isDirectory()) continue;
    const skillDir = join(ROOT, '.agents', 'skills', skillEntry.name);
    const skillMd = join(skillDir, 'SKILL.md');
    if (isRegularFile(skillMd)) {
      skillFiles.push(skillMd);
    }
    const refsDir = join(skillDir, 'references');
    for (const refEntry of safeReadDir(refsDir)) {
      if (refEntry.isFile() && refEntry.name.endsWith('.md')) {
        referenceFiles.push(join(refsDir, refEntry.name));
      }
    }
  }

  return { ruleFiles, skillFiles, referenceFiles };
}

/**
 * 파일 크기 지표를 측정한다.
 * @param {string} absPath
 */
function measureFile(absPath) {
  const buf = readFileSync(absPath);
  const text = buf.toString('utf8');
  const bytes = buf.byteLength;
  const chars = text.length;
  const lines = text.length === 0 ? 0 : text.split(/\r?\n/).length;
  const pctOfHardLimit = (bytes / ANTIGRAVITY_RULE_HARD_LIMIT) * 100;

  return {
    relPath: relative(ROOT, absPath),
    lines,
    chars,
    bytes,
    kb: bytes / 1024,
    pctOfHardLimit,
  };
}

/**
 * 바이트 기준 상태를 판정한다.
 * @param {number} bytes
 * @param {number} warnBytes
 * @param {number} failBytes
 * @returns {'OK' | 'WARN' | 'FAIL'}
 */
function evaluateStatus(bytes, warnBytes, failBytes) {
  if (bytes > failBytes) return 'FAIL';
  if (bytes > warnBytes) return 'WARN';
  return 'OK';
}

/**
 * 한 줄 요약 로그를 출력한다.
 * @param {'OK' | 'WARN' | 'FAIL'} status
 * @param {ReturnType<typeof measureFile>} stat
 */
function formatLine(status, stat) {
  return [
    `[${status}]`.padEnd(6),
    stat.relPath.padEnd(46),
    `${String(stat.lines).padStart(4)} lines`,
    `${stat.chars.toLocaleString('en-US').padStart(6)} chars`,
    `${stat.bytes.toLocaleString('en-US').padStart(6)} B (${stat.kb.toFixed(2)} KB)`,
    `${stat.pctOfHardLimit.toFixed(1)}% of 24,000 B cap`,
  ].join(' | ');
}

function main() {
  const { ruleFiles, skillFiles, referenceFiles } = collectTargets();
  let hasFail = false;
  let hasWarn = false;

  console.log('=== Always-on Rules (warn > 10 KB, fail > 16 KB, hard cap 24,000 B) ===');
  for (const file of ruleFiles) {
    const stat = measureFile(file);
    const status = evaluateStatus(stat.bytes, RULE_WARN_BYTES, RULE_FAIL_BYTES);
    if (status === 'FAIL') hasFail = true;
    if (status === 'WARN') hasWarn = true;
    console.log(formatLine(status, stat));
  }

  console.log('\n=== Skills (SKILL.md: warn > 20 KB, fail > 24,000 B) ===');
  for (const file of skillFiles) {
    const stat = measureFile(file);
    const status = evaluateStatus(stat.bytes, SKILL_WARN_BYTES, SKILL_FAIL_BYTES);
    if (status === 'FAIL') hasFail = true;
    if (status === 'WARN') hasWarn = true;
    console.log(formatLine(status, stat));
  }

  if (referenceFiles.length > 0) {
    console.log('\n=== Skill References (on-demand info only, no size limit) ===');
    for (const file of referenceFiles) {
      const stat = measureFile(file);
      console.log(formatLine('OK', stat));
    }
  }

  if (hasWarn || hasFail) {
    console.log(
      '\nHint: 권장 상한을 넘긴 상세 절차·예시·체크리스트는 .agents/skills/*/references/ 또는 docs/로 분리하세요.',
    );
  }

  if (hasFail) {
    console.error('\nFailed: 일부 가이드 파일이 허용 크기 상한을 초과했습니다.');
    process.exit(1);
  }

  console.log('\nPassed: 모든 가이드 및 스킬 파일이 크기 기준 내에 있습니다.');
}

main();
