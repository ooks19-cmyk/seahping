(() => {
  const DATA = window.TEENIPING_DATA;
  const SFX = window.SoundFX;
  const STORAGE_KEY = 'teeniping_tamagotchi_v1';

  const DEFAULT_STATE = {
    activePetId: 'hachu',
    unlockedPets: ['hachu'],
    petsProgress: {
      hachu: { level: 1, exp: 0 },
    },
    stats: {
      hunger: 80,
      clean: 85,
      happy: 85,
      energy: 90,
    },
    coins: 100,
    inventory: {
      macaron: 1,
      cake: 0,
      candy: 1,
    },
    unlockedThemes: ['theme-pastel'],
    activeTheme: 'theme-pastel',
    isSleeping: false,
    isSick: false,
    poopCount: 0,
    soundOn: true,
    lastTick: Date.now(),
  };

  let state = loadState();
  let lastRenderedVisualKey = '';
  let speechTimer = null;
  let currentShopTab = 'snacks';

  // DOM 캐시
  const el = {
    coinCount: document.getElementById('coin-count'),
    btnSound: document.getElementById('btn-sound'),
    btnCollection: document.getElementById('btn-collection'),
    btnSettings: document.getElementById('btn-settings'),
    petStageBadge: document.getElementById('pet-stage-badge'),
    petName: document.getElementById('pet-name'),
    petLevel: document.getElementById('pet-level'),
    expText: document.getElementById('exp-text'),
    expBar: document.getElementById('exp-bar'),
    valHunger: document.getElementById('val-hunger'),
    barHunger: document.getElementById('bar-hunger'),
    valClean: document.getElementById('val-clean'),
    barClean: document.getElementById('bar-clean'),
    valHappy: document.getElementById('val-happy'),
    barHappy: document.getElementById('bar-happy'),
    valEnergy: document.getElementById('val-energy'),
    barEnergy: document.getElementById('bar-energy'),
    roomStage: document.getElementById('room-stage'),
    statusPill: document.getElementById('status-pill'),
    speechBubble: document.getElementById('speech-bubble'),
    petTouchArea: document.getElementById('pet-touch-area'),
    sleepBedBack: document.getElementById('sleep-bed-back'),
    petVisualWrap: document.getElementById('pet-visual-wrap'),
    petAvatar: document.getElementById('pet-avatar'),
    sleepMask: document.getElementById('sleep-mask'),
    sleepBedBlanket: document.getElementById('sleep-bed-blanket'),
    sleepOverlay: document.getElementById('sleep-overlay'),
    sickBadge: document.getElementById('sick-badge'),
    poopArea: document.getElementById('poop-area'),
    fxLayer: document.getElementById('fx-layer'),
    nightOverlay: document.getElementById('night-overlay'),
    sleepBtnLabel: document.getElementById('sleep-btn-label'),
    feedList: document.getElementById('feed-list'),
    shopList: document.getElementById('shop-list'),
    collectionList: document.getElementById('collection-list'),
    evolveMessage: document.getElementById('evolve-message'),
  };

  function clamp(val, min = 0, max = 100) {
    return Math.max(min, Math.min(max, val));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        stats: { ...DEFAULT_STATE.stats, ...(parsed.stats || {}) },
        inventory: { ...DEFAULT_STATE.inventory, ...(parsed.inventory || {}) },
        petsProgress: { ...DEFAULT_STATE.petsProgress, ...(parsed.petsProgress || {}) },
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    state.lastTick = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // localStorage 용량/권한 오류 무시
    }
  }

  function getPetProgress(petId = state.activePetId) {
    if (!state.petsProgress[petId]) {
      state.petsProgress[petId] = { level: 1, exp: 0 };
    }
    return state.petsProgress[petId];
  }

  function getStageForLevel(level) {
    let stage = 1;
    for (const s of DATA.stages) {
      if (level >= s.minLevel) stage = s.stage;
    }
    return stage;
  }

  function getExpNeeded(level) {
    return level * 80;
  }

  function applyOfflineElapsed() {
    const now = Date.now();
    const elapsedSec = Math.floor((now - (state.lastTick || now)) / 1000);
    if (elapsedSec <= 5) return;

    // 최대 8시간까지만 반영, 오랜만에 와도 최소 15% 유지
    const cappedMinutes = Math.min(elapsedSec / 60, 480);
    if (state.isSleeping) {
      state.stats.energy = clamp(state.stats.energy + cappedMinutes * 2.5, 15, 100);
      state.stats.hunger = clamp(state.stats.hunger - cappedMinutes * 0.15, 15, 100);
    } else {
      state.stats.hunger = clamp(state.stats.hunger - cappedMinutes * 0.45, 15, 100);
      state.stats.clean = clamp(state.stats.clean - cappedMinutes * 0.35, 15, 100);
      state.stats.happy = clamp(state.stats.happy - cappedMinutes * 0.4, 15, 100);
      state.stats.energy = clamp(state.stats.energy - cappedMinutes * 0.3, 15, 100);
    }
    state.lastTick = now;
  }

  function showSpeech(text, duration = 2600) {
    el.speechBubble.textContent = text;
    el.speechBubble.classList.remove('hidden');
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => {
      el.speechBubble.classList.add('hidden');
    }, duration);
  }

  function spawnFX(emoji) {
    const node = document.createElement('span');
    node.className = 'float-fx';
    node.textContent = emoji;
    node.style.left = `${35 + Math.random() * 30}%`;
    node.style.top = `${35 + Math.random() * 20}%`;
    el.fxLayer.appendChild(node);
    setTimeout(() => node.remove(), 900);
  }

  function triggerHappyJump() {
    el.petAvatar.classList.remove('happy-jump');
    void el.petAvatar.offsetWidth;
    el.petAvatar.classList.add('happy-jump');
    setTimeout(() => el.petAvatar.classList.remove('happy-jump'), 480);
  }

  function addExp(amount) {
    const prog = getPetProgress();
    const prevStage = getStageForLevel(prog.level);
    prog.exp += amount;

    let leveledUp = false;
    while (prog.exp >= getExpNeeded(prog.level)) {
      prog.exp -= getExpNeeded(prog.level);
      prog.level += 1;
      state.coins += 20;
      leveledUp = true;
    }

    const nextStage = getStageForLevel(prog.level);
    if (nextStage > prevStage) {
      SFX.evolve();
      openEvolveModal(state.activePetId, nextStage);
    } else if (leveledUp) {
      SFX.happy();
      spawnFX('🎉');
      showSpeech(`레벨 ${prog.level} 달성! 보너스 20코인! ✨`);
    }
  }

  function openEvolveModal(petId, newStage) {
    const pet = DATA.pets[petId];
    const stageInfo = DATA.stages.find((s) => s.stage === newStage);
    el.evolveMessage.textContent = `${pet.name}이(가) [${stageInfo.label}] 단계로 반짝반짝 진화했어요!`;
    openModal('modal-evolve');
  }

  function getStatusSummary() {
    if (state.isSick) return '몸이 조금 아파요 🤒';
    if (state.isSleeping) return '달콤한 꿈나라 여행 중 💤';
    const { hunger, clean, happy, energy } = state.stats;
    if (hunger < 25) return '배가 꼬르륵 고파요! 🍓';
    if (clean < 25) return '목욕이 필요해요! 🫧';
    if (energy < 25) return '졸려요... 재워주세요 🌙';
    if (happy < 30) return '심심해요! 같이 놀아요 🎀';
    if (hunger > 75 && happy > 75 && clean > 75) return '기분이 아주 최고예요! ✨';
    return '오늘도 행복한 하루! 💖';
  }

  function render() {
    const pet = DATA.pets[state.activePetId];
    const prog = getPetProgress();
    const stage = getStageForLevel(prog.level);
    const stageInfo = DATA.stages.find((s) => s.stage === stage);
    const needed = getExpNeeded(prog.level);

    el.coinCount.textContent = Math.floor(state.coins);
    el.btnSound.textContent = state.soundOn ? '🔊' : '🔇';
    SFX.setEnabled(state.soundOn);

    el.petStageBadge.textContent = stageInfo.label;
    el.petName.textContent = pet.name;
    el.petLevel.textContent = prog.level;
    el.expText.textContent = `${prog.exp} / ${needed} EXP`;
    el.expBar.style.width = `${Math.min(100, (prog.exp / needed) * 100)}%`;

    const s = state.stats;
    el.valHunger.textContent = `${Math.round(s.hunger)}%`;
    el.barHunger.style.width = `${s.hunger}%`;
    el.valClean.textContent = `${Math.round(s.clean)}%`;
    el.barClean.style.width = `${s.clean}%`;
    el.valHappy.textContent = `${Math.round(s.happy)}%`;
    el.barHappy.style.width = `${s.happy}%`;
    el.valEnergy.textContent = `${Math.round(s.energy)}%`;
    el.barEnergy.style.width = `${s.energy}%`;

    // 방 테마
    el.roomStage.className = `room-stage ${state.activeTheme}`;
    el.statusPill.textContent = getStatusSummary();

    // 캐릭터 비주얼 (변경 시에만 재렌더)
    const visualKey = `${state.activePetId}_${stage}`;
    if (visualKey !== lastRenderedVisualKey) {
      DATA.renderPetVisual(el.petAvatar, state.activePetId, stage);
      lastRenderedVisualKey = visualKey;
    }

    el.petTouchArea.classList.toggle('is-sleeping', state.isSleeping);
    el.sleepBedBack.classList.toggle('hidden', !state.isSleeping);
    el.sleepBedBlanket.classList.toggle('hidden', !state.isSleeping);
    el.sleepMask.classList.toggle('hidden', !state.isSleeping);
    if (state.isSleeping) {
      const layout = DATA.getSleepLayout(state.activePetId, stage);
      el.petVisualWrap.style.setProperty('--sleep-pet-y', `${layout.petY}px`);
      el.petVisualWrap.style.setProperty('--sleep-pet-scale', String(layout.petScale ?? 0.96));
      el.sleepMask.style.top = `${layout.mask.top}%`;
      el.sleepMask.style.left = `${layout.mask.left}%`;
      el.sleepMask.style.width = `${layout.mask.width}%`;
      el.sleepMask.style.transform = `translate(-50%, -50%) rotate(${layout.mask.rotate}deg)`;
    } else {
      el.petVisualWrap.style.removeProperty('--sleep-pet-y');
      el.petVisualWrap.style.removeProperty('--sleep-pet-scale');
    }

    el.petAvatar.classList.toggle('sleeping', state.isSleeping);
    el.petAvatar.classList.toggle('idle', !state.isSleeping);
    el.sleepOverlay.classList.toggle('hidden', !state.isSleeping);
    el.nightOverlay.classList.toggle('hidden', !state.isSleeping);
    el.sickBadge.classList.toggle('hidden', !state.isSleeping && state.isSick ? false : !state.isSick);
    el.sleepBtnLabel.textContent = state.isSleeping ? '깨우기' : '재우기';

    // 응아 표시
    el.poopArea.innerHTML = '💩'.repeat(Math.min(3, state.poopCount));
  }

  // 쓰다듬기
  el.petTouchArea.addEventListener('click', () => {
    if (state.isSleeping) {
      showSpeech('쿨쿨... 자고 있어요! 💤');
      return;
    }
    SFX.pop();
    triggerHappyJump();
    spawnFX('💖');
    state.stats.happy = clamp(state.stats.happy + 5);
    state.coins += 1;
    addExp(4);

    const quotes = DATA.pets[state.activePetId].quotes;
    const pick = quotes[Math.floor(Math.random() * quotes.length)];
    showSpeech(pick);
    render();
    saveState();
  });

  // 씻기기
  document.getElementById('act-clean').addEventListener('click', () => {
    if (state.isSleeping) {
      showSpeech('자고 있을 땐 씻길 수 없어요!');
      return;
    }
    if (state.stats.clean >= 100 && state.poopCount === 0) {
      SFX.pop();
      showSpeech('이미 반짝반짝 깨끗해요! ✨');
      return;
    }
    SFX.happy();
    state.stats.clean = clamp(state.stats.clean + 35);
    state.stats.happy = clamp(state.stats.happy + 10);
    state.poopCount = 0;
    addExp(12);
    spawnFX('🫧');
    triggerHappyJump();
    showSpeech('뽀득뽀득~ 상쾌해졌어요! ✨');
    render();
    saveState();
  });

  // 재우기 / 깨우기
  document.getElementById('act-sleep').addEventListener('click', () => {
    state.isSleeping = !state.isSleeping;
    SFX.pop();
    showSpeech(state.isSleeping ? '잘 자요~ 달콤한 꿈 꿔! 🌙' : '잘 잤다! 오늘도 화이팅! ☀️');
    render();
    saveState();
  });

  // 치료하기
  document.getElementById('act-heal').addEventListener('click', () => {
    if (!state.isSick) {
      showSpeech('지금은 아주 건강해요! 💪');
      return;
    }
    if (state.coins < 15) {
      SFX.error();
      showSpeech('치료비 15코인이 부족해요! 미니게임으로 모아봐요.');
      return;
    }
    state.coins -= 15;
    state.isSick = false;
    state.stats.happy = clamp(state.stats.happy + 15);
    SFX.happy();
    spawnFX('💊');
    showSpeech('약 먹고 다 나았어요! 고마워요 💖');
    render();
    saveState();
  });

  // 간식 모달
  document.getElementById('act-feed').addEventListener('click', () => {
    if (state.isSleeping) {
      showSpeech('자고 있을 땐 먹을 수 없어요!');
      return;
    }
    renderFeedList();
    openModal('modal-feed');
  });

  function renderFeedList() {
    el.feedList.innerHTML = '';
    DATA.snacks.forEach((snack) => {
      const count = snack.free ? '∞' : (state.inventory[snack.id] || 0);
      const disabled = !snack.free && count <= 0;
      const row = document.createElement('div');
      row.className = 'item-row';
      row.innerHTML = `
        <div class="item-info">
          <span class="item-emoji">${snack.emoji}</span>
          <div>
            <div class="item-title">${snack.name} <small>(보유: ${count})</small></div>
            <div class="item-sub">포만감 +${snack.hunger} · 기분 +${snack.happy} · EXP +${snack.exp}</div>
          </div>
        </div>
        <button class="primary-btn" ${disabled ? 'disabled' : ''}>먹이기</button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        if (!snack.free) {
          if ((state.inventory[snack.id] || 0) <= 0) return;
          state.inventory[snack.id] -= 1;
        }
        SFX.happy();
        state.stats.hunger = clamp(state.stats.hunger + snack.hunger);
        state.stats.happy = clamp(state.stats.happy + snack.happy);
        addExp(snack.exp);
        closeModal('modal-feed');
        spawnFX(snack.emoji);
        triggerHappyJump();
        showSpeech(`${snack.name} 냠냠! 너무 맛있어츄~ 💖`);
        render();
        saveState();
      });
      el.feedList.appendChild(row);
    });
  }

  // 상점 모달
  document.getElementById('act-shop').addEventListener('click', () => {
    renderShopList();
    openModal('modal-shop');
  });

  document.querySelectorAll('#modal-shop .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#modal-shop .tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentShopTab = btn.dataset.tab;
      renderShopList();
    });
  });

  function renderShopList() {
    el.shopList.innerHTML = '';
    if (currentShopTab === 'snacks') {
      DATA.snacks.filter((s) => !s.free).forEach((snack) => {
        const owned = state.inventory[snack.id] || 0;
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
          <div class="item-info">
            <span class="item-emoji">${snack.emoji}</span>
            <div>
              <div class="item-title">${snack.name} (보유 ${owned}개)</div>
              <div class="item-sub">포만감 +${snack.hunger} · 기분 +${snack.happy}</div>
            </div>
          </div>
          <button class="primary-btn" ${state.coins < snack.price ? 'disabled' : ''}>💎 ${snack.price}</button>
        `;
        row.querySelector('button').addEventListener('click', () => {
          if (state.coins < snack.price) return;
          state.coins -= snack.price;
          state.inventory[snack.id] = (state.inventory[snack.id] || 0) + 1;
          SFX.coin();
          render();
          renderShopList();
          saveState();
        });
        el.shopList.appendChild(row);
      });
    } else {
      DATA.themes.forEach((theme) => {
        const unlocked = state.unlockedThemes.includes(theme.id);
        const active = state.activeTheme === theme.id;
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
          <div class="item-info">
            <span class="item-emoji">${theme.emoji}</span>
            <div>
              <div class="item-title">${theme.name}</div>
              <div class="item-sub">${active ? '현재 적용 중 ✨' : unlocked ? '보유 중' : `가격: 💎 ${theme.price}`}</div>
            </div>
          </div>
          <button class="primary-btn" ${active ? 'disabled' : ''}>
            ${active ? '적용됨' : unlocked ? '적용하기' : `💎 ${theme.price}`}
          </button>
        `;
        row.querySelector('button').addEventListener('click', () => {
          if (unlocked) {
            state.activeTheme = theme.id;
            SFX.pop();
          } else {
            if (state.coins < theme.price) {
              SFX.error();
              return;
            }
            state.coins -= theme.price;
            state.unlockedThemes.push(theme.id);
            state.activeTheme = theme.id;
            SFX.coin();
          }
          render();
          renderShopList();
          saveState();
        });
        el.shopList.appendChild(row);
      });
    }
  }

  // 도감 모달
  el.btnCollection.addEventListener('click', () => {
    renderCollection();
    openModal('modal-collection');
  });

  function renderCollection() {
    el.collectionList.innerHTML = '';
    Object.values(DATA.pets).forEach((pet) => {
      const unlocked = state.unlockedPets.includes(pet.id);
      const isActive = state.activePetId === pet.id;
      const prog = getPetProgress(pet.id);
      const stage = getStageForLevel(prog.level);

      const card = document.createElement('div');
      card.className = `pet-card ${isActive ? 'active-pet' : ''}`;
      card.innerHTML = `
        <div class="pet-card-thumb"></div>
        <strong>${pet.motif} ${pet.name}</strong>
        <small>${unlocked ? `Lv.${prog.level} (${stage}단계)` : pet.title}</small>
        <button class="primary-btn" ${isActive ? 'disabled' : ''}>
          ${isActive ? '함께하는 중' : unlocked ? '불러오기' : `입양하기 💎${pet.unlockCost}`}
        </button>
      `;
      DATA.renderPetVisual(card.querySelector('.pet-card-thumb'), pet.id, unlocked ? stage : 1);

      const selectUnlockedPet = () => {
        state.activePetId = pet.id;
        SFX.pop();
        lastRenderedVisualKey = '';
        render();
        saveState();
        closeModal('modal-collection');
        showSpeech(`${pet.name}, 같이 놀자! 💖`);
      };

      if (unlocked) {
        card.style.cursor = 'pointer';
        card.addEventListener('click', selectUnlockedPet);
      } else {
        card.querySelector('button').addEventListener('click', () => {
          if (state.coins < pet.unlockCost) {
            SFX.error();
            alert(`코인이 부족해요! (필요: ${pet.unlockCost}코인)`);
            return;
          }
          state.coins -= pet.unlockCost;
          state.unlockedPets.push(pet.id);
          state.activePetId = pet.id;
          SFX.evolve();
          lastRenderedVisualKey = '';
          render();
          renderCollection();
          saveState();
        });
      }
      el.collectionList.appendChild(card);
    });
  }

  // 미니게임 (하트 캐치)
  const mg = {
    running: false,
    score: 0,
    timeLeft: 15,
    playerX: 50,
    loopId: null,
    timerId: null,
    spawnTick: 0,
    drops: [],
  };

  const mgArea = document.getElementById('mg-canvas-area');
  const mgPlayer = document.getElementById('mg-player');
  const mgStartOverlay = document.getElementById('mg-start-overlay');
  const mgTime = document.getElementById('mg-time');
  const mgScore = document.getElementById('mg-score');
  const mgPanelCatch = document.getElementById('mg-panel-catch');
  const mgPanelNumber = document.getElementById('mg-panel-number');
  const mgPanelHangul = document.getElementById('mg-panel-hangul');

  // 과일 숫자 맞추기 미니게임 상태
  const NUM_FRUITS = ['🍓', '🍎', '🍊', '🍇', '🍑', '🍒', '🍍', '🥝'];
  const NUM_TOTAL_ROUNDS = 5;
  const numGame = {
    running: false,
    round: 1,
    score: 0,
    answer: 5,
    locked: false,
    nextTimer: null,
  };
  const numStartOverlay = document.getElementById('num-start-overlay');
  const numRoundEl = document.getElementById('num-round');
  const numScoreEl = document.getElementById('num-score');
  const numFruitBoard = document.getElementById('num-fruit-board');
  const numFeedback = document.getElementById('num-feedback');
  const numChoices = document.getElementById('num-choices');

  // 한글 맞추기 미니게임 상태
  const HANGUL_WORDS = [
    { emoji: '🍎', word: '사과' },
    { emoji: '🍌', word: '바나나' },
    { emoji: '🍓', word: '딸기' },
    { emoji: '🍉', word: '수박' },
    { emoji: '🍇', word: '포도' },
    { emoji: '🐶', word: '강아지' },
    { emoji: '🐱', word: '고양이' },
    { emoji: '🐰', word: '토끼' },
    { emoji: '🦁', word: '사자' },
    { emoji: '🐘', word: '코끼리' },
    { emoji: '🚗', word: '자동차' },
    { emoji: '✈️', word: '비행기' },
    { emoji: '🚂', word: '기차' },
    { emoji: '☀️', word: '해' },
    { emoji: '🌙', word: '달' },
    { emoji: '⭐', word: '별' },
    { emoji: '🌸', word: '꽃' },
    { emoji: '🌳', word: '나무' },
    { emoji: '☂️', word: '우산' },
    { emoji: '🍰', word: '케이크' },
    { emoji: '🍦', word: '아이스크림' },
    { emoji: '🦋', word: '나비' },
  ];
  const HAN_TOTAL_ROUNDS = 5;
  const hanGame = {
    running: false,
    round: 1,
    score: 0,
    answer: '',
    locked: false,
    deck: [],
    nextTimer: null,
  };
  const hanStartOverlay = document.getElementById('han-start-overlay');
  const hanRoundEl = document.getElementById('han-round');
  const hanScoreEl = document.getElementById('han-score');
  const hanEmojiBoard = document.getElementById('han-emoji-board');
  const hanFeedback = document.getElementById('han-feedback');
  const hanChoices = document.getElementById('han-choices');

  function switchMinigameTab(tab) {
    stopMiniGame(false);
    clearTimeout(numGame.nextTimer);
    clearTimeout(hanGame.nextTimer);
    numGame.running = false;
    hanGame.running = false;
    document.querySelectorAll('.mg-tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.mg === tab);
    });
    mgPanelCatch.classList.toggle('hidden', tab !== 'catch');
    mgPanelNumber.classList.toggle('hidden', tab !== 'number');
    mgPanelHangul.classList.toggle('hidden', tab !== 'hangul');
    mgStartOverlay.classList.remove('hidden');
    numStartOverlay.classList.remove('hidden');
    hanStartOverlay.classList.remove('hidden');
  }

  document.querySelectorAll('.mg-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchMinigameTab(btn.dataset.mg));
  });

  document.getElementById('act-play').addEventListener('click', () => {
    if (state.isSleeping) {
      showSpeech('자고 있을 땐 놀 수 없어요!');
      return;
    }
    if (state.stats.energy < 15) {
      SFX.error();
      showSpeech('에너지가 부족해요! 조금 재워주세요 🌙');
      return;
    }
    switchMinigameTab('catch');
    mgTime.textContent = '15';
    mgScore.textContent = '0';
    numRoundEl.textContent = '1';
    numScoreEl.textContent = '0';
    hanRoundEl.textContent = '1';
    hanScoreEl.textContent = '0';
    openModal('modal-minigame');
  });

  document.getElementById('btn-start-mg').addEventListener('click', startMiniGame);
  document.getElementById('btn-start-num').addEventListener('click', startNumberGame);
  document.getElementById('btn-start-han').addEventListener('click', startHangulGame);
  document.getElementById('btn-close-minigame').addEventListener('click', () => {
    stopMiniGame(false);
    clearTimeout(numGame.nextTimer);
    clearTimeout(hanGame.nextTimer);
    numGame.running = false;
    hanGame.running = false;
    closeModal('modal-minigame');
  });

  function startMiniGame() {
    mg.running = true;
    mg.score = 0;
    mg.timeLeft = 15;
    mg.playerX = 50;
    mg.spawnTick = 0;
    mg.drops.forEach((d) => d.el.remove());
    mg.drops = [];
    mgStartOverlay.classList.add('hidden');
    mgPlayer.style.left = '50%';
    mgTime.textContent = mg.timeLeft;
    mgScore.textContent = mg.score;

    mg.timerId = setInterval(() => {
      mg.timeLeft -= 1;
      mgTime.textContent = mg.timeLeft;
      if (mg.timeLeft <= 0) {
        stopMiniGame(true);
      }
    }, 1000);

    mg.loopId = requestAnimationFrame(updateMiniGame);
  }

  function updateMiniGame() {
    if (!mg.running) return;
    mg.spawnTick += 1;
    if (mg.spawnTick % 24 === 0) {
      const r = Math.random();
      const item = r < 0.65
        ? { emoji: '💖', points: 10 }
        : r < 0.88
          ? { emoji: '🌟', points: 20 }
          : { emoji: '🌶️', points: -10 };
      const node = document.createElement('span');
      node.className = 'mg-drop';
      node.textContent = item.emoji;
      const x = 8 + Math.random() * 84;
      node.style.left = `${x}%`;
      node.style.top = '-24px';
      mgArea.appendChild(node);
      mg.drops.push({ el: node, x, y: -24, speed: 2.3 + Math.random() * 1.8, points: item.points });
    }

    const areaH = mgArea.clientHeight || 280;
    for (let i = mg.drops.length - 1; i >= 0; i -= 1) {
      const d = mg.drops[i];
      d.y += d.speed;
      d.el.style.top = `${d.y}px`;

      // 바구니 충돌 판정
      if (d.y >= areaH - 52 && d.y <= areaH - 12 && Math.abs(d.x - mg.playerX) < 11) {
        mg.score = Math.max(0, mg.score + d.points);
        mgScore.textContent = mg.score;
        if (d.points > 0) SFX.coin();
        else SFX.error();
        d.el.remove();
        mg.drops.splice(i, 1);
        continue;
      }

      if (d.y > areaH + 10) {
        d.el.remove();
        mg.drops.splice(i, 1);
      }
    }

    mg.loopId = requestAnimationFrame(updateMiniGame);
  }

  function stopMiniGame(reward) {
    mg.running = false;
    clearInterval(mg.timerId);
    cancelAnimationFrame(mg.loopId);
    mg.drops.forEach((d) => d.el.remove());
    mg.drops = [];

    if (reward) {
      const earnedCoins = Math.max(10, Math.floor(mg.score / 3));
      state.coins += earnedCoins;
      state.stats.happy = clamp(state.stats.happy + 25);
      state.stats.energy = clamp(state.stats.energy - 15);
      addExp(20);
      SFX.happy();
      closeModal('modal-minigame');
      spawnFX('💎');
      triggerHappyJump();
      showSpeech(`미니게임 완료! 💎${earnedCoins}코인 획득! ✨`);
      render();
      saveState();
    }
  }

  // 과일 숫자 맞추기 미니게임 로직 (5~9개, 보기 3개)
  function startNumberGame() {
    clearTimeout(numGame.nextTimer);
    numGame.running = true;
    numGame.round = 1;
    numGame.score = 0;
    numGame.locked = false;
    numStartOverlay.classList.add('hidden');
    renderNumberRound();
  }

  function renderNumberRound() {
    numGame.locked = false;
    numRoundEl.textContent = String(numGame.round);
    numScoreEl.textContent = String(numGame.score);

    const count = 5 + Math.floor(Math.random() * 5); // 5 ~ 9
    numGame.answer = count;
    const fruit = NUM_FRUITS[Math.floor(Math.random() * NUM_FRUITS.length)];

    numFruitBoard.innerHTML = '';
    for (let i = 0; i < count; i += 1) {
      const span = document.createElement('span');
      span.className = 'num-fruit-item';
      span.textContent = fruit;
      numFruitBoard.appendChild(span);
    }

    // 5~9 범위에서 정답 포함 서로 다른 3개 보기 생성 후 섞기
    const pool = [5, 6, 7, 8, 9].filter((n) => n !== count);
    pool.sort(() => Math.random() - 0.5);
    const choices = [count, pool[0], pool[1]].sort(() => Math.random() - 0.5);

    numFeedback.textContent = `${fruit} 이(가) 모두 몇 개일까요?`;
    numChoices.innerHTML = '';
    choices.forEach((num) => {
      const btn = document.createElement('button');
      btn.className = 'num-choice-btn';
      btn.textContent = String(num);
      btn.addEventListener('click', () => handleNumberChoice(num, btn));
      numChoices.appendChild(btn);
    });
  }

  function handleNumberChoice(selected, clickedBtn) {
    if (!numGame.running || numGame.locked) return;
    numGame.locked = true;

    const buttons = numChoices.querySelectorAll('button');
    buttons.forEach((b) => {
      b.disabled = true;
      if (Number(b.textContent) === numGame.answer) {
        b.classList.add('is-correct');
      }
    });

    if (selected === numGame.answer) {
      numGame.score += 1;
      numScoreEl.textContent = String(numGame.score);
      SFX.coin();
      numFeedback.textContent = '정답이에요! 똑똑해츄~ 🎉';
    } else {
      clickedBtn.classList.add('is-wrong');
      SFX.error();
      numFeedback.textContent = `아쉬워요! 정답은 ${numGame.answer}개예요!`;
    }

    numGame.nextTimer = setTimeout(() => {
      if (!numGame.running) return;
      if (numGame.round < NUM_TOTAL_ROUNDS) {
        numGame.round += 1;
        renderNumberRound();
      } else {
        finishNumberGame();
      }
    }, 850);
  }

  function rewardQuizMinigame(label, score, totalRounds, fxEmoji) {
    const earnedCoins = 5 + score * 4;
    const earnedExp = 20 + score * 10;
    state.coins += earnedCoins;
    state.stats.happy = clamp(state.stats.happy + 20);
    state.stats.energy = clamp(state.stats.energy - 10);
    closeModal('modal-minigame');
    addExp(earnedExp);
    SFX.happy();
    spawnFX(fxEmoji);
    triggerHappyJump();
    showSpeech(`${label} ${score}/${totalRounds} 정답! 💎${earnedCoins}코인 · EXP +${earnedExp}! ✨`);
    render();
    saveState();
  }

  function finishNumberGame() {
    numGame.running = false;
    rewardQuizMinigame('숫자게임', numGame.score, NUM_TOTAL_ROUNDS, '🍓');
  }

  // 한글 맞추기 미니게임 로직 (이모티콘 + 한글 카드 3개)
  function startHangulGame() {
    clearTimeout(hanGame.nextTimer);
    hanGame.running = true;
    hanGame.round = 1;
    hanGame.score = 0;
    hanGame.locked = false;
    hanGame.deck = [...HANGUL_WORDS].sort(() => Math.random() - 0.5).slice(0, HAN_TOTAL_ROUNDS);
    hanStartOverlay.classList.add('hidden');
    renderHangulRound();
  }

  function renderHangulRound() {
    hanGame.locked = false;
    hanRoundEl.textContent = String(hanGame.round);
    hanScoreEl.textContent = String(hanGame.score);

    const target = hanGame.deck[hanGame.round - 1];
    hanGame.answer = target.word;

    hanEmojiBoard.innerHTML = '';
    const span = document.createElement('span');
    span.className = 'han-emoji-display';
    span.textContent = target.emoji;
    hanEmojiBoard.appendChild(span);

    const distractors = HANGUL_WORDS
      .filter((item) => item.word !== target.word)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2)
      .map((item) => item.word);
    const choices = [target.word, ...distractors].sort(() => Math.random() - 0.5);

    hanFeedback.textContent = '이 그림은 무엇일까요?';
    hanChoices.innerHTML = '';
    choices.forEach((word) => {
      const btn = document.createElement('button');
      btn.className = 'num-choice-btn han-choice-btn';
      btn.textContent = word;
      btn.addEventListener('click', () => handleHangulChoice(word, btn));
      hanChoices.appendChild(btn);
    });
  }

  function handleHangulChoice(selected, clickedBtn) {
    if (!hanGame.running || hanGame.locked) return;
    hanGame.locked = true;

    const buttons = hanChoices.querySelectorAll('button');
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.textContent === hanGame.answer) {
        b.classList.add('is-correct');
      }
    });

    if (selected === hanGame.answer) {
      hanGame.score += 1;
      hanScoreEl.textContent = String(hanGame.score);
      SFX.coin();
      hanFeedback.textContent = `정답이에요! '${hanGame.answer}' 참 잘했어요! 🎉`;
    } else {
      clickedBtn.classList.add('is-wrong');
      SFX.error();
      hanFeedback.textContent = `아쉬워요! 정답은 '${hanGame.answer}'예요!`;
    }

    hanGame.nextTimer = setTimeout(() => {
      if (!hanGame.running) return;
      if (hanGame.round < HAN_TOTAL_ROUNDS) {
        hanGame.round += 1;
        renderHangulRound();
      } else {
        finishHangulGame();
      }
    }, 850);
  }

  function finishHangulGame() {
    hanGame.running = false;
    rewardQuizMinigame('한글게임', hanGame.score, HAN_TOTAL_ROUNDS, '🔤');
  }

  // 미니게임 조작 (마우스/터치/키보드)
  function movePlayerToClientX(clientX) {
    if (!mg.running) return;
    const rect = mgArea.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    mg.playerX = clamp(pct, 8, 92);
    mgPlayer.style.left = `${mg.playerX}%`;
  }

  mgArea.addEventListener('mousemove', (e) => movePlayerToClientX(e.clientX));
  mgArea.addEventListener('touchmove', (e) => {
    if (e.touches[0]) movePlayerToClientX(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (!mg.running) return;
    if (e.key === 'ArrowLeft') mg.playerX = clamp(mg.playerX - 7, 8, 92);
    if (e.key === 'ArrowRight') mg.playerX = clamp(mg.playerX + 7, 8, 92);
    mgPlayer.style.left = `${mg.playerX}%`;
  });

  // 효과음 토글 & 설정 모달
  el.btnSound.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    render();
    saveState();
  });

  el.btnSettings.addEventListener('click', () => openModal('modal-settings'));

  document.getElementById('btn-export-save').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `teeniping_save_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('input-import-save').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const loaded = JSON.parse(reader.result);
        if (!loaded || !loaded.activePetId || !loaded.stats) throw new Error('Invalid');
        state = { ...structuredClone(DEFAULT_STATE), ...loaded };
        lastRenderedVisualKey = '';
        render();
        saveState();
        closeModal('modal-settings');
        showSpeech('세이브 데이터를 불러왔어요! ✨');
      } catch {
        alert('올바른 세이브 파일(.json)이 아닙니다.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  document.getElementById('btn-reset-game').addEventListener('click', () => {
    if (!confirm('정말 처음부터 다시 키우시겠어요? 현재 진행 상황이 초기화됩니다.')) return;
    state = structuredClone(DEFAULT_STATE);
    lastRenderedVisualKey = '';
    saveState();
    render();
    closeModal('modal-settings');
    showSpeech('반가워! 나랑 처음부터 같이 놀자츄~ 💖');
  });

  // 모달 공통 닫기
  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }
  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
  const evolveModalEl = document.getElementById('modal-evolve');
  if (evolveModalEl) {
    evolveModalEl.addEventListener('click', (e) => {
      if (e.target === evolveModalEl) closeModal('modal-evolve');
    });
  }

  // 1초 주기 메인 육성 루프
  let tickCount = 0;
  setInterval(() => {
    tickCount += 1;
    if (state.isSleeping) {
      state.stats.energy = clamp(state.stats.energy + 1.2);
      state.stats.hunger = clamp(state.stats.hunger - 0.04);
      if (state.stats.energy >= 100) {
        state.isSleeping = false;
        showSpeech('푹 잤어요! 이제 같이 놀아요! ☀️');
      }
    } else {
      state.stats.hunger = clamp(state.stats.hunger - 0.14);
      state.stats.clean = clamp(state.stats.clean - (0.1 + state.poopCount * 0.08));
      state.stats.happy = clamp(state.stats.happy - 0.12);
      state.stats.energy = clamp(state.stats.energy - 0.09);

      if (tickCount % 45 === 0 && state.poopCount < 3 && Math.random() < 0.35) {
        state.poopCount += 1;
      }
      if ((state.stats.hunger < 15 || state.stats.clean < 15) && Math.random() < 0.08) {
        state.isSick = true;
      }
    }

    render();
    if (tickCount % 5 === 0) saveState();
  }, 1000);

  // 초기화 실행
  applyOfflineElapsed();
  render();
  saveState();
})();
