'use strict';
// ===== 効果音（WebAudio でピコピコ音を合成）=====
const Sfx = (() => {
  let ac = null;
  const SEQ = {
    cursor:   [[880, 0.03]],
    ok:       [[660, 0.04], [990, 0.05]],
    cancel:   [[440, 0.05], [330, 0.05]],
    hit:      [[180, 0.05, 'noise'], [120, 0.06, 'noise']],
    crit:     [[900, 0.04], [1200, 0.04], [200, 0.1, 'noise']],
    hurt:     [[120, 0.08, 'noise'], [80, 0.1, 'noise']],
    miss:     [[300, 0.06, 'triangle']],
    defeat:   [[600, 0.04], [400, 0.04], [250, 0.08]],
    spell:    [[523, 0.05], [659, 0.05], [784, 0.05], [1046, 0.08]],
    heal:     [[784, 0.06, 'triangle'], [988, 0.06, 'triangle'], [1318, 0.1, 'triangle']],
    encounter:[[200, 0.05], [300, 0.05], [200, 0.05], [400, 0.08]],
    run:      [[700, 0.03], [500, 0.03], [300, 0.05]],
    win:      [[523, 0.1], [659, 0.1], [784, 0.1], [1046, 0.25]],
    lvup:     [[784, 0.1], [784, 0.1], [784, 0.1], [1046, 0.3]],
    stairs:   [[400, 0.05], [300, 0.05], [200, 0.08]],
    chest:    [[523, 0.08], [784, 0.08], [1046, 0.15]],
    inn:      [[392, 0.2, 'triangle'], [523, 0.2, 'triangle'], [659, 0.2, 'triangle'], [784, 0.4, 'triangle']],
    bump:     [[90, 0.05, 'square']],
    poison:   [[150, 0.06, 'noise']],
    door:     [[300, 0.06, 'triangle'], [450, 0.08, 'triangle']],
  };
  function unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
    }
    if (ac.state === 'suspended') ac.resume();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, unlock, { passive: true }));

  let noiseBuf = null;
  function noise() {
    if (noiseBuf) return noiseBuf;
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }
  function play(name) {
    if (!ac || !Game.settings.sound) return;
    const seq = SEQ[name]; if (!seq) return;
    let t = ac.currentTime + 0.01;
    for (const [f, dur, type] of seq) {
      const g = ac.createGain();
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      g.connect(ac.destination);
      if (type === 'noise') {
        const s = ac.createBufferSource(); s.buffer = noise();
        const bp = ac.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = f * 8;
        s.connect(bp); bp.connect(g); s.start(t); s.stop(t + dur);
      } else {
        const o = ac.createOscillator(); o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
        o.connect(g); o.start(t); o.stop(t + dur);
      }
      t += dur;
    }
  }
  return { play };
})();
