# 후속 포스트 기획 — 특별관 좌석 / 개발자 후원 / 터미널·다운로더 / 금융 지표 / 코딩 에이전트 / 컨택리스·항공기 좌석

> **최초 작성**: 2026-07-20～07-22 (GSC·GA4 초기 유입 분석 기반)
>
> **최신 업데이트**: **2026-12-06** — 최근 28일 **GA4**(`2026-11-08 – 12-05`, 전체 활성 사용자 3,728명 `+127.6%` · 4,753 PV `+138.0%` / 한국 실사용자 2,774명 `+132.1%` · 3,766 PV) · **AdSense**(`₩2,183`, 페이지 RPM `₩458`) · **GSC**(`2026-11-06 – 12-03`, 1,181클릭 / 25,869노출 · CTR 4.6% · 평균 7.9위) 및 **네이버 웹마스터 도구 콘텐츠 확산(`2026-12-05`, `genrank.com` 신규 유입으로 외부 링크 2곳 → 4곳 확대)** 분석을 반영함.
>
> **부분 업데이트 (2026-12-13)**: **유튜브 다운로더 클러스터 전수 감사(GA4 90일/28일 + GSC 쿼리 + 실시간 URL 색인 검사)** 결과를 3번 섹션에 반영하고, **1순위 개편(`mac-youtube-downloader-free-apps.mdx`)**과 **1순위 신규(`youtube-download-iphone-android-apps-guide.mdx`)**를 완료함.

### 채널별 검색 유입 & 수익 스냅샷 (2026년 12월 초 기준)

| 채널 | 기간 | 핵심 지표 | 평균 CTR / 순위 / 단가 | 핵심 특징 |
| :--- | :--- | :--- | :--- | :--- |
| **GA4 (전체 / AdSense)** | `11.08 – 12.05` (28일) | **3,728명** / **4,753 PV** | 수익 **₩2,183** · RPM **₩458** | 광고 노출 4,721회 · 클릭 37회(CTR 0.78% · eCPM ₩462), 한국 사용자 비중 74.4%(2,774명) |
| **Google (GSC)** | `11.06 – 12.03` (28일) | **1,181클릭** / 25,869노출 | CTR **4.6%** · 평균 **7.9위** | 386개 포스트 인덱싱 · 1,074개 쿼리 유입, 특별관·개발자 후원·금융 지표 고른 상위권 유지 |
| **Naver (GA4 유입 기준)** | `11.08 – 12.05` (28일) | **1,656세션** (`m.search` 1,243 + `organic` 413) | 참여율 61.9%～69.5% | GA4 세션 기준 구글(`1,285세션`) 추월. *(직전 서치어드바이저 `10.26 – 11.24`: 약 930클릭 / 7만 노출 · CTR 1.3%)* |
| **AI 검색 / GEO (GA4)** | `11.08 – 12.05` (28일) | **88세션** *(28일～오늘 90세션)* | ChatGPT 참여율 **62.3%** · Gemini **66.7%** | `chatgpt.com` 77세션(월수플 22 · 용아맥 17 · 코돌비/남돌비 14 · 대한항공 3 등) · `gemini` 9 · `perplexity` 2 |
| **Naver 콘텐츠 확산** | `12.05` 기준 (90일) | 외부 링크 **4곳** (`2 → 4` 증가) | `github.com` 91 · `tistory.com` 56 · **`genrank.com` 4** | 스팸 백링크 0건. AI 가시성 지수 `genrank.com`에 AI 답변 출처로 4건 신규 인용되며 GEO 효과 실증 |

---

## 1. 특별관 좌석 명당 시리즈 (`culture` — 현재 블로그 최대 트래픽 필러)

### 현재 상태 (2026-12-06 기준)

| 구분 | 포스트 | 경로 | 최근 성과 / 상태 |
| :--- | :--- | :--- | :--- |
| 용아맥 | 용아맥 좌석표·명당 총정리 | `culture/ko/2026/yongamac-seat-map.mdx` | **GA4 1,149뷰(1위, ₩469) · GSC 578클릭 / 9,599노출(CTR 6.0%) · ChatGPT 17 + Perplexity 2세션**. **`11/28` MDX 전환 및 `YongamacSeatMap.astro`·`YongamacScreenCompare.astro`·`(E–P열)` 세부 열 보강 완료** |
| 용산 SCREENX | 용산CGV SCREENX(4관) 좌석 총정리 | `culture/ko/2026/cgv-yongsan-screenx-seat-guide.mdx` | **GA4 676뷰(2위, ₩376 · 광고 클릭 18회) · GSC 108클릭 / 1,872노출(CTR 5.8%) · ChatGPT 5세션**. **`ScreenXSeatMap.astro` 고도화 완료** |
| 월수플 | 월드타워 수퍼플렉스(21관) 좌석 명당 총정리 | `culture/ko/2026/worldtower-superplex-seat-guide.mdx` | **GA4 45뷰(체류 126초 · 이탈률 32.1%) · ChatGPT 유입 전체 1위(22세션)** (`WorldtowerSuperplexSeatMap.astro`) |
| 용포디 | 용포디 좌석 명당 총정리 (ULTRA 4DX) | `culture/ko/2026/cgv-yongsan-4dx-seat-guide.mdx` | **GA4 45뷰(체류 75초 · 이탈률 25.6%)** · ChatGPT 3세션 (`Yongsan4dxSeatMap.astro`) |
| 돌비 원리·등급 | 돌비 비전·애트모스 & 오리지널 vs DVA 차이 | `culture/ko/2026/dolby-vision-atmos-cinema-guide.mdx` | **발행 완료** (`돌비시네마 완전 가이드` #1) |
| 코돌비·남돌비 | 코돌비·남돌비 좌석 명당 총정리 | `culture/ko/2026/coex-namyangju-dolby-seat-guide.mdx` | **GA4 37뷰(체류 43초 · 이탈률 41.4%) · ChatGPT 14세션** (`DolbyCinemaSeatMap.astro`) |
| 수도권 레이저 IMAX | 왕아맥·천아맥·광아맥·영아맥 좌석 명당 총정리 | `culture/ko/2026/metro-laser-imax-seat-guide.mdx` | **GA4 33뷰(체류 182초 · 이탈률 12.9% · 참여율 87.1%) · ChatGPT 6세션** (`MetroLaserImaxSeatMap.astro`) |
| 비수도권 IMAX | 센아맥·울아맥·대구·대전·전주 IMAX 좌석 명당 총정리 | `culture/ko/2026/regional-imax-seat-guide.mdx` | **2026-12-06 발행 완료** (`RegionalImaxSeatMap.astro`, 센텀 GT 1.90:1 · 광주 폐점 대체 순천신대 반영) |
| 특별관 종합 허브 | 국내 영화관 특별관 종류·선택 가이드 | `culture/ko/2026/korea-premium-theater-guide.mdx` | **2026-12-06 발행 완료** (3사 13개 포맷·광음시네마/LED·4D 한계·예매 함정 총정리 허브) |
| 개봉작 연동 | 스파이더맨·듄 파트 3(상영관+복습)·어벤져스 둠스데이·스타워즈 4 | `culture/ko/2026/*-theater-format-guide.mdx` · `dune-part-3-recap-guide.mdx` | **텐트폴 연동 루틴 유지** (`어벤져스 둠스데이` `12/06` 월수플·광음시네마 구분 보강 완료) |

### 기존 글 리프레시 포인트

- **`yongamac-seat-map.mdx` 세부 열 보강 완료 & CTR 추적**: `11/28` 인터랙티브 좌석표와 `E–P열`·`N·O·P열`·`L열 사이드` 보강은 완료됐으나, GSC에서 `"용아맥 좌석표"`(642노출 · 2.5위 · **CTR 1.1%**)와 `"용아맥 좌석배치도"`(196노출 · 2.4위 · **CTR 1.5%**), 그리고 개별 열 갭 쿼리(`g열` 149노출 · `h열 사이드` 75노출 · `o열` 48노출 · `j열` 41노출 · `h열` 40노출 · `k열` 32노출) 노출이 계속 크다. 리뉴얼 이후 검색 스니펫 CTR 반등 추이를 점검하고 필요 시 메타 설명 내 인터랙티브 좌석표 소구를 강조.
- **`coex-namyangju-dolby-seat-guide.mdx` 이탈률 개선**: ChatGPT 유입(14세션) 비중이 높은 반면 GA4 이탈률이 **41.4%**(체류 43초)로 높다. 상단 10초 요약표와 코돌비·남돌비 바로가기 앵커 가독성을 보강해 빠른 이탈을 완화.

### 남은 핵심 공백 & 후속편 아이디어

1. **메가박스 차세대 돌비시네마 & 리클라이너 DVA 확장편 (`하돌비·수돌비·구의 이스트폴`)** — 국내 돌비 물리 면적 1위인 하남스타필드(21.5×11.9m)와 전 좌석 리클라이너로 피케팅이 치열한 구의 이스트폴 DVA·목동 DVA 좌석 가이드.
2. **비수도권 돌비시네마·DVA 명당 가이드 (`대전신세계·대구신세계·청주터미널 DVA`)** — 비수도권 IMAX(`regional-imax-seat-guide.mdx`) 발행에 맞춰 충청·영남권 메가박스 돌비시네마(빵돌비·동돌비)와 청주터미널 전석 리클라이너 DVA 좌석·주차 비교를 짝꿍 포스트로 묶는 옵션 A 2단계 기획.

### 우선순위 제안

수도권과 비수도권 주요 IMAX 좌석 지도가 모두 인터랙티브 컴포넌트로 완성되었으므로, 차기 확장으로는 수도권 수요가 두터운 **1번(하돌비·리클라이너 DVA)** 또는 비수도권 IMAX 가이드와 상호 내부링크 시너지를 낼 **2번(비수도권 돌비시네마·DVA)** 추천.

---

## 2. 개발자 후원 & 수익화 시리즈 (`dev` — `"개발자 후원 시스템"`)

### 현재 상태 (2026-12-06 기준)

| 순서 | 포스트 | 경로 | 최근 성과 / 비고 |
| :---: | :--- | :--- | :--- |
| 1편 | GitHub Sponsors 완전 가이드 | `dev/ko/2026/github-sponsors-setup.mdx` | **GA4 61뷰 · 페이지 RPM ₩949(고단가, ₩58) · GSC 22클릭 / 261노출(5.4위)** · **`12/11` 개인 후원 0% 정책 정정 · 상단 10초 준비물 체크리스트 · `W-8BEN` `Foreign TIN` · `SponsorshipFeeCalculator.astro` · 해요체 통일 (`updatedDate: 2026-12-11`)** |
| 2편 | Ko-fi 사용법과 한국 정산 (vs BMAC) | `dev/ko/2026/buymeacoffee-kofi-developer-sponsorship.mdx` | **GA4 178뷰(3위, 체류 64초 · 이탈률 26.0%, ₩93) · GSC 84클릭 / 1,358노출(4.9위) · Gemini 2 + ChatGPT 1세션** · **`12/11` BMAC(Pro 폐지/`Stripe Express`)·Ko-fi(`Contributor 5% OFF`/Gold $12)·PayPal 4.4% 정정 · `SponsorshipFeeCalculator.astro` · 해요체 통일 (`updatedDate: 2026-12-11`)** |
| 3편 | `[서비스 종료]` 토스·카카오페이 후원 링크 | `dev/ko/2026/toss-kakaopay-developer-sponsorship-korea.mdx` | **GA4 88뷰(이탈률 22.9%, ₩56) · GSC 45클릭 / 362노출(CTR 12.4%, 6.5위)** · **`12/11` 1～5편 전체 브리지 링크 확장 · 해요체 통일 (`updatedDate: 2026-12-11`)** |
| 4편 | Stripe 한국 대안 MoR: Lemon Squeezy vs Paddle vs Polar | `dev/ko/2026/lemon-squeezy-paddle-polar-korea.mdx` | **2026-11-14 발행 완료** (`series_order: 4`, `12/11` 5편 내부링크 보강) |
| 5편 | 블로그 후원 버튼·Ko-fi 위젯 연동(Astro)과 패트리온 한국 정산 비교 | `dev/ko/2026/kofi-widget-patreon-korea-guide.mdx` | **2026-11-24 발행 완료** (`series_order: 5`, `12/11` AdSense 안전 여백 `96px` 정합성 보정) |

### 남은 후속편 아이디어

1. **후원금·해외 정산 수익 종합소득세 신고 실무** — GitHub Sponsors·Ko-fi(PayPal)·Polar/Lemon Squeezy(외화 송금) 정산액의 기타소득 vs 사업소득 구분 및 종합소득세 신고 체크리스트. *(주의: 국세청 공식 가이드라인 및 세무 전문가 기준 교차 검증 필수)*
2. **국내형 소액 후원 대체재 재점검** — 송금 링크 종료 이후 오픈컬렉티브(Open Collective), 도네이션 플랫폼 등 무사업자 개인 개발자가 합법적으로 쓸 수 있는 국내외 신규 수단 모니터링.

---

## 3. macOS 개발환경 · 터미널 · 유튜브 다운로더 · 키보드 클러스터 (`tools` / `dev`)

### 현재 상태 (유튜브 다운로더 클러스터 `2026-12-13` GSC/GA4 정밀 감사 포함)

- **유튜브 다운로더 클러스터 90일(`09.14–12.12`) 성과 & 실시간 색인 진단**:
  - 5편 합산 **713 PV(전체 6.3%)로 전체 AdSense 수익의 10.4%(₩554 / ₩5,350, 평균 RPM ₩777)**를 견인하는 고단가 핵심 클러스터.
  - **`12/06` `YtdlpCommandBuilder.astro` 위젯 투입 ROI 실증**: `yt-dlp-complete-guide` 개편 후 7일간(`12.06–12.12`) 평균 체류시간 **26.4초 → 62.9초(+138%)**, 페이지 RPM **₩473 → ₩1,037(+119%)** 급등.
  - **🚨 긴급 진단 (GSC URL Inspection `12.13`)**: `11/29～11/30` 동시 개편 직후 **특정 도구 심층 가이드 2편만 색인 유지(`PASS`)**하고, **`Stacher+4K+yt-dlp` 유사 구성을 공유한 리스트형 3편은 구글 미색인/탈락**.

| 포스트 | GSC 색인 (`12/13`) | 최근 90일 GA4 (PV / 체류 / 이탈 / RPM) | 최근 90일 GSC (클릭 / 노출 / CTR / 순위) | 상태 및 핵심 병목 |
| :--- | :---: | :--- | :--- | :--- |
| `tools/ko/2026/yt-dlp-complete-guide.mdx` | ✅ **색인됨** (`12/05`) | 231 PV / 30.0초 / 33.2% / ₩510 *(후반 **₩1,037**)* | 90클릭 / 2,784노출 / 3.23% / 9.3위 | `12/06` 대개편 미크롤 상태 · `yt-dlp`(1,344노출 2.4%) 저CTR → **GSC 재크롤 요청 필수** |
| `tools/ko/2026/stacher-usage-guide.mdx` | ✅ **색인됨** (`12/05`) | 144 PV / 40.4초 / 22.7% / **₩1,393** | 8클릭 / 83노출 / 9.64% / 7.8위 | 네이버(78)·Bing(15)·AI(5) 고단가 효자 · 구글 `stacher 7` CTR 0% |
| `dev/ko/2026/mac-youtube-downloader-free-apps.mdx` | 🚨 **미색인** (`12/01` 탈락) | **274 PV** / 23.5초 / 39.0% / ₩653 *(최근 7일 -80%)* | **90클릭 / 1,833노출** / 4.91% / 7.7위 | **`2026-12-13` 1순위 전면 개편 완료** (`Open Video Downloader`·`Parabolic`·Sequoia Gatekeeper·QuickTime 코덱·Deno EJS·Cloudinary 썸네일) → **GSC 색인 복구 요청 필요** |
| `tools/ko/2026/youtube-downloader-mac-free.mdx` | 🚨 **미색인** (`12/03` 탈락) | 63 PV / 22.7초 / 36.5% / ₩896 *(모바일 이탈 **75.0% · 2.2초**)* | 5클릭 / 144노출 *(28d 7노출 붕괴)* | URL(`mac-free`) vs 제목(전 기기 허브) 충돌 + 중복 · **2순위 인터랙티브 허브 개편 예정** |
| `tools/ko/2026/windows-youtube-downloader-free-programs.mdx` | 🚨 **미색인** (미크롤) | 1 PV (`chatgpt.com` 1) | 0클릭 / 0노출 | 발행 14일째 `Discovered - not indexed` → 색인된 형제 글 상중단 내부링크 보강 + **GSC 수동 색인 요청 필요** |

- **유튜브 다운로더 외 macOS · 터미널 · 키보드 강세 자산 (`2026-12-06` 기준)**:
  - `tools/ko/2026/install-homebrew-2026.mdx` (`2026-12-12` **`HomebrewSetupBuilder.astro` + 영문판 동시 리뉴얼 완료**): GA4 118뷰(4위, ₩51) · GSC 76클릭 / 1,105노출(6.3위).
  - `tools/ko/2026/tmux-theme-top5.mdx`: GA4 30뷰(이탈률 48.5%) · GSC 17클릭 / 134노출(CTR 12.7%, 8.2위).
  - `tools/ko/2026/raycast-complete-guide-2026.mdx`: GA4 19뷰(참여율 80.0%) · GSC 13클릭 / 115노출(CTR 11.3%, 9.7위).
  - `tools/ko/2026/ghostty-1-4-guide.mdx`: `2026-11-17` 신규 발행 완료.
  - **키보드 스위치 시리즈 (`11/29` 발행/리뉴얼 완료)**: `dev/ko/2026/mechanical-keyboard-switch-history.mdx`(1편) + `dev/ko/2026/mechanical-keyboard-switch-guide-coding.mdx`(2편, `KeyboardSwitchFinder.astro` 탑재).
  - **근접/고단가 참고**: `tools/ko/2026/karabiner-elements-guide-1.mdx`(286노출 · 8.1위 · 10클릭, `12/11` 리뉴얼 완료), `tools/ko/2026/fnm-fast-node-manager.md`(275노출 · 7.5위 · 7클릭), `tools/ko/2026/telegram-bot-token-chat-id-guide.mdx`(12뷰 · 수익 ₩33.7 · 참고 RPM ₩2,807).

### 유튜브 다운로더 클러스터 개편 · 신규 로드맵 (`2026-12-13`)

#### ① 기존 포스트 개편 우선순위
1. **[완료 `12/13`] `dev/ko/2026/mac-youtube-downloader-free-apps.mdx` (1순위 — 색인 복구 + Mac 전용 심층화)**: 비-Mac 검색 의도 즉시 분기 + `Stacher 7`·`Open Video Downloader`(Rust Tauri/공증)·`Parabolic`(`2026.4+` macOS 올인원 번들)·`MacYTDL`·`4K Video Downloader+` 기술 매트릭스 + Sequoia/Tahoe Gatekeeper 변경점·QuickTime H.264/Deno EJS 해결법 + Cloudinary 썸네일 & `updatedDate: 2026-12-13` 반영. *(다음 액션: GSC 수동 색인 요청)*
2. **`tools/ko/2026/youtube-downloader-mac-free.mdx` (2순위 — 중복 제거 + 모바일 이탈 75% 방어)**: 긴 중복 비교 문단을 압축하고 스크롤 0초 상단에 인터랙티브 **`YoutubeDownloaderFinder.astro`**(기기 × 목적 × 설치 여부 → 최적 1개 도구 추천) 탑재.
3. **`tools/ko/2026/yt-dlp-complete-guide.mdx` (3순위 — 재크롤 + 저CTR 돌파)**: `12/06` 개편분 GSC 수동 재크롤 요청 + `yt-dlp`(1,344노출 2.4%)·`yt-dlp 설치`·`yt-dlp mp3` 타격형 제목 미세 조정 + `YtdlpCommandBuilder` GA4 커스텀 이벤트(`ytdlp_copy`) 계측.
4. **`tools/ko/2026/stacher-usage-guide.mdx` (4순위 — 최고 RPM ₩1,393 구글 확장)**: 프로필·FFmpeg 경로·쿠키 연동 UI/SVG 도식 2～3종 + `stacher 7`·무료 한도·403 오류 FAQ 보강 + 맞춤 썸네일 교체.
5. **`tools/ko/2026/windows-youtube-downloader-free-programs.mdx` (5순위 — 미색인 해소)**: 색인된 `yt-dlp`·`stacher` 본문 상중단 내부링크 연결 강화 + Stacher/4K 중복 설명 축소 및 `Parabolic` vs `ytDownloader`·`winget`·그리드 제거 차별화 + GSC 수동 색인 요청.

#### ② 신규 포스트 추가 우선순위 (GSC 공백 + 정책 안전 + 고RPM)
1. **[완료 `12/13`] `tools/ko/2026/youtube-download-iphone-android-apps-guide.mdx` (1순위 — 모바일 공백 1,100+노출 흡수, `series_order: 5`)**: 스토어 가짜 앱 정책(Play/App Store 5.2.3) + Android `YTDLnis`(`v1.9.1.1`) vs `Seal`(`v1.13.1` 360p/JS 한계) + iOS Brave Playlist 종료 팩트체크 & `LocalSend`/`AirDrop`+`VLC` vs `a-Shell`(`yt-dlp-apple-webkit-jsi` 한계) 정직 가이드.
2. **`yt-dlp-complete-guide.en.mdx` & `stacher-usage-guide.en.mdx` (2순위 — 고단가 영문판 확장)**: `YtdlpCommandBuilder.astro` `lang="en"` 지원 추가 후 Deno EJS · PO Token · QuickTime 호환성 영문 딥다이브 동시 발행.
3. **`yt-dlp` 403 Forbidden · PO Token · 코덱 무음 오류 완전 해결집 (`tools`, 3순위)**: `bgutil-ytdlp-pot-provider`·`Sign in to confirm`·쿠키 DB 잠금·QuickTime H.264 1:1 트러블슈팅 전용편으로 본편 Top 3 견인.
4. **유튜브 자막·음원 추출 → AI 요약·학습 노트 자동화 워크플로 (`tools`/`dev`, 4순위)**: `--skip-download --write-auto-subs` + NotebookLM/Whisper/Obsidian 결합으로 저작권·스팸 리스크 회피 + GEO(AI 검색) 인용 극대화.
5. **맥북 유튜브 앱 설치법 & 쾌적 시청 세팅 가이드 (`tools`, 5순위)**: Safari 'Dock에 추가' 웹앱·Chrome PWA·PiP 단축키로 `맥 유튜브 앱` 검색 의도 완전 분리.

### 기타 macOS 클러스터 백로그
- **tmux 테마 후속편 (Catppuccin v2 단독 딥다이브 또는 Ghostty + tmux + Starship 팔레트 통일 가이드)** — CTR 12.7%로 검증된 `tmux-theme-top5.mdx`의 내부링크 시너지 확장 및 이탈률(48.5%) 개선.
- **`fnm` 스니펫 고도화** — 275노출(7.5위, 699노출 8.9위 확장) 근접 키워드 CTR 개선을 위한 실전 설정 예제·트러블슈팅 보강.

---

## 4. 미국 주식 시장 지표 & 시뮬레이터 시리즈 (`money`)

### 현재 상태 (2026-12-06 기준)

- **신규 발행·보강 완료 (`12/02～12/10`)**:
  - `money/ko/2026/warren-buffett-60-years-legacy-berkshire.mdx` (`2026-12-02`, `"워런 버핏의 유산"` 1편)
  - `money/ko/2026/buffett-indicator-guide.mdx` (영문판 `money/en/2026/buffett-indicator-guide.mdx` 동시 발행, `2026-12-02`, `"워런 버핏의 유산"` 2편, `BuffettIndicatorCalculator.astro` 탑재)
  - `money/ko/2026/13f-sec-top10-investors-guide.mdx` (`2026-12-04` 리프레시 완료)
  - `money/ko/2026/buy-in-fear-backtest-guide.mdx` (`2026-12-10` 신규 발행 완료, `FearBuyBacktestExplorer.astro` 탑재 — FRED·Cboe·CNN 6년·10년 실전 백테스트 및 4대 폭락장 분할 주기 비교)
- **고단가 핵심 자산 정비 완료 (`2026-12-09`)**:
  - `money/ko/2026/fear-greed-index-guide.mdx` (`FearGreedCalculator.astro`): GA4 **35뷰(28일)·50뷰(90일) · 페이지 RPM ₩1,314(28일)** · GSC **1,669노출(28일)/5,017노출(90일)** 핵심 노출 자산. 네이버 유입 체류 11.7초·외부 이탈률과 `form_start` 저조(3%) 병목을 해소하기 위해 `scripts/fetch-market-sentiment.mjs` + `.github/workflows/update-prices.yml`로 `public/data/market-sentiment.json` 평일 일간 자동 수집 파이프라인을 구축하고, 계산기 상단에 **CNN 공식 최신 점수·전일/1주/1달/1년 추세·VIX/VXN/크립토 칩·접이식 7대 지표 스냅샷**을 탑재. Title/Description(`보는 법`·`나스닥 VXN` 보강), 2026년 3월(6점)·11월(11점) 기록, VXN 비교 섹션, FAQ·참고자료 보강 완료 (`updatedDate: 2026-12-09`).
    - **`2026-12-14` 5일차(`12/10–12/14`) 리프레시 추적 및 보강 반영**: GSC URL Inspection 결과 `fear-greed-index-guide` 마지막 크롤링 `12/05`, `vix-index-guide` `11/22`, `buy-in-fear-backtest-guide` 미색인(`Discovered - currently not indexed`)으로 확인되어 **3건 GSC 수동 색인 요청 필요**. GA4(`12/10–12/14`, 5일)는 `4 PV`(직전 5일 `1 PV`), AdSense `₩14.61`(노출 8회, PV당 `1.0→2.0회`), 네이버 모바일 2세션 이탈률 `0%`(평균 참여 `14.0초`) 기록. `FearGreedCalculator.astro` GA4 커스텀 이벤트(`fg_interact`·`fg_indicators_toggle`·`fg_cnn_outbound`) 추가 및 `update-prices.yml` cron `47 22` 분산 적용 완료 — 재크롤 후 2주차(`12/28` 전후) CTR·체류 재점검 예정.
- **기타 구축 자산**: `money/ko/2026/vix-index-guide.mdx`(`VixCalculator.astro`, **2026-12-09 `market-sentiment.json` Cboe 공식 VIX/VXN 종가 자동 연동 및 2026.11 장중 40.03/종가 35.89 기록·제목·참고자료 정비 완료**), `money/ko/2026/house-vs-stock-investment-simulation.mdx`(`HouseVsStockCalculator.astro`, **2026-12-10 현행 세제·수식 교정 및 인터랙티브 시뮬레이터 탑재 전면 리프레시 완료**).

### 남은 후속편 아이디어

1. **미국 장단기 금리차(10Y-2Y) · 풋/콜 비율 실전 판독 가이드** — `FearGreedCalculator`·`VixCalculator`·`BuffettIndicatorCalculator`에 이은 **"공식 실시간 확인 링크 + 10초 구간 판별표 + 인터랙티브 계산기"** 포맷 확장(버핏 지수는 완료됨).
2. **분기별 13F 정기 연재 (`series: "월가 전설들의 13F 투자 일지"`)** — SEC 13F 분기 마감 직후 워런 버핏·스탠리 드러켄밀러 등 포트폴리오 변동 업데이트 지속.

---

## 5. 코딩 에이전트 & 백엔드·AI 실무 시리즈 (`dev` / `tools`)

### 현재 상태 (2026-12-06 기준)

- **AI 모델 비교 & 비용 계산기 라인업**:
  - `dev/ko/2026/coding-agent-warring-states.mdx` (`2026-08-19`), `dev/ko/2026/gemini-4-argon-google-ai-strategy.mdx` (`2026-10-21`), `dev/ko/2026/coding-ai-model-selection-guide.mdx` (`2026-11-16`), `dev/ko/2026/gemini-4-model-selection-guide.mdx` (`2026-11-20`)
  - **`dev/ko/2026/ai-subscription-vs-api-calculator.mdx` (`2026-11-28` 발행 완료, `AiCostCalculator.astro`)** — 코딩 에이전트·LLM 구독 vs API 종량제 손익분기점 시뮬레이터.
- **백엔드 · 아키텍처 실무 시리즈 (`11/25～12/06` 집중 발행 완료)**:
  - **`Spring Boot 4 실전 베이스캠프` 시리즈**: `spring-boot-4-basecamp-prologue.mdx`부터 `spring-boot-4-production-security-hardening.mdx`(`2026-12-06`, 12편) 및 `quantum-rsa-pqc-spring-boot.mdx`까지 완주.
  - **`MSA` 데이터베이스 시리즈**: `msa-nosql-mongodb-dynamodb-opensearch.mdx`, `msa-redis-valkey-session-lock.mdx`, `cloud-provider-selection-guide.mdx` 발행 완료.
- **영문 GSC 급증 신호 (`/en/tools/claude-code-guest-pass/`)**:
  - `tools/en/2026/claude-code-guest-pass.mdx` 관련 영문 쿼리 노출이 급증 중: `"claude code guest pass" referral link`(62노출 · 10.5위), `claude.ai/referral guest pass`(58노출 · 6.8위), `claude code guest pass link twitter`(24노출 · 6.7위) 등 **합산 144노출 이상** 발생(ChatGPT 유입도 1세션 확인).
  - **리프레시 포인트**: 현재 6～10위권이나 클릭 0건이므로, 영문 포스트 Title/Description과 상단에 게스트 패스 사용 조건·만료/리퍼럴 FAQ를 선명히 보강해 1페이지 Top 3 클릭 전환 유도.

### 남은 후속편 아이디어

1. **서브에이전트 · 멀티 에이전트 워크플로 & MCP 실전 세팅기** — 단순 모델 스펙 비교를 넘어, 이 블로그(`blog-astro-eone`)에서 실제로 굴리고 있는 리서처·라이터·리뷰어 서브에이전트 파이프라인과 GA4·Cloudinary MCP 연동 노하우를 공개하는 실무형 딥다이브.
2. **신규 프론티어 모델 출시 즉시 비교 루틴 유지** — 사극 네이밍 계보 및 모델 선택 가이드 업데이트 지속.

---

## 6. 신흥 고단가·트래픽 클러스터 (`life` / `culture`)

### ① 컨택리스 · 결제 시리즈 (`life`, `"TAP TO PAY: 결제의 새로운 표준"`)

- **현재 상태**:
  - 1편 `life/ko/2026/contactless-card-korea.mdx` (`11/25` 리프레시): **GA4 78뷰(9위) · 체류 102초 · 페이지 RPM ₩981(고단가 5위, ₩76.5) · GSC 217노출(7.7위, CTR 3.2%)**.
  - 2편 `life/ko/2026/korea-open-loop-apple-pay-tmoney-guide.mdx` (오픈루프·애플페이 티머니·모두의 카드) & 3편 `life/ko/2026/overseas-contactless-travel-card-dcc-guide.mdx` (`11/25` 발행, 트래블카드 3종 비교·DCC·중복결제 방어) **발행 완료**.
- **리프레시 & 후속 기회**:
  - `contactless-card-korea.mdx`의 높은 RPM(₩981)과 체류(102초)에 비해 GSC CTR이 `3.2%`(7.7위)에 머무르므로, 상단 스니펫·메타 설명 보강으로 1페이지 상위 도약 유도.
  - **후속편 아이디어**: 국내 애플페이 교통카드·서울 지하철/광역버스 오픈루프 상용화 팩트 업데이트, 또는 일본·동남아 현지 교통카드(모바일 Suica/ICOCA, Grab·QR 결제 vs 컨택리스) 실전 가이드.

### ② 항공기 좌석 & 여행 지도 시리즈 (`culture`)

- **현재 상태**:
  - `culture/ko/2026/airplane-seat-selection-aerolopa-guide.mdx` (`11/28`, 1편 AeroLOPA 판독법)
  - `culture/ko/2026/korean-air-longhaul-seat-guide.mdx` (`11/28`, 2편 `KoreanAirLonghaulSeatMap.astro` 탑재 — **발행 직후 ChatGPT 3세션 유입 시작**)
  - `culture/ko/2026/korean-lcc-b737-a321-seat-guide.mdx` (`11/28`, 3편 `KoreanLccSeatMap.astro` 탑재)
  - `culture/ko/2026/tokyo-3n4d-itinerary-hotel-guide.mdx` (`11/26`, `TripMap.astro` 인터랙티브 동선 지도 탑재)
  - `"일본 가족 여행 완전 가이드"` **1～2편 완료 (`2026-12-11`)**: `japan-family-travel-guide.mdx`(1편, `JapanFamilyTripFinder.astro` 탑재·2026.11 면세/숙박세/2027 캘린더 정비) + `japan-winter-family-travel-cities.mdx`(2편, `JapanWinterBudgetPlanner.astro`·`TripMap.astro`·`Chart.astro` 탑재·820원대 엔저 겨울방학 추천 도시 TOP 6)
- **후속편 아이디어**:
  - **아시아나 주요 기재(A350·A380) 좌석 명당 가이드** (`KoreanAirLonghaulSeatMap` 패턴 재사용)
  - **오사카·후쿠오카 3박 4일 `TripMap` 일정·숙소 권역 가이드** (도쿄 가이드의 인터랙티브 지도 포맷 확장)

### ③ 개별 고단가·리프레시 주목 대상

- **`life/ko/2026/apple-watch-activity-rings-guide.mdx`**: **`2026-12-13` 완료** (기존 GA4 28일 74 PV · 이탈률 42.5% · 네이버 모바일 45.3%) — 상단 10초 요약표(측정 기준·핵심 경로), watchOS/iOS 실제 메뉴 경로 정정(`목표 변경` → `일일 목표 변경` → `일정`, 링별 `목표 편집`, `링 일시 정지` 최대 90일, `Watch` 앱 `일어서기 알림`), **`ActivityRingGoalCalculator.astro`** 탑재(`updatedDate: 2026-12-13`) 및 2편 **`apple-watch-exercise-ring-calibration-guide.mdx`**(`"애플워치 활동링 완전 가이드"` 시리즈) 신규 연계 발행.
- **`culture/ko/2024이전/band-of-brothers-casts.mdx`**: **GA4 56뷰 · 체류 184초 · 페이지 RPM ₩1,385(고단가 3위, ₩77.6)**. `2026-12-08` `.mdx` 전환 및 `EasyCompanyExplorer`·`TripMap`·고증 팩트체크·《더 퍼시픽》/《마스터스 오브 디 에어》 내부링크 확장 완료.
- **`dev/ko/2026/why-apple-named-after-fruit-logo-origin.mdx`**: **GA4 30뷰 · 체류 258초(세션당 체류) · 페이지 RPM ₩1,106(고단가 4위)**. `AppleLogoExplorer.astro` 등 인터랙티브 시계열 포맷이 장기 체류·고단가에 주효.
- **`culture/ko/2026/star-wars-4-rerelease-guide.mdx`**: GSC `"스타워즈 4"` **143노출 · 2.1위**, `"스타워즈4"` **112노출 · 2.2위**로 최상단에 노출되나 **CTR 0%**. 재개봉 한국 일정·상영관 정보 유무에 따라 제목/설명 차별화 검토.

---

## 7. 채널 다변화 · GEO(AI 검색) · 백링크 & 수익(RPM) 전략 메모

- **네이버가 GA4 세션 기준 구글을 추월하며 양대 엔진 균형 완성**: 10월 말 이후 급성장한 네이버 유입이 최근 28일 **GA4 1,656세션**(`m.search.naver.com` 1,243 + `naver / organic` 413)을 기록해 구글 organic(`1,285세션`)을 앞질렀다. 좌석 배치도 세부 열·개발자 후원·macOS 유틸리티처럼 레퍼런스 밀도가 높은 주제가 양대 검색엔진 모두에서 통하고 있다.
- **콘텐츠 확산(`2026-12-05`) & GEO(AI 검색) 인용 실증**:
  - 네이버 웹마스터 도구 기준 콘텐츠를 링크한 외부 웹 페이지가 **2곳 → 4곳**으로 늘었다(`github.com` 91 · `tistory.com` 56 · **`genrank.com` 4**, 스팸 백링크 0건).
  - 특히 AI 가시성 지수 플랫폼인 `genrank.com`에 **AI 답변 출처로 4건 신규 인용**됐고, GA4 기준 실제 생성형 AI 유입도 28일간 **88세션**(`chatgpt.com` 77 · `gemini.google.com` 9 · `perplexity` 2, 당일 포함 약 90세션)으로 뚜렷하다. 월수플(22세션)·용아맥(17)·코돌비/남돌비(14)·대한항공 좌석(3) 등 **비교·추천형 가이드 + 상단 요약표·1차 출처** 조합이 AI 인용 채택률을 끌어올리고 있다.
- **GenRank 질문 순위 기반 GEO 소재 발굴 루틴**:
  1. **질문 순위 필터링**: `genrank.com` 질문 순위에서 블로그 강점 섹션(`tools`/`dev`/`money`/`culture`/`life`)과 맞닿은 **비교·추천형 질문**("○○ vs △△", "□□ 추천")을 탐색한다.
  2. **빈집 출처 선별**: AI 답변이 현재 인용하고 있는 출처가 오래된 포스트·단순 홍보글·부실한 블로그 위주인 질문을 우선 타깃으로 잡는다.
  3. **교차 검증 & 구조화**: 네이버·구글 실제 검색 의도와 교차 검증해 허수 프롬프트를 걸러낸 뒤, AI가 답변 시 반복 인용하는 판단 기준(가격·스펙·추천 대상)을 **상단 요약표 + H2/H3 비교표 + 1차 출처 링크**로 설계해 백로그에 편입한다.
- **AdSense RPM 기반 우선순위 원칙**: 전체 페이지 평균 RPM(`₩458`) 대비 **2～3배 높은 고단가 클러스터**(`stacher` ₩1,477 · `공포탐욕지수` ₩1,396 · `밴드오브브라더스` ₩1,385 · `애플 로고` ₩1,106 · `컨택리스` ₩981 · `GitHub Sponsors` ₩949 · `유튜브 다운로더` ₩776～₩796)의 **저클릭/고이탈 글 CTR 리프레시(`fear-greed-index-guide.mdx`, `contactless-card-korea.mdx`)** 및 **후속편 확장**을 신규 기획 최우선 순위로 둔다.

---

## 8. 과거 포스트 리프레시 · 인터랙티브 컴포넌트 고도화 백로그 (2026-12-06 전수 분석)

최근 90일 GA4 데이터(PV · 체류시간 · 이탈률 · AdSense RPM)와 전체 한글 포스트 387편의 분량·컴포넌트 적용 현황을 교차 점검해, **내용 보강 + 전용 인터랙티브 위젯 추가 후 `updatedDate` 재발행 시 ROI가 큰 후보**를 3개 티어로 정리했다.

### Tier 1 — 최우선 TOP 5 (즉각 트래픽·RPM 파급력 최상)

| 순위 | 포스트 / 경로 | 최근 90일 GA4 · 현재 상태 | 보강 & 인터랙티브 컴포넌트 계획 | 진행 상태 |
| :---: | :--- | :--- | :--- | :---: |
| **1** | `tools/ko/2026/yt-dlp-complete-guide.mdx` | **231 PV(전체 5위)** · 체류 **34초** · RPM ₩608 · `Alert`만 사용 | **`YtdlpCommandBuilder.astro`**(화질·MP3/M4A·자막·구간 자르기·브라우저 쿠키 403 우회 명령어 실시간 생성·해설·원클릭 복사) + `GitHubRepoCard` + `LinkInline` + Deno EJS·PO Token 403 해결 & QuickTime 호환 MP4 가이드 전면 보강 (`updatedDate: 2026-12-06`) | **완료 (`12/06`)** |
| **2** | `dev/ko/2026/buymeacoffee-kofi-developer-sponsorship.mdx` & `github-sponsors-setup.mdx` | **441 PV(3위)** · 3,652자 / **139 PV(8위)** · 최근 28일 **RPM ₩949** · 체류 **26초** | **`SponsorshipFeeCalculator.astro`**(후원·멤버십·MoR 3모드 × 4프리셋 원화 실수령액 비교) + BMAC·Ko-fi·GitHub Sponsors 팩트 정정, 1～3편 해요체 통일·상단 체크리스트·1～5편 내부링크 정비 (`updatedDate: 2026-12-11`) | **완료 (`12/11`)** |
| **3** | `money/ko/2026/house-vs-stock-investment-simulation.mdx` | 23 PV · 체류 72초 · **RPM ₩984** · 정적 `Chart`만 사용 | **`HouseVsStockCalculator.astro`**: 5대 프리셋(서울 15억 동급월세·다운사이징·전세 / 수도권 10억·5억) · 세전/세후(해외직투 22%·절세혼합 9.9% vs 1주택 12억 비과세·장특공제 80%) · 직장/지역 건보 · 10～30년 · 6·27 주담대 6억 한도 경고 · 2탭 SVG 차트 + 폐지된 금투세/수학 오류 교정 (`updatedDate: 2026-12-10`) | **완료 (`12/10`)** |
| **4** | `culture/ko/2024이전/band-of-brothers-casts.mdx` | **77 PV** · 체류 **179초** · **RPM ₩1,197**(최근 28일 **₩1,385**) · 2022년 `.md` | `.mdx` 전환 + `MovieCard`·`PersonInline`·`BookCard`·`YouTubeEmbed` + **`TripMap`**(토코아→올드본→업오터리→브레쿠르 마너→카랑탕→아인트호벤→오펜스→바스토뉴→포이→아그노→카우페링→독수리 요새 12거점) + **`EasyCompanyExplorer`**(61인 인물/에피소드 탐색기), 4대 고증 팩트체크·후속작 내부링크 연결 (`updatedDate: 2026-12-08`) | **완료 (`12/08`)** |
| **5** | `life/ko/2024이전/long-term-sleep-ev-battery.mdx` | **28 PV** · **RPM ₩1,251** · 기존 2024년 `.md`(772자) | **`EvParkDrainSimulator.astro`**(차종·대기모드·기간·SOC·환경별 소모량 및 12V 위험도 진단) + `ImageRow`·`Chart`·제조사 매뉴얼 비교·체크리스트 전면 보강 (`updatedDate: 2026-12-06`) | **완료 (`12/06`)** |

### Tier 2 — 중기 확장 TOP 5 (검색 허브 · 북마크형 도구 전환)

1. **`tools/ko/2026/install-homebrew-2026.mdx`** (**`2026-12-12` 완료**, 영문 `install-homebrew-2026.en.mdx` 동시 발행 · 기존 225 PV / 전체 6위 · 블로그 최다 내부링크 허브): `.mdx` 전환 + **`HomebrewSetupBuilder.astro`**(Mac 칩셋 `Apple Silicon M1–M6`/`Intel x86_64` × 셸 `zsh`/`bash`/`fish` × `install.sh`/`Homebrew.pkg` × 스타터 패키지 원클릭 설치·PATH 명령어 생성기) + Homebrew 5.0～7.0(`BrewUI` `homebrew-app` · `brew vulns` · Intel Tier 3/2027.09 종료 예고) + `brew doctor` 트러블슈팅 5종 + 추천 Cask/CLI `AppCard` 6종(`AppCard.astro` 한/영 자동 전환 및 자기 순환 링크 숨김) + 형제 글(`tmux-theme-top5.en.mdx`·`mac-clipboard-manager-apps.en.mdx`·`mac-window-manager-apps.en.mdx`·`macos-tahoe-dev-setup.mdx`) 내부링크 정비 (`updatedDate: 2026-12-12`).
2. **`life/ko/2026/apple-watch-activity-rings-guide.mdx`** (**`2026-12-13` 완료** · 기존 85 PV / 전체 11위, 최근 28일 74 PV · 이탈률 **42.5%**): 상단 **10초 설정 경로 요약표** · UI 경로 전면 교정(`일일 목표 변경 → 일정` · `링 일시 정지` 최대 90일 · `Watch` 앱 `일어서기 알림`) + **`ActivityRingGoalCalculator.astro`**(체중·활동량 기반 움직이기 kcal 목표 계산기 + 주말 20% 완화 스케줄) 탑재(`updatedDate: 2026-12-13`) 및 후속 2편 **`life/ko/2026/apple-watch-exercise-ring-calibration-guide.mdx`**(`"애플워치 활동링 완전 가이드"` 시리즈, 운동링 판정 SVG 도식·5대 원인·20분 야외 보정·`기타(Other)` 규칙·총 칼로리 `총계` 안내) 동시 발행.
3. **`money/ko/2026/us-stock-trading-time.mdx`** (1,506자 · 제목 `(2026년 1월 기준)` · `ClockChart`만 사용): 금융 고단가 글의 핵심 허브. **실시간 미국 증시 개장 상태 & 서머타임(EDT/EST) 토글 위젯** + 2026–2027 휴장일·증권사별 주간거래 시간표 보강.
4. **`dev/ko/2026/what-is-cidr.mdx` & `cidr-calculation-tips.mdx`** (각 2,081자 · 2,664자): **`CidrCalculator.astro`**(IP/프리픽스 슬라이더 → 32비트 이진수 마스크 시각화, 네트워크·브로드캐스트·가용 호스트 및 **AWS VPC 예약 5 IP** 자동 차감).
5. **`culture/ko/2026/classic-board-games-still-fun.mdx`** (`RPM ₩738 · affiliate: true`) & **`life/ko/2026/walstad-aquarium-setup.mdx`** (28 PV · **RPM ₩1,085**, 시리즈·영문 합산 113 PV): 보드게임 28선은 **인원·난이도·장르 필터 파인더**(+2026 SdJ 반영)로 `CoupangProductCard` 전환 보강, 왈스타드는 **어항 규격별 토양·모래 캡핑 용량 계산기** 추가.

### Quick Wins — 경량 리프레시 후보

- **`tools/ko/2026/karabiner-elements-guide-1.mdx` & `karabiner-elements-guide-2.mdx`** (33 PV · GSC 286노출 8.1위): **`2026-12-11` 완료** (`AppCard` + `GitHubRepoCard` + **`KarabinerRuleBuilder.astro`** 6종 프리셋 JSON 룰 생성기 탑재 · v16.x `Driver Extension`/`Karabiner-Core-Service` 손쉬운 사용 권한 최신화 · 1편 `Home`/`End` Simple Modifications 오류 & 2편 `F18` 단축키 미등록/`₩→백틱` JSON(`left_option`·`optional: ["caps_lock"]`) 버그 교정 · 1～2편 해요체 통일 · `updatedDate: 2026-12-11`).
- **`life/ko/2026/world-university-rankings-2026.mdx`** (28 PV · 체류 80초 · **RPM ₩1,300**): **`2026-12-11` 완료** (`src/data/world-universities-2027.ts` QS 2027 공식 Top 50 · **`WorldUniversityExplorer.astro`** 권역/학비/전공 필터·정렬·중국 본토 제외 토글 탑재 · 상위 15개교 팩트 전면 교정 · ETH 3배/TUM 비EU/도쿄대 20% 학비 인상 & 하버드·MIT $200k 장학금 최신화 · 취소선 수정 · `updatedDate: 2026-12-11`).
- **`culture/ko/2026/japan-family-travel-guide.mdx`** (16.5k자): **`2026-12-11` 완료** — 정적 Mermaid 흐름도를 **`JapanFamilyTripFinder.astro`**(1～12월 출발 월 × 4대 가족 구성원 × 3대 스타일 추천 위젯)로 고도화하고, JMA 1991～2020 후쿠오카·나하·태풍 접근 수 교정, 다테야마 전기버스/USJ 동키콩/오키나와 정글리아/디즈니씨 DPA, 2026.11 면세 공항 리펀드·지자체 숙박세·2027 설연휴/골든위크·노조미(1～2호차) 팩트 반영, `"일본 가족 여행 완전 가이드"` 1편 편입 + 2편(`japan-winter-family-travel-cities.mdx`, 겨울방학 6대 도시 엔저 예산 플래너) 신규 연계 (`updatedDate: 2026-12-11`).
- **`money/ko/2026/fear-greed-index-guide.mdx`** & **`vix-index-guide.mdx`**: **`2026-12-09` 완료** (`market-sentiment.json` 일간 자동 수집 연동 · 최신 스냅샷 바 · Title/Description/나스닥 VXN·2026.11 급락 데이터·FAQ/참고자료 보강). **`12/14` 5일차 추적(`4 PV`, AdSense 노출 `1.0→2.0회`, 네이버 모바일 이탈률 `0%`) 및 `FearGreedCalculator.astro` GA4 커스텀 이벤트(`fg_interact`·`fg_indicators_toggle`·`fg_cnn_outbound`)·`update-prices.yml` cron(`47 22`) 보강 반영** — `fear-greed`·`vix`·`buy-in-fear` 3건 GSC 수동 색인 요청 후 2주차(`12/28` 전후) CTR·체류 재점검 예정.
- **`dev/ko/2026/mac-youtube-downloader-free-apps.mdx`** (**`2026-12-13` 완료**, 90일 274 PV · `12/01` GSC 색인 탈락 긴급 복구 개편): 비-Mac 검색 의도 즉시 분기 + `Stacher 7`·`Open Video Downloader`(Rust Tauri/공증)·`Parabolic`(macOS `arm64` 올인원 번들)·`MacYTDL`·`4K Video Downloader+` 기술 매트릭스 + Sequoia/Tahoe Gatekeeper 변경(`확인 없이 열기` / `xattr`) + QuickTime H.264/Deno EJS 해결법 + Cloudinary 썸네일 & `updatedDate: 2026-12-13` 반영 + 모바일 신규 가이드(`tools/ko/2026/youtube-download-iphone-android-apps-guide.mdx`, `series_order: 5`) 동시 발행.
