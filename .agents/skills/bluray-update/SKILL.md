---
name: bluray-update
description: >-
  "/bluray-update", "블루레이 아카이브 업데이트", "블루레이 타이틀 추가", "소장 블루레이 검증 반영" 요청 시
  신작 4K UHD 또는 2013 수집 목록의 해외 판본(한글자막·서플자막·지역코드·HDR/오디오)을 다중 출처로 교차 검증해
  src/data/bluray/catalog.json에 반영하고 내부 포스트 연계 및 스키마·빌드 검증까지 완료하는 워크플로.
---

# 해외 한글자막 블루레이 아카이브 업데이트 (/bluray-update)

월 1～2회 운영자 요청으로 `/bluray` 아카이브(`src/data/bluray/catalog.json`)를 최신화하고 품질을 유지하는 전용 워크플로입니다.

---

## 0단계: 업데이트 모드 판단

사용자 입력에서 아래 4가지 모드 중 무엇인지 먼저 파악합니다.

1. **신작·인기 4K UHD 타이틀 추가**
   - 요청된 작품명(또는 "이번 달 주목할 해외 직구 4K 5편 추가해줘")을 기준으로 미국·영국·독일·프랑스·일본 판본을 조사해 신규 엔트리 추가.
2. **2013 DP 수집 CSV 선별 이관**
   - 참고 원본: [`temp/bluray/`](../../../temp/bluray/) (읽기 전용 유지 — 절대 수정·이동 금지).
   - 국내 절판작, 주요 스튜디오(Warner·Sony·Universal·FOX·Paramount·Disney), 박스셋, 서플 자막 특이사항이 있는 타이틀을 우선 선별해 최신 4K 발매 여부까지 함께 보강한 뒤 등록.
3. **운영자 실물 소장 검증 (`owner`) 승격**
   - 운영자가 직접 소장 중이거나 국내 플레이어에서 재생·자막을 확인했다고 알려준 판본은 `verification: "owner"`로 승격하고, 실제 체험 기반 코멘트를 `collectorNote`에 반영.
4. **기존 판본 스펙 보정 / 재발매(리프레싱) 반영**
   - 2K BD만 있던 타이틀에 4K UHD 판본을 추가하거나, 리프레싱으로 자막·지역코드가 바뀐 판본의 `koreanSubMain`, `caution`, `updatedAt`을 갱신.

---

## 1단계: 다중 출처 교차 리서치 (`search_web` 또는 `research` 서브에이전트)

최소 2개 이상의 출처를 교차 확인해 자막·지역코드 오기재 리스크를 차단합니다.

### 확인 우선순위
1. **Blu-ray.com 판본별 스펙**: 국가(US / UK / DE / FR / CA / JP 등)별 `Subtitles` 목록 내 `Korean` 포함 여부, 4K vs 동봉 2K 디스크 분리 여부, HDR(`Dolby Vision`, `HDR10+`, `HDR10`)·오디오(`Dolby Atmos`, `DTS:X`, `DTS-HD MA`, `TrueHD`) 규격.
2. **스튜디오 글로벌 공용 디스크 정책 & DVDCompare / 국내 실물 후기**:
   - Warner·Sony·Universal 등은 글로벌 공용 마스터를 쓰는지, 아니면 북미·유럽과 아시아 마스터를 분리했는지 확인.
   - 특히 Paramount(예: *인터스텔라* US vs UK/DE)나 Universal(예: *백 투 더 퓨처*, *죠스* 4K)처럼 **같은 영화라도 국가·포맷 세대별로 한글자막이 빠지는 함정**을 반드시 분리 확인합니다.
3. **동봉 2K 디스크 지역코드 함정 확인**:
   - 4K 본편은 규격상 `regionMain: "FREE"`가 기본이지만, 영국·독일·프랑스 4K 콤보팩에 동봉된 2K/서플 디스크는 `regionBonus: "B"`인 경우가 많으므로 반드시 별도 표기합니다.

### 절대 금지 사항
- **추측성 Amazon ASIN 생성 금지**: 실제 검증된 ASIN이 없으면 `amazonAsin`을 비워 두고 정확한 검색어인 `amazonQuery`만 지정합니다.
- **미확인 자막 단정 금지**: 출처가 불명확하거나 추정에 불과할 때는 `koreanSubMain: "yes"`로 단정하지 말고 `unknown` 또는 `partial` + `verification: "community-db"` + `caution`을 명시합니다.
- **서구권 4K 자막 누락 함정 적극 기록**: 해외 직구자가 실수로 구매하기 쉬운 함정 판본(예: 북미 4K에 한글자막이 없는 경우)은 누락하지 말고 별도 판본(`koreanSubMain: "no"` + 명확한 `caution`)으로 등록해 경고 배지가 노출되도록 합니다.

---

## 2단계: 내부 콘텐츠 연계 탐색

1. `src/content/culture/` 하위 모든 연도·월 폴더(`.en.mdx` 제외)를 스캔해 해당 영화·감독·시리즈·상영 포맷과 연결되는 기존 블로그 포스트가 있는지 확인합니다.
2. 연관 포스트가 있으면 `catalog.json`의 `relatedPost`에 정확한 실제 포스트 제목과 슬래시 포함 경로(예: `/culture/inception-secret/`)를 연결합니다.
3. 반대로 기존 영화 포스트(또는 신규 `/blog` 포스트)에 블루레이 직구 안내를 붙이면 독자 경험에 유익한 경우, `<BlurayEditionCard slug="..." />`([`docs/astro-components.md`](../../../docs/astro-components.md) 참조) 추가를 제안합니다.

---

## 3단계: `src/data/bluray/catalog.json` 반영 규칙

1. **스키마 기준**: [`src/data/bluray/types.ts`](../../../src/data/bluray/types.ts) 및 [`src/data/bluray/stores.ts`](../../../src/data/bluray/stores.ts)를 준수합니다.
   - `slug`: 영문 소문자 kebab-case (고유값)
   - `edition.id`: `{slug}-{format}-{country}` 형태의 고유 ID
   - `krReleaseStatus`: `'released'`(국내 정발) | `'oop'`(국내 절판·품절) | `'unreleased'`(국내 미정발)
   - `verification`:
     - `'owner'`: 운영자 소장·직접 재생 확인
     - `'cross-verified'`: Blu-ray.com + 커뮤니티/스튜디오 교차 검증 완료
     - `'community-db'`: 해외 DB 단일 출처 표기(구매 전 확인 필요)
     - `'legacy-2013'`: 2013 DP 수집 시트 기반
   - `updatedAt`: 내용이 추가·수정된 항목은 **작업 당일(`YYYY-MM-DD`)** 로 갱신(빌드 시 `sitemap-lastmod.mjs`가 `/bluray/` 및 `/bluray/[slug]/`의 `<lastmod>`로 자동 반영).
2. **표기 및 문체 규칙 (`AGENTS.md` 준수)**:
   - 모든 한국어 텍스트(`titleKo`, `summary`, `collectorNote`, `label`, `caution`)에서 ASCII 물결표(`~`) 사용 금지 → 반드시 **전각 물결표(`～`)** 또는 대시(`–`) 사용.
   - AI 특유의 상투적 미사여구("눈부신 화질의 향연", "지금부터 알아보겠습니다" 등)를 배제하고, 실제 수집가가 동료에게 주의사항을 짚어주는 담백한 어투로 작성합니다.

---

## 4단계: 필수 검증 파이프라인

데이터 수정이 끝나면 아래 3단계를 순서대로 실행해 모두 통과한 뒤 완료 보고합니다. (샌드박스 환경에서 Astro 텔레메트리 권한 오류가 나면 `ASTRO_TELEMETRY_DISABLED=1`을 붙입니다.)

```bash
pnpm bluray:check
ASTRO_TELEMETRY_DISABLED=1 pnpm check
ASTRO_TELEMETRY_DISABLED=1 pnpm build
```

### 사용자 완료 보고 템플릿
작업 완료 후 아래 내용을 간결하게 보고합니다:
- 추가·갱신된 작품 목록(작품명, 추가된 판본 국가/포맷, 검증 등급)
- 주의가 필요한 함정 판본 또는 교차 검증 중 확인된 특이사항
- 연결된 내부 `culture` 포스트(있을 경우)
- `pnpm bluray:check`, `pnpm check`, `pnpm build` 실행 결과 요약
