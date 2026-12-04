/**
 * 검색 모달 1열에 노출할 쿠팡 파트너스 키워드 매칭 광고 목록.
 *
 * [항목 추가/관리 방법]
 * - 새 상품 추가: SEARCH_ADS 배열에 객체를 추가하고, 직접 발급받은 쿠팡 파트너스 단축 링크(https://link.coupang.com/a/...)를 href에 입력합니다.
 *   (※ 쿠팡 검색 API 호출 한도 보호를 위해 실시간 API 조회 대신 정적 href만 사용합니다.)
 * - 키워드 매칭: keywords 배열에 대표 검색어와 띄어쓰기/영문 변형을 소문자 기준으로 넣어둡니다.
 * - 우선순위 조정: 동점일 때 priority 값이 높은 항목이 우선 노출됩니다(기본값 0).
 * - 임시 비활성화: 항목을 삭제하지 않고 enabled: false 를 추가하면 검색 결과에서 제외됩니다.
 */
export interface SearchAdItem {
  id: string;
  title: string;
  description: string;
  href: string;
  keywords: string[];
  category?: string;
  priority?: number;
  enabled?: boolean;
}

export const SEARCH_ADS: SearchAdItem[] = [
  // ── 보드게임 ──
  {
    id: 'rummikub-classic',
    title: '루미큐브 클래식',
    description: '온 가족이 함께 즐기는 숫자 타일 조합 전략 보드게임의 정석.',
    href: 'https://link.coupang.com/a/h6WOBuIMJE',
    keywords: ['루미큐브', 'rummikub', '루미큐브 클래식', '보드게임'],
    category: '보드게임',
    priority: 10,
  },
  {
    id: 'rummikub-travel',
    title: '루미큐브 트래블',
    description: '가벼운 파우치·컴팩트 타일로 여행이나 캠핑에 챙기기 좋은 휴대용 버전.',
    href: 'https://link.coupang.com/a/h6W6EVT8pM',
    keywords: ['루미큐브 트래블', '트래블 루미큐브', '휴대용 루미큐브'],
    category: '보드게임',
  },
  {
    id: 'catan',
    title: '카탄의 개척자들',
    description: '자원 거래와 영토 확장의 재미를 가장 잘 보여주는 현대 전략 보드게임 입문작.',
    href: 'https://link.coupang.com/a/gt3di8G6TY',
    keywords: ['카탄', '카탄의 개척자들', 'catan'],
    category: '보드게임',
  },
  {
    id: 'carcassonne',
    title: '카르카손',
    description: '타일을 이어 성과 길을 완성해 나가는 2인·가족용 타일 배치 스테디셀러.',
    href: 'https://link.coupang.com/a/gt3sIxQIFw',
    keywords: ['카르카손', 'carcassonne'],
    category: '보드게임',
  },
  {
    id: 'ticket-to-ride',
    title: '티켓 투 라이드',
    description: '철도 노선을 연결하며 대륙을 횡단하는 직관적인 룰의 가족 전략 게임.',
    href: 'https://link.coupang.com/a/gt3LfgMwY8',
    keywords: ['티켓 투 라이드', '티켓투라이드', 'ticket to ride'],
    category: '보드게임',
  },
  {
    id: 'dominion',
    title: '도미니언',
    description: '덱빌딩 장르의 시초이자 내 카드 덱을 성장시키는 손맛이 일품인 전략 게임.',
    href: 'https://link.coupang.com/a/gt3UXmPo7M',
    keywords: ['도미니언', 'dominion', '덱빌딩'],
    category: '보드게임',
  },
  {
    id: 'wingspan',
    title: '윙스팬',
    description: '아름다운 새 일러스트와 엔진 빌딩 시스템을 결합한 인기 전략 보드게임.',
    href: 'https://link.coupang.com/a/gt37LBWOw8',
    keywords: ['윙스팬', 'wingspan'],
    category: '보드게임',
  },
  {
    id: 'terraforming-mars',
    title: '테라포밍 마스',
    description: '화성을 개척하며 다양한 기업·프로젝트 카드로 엔진을 구축하는 헤비 전략 명작.',
    href: 'https://link.coupang.com/a/gt40dpiULc',
    keywords: ['테라포밍 마스', '테라포밍마스', 'terraforming mars'],
    category: '보드게임',
  },
  {
    id: 'skull-king',
    title: '스컬 킹 (Skull King)',
    description: '예측과 블러핑이 어우러져 모임 분위기가 금방 달아오르는 트릭테이킹 카드 게임.',
    href: 'https://link.coupang.com/a/jbFHVYC3iu',
    keywords: ['스컬 킹', '스컬킹', 'skull king', '파티 보드게임'],
    category: '보드게임',
  },
  {
    id: 'avalon',
    title: '아발론 (The Resistance: Avalon)',
    description: '사회자 없이 즐기는 정체 은닉·추리 심리전 파티 보드게임의 대표작.',
    href: 'https://link.coupang.com/a/jbFS63QZ9o',
    keywords: ['아발론', 'avalon', '마피아 게임'],
    category: '보드게임',
  },
  {
    id: 'codenames',
    title: '코드네임 (Codenames)',
    description: '단어 연상 한 마디로 팀원의 단어를 맞히는 팀전 추리 파티 게임.',
    href: 'https://link.coupang.com/a/jbFYZS4Tg4',
    keywords: ['코드네임', 'codenames'],
    category: '보드게임',
  },
  {
    id: 'dalmuti',
    title: '달무티 (The Great Dalmuti)',
    description: '계급과 패 털기로 누구나 5분 만에 배워 빵 터지는 다인용 파티 카드 게임.',
    href: 'https://link.coupang.com/a/jbFiQ1aYg0',
    keywords: ['달무티', 'dalmuti'],
    category: '보드게임',
  },

  // ── 어항·여과기 ──
  {
    id: 'sponge-filter',
    title: '스펀지 여과기 대표 모델',
    description: '수류가 약해 치어항·새우항·베타 어항에 두루 쓰이는 생물학적 여과기.',
    href: 'https://link.coupang.com/a/hNnBIOG936',
    keywords: ['스펀지 여과기', '스펀지여과기', '여과기', '어항', '치어항'],
    category: '어항·여과기',
  },
  {
    id: 'hob-filter',
    title: '걸이식 여과기 대표 모델',
    description: '어항 벽면에 걸어 공간 차지 없이 깔끔하게 운용하는 저소음 여과기.',
    href: 'https://link.coupang.com/a/hNnDOvde1I',
    keywords: ['걸이식 여과기', '걸이식여과기', '걸이식', 'hob'],
    category: '어항·여과기',
  },
  {
    id: 'canister-filter',
    title: '외부 여과기 대표 모델',
    description: '대용량 여과재 수납과 강력한 수류 순환이 필요한 중·대형 수초항용 여과기.',
    href: 'https://link.coupang.com/a/hNnFwm5kbI',
    keywords: ['외부 여과기', '외부여과기', '수초항'],
    category: '어항·여과기',
  },
  {
    id: 'seachem-tidal-55',
    title: '시켐 타이달 55 걸이식 여과기',
    description: '수중 모터 구조로 정전 후 자동 재가동과 정숙성을 잡은 프리미엄 걸이식 여과기.',
    href: 'https://link.coupang.com/a/bBEcQd',
    keywords: ['타이달', 'tidal', '시켐', 'seachem'],
    category: '어항·여과기',
  },

  // ── 추천 도서 ──
  {
    id: 'book-namiya',
    title: '나미야 잡화점의 기적 — 히가시노 게이고',
    description: '시간을 넘나드는 편지로 이어지는 따뜻한 미스터리 판타지 입문작.',
    href: 'https://link.coupang.com/a/fWu4j8gr7f',
    keywords: ['나미야', '히가시노 게이고', '히가시노'],
    category: '추천 도서',
  },
  {
    id: 'book-suspect-x',
    title: '용의자 X의 헌신 — 히가시노 게이고',
    description: '천재 수학자의 완벽한 알리바이 트릭을 그린 히가시노 게이고 대표 추리소설.',
    href: 'https://link.coupang.com/a/fYvlFjrWW4',
    keywords: ['용의자 x', '용의자x', '갈릴레오'],
    category: '추천 도서',
  },
  {
    id: 'book-dune-messiah',
    title: '듄 2: 듄의 메시아 — 프랭크 허버트',
    description: '영화 《듄: 파트 3》의 원작. 영웅 신화의 이면을 파헤친 고밀도 정치·심리 SF.',
    href: 'https://link.coupang.com/a/iZ3KxvVU9k',
    keywords: ['듄', 'dune', '듄의 메시아', '프랭크 허버트'],
    category: '추천 도서',
  },
  {
    id: 'book-three-body-1',
    title: '삼체 1: 삼체문제 — 류츠신',
    description: '외계 문명과의 첫 접촉을 하드 SF 물리학 설정으로 치밀하게 엮은 3부작 1부.',
    href: 'https://link.coupang.com/a/iOnc8fn1SC',
    keywords: ['삼체', '삼체문제', '류츠신', 'three body'],
    category: '추천 도서',
  },
  {
    id: 'book-three-body-2',
    title: '삼체 2: 암흑의 숲 — 류츠신',
    description: '넷플릭스 시즌 2의 바탕이 된 면벽자 심리전과 우주 생존 법칙을 다룬 2부.',
    href: 'https://link.coupang.com/a/iOnjj7TUwm',
    keywords: ['암흑의 숲', '삼체 2', '삼체2', '삼체 시즌 2'],
    category: '추천 도서',
  },
  {
    id: 'book-steve-jobs',
    title: '스티브 잡스 — 월터 아이작슨',
    description: '애플 창업부터 빌 게이츠와의 경쟁·화해까지 양측 인터뷰로 교차 검증한 결정판 전기.',
    href: 'https://link.coupang.com/a/i26w0lIbU4',
    keywords: ['스티브 잡스', '잡스', '애플', 'steve jobs'],
    category: '추천 도서',
  },
  {
    id: 'book-ddd',
    title: '도메인 주도 설계 — 에릭 에반스',
    description: 'Entity, Value Object, Aggregate, Repository 경계를 정립한 소프트웨어 아키텍처 원전.',
    href: 'https://link.coupang.com/a/iP47ieCts4',
    keywords: ['도메인 주도 설계', 'ddd', '에릭 에반스', 'dto', 'vo'],
    category: '추천 도서',
  },
  {
    id: 'book-buffett-lunch',
    title: '워런 버핏과의 점심식사 — 가이 스피어',
    description: '월가의 소음을 벗어나 버핏·멍거식 가치투자 원칙을 세워가는 과정을 담은 회고록.',
    href: 'https://link.coupang.com/a/jbzghQ1GbQ',
    keywords: ['워런 버핏', '버핏', '13f', '가치투자', '가이 스피어'],
    category: '추천 도서',
  },
  {
    id: 'book-little-book',
    title: '주식시장을 이기는 작은 책 — 조엘 그린블라트',
    description: '자본수익률(ROC)과 이익수익률(EY)로 저평가 우량주를 고르는 마법공식 입문서.',
    href: 'https://link.coupang.com/a/jbzkYtKi16',
    keywords: ['마법공식', '조엘 그린블라트', '퀀트'],
    category: '추천 도서',
  },

  // ── 스마트홈·기기 ──
  {
    id: 'tapo-p100',
    title: '티피링크 Tapo P100 스마트 플러그 4개 세트',
    description: '원격 전원 제어와 스케줄 예약으로 홈오토메이션 입문에 좋은 가성비 스마트 플러그.',
    href: 'https://link.coupang.com/a/E1L6H',
    keywords: ['tapo', 'p100', '스마트 플러그', '스마트플러그', '티피링크'],
    category: '스마트홈',
  },
  {
    id: 'apple-tv-cable',
    title: 'Apple TV 220V 2구(8자) AC 전원 케이블',
    description: '해외 직구 Apple TV 4K에 돼지코 없이 바로 연결해 쓰는 분리형 220V 전원 케이블.',
    href: 'https://link.coupang.com/a/E66L7',
    keywords: ['apple tv', '애플 tv', '애플티비', '8자 케이블'],
    category: '스마트홈',
  },
];
