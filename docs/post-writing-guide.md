# 포스트 작성 가이드

> **Claude 작업 지침:** 포스트 작성, frontmatter 수정, 파일 경로 결정 전 이 문서를 먼저 확인할 것.
> `/write-post` 스킬도 이 문서를 기준으로 동작한다.

---

## 섹션 구조

```
blog.eone.one/
├── /life/      # 일상/종교/육아/자동차/아쿠아리움
├── /money/     # 경제/투자/절약/제품리뷰 (제휴 수입)
├── /culture/   # 영화/드라마/게임/영어/여행/스포츠
├── /tools/     # macOS/터미널/개발환경/앱
└── /dev/       # 개발/AI/Backend/Frontend/DevOps
```

### 카테고리 예시 (섹션별)

| 섹션 | 카테고리 예시 |
|------|--------------|
| `life` | `주절주절`, `생활의발견`, `마굿간`, `Christian` |
| `money` | `스노볼`, `자린고비`, `나만 당할 수 없지`, `골드러시` |
| `culture` | `아는 척하기 딱 좋은`, `스포일러 지뢰찾기`, `공부를 이만큼 했으면`, `여행은 계획이 반`, `열광의 도가니탕` |
| `tools` | `macOS`, `Tools` |
| `dev` | `Backend`, `Frontend`, `DevOps`, `Trends`, `Data` |

카테고리는 짧고 재치 있는 한국어 문구 (10자 이내 권장). 기존 예시에 없으면 새로 만들어도 됨.

---

## 파일 경로 규칙

```
src/content/{섹션}/{YYYY}/{MM}/{slug}.mdx     # 기본 (2025년 이상, 컴포넌트 포함 권장)
src/content/{섹션}/{YYYY}/{MM}/{slug}.en.mdx  # 영어 버전 (같은 폴더 병치 + lang: en)
src/content/{섹션}/{YYYY}/{slug}.mdx          # 2024년 이하 아카이브
src/content/{섹션}/{YYYY}/{MM}/{slug}.md      # 컴포넌트 불필요한 단순 포스트
```

- **slug**: kebab-case 영문, 2~5단어 (예: `claude-code-tips`, `japanese-spa-trip`)
- 컴포넌트 사용 시 반드시 `.mdx`
- 2025년 이상은 `YYYY/MM/` 월별 폴더, 2024년 이하는 `YYYY/` 연도별 폴더 사용
- **영어(en) 버전도 함께 작성할 경우**: 같은 폴더에 `{slug}.en.mdx`로 병치하며 ko/en의 slug가 완전히 동일해야 한다(frontmatter `lang: en` 필수). 번역 규칙, 본문 내부 링크 규칙 등은 [`docs/bilingual-post-guide.md`](bilingual-post-guide.md) 참고.

---

## Frontmatter 스키마

### 공통 (life / culture / tools / dev)

```yaml
---
title: "포스트 제목 (한국어, 60자 이내 권장)"
description: "검색엔진/카드에 표시될 요약 (120~160자 권장)"
date: YYYY-MM-DD
updatedDate: YYYY-MM-DD   # 선택. 기존 글의 핵심 내용을 실질적으로 보강·갱신했을 때만 기입
category: 카테고리명
tags:
  - "태그1"
  - "태그2"
draft: false              # 미완성이면 true
lang: ko                  # 'ko' | 'en', 기본값 ko
thumbnail: "https://..."  # 선택. Unsplash URL 또는 실제 이미지 URL (Cloudinary URL은 PostLayout에서 자동 워터마크 합성)
watermark: "nakgwan"      # 선택. 'nakgwan'(기본) | 'wax'(GE풍 eo 왁스 씰) | false(대표 썸네일 워터마크 해제)
series: "시리즈 이름"     # 선택. 시리즈물일 때만
series_order: 1           # 선택. series와 함께 지정 (number)
---
```

#### `updatedDate` 사용 기준 (SEO 정합성)
- **연동 범위**: `updatedDate`가 `date`보다 이후 날짜로 지정되면 포스트 상단 메타 영역(`수정 YYYY년 M월 D일`), JSON-LD `BlogPosting.dateModified`, `<meta property="article:modified_time">`, `sitemap.xml`의 `<lastmod>`에 일괄 반영된다.
- **기입해야 하는 경우 ✅**: 프레임워크·도구 버전 업그레이드 반영, 세법·금융 수치 및 정책 변경 갱신, 신규 섹션/비교표 추가, 중대한 팩트 오류 정정 등 **독자가 체감할 실질적 내용 보강**이 있을 때(`date`는 최초 발행일 그대로 유지).
- **기입·갱신하면 안 되는 경우 ❌**: 신규 포스트 최초 발행 시, 단순 오타·맞춤법 교정, 마크다운/컴포넌트 리팩토링, 스타일·레이아웃 수정 시에는 넣지 않는다 (실질적 변경 없는 날짜 갱신은 검색엔진의 날짜 조작 페널티 원인이 됨).

### money 섹션 전용 추가 필드

```yaml
affiliate: true   # 기본값 false. true 시 포스트 상단에 제휴 공시 박스 자동 표시
```

---

## MDX 컴포넌트 사용법

> `.md` 파일에서는 컴포넌트 import 불가. 컴포넌트가 필요하면 `.mdx`로 작성.
> import는 frontmatter 바로 아래, 본문 시작 전에 작성. 사용하지 않는 컴포넌트 import 금지.

### Alert — 강조 박스

```mdx
import Alert from '@/components/Alert.astro';

<Alert type="info">기본 안내 메시지</Alert>
<Alert type="warning" title="주의사항">제목 있는 경고</Alert>
<Alert type="success" title="완료">성공 메시지</Alert>
<Alert type="danger">위험 경고</Alert>
<Alert type="tip">팁이나 힌트</Alert>
```

| Prop | 타입 | 기본값 |
|------|------|--------|
| `type` | `'info' \| 'warning' \| 'success' \| 'danger' \| 'tip'` | `'info'` |
| `title` | `string` | (생략 가능) |

> **`Callout.astro`는 폐기 예정** — 신규 포스트에서는 `Alert.astro` 사용.

---

### YouTubeEmbed — YouTube 삽입

```mdx
import YouTubeEmbed from '@/components/YouTubeEmbed.astro';

<YouTubeEmbed id="dQw4w9WgXcQ" title="영상 접근성 제목" />
```

ID는 `watch?v=` 뒤의 값. 예: `https://youtube.com/watch?v=abc123` → `id="abc123"`

> **⚠️ 한국(`KR`) 재생 및 임베드 가능 여부 확인 필수**: 미국 방송사(HBO US 등) 공식 채널 영상은 한국 IP 차단(`availableCountries: ["US"]`)이 걸린 경우가 많습니다. 삽입 전 한국 로컬 환경(`gl=KR`)에서 `playabilityStatus.status === "OK"`, `playableInEmbed === true`, `"KR"` 허용 여부를 반드시 검증하고, 차단 시 글로벌 배급사(Warner Bros. Entertainment 등)나 국내 공식 채널 영상 ID를 사용하세요.

---

### MovieCard — 영화 정보 카드 (culture 섹션)

```mdx
import MovieCard from '@/components/MovieCard.astro';

<MovieCard title="기생충" imdbId="tt6751668" />
<MovieCard title="기생충" imdbId="tt6751668" poster="https://..." />
```

빌드 타임에 OMDb API로 평점·장르·줄거리 자동 fetch. API 키 없어도 title+poster로 graceful 렌더링.

---

### PersonCard / PersonInline — 인물 카드 (culture 섹션)

```mdx
import PersonCard from '@/components/PersonCard.astro';
import PersonInline from '@/components/PersonInline.astro';

<!-- 카드: 감독·배우를 나란히 나열할 때 -->
<div class="flex flex-wrap gap-3">
  <PersonCard name="봉준호" role="감독" imdbId="nm0188744" />
  <PersonCard name="송강호" role="주연" imdbId="nm1817631" />
</div>

<!-- 인라인: 본문 텍스트 안에 자연스럽게 삽입 -->
<PersonInline name="봉준호" role="감독" imdbId="nm0188744" />가 연출한 작품.
```

IMDb 인물 ID는 `nm`으로 시작. 예: `imdb.com/name/nm0188744` → `nm0188744`

---

### StockCard / StockInline — 주식·ETF 카드 (money 섹션)

```mdx
import StockCard from '@/components/StockCard.astro';
import StockInline from '@/components/StockInline.astro';

<StockCard ticker="NVDA" sector="반도체 · AI" website="nvidia.com" comment="핵심 AI 인프라 종목." />
<StockCard ticker="005930" name="삼성전자" market="KOSPI" sector="반도체" />

본문 내 언급: <StockInline ticker="SCHD" name="슈드" />와 <StockInline ticker="005930" name="삼성전자" />.
```

---

### BaseballPlayerCard / PlayerInline — 프로야구 선수 카드

```mdx
import BaseballPlayerCard from '@/components/BaseballPlayerCard.astro';
import PlayerInline from '@/components/PlayerInline.astro';

<BaseballPlayerCard name="이정후" mlbId="808982" />
<BaseballPlayerCard
  name="김도영"
  team="KIA"
  number={5}
  position="3B"
  batsThrows="우투우타"
  season="2024 KBO"
  kboId="52605"
  stats={{ avg: '.347', hr: 38, rbi: 109, ops: '1.067' }}
/>

본문 내 언급: <PlayerInline name="김도영" team="KIA" number={5} position="3B" kboId="52605" />.
```

---

### GitHubRepoCard / AppCard / BookCard / PlaceCard / TripMap / LinkPreviewCard / LinkInline

```mdx
import GitHubRepoCard from '@/components/GitHubRepoCard.astro';
import AppCard from '@/components/AppCard.astro';
import BookCard from '@/components/BookCard.astro';
import PlaceCard from '@/components/PlaceCard.astro';
import TripMap from '@/components/TripMap.astro';
import LinkPreviewCard from '@/components/LinkPreviewCard.astro';
import LinkInline from '@/components/LinkInline.astro';

<GitHubRepoCard repo="catppuccin/tmux" />
<AppCard name="Ghostty" platform="macOS" href="https://ghostty.org" brew="--cask ghostty" />
<BookCard title="돈의 심리학" isbn13="9791157844685" comment="복리를 대하는 태도를 짚어주는 책." />
<PlaceCard name="CGV 용산아이파크몰 IMAX" category="특별관" address="서울 용산구 한강대로23길 55" />
<TripMap
  title="도쿄 주요 스팟 & 추천 숙소 권역"
  spots={[
    { id: 'hp', name: '해리포터 스튜디오 도쿄', lat: 35.7451, lng: 139.6458, info: '도시마엔역 도보 2분' },
    { id: 'disney', name: '도쿄 디즈니랜드', lat: 35.6329, lng: 139.8804, info: '마이하마역 도보 5분' },
  ]}
  zones={[
    { id: 'tokyo', name: '도쿄역·유라쿠초 권역', lat: 35.677, lng: 139.766, radiusMeters: 1500, badge: '추천 숙소존', reason: '양쪽 스팟 모두 환승 부담 최소' },
  ]}
  routes={[
    { from: 'tokyo', to: 'disney', label: 'JR 게이요선 직통 15분' },
    { from: 'tokyo', to: 'hp', label: '유라쿠초선 약 40분' },
  ]}
/>
<LinkPreviewCard url="https://docs.astro.build/en/getting-started/" />

<!-- 외부 핵심 출처 인라인 링크 (기본: PersonInline 밑줄 멘션형 / badge: Perplexity풍 알약 칩) -->
<LinkInline href="https://docs.astro.build/en/guides/content-collections/" label="Astro 5 공식 가이드" />에 따르면...
세율은 15%로 조정되었다 <LinkInline href="https://www.moef.go.kr" label="기획재정부" variant="badge" />.
```

상세 Props는 [`docs/astro-components.md`](astro-components.md) 참조.

---

### CloudinaryImage — 반응형 이미지

```mdx
import CloudinaryImage from '@/components/CloudinaryImage.astro';

<CloudinaryImage
  publicId="v123/photo.jpg"
  alt="사진 설명"
  width={1200}
  height={800}
  caption="독자가 확인해야 할 핵심 포인트 설명"
/>
<CloudinaryImage
  publicId="posts/..."
  alt="원본 자료 설명"
  width={1200}
  height={800}
  caption="설명 문구"
  credit="Wikimedia Commons (Public Domain)"
  creditUrl="https://commons.wikimedia.org/..."
/>
```

`width` / `height` 모두 지정 시 레이아웃 시프트(CLS) 방지. 본문 이해를 돕는 `caption` 지정을 권장하며, 외부 퍼블릭 도메인·공식 자료 인용 시 `credit`·`creditUrl`로 출처를 명시한다.

---

### ImageRow — 이미지 나란히 배치

```mdx
import ImageRow from '@/components/ImageRow.astro';

<ImageRow cols={3} caption="캡션 (선택)">
  ![사진1](https://example.com/a.jpg)
  ![사진2](https://example.com/b.jpg)
  ![사진3](https://example.com/c.jpg)
</ImageRow>
```

`cols`: `2`(기본) | `3` | `4`. 모바일에서 자동 1열 폴백. 자식으로 마크다운 이미지·`<img>`·`CloudinaryImage` 사용 가능 (카드 컴포넌트는 넣지 말 것).

---

### AffiliateLink — 제휴 링크 버튼 (money 섹션)

```mdx
import AffiliateLink from '@/components/AffiliateLink.astro';

<AffiliateLink href="https://link.coupang.com/..." provider="coupang" />
<AffiliateLink href="https://amzn.to/..." provider="amazon" text="Amazon에서 보기" />
<AffiliateLink href="https://11st.co.kr/..." provider="11st" />
<AffiliateLink href="https://example.com" provider="other" text="구매 링크" />
```

`affiliate: true` frontmatter 설정 시 포스트 상단 제휴 공시 박스(`AffiliateNotice`)는 자동 렌더링 — MDX에서 직접 import 불필요.

`provider`에 따라 버튼 배경색(브랜드 컬러)과 파비콘 아이콘이 자동으로 붙는다 — 한 글에 쿠팡·Amazon 링크가 섞여 있어도 색으로 바로 구분된다. 상세 근거는 [`docs/astro-components.md`](astro-components.md) 참조.

---

### CoupangProductCard — 쿠팡 상품 카드 (money 섹션)

```mdx
import CoupangProductCard from '@/components/CoupangProductCard.astro';

<!-- 권장: 쿠팡파트너스(partners.coupang.com) 사이트에서 상품을 직접 검색해 "링크 생성"으로
     변환한 URL을 href로 지정. API 호출이 전혀 발생하지 않아 가장 안전하다. -->
<CoupangProductCard href="https://link.coupang.com/a/파트너스사이트에서변환한링크" title="Seachem Tidal 55 걸이식 여과기" />

<!-- href로 해결이 안 될 때만: 쿠팡 상품 URL에서 확인한 productId+itemId로 정확히 그 상품만 지정.
     pnpm coupang 실행 시 API를 호출하므로 신중히 사용할 것 -->
<CoupangProductCard productId="7778899675" itemId="15996113423" />

<!-- productId/itemId도 모르면 keyword 검색으로 폴백 (결과가 흔들릴 수 있어 미리보기 확인 필수, API 호출 발생 — 가장 비권장) -->
<CoupangProductCard keyword="Seachem Tidal 55 걸이식 여과기" />
```

**포스트에 쿠팡 상품 카드를 추가할 때는 `href` 방식을 기본으로 쓴다.** 쿠팡파트너스 사이트에서 직접 상품을 검색하고 그 사이트가 만들어주는 변환된 링크(제휴 추적 포함)를 그대로 `href`에 넣으면 된다. 캐시에 상품명이 없으므로 `title`도 함께 지정할 것.

`productId`+`itemId` 또는 `keyword` 방식은 검색 API를 호출해야 해서(아래 참고) `href`로 원하는 상품을 못 찾을 때만 예외적으로 사용한다. 특히 `keyword`는 **ISBN처럼 정확한 ID 조회가 아니라서** 결과가 흔들릴 수 있으니, 쓰게 되면 반드시 미리보기에서 원하는 상품이 맞는지 확인할 것.

> **⚠️ `productId`+`itemId`/`keyword` 방식을 쓴다면 `pnpm coupang`을 실행하고 `src/data/coupang-products.json`을 함께 커밋할 것.**
> 상품 정보는 이 캐시 파일에서만 읽는다(빌드 중 API 호출 없음 — API는 `pnpm coupang` 실행 시에만 호출된다). 캐시에 없는 카드는 **아예 렌더링되지 않는다**(빌드 로그에 경고가 뜬다).
> 쿠팡 검색 API는 한도가 시간당 수십 회로 매우 낮고, **초과 3회 누적 시 파트너스 계정이 제한된다**(이미 초과 이력 1회 있음). `--refresh`는 전체 상품을 재조회하므로 꼭 필요할 때만 쓸 것.

Props·캐시 구조·인증 상세는 [`docs/astro-components.md`](astro-components.md) 참조.

---

### AdSlot — 광고 슬롯

```mdx
import AdSlot from '@/components/AdSlot.astro';

<AdSlot format="display" placement="mid" lazy />
```

---

## 주의사항

- `series` + `series_order` 함께 지정 시 시리즈 TOC·이전/다음 네비게이션 자동 생성
- `draft: true` 설정 시 빌드 결과에서 제외
- 컴포넌트 전체 목록 및 Props 상세: [`docs/astro-components.md`](astro-components.md)

---

## 외부 출처 표기 규칙 (SEO · AI 검색 최적화)

공식 기술 문서, 정부·공공 통계, 법령·세제 개편안, 학술 논문 등 **Tier 1～2 핵심 근거**를 인용할 때는 출처명과 원문 딥링크를 명확히 밝혀 E-E-A-T 신뢰도와 AI 검색(Perplexity·ChatGPT·AI Overviews) 인용률을 높인다.

- **본문 내 핵심 출처 포인트 (`LinkInline`)**: 문단 호흡을 해치지 않도록 핵심 1차 출처에만 절제해(포스트당 2～5회 내외) 사용한다.
  - 문장 흐름 속 연결(`variant="inline"`, 기본): `<LinkInline href="https://..." label="공식 문서 제목" />에 따르면`
  - 문장·통계 수치 끝 근거 배지(`variant="badge"`): `...조정되었다 <LinkInline href="https://..." label="기관명" variant="badge" />.`
- **글 하단 `## 참고 자료` 섹션**: 참고한 1차 공식 출처가 **3개 이상**일 때는 본문에 링크를 과밀하게 배치하지 않고, 글 마지막에 `## 참고 자료` 섹션을 두어 **일반 마크다운 리스트**(`- [문서명 — 기관/사이트명](https://...)`)로 정리한다.
- **블로그 내부 포스트 링크**: `LinkInline`을 쓰지 않고 **일반 마크다운 링크**(`[포스트 제목](/{섹션}/{slug}/)`)를 유지한다. Astro/Netlify의 정식 URL 형식과 일치시키고 불필요한 301 리다이렉트를 막기 위해 **끝에 반드시 trailing slash(`/`)를 붙인다**.

---

## 설치/설정 가이드 재사용 (링크 참조)

특정 도구의 설치 절차가 이미 별도 포스트로 정리되어 있으면, 다른 포스트 본문에서 그 절차를 다시 설명하지 말고 링크로 참조한다. 중복 설명은 버전이 바뀔 때마다 여러 포스트를 따로 갱신해야 하는 문제를 만든다.

| 도구 | 참조할 포스트 |
|------|--------------|
| Homebrew 설치 | `/tools/install-homebrew-2026/` (`src/content/tools/2026/08/install-homebrew-2026.mdx` · 영문 `/en/tools/install-homebrew-2026/`) — Apple Silicon(`/opt/homebrew`)/Intel(`/usr/local`) 경로 차이, 칩셋×셸 PATH(`brew shellenv`) 생성기, `brew doctor` 트러블슈팅 포함. `brew install ...`로 패키지 설치가 필요한 포스트를 쓸 때는 설치 과정을 다시 쓰지 말고 이 글(영문 포스트는 `/en/tools/install-homebrew-2026/`)을 링크로 안내할 것 |
| SEC 13F 공시 개념·일정·사각지대 | `/money/13f-sec-top10-investors-guide/` (`src/content/money/2026/02/13f-sec-top10-investors-guide.mdx`) — 13F 기본 개념, 연 4회 제출 마감일, 45일 시차 및 옵션·비미국 주식 착시, 장기투자 대가 TOP 10 총정리. 분기별 13F 정기 연재(`series: "월가 전설들의 13F 투자 일지"`, 슬러그 `13f-YYYY-qN-...`)를 쓸 때는 13F 기본 설명을 중복 서술하지 말고 이 글을 링크로 참조할 것 |
| AeroLOPA 도면 판독법·5대 함정석·비상구 좌석 규정 | `/culture/airplane-seat-selection-aerolopa-guide/` (`src/content/culture/2026/11/airplane-seat-selection-aerolopa-guide.mdx`) — SeatGuru 종료 이후 AeroLOPA 창문 슬릿·날개·서브타입 확인법, 공조 덕트 무창석·2연속 비상구 등받이 고정 등 공통 함정석 원리, 출발 48시간 전 온라인 체크인 무료 전환 범위 및 비상구 대면 심사 규정. 항공사·기종별 실전 좌석 가이드(`series: "비행기 좌석 완전 가이드"`)를 쓸 때는 공통 도면 판독법과 법적 규정을 중복 서술하지 말고 이 글을 링크로 참조할 것 |

새로 이런 "레퍼런스 포스트"가 생기면 이 표에 추가한다.
