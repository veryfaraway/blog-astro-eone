# Visual Assets & Cloudinary Guide

이 문서는 블로그 글의 시각 자료(다이어그램, 커스텀 SVG 도식, 기존/외부 실사 에셋, AI 이미지, 대표 썸네일) 기획 원칙 및 **Cloudinary MCP 업로드 파이프라인** 가이드입니다.

---

## 1. 핵심 철학: "단락 구분·장식이 아닌 내용 이해 (Comprehension Over Decoration)"

본문 시각 자료의 목적은 허전한 여백을 메우거나 소제목 밑을 꾸미는 것이 아니라 **독자가 본문 내용을 더 직관적으로 이해하고 구체적인 대상을 떠올리게 돕는 것**입니다.

### ① 의무 할당량 폐지 (`0장 ～ N장` 완전 자율)
- **대표 썸네일(`thumbnail`, `16:9` 1장)**: 모든 포스트에 필수입니다.
- **본문 이미지(`0장 ～ 제한 없음`)**: "표준 글 1～2장, 심층 글 2～4장" 같은 기계적 할당량은 두지 않습니다.
  - **코드 설명·백엔드·트러블슈팅 등 IT/개발 글**: 억지로 추상 일러스트를 만들지 마세요. 코드 스니펫, `Mermaid`, `<Chart>`, 커스텀 SVG 도식만으로 충분하다면 **본문 래스터 이미지는 `0장`이어도 완전히 정상**입니다.
  - **시각적 심상·실물·현장감이 중요한 글**: 절기·역사, 제품 구성, 인물 이야기, 여행기 등 이미지가 이해와 몰입을 직접 돕는 주제라면 **개수에 구애받지 말고 필요한 지점마다 자연스럽게 배치**합니다.

### ② 삽입 전 판별 기준 (Visual Value Gate)
본문에 이미지를 넣기 전 반드시 아래 질문을 통과해야 합니다:
> *"이 이미지를 지웠을 때 독자가 본문 개념·사물·인물·공간을 이해하거나 떠올리기 더 어려워지는가?"*
> - **예** → 삽입 (읽는 포인트를 짚어주는 `caption` 필수 동반)
> - **아니오 (단순히 단락이 길어 보여 넣는 구분선·분위기 배너임)** → **삽입하지 않음**

### ③ 전면 금지 안티패턴 (Anti-Patterns)
- ❌ **억지 추상 메타포·상징물 합성 금지**: 야구 FA 분석 글에 '체스말과 천칭 저울', 기업 공시 분석에 '파도 속 등대'·'빙산', 보안/동시성 글에 '자물쇠와 방패'처럼 본문 대상과 동떨어진 비유 오브젝트를 합성한 감성 배너는 생성하지 않습니다.
- ❌ **H2(`##`) 소제목 직하단 기계적 배너 배치 금지**: 소제목 바로 아래에 문맥 연결 없이 16:9 이미지를 구분선(Section Divider)처럼 꽂아 넣지 않습니다. 반드시 대상을 설명하는 문단 흐름 속에 배치하세요.
- ❌ **무캡션·무연동 방치 금지**: 화면에 보이지 않는 `alt`만 적고 끝내지 않습니다. 본문 이미지에는 독자가 무엇을 주목해 봐야 하는지 알려주는 `caption`을 달고, 앞뒤 문장과 자연스럽게 호흡을 연결합니다.

---

## 2. 시각 자료 수단 선택 우선순위 (5단계 적재적소 매칭)

주제와 설명 대상에 맞춰 아래 순서대로 가장 정보 전달력이 높은 수단을 선택합니다.

| 우선순위 | 시각 자료 수단 | 최적 활용 상황 |
| :--- | :--- | :--- |
| **1순위** | **`Mermaid` · `<Chart>` · `<ClockChart>` · 비교 표 · 전용 Astro 컴포넌트** | 실행 시퀀스·분기 흐름(`Mermaid`), 정량 통계·시간대(`<Chart>`/`<ClockChart>`), 영화·도서·주식·야구·오픈소스·앱·장소 카드 및 인터랙티브 시뮬레이터 |
| **2순위** | **커스텀 반응형 SVG 도식** (`writer` 직접 작성) | 메모리/락 구조, 시스템 계층, 입출력 배선 등 **텍스트 수정이 잦고 라이트·다크모드 CSS 토큰 연동과 경량성이 요구되는 정밀 기술 도해** |
| **3순위** | **계정 내 기존 보유 에셋 재사용** (`Cloudinary search-assets`) | Cloudinary 계정의 `media/person/...`, `media/company/...`, `media/movie/...`, `library/...` 등에 이미 정리된 인물·기업·작품·직찍 사진이 있을 때 |
| **4순위** | **검증된 외부 실사·사료·공식 자료 인용** (`https://` → Cloudinary 업로드) | 역사 유물·사료(예: 1839년 대림환 원형, 고전 성화), 실제 지리·명소 사진, 공식 문서 아키텍처·프레스킷 등 **실제 원본을 보여주는 것이 핵심일 때** (퍼블릭 도메인·CC 라이선스 확인 및 `credit`/`creditUrl` 출처 명시 필수) |
| **5순위** | **`image-generator` AI 이미지 생성** (`Model: "flash"`, Nano Banana 3) | 구체적 사물/절기 장면, 제품·공간 구성도, **한글·영문 핵심 라벨이 포함된 에디토리얼 인포그래픽·비교 컷**, 인물 캐리커처, 여행지 풍경처럼 시각 묘사와 타이포그래피 결합이 내용 이해와 현장감을 살려줄 때 (개수 제한 없음) |

---

## 3. Mermaid 및 커스텀 SVG 도식 작성 요령

### ① Mermaid 다이어그램 (`flowchart`, `sequenceDiagram` 등)
아키텍처 파이프라인, 트랜잭션 타이밍(`sequenceDiagram`), 의사결정 플로우차트를 표현할 때 사용합니다.
- 괄호(`()`), 대괄호(`[]`), 슬래시(`/`) 등 특수문자가 포함된 노드 라벨은 반드시 큰따옴표(`id["Label (Extra Info)"]`)로 감쌉니다.
- 노드 라벨 내부에 HTML 태그(`<br/>` 등)를 넣지 않고 `\n` 또는 간결한 문구를 사용합니다.
- 지원 유형(`flowchart TD/LR`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`, `xychart-beta`)만 사용합니다.

### ② 커스텀 반응형 SVG 도식 (코드·토큰 연동형 정밀 구조도)
코드 블록과 호흡을 맞추며 **수치·라벨 텍스트를 직접 편집할 일이 잦거나, 라이트/다크모드 테마 색상에 즉시 반응해야 하는 메모리/스레드 구조도, 아키텍처 계층도** 등은 MDX 본문 내 `<figure class="not-prose my-6">` 안에 깔끔한 인라인 SVG로 직접 작성합니다.
- 고정 픽셀 폭 대신 `viewBox="0 0 720 320"` + `class="w-full h-auto rounded-lg border border-border bg-card p-4"`로 모바일 반응형과 라이트/다크모드 호환성(`currentColor`, CSS 변수 또는 명도 대비가 확보된 색상)을 보장합니다.
- 하단에 `<figcaption class="mt-2 text-center text-sm text-muted-foreground">...</figcaption>`을 함께 달아 읽는 포인트를 안내합니다.

---

## 4. 기존 에셋 재사용 및 외부 실사·퍼블릭 도메인 인용 가이드

### ① 기존 Cloudinary 에셋 검색 (`search-assets`)
인물·기업·영화·기존 시리즈 주제를 다룰 때는 새 이미지를 생성하기 전에 `cloudinary` MCP의 `search-assets`로 계정 보유 에셋을 먼저 확인합니다:
```json
{
  "name": "search-assets",
  "arguments": {
    "request": {
      "expression": "resource_type:image AND (folder:media/* OR folder:library/*) AND ...",
      "max_results": 10
    }
  }
}
```

### ② 검증된 외부 원본 이미지 인용 기준 (저작권 안전 수칙)
실제 사료·역사적 유물·성화·지리 풍경·공식 기술 도표가 필요할 때는 아래 라이선스가 확인된 원본만 사용합니다:
1. **퍼블릭 도메인(Public Domain) / CC0**: 저작권 만료 고전 회화·역사 사진·Wikimedia Commons Public Domain 자료
2. **크리에이티브 커먼즈 저작자 표시(CC BY / CC BY-SA)**: 원저작자명·라이선스·원본 링크를 `credit` 및 `creditUrl`에 정확히 명시
3. **공식 기술 문서·오픈소스 리포지토리(MIT/Apache 등)·공식 프레스킷**: 출처 기관/문서명과 원본 URL을 `credit` 및 `creditUrl`에 명시
- **금지**: 출처 불명 블로그/뉴스 기사 무단 전재, 워터마크가 박힌 유료 스톡 이미지(Getty, Shutterstock 등) 사용 금지.

---

## 5. AI 이미지 생성 가이드 (`image-generator`)

`image-generator` 서브에이전트(`TypeName: "image-generator"`, `Role: "Visual Illustrator"`, **`Model: "flash"`** 권장)는 **Nano Banana 3(`gemini-nano-banana-3`)** 백엔드를 기반으로 워크스페이스 `public/`을 오염시키지 않고 아티팩트 디렉터리에 이미지를 저장해 경로를 반환합니다.
- **래퍼 경량화 및 동시 호출 절제**: 실제 이미지 렌더링은 전용 이미지 모델이 수행하므로 서브에이전트 래퍼는 `Model: "flash"`로 호출해 공유 쿼터와 대기 시간을 아낍니다. 본문 이미지가 여러 장 필요할 때는 3장 이상 동시 병렬 폭주 호출 대신 **1～2장 단위로 순차·소규모 병렬 호출**해 서버 용량 병목(503)을 예방합니다.
- **텍스트·타이포그래피 원칙 (Nano Banana 3 기준)**: 한글·영문 텍스트 렌더링 정밀도가 크게 향상되었으므로 구모델 시절처럼 텍스트를 무조건 피할 필요가 없습니다. 이해도와 CTR을 높이는 **핵심 한글·영문 라벨, 비교 수치, 단계명, 에디토리얼 타이틀**은 정확한 철자를 큰따옴표(`"..."`)로 프롬프트에 명시해 적극 활용하세요. 단, 화면을 가리는 장문 문단이나 의미 없는 가짜 간판·워터마크는 금지하며, 업로드 전 `read_file` 시각 검수로 철자·레이아웃을 확인합니다.

### ① 대표 썸네일 프롬프트 템플릿 (`16:9` 필수, 전 포스트 1장)
```text
다음 블로그 포스트의 16:9 와이드 대표 썸네일 이미지를 생성해줘:
- 핵심 소재: [포스트 주제를 직관적으로 드러내는 구체적 중심 오브젝트/장면]
- 분위기 및 컬러: 모던하고 차분한 에디토리얼 일러스트 또는 그래픽, 섹션 포인트 컬러([HEX])를 절제되게 반영하고 우측 하단은 워터마크 영역을 위해 여백을 유지할 것
- 텍스트/타이포그래피: 핵심 키워드나 비교 구도가 시인성·CTR을 높일 때만 짧고 정확한 한글/영문 타이틀("[정확한 문구]")을 깔끔하게 배치하고, 불필요한 경우 비주얼만으로 구성할 것
- 비율 & 제약: 16:9 와이드, 요청하지 않은 잡글자·워터마크 금지.
```

### ② 본문 이미지 5대 적합 유형 및 프롬프트 템플릿 (필요 시 0～N장 자유 생성)
추상 은유 대신 **본문에 실제로 등장하는 구체적 대상이나 구조적 대비**를 묘사할 때만 호출합니다. 정량 그래프·코드 흐름도는 `Mermaid`·`<Chart>`·커스텀 SVG를 우선하고, 시각적 실물감·공간감이나 한눈에 들어오는 에디토리얼 인포그래픽이 필요할 때 아래 템플릿을 활용하세요.

1. **절기 · 역사 · 문화 · 일상 사물/장면 (`life`, `culture` · 권장 비율: `16:9` 또는 `4:3`)**
   - *예시 소재*: 크리스마스 성탄 트리와 예배당 내부·아기 예수 구유 장면, 대림절의 4개 초가 켜진 전나무 리스, 중세 성극 무대의 낙원 나무 등
   ```text
   블로그 본문의 '[구체적 설명 대상]' 이해를 돕는 16:9(또는 4:3) 이미지를 생성해줘:
   - 묘사할 구체적 대상/장면: [예: 아기 예수가 누운 구유와 등불, 혹은 성탄 전야 촛불이 밝혀진 고즈넉한 석조 교회 내부]
   - 스타일: 주제의 시대적·계절적 분위기가 살아 있는 따뜻하고 디테일한 에디토리얼 일러스트레이션
   - 제약사항: 요청하지 않은 글자·숫자·워터마크 없이 실제 장면과 사물의 디테일에 집중할 것.
   ```

2. **제품 · 하드웨어 · 공간 구성도 (`money`, `tools`, `dev` · 권장 비율: `4:3` 또는 `16:9`)**
   - *예시 소재*: 제품 패키지/부품 분해 구성도(Exploded/Knolling layout), 데스크 셋업·케이블 연결 배치도, 수조 여과기 물 순환 단면도 등
   ```text
   '[제품/시스템명]'의 구조와 구성을 한눈에 파악할 수 있는 4:3(또는 16:9) 구성도 이미지를 생성해줘:
   - 표현할 구성 요소와 배치: [예: 본체, 전원 어댑터, 입출력 연결 구조 또는 단면 내부 흐름이 정돈되게 나열/연결된 모습]
   - 스타일: 아이소메트릭(Isometric) 또는 정갈한 테크니컬 다이나믹 도해(Cutaway / Knolling 스타일), 밝고 시인성 높은 배경
   - 텍스트/라벨: 각 부품·포트·흐름을 짚어주는 정확한 한글·영문 라벨("[라벨1]", "[라벨2]", "[핵심 수치]")을 지시선과 함께 깔끔하게 배치할 것(장문 설명·워터마크 금지).
   ```

3. **에디토리얼 인포그래픽 · 비교 컷 (`dev`, `money`, `tools`, `culture` · 권장 비율: 단독 `16:9`, `<ImageRow>` 비교 세트 `1:1` / `4:3`)**
   - *예시 소재*: 아키텍처 패러다임 Before/After 직관 비교, 프로세스 단계별 시각 요약, 개념 비유 에디토리얼 다이어그램
   ```text
   '[비교 주제 / 프로세스]'를 직관적으로 대비·요약하는 16:9(또는 1:1) 에디토리얼 인포그래픽 일러스트를 생성해줘:
   - 구조 및 대비 포인트: [예: 좌측 Before(구방식) vs 우측 After(신방식)의 핵심 구조 차이를 선명한 시각 메타포와 아이콘으로 대비]
   - 스타일: 모던 매거진(이코노미스트·버지 스타일) 에디토리얼 인포그래픽, 섹션 포인트 컬러([HEX]) 활용
   - 텍스트/타이포그래피: 상단 헤딩("[제목]")과 좌우 핵심 라벨("[Before 라벨]", "[After 라벨]", "[핵심 수치]")을 정확한 한글/영문 철자로 선명하게 렌더링할 것(워터마크 금지).
   ```

4. **인물 캐리커처 · 에디토리얼 포트레이트 (`money`, `culture`, `dev` · 권장 비율: `1:1` 또는 `4:3`)**
   - *예시 소재*: 월가 투자 대가, 영화 감독·창작자, 역사적 인물이나 오픈소스 창시자의 특징과 대표 소품을 살린 캐리커처
   ```text
   본문에서 다루는 '[인물명 / 인물 특징]'을 표현한 1:1(또는 4:3) 에디토리얼 캐리커처 일러스트를 생성해줘:
   - 인물 특징 및 상징 소품: [인물의 대표적 외형 특징, 표정, 시그니처 안경/복장 및 관련 배경 오브젝트]
   - 스타일: 뉴요커(The New Yorker)·이코노미스트 매거진 칼럼 스타일의 세련되고 개성 있는 에디토리얼 캐리커처/포트레이트
   - 텍스트/제약: 패러디 자막이나 핵심 콘셉트에 필요한 짧은 한글/영문 문구("[문구]") 외 불필요한 말풍선·잡글자·워터마크를 넣지 말 것.
   ```

5. **여행지 · 명소 · 공간 풍경 (`culture`, `life` · 권장 비율: `16:9`)**
   - *예시 소재*: 해당 여행지·건축물·계절 거리의 실제 지형과 현장 공기를 상기시키는 풍경
   ```text
   독자가 '[여행지/장소명]'의 현장 분위기를 생생하게 떠올릴 수 있는 16:9 와이드 풍경 이미지를 생성해줘:
   - 장소의 핵심 풍경 요소: [특징적인 건축물 실루엣, 지형, 계절감, 시간대 조명, 거리/자연 디테일]
   - 스타일: 현장감과 공기감이 살아 있는 세밀한 풍경화 또는 사실적인 에디토리얼 트래블 아트
   - 제약사항: 의미 없는 간판 글자·워터마크 없이 풍경과 공간감에 집중할 것.
   ```

### ③ 투명 배경(RGBA PNG) 에셋 활용
단독 사물 도해, 배지, 아이콘, UI 소품처럼 라이트/다크모드 양쪽 배경에 이질감 없이 올릴 에셋이 필요할 때는 **투명 배경 PNG**를 요청합니다.
- **프롬프트 지정**: `"배경이 완전히 투명한(transparent background) RGBA PNG 이미지로 생성해줘"`를 명시하고, 생성 후 `read_file`로 피사체 외곽 누끼(alpha edge)가 깔끔한지 확인합니다.
- **전달 포맷 구분**:
  - **본문 `<CloudinaryImage>`**: 기본 `f_auto` 변환을 사용해 알파 채널 투명도를 유지하므로 라이트/다크모드 카드 배경과 자연스럽게 어우러집니다.
  - **대표 썸네일(`thumbnail` frontmatter)**: 카카오톡·슬랙 등 OG 크롤러 호환성을 위해 기존대로 **`f_jpg`**(`w_1200,q_auto,f_jpg`)를 유지해야 하므로 투명 배경 대신 배경이 채워진 16:9 이미지를 사용합니다.

### ④ 레퍼런스 이미지 · 섹션 브랜드 컬러 HEX · 멀티턴 일관성 유지
- **섹션 컬러 포인트 조화**: [`docs/design-system.md`](../../../docs/design-system.md)의 섹션별 accent 컬러를 프롬프트에 직접 지정할 수 있습니다(과도한 네온·AI 그라디언트는 지양하고 차분한 에디토리얼 톤 유지).

| 섹션 | 테마 | 권장 포인트 HEX | 비고 |
| :--- | :--- | :--- | :--- |
| `life` | Green | `#22c55e` | 따뜻하고 자연스러운 일상·계절 톤 |
| `money` | Amber | `#f59e0b` | 신뢰감 있는 골드·앰버 뉴트럴 톤 |
| `culture` | Violet | `#7c3aed` | 감성적이고 무드 있는 바이올렛·인디고 톤 |
| `tools` | Slate | `#64748b` | 실용적이고 정돈된 슬레이트 모노 톤 |
| `dev` | Cyan | `#0ea5e9` | 정교하고 명료한 시안·다크 슬레이트 톤 |

- **`<ImageRow>` 및 시리즈 일관성**: `2～4장` 연속 컷이나 시리즈 포스트의 추가 컷을 생성할 때는 **첫 번째로 생성한 이미지 파일 경로를 레퍼런스로 전달**해 화풍·캐릭터·조명을 일관되게 맞춥니다.
- **멀티턴 부분 수정**: 라벨 오타 교정, 소품 추가/제거, 구도 미세 조정처럼 일부만 손봐야 할 때는 새로운 `image-generator` 서브에이전트를 다시 생성하지 말고, **기존 서브에이전트의 `conversationId`로 `send_message`를 보내** 수정 지시를 전달합니다.

---

## 6. Cloudinary MCP 업로드 및 MDX 삽입 규격

이 프로젝트는 전역 `cloudinary` MCP 서버(`@cloudinary/asset-management-mcp`, `--mode dynamic`, Cloud Name: `doal3ofyr`)와 연동되어 있습니다.

### ① 폴더 및 네이밍 컨벤션
- **포스트 전용 폴더 경로**: `posts/{섹션}/{연도}/{slug}` (예: `posts/life/2026/christmas-origins`)
- **파일 식별자(`public_id` 단말명)**:
  - 대표 썸네일: `thumbnail`
  - 본문 이미지(있을 경우): `fig-01-{영문키워드}`, `fig-02-{영문키워드}` (예: `fig-01-nativity-manger`, `fig-02-paradise-tree`)

### ② MCP 업로드 호출 방법 (`file://` 로컬 파일 및 `https://` 외부 원본 URL 모두 지원)
0. **업로드 전 `read_file` 시각 검수 (로컬 생성 이미지 필수)**: `image-generator`가 반환한 파일 경로를 `upload-asset`으로 올리기 전에 메인 세션이 반드시 `read_file`로 직접 열어 확인합니다.
   - 라벨 철자와 타이포그래피 가독성, 비율(`16:9` 등)·프레이밍 균형, 주제 적합성 및 불필요한 아티팩트를 점검합니다.
   - 수정이 필요하면 새 서브에이전트를 띄우지 말고 동일 `image-generator` `conversationId`에 `send_message`로 수정 요청 후 재검수합니다.
1. 세션 내 첫 호출 시 `call_mcp_tool` (`ServerName: "cloudinary"`, `ToolName: "describe_tool_input"`, `Arguments: { "tool_names": ["upload-asset"] }`)로 입력 스키마를 확인합니다.
2. `execute_tool`로 `upload-asset`을 실행합니다:
   ```json
   {
     "name": "upload-asset",
     "arguments": {
       "resource_type": "image",
       "upload_request": {
         "file": "file:///Users/.../brain/.../generated-image.jpg",
         "folder": "posts/life/2026/christmas-origins",
         "public_id": "fig-01-nativity-manger",
         "overwrite": true
       }
     }
   }
   ```
   - **로컬 생성 이미지**: `"file": "file:///절대경로"` (`file://` 접두사 필수)
   - **외부 퍼블릭 도메인·공식 자료 이미지**: `"file": "https://upload.wikimedia.org/..."`처럼 검증된 원격 이미지 직접 URL을 그대로 전달하면 터미널 다운로드 없이 Cloudinary로 즉시 수집됩니다.
   - `folder`를 지정했으므로 `public_id`에는 폴더 경로를 중복 기입하지 않고 단말 파일명만 적으며, 업로드 응답 JSON의 **`public_id`(전체 경로 포함), `width`, `height` 값을 그대로 MDX에 반영**합니다.

### ③ Frontmatter 및 본문 MDX 반영 규격 (캡션 & 본문 연동 필수)

1. **대표 썸네일 (`thumbnail` frontmatter)**
   - 메신저 OG 크롤러 호환성을 위해 반드시 **`w_1200,q_auto,f_jpg`** 변환을 명시합니다 (`PostLayout`에서 렌더링 시 `brand/watermark-nakgwan` 낙관 워터마크가 자동 레이어링되며, 영화·판타지·여행 등 왁스 씰 감성이 어울리는 글은 frontmatter에 `watermark: "wax"`를 선택 지정할 수 있습니다):
   ```yaml
   thumbnail: "https://res.cloudinary.com/doal3ofyr/image/upload/w_1200,q_auto,f_jpg/posts/life/2026/christmas-origins/thumbnail"
   # 선택: 'nakgwan'(기본값, 생략 가능) | 'wax'(GE 모노그램풍 eo 왁스 씰) | false(외부 출처 썸네일 등 워터마크 비활성화)
   ```

2. **본문 단일 이미지 (`CloudinaryImage.astro` — `caption` 필수 권장 & 워터마크 자동 분기)**
   - CLS 방지용 `width`·`height`, 접근성용 `alt`와 함께 **독자가 이미지에서 무엇을 봐야 하는지 짚어주는 `caption`**을 반드시 작성합니다.
   - `credit`이 없는 자체/AI 생성 이미지는 기본적으로 `nakgwan` 워터마크가 자동 적용되며(`watermark="wax"`로 왁스 씰 전환 또는 UI 가림 시 `watermark={false}` / `watermarkPosition` 변경 가능), 외부 자료 인용 시 `credit`과 `creditUrl`을 기입하면 워터마크가 자동으로 제외됩니다:
   ```mdx
   import CloudinaryImage from '@/components/CloudinaryImage.astro';

   <!-- AI 생성 구체 묘사 / 자체 제작 구성도 -->
   <CloudinaryImage
     publicId="posts/life/2026/christmas-origins/fig-01-paradise-tree"
     width={1376}
     height={768}
     alt="중세 독일 12월 24일 성극 무대에 세워진 사과와 성체 과자를 매단 전나무 낙원 나무"
     caption="중세 독일 아담과 하와 성극 무대의 '낙원 나무' — 붉은 사과와 성체 과자 장식이 오늘날 크리스마스 트리 오너먼트의 시초가 됐다."
   />

   <!-- 외부 퍼블릭 도메인·공식 레퍼런스 인용 시 -->
   <CloudinaryImage
     publicId="posts/life/2026/advent-meaning-and-wreath-guide/fig-01-wichern-wreath"
     width={1200}
     height={800}
     alt="요한 힌리히 비헤른 목사가 고안한 마차 바퀴 형태의 초기 대림환"
     caption="주일마다 켜는 큰 흰 초 4개와 평일용 작은 빨간 초들로 구성된 비헤른형 대림환"
     credit="Wikimedia Commons, CC BY-SA 3.0"
     creditUrl="https://commons.wikimedia.org/wiki/..."
   />
   ```

3. **본문 다중 비교·연속 이미지 (`ImageRow.astro` + `CloudinaryImage.astro`)**
   - 2～4장의 Before/After 도해나 여행 동선·연속 사진은 `<ImageRow>`로 묶고 공통 `caption`을 지정합니다 (개별 하위 `<CloudinaryImage>`의 `caption`은 생략하거나 짧은 구분 라벨만 사용):
   ```mdx
   import ImageRow from '@/components/ImageRow.astro';
   import CloudinaryImage from '@/components/CloudinaryImage.astro';

   <ImageRow cols={2} caption="좌: 초기 판지에 오려 붙이던 1908년 인쇄 달력 / 우: 1920년대 등장한 여닫이 창문형 어드벤트 캘린더">
     <CloudinaryImage
       publicId="posts/life/2026/advent/fig-01-cutout"
       width={1024}
       height={1024}
       alt="그림 조각을 가위로 오려 판지에 붙이는 초기 어드벤트 달력"
     />
     <CloudinaryImage
       publicId="posts/life/2026/advent/fig-02-doors"
       width={1024}
       height={1024}
       alt="숫자가 적힌 작은 종이 창문을 여는 방식의 어드벤트 캘린더"
     />
   </ImageRow>
   ```

---

## 7. 용량 부족(503/429) 및 오프라인 폴백 가이드

### ① `image-generator` 서버 용량·할당량 초과(HTTP 503/429) 시 폴백 체인
`image-generator`가 `503 No capacity` 또는 `429` 오류를 반환하면 **동일 요청을 재시도하지 말고** 아래 무료 우선 체인으로 즉시 전환합니다.

- **본문 이미지**: 503/429 발생 시 억지 대체 생성하지 않고 **`Mermaid` · `<Chart>` · `<ClockChart>` · 커스텀 인라인 SVG 도식** 또는 **본문 래스터 `0장`**으로 완결합니다.
- **대표 썸네일 (`16:9`, 크레딧 0 소모 우선)**:
  1. **1순위 — 무료 기존/외부 에셋**: Cloudinary 계정 내 보유 에셋(`search-assets` `media/*`·`library/*`)을 먼저 확인하고, 없으면 **Unsplash(무료 라이선스) · Wikimedia Commons(Public Domain / CC0) · 공식 프레스킷**의 고해상도 가로(`16:9` 호환) 이미지를 찾아 `upload-asset`으로 `posts/{섹션}/{연도}/{slug}/thumbnail`에 업로드합니다. (외부 실사·공식 이미지에 브랜드 워터마크가 부적절할 경우 frontmatter `watermark: false` 선택)
  2. **2순위 — 사전 제작 섹션별 디폴트 폴백 썸네일 (크레딧 0 소모)**: 적합한 무료 스톡·공식 이미지가 없을 때는 Cloudinary `brand/`에 미리 등록된 아래 섹션별 에디토리얼 커버를 즉시 적용해 발행합니다. **적용 즉시 아래 `② 폴백 이미지 재생성 대기 큐` (`src/data/fallback-images.json`)에 포스트 경로와 원본 프롬프트를 반드시 기록**하고, 최종 보고 시 폴백 적용 및 큐 등록 사실을 함께 안내합니다.
     - `life`: `https://res.cloudinary.com/doal3ofyr/image/upload/w_1200,q_auto,f_jpg/brand/fallback-life`
     - `money`: `https://res.cloudinary.com/doal3ofyr/image/upload/w_1200,q_auto,f_jpg/brand/fallback-money`
     - `culture`: `https://res.cloudinary.com/doal3ofyr/image/upload/w_1200,q_auto,f_jpg/brand/fallback-culture`
     - `tools`: `https://res.cloudinary.com/doal3ofyr/image/upload/w_1200,q_auto,f_jpg/brand/fallback-tools`
     - `dev`: `https://res.cloudinary.com/doal3ofyr/image/upload/w_1200,q_auto,f_jpg/brand/fallback-dev`
  3. **3순위 — Cloudinary MCP `generate-image` (월간 크레딧 소모, 자동 실행 금지)**: 위 1～2순위가 모두 부적합하고 전용 일러스트가 꼭 필요한 경우에만 **사용자에게 크레딧 소모를 안내하고 승인을 받은 뒤 대표 썸네일 1장 한정**으로 실행합니다. 생성 후에는 임시 스크래치 경로(`/tmp` 또는 아티팩트 `scratch/`)로 내려받아 `read_file` 시각 검수를 반드시 수행합니다.

### ② 폴백 이미지 재생성 대기 큐 관리 (`src/data/fallback-images.json`)
`brand/fallback-{섹션}` 폴백 이미지를 적용한 포스트는 추후 서버 용량 복구 시 **원래 의도했던 프롬프트 그대로 즉시 재생성**할 수 있도록 [`src/data/fallback-images.json`](../../../src/data/fallback-images.json)에 미처리 대기 큐(Active Queue)로 관리합니다.

- **등록 시점 (필수)**: 포스트에 `brand/fallback-*`을 적용할 때마다 `items` 배열에 아래 항목을 추가하고 `pnpm check:fallbacks --strict`로 정합성을 확인합니다.
  ```json
  {
    "id": "{섹션}/{연도}/{slug}/{targetPublicId}",
    "postPath": "src/content/{섹션}/{YYYY}/{MM}/{slug}.mdx",
    "pairedPostPaths": ["src/content/{섹션}/{YYYY}/{MM}/{slug}.en.mdx"],
    "section": "{섹션}",
    "year": "{YYYY}",
    "slug": "{slug}",
    "title": "포스트 제목",
    "slot": "thumbnail",
    "fallbackUrl": "https://res.cloudinary.com/doal3ofyr/image/upload/w_1200,q_auto,f_jpg/brand/fallback-{섹션}",
    "targetFolder": "posts/{섹션}/{YYYY}/{slug}",
    "targetPublicId": "thumbnail",
    "aspectRatio": "16:9",
    "prompt": "image-generator에 전달했던 원본 프롬프트 전문",
    "reason": "HTTP 503 No capacity (gemini-nano-banana-3)",
    "createdAt": "YYYY-MM-DD"
  }
  ```
- **빠른 조회 및 정합성 점검 명령**:
  - `pnpm check:fallbacks` (`make fallbacks`): 대기 목록 출력 + `src/content/` 전체를 스캔해 큐 미등록(`UNTRACKED`)·이미 교체된 잔여 항목(`STALE`) 자동 검출
  - `pnpm check:fallbacks --prompts` (`make fallbacks-prompts`): 원본 재생성 프롬프트 전문 함께 출력
  - `pnpm check:fallbacks --json`: 에이전트 자동 파싱용 JSON 출력
- **사용자 재생성 요청 시 표준 실행 절차** (*"폴백 이미지 재생성해 줘"*, *"미생성 썸네일 다시 만들어 줘"* 등):
  1. `pnpm check:fallbacks --json`(또는 `src/data/fallback-images.json` 직접 읽기)으로 대기 포스트 목록과 원본 `prompt` 확인.
  2. 각 항목의 `prompt`를 그대로 `image-generator`(`Model: "flash"`)에 전달해 생성 (503 재발 방지를 위해 **1～2건 단위**로 호출).
  3. 생성 완료된 로컬 이미지를 `read_file`로 시각 검수한 뒤, Cloudinary MCP `upload-asset`으로 `folder: targetFolder`, `public_id: targetPublicId`, `overwrite: true` 업로드.
  4. `postPath` 및 `pairedPostPaths`의 `thumbnail`을 `https://res.cloudinary.com/doal3ofyr/image/upload/w_1200,q_auto,f_jpg/{반환된_public_id}`로 교체.
  5. 교체가 완료된 항목을 `src/data/fallback-images.json`의 `items`에서 제거하고 `pnpm check:fallbacks --strict`와 `pnpm build`로 마무리 검증.

### ③ 네트워크 제한 / 오프라인 폴백
네트워크 제한 등으로 Cloudinary 업로드를 수행할 수 없는 예외적인 상황에서만 로컬 `public/images/posts/{연도}/{slug}-thumbnail.{ext}` 복사를 폴백으로 사용하거나, 사용자가 직접 외부 툴로 생성하길 원할 때 구조화된 프롬프트를 제공합니다.
