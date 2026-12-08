// 티니핑 캐릭터, 간식, 방 테마 데이터 및 이미지/SVG 플레이스홀더 렌더러

window.TEENIPING_DATA = {
  stages: [
    { stage: 1, label: '1단계 · 아기핑', minLevel: 1 },
    { stage: 2, label: '2단계 · 꼬마핑', minLevel: 4 },
    { stage: 3, label: '3단계 · 로열핑', minLevel: 8 },
  ],

  pets: {
    hachu: {
      id: 'hachu',
      name: '하츄핑',
      title: '사랑의 티니핑',
      unlockCost: 0,
      colors: { body: '#ffb3d1', hair: '#ff5c9d', cheek: '#ff85b3', accent: '#ffe066' },
      motif: '💖',
      quotes: [
        '츄~ 오늘도 하트 가득한 하루야!',
        '쓰다듬어 주니까 기분이 너무 좋아츄!',
        '맛있는 딸기 케이크 먹고 싶다츄~',
      ],
    },
    bangle: {
      id: 'bangle',
      name: '방글핑',
      title: '웃음의 티니핑',
      unlockCost: 120,
      colors: { body: '#ffe3a3', hair: '#ff9f43', cheek: '#ff7675', accent: '#74b9ff' },
      motif: '😊',
      quotes: [
        '방글방글~ 웃으면 복이 온다구!',
        '같이 미니게임 한 판 할래?',
        '방이 반짝반짝해서 기분 최고야!',
      ],
    },
    believe: {
      id: 'believe',
      name: '믿어핑',
      title: '믿음의 티니핑',
      unlockCost: 150,
      colors: { body: '#b8e8ff', hair: '#4dabf7', cheek: '#ffa8a8', accent: '#ffd43b' },
      motif: '🌟',
      quotes: [
        '난 너를 언제나 믿어!',
        '오늘도 씩씩하게 성장해보자!',
        '포기하지 않으면 로열핑이 될 수 있어!',
      ],
    },
    chacha: {
      id: 'chacha',
      name: '차차핑',
      title: '희망의 티니핑',
      unlockCost: 180,
      colors: { body: '#c3fae8', hair: '#20c997', cheek: '#ff922b', accent: '#fcc419' },
      motif: '🍀',
      quotes: [
        '차차~ 좋은 일이 생길 거야!',
        '깨끗하게 씻으니까 상쾌해!',
        '네잎클로버처럼 행운을 줄게!',
      ],
    },
    lala: {
      id: 'lala',
      name: '라라핑',
      title: '노래의 티니핑',
      unlockCost: 220,
      colors: { body: '#e5dbff', hair: '#9775fa', cheek: '#ff8787', accent: '#f783ac' },
      motif: '🎵',
      quotes: [
        '라라라~ 신나는 노래를 불러볼까?',
        '춤추고 노는 시간이 제일 좋아!',
        '반짝이는 무대 위 주인공은 바로 나!',
      ],
    },
    tru: {
      id: 'tru',
      name: '트러핑',
      title: '장난의 티니핑',
      unlockCost: 250,
      colors: { body: '#b197fc', hair: '#3b1d7a', cheek: '#9775fa', accent: '#ffd43b' },
      motif: '⚡',
      quotes: [
        '찌릿찌릿~ 장난칠 시간이다핑!',
        '흥, 내가 좀 멋지긴 하지?',
        '번개처럼 빠르게 놀아보자!',
      ],
    },
    bboni: {
      id: 'bboni',
      name: '뽀니핑',
      title: '반짝임의 티니핑',
      unlockCost: 280,
      colors: { body: '#fff3bf', hair: '#ff85b3', cheek: '#ffa8a8', accent: '#63e6be' },
      motif: '🦄',
      quotes: [
        '무지개빛으로 반짝반짝 빛나자!',
        '내 핑크·민트 헤어 어때? 멋지지!',
        '별처럼 눈부신 하루를 선물할게!',
      ],
    },
    areum: {
      id: 'areum',
      name: '아름핑',
      title: '아름다움의 티니핑',
      unlockCost: 300,
      colors: { body: '#ffe0f0', hair: '#ff70a6', cheek: '#ff9ebb', accent: '#ffe066' },
      motif: '💎',
      quotes: [
        '오늘도 우아하고 아름답게 빛나자!',
        '하트 티아라가 반짝반짝 어울리지?',
        '예쁜 마음씨가 제일 아름다워!',
      ],
    },
    eclipse: {
      id: 'eclipse',
      name: '이클립스핑',
      title: '어둠의 티니핑',
      unlockCost: 330,
      colors: { body: '#e5d8ff', hair: '#2b1c47', cheek: '#b197fc', accent: '#ae3ec9' },
      motif: '🔮',
      quotes: [
        '어둠 속에서도 내 왕관은 빛나지!',
        '신비로운 마법의 시간을 보여줄까?',
        '달빛 아래서 같이 춤춰보자!',
      ],
    },
    sappun: {
      id: 'sappun',
      name: '사뿐핑',
      title: '우아함의 티니핑',
      unlockCost: 350,
      colors: { body: '#ffe6f2', hair: '#74c0fc', cheek: '#faa2c1', accent: '#a5d8ff' },
      motif: '🩰',
      quotes: [
        '사뿐사뿐~ 우아한 발레 스텝 어때?',
        '가벼운 날갯짓처럼 기분 좋은 하루야!',
        '반짝이는 무대 위를 사뿐히 날아올라!',
      ],
    },
    manna: {
      id: 'manna',
      name: '맛나핑',
      title: '요리의 티니핑',
      unlockCost: 380,
      colors: { body: '#ffd8be', hair: '#fa5252', cheek: '#ff8787', accent: '#82c91e' },
      motif: '🍳',
      quotes: [
        '맛나맛나~ 맛있는 요리 만들어 줄게!',
        '달콤한 간식 시간은 언제나 최고야!',
        '신선한 재료로 정성껏 요리할래!',
      ],
    },
  },

  snacks: [
    { id: 'milk', name: '따뜻한 딸기우유', emoji: '🥛', hunger: 20, happy: 5, exp: 10, price: 0, free: true },
    { id: 'macaron', name: '하트 마카롱', emoji: '🧁', hunger: 30, happy: 18, exp: 20, price: 25, free: false },
    { id: 'cake', name: '로열 딸기케이크', emoji: '🍰', hunger: 50, happy: 30, exp: 35, price: 45, free: false },
    { id: 'candy', name: '반짝 별사탕', emoji: '🍬', hunger: 12, happy: 35, exp: 25, price: 30, free: false },
  ],

  themes: [
    { id: 'theme-pastel', name: '파스텔 핑크룸', emoji: '🎀', price: 0 },
    { id: 'theme-garden', name: '초록빛 요정 정원', emoji: '🌿', price: 80 },
    { id: 'theme-starry', name: '별빛 밤하늘 방', emoji: '🌌', price: 120 },
    { id: 'theme-royal', name: '황금빛 로열 캐슬', emoji: '🏰', price: 180 },
  ],

  // 커스텀 PNG가 없을 때 보여줄 귀여운 SVG 플레이스홀더 생성
  createPlaceholderSVG(petId, stage) {
    const pet = this.pets[petId] || this.pets.hachu;
    const c = pet.colors;
    const hasBow = stage >= 2;
    const hasCrown = stage >= 3;

    return `
      <svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" aria-label="${pet.name}">
        <!-- 날개 (2단계 이상) -->
        ${hasBow ? `
          <ellipse cx="32" cy="96" rx="18" ry="11" fill="#ffffff" opacity="0.82" transform="rotate(-20 32 96)"/>
          <ellipse cx="128" cy="96" rx="18" ry="11" fill="#ffffff" opacity="0.82" transform="rotate(20 128 96)"/>
        ` : ''}
        <!-- 귀/트윈테일 -->
        <circle cx="38" cy="56" r="20" fill="${c.hair}" />
        <circle cx="122" cy="56" r="20" fill="${c.hair}" />
        <!-- 몸통 -->
        <ellipse cx="80" cy="118" rx="30" ry="26" fill="${c.body}" />
        <ellipse cx="80" cy="120" rx="16" ry="14" fill="#ffffff" opacity="0.55" />
        <!-- 얼굴 -->
        <circle cx="80" cy="74" r="42" fill="${c.body}" />
        <!-- 앞머리 -->
        <path d="M40 66 Q60 36 80 54 Q100 36 120 66 Q104 42 80 42 Q56 42 40 66 Z" fill="${c.hair}" />
        <!-- 눈 -->
        <ellipse cx="64" cy="76" rx="7" ry="9" fill="#3a2335" />
        <ellipse cx="96" cy="76" rx="7" ry="9" fill="#3a2335" />
        <circle cx="62" cy="73" r="2.6" fill="#ffffff" />
        <circle cx="94" cy="73" r="2.6" fill="#ffffff" />
        <!-- 볼터치 -->
        <ellipse cx="52" cy="88" rx="7" ry="4" fill="${c.cheek}" opacity="0.65" />
        <ellipse cx="108" cy="88" rx="7" ry="4" fill="${c.cheek}" opacity="0.65" />
        <!-- 입 -->
        <path d="M73 88 Q80 95 87 88" stroke="#3a2335" stroke-width="3" fill="none" stroke-linecap="round" />
        <!-- 2단계 리본 -->
        ${hasBow ? `
          <polygon points="80,104 68,97 68,111" fill="${c.hair}" />
          <polygon points="80,104 92,97 92,111" fill="${c.hair}" />
          <circle cx="80" cy="104" r="4" fill="${c.accent}" />
        ` : ''}
        <!-- 3단계 로열 왕관 -->
        ${hasCrown ? `
          <polygon points="60,36 67,16 80,28 93,16 100,36" fill="${c.accent}" stroke="#f59f00" stroke-width="2"/>
          <circle cx="80" cy="24" r="3" fill="#ff5c9d" />
        ` : ''}
      </svg>
    `;
  },

  // 수면 시 캐릭터·단계별 안대 및 위치 미세 보정 테이블
  sleepLayouts: {
    default: { mask: { top: 46, left: 50, width: 48, rotate: 0 }, petY: -4, petScale: 0.98 },
    hachu_1: { mask: { top: 41, left: 60.5, width: 49, rotate: -12 }, petY: -4, petScale: 0.98 },
    hachu_2: { mask: { top: 48.5, left: 48.5, width: 49, rotate: -1 }, petY: -2, petScale: 1.0 },
    hachu_3: { mask: { top: 43.5, left: 48.5, width: 49, rotate: 8 }, petY: -4, petScale: 1.0 },
    bangle_1: { mask: { top: 41, left: 59, width: 50, rotate: -10 }, petY: -4, petScale: 0.98 },
    bangle_2: { mask: { top: 44, left: 50, width: 48, rotate: 0 }, petY: -3, petScale: 1.0 },
    bangle_3: { mask: { top: 48, left: 50, width: 48, rotate: -8 }, petY: -4, petScale: 1.0 },
    believe_1: { mask: { top: 41, left: 56, width: 49, rotate: -8 }, petY: -4, petScale: 0.98 },
    believe_2: { mask: { top: 41, left: 50, width: 49, rotate: 0 }, petY: -3, petScale: 1.0 },
    believe_3: { mask: { top: 48, left: 48, width: 48, rotate: -10 }, petY: -4, petScale: 1.0 },
    chacha_1: { mask: { top: 40, left: 60, width: 49, rotate: -11 }, petY: -4, petScale: 0.98 },
    chacha_2: { mask: { top: 41, left: 50, width: 49, rotate: 0 }, petY: -3, petScale: 1.0 },
    chacha_3: { mask: { top: 45, left: 58, width: 51, rotate: -9 }, petY: -5, petScale: 1.0 },
    lala_1: { mask: { top: 50, left: 55, width: 48, rotate: -9 }, petY: -5, petScale: 0.98 },
    lala_2: { mask: { top: 48, left: 50, width: 47, rotate: 0 }, petY: -4, petScale: 1.0 },
    lala_3: { mask: { top: 54, left: 57, width: 49, rotate: -7 }, petY: -6, petScale: 1.0 },
    tru_1: { mask: { top: 50, left: 52, width: 50, rotate: 7 }, petY: -4, petScale: 0.98 },
    tru_2: { mask: { top: 49, left: 48, width: 51, rotate: 0 }, petY: -4, petScale: 1.0 },
    tru_3: { mask: { top: 57, left: 53, width: 50, rotate: 0 }, petY: -3, petScale: 1.0 },
    bboni_1: { mask: { top: 46, left: 32, width: 49, rotate: 10 }, petY: -5, petScale: 0.98 },
    bboni_2: { mask: { top: 48, left: 35, width: 49, rotate: 0 }, petY: -4, petScale: 1.0 },
    bboni_3: { mask: { top: 44.5, left: 31.5, width: 50, rotate: 16 }, petY: -4, petScale: 1.0 },
    areum_1: { mask: { top: 49, left: 44, width: 48, rotate: -8 }, petY: -5, petScale: 0.98 },
    areum_2: { mask: { top: 49, left: 49, width: 48, rotate: 0 }, petY: -4, petScale: 1.0 },
    areum_3: { mask: { top: 47, left: 41, width: 48, rotate: -9 }, petY: -4, petScale: 1.0 },
    eclipse_1: { mask: { top: 52, left: 50, width: 49, rotate: 0 }, petY: -5, petScale: 0.98 },
    eclipse_2: { mask: { top: 48.5, left: 53, width: 48, rotate: 0 }, petY: -4, petScale: 1.0 },
    eclipse_3: { mask: { top: 56.5, left: 52, width: 50, rotate: 18 }, petY: -5, petScale: 1.0 },
    sappun_1: { mask: { top: 47, left: 33, width: 49, rotate: 4 }, petY: -5, petScale: 0.98 },
    sappun_2: { mask: { top: 47, left: 50, width: 48, rotate: 0 }, petY: -4, petScale: 1.0 },
    sappun_3: { mask: { top: 48, left: 33.5, width: 50, rotate: 16 }, petY: -5, petScale: 1.0 },
    manna_1: { mask: { top: 51.5, left: 53.5, width: 50, rotate: -13 }, petY: -5, petScale: 0.98 },
    manna_2: { mask: { top: 53.5, left: 50, width: 50, rotate: 0 }, petY: -5, petScale: 1.0 },
    manna_3: { mask: { top: 52.5, left: 56, width: 51, rotate: -10 }, petY: -5, petScale: 1.0 },
  },

  getSleepLayout(petId, stage) {
    return this.sleepLayouts[`${petId}_${stage}`] || this.sleepLayouts.default;
  },

  // 커스텀 이미지(assets/images/<id>_<stage>.png) 우선 로드, 실패 시 SVG 플레이스홀더
  renderPetVisual(container, petId, stage) {
    const imgPath = `assets/images/${petId}_${stage}.png`;
    container.innerHTML = '';
    const img = document.createElement('img');
    img.src = imgPath;
    img.alt = (this.pets[petId] && this.pets[petId].name) || '티니핑';
    img.onerror = () => {
      container.innerHTML = this.createPlaceholderSVG(petId, stage);
    };
    container.appendChild(img);
  },
};
