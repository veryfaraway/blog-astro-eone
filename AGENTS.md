# blog-astro-eone — Antigravity Agent Guidelines

`blog-astro-eone` 프로젝트의 모든 Antigravity 에이전트·서브에이전트가 상시 준수하는 전역 가드레일입니다. 상세 집필 절차·예시·컴포넌트 명세는 스킬과 `docs/`를 참조합니다.

---

## 1. 프로젝트 개요 및 기본 명령

3개 블로그를 Astro로 통합한 멀티섹션 블로그 (`blog.eone.one`, Netlify 자동 배포).

- **기술 스택**: Astro, React (island), Tailwind CSS, shadcn/ui, TypeScript, pnpm, Pagefind, Giscus
- **콘텐츠 섹션 (`src/content/`)**: `life`(일상/종교/육아/자동차/아쿠아리움) · `money`(경제/투자/절약/제품리뷰) · `culture`(영화/게임/영어학습/여행/스포츠) · `tools`(macOS/터미널/개발환경/앱) · `dev`(개발/AI/Backend/Frontend/DevOps/트렌드)
- **언어·라우팅·경로**: 한국어(`ko`, `/{섹션}/{slug}`) · 영어(`en`, `/en/{섹션}/{slug}`, `ko`/`en` `slug` 완전 일치 필수). 파일은 2025년 이상 `src/content/{섹션}/{YYYY}/{MM}/{slug}(.en).mdx`, 2024년 이하 `src/content/{섹션}/{YYYY}/{slug}(.en).mdx` (컴포넌트 미사용 시 `.md` 가능).
- **주요 명령어**: `pnpm dev` · `pnpm build` · `pnpm check` · `pnpm check:style <파일...>` · `pnpm check:youtube <ID...>` · `pnpm check:agents` · `pnpm check:fallbacks` · `make seo` / `make ga`

---

## 2. 공통 콘텐츠·MDX 하드 가드레일

- **블로그 집필 파이프라인**: 포스트 작성·대규모 리프레시는 `/blog` 스킬([`.agents/skills/blog/SKILL.md`](.agents/skills/blog/SKILL.md) 및 `references/`)의 SEO·탈-AI 어투·출처 신뢰도 Tier 1～4·시각자료 기준을 따릅니다.
- **MDX·CommonMark 안전 규칙**:
  - 컴포넌트 `import`는 frontmatter 바로 아래 배치하며 미사용 `import`를 남기지 않습니다.
  - 강조 박스는 `Alert.astro`만 사용하고 **폐기된 `Callout.astro`는 절대 금지**합니다.
  - 제휴 컴포넌트(`AffiliateLink`, `CoupangProductCard`) 사용 시 frontmatter에 `affiliate: true`가 필수입니다.
  - 기존 컴포넌트로 해결 가능하면 신규 제작을 금지합니다([`docs/astro-components.md`](docs/astro-components.md)).
  - 코드 블록 언어 태그는 Shiki 표준 소문자(`bash`, `typescript`, `tsx`, `astro`, `json`, `yaml`, `mermaid` 등)를 사용합니다.
  - 코드 블록 밖 기간·범위 표기 시 GFM 취소선(`<del>`) 오인 방지를 위해 **전각 물결표(`～`)** 또는 대시(`–`)를 사용합니다.
  - 볼드(`**`)·이탤릭(`*`) 닫는 구두점(`)`·`"`·`'`) 바로 뒤에 한글 조사를 붙이지 않습니다(예: `**단어**(설명)는`처럼 마커 바깥으로 분리).
- **`YouTubeEmbed` 한국(`KR`) 검증**: 인라인 `curl`/`python3 -c` 대신 전용 명령 **`pnpm check:youtube <영상ID...>`**로 `playabilityStatus.status === "OK"`, `playableInEmbed === true`, `KR` 허용 여부를 직접 검증하고, 차단 시 글로벌 배급사·국내 공식 채널 영상으로 교체합니다.
- **`updatedDate` 정직한 운용**: 기존 포스트의 버전·수치·정책 등 독자에게 유의미한 내용 업데이트 시에만 `date`를 유지한 채 `updatedDate: YYYY-MM-DD`를 수동 기입합니다(신규 글 및 단순 오타·포맷·리팩토링 시 기입 금지).

---

## 3. 개발·아키텍처 및 운영 안전수칙

- **Astro vs React Island**: 정적 UI는 `.astro`로 빌드 타임 렌더링하고(`prose` 내부는 최상위 `not-prose` 및 `dark:` 클래스 필수), 클라이언트 상태·이벤트가 꼭 필요할 때만 React island(`.tsx`)를 사용합니다.
- **빌드 타임 외부 API 캐시 필수**: 신규·기존 `.astro` 컴포넌트가 빌드 타임에 외부 API·URL을 `fetch`할 때는 반드시 [`src/lib/build-cache.ts`](src/lib/build-cache.ts)의 `cachedFetch()`와 `AbortSignal.timeout()`을 사용해 메모리·디스크 캐시와 만료(stale) 폴백을 적용합니다(불변 메타데이터 `persist: 'repo'` → `src/data/meta-cache/`, 주가·스타 등 변동 데이터 `persist: 'ephemeral'` → `node_modules/.cache/blog-meta/`). 상세 템플릿과 기준은 [`docs/astro-components.md`](docs/astro-components.md)를 참조합니다.
- **디자인 시스템**: `shadcn/ui` 원본 파일은 직접 수정하지 않고 override로 확장하며, 과도한 그라디언트·원색 블록 없이 섹션 accent color를 절제해 사용합니다([`docs/design-system.md`](docs/design-system.md)).
- **⚠️ 쿠팡 파트너스 API 한도 주의**: 시간당 한도가 매우 낮고 **초과 3회 누적 시 계정이 제한됩니다**(1회 초과 이력 있음). 상품 카드는 API 호출이 없는 `href` 직접 지정을 기본으로 쓰고, 캐시 갱신 시에만 미캐시 항목만 조회하는 `pnpm coupang`을 실행한 뒤 `src/data/coupang-products.json`을 커밋합니다(**`pnpm coupang --refresh`는 사용자 명시적 지시 없이 절대 실행 금지**).
- **AdSense 운영 현황**: 자동 광고는 **하단 앵커(Anchor)만** 유지(인페이지·전면/비네트 비활성화). 모든 수동 슬롯은 디스플레이 단위(`blog-post-top-display`·`blog-post-mid-display`·`blog-post-bottom-display`)로 통일하며(`blog-post-inarticle`·`list` 슬롯 미사용), `rehype-ad-inject.mjs` 중간 자동 삽입은 최대 1개입니다. 모바일은 오클릭 방지를 위해 `320×100` 등 고정 배너를 유지하고, 데스크톱(`≥768px`)은 `top` `728×90`과 `mid`·`bottom` `336×280`으로 규격을 분리합니다. 상세는 [`docs/astro-components.md`](docs/astro-components.md)의 `AdSlot.astro` 섹션을 참조합니다.
- **에이전트 가이드 크기 유지**: `AGENTS.md` 또는 `.agents/skills/*/SKILL.md` 수정 시 **`pnpm check:agents`**로 크기 예산(`AGENTS.md` 권장 `10 KB` 이하 · Antigravity 파일당 절삭 상한 `24,000 bytes`)을 확인하고, 상세 절차·예시·체크리스트는 `.agents/skills/*/references/` 또는 `docs/`로 분리합니다.

---

## 4. 스킬 및 참조 문서 (SSOT)

- **스킬**: [`blog`](.agents/skills/blog/SKILL.md) (블로그 포스트 오케스트레이션) · [`bluray-update`](.agents/skills/bluray-update/SKILL.md) (블루레이 아카이브 업데이트)
- **SSOT 문서**:
  - [`docs/post-writing-guide.md`](docs/post-writing-guide.md): Frontmatter 전체 스키마, 카테고리 예시, 설치 가이드 재사용 링크
  - [`docs/astro-components.md`](docs/astro-components.md): 전체 Astro/MDX 컴포넌트 Props 및 사용법 단일 원본
  - [`docs/bilingual-post-guide.md`](docs/bilingual-post-guide.md): 영문(`en`) 포스트 `slug` 동기화, `hreflang` 및 번역 원칙
  - [`docs/design-system.md`](docs/design-system.md): 컬러 토큰, 타이포그래피, 섹션별 테마 디자인 원칙
  - [`docs/seasonal-theme-guide.md`](docs/seasonal-theme-guide.md): 시즌·스페셜 테마 스케줄 조정, 수동 고정, `?theme=` 미리보기 및 신규 테마 추가
  - [`docs/heatmap-spec.md`](docs/heatmap-spec.md): `/vault` 미국 주식 히트맵 구조 및 데이터 스키마
  - [`docs/content-follow-up-plan.md`](docs/content-follow-up-plan.md): GSC/GA4 유입 기반 후속 포스트 백로그
