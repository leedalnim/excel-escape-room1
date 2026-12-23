let ctx, master, rainGain, rainLP, humGain, tune;
export let muted = false;
const noise = s => { const b = ctx.createBuffer(1, ctx.sampleRate * s, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
export function start() {
  if (ctx) { ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : .8; master.connect(ctx.destination);
  const s = ctx.createBufferSource(); s.buffer = noise(4); s.loop = true; rainLP = ctx.createBiquadFilter(); rainLP.type = 'lowpass'; rainLP.frequency.value = 5200; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 260;
  rainGain = ctx.createGain(); rainGain.gain.value = .16; s.connect(hp).connect(rainLP).connect(rainGain).connect(master); s.start();
  humGain = ctx.createGain(); humGain.gain.value = 0; for (const f of [60, 120, 180]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.value = .3 / (f / 60); o.connect(g).connect(humGain); o.start(); } humGain.connect(master);
}
export function mute(v) { muted = v; if (master) master.gain.setTargetAtTime(v ? 0 : .8, ctx.currentTime, .05); }
export function indoors(k) { if (!ctx) return; rainLP.frequency.setTargetAtTime(k ? 620 : 5200, ctx.currentTime, .4); rainGain.gain.setTargetAtTime(k ? .11 : .16, ctx.currentTime, .4); }
export function hum(v) { if (ctx) humGain.gain.setTargetAtTime(v, ctx.currentTime, .6); }
export function rainStop() { if (ctx) rainGain.gain.setTargetAtTime(0, ctx.currentTime, .3); }
function burst(dur, type, freq, q, vol, to, delay = 0) {
  if (!ctx) return; const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise(dur); f.type = type; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur); f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f).connect(g).connect(master); s.start(t);
}
function tone(f, dur, vol, type = 'sine', delay = 0, to) {
  if (!ctx) return; const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0006, t + dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur + .05);
}
export const sfx = {
  step: w => { burst(.09, 'lowpass', w ? 340 : 700, 1, .22); tone(78, .08, .1); },
  tick: () => { burst(.03, 'bandpass', 2600, 3, .3); }, beep: () => tone(1250, .08, .07, 'square'),
  bad: () => { tone(190, .16, .1, 'square'); tone(150, .24, .1, 'square', .17); }, good: () => { tone(880, .1, .09, 'square'); tone(1320, .2, .09, 'square', .11); },
  pick: () => { tone(620, .12, .1); tone(930, .22, .1, 'sine', .08); }, paper: () => burst(.22, 'highpass', 2400, .6, .16),
  unlock: () => { burst(.06, 'bandpass', 1700, 4, .6); burst(.09, 'bandpass', 900, 4, .5, 0, .12); },
  creak: () => { for (let i = 0; i < 9; i++) tone(170 + Math.random() * 90, .13, .035, 'sawtooth', i * .1, 210 + Math.random() * 120); },
  slam: () => { burst(.5, 'lowpass', 420, 1, 1, 60); tone(58, .5, .5); }, locked: () => { burst(.05, 'bandpass', 700, 3, .5); burst(.05, 'bandpass', 640, 3, .5, 0, .11); },
  power: () => { burst(.12, 'bandpass', 1500, 2, .7); tone(48, 1.4, .4, 'sawtooth', .05, 60); }, off: () => { burst(.2, 'bandpass', 900, 2, .6); tone(90, .9, .3, 'sawtooth', 0, 28); },
  thunder: (n = 1) => { burst(3.4, 'lowpass', 520, .6, 1.1 * n, 50, .25); burst(.5, 'lowpass', 1400, .6, .5 * n, 200, .2); },
  far: v => { burst(.12, 'lowpass', 260, 1, .5 * v); tone(62, .13, .32 * v); }, metal: () => { burst(.16, 'bandpass', 1900, 5, .5); burst(.3, 'bandpass', 720, 4, .4, 300, .22); },
  ring: () => { for (let k = 0; k < 2; k++) for (let i = 0; i < 14; i++) { tone(i % 2 ? 1180 : 1480, .06, .085, 'triangle', k * 1.05 + i * .045); } }, gas: () => burst(5, 'highpass', 3000, .7, .3, 1800), wind: () => burst(5, 'bandpass', 480, .8, .5, 260), fall: () => { burst(1.1, 'bandpass', 500, .8, .6, 1600); burst(.4, 'lowpass', 300, 1, 1.2, 60, 1.1); },
  heart: () => { tone(52, .16, .4); tone(46, .2, .34, 'sine', .22); },
  sting: () => { [98, 104, 147, 155, 233].forEach(f => tone(f, 3.4, .13, 'sawtooth')); burst(1, 'highpass', 2200, 1, .16); },
};
/* 7음절 × 7줄 가사에 맞춘 짧은 단조 선율 */
export function song(on) {
  if (!on) { clearInterval(tune); tune = 0; return; } if (tune || !ctx) return;
  const n = [0, 3, 7, 6, 3, 2, 0, -1, 2, 5, 3, 2, 0, -5]; let i = 0;
  tune = setInterval(() => { const f = 330 * 2 ** (n[i++ % n.length] / 12); tone(f, .62, .08, 'triangle'); if (i % 7 === 1) tone(f / 4, 1.6, .08); }, 330);
}
