# Astro 컴포넌트 가이드

> **Claude 작업 지침:** MDX 파일 작성 또는 컴포넌트 신규 제작 전 이 문서를 먼저 확인할 것.
> 기존 컴포넌트로 해결 가능한 경우 신규 제작 금지.

---

## 11ty 사용자를 위한 Astro 컴포넌트 개념

11ty shortcode ↔ Astro 컴포넌트는 거의 동일한 개념입니다.

| 11ty | Astro |
|------|-------|
| `{% youtube "id" %}` | `<YouTubeEmbed id="id" />` |
| `{% alert "info" %}내용{% endalert %}` | `<Alert type="info">내용</Alert>` |
| shortcode 파일 등록 | `.astro` 파일 생성 후 MDX에서 `import` |
| 전역 등록 가능 | MDX 파일 상단에서 개별 import |

**핵심 차이점:**

- Astro는 TypeScript `interface Props`로 타입 안전성 보장
- `<slot />`이 11ty의 `{% block content %}` 역할 (자식 콘텐츠 삽입)
- `.astro` 파일은 서버사이드 렌더링 — 빌드 타임에 정적 HTML로 변환

---

## MDX 파일에서 컴포넌트 사용법

```mdx
---
title: 포스트 제목
# ... frontmatter
---

import Alert from '@/components/Alert.astro';
import YouTubeEmbed from '@/components/YouTubeEmbed.astro';

일반 마크다운 내용...

<YouTubeEmbed id="dQw4w9WgXcQ" title="영상 제목" />

<Alert type="warning" title="주의">
  경고 내용을 여기에 씁니다. **마크다운**도 됩니다.
</Alert>
```

**규칙:**

- import는 frontmatter 바로 아래, 본문 시작 전에 작성
- `@/` 경로는 `src/` 디렉토리의 alias (`tsconfig.json`에 설정됨)
- `.md` 파일에서는 컴포넌트 import 불가 → 컴포넌트가 필요하면 `.mdx`로 변환

---

## 현재 구현된 컴포넌트 목록

> **`Callout.astro`는 폐기 예정입니다.** 새 포스트에서는 `Alert.astro`를 사용하세요.
> 기존 포스트에서 `Callout`을 발견하면 `Alert`로 교체 후 삭제.

### 콘텐츠용 (MDX에서 사용)

#### `Alert.astro`
배경색+테두리가 있는 강조 박스. 11ty의 `{% alert %}` shortcode에 해당.

```mdx
import Alert from '@/components/Alert.astro';

<Alert type="info">기본 안내 메시지</Alert>
<Alert type="warning" title="주의사항">제목이 있는 경고</Alert>
<Alert type="success" title="완료">성공 메시지</Alert>
<Alert type="danger">위험 경고</Alert>
<Alert type="tip">팁이나 힌트</Alert>
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `type` | `'info' \| 'warning' \| 'success' \| 'danger' \| 'tip'` | `'info'` | 색상 테마 |
| `title` | `string` | — | 굵은 제목 (생략 가능) |

---

#### `BibleVerse.astro`
종이 성경 감성(미색/다크 파치먼트 배경, 세리프 본문 타이포그래피, 가름끈 리본 포인트, 위첨자 절 번호·형광펜 하이라이트)으로 성경 본문을 인용하는 전용 컴포넌트. 단일 절(`<slot />`), 복수 절(`verses`), 다중 역본 전환 및 **2단 병행 비교(한영 대조 성경 포함, `translations`)**, 원클릭 **복사 버튼**을 지원하며 외부 API 호출 없이 순수 정적으로 빌드된다(`not-prose`, 다크모드, `astro:page-load` View Transitions 자동 대응).

```mdx
import BibleVerse from '@/components/BibleVerse.astro';

<!-- 1) 단일 절: 가장 간편한 slot 방식 -->
<BibleVerse ref="고린도후서 9:7" version="개역개정">
  각각 그 마음에 정한 대로 할 것이요 인색함으로나 억지로 하지 말지니 하나님은 즐겨 내는 자를 사랑하시느니라
</BibleVerse>

<!-- 2) 복수 절: 절 번호 위첨자 + 하이라이트 -->
<BibleVerse
  ref="말라기 3:7–10"
  verses={[
    { num: 7, text: '만군의 여호와가 이르노라 ...', highlight: true },
    { num: 10, text: '너희의 온전한 십일조를 창고에 들여 ...', highlight: true },
  ]}
  note="10절은 7절의 관계 회복 호소와 이어집니다."
/>

<!-- 3) 다중 역본 전환 + 2단 병행 비교(한영 대조 지원) -->
<BibleVerse
  ref="마태복음 23:23"
  translations={[
    { version: '개역개정', ref: '마태복음 23:23', text: '화 있을진저 ...' },
    { version: '새번역', ref: '마태복음 23:23', text: '율법학자들과 바리새파 사람들아! ...' },
    { version: 'NIV', lang: 'en', ref: 'Matthew 23:23', text: 'Woe to you, teachers of the law ...' },
  ]}
/>
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `ref` | `string` | — | 성경 장·절 표기 (예: `'말라기 3:7–10'`) |
| `version` | `string` | `'개역개정'` | 단일 모드 역본명 배지 |
| `lang` | `'ko' \| 'en'` | `'ko'` | 단일 모드 본문 언어 (세리프 폰트 스택 분기) |
| `verses` | `{ num: number \| string; text: string; highlight?: boolean }[]` | — | 단일 모드 복수 절 배열 (미지정 시 `<slot />` 사용) |
| `translations` | `{ version: string; ref?: string; lang?: 'ko' \| 'en'; text?: string; verses?: BibleVerseItem[] }[]` | — | 2개 이상 전달 시 역본 탭 전환 + 2단 병행 비교(`역본 비교`) 활성화 (3개 이상 시 좌·우 컬럼 드롭다운으로 임의 조합 비교) |
| `defaultCompare` | `boolean` | `false` | 다중 역본일 때 처음부터 2단 병행 비교 화면으로 열지 여부 |
| `layout` | `'lines' \| 'flow'` | `'lines'` | 복수 절 표시 방식 (`'lines'` 절마다 줄바꿈 / `'flow'` 문단 흐름) |
| `note` | `string` | — | 하단 점선 영역에 표시할 짧은 문맥·원어 메모 |
| `noteLabel` | `string` | `'본문 메모'` / `'Study Note'` | 하단 메모 배지 라벨 |
| `href` | `string` | — | 전체 장 원문 외부 링크 (선택) |
| `hrefLabel` | `string` | `'전체 장 보기'` / `'Read chapter'` | 외부 링크 텍스트 |
| `uiLang` | `'ko' \| 'en'` | `'ko'` | UI 버튼(`역본 비교`·`복사` 등) 언어 |
| `copyable` | `boolean` | `true` | 클립보드 복사 버튼 표시 여부 (병행 비교 시 양쪽 역본 함께 복사) |

---

#### `YouTubeEmbed.astro`
YouTube 영상을 반응형으로 삽입. 11ty의 `{% youtube %}` shortcode에 해당.

```mdx
import YouTubeEmbed from '@/components/YouTubeEmbed.astro';

<YouTubeEmbed id="dQw4w9WgXcQ" />
<YouTubeEmbed id="dQw4w9WgXcQ" title="영상 접근성 제목" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `id` | `string` | — | YouTube 영상 ID (`watch?v=` 뒤의 값) |
| `title` | `string` | `'YouTube video'` | iframe 접근성 title |

> **ID 추출법:** `https://www.youtube.com/watch?v=dQw4w9WgXcQ` → `dQw4w9WgXcQ`
>
> **⚠️ 한국(`KR`) 지역 제한(Geo-block) 및 외부 임베드 허용 검증 필수:**
> HBO·Hulu·Peacock·Paramount+ 등 미국 방송사 본사 채널 영상은 `availableCountries`가 `["US"]`로 제한되어 한국 접속 시 `"The uploader has not made this video available in your country"` 오류가 자주 발생합니다(클라우드 기반 `search_web` 검색에서는 정상 노출되어 오판하기 쉬움).
> 영상을 삽입할 때는 반드시 전용 스크립트 `pnpm check:youtube <영상ID...>`(예: `pnpm check:youtube dQw4w9WgXcQ`)를 실행해 `https://www.youtube.com/watch?v={id}&gl=KR`의 `ytInitialPlayerResponse`에서 ① `playabilityStatus.status === "OK"`, ② `playabilityStatus.playableInEmbed === true`, ③ `microformat.playerMicroformatRenderer.availableCountries`에 `"KR"` 포함(또는 필드 미지정) 여부를 확인하세요. 지역 제한 시 글로벌 배급사 공식 채널(예: Warner Bros. Entertainment, Sony Pictures, Universal Pictures, Apple TV)이나 국내 OTT 공식 채널 영상으로 교체합니다.

---

#### `AffiliateLink.astro`

제휴 링크 버튼. 카드/버튼 자체에는 면책 문구가 없다 — 공시는 포스트 상단 `AffiliateNotice`(frontmatter `affiliate: true`) 하나로 통일한다. 수익화 링크에 사용.

`provider`는 버튼 라벨(`text` 미지정 시)뿐 아니라 **버튼 배경색과 파비콘 아이콘**도 결정한다 — 한 포스트에 쿠팡·Amazon 링크가 섞여 있을 때 텍스트를 안 읽어도 어느 쇼핑몰로 가는지 한눈에 구분되도록 하기 위함이다. 배경색은 실제 브랜드 컬러(쿠팡 공식 가이드라인 `#E94B22`, 11번가 공식 디자인시스템 `#FF0038`, Amazon 공식 브랜드 컬러 `#FF9900`)를 쓰고, 텍스트는 세 색상 모두 흰 글씨가 WCAG AA(4.5:1) 대비 기준에 못 미쳐 진한 텍스트(`#171717`)로 통일했다. 파비콘은 Google 파비콘 서비스(`https://www.google.com/s2/favicons?domain=...`)에서 각 사이트 아이콘을 그대로 가져와 흰 배경 칩 안에 표시한다 — 실제 로고 이미지를 직접 호스팅하지 않아 상표 이슈를 피한다. `provider="other"`는 브랜드 색상/아이콘 없이 사이트 기본 `bg-primary` 스타일로 폴백.

```mdx
import AffiliateLink from '@/components/AffiliateLink.astro';

<AffiliateLink href="https://link.coupang.com/..." provider="coupang" />
<AffiliateLink href="https://amzn.to/..." provider="amazon" text="Amazon에서 확인" />
<AffiliateLink href="https://11st.co.kr/..." provider="11st" />
<AffiliateLink href="https://example.com" provider="other" text="구매 링크" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `href` | `string` | — | 제휴 링크 URL |
| `text` | `string` | 제공사별 자동 | 버튼 텍스트 |
| `provider` | `'coupang' \| 'amazon' \| '11st' \| 'other'` | `'other'` | 버튼 라벨·배경색·파비콘을 함께 결정 |

> **`AffiliateLink`·`BookCard` 등 제휴 링크가 들어간 포스트는 frontmatter에 `affiliate: true`를 반드시 설정할 것** — 컴포넌트별 문구 대신 `AffiliateNotice`가 상단에 한 번 뜨는 방식으로 공시를 통일했다.

---

#### `AffiliateNotice.astro`

포스트 상단에 표시되는 제휴 공시 박스. Props 없음. `PostLayout`에서 `affiliate: true`일 때 자동 렌더링되므로 MDX에서 직접 import할 필요 없음. money 섹션 전용이 아니라 `affiliate` prop만 보고 동작하므로 어느 섹션에서든 쓸 수 있다.

```yaml
# frontmatter에서 활성화
affiliate: true
```

---

#### `CoupangProductCard.astro`

쿠팡 상품 카드.

> **⚠️ 권장 방법: `href`로 직접 링크 지정 (API 호출 0회)**
> 쿠팡파트너스(partners.coupang.com) 사이트에서 상품을 직접 검색해 "링크 생성"으로 변환된 URL(제휴 추적 포함)을 받아 `href`로 넘기는 방식을 **우선 사용한다.** 이 경우 `pnpm coupang` 실행도, 검색 API 호출도 전혀 발생하지 않는다. `href`를 쓸 때는 캐시에 상품명이 없으므로 `title`도 함께 지정할 것. 아래 `productId`+`itemId` / `keyword` 방식은 **API 호출이 필요한 경우에만(href로 해결이 안 될 때) 신중히 사용한다** — 한도가 극단적으로 낮고 초과 이력이 이미 있어(누적 3회 시 계정 제한) 반복 사용은 위험하다.

쿠팡파트너스 Open API에는 알라딘의 ISBN 조회 같은 공식 "상품 ID 직접 조회" 엔드포인트가 없고 `/products/search`(키워드 검색)만 제공하지만, **`productId`+`itemId`를 공백으로 이어붙여 키워드로 넘기면 검색 결과가 정확히 그 상품 1개로 좁혀지는 동작을 실제 API 호출로 확인**했다(쿠팡 사이트 자체 검색에서도 동일하게 동작 — 사용자 제보로 발견, 공식 문서화된 동작은 아니므로 향후 바뀔 수 있음). 그래서 `productId`+`itemId`를 주면 이 조합으로 정확 매칭을 시도하고, 응답의 `productId`가 실제로 요청한 값과 일치하는 항목만 신뢰한다(불일치 시 폴백). 이 방식은 캐시에 없으면 `pnpm coupang` 실행 시 API를 호출하므로, **href로 대체할 수 없을 때만** 사용할 것. 두 값이 없으면 기존처럼 `keyword` 텍스트 검색 + `pickIndex`로 동작한다 — 이 경우는 호출 시점마다 검색 순위가 흔들릴 수 있고 API 호출도 필요해 가장 권장하지 않는 방식이다. 쓰게 되면 **포스트 미리보기에서 실제로 맞는 상품이 나오는지 반드시 확인할 것**.

이미지·상품명·가격·트래킹 링크(`productUrl`, 이미 제휴 추적 포함)를 보여준다. 응답에 평점 정보는 없고 대신 `isRocket`(로켓배송)·`isFreeShipping`(무료배송) 뱃지를 보여준다.

##### ⚠️ 상품 정보는 캐시에서만 읽는다 — 렌더링 시 API를 호출하지 않는다

컴포넌트는 `src/data/coupang-products.json`(커밋 대상)만 읽는다. **빌드/렌더링 중 API 호출은 0회다.**

검색 API의 호출 한도가 극단적으로 낮기 때문이다. 실측 결과:

- 한도는 분당이 아니라 **시간당**이고, 초과하면 리셋까지 **약 24시간** 걸린다. 누적 44회에서 차단됐다.
- 초과 응답이 **HTTP 200 + `rCode: 403`**으로 온다. `res.ok`만 검사하면 조용히 통과해 **모든 카드가 빈 껍데기인 채로 빌드가 성공한다.**
- **한도 초과 3회가 누적되면 파트너스 계정 이용이 제한된다.** (응답 메시지에 명시)

렌더링마다 호출하던 이전 구조에서는 dev 서버 새로고침 3번(카드 17개 기준 51회)이면 한도가 날아갔다. 그래서 조회를 빌드에서 완전히 분리했다.

캐시 갱신은 수동 실행한다:

```bash
make coupang          # 캐시에 없는 상품만 조회 (평소 이것만)
make coupang-dry      # 조회 대상만 출력, API 호출 없음
make coupang-retry    # '검색 결과 없음'이었던 항목만 재시도
make coupang-refresh  # 전체 가격/정보 갱신 (확인 프롬프트 있음, 한도 주의)
```

`pnpm coupang [--dry-run|--retry-missing|--refresh]`로 직접 실행해도 동일하다. `make` 쪽은 `coupang-refresh`에 확인 프롬프트가 붙어 있어 실수로 한도를 태우는 걸 막아준다.

`scripts/fetch-coupang.mjs`가 `src/content`의 모든 `.mdx`를 스캔해 카드 사용처를 찾고, **캐시에 없는 것만** 순차 조회한다. 한도 초과를 감지하면 즉시 중단하고 그때까지 받은 결과를 저장한다(남은 개수를 로그로 알려준다). `href`를 직접 지정한 카드는 조회 대상에서 제외된다.

새 카드를 추가하면 `pnpm coupang`을 실행하고 **캐시 JSON을 반드시 함께 커밋**해야 한다. 안 하면 Netlify 빌드에서 그 카드가 렌더링되지 않는다.

캐시 키 규칙은 컴포넌트와 스크립트 양쪽에 있고 **서로 일치해야 한다**(한쪽만 바꾸면 전체 캐시 미스):
정확 매칭은 `"{productId}"`, 키워드 모드는 `"keyword:{keyword}:{pickIndex}"`.

##### 빈 카드 방지

캐시 미스이고 `title`·`href` 폴백도 없으면 **카드를 아예 렌더링하지 않고** 빌드 로그에 경고를 남긴다. 제목도 링크도 없는 빈 박스가 배포되는 것보다 낫다는 판단. 로그에 `[CoupangProductCard] 캐시 미스로 카드를 건너뜁니다: <키>`가 보이면 `pnpm coupang`을 실행하면 된다.

검색 인덱스에 없는 상품도 있다(판매중지·파트너스 노출 제외 등). 실제로 `productId=7386347444`(아그리콜라)는 조합 키워드로도, `아그리콜라` 검색으로도 결과에 나오지 않았다. 이 경우 조합 키워드가 매칭에 실패하면서 쿠팡이 **무관한 추천 상품 10개를 폴백으로 내려주기** 때문에, 응답이 비어 보이지 않는데도 원하는 상품은 없는 상태가 된다. 스크립트는 이런 항목을 `notFound`로 기록해 매번 재조회하지 않는다. 해결하려면 `keyword` 방식으로 바꾸거나 다른 상품으로 교체할 것.

인증 방식이 알라딘과 다르다: 단순 쿼리스트링 키가 아니라 **HMAC-SHA256 서명**(`CEA algorithm=HmacSHA256` 스킴)이 필요하다. Secret Key는 서명 계산에만 쓰이고 절대 클라이언트에 노출되면 안 되므로 `PUBLIC_` 접두사를 쓰지 않는다.

> **환경변수**: `COUPANG_ACCESS_KEY`, `COUPANG_SECRET_KEY` 필요 — 이제 `scripts/fetch-coupang.mjs`에서만 쓰이므로 **Netlify에는 설정하지 않아도 된다**(로컬 `.env`만 있으면 된다). 쿠팡파트너스(partners.coupang.com) Open API 메뉴에서 발급 — **누적 판매액이 일정 금액을 넘어야 API가 활성화**된다(파트너스 정책 확인 필요).

```mdx
import CoupangProductCard from '@/components/CoupangProductCard.astro';

<!-- 권장: 쿠팡파트너스 사이트에서 검색 → "링크 생성"으로 변환한 URL을 직접 지정 (API 호출 0회) -->
<CoupangProductCard href="https://link.coupang.com/a/파트너스사이트에서변환한링크" title="Seachem Tidal 55 걸이식 여과기" />
<CoupangProductCard href="https://link.coupang.com/a/파트너스사이트에서변환한링크" title="Seachem Tidal 55" image="https://..." />

<!-- 정확 매칭: 쿠팡 상품 URL의 productId/itemId를 알고 있을 때. href로 안 될 때만 사용 (API 호출 발생) -->
<CoupangProductCard productId="7778899675" itemId="15996113423" />

<!-- 키워드 검색: 정확한 ID를 모를 때. 결과가 흔들릴 수 있어 미리보기 확인 필수 (API 호출 발생, 가장 비권장) -->
<CoupangProductCard keyword="Seachem Tidal 55 걸이식 여과기" />
<CoupangProductCard keyword="AquaClear 걸이식 여과기" pickIndex={1} title="AquaClear 50" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `href` | `string` | 캐시된 `productUrl` | **권장.** 쿠팡파트너스 사이트에서 변환한 링크를 직접 지정. API 조회 대상에서 제외되어 호출이 전혀 발생하지 않는다 |
| `title` | `string` | — | `href` 사용 시 상품명 표시용(캐시가 없어 자동으로 못 채움). 캐시 미스 시 폴백 표시로도 쓰이며, 없으면 `keyword`를 제목으로 대신 쓴다 |
| `image` | `string` | 캐시된 `productImage` | `href` 모드 등에서 캐시 이미지가 없을 때 표시할 상품 썸네일 URL 오버라이드 (`📦` 폴백 대체) |
| `productId` | `string \| number` | — | 쿠팡 상품 ID. `itemId`와 함께 줘야 정확 매칭 모드로 동작. `href`로 해결 안 될 때만 사용 — `pnpm coupang` 실행 시 API 호출 발생 |
| `itemId` | `string \| number` | — | 쿠팡 상품 옵션(itemId). `productId`와 세트로 사용 |
| `keyword` | `string` | — | `productId`+`itemId`가 없을 때 쓰는 검색 키워드. API 호출이 발생하고 결과도 흔들릴 수 있어 가장 비권장 |
| `pickIndex` | `number` | `0` | keyword 모드에서 검색 결과(최대 10개) 중 몇 번째를 쓸지. **캐시 키에 포함되므로** 바꾸면 재조회가 필요하다 |

> `subId`(파트너스 채널 ID) prop은 제거됐다. 검색 API 호출 파라미터였는데 렌더링 시 API를 호출하지 않게 되면서 의미가 없어졌다.

---

#### `ClockChart.astro`

24시간 원형 시계 형태의 시간대 시각화. 자정을 가로지르는 구간 자동 처리. JS 없이 빌드 타임 SVG 생성.

```mdx
import ClockChart from '@/components/ClockChart.astro';

<ClockChart
  caption="한국 시간 기준 미국 주식 거래 시간대"
  segments={[
    { start: 23.5, end: 6,    label: '본장',       color: '#22c55e' },
    { start: 6,    end: 7,    label: '애프터마켓', color: '#f97316' },
    { start: 7,    end: 10,   label: '휴장',       color: '#6b7280' },
    { start: 10,   end: 18,   label: '주간거래',   color: '#3b82f6' },
    { start: 18,   end: 23.5, label: '프리마켓',   color: '#eab308' },
  ]}
/>
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `segments` | `Segment[]` | — | 시간대 배열 |
| `caption` | `string` | — | 하단 캡션 (생략 가능) |

`Segment`: `{ start: number, end: number, label: string, color: string }`  
`start`/`end`는 0–24 소수 허용 (예: `23.5` = 23:30). `end < start`이면 자정을 넘는 구간으로 자동 처리.

---

#### `Chart.astro`

Chart.js 기반 차트. 빌드 타임에 데이터를 `data-*` 속성으로 직렬화하고, 클라이언트에서 hydration하여 렌더링. 다크모드 색상 자동 대응. 직렬화 실패 또는 JS 미실행 시 **폴백 테이블**을 자동 표시(접근성·SEO).

```mdx
import Chart from '@/components/Chart.astro';

<Chart
  type="bar"
  caption="분기별 매출 (억 원)"
  data={{
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [{ label: '매출', data: [10, 20, 15, 30] }],
  }}
/>
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `type` | `'bar' \| 'line' \| 'pie' \| 'doughnut' \| 'radar'` | — | 차트 종류 |
| `data` | `object` | — | Chart.js `data` 객체 (`labels` + `datasets`) |
| `options` | `object` | `{}` | Chart.js `options` (responsive·다크모드는 자동 적용됨) |
| `height` | `number` | `300` | 차트 높이(px) |
| `caption` | `string` | — | 하단 캡션 (생략 가능) |

> `data`는 JSON 직렬화 가능해야 함 — 함수(tick 콜백 등)는 넣지 말 것. 폴백 테이블은 `data.labels` / `datasets[].data`로 자동 생성된다.

---

#### `FearGreedCalculator.astro`

CNN 공포탐욕지수(0–100) 공식 최신 스냅샷(전일/1주/1달/1년 추세 · VIX/VXN/크립토 비교 칩 · 7대 하위 지표)과 점수 구간 판독·동적 분할 매수(Dynamic DCA) 금액 계산을 결합한 인터랙티브 시뮬레이터. 빌드 타임 및 클라이언트에서 `public/data/market-sentiment.json`(`scripts/fetch-market-sentiment.mjs`가 평일 장 마감 후 자동 갱신)을 읽어 최신 점수를 자동 반영하며 다크모드에 자동 대응.

```mdx
import FearGreedCalculator from '@/components/FearGreedCalculator.astro';

<FearGreedCalculator defaultBudget={100} />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultScore` | `number` | `market-sentiment.json` 최신값 (`30` 폴백) | 초기 표시할 지수 점수 (`0`–`100`, 미지정 시 자동 동기화) |
| `defaultBudget` | `number` | `100` | 초기 월 기본 적립금 (단위: 만 원) |

---

#### `VixCalculator.astro`

Cboe 공식 VIX · 나스닥 VXN 최신 종가 스냅샷과 5단계 구간 판독, '16의 법칙'(`VIX ÷ √252`·`VIX ÷ √12`) 기반 일간·30일 예상 변동폭(원화 환산 포함), 시간차 분할 매수(Tranche DCA) 계산을 결합한 인터랙티브 시뮬레이터. `public/data/market-sentiment.json`을 자동 반영하며 다크모드에 자동 대응.

```mdx
import VixCalculator from '@/components/VixCalculator.astro';

<VixCalculator defaultPortfolio={3000} defaultBudget={100} />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultVix` | `number` | `market-sentiment.json` 최신값 (`22` 폴백) | 초기 표시할 VIX 지수 (`9`–`90`, 미지정 시 자동 동기화) |
| `defaultPortfolio` | `number` | `3000` | 초기 미국주식 보유 평가금액 (단위: 만 원) |
| `defaultBudget` | `number` | `100` | 초기 월 기본 적립금 (단위: 만 원) |

---

#### `FearBuyBacktestExplorer.astro`

FRED `SP500`·`NASDAQ100`, Cboe `VIX`·`VXN`, CNN 공포탐욕지수 실측 데이터(6년 `2021–2026` · 10년 `2017–2026`)를 바탕으로 단순 정액 DCA, 공포탐욕 동적 DCA/하이브리드/대기 몰빵, VIX 동적 DCA, 200일선 증액/추세 스위칭의 최종 평가액·MDD·최대 대기 현금을 동일 월 예산(`budget`) 기준으로 비교해 주는 인터랙티브 탐색기 (`buy-in-fear-backtest-guide.mdx`). 다크모드에 자동 대응.

```mdx
import FearBuyBacktestExplorer from '@/components/FearBuyBacktestExplorer.astro';

<FearBuyBacktestExplorer defaultIndex="sp500" defaultHorizon="6y" defaultBudget={100} />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultIndex` | `'sp500' \| 'ndx'` | `'sp500'` | 초기 선택 지수 (`S&P 500` 또는 `나스닥 100`) |
| `defaultHorizon` | `'6y' \| '10y'` | `'6y'` | 초기 백테스트 기간 (`6년` CNN 포함 또는 `10년` 코로나 포함) |
| `defaultBudget` | `number` | `100` | 초기 월 동일 투자 예산 (단위: 만 원) |

---

#### `StockValuationCalculator.astro`

주가(P)·희석 EPS·BPS·예상 EPS 성장률(%) 입력 또는 6종 실전 업종·유형 프리셋(소프트웨어·반도체·대형은행·필수소비재·저PBR 함정·적자 성장주)과 원화(`₩`)/달러(`$`) 통화 토글을 통해 PER·PBR·ROE·PEG를 실시간 산출하고, `PBR = PER × ROE` 항등식 검증 바, NYU Stern Damodaran(`2026-01-05`) 업종 평균 대비 시각 비교 바, 적자(`EPS ≤ 0`)·음수 자본(`BPS ≤ 0`)·저PBR/저PER 함정 자동 진단 코멘트를 제공하는 인터랙티브 계산기 (`stock-analysis-terms.mdx`). `not-prose`, 다크모드, `astro:page-load` View Transitions에 자동 대응한다.

```mdx
import StockValuationCalculator from '@/components/StockValuationCalculator.astro';

<StockValuationCalculator />
<StockValuationCalculator defaultPreset="bank" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultPreset` | `'software' \| 'semiconductor' \| 'bank' \| 'consumer' \| 'value-trap' \| 'loss-growth'` | `'software'` | 초기 활성화할 업종·유형 프리셋 |

---

#### `MovingAverageExplorer.astro`

4종 시장 국면 시나리오(`bull-turn` 상승 전환 · `bear-turn` 하락 전환 · `whipsaw` 횡보장 속임수 · `v-rebound` 급락 후 V자 반등), 3종 이동평균 기간 조합(`5/20일` 국내 단기 · `20/60일` 국내 중기 · `50/200일` 미국 표준), 3종 산출 방식(`SMA` · `EMA` · `WMA`)을 실시간 조합해 반응형 SVG 차트에 골든 크로스(`G`)·데드 크로스(`D`) 마커를 표시하고, 시점 탐색 슬라이더/차트 클릭으로 선택 거래일의 주가·단기/장기 MA·정배열/역배열 상태·장기선 기울기·국내/미국식 이격도와 후행성·휩쏘 진단 코멘트를 확인하는 한/영 이중 언어 인터랙티브 시뮬레이터 (`moving-average-golden-death-cross-guide.mdx`, `moving-average-golden-death-cross-guide.en.mdx`). `not-prose`, 다크모드, `astro:page-load` View Transitions에 자동 대응한다.

```mdx
import MovingAverageExplorer from '@/components/MovingAverageExplorer.astro';

<MovingAverageExplorer />
<MovingAverageExplorer lang="en" defaultScenario="v-rebound" defaultPair="50-200" defaultMethod="sma" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `lang` | `'ko' \| 'en'` | `'ko'` | UI 라벨·진단 코멘트 언어 |
| `defaultScenario` | `'bull-turn' \| 'bear-turn' \| 'whipsaw' \| 'v-rebound'` | `'bull-turn'` | 초기 선택할 시장 국면 시나리오 |
| `defaultPair` | `'5-20' \| '20-60' \| '50-200'` | `'50-200'` | 초기 선택할 단기/장기 이동평균 조합 |
| `defaultMethod` | `'sma' \| 'ema' \| 'wma'` | `'sma'` | 초기 선택할 이동평균 산출 방식 |

---

#### `EvHybridCalculator.astro`

2026 대한민국 세법(취득세 감면·차령별 자동차세 경감)·국고/지자체 전기차 보조금·내연기관 전환지원금·공공 충전요금 5단계 개편 단가를 반영해 가솔린 vs 하이브리드 vs 전기차의 0～10년 누적 총소유비용(TCO)과 손익분기 주행거리를 실시간 시뮬레이션하는 인터랙티브 계산기. 차급 프리셋 3종(준중형·중형 SUV·준대형)과 테슬라 모델 Y RWD 스왑, 내 견적 직접 입력, 반응형 SVG 라인 차트를 포함하며 다크모드에 자동 대응한다.

```mdx
import EvHybridCalculator from '@/components/EvHybridCalculator.astro';

<EvHybridCalculator />
<EvHybridCalculator defaultPreset="compact" defaultAnnualKm={12000} defaultYears={5} />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultPreset` | `'compact' \| 'midsize-suv' \| 'fullsize'` | `'midsize-suv'` | 초기 표시할 비교 차급 프리셋 |
| `defaultAnnualKm` | `number` | `15000` | 초기 연간 주행거리 (`5000`–`40000`, 단위: km) |
| `defaultYears` | `number` | `5` | 초기 목표 보유 기간 (`1`–`10`, 단위: 년) |

---

#### `Ev2027Finder.astro`

2027년 1월 1일 확정 시행 세제(개소세 200만 · 취득세 90만)와 테슬라 연초 가격 조정, 5,000만 원 보조금 커트라인을 반영해 희망 가격대(6구간) · 탑승 인원(3종) · 출고 시점(즉시/신차 대기) · 완속충전('집밥') 유무 · 3년+ 내연기관 전환지원금 여부에 따라 2027년 최우선 추천 EV 1·2픽, 보조금 구간, 세제 변화, 맞춤 주의사항을 실시간 판독하는 인터랙티브 위젯 (`2027-ev-buying-guide-korea.mdx`). 5종 원클릭 프리셋과 GA4 커스텀 이벤트(`ev2027_finder_interact`), 다크모드, `astro:page-load` View Transitions에 자동 대응한다.

```mdx
import Ev2027Finder from '@/components/Ev2027Finder.astro';

<Ev2027Finder />
<Ev2027Finder defaultBudget="b40" defaultFamily="family" defaultTiming="now" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultBudget` | `'under35' \| 'b40' \| 'b50' \| 'b6080' \| 'over80' \| 'cargo'` | `'b40'` | 초기 선택할 희망 가격대 구간 |
| `defaultFamily` | `'solo' \| 'family' \| 'large'` | `'family'` | 초기 선택할 탑승 인원·용도 |
| `defaultTiming` | `'now' \| 'wait'` | `'now'` | 초기 선택할 출고 희망 시점 |

---

#### `EvParkDrainSimulator.astro`

전기차 장기 주차(3일～180일) 시 차량·대기 상태(`standard` 일반 EV 완전 슬립 · `tesla-sleep` 테슬라 일반 슬립 · `tesla-sentry` 센트리 모드 ON 20% 자동 해제 · `dashcam` 12V 상시 블랙박스), 시작 배터리 잔량(SOC 20%–100%), 주차 환경(지하 상온 · 야외 혹한기 · 야외 폭염)에 따른 예상 잔여 SOC, 12V 보조배터리 방전 위험도, 캘린더 에이징 건강 상태, 출발 전 맞춤 체크리스트를 실시간 시뮬레이션하는 인터랙티브 위젯 (`long-term-sleep-ev-battery.mdx`). 다크모드에 자동 대응한다.

```mdx
import EvParkDrainSimulator from '@/components/EvParkDrainSimulator.astro';

<EvParkDrainSimulator />
<EvParkDrainSimulator defaultProfile="standard" defaultStartSoc={69} defaultDays={30} defaultEnv="underground" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultProfile` | `'standard' \| 'tesla-sleep' \| 'tesla-sentry' \| 'dashcam'` | `'standard'` | 초기 선택할 차량·대기 상태 프리셋 |
| `defaultStartSoc` | `number` | `69` | 초기 주차 시작 배터리 잔량 (`20`–`100`, 단위: %) |
| `defaultDays` | `number` | `30` | 초기 미운행 주차 기간 (`3`–`180`, 단위: 일) |
| `defaultEnv` | `'underground' \| 'winter' \| 'summer'` | `'underground'` | 초기 선택할 주차 환경 |

---

#### `AiCostCalculator.astro`

2026년 12월 정규가 기준 주요 LLM·코딩 에이전트 모델 8종(`Claude Opus 5.5` · `Fable 5.2` · `Sonnet 5.5`, `GPT-6.1 Sol`, `Gemini 4 Neon` · `Carbon` · `Hydrogen`, `DeepSeek V4.1 Flash`)의 API 종량제 누적 비용(`O(K²)` 에이전트 툴 루프 및 프롬프트 캐싱 반영)과 3대 벤더 정액 구독제(`$20` · `$100` · `$200`)의 손익분기점을 실시간 시뮬레이션하는 인터랙티브 계산기 (`ai-subscription-vs-api-calculator.mdx`). 사용 스타일 프리셋 3종(웹 채팅·데일리 코딩 에이전트·멀티 에이전트 스웜), 한국 부가세(10%)+해외결제 수수료(1.25%)·5분 캐시 TTL 만료·272K 장문 할증 보정 체크박스, 반응형 SVG 손익분기 차트를 포함하며 다크모드에 자동 대응한다.

```mdx
import AiCostCalculator from '@/components/AiCostCalculator.astro';

<AiCostCalculator />
<AiCostCalculator defaultPreset="chat" defaultModel="gpt-6-1-sol" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultPreset` | `'chat' \| 'agent' \| 'swarm'` | `'agent'` | 초기 표시할 사용 스타일 프리셋 |
| `defaultModel` | `string` | `'claude-opus-5-5'` | 초기 선택 모델 ID (`MODELS` 상수 키) |

---

#### `TmuxThemePreview.astro`

tmux 대중 테마 TOP 5(`Catppuccin` v2 · `Tokyo Night` · `Dracula` · `Nord` · `Gruvbox`)와 플러그인 없는 순정 `.tmux.conf` 커스텀까지 총 6종의 터미널·상태바 색감과 설정 스니펫을 실시간 비교하는 인터랙티브 시뮬레이터. 한/영(`lang="ko" | "en"`) 다국어 라벨, 서브 플레이버 전환, 상태바 상·하단/구분자 모양 토글, Prefix 키 점등 시뮬레이션, 공식 Hex 스와치 복사 및 `.tmux.conf` 원클릭 복사를 지원한다 (`tmux-theme-top5.mdx`).

```mdx
import TmuxThemePreview from '@/components/TmuxThemePreview.astro';

<TmuxThemePreview lang="ko" />
<TmuxThemePreview lang="en" defaultTheme="tokyo-night" />
```

---

#### `Iterm2SshProfileBuilder.astro`

iTerm2 3.7 멀티 서버 운영 및 패스워드 자동입력용 설정을 실시간으로 조립·복사·`.json` 저장할 수 있는 인터랙티브 빌더 (`iTerm2-pw-manager.mdx`, `iterm2-3-7-ssh-multi-server-guide.mdx`). 상황 프리셋 4종(`prod-ssh` · `stg-ssh` · `k8s-prod` · `legacy-sudo`), 환경 등급(`DEV`/`STG`/`PROD` Tab Group·Badge 미니 미리보기), SSH 명령 모드(`it2ssh` · `ssh` · `it2ssh --no-shell-integration`), 호스트/부모 프로필/계정명 입력, 3.6 `!` Sticky 토글을 조합해 ① `DynamicProfiles` JSON(`partial: true`, `PasswordTrigger`), ② 3.6 `Automatic Profile Switching` 규칙, ③ `Open Password Manager` Instant Trigger 스펙 3탭을 생성하며 `not-prose`, 다크모드, `astro:page-load` View Transitions에 자동 대응한다.

```mdx
import Iterm2SshProfileBuilder from '@/components/Iterm2SshProfileBuilder.astro';

<Iterm2SshProfileBuilder />
<Iterm2SshProfileBuilder defaultTab="trigger" defaultPreset="legacy-sudo" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultTab` | `'dynamic-profile' \| 'aps' \| 'trigger'` | `'dynamic-profile'` | 초기 활성화할 출력 탭 |
| `defaultPreset` | `'prod-ssh' \| 'stg-ssh' \| 'k8s-prod' \| 'legacy-sudo'` | `'prod-ssh'` | 초기 선택할 상황 프리셋 |

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `lang` | `'ko' \| 'en'` | `'ko'` | UI 라벨 및 생성 주석 언어 |
| `defaultTheme` | `'catppuccin' \| 'tokyo-night' \| 'dracula' \| 'nord' \| 'gruvbox' \| 'minimal'` | `'catppuccin'` | 초기 선택 테마 |

---

#### `YtdlpCommandBuilder.astro`

`yt-dlp` 터미널 명령어를 실시간으로 조립해 원클릭 복사할 수 있는 인터랙티브 빌더 (`yt-dlp-complete-guide.mdx`). 빠른 상황 프리셋 6종(1080p 호환 MP4 · 4K MKV · MP3 · 구간 자르기 · 재생목록 · 403 우회), 유튜브 URL 입력, 저장 모드·화질 5종, 자막 4종(`subs-only` 시 화질/썸네일 플래그 자동 생략), 구간 자르기(`--download-sections` + `--force-keyframes-at-cuts`), 브라우저 쿠키 6종(브라우저별 OS 주의 안내 동적 출력), 추가 편의 옵션(썸네일/메타데이터 · 저장 폴더 · 재생목록 번호/중복 방지 · `-t sleep`), 한 줄/줄바꿈(`\`) 토글 및 현재 조합 플래그 실시간 해설을 포함하며 다크모드에 자동 대응한다.

```mdx
import YtdlpCommandBuilder from '@/components/YtdlpCommandBuilder.astro';

<YtdlpCommandBuilder />
<YtdlpCommandBuilder defaultPreset="fix-403" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultPreset` | `'1080p-mp4' \| '4k-best' \| 'mp3' \| 'clip' \| 'playlist' \| 'fix-403'` | `'1080p-mp4'` | 초기 활성화할 상황별 프리셋 |

---

#### `KarabinerRuleBuilder.astro`

Karabiner-Elements `Complex Modifications` JSON 규칙을 실시간으로 생성해 `Add your own rule` 바로 붙여넣기 또는 `.json` 파일 다운로드·복사를 지원하는 인터랙티브 빌더 (`karabiner-elements-guide-1.mdx`, `karabiner-elements-guide-2.mdx`). 빠른 상황 프리셋 6종(오른쪽 `⌘` 한/영 전환 · `Caps Lock` 1:1 한/영 전환 · `Caps Lock` Hyper Key + 단독 탭 · 한글 `₩` → 백틱(`` ` ``) 고정 · 외장 `Home`/`End` 줄 이동 · 외장 죽은 키 살리기), 트리거/홀드/단독 탭 동작·판정 시간(`150ms`·`200ms`·`300ms`) 조절, Ghostty·터미널 `Esc` 자동 분기, `Option+₩` 원화 입력 유지, 외장 키보드 전용(`device_if: is_built_in_keyboard: false`) 토글, 동적 `F18` 시스템 단축키 후속 안내를 포함하며 다크모드에 자동 대응한다.

```mdx
import KarabinerRuleBuilder from '@/components/KarabinerRuleBuilder.astro';

<KarabinerRuleBuilder />
<KarabinerRuleBuilder defaultPreset="caps-hyper-ko" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultPreset` | `'right-cmd-ko' \| 'caps-ko' \| 'caps-hyper-ko' \| 'won-to-backtick' \| 'win-home-end' \| 'win-dead-keys'` | `'right-cmd-ko'` | 초기 활성화할 상황별 프리셋 |

---

#### `HomebrewSetupBuilder.astro`

Mac 칩셋(`Apple Silicon M1–M6` · `Intel Mac x86_64`), 기본 셸(`zsh` · `bash` · `fish`), 설치 방식(`install.sh` 터미널 스크립트 · 공식 무버전 `Homebrew.pkg` GUI 인스톨러), 초기 스타터 패키지(CLI Formulae 5종 · Cask 5종 + 빠른 프리셋) 조합을 선택해 단계별 명령어 또는 전체 일괄 스크립트를 생성·복사하는 한/영 이중 언어 인터랙티브 위젯 (`install-homebrew-2026.mdx`, `install-homebrew-2026.en.mdx`). Intel 선택 시 Homebrew 7.0 Tier 3 경고(프리빌드 Bottle 중단·2027.09 종료 예고·MacPorts 대안)를 동적으로 표시하고, Fish 셸 선택 시 POSIX `eval "$(...)"` 대신 `brew shellenv fish | source` 전용 구문을 생성하며 다크모드·View Transitions에 자동 대응한다.

```mdx
import HomebrewSetupBuilder from '@/components/HomebrewSetupBuilder.astro';

<HomebrewSetupBuilder lang="ko" />
<HomebrewSetupBuilder lang="en" defaultChip="apple-silicon" defaultShell="zsh" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `lang` | `'ko' \| 'en'` | `'ko'` | UI 라벨·해설·복사 버튼 언어 |
| `defaultChip` | `'apple-silicon' \| 'intel'` | `'apple-silicon'` | 초기 선택 Mac 칩셋 |
| `defaultShell` | `'zsh' \| 'bash' \| 'fish'` | `'zsh'` | 초기 선택 셸 |
| `defaultMethod` | `'script' \| 'pkg'` | `'script'` | 초기 선택 설치 방식 |

---

#### `CloudinaryUrlBuilder.astro`

Cloudinary URL 변환 파라미터를 실시간으로 조립·복사하고 공식 `demo` 클라우드로 변환 결과를 즉시 미리볼 수 있는 인터랙티브 위젯 (`cloudinary-overview.mdx`). 실전 프리셋 6종(본문 반응형 `c_limit,w_1200` · 16:9 썸네일 `c_fill,g_auto` · OG·카톡 공유 `1200×630,f_jpg` · 초경량 LQIP 블러 `w_50,e_blur:1000,q_1` · 프로필 원형 아바타 `c_thumb,g_face,r_max` · 영상 포스터 추출 `video/upload/.../so_auto/...jpg`), Cloud Name·Public ID·크기·크롭·초점·포맷·품질·`dpr_auto`·라운드·효과 조합, 파라미터 해석 칩, 실무 주의 팁, URL/`<img>` 원클릭 복사를 지원하며 `not-prose`, 다크모드, `astro:page-load` View Transitions에 자동 대응한다.

```mdx
import CloudinaryUrlBuilder from '@/components/CloudinaryUrlBuilder.astro';

<CloudinaryUrlBuilder />
<CloudinaryUrlBuilder defaultPreset="og" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultPreset` | `'responsive' \| 'thumbnail' \| 'og' \| 'lqip' \| 'avatar' \| 'video-poster'` | `'responsive'` | 초기 활성화할 실전 프리셋 |

---

#### `CloudinaryWatermarkBuilder.astro`

Cloudinary 이미지 로고(`l_`)·동적 텍스트(`l_text:`) 워터마크 체이닝 URL을 실시간으로 조립·복사하고 공식 `demo` 클라우드로 합성 결과를 즉시 미리볼 수 있는 인터랙티브 위젯 (`cloudinary-watermark-complete-guide.mdx`). 실전 프리셋 6종(블로그 낙관 `fl_relative` · 좌상단 고정 브랜드 로고 · 동적 텍스트 저작권 `l_text:` · 중앙 대각선 보호 · 전체 격자 타일링 `fl_tiled` + `c_lpad` · OG 16:9 `f_jpg` 합성), 비율/픽셀 크기·투명도(`o_`)·회전(`a_`)·기준점(`g_`)·포맷(`f_auto`/`f_jpg`) 조절, 파이프라인 3단계 해설 칩, 전체 URL 및 워터마크 체인 단편 원클릭 복사를 지원하며 `not-prose`, 다크모드, `astro:page-load` View Transitions에 자동 대응한다.

```mdx
import CloudinaryWatermarkBuilder from '@/components/CloudinaryWatermarkBuilder.astro';

<CloudinaryWatermarkBuilder />
<CloudinaryWatermarkBuilder defaultPreset="tiled" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultPreset` | `'corner-seal' \| 'brand-logo' \| 'text-copyright' \| 'diagonal' \| 'tiled' \| 'og-branded'` | `'corner-seal'` | 초기 활성화할 실전 프리셋 |

---

#### `CidrCalculator.astro`

IPv4 주소(또는 `IP/프리픽스` 문자열)와 `/0`～`/32` 프리픽스 슬라이더를 조합해 32비트 이진수 네트워크/호스트 비트 경계, 서브넷 마스크·와일드카드 마스크, 정규화 네트워크·브로드캐스트 주소, 가용 호스트 수·범위를 실시간 시각화하고 계산하는 인터랙티브 위젯 (`what-is-cidr.mdx`, `cidr-calculation-tips.mdx`). 실무 원클릭 프리셋 6종(홈 `/24` · AWS VPC `/16` · AWS 서브넷 `/26` · AWS 최소 `/28` · 단일 `/32` · 전체 `/0`), 클라우드 예약 IP 자동 차감 3모드(표준 RFC `-2` 및 `/31`·`/32` 예외 · AWS VPC `-5` 및 `/16`～`/28` 제한 경고 · GCP VPC `-4` 및 `/8`～`/29` 제한 경고), 암산 연습용 `정답 가리기` 토글, `÷2 · ÷4 · ÷8` 서브넷 반쪼개기 미리보기 및 클릭 로드, `lang="ko" | "en"` 이중 언어 UI를 지원하며 `not-prose`, 다크모드, `astro:page-load` View Transitions에 자동 대응한다.

```mdx
import CidrCalculator from '@/components/CidrCalculator.astro';

<CidrCalculator />
<CidrCalculator defaultIp="192.168.1.100" defaultPrefix={26} defaultCloud="aws" showSubnetSplit={true} />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultIp` | `string` | `'192.168.1.0'` | 초기 IPv4 주소 |
| `defaultPrefix` | `number` | `24` | 초기 프리픽스 길이 (`0`～`32`) |
| `defaultCloud` | `'standard' \| 'aws' \| 'gcp'` | `'standard'` | 초기 가용 호스트 차감 기준 (`-2` / AWS `-5` / GCP `-4`) |
| `showSubnetSplit` | `boolean` | `false` | `÷2/÷4/÷8` 서브넷 분할 영역 기본 펼침 여부 (`false`일 때는 접이식 `<details>` 제공) |
| `lang` | `'ko' \| 'en'` | `'ko'` | UI 라벨·안내 문구 언어 |

---

#### `KeyboardSwitchFinder.astro`

기계식·자석축 키보드 구매자를 위해 사용 환경(`office` · `coding` · `gaming`), 선호 타건음·손맛(`silent` · `thocky` · `clacky` · `tactile`), 손끝 키압(`light` · `standard` · `firm`) 3축 조건과 6종 상황 프리셋으로 현역 주요 스위치 1순위 추천 픽·비교 대안 픽·작동압/바닥압 게이지 및 하우징(풀알루미늄 vs 폼떡)·키캡 매칭 레시피를 실시간 진단하는 인터랙티브 위젯 (`mechanical-keyboard-switch-guide-coding.mdx`). 다크모드에 자동 대응한다.

```mdx
import KeyboardSwitchFinder from '@/components/KeyboardSwitchFinder.astro';

<KeyboardSwitchFinder />
<KeyboardSwitchFinder defaultEnv="office" defaultSound="silent" defaultWeight="standard" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultEnv` | `'office' \| 'coding' \| 'gaming'` | `'coding'` | 초기 선택할 주 사용 환경 |
| `defaultSound` | `'silent' \| 'thocky' \| 'clacky' \| 'tactile'` | `'thocky'` | 초기 선택할 선호 사운드·피드백 성향 |
| `defaultWeight` | `'light' \| 'standard' \| 'firm'` | `'standard'` | 초기 선택할 키압 무게감 구간 |

---

#### `ActuatorConfigBuilder.astro`

Spring Boot 4.x Actuator의 운영 보안 설정(`application-prod.yml`), Spring Security 7 전용 `@Order(1)` 필터 체인(`ActuatorSecurityConfig.java`), Prometheus 스크래핑 설정(`prometheus.yml`)을 실시간으로 생성·복사하고 보안 감사 점수(0～100점)와 위험 항목을 진단해 주는 인터랙티브 빌더 (`spring-boot-4-actuator-security-guide.mdx`). 4종 환경 프리셋(`prod-strict`·`k8s-grafana`·`prod-ops`·`local-dev`), 8종 엔드포인트 화이트리스트(`health`·`prometheus`·`info`·`loggers`·`metrics`·`mappings`·`env`·`heapdump`), 관리 포트 `8081` 분리·`base-path` 변경·JMX 차단·`max-permitted: read-only` 하드캡·K8s Liveness/Readiness 분리 및 `additional-path: server:/readyz` 브리지·`show-details` 제어 옵션을 제공하며 `not-prose`, 다크모드, `astro:page-load` View Transitions에 자동 대응한다.

```mdx
import ActuatorConfigBuilder from '@/components/ActuatorConfigBuilder.astro';

<ActuatorConfigBuilder />
<ActuatorConfigBuilder defaultPreset="k8s-grafana" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultPreset` | `'prod-strict' \| 'k8s-grafana' \| 'prod-ops' \| 'local-dev'` | `'prod-strict'` | 초기 활성화할 환경별 프리셋 |

---

#### `AppleLogoExplorer.astro` / `AppleMsRivalryTimeline.astro`

빅테크 역사·디자인 스토리 포스트 전용 인터랙티브 탐색기 컴포넌트 (`dev` 섹션).
- `AppleLogoExplorer.astro`: 1976년 로널드 웨인 뉴턴 엠블럼부터 1977년 롭 재노프 6색 무지개(배색 역순 해부 포함)·1998년 본다이 블루·2001년 아쿠아·현대 플랫 단색까지 6단계 스킨 스위처와, `12px～96px` 실시간 크기 조절로 '한입(bite) 유무에 따른 체리 착시'를 비교 체험하는 슬라이더 (`why-apple-named-after-fruit-logo-origin.mdx`)
- `AppleMsRivalryTimeline.astro`: 1979년 제록스 PARC부터 1985년 스컬리–게이츠 라이선스 계약, 1988년 189개 항목 소송, 1997년 1.5억 달러 투자, 2007년 D5 합동 인터뷰까지 8대 분수령을 성격별로 필터링하고 관계 온도 게이지 및 스티브 잡스 vs 빌 게이츠 양측 시선을 대조하는 타임라인 (`apple-microsoft-steve-jobs-bill-gates-rivalry-history.mdx`)

```mdx
import AppleLogoExplorer from '@/components/AppleLogoExplorer.astro';
import AppleMsRivalryTimeline from '@/components/AppleMsRivalryTimeline.astro';

<AppleLogoExplorer defaultEra="1977" defaultScale={20} />
<AppleMsRivalryTimeline defaultEventId="1985" />
```

---

#### `EasyCompanyExplorer.astro`

HBO 《밴드 오브 브라더스》 이지 중대(506연대 2대대 E중대) 등장인물 61인의 계급·영문명·담당 배우(IMDb/위키 링크)·상태(`생환`·`전사`·`부상 후송`·`전출`·`전후 실종`·`사고사`)·한 줄 핵심 요약을 실시간 검색, 6종 그룹 필터(`전체`·`주요 인물`·`지휘관·장교`·`토코아 출신`·`할리우드 카메오`·`작전 중 전사`), 1～10화 에피소드 필터(전장 배너 동적 출력)로 탐색하는 인터랙티브 위젯 (`band-of-brothers-casts.mdx`). 초기 화면에서는 상위 12명만 표시하고 전체 펼치기/접기 토글을 지원하며, 주요 인물 20인 및 헨리 존스(21명) 카드의 `실물 비교 ↓` 버튼은 본문 해당 인물 섹션(`#bob-*`)으로 바로 이동한다. 다크모드 자동 대응.

```mdx
import EasyCompanyExplorer from '@/components/EasyCompanyExplorer.astro';

<EasyCompanyExplorer />
<EasyCompanyExplorer defaultFilter="major" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultFilter` | `'all' \| 'major' \| 'officer' \| 'toccoa' \| 'cameo' \| 'kia'` | `'all'` | 초기 활성화할 인물 그룹 필터 |

---

#### `PaypalMafiaExplorer.astro`

페이팔 마피아 16인(14개 프로필 — 핵심 6인 + 네트워크·확장판 10인)의 페이팔 시절 역할, Cloudinary 얼굴 크롭(`c_thumb,g_face`) 원형 초상 아바타(Wikimedia Commons CC/PD 13인 · 미보유 3인은 모노그램), 배출 기업·VC, Yahoo Finance 연동 상장 티커(`PLTR`·`TSLA`·`SPCX`·`AFRM`·`OPEN`·`YELP`·`XYZ`·`GOOGL`·`MSFT`·`META`, 관계 배지 `창업`·`초기투자`·`인수모회사`·`이사회`·`전 임원`), 2007 *Fortune* 화보 참석 여부, 2027년 관전 포인트를 탐색하는 인터랙티브 위젯 (`paypal-mafia-stocks-2027.mdx`). 1차 활동 영역 5탭(`all`·`core`·`ai-defense`·`web-fintech`·`vc-policy`)과 2차 스토리·이슈 렌즈 5칩(`all`·`listed`·`fortune2007`·`washington`·`ai-rivalry`, 선택 시 상단 해설 배너 동적 표시) 및 실시간 검색을 AND 조건으로 조합하며, 본문 인물 섹션(`#pm-*`)으로 이동하는 앵커 버튼과 초기 6개/전체 14개 프로필 펼치기 토글을 제공한다. `not-prose`, `aria-pressed`, 다크모드, `astro:page-load` View Transitions에 자동 대응한다.

```mdx
import PaypalMafiaExplorer from '@/components/PaypalMafiaExplorer.astro';

<PaypalMafiaExplorer />
<PaypalMafiaExplorer defaultDomain="ai-defense" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultDomain` | `'all' \| 'core' \| 'ai-defense' \| 'web-fintech' \| 'vc-policy'` | `'all'` | 초기 선택할 활동 영역 탭 |

---

#### `WorldUniversityExplorer.astro`

QS World University Rankings 2027 공식 Top 50 대학(`src/data/world-universities-2027.ts`)을 실시간 검색, 5대 권역(`미국`·`영국`·`유럽`·`아시아`·`호주·캐나다`), 4단계 연간 국제학생 학비 구간(`1,500만 이하`·`1,500만～4,000만`·`4,000만～7,000만`·`7,000만 초과`), 6대 대표 전공 태그(`CS·AI·공학`·`경영·경제`·`의학·생명`·`법학·인문·사회`·`자연과학·수학`·`건축·예술`), `중국 본토 제외 (5개교)` 토글, QS 순위순/학비 낮은순/학비 높은순 정렬 및 4종 빠른 프리셋으로 필터링하는 인터랙티브 탐색 테이블 (`world-university-rankings-2026.mdx`). 초기 화면에서는 상위 15개교만 표시하고 전체 50개교 펼치기/접기를 지원하며, 상위 15위 대학 행의 `상세 ↓` 링크는 본문 소개 섹션(`#univ-*`)으로 이동한다. `not-prose`, 다크모드, `astro:page-load` View Transitions에 자동 대응한다.

```mdx
import WorldUniversityExplorer from '@/components/WorldUniversityExplorer.astro';

<WorldUniversityExplorer />
<WorldUniversityExplorer defaultRegion="asia" defaultExcludeChina={true} />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultRegion` | `'all' \| 'us' \| 'uk' \| 'europe' \| 'asia' \| 'oceania-ca'` | `'all'` | 초기 선택할 권역 필터 |
| `defaultExcludeChina` | `boolean` | `false` | 중국 본토 5개교(`isMainlandChina: true`) 기본 제외 여부 |

---

#### `WesterosTimelineExplorer.astro` / `HotdCharacterExplorer.astro` / `GotCharacterExplorer.astro`

「웨스테로스 완전 정복」 3부작(`culture` 섹션) 전용 스포일러 제어형 인터랙티브 도감·연대기 위젯 세트. 모두 `not-prose`, 다크모드, `astro:page-load` View Transitions를 자동 지원한다.
- `WesterosTimelineExplorer.astro`: 발리리아 이주(114 BC)부터 아에곤 정복·하렌홀 대회의·용들의 춤·세븐킹덤의 기사·로버트의 반란·다섯 왕의 전쟁(～305 AC)까지 13대 연대기 사건을 5개 시대 탭과 입문자 스포일러 ON/OFF 토글로 탐색하고, 하단에서 칠왕국 9대 영지(298 AC 기준 통치 가문·거점·기후)를 즉시 전환한다 (`westeros-universe-timeline-watch-order.mdx`).
- `HotdCharacterExplorer.astro`: 《하우스 오브 드래곤》 주요 등장인물 40인(아역→성인 배우 교체·IMDb 링크·기승 드래곤 칩)을 실시간 검색, 진영(`전체`·`핵심 주역`·`흑색파`·`녹색파`·`중립·용씨앗`), 시즌(1·2·3)으로 필터링하며 3단계 스포일러 모드(`s1` 안전 모드 / `s3` 시즌 3 피날레 현황 / `book` 원작 『불과 피』 결말)를 전환한다 (`house-of-the-dragon-casts-dragons.mdx`).
- `GotCharacterExplorer.astro`: 《왕좌의 게임》 9대 가문 및 장벽·에소스·궁정 등장인물 56인을 실시간 검색, 8종 가문·세력 필터(`전체`·`핵심 주역`·`스타크`·`라니스터`·`타르가르옌`·`바라테온`·`티렐·그레이조이·마르텔·아린·털리`·`장벽·야인·에소스·왕실`), 스포일러 보호 토글(기본 OFF 시즌 1 안전 모드 ↔ ON 시즌 8 결말·생사 공개)로 탐색한다 (`game-of-thrones-houses-casts.mdx`).

```mdx
import WesterosTimelineExplorer from '@/components/WesterosTimelineExplorer.astro';
import HotdCharacterExplorer from '@/components/HotdCharacterExplorer.astro';
import GotCharacterExplorer from '@/components/GotCharacterExplorer.astro';

<WesterosTimelineExplorer defaultEra="all" />
<HotdCharacterExplorer defaultFaction="all" />
<GotCharacterExplorer defaultHouse="all" />
```

| 컴포넌트 / Prop | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `WesterosTimelineExplorer` · `defaultEra` | `'all' \| 'ancient' \| 'dance' \| 'dunk' \| 'got'` | `'all'` | 초기 활성화할 시대 탭 |
| `HotdCharacterExplorer` · `defaultFaction` | `'all' \| 'major' \| 'blacks' \| 'greens' \| 'neutral'` | `'all'` | 초기 활성화할 진영 필터 |
| `GotCharacterExplorer` · `defaultHouse` | `'all' \| 'major' \| 'stark' \| 'lannister' \| 'targaryen' \| 'baratheon' \| 'other-houses' \| 'realm'` | `'all'` | 초기 활성화할 가문·세력 필터 |

---

#### `HeroesCharacterExplorer.astro`

드라마 《히어로즈(Heroes)》 시즌 1(Genesis) 주요 등장인물 22인의 초능력·성격·거점·생사를 스포일러 제어 방식으로 탐색하는 전용 위젯 (`heroes-season-1-characters-powers-guide.mdx`). `not-prose`, 다크모드, `astro:page-load` View Transitions를 자동 지원한다.
- **2중 필터 + 실시간 검색**: 1차 거점·세력 7탭(`all`·`major`·`newyork`·`company`·`vegas-tokyo`·`trackers`·`villains`)과 2차 능력 계통 7칩(`all`·`spacetime`·`mind`·`body`·`energy`·`meta`·`human`)을 AND 조건으로 조합하며, 한글·영문명·별명·초능력·성격·거점·배우명을 실시간 검색한다.
- **스포일러 ON/OFF 보호 모드**: 기본 OFF(`시즌 1 초반 안전 모드`)에서는 초반 설정 기준 거점·능력 칩과 노스포 설명만 노출하고 반전 키워드 검색을 차단한다. ON 전환 시 이든·클로드의 진짜 소속(`오데사 · 컴퍼니`), 진짜 능력(피터 공감 모방·사일러 직관적 적성 등), S1 피날레 생사 배지, 후반 반전·결말 요약을 공개하고 탭별 인원 카운트도 동적으로 갱신한다.

```mdx
import HeroesCharacterExplorer from '@/components/HeroesCharacterExplorer.astro';

<HeroesCharacterExplorer />
<HeroesCharacterExplorer defaultGroup="newyork" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultGroup` | `'all' \| 'major' \| 'newyork' \| 'company' \| 'vegas-tokyo' \| 'trackers' \| 'villains'` | `'all'` | 초기 활성화할 거점·세력 필터 |

---

#### `McuWatchOrderExplorer.astro`

마블 시네마틱 유니버스(MCU) 개봉 영화 39편, 디즈니+ 실사 드라마 14종, 폭스 엑스맨·데드풀 및 소니 스파이더맨 멀티버스 연계작 12편(총 65편 + 예정작 #40 《어벤져스: 시크릿 워즈》 목표 카드, `src/data/mcu-watch-order.ts`)을 탐색·체크하는 인터랙티브 정주행 플래너 (`mcu-watch-order-secret-wars-guide.mdx`). `not-prose`, 다크모드, `astro:page-load` View Transitions에 자동 대응한다.
- **4대 코스 프리셋 + 개봉순/타임라인순 토글**: `mcu-movies`(MCU 영화 39편 개봉순) · `fast-track`(시크릿 워즈 속성 20편) · `timeline-core`(공식 타임라인순 영화+핵심 드라마 47편) · `complete`(완전판 65편) 프리셋과 `개봉순` ↔ `타임라인순` 즉시 재정렬, 구분(5종)·중요도(3종)·미시청만 보기·실시간 검색 필터를 제공한다.
- **실시간 진행률 대시보드 & 접기/펼치기**: `localStorage`(`eone-mcu-watched-v1`)에 체크 상태를 저장하고 선택 코스 기준 완료 편수·비율·남은 러닝타임·《시크릿 워즈》(2027.12.17)까지 주당 추천 페이스를 계산한다. 초기 15편만 노출하고 전체 펼치기/접기 토글을 제공한다.

```mdx
import McuWatchOrderExplorer from '@/components/McuWatchOrderExplorer.astro';

<McuWatchOrderExplorer />
<McuWatchOrderExplorer defaultPreset="fast-track" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultPreset` | `'mcu-movies' \| 'fast-track' \| 'timeline-core' \| 'complete'` | `'mcu-movies'` | 초기 활성화할 정주행 코스 프리셋 |

---

#### `BluraySetupChecker.astro`

4K UHD 블루레이 입문자를 위해 플레이어(`ps5` · `ub450` · `ub820-us` · `ub820-uk`), TV(`lg-c4` · `lg-c5` · `samsung` · `tcl-mini`), 사운드 시스템(`tv-speaker` · `soundbar-hdmi` · `homepod-earc` · `avr`) 조합에 따른 Dolby Vision·HDR10+ 출력 여부, DTS-HD MA 패스스루·디코딩 판정, 직구 전압(110V vs 220V)·2K 지역코드 호환성, 추천 HDMI 분리/직결 배선 경로 및 맞춤 체크리스트를 실시간 진단하는 인터랙티브 위젯 (`4k-bluray-player-tv-home-theater-guide.mdx`). 4종 빠른 프리셋을 포함하며 다크모드에 자동 대응한다.

```mdx
import BluraySetupChecker from '@/components/BluraySetupChecker.astro';

<BluraySetupChecker />
<BluraySetupChecker defaultPlayer="ps5" defaultTv="lg-c5" defaultAudio="soundbar-hdmi" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultPlayer` | `'ps5' \| 'ub450' \| 'ub820-us' \| 'ub820-uk'` | `'ub450'` | 초기 선택할 4K 블루레이 플레이어 |
| `defaultTv` | `'lg-c4' \| 'lg-c5' \| 'samsung' \| 'tcl-mini'` | `'tcl-mini'` | 초기 선택할 TV 디스플레이 |
| `defaultAudio` | `'tv-speaker' \| 'soundbar-hdmi' \| 'homepod-earc' \| 'avr'` | `'soundbar-hdmi'` | 초기 선택할 사운드 구성 |

---

#### `UsbHubFinder.astro`

휴대용 USB-C 허브 구매자를 위해 연결할 노트북 OS/칩셋(`windows` · `mac-base` · `mac-pro` · `both`), 외장 모니터 연결 수(`0-1` · `2`), 유선랜 필요 여부(`no` · `yes`), SD/microSD·10Gbps SSD 사용 여부(`no` · `yes`) 4축 조건과 5종 빠른 상황 프리셋으로 4대 허브 유형(`유형 A～D`)을 판정하고, macOS MST 미지원·DisplayLink DRM 제한·모델명 함정 경고, 필수 스펙 4칩, 가성비/고급형 추천 픽, 본문 앵커(`#type-a`～`#type-d`) 점프 링크를 실시간 제공하는 인터랙티브 진단기 (`usb-c-hub-buying-guide-2026.mdx`). 다크모드 및 View Transitions에 자동 대응한다.

```mdx
import UsbHubFinder from '@/components/UsbHubFinder.astro';

<UsbHubFinder />
<UsbHubFinder defaultOs="mac-base" defaultMonitors="2" defaultLan="yes" defaultSd="no" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultOs` | `'windows' \| 'mac-base' \| 'mac-pro' \| 'both'` | `'both'` | 초기 선택할 주 사용 노트북 OS/칩셋 |
| `defaultMonitors` | `'0-1' \| '2'` | `'2'` | 초기 선택할 외장 모니터 연결 수 |
| `defaultLan` | `'no' \| 'yes'` | `'no'` | 초기 선택할 유선랜(RJ45) 필요 여부 |
| `defaultSd` | `'no' \| 'yes'` | `'no'` | 초기 선택할 SD/microSD·10Gbps SSD 여부 |

---

#### `MacChargerFinder.astro`

맥북 접지 GaN 충전기 구매자를 위해 맥북 기종(`air` · `pro14` · `pro16`), USB-C 허브 패스스루 여부(`no` · `yes`), 동시 충전 기기 수(`1` · `2` · `3+`), 사용 장소·형태(`portable` · `desk`) 4축 조건과 5종 빠른 상황 프리셋으로 4대 충전기 유형(`유형 A～D`)을 판정하고, 권장 최소 출력(W)·예상 실공급(허브 15W 차감·분배 반영)·필수 케이블·접지 형태, M1/M2 vs M3/M4 Pro 16" 140W 제약·포트 재협상·2구 C7 비접지 경고, 가성비/고급형 추천 픽과 본문 앵커(`#type-a`～`#type-d`) 점프 링크를 실시간 제공하는 인터랙티브 진단기 (`macbook-grounded-gan-charger-guide-2026.mdx`). 다크모드 및 View Transitions에 자동 대응한다.

```mdx
import MacChargerFinder from '@/components/MacChargerFinder.astro';

<MacChargerFinder />
<MacChargerFinder defaultModel="pro16" defaultHub="yes" defaultDevices="2" defaultPlace="desk" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultModel` | `'air' \| 'pro14' \| 'pro16'` | `'pro14'` | 초기 선택할 주력 맥북 기종 |
| `defaultHub` | `'no' \| 'yes'` | `'yes'` | 초기 선택할 USB-C 허브 패스스루 여부 |
| `defaultDevices` | `'1' \| '2' \| '3+'` | `'2'` | 초기 선택할 동시 충전 기기 수 |
| `defaultPlace` | `'portable' \| 'desk'` | `'portable'` | 초기 선택할 주 사용 장소·형태 |

---

#### `PortableMonitorFinder.astro`

개발자용 3화면 데스크 셋업(노트북 거치대 + 하단 휴대용 보조 모니터 + 24～27인치 모니터) 구매자를 위해 메인 노트북 OS·영상 포트 환경(`win-usbc` · `win-hdmi` · `mac-base` · `mac-pro`), 기존 태블릿·사내 보안 분리 여부(`no` · `ipad` · `galaxytab`), 핵심 작업 용도(`sub-stack` · `hidpi-coding` · `dark-oled` · `touch-dual`), 예산 구간(`budget` · `mid` · `premium`) 4축 조건과 5종 빠른 상황 프리셋으로 4대 모니터 유형(`유형 A～D`)을 판정하는 인터랙티브 진단기 (`portable-monitor-developer-guide-2026.mdx`). Windows DP MST·HDMI 2선 연결·터치 네이티브 vs macOS HiDPI·M1～M3 외장 1대 제한·사이드카/갤럭시 탭 세컨드 스크린 우선 테스트 팁, 필수 스펙 4칩, 가성비/정발 AS 추천 픽과 본문 앵커(`#type-a`～`#type-d`) 점프 링크를 실시간 제공한다. 다크모드 및 View Transitions에 자동 대응한다.

```mdx
import PortableMonitorFinder from '@/components/PortableMonitorFinder.astro';

<PortableMonitorFinder />
<PortableMonitorFinder defaultHost="mac-pro" defaultUsage="hidpi-coding" defaultBudget="mid" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultHost` | `'win-usbc' \| 'win-hdmi' \| 'mac-base' \| 'mac-pro'` | `'win-usbc'` | 초기 선택할 메인 노트북 OS 및 영상 포트 환경 |
| `defaultTablet` | `'no' \| 'ipad' \| 'galaxytab'` | `'no'` | 초기 선택할 기존 태블릿 보유 및 사내 보안 분리 여부 |
| `defaultUsage` | `'sub-stack' \| 'hidpi-coding' \| 'dark-oled' \| 'touch-dual'` | `'sub-stack'` | 초기 선택할 핵심 작업 용도 |
| `defaultBudget` | `'budget' \| 'mid' \| 'premium'` | `'mid'` | 초기 선택할 예산 구간 |

---

#### `ScreenXSeatMap.astro` / `YeouidoScreenXLedSeatMap.astro` / `Yongsan4dxSeatMap.astro` / `DolbyCinemaSeatMap.astro` / `MetroLaserImaxSeatMap.astro` / `RegionalImaxSeatMap.astro` / `WorldtowerSuperplexSeatMap.astro`

특별관 좌석 판별 포스트 전용 인터랙티브 좌석 배치도 컴포넌트 (Props 없음).
- `ScreenXSeatMap.astro`: CGV 용산아이파크몰 4관(4면 SCREENX, A–I열 × 21석) 위치별 추천 등급 호버 지도 (`cgv-yongsan-screenx-seat-guide.mdx`)
- `YeouidoScreenXLedSeatMap.astro`: CGV 여의도 5관(국내 최초 3면 곡면 자발광 SCREENX LED · 101석 전석 리클라이너 · 중앙 통로 없는 `A–G열` 13석 단일 블록 + `H열` 1·2번 2칸 폭 장애인석·5번 공백·6–13번) 좌석 배치도. 정면에서 `F열` 끝선까지 이어지는 발광 곡면 윙 LED 프레임, `OUT`/`IN` 동선 표기, `H열` 3～5번 자동 보정 빠른 자리 판독 및 클릭·호버 고정 툴팁 지원 (`cgv-yeouido-screenx-led-seat-guide.mdx`)
- `Yongsan4dxSeatMap.astro`: CGV 용산아이파크몰 3관(ULTRA 4DX · 용포디, A–I열 × 16석 = 144석) 3가지 뷰 모드(`종합 추천 티어` / `프라임 vs 스탠다드` / `4연석 모션 강도`), 프라임 40석(`E–I열 5–12번`) 프레임, 데스크톱 호버 및 모바일 탭 고정 상세 판독 패널 (`cgv-yongsan-4dx-seat-guide.mdx`)
- `DolbyCinemaSeatMap.astro`: 메가박스 코엑스(`코돌비` 1관 · 378석 · A–R열 · 2.39:1 커브드)와 남양주현대아울렛 스페이스원(`남돌비` 5관 · 290석 · A–M열 · 1.85:1 플랫) 듀얼 상영관 전환 및 2가지 뷰 모드(`종합 추천 티어` / `시야·단차 & 음향존`), 영사기 광축·안전 난간 표시, 데스크톱 호버 및 모바일 탭 고정 상세 판독 패널 (`coex-namyangju-dolby-seat-guide.mdx`)
- `MetroLaserImaxSeatMap.astro`: 수도권 4대 4K 레이저 IMAX(`왕아맥` 왕십리 9관 268석 · 중앙 계단 통로 & 홀수열 `15·17번` 와이드석 / `천아맥` 천호 6관 323석 · 좌블 `A–C열` 철거 반영 / `광아맥` 광교 6관 282석 / `영아맥` 영등포 12관 387석 · 상단 거치) 4탭 전환 및 2가지 뷰 모드, 데스크톱 호버 및 모바일 탭 고정 상세 판독 패널 (`metro-laser-imax-seat-guide.mdx`)
- `RegionalImaxSeatMap.astro`: 비수도권 5대 거점 IMAX(`센아맥` 센텀시티 8관 422석 GT 듀얼 레이저 / `울아맥` 울산삼산 9관 441석 CoLa 4K / `대아맥` 대구 7관 241석 CoLa 4K / `대전터미널` 2관 225석 XT Laser 리클라이너 / `전아맥` 전주효자 7관 373석 2K 제논 · `I|J` 가로 통로 구분선) 5탭 전환 및 2가지 뷰 모드, 데스크톱 호버·모바일 탭 상세 판독 패널 (`regional-imax-seat-guide.mdx`)
- `WorldtowerSuperplexSeatMap.astro`: 롯데시네마 월드타워 21관 수퍼플렉스(`월수플` · 총 295석 · A–I열 9개 열 · 34.0m × 13.8m 커브드) 2가지 뷰 모드(`종합 추천 티어` / `5종 좌석 등급 & 요금존`), `빈백`·`소파베드`·`스탠다드`·`스위트`(F·G열 중앙 50석)·`스튜디오`(10–11층 복층 12부스 30석) 구획 및 데스크톱 호버·모바일 탭 상세 판독 패널 (`worldtower-superplex-seat-guide.mdx`)
- `KoreanAirLonghaulSeatMap.astro`: 대한항공 장거리 주력 4대 기종·5개 서브타입(`B777-300ER` 277·291석 주력 `3-3-3` `ABC-DEF-GHJ` / `B777-300ER` 328석 개조 1호기 `3-4-3` + 프리미엄석 / `B787-10·787-9` / `A350-900` `29–31열` +4" 레그룸 & `47A·J` 왕좌석 / `A380-800` 407석 1층) 탭 전환 압축 핵심 열 배치도 및 데스크톱 호버·모바일 탭 상세 판독 패널 (`korean-air-longhaul-seat-guide.mdx`)
- `KoreanLccSeatMap.astro`: 국적 LCC 4사 협동체 5탭(`제주항공 B737-800/8` `1–32열` / `진에어 B737-800/8` `28–59열` / `트리니티항공(구 티웨이) B737` `1–32열` / `에어부산 A321neo` `28–66열` ACF / `에어부산 A321-200` `195석` 저밀도·`220석`) 전환 핵심 열 배치도, 무창석·2연속 비상구 등받이 고정 구분 및 노선별 요금 판독 패널 (`korean-lcc-b737-a321-seat-guide.mdx`)

```mdx
import YeouidoScreenXLedSeatMap from '@/components/YeouidoScreenXLedSeatMap.astro';
import Yongsan4dxSeatMap from '@/components/Yongsan4dxSeatMap.astro';
import DolbyCinemaSeatMap from '@/components/DolbyCinemaSeatMap.astro';
import MetroLaserImaxSeatMap from '@/components/MetroLaserImaxSeatMap.astro';
import RegionalImaxSeatMap from '@/components/RegionalImaxSeatMap.astro';
import WorldtowerSuperplexSeatMap from '@/components/WorldtowerSuperplexSeatMap.astro';
import KoreanAirLonghaulSeatMap from '@/components/KoreanAirLonghaulSeatMap.astro';
import KoreanLccSeatMap from '@/components/KoreanLccSeatMap.astro';

<YeouidoScreenXLedSeatMap />
<Yongsan4dxSeatMap />
<DolbyCinemaSeatMap />
<MetroLaserImaxSeatMap />
<RegionalImaxSeatMap />
<WorldtowerSuperplexSeatMap />
<KoreanAirLonghaulSeatMap />
<KoreanLccSeatMap />
```

---

#### `AdSlot.astro`

Google AdSense 광고 슬롯. 포스트 본문 및 섹션 목록 페이지의 광고 삽입 위치에 사용.

> ⚠️ **MDX 주의**: Astro MDX 런타임(`transformSlots`)이 `slot="..."` 속성을 명명 슬롯 지시어로 소비해 본문에서 탈락시키므로, 반드시 `format` prop을 사용하세요.

```mdx
import AdSlot from '@/components/AdSlot.astro';

<AdSlot format="display" placement="mid" lazy />
<AdSlot format="display" placement="list" />
<AdSlot format="display" adSlot="1234567890" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `format` | `'display' \| 'inArticle'` | `'display'` | 광고 유형 (`display`로 통일; 하위 호환용 `inArticle` 지정 시에도 `mid` 디스플레이 슬롯으로 매핑) |
| `placement` | `'top' \| 'mid' \| 'bottom' \| 'list'` | — | 디스플레이 광고 위치 키 (`PUBLIC_ADSENSE_SLOT_MID`, `PUBLIC_ADSENSE_SLOT_BOTTOM`, `PUBLIC_ADSENSE_SLOT_LIST` 환경변수 매핑, 미설정 시 `PUBLIC_ADSENSE_SLOT_DISPLAY` 폴백) |
| `adSlot` | `string` | — | 환경변수 대신 특정 슬롯 ID를 직접 지정할 때 사용 |
| `lazy` | `boolean` | `false` | 뷰포트 근접(`rootMargin: 600px`) 시점까지 `adsbygoogle.push()` 지연 |
| `class` | `string` | — | 래퍼 `<div>`에 추가할 Tailwind 클래스 |

##### AdSense 운영 현황 (콘솔 설정 메모)

- **자동 광고(Auto Ads)**: **하단 앵커(Anchor)만 활성화** 유지 (인페이지·전면/비네트·사이드레일 비활성화). 모바일에서는 하단 앵커가 화면 하단을 상시 점유하므로, 본문 수동 슬롯은 모바일 높이와 좌우 스크롤 여백을 보수적으로 관리한다.
- **반응형 크기 정책 (모바일 오클릭 방지 · 데스크톱 소재 풀 분리)**: `data-ad-format="auto"`와 `data-full-width-responsive="true"`를 사용하지 않고, AdSense 공식 CSS 미디어쿼리(`.ad-slot-unit`)로 뷰포트·위치별 고정 규격을 지정한다.
  - **모바일·소형 화면 (`<768px`)**: 모든 위치 공통으로 `<360px`: `300×50`, `360～519px`: `320×100`, `520～767px`: `468×60`.
  - **태블릿·데스크톱 (`>=768px`)**: 상단(`top`)은 가로형(`520～799px` & `1024～1087px`: `468×60`, `800～1023px` & `>=1088px`: `728×90`)을 유지하고, 중간(`mid`)·하단(`bottom`)은 `336×280` 직사각형으로 분리해 동일 배너 연속 노출을 줄인다.
- **슬롯 개수 상한**: `rehype-ad-inject.mjs`는 장문 포스트에서도 본문 중간(`45%` 부근)에 최대 1개만 자동 삽입한다(포스트당 수동 슬롯 기본 최대 3개: `top` + `mid` + `bottom`). 섹션 목록·블루레이 아카이브(`list`) 슬롯은 수익 0원 및 목록 탐색 UX 저하로 제거했다.
- **수동 광고 단위 매핑** (실제 숫자 슬롯 ID는 Netlify/로컬 `.env` 환경변수에서만 관리):
  | AdSense 단위명 | 유형 | 환경변수 | 사용 위치 |
  |---|---|---|---|
  | `blog-post-top-display` | 디스플레이 | `PUBLIC_ADSENSE_SLOT_DISPLAY` | 포스트 상단(`placement="top"`, 데스크톱 `728×90` / 모바일 `320×100`) |
  | `blog-post-mid-display` | 디스플레이 | `PUBLIC_ADSENSE_SLOT_MID` | `rehype-ad-inject.mjs` 본문 중간 자동 삽입(최대 1개) 및 포스트 내 수동 `<AdSlot format="display" placement="mid" lazy />` (데스크톱 `336×280` / 모바일 `320×100`) |
  | `blog-post-bottom-display` | 디스플레이 | `PUBLIC_ADSENSE_SLOT_BOTTOM` | 포스트 하단(`placement="bottom"`, 데스크톱 `336×280` / 모바일 `320×100`) |
  | `blog-section-list-display` | 디스플레이 | `PUBLIC_ADSENSE_SLOT_LIST` | **미사용(수익 0원 및 목록 UX 개선을 위해 섹션·블루레이 목록에서 제거, `AdSlot` prop 호환성만 유지)** |
  | `blog-post-inarticle` | 인아티클 | `PUBLIC_ADSENSE_SLOT_INARTICLE` | **미사용(디스플레이 슬롯으로 통일, 레거시 호환용 환경변수만 유지)** |

---

#### `MovieCard.astro`
영화·드라마 정보 카드. 빌드 타임에 OMDb API로 IMDb 평점·개봉년도·장르·줄거리·포스터(및 토마토미터)를 조회하며, 깨진 포스터에 대해 3단계 폴백을 적용한다:
1. **OMDb 포스터 `HEAD` 검증**: OMDb 응답 `Poster` URL이 `404` 등 비정상이면 자동 제외한다.
2. **TMDb API 폴백**: `TMDB_API_KEY`가 설정되어 있고 포스터나 OMDb 메타데이터가 비어 있으면 TMDb `/3/find/{imdbId}`(`movie_results` / `tv_results`)로 포스터·개봉년도·줄거리를 보완한다(단, IMDb 별점은 TMDb 점수로 대체하지 않음).
3. **클라이언트 `onerror` 폴백**: 브라우저 렌더링 시점에 이미지 로드가 실패해도 깨진 아이콘 대신 `🎬` 플레이스홀더로 복귀한다.

선택적 로튼토마토 Props(`rtCritics`·`rtAudience`·`rtUrl` 등)를 지정하면 카드 하단에 평단(토마토미터)·관객(팝콘미터) 대비 스트립과 로튼토마토 직링크가 함께 표시된다(중첩 `<a>` 방지를 위해 상단 IMDb 영역과 하단 RT 영역은 형제 링크로 분리). 명시적 RT Props가 없을 때도 OMDb 응답에 `Rotten Tomatoes` 평단 점수가 포함돼 있으면 메타 행에 컴팩트 인라인 칩이 자동 표시된다.

> **환경변수**: `PUBLIC_OMDB_API_KEY` ([OMDb API](https://www.omdbapi.com/apikey.aspx) 무료 발급) · `TMDB_API_KEY` (선택, 포스터·메타데이터 폴백용).

```mdx
import MovieCard from '@/components/MovieCard.astro';

<MovieCard title="기생충" imdbId="tt6751668" />
<MovieCard title="기생충" imdbId="tt6751668" poster="https://..." />

<!-- 로튼토마토 평단 vs 관객 점수 대비 포함 -->
<MovieCard
  title="허쉬"
  imdbId="tt17055444"
  rtCritics={22}
  rtAudience={93}
  rtUrl="https://www.rottentomatoes.com/m/hershey"
  rtAsOf="2026.12"
/>
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `title` | `string` | — | 영화·드라마 제목 (API 실패 시 폴백으로 사용) |
| `imdbId` | `string` | — | IMDb ID (예: `tt6751668`) |
| `poster` | `string` | — | 포스터 이미지 URL (지정 시 API 포스터·HEAD 검증보다 우선) |
| `rtCritics` | `number` | OMDb 자동(있을 때) | 로튼토마토 평론가 점수 (토마토미터 `0`–`100`) |
| `rtAudience` | `number` | — | 로튼토마토 관객 점수 (팝콘미터 `0`–`100`) |
| `rtUrl` | `string` | — | 로튼토마토 작품 페이지 URL (하단 스트립 링크 활성화) |
| `rtCertified` | `boolean` | `false` | `Certified Fresh` 배지 표시 여부 |
| `rtVerifiedHot` | `boolean` | `false` | `Verified Hot` 배지 표시 여부 |
| `rtAsOf` | `string` | — | 점수 스냅샷 기준 라벨 (예: `"2026.12"`) |
| `class` | `string` | — | 추가 래퍼 CSS 클래스 |

---

#### `BlurayEditionCard.astro`
`src/data/bluray/catalog.json`에서 해당 작품(`slug`)의 해외 4K UHD·블루레이 한글자막 및 지역코드 판본 요약을 빌드 타임에 불러와 보여주는 타이포그래피 임베드 카드. 없는 `slug`를 넘기면 빌드 로그에 경고를 남기고 카드를 생략한다.

```mdx
import BlurayEditionCard from '@/components/BlurayEditionCard.astro';

<BlurayEditionCard slug="interstellar" />
<BlurayEditionCard slug="the-matrix" note="북미·영국·독일 4K 판본 모두 한글자막이 수록된 대표 워너 마스터." />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `slug` | `string` | — | `src/data/bluray/catalog.json`의 작품 slug |
| `note` | `string` | `item.summary` | 기본 요약문 대신 표시할 포스트 맥락 맞춤 코멘트 |

---

#### `PersonCard.astro` / `PersonInline.astro`
인물 프로필 카드. `imdbId` 또는 `profileUrl`이 있으면 링크로 렌더링.
`PersonCard`는 `imdbId`가 주어지고 `image` prop이 생략된 경우 빌드 타임에 TMDb API(`TMDB_API_KEY` 환경변수)로 프로필 사진을 자동 조회하며, 이미지가 없거나 조회 실패 시 이름에서 자동 생성한 이니셜 + 색상 플레이스홀더를 표시한다.

`PersonInline`은 본문 텍스트 중간에 삽입하는 인라인 버전으로, 별도 API 호출 없이 `image` prop 또는 1글자 이니셜 아바타 + 이름을 표시한다.

```mdx
import PersonCard from '@/components/PersonCard.astro';
import PersonInline from '@/components/PersonInline.astro';

<!-- 카드 (flex/grid 안에서 나란히 배치) -->
<PersonCard name="봉준호" role="감독" imdbId="nm0188744" />
<PersonCard name="톰 행크스" role="주연" imdbId="nm0000158" image="https://..." />

<!-- 인라인 (문장 중간 삽입) -->
봉준호 감독과 <PersonInline name="송강호" role="주연" imdbId="nm1817631" />가 함께한 작품.
```

**PersonCard Props**

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `name` | `string` | — | 이름 |
| `role` | `string` | — | 역할 (예: `"감독"`, `"주연"`) |
| `image` | `string` | — | 프로필 이미지 URL |
| `imdbId` | `string` | — | IMDb 인물 ID (예: `nm0000158`) |
| `profileUrl` | `string` | — | 외부 링크 (imdbId보다 우선) |

**PersonInline Props** — PersonCard와 동일, `role`이 선택(optional)으로만 다름.

---

#### `BookCard.astro`

도서 정보 카드 (**3단 하이브리드 구조**: ① 카카오 책 검색 REST API → ② Google Books 무인증 API 폴백 → ③ 수동 Props 오버라이드).

> **환경변수 (선택 권장)**: `KAKAO_REST_API_KEY` ([Kakao Developers](https://developers.kakao.com)에서 심사 없이 즉시 발급, 일 30,000건 무료).
> - 키가 설정되어 있으면 국내 신간·번역서·전문서의 고화질 표지·저자·역자·출판사·판매가를 빌드 타임에 자동 완성하며, 기존 포스트들의 `isbn13` 기반 카드도 코드 수정 없이 동작한다.
> - 키가 없거나 해외 원서 ISBN인 경우 자동으로 **Google Books API**로 폴백하며, 모든 API 조회가 실패하거나 `isbn13`을 비워둔 경우에도 `title`·`author`·`cover` 등 수동 Props와 `📖` 아이콘으로 안전하게 렌더링된다.
> - *(이력: 기존 알라딘 OpenAPI가 2026.10.30 전면 종료됨에 따라 카카오 + Google Books + 수동 폴백 하이브리드 구조로 리뉴얼됨)*

레이아웃은 **2행 구성**이다(`@container` 반응형 대응). 1행은 표지(왼쪽) · 제목/저자/출판사/가격(가운데) · 서점/구매 버튼(오른쪽 세로 스택, 좁은 폭에서는 하단 가로열), 2행은 `comment`가 카드 전체 폭을 가로지른다. 서점·제휴 링크(`coupangHref`·`amazonHref`·`aladinHref`·`kyoboHref`·`yes24Href`)를 하나도 넘기지 않아도 유효한 `isbn13`이 있으면 한국어 포스트(`lang="ko"`)는 국내 도서 알라딘 / 해외 도서 교보문고 링크를, 영문 포스트(`lang="en"`)는 Google Books / Amazon 검색 링크를 기본 폴백으로 제공한다. 쿠팡 파트너스(`coupangHref`)나 Amazon(`amazonHref`) 등 제휴 링크를 넣는 포스트는 frontmatter에 `affiliate: true`를 설정해 상단 `AffiliateNotice`로 공시할 것.

```mdx
import BookCard from '@/components/BookCard.astro';

<BookCard title="나미야 잡화점의 기적" isbn13="9788901194492" />
<BookCard
  title="돈의 심리학"
  isbn13="9791157844685"
  comment="투자 수익률은 지능지수보다 시간과 복리를 대하는 태도에서 갈린다는 점을 담백하게 짚어준다."
  coupangHref="https://link.coupang.com/..."
/>
<BookCard
  title="The Three-Body Problem"
  isbn13="9780765382030"
  lang="en"
  amazonHref="https://amzn.to/..."
  comment="Cixin Liu's Hugo Award-winning sci-fi novel that inspired the Netflix series."
/>
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `title` | `string` | — | 도서 제목 (필수) |
| `isbn13` | `string` | `''` | ISBN13 또는 ISBN10 (하이픈 유무 무관). 비워두면 API 조회를 건너뛰고 수동 Props만 표시 |
| `author` | `string` | API 자동 | 저자 수동 오버라이드 |
| `publisher` | `string` | API 자동 | 출판사 수동 오버라이드 |
| `cover` | `string` | API 자동 | 표지 이미지 URL 수동 오버라이드 |
| `price` | `number \| string` | API 자동 | 판매가/정가 수동 지정 |
| `comment` | `string` | — | 카드 하단 전체 폭으로 표시할 짧은 추천 코멘트 (2～3문장 이내 권장) |
| `coupangHref` | `string` | — | 쿠팡 파트너스 링크 (사용 시 frontmatter `affiliate: true` 권장) |
| `amazonHref` | `string` | — | Amazon 제휴/상품 링크 (사용 시 frontmatter `affiliate: true` 권장) |
| `aladinHref` | `string` | ISBN 상세링크(`ko`) | 알라딘 상품 링크 |
| `kyoboHref` | `string` | — | 교보문고 상품 링크 |
| `yes24Href` | `string` | — | YES24 상품 링크 |
| `lang` | `'ko' \| 'en'` | `'ko'` | 표시 언어 (`'en'` 지정 시 버튼·alt·폴백 문구 영문 전환) |

---

#### `StockCard.astro` / `StockInline.astro`

주식·ETF·지수 종목 정보 카드 (`money` 섹션 등). 별도 API 키 없이 **Yahoo Finance Chart API v8**로 빌드 타임에 종목명·거래소·종가·일간 등락률·52주 고저 위치 바·최근 1개월 순수 SVG 스파크라인을 자동 생성한다(동일 티커 인메모리 캐시 및 오프라인 시 `/vault` 로컬 주가 데이터 폴백 지원).

- 정적 빌드(SSG) 특성상 독자가 작성 시점과 현재가를 혼동하지 않도록 우측 하단에 **`YYYY.MM.DD 종가`** 기준일을 함께 표시한다.
- 국내 6자리 종목코드(`005930` 등)를 넘기면 자동으로 `.KS`/`.KQ` 시세를 조회하고, 외부 클릭 링크는 한국 독자에게 익숙한 **네이버 증권**으로 연결한다(해외 종목은 Yahoo Finance 연결).
- `StockInline`은 본문 문장 중간에 삽입하는 인라인 티커 칩(`$SCHD`, `삼성전자 005930`)으로 API 호출 없이 즉시 렌더링된다.

```mdx
import StockCard from '@/components/StockCard.astro';
import StockInline from '@/components/StockInline.astro';

<StockCard
  ticker="NVDA"
  sector="반도체 · AI"
  website="nvidia.com"
  comment="데이터센터 GPU 생태계 독점력을 바탕으로 실적 성장을 이어가는 핵심 AI 인프라 종목."
/>
<StockCard ticker="005930" name="삼성전자" market="KOSPI" sector="반도체" />

<!-- 인라인 -->
배당 성장 포트폴리오의 코어로 <StockInline ticker="SCHD" name="슈드" />와 <StockInline ticker="005930" name="삼성전자" />를 담았다.
```

| Prop (`StockCard`) | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `ticker` | `string` | — | 종목 티커 (예: `"NVDA"`, `"SCHD"`, `"005930"`, `"^GSPC"`) |
| `name` | `string` | API 종목명 | 표시할 종목명 오버라이드 및 폴백 |
| `market` | `string` | API 거래소명 | `"KOSPI"`, `"KOSDAQ"`, `"NASDAQ"`, `"ETF"` 등 시장 배지 및 조회 힌트 |
| `sector` | `string` | — | 섹터·테마 라벨 (예: `"반도체"`, `"배당성장"`) |
| `website` | `string` | — | 기업 공식 도메인 지정 시 파비콘 표시 (예: `"nvidia.com"`) |
| `href` | `string` | 네이버/Yahoo | 외부 시세 페이지 URL 직접 지정 |
| `comment` | `string` | — | 카드 하단 전체 폭 투자 메모 |
| `price` / `changePercent` / `asOf` | `number \| string` | API 자동 | 수동 가격·등락률·기준일 지정 시 API 호출 생략 |

---

#### `BaseballPlayerCard.astro` / `PlayerInline.astro`

프로야구(MLB · KBO · NPB) 선수 프로필 및 시즌 성적 카드.
- **MLB 선수**: 무료·무인증 공식 MLB Stats API(`mlbId`)를 통해 소속 구단·등번호·포지션·투타(`우투좌타` 등 한글 자동 변환)·시즌 핵심 성적과 공식 헤드샷을 빌드 타임에 자동 조회한다.
- **KBO 선수**: 공개 Open API 부재 및 선수 사진 초상권/구단 엠블럼 저작권 이슈를 피하기 위해, 구단 코드(`team="KIA" | "삼성" | "LG" | "두산" | "KT" | "SSG" | "롯데" | "한화" | "NC" | "키움"`) 지정 시 **구단 고유 컬러 좌측 포인트 보더(다크모드 명도 자동 보정) + 등번호 유니폼 타일(`#5`, `#18`)**을 렌더링하며, `kboId` 지정 시 KBO 공식 기록실로 연결한다.
- `PlayerInline`은 문장 중간에 삽입하는 등번호 배지 + 선수명 인라인 컴포넌트다.

```mdx
import BaseballPlayerCard from '@/components/BaseballPlayerCard.astro';
import PlayerInline from '@/components/PlayerInline.astro';

<!-- MLB 자동 조회 -->
<BaseballPlayerCard name="이정후" mlbId="808982" />

<!-- KBO 구단 프리셋 + 시즌 성적 -->
<BaseballPlayerCard
  name="김도영"
  team="KIA"
  number={5}
  position="3B"
  batsThrows="우투우타"
  season="2024 KBO"
  kboId="52605"
  stats={{ avg: '.347', hr: 38, rbi: 109, sb: 40, ops: '1.067' }}
  comment="KBO 역대 최연소 30홈런–30도루를 달성한 내야 핵심."
/>

<!-- 인라인 -->
타석에는 <PlayerInline name="김도영" team="KIA" number={5} position="3B" kboId="52605" />이 들어섰다.
```

| Prop (`BaseballPlayerCard`) | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `name` | `string` | — | 선수 이름 |
| `team` | `string` | MLB 자동 | 구단 코드 또는 한글명 (`"KIA"`, `"삼성"`, `"LG"`, `"SF"`, `"LAD"` 등) |
| `number` | `number \| string` | MLB 자동 | 등번호 (예: `5`, `"51"`) |
| `position` | `string` | MLB 자동 | 포지션 약칭 (`"3B"`, `"CF"`, `"SP"`, `"RP"`, `"C"`, `"DH"` 등) |
| `batsThrows` | `string` | MLB 자동 | 투타 표기 (예: `"우투우타"`, `"우투좌타"`) |
| `role` | `'hitter' \| 'pitcher' \| 'twp'` | 포지션 추론 | 투타겸업 선수 스탯 선택 및 KBO 기록실 타자/투수 링크 분기 |
| `season` | `string \| number` | 최신 시즌 | 성적 기준 연도/라벨 (예: `2025`, `"2024 KBO"`) |
| `stats` | `PlayerStatsObject \| { label, value }[]` | MLB 자동 | 타자(`avg`, `hr`, `rbi`, `sb`, `ops`, `war` 등) 또는 투수(`era`, `wins`, `losses`, `record`, `saves`, `ip`, `so`, `whip`) 주요 지표 |
| `mlbId` / `kboId` / `profileUrl` | `string \| number` | — | MLB 공식 ID / KBO 기록실 ID / 커스텀 프로필 링크 |
| `showHeadshot` | `boolean` | `true` | `false` 지정 시 MLB 선수도 등번호 유니폼 타일로 표시 |
| `comment` | `string` | — | 카드 하단 전체 폭 스카우팅 메모 |

---

#### `GitHubRepoCard.astro`

GitHub 오픈소스 저장소 소개 카드 (`dev` · `tools` 섹션). 빌드 타임에 GitHub REST API로 설명·주 사용 언어(공식 컬러 도트)·Star/Fork 수·SPDX 라이선스를 조회해 렌더링하며, API 한도 초과나 오프라인 시에도 `owner / repo` 링크 카드로 안전하게 폴백한다(`GITHUB_TOKEN` 환경변수 설정 시 시간당 5,000회 조회 가능).

```mdx
import GitHubRepoCard from '@/components/GitHubRepoCard.astro';

<GitHubRepoCard repo="withastro/astro" />
<GitHubRepoCard repo="catppuccin/tmux" comment="tmux 상태바 색감을 깔끔하게 잡아주는 대표 테마 플러그인." />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `repo` | `string` | — | `"owner/repo"` 또는 GitHub 저장소 전체 URL |
| `description` | `string` | API 자동 | 저장소 설명 오버라이드 |
| `language` | `string` | API 자동 | 주 언어 오버라이드 |
| `comment` | `string` | — | 카드 하단 코멘트 |

---

#### `AppCard.astro`

macOS · iOS · Android · CLI 애플리케이션 및 유틸리티 소개 카드 (`tools` · `money` 등 전 섹션).
- `appStoreId`를 지정하면 별도 키 없이 Apple 공식 iTunes Lookup API로 **고해상도 앱 아이콘·평점·카테고리·가격·스토어 링크**를 빌드 타임에 자동 완성한다.
- `playStoreId`를 함께(또는 단독) 지정하면 카드 우측/하단에 **App Store** · **Google Play** 바로가기 버튼 그룹이 나란히 렌더링되어 iOS와 Android 다운로드를 한 카드에서 모두 지원한다.
- `brew` prop을 넘기면 카드 하단에 **`$ brew install ...` 원클릭 복사 바**와 `/tools/install-homebrew-2026/` 안내 링크(영문 페이지에서는 `/en/tools/install-homebrew-2026/`)가 함께 렌더링된다. 단, 자기 순환 링크를 막기 위해 `install-homebrew-2026` 페이지 자체에서는 안내 링크가 자동 숨김 처리된다.
- `lang` prop(또는 `Astro.url.pathname`의 `/en/` 프리픽스 자동 감지)으로 `Website` / `Homebrew Guide` / `Copy` 등 영문 UI 라벨 전환을 지원한다.

```mdx
import AppCard from '@/components/AppCard.astro';

<AppCard
  name="Ghostty"
  platform={["macOS", "Linux"]}
  category="터미널 에뮬레이터"
  price="무료 · 오픈소스"
  href="https://ghostty.org"
  brew="--cask ghostty"
  description="네이티브 UI와 GPU 가속 렌더링을 결합한 고속 터미널 에뮬레이터."
/>
<AppCard name="Magnet" appStoreId="441258766" platform="macOS" />
<AppCard name="하나원큐" appStoreId="6743190232" playStoreId="com.hanabank.oqf" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `name` | `string` | — | 앱·도구 이름 |
| `description` | `string` | 스토어 첫 줄 | 한줄 요약 설명 |
| `category` | `string` | 스토어 장르 | 분류 라벨 |
| `platform` | `string \| string[]` | — | 지원 플랫폼 배지 (`"macOS"`, `["macOS", "iOS"]` 등) |
| `price` | `string` | 스토어 가격 | 가격 정책 표기 (`"무료"`, `"무료 · 오픈소스"` 등) |
| `brew` | `string` | — | Homebrew 패키지명 또는 전체 설치 명령어 (원클릭 복사 바 생성) |
| `appStoreId` | `string \| number` | — | Apple App Store ID (`"441258766"` 등) |
| `playStoreId` | `string` | — | Google Play 패키지 ID(`"com.hanabank.oqf"`) 또는 전체 Google Play URL |
| `href` / `icon` | `string` | 자동 추론 | 공식 사이트 URL(파비콘 자동 활용) / 커스텀 아이콘 URL |
| `lang` | `'ko' \| 'en'` | URL 경로 자동 판별 | UI 버튼·배지·Homebrew 안내 링크 언어 강제 지정 |
| `comment` | `string` | — | 카드 하단 추천 코멘트 |

---

#### `PlaceCard.astro`

상영관·여행지·전시·맛집 등 오프라인 장소 안내 카드 (`culture` · `life` 섹션). 별도 유료 지도 API 키 없이 **네이버 지도 · 카카오맵 · Google 지도** 검색/공유 딥링크 버튼을 깔끔하게 묶어 제공한다(`abroad={true}` 설정 시 해외 여행지용으로 Google 지도 버튼만 노출).

```mdx
import PlaceCard from '@/components/PlaceCard.astro';

<PlaceCard
  name="CGV 용산아이파크몰 IMAX"
  category="특별관 · 영화관"
  address="서울 용산구 한강대로23길 55 아이파크몰 6층"
  info="용산역 1번 출구 직결 · 티켓 인증 시 주차 3시간 할인"
/>
<PlaceCard name="도쿄 타워" category="전망대" query="Tokyo Tower" abroad={true} />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `name` | `string` | — | 장소명 |
| `category` | `string` | — | 장소 분류 배지 |
| `address` | `string` | — | 주소 표기 |
| `info` | `string` | — | 교통·주차·영업시간 등 실용 팁 한줄 |
| `query` | `string` | `name` | 지도 검색 키워드 오버라이드 |
| `naverUrl` / `kakaoUrl` / `googleUrl` | `string` | 검색 링크 | 각 지도 서비스의 특정 장소 공유 URL 직접 지정 |
| `abroad` | `boolean` | `false` | `true` 시 네이버·카카오 버튼을 생략하고 Google 지도만 표시 |
| `image` / `comment` | `string` | — | 장소 썸네일 이미지 URL / 하단 방문 코멘트 |

---

#### `TripMap.astro`

여러 방문지의 위치 관계, 추천 숙소 권역(`zones`), 이동 동선·소요 시간(`routes`)을 한 화면에서 시각적으로 비교해 주는 인터랙티브 지도 컴포넌트 (`culture` · `life` 섹션).
- **API 키·비용 0원 & 미니멀 벡터 타일**: MapLibre GL JS + OpenFreeMap(`positron` 라이트 / `dark` 다크 벡터 스타일)을 사용해 키 발급 없이 전 세계 지도를 고해상도 벡터로 렌더링한다. 고속도로 번호판 노이즈를 제거하고 지명을 **한국어(`name:ko`) 우선**으로 자동 변환하며, 밀집 구간의 핀 이름표는 화면 픽셀 충돌 감지(Collision Detection)로 자동 숨김 처리(마우스 오버·확대 시 노출)해 깔끔함을 유지한다.
- **모바일·본문 스크롤 간섭 방지**: 기본값(`interactiveByDefault={false}`)에서는 한 손가락 터치 스크롤과 마우스 휠이 페이지 본문 스크롤로 통과하며, 우측 상단 **`지도 조작 켜기`** 버튼을 누를 때만 드래그·확대가 활성화된다(잠금 상태에서도 마커 팝업 열기, 그룹 탭 전환, 하단 퀵 포커스 칩 이동은 바로 동작).
- **선택적 그룹(`group`) 탭 & 다중 삽입 모두 지원**: 항목에 `group`(예: `"1안: 도쿄역 숙소"`, `"Day 1"`)을 지정하면 상단에 필터 탭이 자동 생성되고, 지정하지 않으면 탭 없는 단일 지도로 깔끔하게 렌더링된다. 뷰포트 진입 시점(`IntersectionObserver`)에 초기화되므로 한 포스트에 여러 개 삽입해도 초기 로딩 부담이 없다.
- **국내/해외 딥링크 자동 분기**: 좌표가 대한민국 영역 안이면 팝업에 네이버·카카오·Google 지도 버튼을, 해외면 Google 지도 버튼만 자동 노출한다(`abroad` prop으로 수동 지정 가능).

```mdx
import TripMap from '@/components/TripMap.astro';

<TripMap
  title="도쿄 해리포터 스튜디오 + 디즈니랜드 동선별 추천 숙소 권역"
  caption="북서쪽(네리마)과 남동쪽(마이하마) 양극단 일정을 모두 소화하기 좋은 도심 환승 거점 비교"
  spots={[
    {
      id: 'hp',
      name: '해리포터 스튜디오 도쿄',
      lat: 35.7451,
      lng: 139.6458,
      badge: '북서쪽 · 오전 추천',
      info: '세이부 이케부쿠로선·오에도선 도시마엔역 도보 2분',
    },
    {
      id: 'disney',
      name: '도쿄 디즈니랜드',
      lat: 35.6329,
      lng: 139.8804,
      badge: '남동쪽 · 종일 일정',
      info: 'JR 게이요선 마이하마역 도보 5분',
    },
  ]}
  zones={[
    {
      id: 'tokyo-yurakucho',
      name: '도쿄역·유라쿠초·긴자 권역',
      lat: 35.677,
      lng: 139.766,
      radiusMeters: 1500,
      color: '#10b981',
      badge: '추천 1순위',
      reason: '디즈니랜드(게이요선 직통 15분)와 해리포터(유라쿠초선 약 40분) 양쪽 이동 밸런스가 가장 안정적',
      group: '1안: 도쿄역·긴자',
    },
    {
      id: 'ikebukuro',
      name: '이케부쿠로역 권역',
      lat: 35.7295,
      lng: 139.7109,
      radiusMeters: 1200,
      color: '#3b82f6',
      badge: '가성비 2순위',
      reason: '해리포터 스튜디오 17분 컷 + 유라쿠초선 신키바 환승으로 디즈니랜드도 50분 내 이동 가능',
      group: '2안: 이케부쿠로',
    },
  ]}
  routes={[
    { from: 'tokyo-yurakucho', to: 'disney', label: 'JR 게이요선 직통 15분', group: '1안: 도쿄역·긴자' },
    { from: 'tokyo-yurakucho', to: 'hp', label: '유라쿠초선 약 40분', group: '1안: 도쿄역·긴자' },
    { from: 'ikebukuro', to: 'hp', label: '세이부선 17분', group: '2안: 이케부쿠로' },
    { from: 'ikebukuro', to: 'disney', label: '유라쿠초선→신키바 환승 50분', group: '2안: 이케부쿠로' },
  ]}
/>
```

| Prop (`TripMap`) | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `spots` | `TripSpot[]` | `[]` | 방문지(`type: 'spot'`), 숙소(`'stay'`), 환승 거점(`'hub'`) 마커 배열 |
| `zones` | `TripZone[]` | `[]` | 추천 숙소 권역·핵심 구역 원형(`radiusMeters`) 또는 다각형(`polygon`) 배열 |
| `routes` | `TripRoute[]` | `[]` | `spots`/`zones`의 `id` 또는 `[lat, lng]` 간 이동 동선 및 소요 시간 라벨 배열 |
| `title` / `caption` | `string` | — | 상단 카드 헤더 제목 / 하단 `<figcaption>` 캡션 |
| `height` | `number` | `420` | 지도 캔버스 높이(px) |
| `abroad` | `boolean` | 좌표 자동 판별 | `true`면 Google 지도만 표시, `false`면 네이버·카카오·Google 모두 표시 |
| `defaultGroup` | `string` | 전체 보기 | `group` 사용 시 초기 활성화할 탭 이름 |
| `showLabels` / `showRouteLabels` | `boolean` | `true` | 마커 이름표 상시 노출 여부 / 동선 중앙 소요 시간 배지 상시 노출 여부 |
| `interactiveByDefault` | `boolean` | `false` | `false`면 스크롤 우선 잠금 상태로 시작하여 모바일 터치 스크롤 간섭을 막는다 |
| `center` / `zoom` | `[number, number]` / `number` | 자동 `fitBounds` | 초기 중심 좌표와 줌 레벨 수동 고정 시 사용 |

> **그룹 탭 공통 항목 규칙**: `group` 탭이 있는 지도에서 `group`을 생략한 항목(예: 공통 방문지나 고정 숙소)은 모든 탭에 기준점으로 함께 표시된다. 특정 탭에서만 숨기려면 해당 항목에도 `group`을 명시하거나 `shared: false`를 지정한다.

---

#### `LinkPreviewCard.astro` / `LinkInline.astro`

참고 아티클·공식 문서·외부 웹페이지를 노션 북마크 블록 형태로 보여주는 `LinkPreviewCard`와, 본문 문장 속에 도메인 파비콘과 함께 세련되게 출처를 녹이는 인라인 짝꿍 `LinkInline` (전 섹션 공통).

- **`LinkPreviewCard`**: 빌드 타임에 대상 페이지 `<head>`의 Open Graph(`og:title`, `og:description`, `og:image`, `og:site_name`) 메타태그를 파싱하며, 봇 차단 사이트나 오프라인 시에도 도메인 파비콘 + 제목/호스트명 카드로 깔끔하게 폴백한다. 단독으로 주목시킬 핵심 레퍼런스 1～2개에 사용한다.
- **`LinkInline`**: 별도 OG 네트워크 요청 없이 정적 `<a href="...">` 시맨틱 링크와 도메인 파비콘 미니 칩(`bg-white` 다크모드 가시성 보정, `alt=""`로 크롤러 앵커 텍스트 노이즈 차단)을 렌더링한다.
  - 기본값(`variant="inline"`): `PersonInline`과 통일된 **원형 파비콘 + 밑줄 텍스트 + 미세 `↗` 화살표 + 선택적 `(source)`** 형태. 바로 뒤에 한글 조사(`에 따르면`, `에서는`)가 자연스럽게 붙는다.
  - 배지형(`variant="badge"`): Perplexity 출처 인용구나 `StockInline`처럼 **은은한 보더·배경 알약 칩** 형태. 문장이나 통계 수치 끝에 근거 출처를 깔끔하게 달 때 사용한다.
  - **사용 범위 원칙**: 본문 내 **Tier 1～2 외부 핵심 출처**(공식 기술 문서, 공공 통계·법령, 논문 등)에만 포인트로 사용하며, 블로그 내부 포스트 링크(`[제목](/dev/slug)`)나 글 하단 `## 참고 자료` 목록에는 일반 마크다운 링크를 사용한다.

```mdx
import LinkPreviewCard from '@/components/LinkPreviewCard.astro';
import LinkInline from '@/components/LinkInline.astro';

<!-- 블록형 북마크 카드 -->
<LinkPreviewCard url="https://docs.astro.build/en/getting-started/" />
<LinkPreviewCard url="https://example.com/post" title="수동 지정 제목" comment="핵심 레퍼런스 아티클." />

<!-- 인라인 멘션형 (기본: PersonInline 스타일, 뒤에 조사 바로 연결 가능) -->
<LinkInline href="https://docs.astro.build/en/guides/content-collections/" label="Astro 5 공식 가이드" />에 따르면 Content Layer API가 기본이 되었다.
<LinkInline href="https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static" label="AbortSignal.timeout()" source="MDN" />을 쓰면 별도 컨트롤러 없이 타임아웃을 걸 수 있다.

<!-- 인라인 배지형 (Perplexity 출처 칩 스타일, 문장·수치 끝 근거 표기) -->
2026년 개편안 기준 기본 공제 한도가 상향 조정되었다 <LinkInline href="https://www.moef.go.kr" label="기획재정부" source="2026 세법개정안" variant="badge" />.
```

| Prop (`LinkPreviewCard`) | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `url` | `string` | — | 대상 URL |
| `title` / `description` / `siteName` | `string` | OG 자동 | 제목·요약·사이트명 수동 오버라이드 및 차단 대비 폴백 |
| `image` | `string \| false` | OG 자동 | 썸네일 URL 직접 지정 (`false` 전달 시 썸네일 숨김) |
| `comment` | `string` | — | 카드 하단 코멘트 |

| Prop (`LinkInline`) | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `href` | `string` | — | 연결할 외부 문서·출처 URL (필수) |
| `label` | `string` | 슬롯 텍스트 / 도메인 | 링크 앵커 텍스트 (`<LinkInline href="...">텍스트</LinkInline>` 슬롯 방식도 지원) |
| `source` | `string \| boolean` | — | 보조 출처·연도 라벨 (예: `"MDN"`, `"2026 개편안"`). `true` 전달 시 도메인명 자동 표시 |
| `variant` | `'inline' \| 'badge'` | `'inline'` | `'inline'`(밑줄 멘션형) 또는 `'badge'`(알약 출처 배지형) |
| `icon` | `string \| false` | Google 파비콘 자동 | 커스텀 아이콘 URL 직접 지정 또는 `false`로 아이콘 숨김 |

---

#### `CloudinaryImage.astro`

Cloudinary 기반 반응형 이미지. srcset(400/800/1200/1600w) + LQIP 블러 플레이스홀더 자동 생성 + 동적 브랜드 워터마크(`nakgwan` 낙관 / `wax` 왁스 씰) + 선택적 하단 캡션(`caption`) 및 출처 표기(`credit`/`creditUrl`) 지원.

> **환경변수**: `PUBLIC_CLOUDINARY_CLOUD_NAME` (미설정 시 프로젝트 기본 클라우드 `doal3ofyr` 폴백).
> **워터마크 자동 규칙**: `credit`이 없는 자체 촬영·제작·AI 생성 이미지에는 기본적으로 `일취월장` 낙관(`brand/watermark-nakgwan`)이 우측 하단에 은은하게 합성되며, `credit`이 지정된 외부 사료·퍼블릭 도메인 이미지는 워터마크가 자동 생략됩니다. 영화·여행·문화 등 왁스 씰 감성이 어울리는 이미지에는 `watermark="wax"`(`brand/watermark-wax`, GE 모노그램풍 `eo` 왁스 씰)를 지정할 수 있습니다.

```mdx
import CloudinaryImage from '@/components/CloudinaryImage.astro';

<CloudinaryImage
  publicId="v123/photo.jpg"
  alt="사진 설명"
  width={1200}
  height={800}
  caption="본문 이해를 돕는 이미지 핵심 읽는 포인트 설명"
/>
<CloudinaryImage
  publicId="posts/culture/2026/hogwarts-trip/fig-01-great-hall"
  alt="호그와트 연회장 세트장 전경"
  width={1200}
  height={800}
  watermark="wax"
  caption="GE 모노그램풍 eo 실링 왁스 워터마크를 적용한 예시"
/>
<CloudinaryImage
  publicId="posts/life/2026/advent/fig-01-wichern-wreath"
  alt="1839년 독일 함부르크 라우에 하우스의 수레바퀴 대림환"
  width={1200}
  height={800}
  caption="비헤른 목사가 마차 바퀴로 만든 초기 대림환 구조 (credit 지정 시 워터마크 자동 생략)"
  credit="Wikimedia Commons, Public Domain"
  creditUrl="https://commons.wikimedia.org/wiki/..."
/>
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `publicId` | `string` | — | Cloudinary public ID |
| `alt` | `string` | — | 접근성 및 SEO용 구체적 alt 텍스트 |
| `sizes` | `string` | `(max-width: 1200px) 100vw, 1200px` | 반응형 sizes 힌트 |
| `width` | `number` | — | 원본 너비 (지정 시 aspect-ratio로 CLS 방지) |
| `height` | `number` | — | 원본 높이 (width와 함께 지정) |
| `caption` | `string` | — | 이미지 하단 `<figcaption>` 설명 문구 (독자가 주목할 포인트 안내) |
| `credit` | `string` | — | 외부 사료·퍼블릭 도메인·공식 자료 인용 시 출처/라이선스 표기 |
| `creditUrl` | `string` | — | `credit`에 연결할 원본 출처 URL (`target="_blank"` 자동 적용) |
| `watermark` | `boolean \| 'nakgwan' \| 'wax'` | `credit ? false : 'nakgwan'` | 워터마크 스타일 (`'nakgwan'` 모던 한글 낙관, `'wax'` GE풍 `eo` 왁스 씰, `false` 비활성화) |
| `watermarkPosition` | `'south_east' \| 'south_west' \| 'north_east' \| 'north_west'` | `'south_east'` | 워터마크 배치 모서리 (UI 가림 방지가 필요할 때 변경) |

> `width` / `height`를 모두 지정하면 이미지 로드 전에도 공간이 확보되어 레이아웃 시프트(CLS)가 방지됩니다. 본문 내 단독 삽입 시 독자의 이해를 돕는 `caption` 지정을 권장합니다.

---

#### `ImageRow.astro`

이미지 2~4개를 한 줄(그리드)로 나란히 배치. 모바일에서는 자동으로 1열(4열 지정 시 2열)로 접힘.

```mdx
import ImageRow from '@/components/ImageRow.astro';
import CloudinaryImage from '@/components/CloudinaryImage.astro';

<ImageRow>
  ![왼쪽 사진](https://example.com/a.jpg)
  ![오른쪽 사진](https://example.com/b.jpg)
</ImageRow>

<ImageRow cols={3} caption="제주도 여행 3일차">
  <CloudinaryImage publicId="v123/a.jpg" alt="아침" />
  <CloudinaryImage publicId="v123/b.jpg" alt="점심" />
  <CloudinaryImage publicId="v123/c.jpg" alt="저녁" />
</ImageRow>
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `cols` | `2 \| 3 \| 4` | `2` | 데스크톱 기준 열 수 |
| `caption` | `string` | — | 그리드 아래 중앙 정렬 캡션 |

> 마크다운 이미지(`![]()`), `<img>`, `CloudinaryImage` 모두 자식으로 사용 가능.
> 내부 이미지는 `w-full` + `rounded-lg`가 자동 적용되므로 `MovieCard` 같은 카드 컴포넌트는 넣지 말 것 (카드 배치는 `<div class="grid gap-4 md:grid-cols-2">` 직접 사용).

---

#### `Logo.astro`

원형 틀 안에 e 스피너 형태의 SVG 로고. 헤더 및 브랜딩 용도.

```astro
import Logo from '@/components/Logo.astro';

<Logo />                          <!-- 정적, 24px -->
<Logo animated={true} />          <!-- 볼(bowl) 호가 8s 주기로 회전, hover 시 1.2s로 가속 -->
<Logo size={32} animated={true} /> <!-- 크기 조절 -->
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `size` | `number` | `24` | 렌더링 크기 (px) |
| `animated` | `boolean` | `false` | e 볼 호 회전 애니메이션 |
| `class` | `string` | — | 추가 CSS 클래스 |

> `prefers-reduced-motion` 감지 시 애니메이션 자동 비활성화.
> `public/favicon.svg`는 동일 디자인의 정적 버전 (다크모드 미디어쿼리 포함).
> 헤더에서는 `size={48}` + `translateY(14px)`로 헤더 아래 10px 돌출되어 사용됨.

---

#### `BuffettIndicatorCalculator.astro`
미국 전체 상장주식 시가총액(FT Wilshire 5000 기준)과 미국 명목 GDP(BEA/FRED)로 **버핏 지수(Buffett Indicator)**를 실시간 계산하고, 5구간 스펙트럼·역사적 변곡점 프리셋(2000·2009·2021·2022·2026)·고전(100%)/현대 추세선(~150%) 괴리를 판독하는 인터랙티브 계산기. 한·영(`lang`) 동시 지원.

```mdx
import BuffettIndicatorCalculator from '@/components/BuffettIndicatorCalculator.astro';

<BuffettIndicatorCalculator lang="ko" defaultMarketCap={74.0} defaultGdp={33.06} />
<BuffettIndicatorCalculator lang="en" defaultMarketCap={74.0} defaultGdp={33.06} />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `lang` | `'ko' \| 'en'` | `'ko'` | UI 라벨·프리셋·해석 문구 언어 |
| `defaultMarketCap` | `number` | `74.0` | 초기 미국 전체 시가총액 (조 달러) |
| `defaultGdp` | `number` | `33.06` | 초기 미국 명목 GDP (조 달러, SAAR) |

---

#### `HouseVsStockCalculator.astro`
아파트 매수(A)와 동급 월세·다운사이징 월세·전세+S&P500 투자(B)의 10·15·20·30년 세후 순자산, 손익분기 집값 상승률, 역전 시점을 실시간 비교하는 시뮬레이터. 2026 현행 1주택 양도세(12억 비과세·장특공제 최대 80%)·해외주식 양도세 22%·ISA/연금 혼합(9.9%)·직장/지역가입자 건보료·2025년 6·27 주담대 6억 한도 경고 및 2-탭 SVG 추이 그래프(순자산/월 주거비) 지원.

```mdx
import HouseVsStockCalculator from '@/components/HouseVsStockCalculator.astro';

<HouseVsStockCalculator />
<HouseVsStockCalculator defaultPreset="seoul-15-same" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultPreset` | `'seoul-15-same' \| 'seoul-15-downsize' \| 'seoul-15-jeonse' \| 'metro-10' \| 'starter-5'` | `'seoul-15-same'` | 초기 로드할 주거·자산 프리셋 |

---

#### `SponsorshipFeeCalculator.astro`

개발자 후원 플랫폼(GitHub Sponsors · Ko-fi · Buy Me a Coffee · Patreon)과 무사업자 해외결제 MoR 3사(Paddle · Polar · Lemon Squeezy)에 대해 건당 후원/결제 금액, 월 결제 건수, 환율을 입력하면 플랫폼 수수료·결제 수수료·출금 및 환전 스프레드를 모두 차감한 **한국 원화 통장 실수령액**을 비교해 주는 인터랙티브 계산기. 순수 일회성 후원·월 정기 멤버십·유료 디지털 상품/SaaS(MoR) 3개 모드와 4대 원클릭 프리셋, Ko-fi Contributor 5% 토글 및 PayPal 15만 원 미만 인출 수수료 옵션을 지원.

```mdx
import SponsorshipFeeCalculator from '@/components/SponsorshipFeeCalculator.astro';

<SponsorshipFeeCalculator />
<SponsorshipFeeCalculator defaultMode="membership" defaultAmount={10} defaultCount={10} />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultMode` | `'donation' \| 'membership' \| 'mor'` | `'donation'` | 초기 수익 유형 탭 (`순수 일회성 후원` / `월 정기 멤버십` / `유료 디지털 상품·SaaS`) |
| `defaultAmount` | `number` | `5` | 초기 건당 금액 (USD) |
| `defaultCount` | `number` | `20` | 초기 월 결제 건수 |
| `defaultFxRate` | `number` | `1400` | 초기 적용 환율 (원/USD) |

---

#### `JapanFamilyTripFinder.astro`

일본 5대 권역(`규슈` · `간사이·주부` · `간토` · `홋카이도` · `오키나와`)을 대상으로 출발 월(`1`～`12`), 가족 구성원(`영유아` · `유치원·초등생` · `부모님 효도` · `3대 대가족`), 선호 스타일(`온천·휴양` · `테마파크·도심` · `자연·설경·시즌`) 3축 조건과 5종 빠른 프리셋으로 1순위·대안 권역을 추천하는 인터랙티브 위젯 (`japan-family-travel-guide.mdx`). JMA 1991～2020 월별 평년기온, 월×권역 성수기·재해·제도 경고 배너(2026.11 면세 공항 리펀드 · 2026～2027 숙박세 · 2027 설연휴/눈축제 충돌), 본문 권역 앵커(`#region-*`) 점프 및 연관 가이드 링크를 실시간 제공하며 `not-prose`, 다크모드, `astro:page-load`에 자동 대응한다.

```mdx
import JapanFamilyTripFinder from '@/components/JapanFamilyTripFinder.astro';

<JapanFamilyTripFinder />
<JapanFamilyTripFinder defaultMonth={1} defaultMember="kids" defaultStyle="nature" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultMonth` | `number` | `1` | 초기 선택 출발 월 (`1`～`12`) |
| `defaultMember` | `'infant' \| 'kids' \| 'parents' \| 'multi'` | `'kids'` | 초기 선택 가족 구성원 |
| `defaultStyle` | `'relax' \| 'city' \| 'nature'` | `'nature'` | 초기 선택 선호 여행 스타일 |

---

#### `JapanWinterBudgetPlanner.astro`

겨울방학(12월～2월) 일본 가족여행 추천 6개 도시(`삿포로·오타루` · `나고야·다카야마` · `후쿠오카·유후인` · `오키나와` · `도쿄·하코네` · `오사카·교토`)의 예상 총비용과 시기 추천 순위를 실시간 산출하는 인터랙티브 플래너 (`japan-winter-family-travel-cities.mdx`). 출발 시기 4구간(`연말연시` · `1월 중하순` · `설연휴·눈축제` · `2월 중하순`), 성인(`1～6`)·아동(`0～4`) 인원 및 숙박 일수(`2～4박`), 숙소 등급 3단계, 원/100엔 환율 슬라이더(`750～1,000원`)에 따라 항공·숙박·현지 식비·교통과 **2026～2027 지자체별 숙박세**(오키나와 `2027.02.01` 시행 분기 반영)를 자동 계산하며, `1,000원/100엔` 대비 현지 지출 절감액과 본문 도시 섹션(`#city-*`) 점프 링크를 제공한다.

```mdx
import JapanWinterBudgetPlanner from '@/components/JapanWinterBudgetPlanner.astro';

<JapanWinterBudgetPlanner />
<JapanWinterBudgetPlanner defaultCity="fukuoka" defaultPeriod="jan-mid" defaultFx={820} />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultCity` | `'sapporo' \| 'takayama' \| 'fukuoka' \| 'okinawa' \| 'tokyo' \| 'osaka'` | `'fukuoka'` | 초기 선택 비교 도시 |
| `defaultPeriod` | `'newyear' \| 'jan-mid' \| 'seollal' \| 'feb-late'` | `'jan-mid'` | 초기 선택 겨울방학 출발 시기 |
| `defaultFx` | `number` | `820` | 초기 적용 환율 (`750`～`1000`, 원/100엔) |

---

#### `KoreaHolidayPlanner2027.astro`

우주항공청 「2027년도 월력요항」 및 2026년 개정 법령(제헌절 공휴일 복원·노동절 법정 공휴일 지정·대체공휴일 7일)을 반영한 2027년 공휴일·징검다리 연차 인터랙티브 플래너 (`2027-korea-holidays-leave-guide.mdx`). 3개 탭(`인터랙티브 연차 캘린더` · `징검다리 효율 랭킹` · `2027 공휴일·대체공휴일 탐색기`)과 4종 전략 프리셋, 보유 연차 예산(`0～25일`)·근로 형태(`주 5일제 5인 이상` / `공무원·교사` / `5인 미만 사업장`) 전환, 평일 클릭 연차 토글, 실시간 KPI(사용 연차·최장 연휴·3일+ 연휴 횟수·레버리지 효율), 내 플랜 텍스트 복사 및 표준 `.ics` 캘린더 파일 다운로드를 제공하며 `not-prose`, 다크모드, `astro:page-load`에 자동 대응한다.

```mdx
import KoreaHolidayPlanner2027 from '@/components/KoreaHolidayPlanner2027.astro';

<KoreaHolidayPlanner2027 />
<KoreaHolidayPlanner2027 defaultLeaveBudget={15} defaultPreset="efficiency" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultLeaveBudget` | `number` | `15` | 초기 보유/목표 연차 예산 (`0`～`25`) |
| `defaultPreset` | `'efficiency' \| 'longhaul' \| 'balanced' \| 'none'` | `'efficiency'` | 초기 적용할 연차 전략 프리셋 |

---

#### `ActivityRingGoalCalculator.astro`

체중(`40`～`120`kg), 평소 생활 활동량(`sedentary` · `moderate` · `active`), 목표 성향(`starter` · `maintain` · `cut`) 3축 조건과 4종 빠른 프리셋(`사무직 입문` · `직장인 출퇴근` · `체지방 감량` · `주 4회 운동`)을 바탕으로 애플워치 움직이기(kcal)·운동하기(분)·일어서기(시간) 평일 권장 목표를 산출하는 인터랙티브 계산기 (`apple-watch-activity-rings-guide.mdx`). 3색 동심원 SVG 링 시각화, 현실 활동량 환산, 요일별 일정용 주말 20% 완화 토글(아픈 날 `링 일시 정지` 안내 포함) 및 2편(`apple-watch-exercise-ring-calibration-guide`) 브리지 링크를 제공하며 `not-prose`, 다크모드, `astro:page-load`에 자동 대응한다.

```mdx
import ActivityRingGoalCalculator from '@/components/ActivityRingGoalCalculator.astro';

<ActivityRingGoalCalculator />
<ActivityRingGoalCalculator defaultWeight={70} defaultActivity="moderate" defaultGoal="maintain" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultWeight` | `number` | `65` | 초기 체중 (`40`～`120`, 단위: kg) |
| `defaultActivity` | `'sedentary' \| 'moderate' \| 'active'` | `'sedentary'` | 초기 선택할 평소 생활 활동량 |
| `defaultGoal` | `'starter' \| 'maintain' \| 'cut'` | `'maintain'` | 초기 선택할 운동·건강 목표 성향 |

---

#### `WalstadSubstrateCalculator.astro`

왈스타드 기법 어항 세팅을 위한 어항 규격별 유기질 토양·캡핑재 용량 및 실수량 계산기 (`walstad-aquarium-setup.mdx` · `walstad-aquarium-setup.en.mdx`). 한·영(`lang="ko" | "en"`) 언어별 표준 어항 프리셋(한국 `30큐브·45cm·2자·3자` / 영문 `5–40 Gal`), 가로·폭·높이 슬라이더/직접 입력, 토양(`1.5～4.5cm`)·캡핑(`1.5～5.0cm`)·후면 경사(`+1.5cm`)·캡핑재 밀도 3종(`규사 1.50` · `가는 자갈 1.60` · `흑사 1.65 kg/L`)에 따라 체거름 손실(+20%) 포함 토양 구매량, 여유분(+10%) 포함 캡핑 구매 무게/포대 수, 실수량(Net Water), 권장 히터(W), 초기 부유식물 면적(30～50%)을 계산한다. 앞유리 1cm 여백 트릭이 반영된 실시간 SVG 단면도와 4대 안전 진단 배지(35L 미만 소형 어항·4cm 초과 토양 혐기성 위험·2cm 미만 얇은 캡핑·4cm 초과 모래 산소 저해)를 포함하며 `not-prose`, 다크모드, `astro:page-load`에 자동 대응한다.

```mdx
import WalstadSubstrateCalculator from '@/components/WalstadSubstrateCalculator.astro';

<WalstadSubstrateCalculator lang="ko" />
<WalstadSubstrateCalculator lang="en" defaultWidth={50} defaultDepth={25} defaultHeight={30} />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `lang` | `'ko' \| 'en'` | `'ko'` | UI 라벨·프리셋·단위(영문 lb/gal 병기) 언어 |
| `defaultWidth` | `number` | `45` | 초기 어항 가로 (`20`–`150`, cm) |
| `defaultDepth` | `number` | `30` | 초기 어항 폭 (`15`–`60`, cm) |
| `defaultHeight` | `number` | `30` | 초기 어항 높이 (`20`–`65`, cm) |

---

#### `BoardGameFinder.astro`

1979～2026년 Spiel des Jahres · Kennerspiel 수상작 및 번외 명작 30선(`src/data/classic-board-games.ts`)을 인원(`1인 가능` · `2인 추천` · `3–4인` · `5인+ 파티`), 난이도(`쉬움` · `보통` · `어려움`), 장르(`타일·퍼즐` · `협동·추리` · `전략·엔진` · `파티·블러핑` · `카드·덱빌딩`), 키워드 검색, 정렬(`최신순` · `연대순` · `짧은 시간순`), 쿠팡 바로구매 필터 및 4종 빠른 프리셋으로 좁혀 주는 인터랙티브 탐색기 (`classic-board-games-still-fun.mdx`). 각 카드에 본문 섹션 점프(`#game-{id}`)와 `href` 기반 쿠팡 최저가 버튼(`gtag` `boardgame_finder_coupang` 이벤트 계측) 또는 내부 구매 가이드를 연결하며 `not-prose`, 다크모드, `astro:page-load`에 자동 대응한다.

```mdx
import BoardGameFinder from '@/components/BoardGameFinder.astro';

<BoardGameFinder />
<BoardGameFinder defaultDifficulty="easy" defaultGenre="tile-puzzle" />
```

| Prop | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `defaultDifficulty` | `'all' \| 'easy' \| 'medium' \| 'hard'` | `'all'` | 초기 선택할 난이도 필터 |
| `defaultGenre` | `'all' \| 'tile-puzzle' \| 'coop-deduction' \| 'strategy-engine' \| 'party-bluff' \| 'card-draft'` | `'all'` | 초기 선택할 장르 필터 |

---

### 레이아웃/구조용 (PostLayout 등에서 사용, MDX에서 직접 쓰지 않음)

| 컴포넌트 | 역할 |
|---------|------|
| `PostCard.astro` | 포스트 목록의 카드 UI |
| `TagBadge.astro` | 태그 뱃지 표시 |
| `TOC.astro` | 목차 (Table of Contents) |
| `SeriesTOC.astro` | 시리즈 전체 목차 |
| `SeriesNav.astro` | 이전/다음 시리즈 포스트 이동 |
| `Header.astro` | 사이트 헤더 (레이아웃에서 자동 포함) |
| `Footer.astro` | 사이트 푸터 (레이아웃에서 자동 포함) |

---

### React Island 컴포넌트 (`.tsx`, 인터랙션 필요한 경우)

| 컴포넌트 | 역할 | 사용 위치 |
|---------|------|---------|
| `DarkModeToggle.tsx` | 다크모드 토글 버튼 | Header |
| `LanguageSwitcher.tsx` | 언어(ko/en) 전환 | Header |
| `SearchButton.tsx` | 검색 모달 열기 버튼 | Header |
| `SearchModal.tsx` | Pagefind 검색 UI | Header |
| `Comments.tsx` | Giscus 댓글 | PostLayout |
| `HomeTabs.tsx` | 홈 섹션 탭 | 홈 페이지 |
| `SectionTabs.tsx` | 섹션 내 탭 필터 | 섹션 페이지 |
| `heatmap/HeatMap.tsx` | 주식 히트맵 본체 (계좌 탭·날짜 네비·셀 렌더링·툴팁) | vault 페이지 |
| `heatmap/DateCalendar.tsx` | 히트맵 날짜 캘린더 오버레이 | HeatMap 내부 |

> React island는 `client:load` / `client:visible` directive로 hydration 제어.
> 정적 콘텐츠라면 `.astro`를 사용하고, 클릭/상태 관리가 필요할 때만 `.tsx`로 작성.

---

## 새 컴포넌트 작성 템플릿

```astro
---
// 1. Props 타입 정의
interface Props {
  required: string;
  optional?: 'a' | 'b';
}

// 2. Props 구조분해
const { required, optional = 'a' } = Astro.props;
---

<!-- 3. HTML 템플릿 -->
<div class="not-prose my-6 ...">
  <slot />  <!-- 자식 콘텐츠가 필요할 때 -->
</div>
```

**체크리스트:**
- [ ] prose 영역 안에서 쓰는 컴포넌트라면 최상위 요소에 `not-prose` 클래스 추가 (Tailwind Typography 리셋)
- [ ] 마진은 `my-6` 기준으로 통일 (다른 컴포넌트와 간격 일관성)
- [ ] 다크모드 지원: `dark:` prefix로 색상 쌍 지정
- [ ] 자식 콘텐츠를 받는 컴포넌트는 `<slot />` 사용
- [ ] 빌드 타임에 외부 API·URL을 `fetch`한다면 반드시 `src/lib/build-cache.ts`의 `cachedFetch()`와 `AbortSignal.timeout()` 적용

### 외부 API·URL 빌드 타임 조회 시 필수 규칙 (`src/lib/build-cache.ts`)

컴포넌트 내에서 직접 `fetch()`나 컴포넌트별 `globalThis` `Map` 캐시를 중복 구현하지 말고, 공통 래퍼 `cachedFetch()`를 사용합니다. 동일 빌드 내 중복 요청 병합(dedupe), 디스크 캐시(TTL), 네트워크 장애·레이트리밋 시 만료(stale) 캐시 폴백을 자동으로 보장합니다.

```astro
---
import { cachedFetch, CACHE_TTL } from '../lib/build-cache';

interface Props {
  id: string;
}

interface ItemMeta {
  title: string;
  image?: string;
}

const { id } = Astro.props;

const data = await cachedFetch<ItemMeta>(
  {
    namespace: 'my-service', // 저장 파일명: my-service.json
    key: id,
    persist: 'repo',         // 불변 메타데이터는 'repo', 변동 수치는 'ephemeral'
    ttlMs: CACHE_TTL.MONTH,  // HOURS_12 | DAY | WEEK | MONTH | QUARTER
  },
  async () => {
    const res = await fetch(`https://api.example.com/items/${encodeURIComponent(id)}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const raw = await res.json();
    // 전체 원본 JSON을 그대로 넣지 말고 렌더링에 필요한 필드만 선별해 반환
    return { title: raw.title, image: raw.image };
  }
);
---
```

| `persist` 값 | 저장 경로 | 권장 대상 | 비고 |
| --- | --- | --- | --- |
| `'repo'` | `src/data/meta-cache/<namespace>.json` | 영화(`omdb`, `tmdb-movie`, `poster-check`), 인물(`tmdb-person`), 도서(`books`), 앱(`itunes-app`), 링크 OG(`og-preview`) 등 불변·저빈도 메타데이터 | Git 추적 대상(키 정렬 저장). CI 외부 호출 0회 & 링크 부패 방지 |
| `'ephemeral'` | `node_modules/.cache/blog-meta/<namespace>.json` | 주가(`stock-quote`), GitHub 스타(`github-repo`), 시즌 선수 성적(`mlb-player`) 등 변동 데이터 | Git 미추적(`BUILD_META_CACHE_DIR`로 경로 변경 가능, GHA `actions/cache` 연동 용이) |

> **수동 강제 갱신**: 특정 네임스페이스 캐시를 강제로 새로고침하려면 `BUILD_CACHE_REFRESH=omdb,books pnpm build` (전체 갱신은 `BUILD_CACHE_REFRESH=1 pnpm build`)로 실행합니다.
> **주의**: `fetcher`가 `null`을 반환하거나 예외를 던져도 기존 디스크 캐시는 덮어쓰지 않고 stale 폴백을 반환합니다. 응답 페이로드가 큰 API(GitHub·iTunes 등)는 렌더링에 실제로 쓰는 필드만 추려 반환하세요.

---

## 폐기 예정 컴포넌트

| 컴포넌트 | 대체 | 비고 |
|---------|------|------|
| `Callout.astro` | `Alert.astro` | `global.css`의 `.alert-*` 클래스 의존, 아이콘 없음. 기존 포스트 호환용으로만 존재 — 신규 사용 금지 |
