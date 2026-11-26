// Web Audio API 기반 경량 효과음 모듈 (외부 파일 불필요)
window.SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration = 0.1, type = 'sine', volume = 0.12, delay = 0) {
    if (!enabled) return;
    const ac = getCtx();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    setEnabled(val) {
      enabled = !!val;
    },
    isEnabled() {
      return enabled;
    },
    pop() {
      tone(580, 0.08, 'sine', 0.12, 0);
      tone(780, 0.09, 'sine', 0.1, 0.05);
    },
    happy() {
      tone(523.25, 0.09, 'triangle', 0.12, 0);
      tone(659.25, 0.09, 'triangle', 0.12, 0.08);
      tone(783.99, 0.14, 'triangle', 0.14, 0.16);
    },
    evolve() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        tone(f, 0.16, 'triangle', 0.15, idx * 0.1);
      });
    },
    coin() {
      tone(987.77, 0.07, 'sine', 0.1, 0);
      tone(1318.51, 0.14, 'sine', 0.1, 0.07);
    },
    error() {
      tone(240, 0.14, 'sawtooth', 0.07, 0);
    },
  };
})();
