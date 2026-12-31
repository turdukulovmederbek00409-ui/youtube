// "Nobody Could Stop FEAR" — original story, drawn as a pure function of time (seconds).
const L = require('./engine.js');
const { W, H, G, clamp, lerp, E, rnd, noise, kf, P, pose, walk, mix, fighter, glow, flameHair, crown, cape, scarf, spikes, text, pop, createCanvas } = L;
const DUR = 38;
const C = { fear: '#a24dff', rage: '#ff4326', pride: '#ffc22e', cour: '#2fc4ff', hope: '#7dffc4', kid: '#c39bff', red: '#ff2b3d' };
const S = (t, a, b, e = 'io') => E[e](clamp((t - a) / (b - a)));

// ---------- prerendered layers ----------
const mk = (w, h, f) => { const s = createCanvas(w, h); f(s.getContext('2d'), w, h); return s; };
const skyOf = (stops) => mk(8, H, (x) => { const g = x.createLinearGradient(0, 0, 0, H); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, 8, H); });
const SKY = {
  night: skyOf([[0, '#07041a'], [.35, '#160a3c'], [.62, '#3a1670'], [.75, '#6a2aa0'], [1, '#12071f']]),
  red: skyOf([[0, '#0c0208'], [.35, '#33060f'], [.62, '#7a0f1c'], [.75, '#c92a22'], [1, '#1b0508']]),
  dark: skyOf([[0, '#030208'], [.4, '#0b0618'], [.65, '#1b0d33'], [.75, '#2b154b'], [1, '#07040d']]),
  dawn: skyOf([[0, '#1b2a6b'], [.35, '#5a4aa8'], [.58, '#ef7f8f'], [.74, '#ffd08a'], [1, '#3b2340']]),
};
const LW = 3200, LH = 900;
const city = (seed, hmin, hmax, wmin, wmax, col, win) => mk(LW, LH, (x) => {
  let p = 0, i = seed; while (p < LW) {
    const w = lerp(wmin, wmax, rnd(i)), h = lerp(hmin, hmax, rnd(i + .5)); x.fillStyle = col; x.fillRect(p, LH - h, w - 6, h);
    if (rnd(i + .7) > .6) x.fillRect(p + w * .4, LH - h - 60, 6, 60);
    if (rnd(i + .2) > .7) { x.beginPath(); x.moveTo(p, LH - h); x.lineTo(p + w * .5, LH - h - 46); x.lineTo(p + w - 6, LH - h); x.fill(); }
    if (win) for (let a = p + 16; a < p + w - 28; a += 30) for (let b = LH - h + 24; b < LH - 40; b += 44) if (rnd(a * 1.3 + b * 2.7) > .74) { x.fillStyle = win; x.globalAlpha = .25 + rnd(a + b) * .5; x.fillRect(a, b, 12, 18); x.globalAlpha = 1; x.fillStyle = col; }
    p += w; i += 1.37;
  }
});
const FAR = city(11, 180, 620, 90, 200, '#1c0d3a', '#b77bff'), NEAR = city(47, 90, 360, 130, 280, '#0c051b', '#ffb35c');
const GROUND = mk(8, 1400, (x) => { const g = x.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#2a1250'); g.addColorStop(.06, '#180a30'); g.addColorStop(.4, '#0c0519'); g.addColorStop(1, '#05020a'); x.fillStyle = g; x.fillRect(0, 0, 8, 1400); });
const VIG = mk(270, 480, (x) => { const g = x.createRadialGradient(135, 240, 90, 135, 240, 300); g.addColorStop(0, '#00000000'); g.addColorStop(1, '#00000080'); x.fillStyle = g; x.fillRect(0, 0, 270, 480); });
const HZ = G - 70; // horizon

// ---------- effects ----------
function burst(c, t, t0, x, y, n, col, sp, life, seed = 1, grav = 900, size = 9) {
  const u = t - t0; if (u < 0 || u > life) return; const k = 1 - u / life;
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = col; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = rnd(seed + i * 1.7) * 6.283, v = sp * (.3 + .7 * rnd(seed + i * 2.9)), d = v * (1 - Math.exp(-3.2 * u)) / 3.2, w = v * Math.exp(-3.2 * u) * .04;
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + grav * u * u * .5; if (py > G + 30) continue;
    c.globalAlpha = k; c.lineWidth = size * k * (.4 + rnd(i + seed)); c.beginPath(); c.moveTo(px, py); c.lineTo(px - Math.cos(a) * w, py - Math.sin(a) * w - grav * u * .02); c.stroke();
  } c.restore();
}
function ring(c, t, t0, x, y, r, col, d = .4, flat = 1, lw = 26) {
  const u = (t - t0) / d; if (u < 0 || u > 1) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - u; c.strokeStyle = col; c.lineWidth = lw * (1 - u) + 1;
  c.beginPath(); c.ellipse(x, y, r * E.out(u), r * E.out(u) * flat, 0, 0, 7); c.stroke(); c.restore();
}
function star(c, t, t0, x, y, r, col = '#fff', d = .13, seed = 3) {
  const u = (t - t0) / d; if (u < 0 || u > 1) return; c.save(); c.translate(x, y); c.rotate(rnd(seed) * 6); c.globalCompositeOperation = 'lighter'; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 40;
  c.beginPath(); for (let i = 0; i < 18; i++) { const q = (i % 2 ? .28 : .65 + .5 * rnd(seed + i)) * r * (1 - u * .5), a = i / 18 * 6.283; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); c.restore();
}
function smoke(c, t, x, y, n, col, r, spread, up, seed = 0, a = .35) {
  for (let i = 0; i < n; i++) { const q = (t * (.5 + rnd(seed + i) * .5) + rnd(seed + i * 3.1)) % 1; glow(c, x + (rnd(seed + i * 5.3) - .5) * spread + Math.sin(t * 2 + i) * 14, y - q * up, r * (.5 + q), col, a * Math.sin(q * Math.PI), 'source-over'); }
}
function dust(c, t, t0, x, col = '#8d6bb8', r = 420, life = .9, seed = 1) {
  const u = (t - t0) / life; if (u < 0 || u > 1) return;
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, d = E.out(u) * r * (.25 + rnd(seed + i)); glow(c, x + s * d, G + 6 - rnd(i + seed) * 60 * u - 20, 50 + 90 * u * rnd(i * 2 + seed), col, .5 * (1 - u), 'source-over'); }
}
function crack(c, x, k, sc = 1, seed = 1, col = '#d9b5ff') {
  if (k <= 0) return; c.save(); c.translate(x, G + 14); c.scale(sc, sc * .34); c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 16; c.lineWidth = 7; c.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + rnd(seed + i); let px = 0, py = 0; c.beginPath(); c.moveTo(0, 0); for (let j = 1; j <= 5; j++) { const r = 62 * j * clamp(k * 5 - j + 1), b = a + (rnd(seed + i * 5 + j) - .5) * .7; px = Math.cos(b) * r; py = Math.sin(b) * r; c.lineTo(px, py); } c.stroke(); } c.restore();
}
function suck(c, t, a, b, x0, y0, x1, y1, col, seed = 0) { // coloured soul drawn from one point into another
  if (t < a || t > b + .25) return; const n = 46;
  for (let i = 0; i < n; i++) {
    const q = (t - lerp(a, b - .45, i / n)) / .55; if (q < 0 || q > 1) continue; const k = E.in(q) * .5 + q * .5, sx = x0 + (rnd(seed + i) - .5) * 190, sy = y0 - rnd(seed + i * 2) * 170;
    const cx = (sx + x1) / 2 + (rnd(seed + i * 3) - .5) * 260, cy = Math.min(sy, y1) - 120 * rnd(i + seed);
    const x = (1 - k) ** 2 * sx + 2 * k * (1 - k) * cx + k * k * x1, y = (1 - k) ** 2 * sy + 2 * k * (1 - k) * cy + k * k * y1; glow(c, x, y, 34 * (1 - k * .55), col, .95);
    glow(c, x, y, 11 * (1 - k * .5), '#ffffff', .8);
  }
}
function speedlines(c, t, a, col = '#ffffff', n = 34, cx = W / 2, cy = 900, inner = 430) { // screen space
  if (a <= 0) return; const f = Math.floor(t * 24); c.save(); c.globalAlpha = a; c.fillStyle = col;
  for (let i = 0; i < n; i++) { const an = (i + rnd(f + i)) / n * 6.283, w = .008 + rnd(f * 3 + i) * .02, r = inner * (.9 + rnd(f + i * 7) * .6); c.beginPath(); c.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r * 1.35); c.lineTo(cx + Math.cos(an - w) * 1700, cy + Math.sin(an - w) * 1700); c.lineTo(cx + Math.cos(an + w) * 1700, cy + Math.sin(an + w) * 1700); c.fill(); } c.restore();
}
function wind(c, t, a, dir = -1, y0 = 700, y1 = 1500) { if (a <= 0) return; c.save(); c.strokeStyle = '#ffffff'; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const q = (t * (1.6 + rnd(i)) + rnd(i * 3)) % 1, x = dir < 0 ? W + 300 - q * (W + 700) : q * (W + 700) - 300, y = lerp(y0, y1, rnd(i * 7)); c.globalAlpha = a * .5 * Math.sin(q * Math.PI); c.lineWidth = 2 + rnd(i) * 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 200 + rnd(i) * 220, y + 8); c.stroke(); } c.restore(); }

// ---------- global timing data ----------
const HITS = [[.34, 26], [1.66, 46], [4.12, 40], [9.5, 20], [9.78, 20], [10.06, 24], [10.3, 14], [10.44, 14], [10.58, 14], [10.72, 14], [10.86, 14], [11.0, 18], [11.62, 44], [13.5, 48], [14.12, 26], [19.0, 22], [27.3, 44], [35.1, 26]];
const FLASH = [[.34, .07, '#fff', .75], [1.66, .1, '#fff', .8], [4.12, .09, '#fff', .8], [11.62, .1, '#fff', .9], [13.5, .09, '#fff', .8], [27.3, 1.1, '#fff', 1], [35.1, .18, '#ff2b3d', .5]];
const shake = (t) => { let a = 0; for (const [q, s] of HITS) if (t >= q) a += s * Math.exp(-(t - q) * 9); if (t > 19 && t < 20.7) a += 9; if (t > 26 && t < 27.3) a += 14 * (t - 26) / 1.3; if (t > 34.2 && t < 36.4) a += 7; return a; };
const CUTS = [3.3, 6.1, 7.3, 9.0, 12.2, 13.25, 15.4, 18.7, 20.6, 22.9, 25.3, 27.45, 30.9, 33.9];

function camera(c, t, cx, cy, z, rot = 0) { const a = shake(t); c.translate(W / 2 + noise(t * 3, 1) * a, H / 2 + noise(t * 3, 5) * a); c.rotate(rot + noise(t * 2, 9) * a * .0006); c.scale(z, z); c.translate(-cx, -cy); }
function bg(c, t, cx, cy, z, m, m2, k = 0, rot = 0) {
  c.drawImage(SKY[m], 0, 0, W, H); if (m2 && k > 0) { c.save(); c.globalAlpha = k; c.drawImage(SKY[m2], 0, 0, W, H); c.restore(); }
  c.save(); camera(c, t, cx, cy, z, rot);
  for (let i = 0; i < 60; i++) { c.globalAlpha = (m === 'dawn' || (m2 === 'dawn' && k > .5) ? .15 : .7) * (.5 + .5 * Math.sin(t * 2 + i)); c.fillStyle = '#fff'; const q = 1.5 + rnd(i) * 3; c.fillRect(cx * .85 - 1100 + rnd(i * 3) * 2400, HZ - 1500 + rnd(i * 5) * 1100, q, q); } c.globalAlpha = 1;
  const dawn = m === 'dawn' ? 1 : m2 === 'dawn' ? k : 0;
  if (dawn) { glow(c, cx * .85 + 80, HZ - 60 - 560 * dawn, 760, '#ffcf7a', .55 * dawn); c.fillStyle = '#fff1c9'; c.globalAlpha = dawn; c.beginPath(); c.arc(cx * .85 + 80, HZ - 560 * dawn, 120, 0, 7); c.fill(); c.globalAlpha = 1; }
  else { const red = m === 'red' ? 1 : m2 === 'red' ? k : 0; glow(c, cx * .9 + 230, HZ - 860, 420, red > .5 ? '#ff5040' : '#b9a0ff', .4); c.fillStyle = red > .5 ? '#ffb3a0' : '#e6dcff'; c.beginPath(); c.arc(cx * .9 + 230, HZ - 860, 105, 0, 7); c.fill(); }
  c.drawImage(FAR, cx * .7 - 1440, HZ - LH + 8); c.drawImage(NEAR, cx * .45 - 1300, HZ - LH + 8);
  c.drawImage(GROUND, cx - 2000, HZ, 4000, 1400);
  c.strokeStyle = dawn > .5 ? '#ffc98a' : '#7a3fc4'; c.globalAlpha = .28; c.lineWidth = 3; for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(540 + i * 110, HZ); c.lineTo(540 + i * 420, HZ + 900); c.stroke(); } [30, 90, 190, 360, 640].forEach(d => { c.beginPath(); c.moveTo(cx - 2000, HZ + d); c.lineTo(cx + 2000, HZ + d); c.stroke(); }); c.globalAlpha = 1;
}
const under = (c, x, col, r = 150, a = .5) => { c.save(); c.translate(x, G + 14); c.scale(1, .16); glow(c, 0, 0, r, col, a); c.restore(); };

// ---------- characters ----------
function fear(c, o) {
  const { x, s, t, col = C.fear, a = 1 } = o; under(c, x, col, 260 * s, .55 * a);
  glow(c, x, G - 200 * s, 330 * s, col, .3 * a); smoke(c, t, x, G - 40, 14, '#150727', 80 * s, 240 * s, 420 * s, 3, .55 * a);
  const r = fighter(c, { dir: -1, eyes: 'evil', claws: true, w: 32, r: 47, arm: 68, fill: '#08030f', blur: 34, hair: spikes(t, col, '#08030f'), ...o, col });
  return r;
}
const rage = (c, o) => { under(c, o.x, C.rage); return fighter(c, { col: C.rage, eyes: 'angry', hair: flameHair(o.t, '#ff7a1f'), ...o }); };
const pride = (c, o) => { under(c, o.x, C.pride); return fighter(c, { col: C.pride, eyes: 'angry', hair: crown('#ffdf6b'), behind: cape(o.t, '#b3202c', o.blow || 0), ...o }); };
const cour = (c, o) => { under(c, o.x, C.cour); return fighter(c, { col: C.cour, eyes: 'angry', behind: scarf(o.t, '#ff3b4e', o.blow ?? 20), ...o }); };
const hope = (c, o) => { const s = o.s || .58; under(c, o.x, C.hope, 170, .7); glow(c, o.x, G - 110 * s / .58, 200, C.hope, .28); return fighter(c, { col: C.hope, eyes: 'wide', r: 50, w: 29, blur: 26, behind: scarf(o.t, '#ffd76b', o.blow ?? 10), ...o, s }); };
const kid = (c, o) => { const s = o.s || .58; under(c, o.x, C.kid, 150, .5); return fighter(c, { col: C.kid, eyes: 'sad', r: 50, w: 29, blur: 22, ...o, s }); };
function ghost(draw, c, t, n = 3, dt = .035) { for (let i = n; i > 0; i--) { c.save(); c.globalAlpha = .3 * (1 - i / (n + 1)); draw(t - i * dt, true); c.restore(); } return draw(t); }
function tag(c, name, x, y, col, k = 1, size = 54) { if (k > 0) text(c, name, x, y, size, col, { k, glow: col }); }

// screen-space headline: words = [[text, colour], ...] per line
const meas = createCanvas(8, 8).getContext('2d');
function head(c, t, a, b, lines, size = 96, y = 300) {
  if (t < a || t > b) return; const k = a === 0 ? 1 : pop(t, a, .2), out = clamp((b - t) / .12); c.save(); c.globalAlpha = out;
  lines.forEach((words, i) => {
    meas.font = `900 ${size}px "Inter Display"`; const full = words.map(w => w[0]).join(' '), w = meas.measureText(full).width, sz = Math.min(1, 940 / w), sp = meas.measureText(' ').width * sz; let x = W / 2 - w * sz / 2;
    c.save(); c.translate(W / 2, y + i * size * 1.08); c.scale(k, k); c.translate(-W / 2, 0);
    for (const [s, col] of words) { meas.font = `900 ${size * sz}px "Inter Display"`; const ww = meas.measureText(s).width; text(c, s, x, 0, size * sz, col || '#fff', { align: 'left', glow: col && col !== '#fff' ? col : null }); x += ww + sp; } c.restore();
  }); c.restore();
}

// ---------- shots ----------
const shots = [
  // 0 — RAGE is caught in the first half second and devoured
  [0, 3.3, (c, t) => {
    const z = kf(t, [[0, 1.22], [.34, 1.3, 'in'], [1.1, 1.36], [1.45, 1.08], [1.6, 1.05], [2.3, 1.05], [3.3, .98]]), cx = kf(t, [[0, 520], [1.1, 560], [1.7, 560], [3.3, 600]]); bg(c, t, cx, 1010, z, 'night');
    const g = kf(t, [[2.35, 1.5], [2.6, 1.72, 'back'], [2.75, 1.66], [3.0, 1.86, 'back']]), fx = 760;
    crack(c, 420, S(t, 1.66, 1.8, 'out'), 1.25, 4);
    const f = fear(c, { x: fx, s: g, t, p: pose(t, [[0, 'loom'], [.3, 'catchF', 'in'], [1.05, 'catchF'], [1.42, 'lift', 'back'], [1.52, 'lift'], [1.66, 'slam', 'in'], [2.0, 'slam'], [2.3, 'suck'], [3.0, 'suck'], [3.3, 'roar']]), mouth: S(t, 2.1, 2.3) * (1.2 + .3 * Math.sin(t * 30)) + (t < 1.2 ? S(t, .5, .7) * .5 : 0) });
    if (t < 2.25) {
      const drawR = (q, gh) => {
        const x = kf(q, [[-.2, 80], [0, 230], [.34, 505, 'in'], [1.05, 500], [1.42, 640], [1.52, 640], [1.66, 440, 'in'], [2.3, 420]]) + (q > .4 && q < 1.05 ? noise(q * 3) * 7 : 0), y = kf(q, [[-.2, G - 330], [0, G - 250], [.34, G - 60, 'in'], [1.05, G - 60], [1.42, G - 470, 'out'], [1.52, G - 480], [1.66, G - 20, 'in'], [3, G - 10]]);
        return rage(c, { x, y, t: q, s: 1.12, blur: gh ? 0 : 30, alpha: 1 - S(q, 1.85, 2.2), eyes: q < .5 ? 'angry' : q < 1.66 ? 'wide' : 'dead', p: pose(q, [[0, 'punchR'], [.34, 'punchR'], [.6, 'shock'], [1.05, 'shock'], [1.42, 'tumble'], [1.66, 'lie', 'in']]) });
      };
      const r = ghost(drawR, c, t, t < .4 || (t > 1.52 && t < 1.7) ? 4 : 0); if (t < .5) { glow(c, r.hand[0], r.hand[1], 0, '#fff'); }
      if (t < 1.6) tag(c, 'RAGE', kf(t, [[0, 270], [.34, 400], [1.05, 400], [1.42, 560]]), kf(t, [[0, G - 760], [.34, G - 500], [1.05, G - 500], [1.42, G - 900]]), C.rage, 1 - S(t, 1.02, 1.12));
    }
    star(c, t, .34, 600, G - 270, 330, '#ffd9a0', .16); ring(c, t, .34, 600, G - 270, 520, '#ff8a4a'); burst(c, t, .34, 600, G - 270, 60, '#ffb060', 1900, .7, 3);
    star(c, t, 1.66, 430, G - 40, 420, '#fff', .16, 8); ring(c, t, 1.66, 430, G + 10, 800, '#d7a6ff', .5, .22, 34); burst(c, t, 1.66, 430, G - 20, 70, '#ff7040', 2300, .9, 5); dust(c, t, 1.66, 430);
    suck(c, t, 1.95, 2.9, 430, G - 20, fx - 40, G - 255 * g / 1 + 60, C.rage, 2); tag(c, 'FEAR', fx + 20, G - 455 * g, '#c98bff', t < 1.5 ? 1 - S(t, 1.05, 1.2) : pop(t, 2.95), 64);
  }],
  // 1 — the rule: every defeated emotion makes him bigger
  [3.3, 6.1, (c, t) => {
    const z = kf(t, [[3.3, .96], [4.1, 1.06], [4.3, .94, 'out'], [6.1, .84]]); bg(c, t, 560, 960, z, 'night');
    const g = kf(t, [[4.7, 1.86], [4.95, 2.12, 'back'], [5.1, 2.05], [5.4, 2.38, 'back']]), fx = 600;
    const f = fear(c, { x: fx, s: g, t, p: pose(t, [[3.3, 'roar'], [3.55, 'look'], [3.85, 'windup', 'out'], [4.02, 'windup'], [4.12, 'smack', 'in'], [4.4, 'smack'], [4.7, 'suck'], [5.4, 'suck'], [5.8, 'roar', 'back']]), dir: -1, mouth: S(t, 4.5, 4.7) * (1.2 + .3 * Math.sin(t * 30)) });
    if (t < 4.12) { const dr = (q, gh) => pride(c, { x: kf(q, [[3.3, 175], [3.75, 205], [4.12, 300, 'in']]), y: kf(q, [[3.3, G - 700], [3.75, G - 740, 'out'], [4.12, G - 420, 'in']]), t: q, s: 1.12, blow: 50, blur: gh ? 0 : 30, p: pose(q, [[3.3, 'hover'], [3.8, 'flyKick'], [4.12, 'flyKick']]) }); ghost(dr, c, t, 4); tag(c, 'PRIDE', kf(t, [[3.3, 215], [3.75, 235], [4.12, 330, 'in']]), kf(t, [[3.3, G - 1200], [3.75, G - 1240, 'out'], [4.12, G - 960, 'in']]), C.pride, pop(t, 3.34, .14), 72); }
    else if (t < 4.8) { const q = t - 4.12, x = 300 - q * 1500, y = G - 420 - 700 * q + 1500 * q * q; if (y < G) pride(c, { x: Math.max(x, 130), y, t, s: 1.12, blow: 60, eyes: 'dead', p: mix(P.tumble, P.lie, .2).map((v, i) => i === 3 ? -q * 14 : v), alpha: 1 - S(t, 4.45, 4.65) }); }
    if (t > 4.12) { const q = t - 4.12, by = Math.min(G - 6, G - 800 - 500 * q + 1900 * q * q); c.save(); c.translate(330 + q * 90, by); c.rotate(by < G - 6 ? q * 11 : .25); crown('#ffdf6b')(c, [0, 40], 44); c.restore(); }
    star(c, t, 4.12, 320, G - 480, 420, '#fff', .16, 5); ring(c, t, 4.12, 320, G - 480, 640, '#ffd76b'); burst(c, t, 4.12, 320, G - 480, 70, '#ffd76b', 2300, .9, 9);
    suck(c, t, 4.4, 5.35, 170, G - 60, fx - 60, G - 240 * g, C.pride, 7); if (t > 5.4) { ring(c, t, 5.45, fx, G + 10, 900, C.fear, .5, .2); ring(c, t, 5.6, fx, G + 10, 900, C.fear, .5, .2); }
  }],
  // 2 — close-up: courage
  [6.1, 7.3, (c, t) => {
    const z = kf(t, [[6.1, 2.0], [7.3, 2.25, 'lin']]); bg(c, t, 520, G - 235, z, 'night', 'dark', .4);
    cour(c, { x: 470, t, s: 1.15, blow: 60, p: mix(P.stand, P.guard, S(t, 6.35, 6.75, 'back')) }); smoke(c, t, 700, G, 8, '#3a1a66', 90, 700, 380, 9, .3); tag(c, 'COURAGE', 520, G - 470, C.cour, pop(t, 6.2), 46);
  }],
  // 3 — wide: he stands between FEAR and HOPE
  [7.3, 9.0, (c, t) => {
    const z = kf(t, [[7.3, .86], [9, .92, 'lin']]); bg(c, t, 520, 930, z, 'night', 'dark', .4);
    fear(c, { x: 850, s: 2.4, t, p: pose(t, [[7.3, 'loom'], [8.4, 'loom'], [9, 'look']]), mouth: .4 + .2 * Math.sin(t * 5) });
    hope(c, { x: 130, t, p: P.hide, eyes: 'scared' }); tag(c, 'HOPE', 130, G - 270, C.hope, pop(t, 7.65), 44);
    const k = S(t, 7.9, 8.5); cour(c, { x: lerp(215, 330, k), t, s: 1.15, blow: 40, p: mix(P.stand, P.guard, k) });
  }],
  // 4 — the fight; hits land, but each one feeds him
  [9.0, 12.2, (c, t) => {
    const z = kf(t, [[9, .95], [9.5, 1.12, 'in'], [11.1, 1.16], [11.4, 1.0], [11.6, 1.25, 'in'], [12.2, 1.45]]), cx = kf(t, [[9, 420], [9.5, 560], [11.4, 560], [11.62, 620]]), cy = kf(t, [[9, 960], [11.1, 1000], [11.6, 760], [12.2, 700]]); bg(c, t, cx, cy, z, 'night', 'dark', .4, kf(t, [[11.4, 0], [11.62, -.06, 'in']]));
    const fl = [9.5, 9.78, 10.06, 10.3, 10.44, 10.58, 10.72, 10.86, 11.0], g = 2.4, fx = 850 + kf(t, [[9.5, 0], [11, 60]]); let kick = 0; for (const q of fl) if (t >= q) kick += Math.exp(-(t - q) * 14);
    const bp = pose(t, [[9, 'loom'], [9.45, 'block', 'out'], [11.3, 'block'], [11.6, 'look'], [11.66, 'shock', 'in'], [12.2, 'shock']]).slice(); bp[2] -= kick * .06; bp[4] += kick * .05; fear(c, { x: fx + kick * 10, s: g, t, p: bp, eyes: t > 11.62 ? 'angry' : 'evil' });
    const ks = [[9, 'guard'], [9.2, 'crouch']]; fl.forEach((q, i) => { const d = i < 3 ? .1 : .055; ks.push([q - d, 'guard'], [q, i % 2 ? 'punchL' : 'punchR', 'in'], [q + .03, i % 2 ? 'punchL' : 'punchR']); }); ks.push([11.25, 'crouch'], [11.45, 'flyKick', 'out'], [11.9, 'flyKick'], [12.2, 'tumble']);
    const dr = (q, gh) => cour(c, { x: kf(q, [[9, 330], [9.2, 310], [9.48, 600, 'in'], [11, 655], [11.25, 600], [11.62, 700, 'in'], [12.2, 640]]), y: kf(q, [[11.2, G], [11.62, G - 640, 'in'], [11.85, G - 650], [12.2, G - 560]]), t: q, s: 1.15, blow: 70, blur: gh ? 0 : 30, p: pose(q, ks) }); ghost(dr, c, t, (t > 9.2 && t < 9.5) || t > 11.25 ? 4 : 1);
    fl.forEach((q, i) => { const x = 770 + rnd(i) * 60, y = G - 420 - (rnd(i * 3) - .5) * 200; star(c, t, q, x, y, i < 3 ? 260 : 190, '#bff0ff', .11, i); burst(c, t, q, x, y, 22, '#7fe0ff', 1500, .45, i * 7 + 1); ring(c, t, q, x, y, 230, C.cour, .25, 1, 14); });
    star(c, t, 11.62, 835, G - 960, 520, '#fff', .2, 12); ring(c, t, 11.62, 835, G - 960, 700, '#9fe8ff', .5); ring(c, t, 11.7, 835, G - 960, 520, '#ffffff', .5); burst(c, t, 11.62, 835, G - 960, 90, '#9fe8ff', 2600, .9, 40);
  }],
  // 5 — FEAR smiles
  [12.2, 13.25, (c, t) => {
    const z = kf(t, [[12.2, 1.5], [13.25, 1.72, 'lin']]); bg(c, t, 600, kf(t, [[12.2, G - 760], [13.1, G - 850]]), z, 'night', 'red', S(t, 12.4, 13));
    fear(c, { x: 640, s: kf(t, [[12.2, 2.4], [12.7, 2.45], [13.1, 2.62, 'back']]), t, p: pose(t, [[12.2, 'shock'], [12.7, 'touched', 'out'], [13.0, 'loom', 'back']]), mouth: S(t, 12.55, 12.8, 'back') * 1.5, eyes: t < 12.55 ? 'normal' : 'evil' });
  }],
  // 6 — COURAGE is struck down
  [13.25, 15.4, (c, t) => {
    const z = kf(t, [[13.25, .92], [13.5, 1.0, 'in'], [14.2, .95], [15.4, 1.2]]), cx = kf(t, [[13.25, 560], [13.5, 560], [14.12, 400, 'out'], [15.4, 330]]), cy = kf(t, [[13.25, 940], [14.2, 960], [15.4, 1130]]); bg(c, t, cx, cy, z, 'red', 'dark', S(t, 14, 15.2));
    fear(c, { x: 860, s: 2.62, t, p: pose(t, [[13.25, 'windup'], [13.4, 'windup'], [13.5, 'smack', 'in'], [14, 'smack'], [14.6, 'loom']]), mouth: .5 });
    crack(c, 235, S(t, 14.12, 14.3, 'out'), 1.1, 9); const dr = (q, gh) => cour(c, { x: kf(q, [[13.25, 600], [13.5, 560], [14.12, 240, 'lin'], [14.5, 175, 'out']]), y: kf(q, [[13.25, G - 330], [13.5, G - 380], [13.8, G - 560, 'out'], [14.12, G - 10, 'in']]), t: q, s: 1.15, blow: q < 14.2 ? 60 : 8, blur: gh ? 0 : 30, eyes: q < 13.5 ? 'wide' : q < 14.6 ? 'dead' : 'sad', p: q > 13.5 && q < 14.12 ? P.tumble.map((v, i) => i === 3 ? -(q - 13.5) * 13 : v) : pose(q, [[13.25, 'shock'], [13.5, 'shock'], [14.12, 'lie'], [14.5, 'lie'], [15.0, 'kneel'], [15.4, 'kneel']]) }); ghost(dr, c, t, t > 13.45 && t < 14.15 ? 4 : 0);
    star(c, t, 13.5, 580, G - 640, 460, '#fff', .16, 3); ring(c, t, 13.5, 580, G - 640, 700, C.fear); burst(c, t, 13.5, 580, G - 640, 70, '#d9a6ff', 2400, .8, 21); ring(c, t, 14.12, 240, G + 10, 600, '#9fe8ff', .45, .2); dust(c, t, 14.12, 240, '#6d86b8', 340); burst(c, t, 14.12, 240, G - 10, 40, '#9fe8ff', 1500, .7, 33);
  }],
  // 7 — only HOPE is left
  [15.4, 18.7, (c, t) => {
    const z = kf(t, [[15.4, .8], [18.7, .9, 'lin']]); bg(c, t, 560, 890, z, 'dark', 'red', .25);
    cour(c, { x: 40, t, s: 1.15, blow: 6, eyes: 'sad', p: P.kneel }); const st = clamp((t - 16) / 1.1), fx = lerp(980, 810, st), wp = walk(t * 6.2, .8);
    fear(c, { x: fx, s: 2.95, t, p: mix(mix(wp, P.loom, .55), P.look, S(t, 17.2, 17.9)), mouth: .3 + S(t, 17.4, 18.2) * .6 });
    const q = noise(t * 5) * 3; hope(c, { x: 260 + q, t, eyes: 'scared', p: mix(P.hide, P.cover, S(t, 17.2, 17.6)) }); c.save(); c.globalAlpha = .5 * S(t, 16.6, 18.2); c.translate(260, G + 12); c.scale(1, .2); glow(c, 0, 0, 900, '#000000', .9, 'source-over'); c.restore();
    [16.35, 16.9].forEach(k => { dust(c, t, k, fx - 60, '#6b3fa0', 260, .6, k); ring(c, t, k, fx - 60, G + 10, 420, C.fear, .4, .2, 16); });
  }],
  // 8 — he roars; she stays
  [18.7, 20.6, (c, t) => {
    const z = kf(t, [[18.7, 1.02], [19, 1.14, 'out'], [20.6, 1.2]]); bg(c, t, 470, 990, z, 'red');
    const f = fear(c, { x: 830, s: 2.95, t, p: pose(t, [[18.7, 'look'], [18.98, 'roar', 'back']]).map((v, i) => i === 2 ? v + .5 * S(t, 18.9, 19.2) : i === 4 ? v + .35 : v), mouth: 1.2 + 1.5 * S(t, 18.9, 19.1) + .25 * Math.sin(t * 50), col: '#d23bff' });
    hope(c, { x: 250 - 26 * S(t, 19, 19.4) + noise(t * 6) * 4, t, eyes: t < 19.9 ? 'scared' : 'wide', blow: 90, p: mix(P.cover, P.stand, S(t, 19.7, 20.3)).map((v, i) => i === 2 ? v - .1 : v) });
    for (let i = 0; i < 4; i++) ring(c, t, 19 + i * .38, 640, G - 760, 900, '#ff5a7a', .6, 1, 18);
  }, (c, t) => { wind(c, t, S(t, 18.9, 19.1), -1); speedlines(c, t, .22 * S(t, 18.9, 19.1), '#ffd0e0', 30, 640, 760, 520); }],
  // 9 — she walks towards him
  [20.6, 22.9, (c, t) => {
    const hx = kf(t, [[20.6, 220], [22.9, 560, 'lin']]), z = kf(t, [[20.6, 1.62], [22.9, 1.8, 'lin']]); bg(c, t, hx + 130, 1170, z, 'red', 'dark', S(t, 20.6, 22));
    fear(c, { x: 880, s: 2.95, t, p: pose(t, [[20.6, 'roar'], [21.6, 'look']]), mouth: 1 - S(t, 21, 21.8) }); hope(c, { x: hx, t, eyes: 'wide', blow: 30 - 20 * S(t, 21, 22), p: walk(t * 7.4, .75) }); glow(c, hx, G - 110, 330, C.hope, .3 * S(t, 21, 22.5));
  }, (c, t) => wind(c, t, 1 - S(t, 20.7, 21.6), -1)],
  // 10 — the hug
  [22.9, 25.3, (c, t) => {
    const z = kf(t, [[22.9, 1.75], [25.3, 2.0, 'lin']]); bg(c, t, 650, G - 230, z, 'dark');
    fear(c, { x: 880, s: 2.95, t, p: mix(P.look, P.touched, S(t, 23.9, 24.6)), cracks: S(t, 24.3, 27, 'lin') * .6 }); const k = S(t, 23.1, 23.7);
    const hx = lerp(560, 640, k); glow(c, hx + 70, G - 120, 380 * (.8 + .2 * Math.sin(t * 5)), '#ffe9b0', .55 * S(t, 23.6, 24.4)); hope(c, { x: hx, t, eyes: k > .9 ? 'happy' : 'wide', blow: 4, p: pose(t, [[22.9, 'reach'], [23.3, 'reach'], [23.7, 'hug']]) });
    for (let i = 0; i < 16; i++) { const q = (t * .5 + rnd(i)) % 1; glow(c, hx + 70 + (rnd(i * 3) - .5) * 320, G - q * 420, 9 + 8 * rnd(i), '#ffe9b0', Math.sin(q * Math.PI) * S(t, 23.7, 24.3)); }
  }],
  // 11 — his face, then the shell breaks
  [25.3, 27.45, (c, t) => {
    const z = kf(t, [[25.3, 1.35], [26.6, 1.5], [27.3, 1.0, 'in']]), cy = kf(t, [[25.3, G - 800], [26.6, G - 840], [27.3, G - 520, 'in']]); bg(c, t, 700, cy, z, 'dark');
    glow(c, 860, G - 600, 900, '#ffe9b0', .5 * S(t, 26, 27.3)); fear(c, { x: 860, s: 2.95, t, p: pose(t, [[25.3, 'touched'], [26.4, 'touched'], [27.2, 'shock']]), eyes: t < 25.9 ? 'evil' : 'sad', cracks: .5 + .5 * S(t, 25.3, 27, 'lin') });
    hope(c, { x: 620, t, eyes: 'happy', blow: 6, p: P.hug }); for (let i = 0; i < 9; i++) { const a = -2.9 + i * .33 + Math.sin(t + i) * .06; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 * S(t, 26.2 + i * .08, 27); c.translate(860, G - 560); c.rotate(a); c.fillStyle = '#ffe9b0'; c.beginPath(); c.moveTo(0, -8); c.lineTo(1500, -90); c.lineTo(1500, 90); c.lineTo(0, 8); c.fill(); c.restore(); }
  }],
  // 12 — inside was a scared child
  [27.45, 30.9, (c, t) => {
    const z = kf(t, [[27.45, 1.5], [30.9, 1.85]]); bg(c, t, 640, kf(t, [[27.45, 1120], [30.9, 1210]]), z, 'dark', 'dawn', S(t, 27.4, 30.5, 'lin') * .85);
    for (let i = 0; i < 46; i++) { const u = t - 27.3, a = rnd(i) * 6.283, d = 900 * rnd(i * 2) * (1 - Math.exp(-2.4 * u)), x = 760 + Math.cos(a) * d, y = Math.min(G - 420 + Math.sin(a) * d * .8 + 90 * u * u, G + 60 * rnd(i)); c.save(); c.globalAlpha = clamp(1.2 - u / 3); c.translate(x, y); c.rotate(u * 3 * (rnd(i * 4) - .5) + i); c.fillStyle = '#0b0416'; c.strokeStyle = C.fear; c.lineWidth = 3; const q = 14 + 34 * rnd(i * 9); c.beginPath(); c.moveTo(-q, 0); c.lineTo(q * .3, -q * .7); c.lineTo(q, q * .4); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    const cry = noise(t * 4) * 2; kid(c, { x: 760 + cry, dir: -1, t, eyes: t < 29.6 ? 'sad' : 'wide', p: pose(t, [[27.45, 'cover'], [28.4, 'cover'], [28.8, 'sit'], [31, 'sit']]) });
    if (t > 28 && t < 30.2) for (let i = 0; i < 4; i++) { const q = ((t * 1.1 + i * .25) % 1); glow(c, 725 - i * 5, G - 150 + q * 130, 9, '#8fd4ff', 1 - q); }
    hope(c, { x: kf(t, [[28.6, 540], [29.3, 632]]), t, blow: 6, eyes: t < 29.2 ? 'wide' : 'happy', p: t < 28.6 ? P.stand : t < 29.3 ? walk(t * 7, .6) : pose(t, [[29.3, 'stand'], [29.8, 'hug']]) }); glow(c, 700, G - 90, 330, '#ffe9b0', .4 * S(t, 29.6, 30.4));
  }],
  // 13 — everyone returns
  [30.9, 33.9, (c, t) => {
    const z = kf(t, [[30.9, .98], [33.9, .92, 'lin']]); bg(c, t, 540, 1000, z, 'dawn');
    [[rage, 150, C.rage, 31.1, 1], [pride, 330, C.pride, 31.35, 1], [cour, 930, C.cour, 30.9, -1]].forEach(([f, x, col, t0, d], i) => { if (t < t0) return; const y = kf(t, [[t0, G - 520], [t0 + .35, G, 'in']]); f(c, { x, y, dir: d, t, s: 1.05, eyes: 'happy', blow: 14, p: t < t0 + .35 ? P.hover : pose(t, [[t0 + .35, 'crouch'], [t0 + .6, 'stand', 'back']]) }); if (t0 > 31) { ring(c, t, t0 + .35, x, G + 10, 260, col, .4, .2, 16); burst(c, t, t0 + .35, x, G - 10, 26, col, 900, .6, i * 11); } });
    const j = t > 32 ? Math.abs(Math.sin((t - 32) * 7)) * 26 * (t < 33.4 ? 1 : 0) : 0; hope(c, { x: 560, y: G - j, t, blow: 10, eyes: 'happy', p: P.proud }); kid(c, { x: 715, y: G - Math.max(0, j - 8), dir: -1, t, eyes: t > 31.6 && t < 33.5 ? 'happy' : 'wide', p: pose(t, [[30.9, 'stand'], [33.4, 'stand'], [33.7, 'shock']]) });
  }],
  // 14 — but who scared him?
  [33.9, 38.1, (c, t) => {
    const z = kf(t, [[33.9, .98], [35.1, .84], [38, .8, 'lin']]); bg(c, t, 540, kf(t, [[33.9, 1000], [35.1, 880]]), z, 'dawn', 'red', S(t, 33.9, 34.9));
    const k = S(t, 34.2, 35.1, 'out'), y0 = lerp(HZ + 300, HZ - 640, k); c.save(); c.beginPath(); c.rect(-1500, -2000, 4200, HZ + 2000); c.clip(); glow(c, 540, y0, 1000, C.red, .5 * k); c.fillStyle = '#090106'; c.shadowColor = C.red; c.shadowBlur = 50; c.beginPath(); c.arc(540, y0, 330, 0, 7); c.fill(); c.beginPath(); c.moveTo(-260, HZ + 40); c.quadraticCurveTo(-160, y0 + 330, 300, y0 + 230); c.lineTo(780, y0 + 230); c.quadraticCurveTo(1240, y0 + 330, 1340, HZ + 40); c.fill();
    for (let i = 0; i < 11; i++) { const a = Math.PI * (.93 + i / 10 * 1.14), l = 520 + 70 * Math.sin(i * 2.4) + 16 * Math.sin(t * 3 + i), w = .17; c.beginPath(); c.moveTo(540 + Math.cos(a - w) * 310, y0 + Math.sin(a - w) * 310); c.lineTo(540 + Math.cos(a) * l, y0 + Math.sin(a) * l); c.lineTo(540 + Math.cos(a + w) * 310, y0 + Math.sin(a + w) * 310); c.closePath(); c.fill(); }
    c.shadowBlur = 0; c.beginPath(); c.arc(540, y0, 326, 0, 7); c.fill();
    const gr = S(t, 36.3, 36.9, 'out'); if (gr > 0) { c.fillStyle = '#ff3347'; c.shadowColor = '#ff3347'; c.shadowBlur = 50; c.beginPath(); const n = 12; for (let i = 0; i <= n; i++) { const q = (i / n - .5) * 2 * gr; c.lineTo(540 + q * 200, y0 + 175 - q * q * 70 + (i % 2 ? 24 : 0)); } for (let i = n; i >= 0; i--) { const q = (i / n - .5) * 2 * gr; c.lineTo(540 + q * 200, y0 + 175 - q * q * 70 + 14 + 40 * (1 - q * q) + (i % 2 ? 18 : 0)); } c.closePath(); c.fill(); }
    const op = S(t, 35.05, 35.25, 'back'); if (op > 0) for (const s of [-1, 1]) { c.save(); c.translate(540 + s * 130, y0 + 10); c.scale(s, op); c.fillStyle = '#ff3347'; c.shadowColor = '#ff3347'; c.shadowBlur = 70; c.beginPath(); c.moveTo(-90, 34); c.quadraticCurveTo(10, 50, 100, -58); c.quadraticCurveTo(-10, -30, -90, 34); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(2, 4, 12, 0, 7); c.fill(); c.restore(); } c.restore();
    c.drawImage(NEAR, 540 * .45 - 1300, HZ - LH + 8);
    c.drawImage(GROUND, -1460, HZ, 4000, 1400); const sh = noise(t * 6) * 4 * S(t, 34, 34.4);
    [[rage, 150, 1], [pride, 320, 1], [cour, 930, -1]].forEach(([f, x, d]) => f(c, { x, dir: d, t, s: 1.05, eyes: t < 34.3 ? 'wide' : 'angry', blow: 40, p: mix(P.stand, P.guard, S(t, 35.3, 35.7, 'back')) }));
    hope(c, { x: 560, t, blow: 40, eyes: 'wide', p: pose(t, [[33.9, 'stand'], [35.3, 'reach']]) }); kid(c, { x: 700 + sh, dir: -1, t, eyes: 'scared', p: pose(t, [[33.9, 'shock'], [34.4, 'cover']]) });
  }],
];

function draw(c, t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.shadowBlur = 0; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const sh = shots.find(([a, b]) => t >= a && t < b) || shots[shots.length - 1]; c.save(); sh[2](c, t); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.shadowBlur = 0; if (sh[3]) sh[3](c, t);
  if (t < .34) speedlines(c, t, .35, '#ffd9a0', 34, 620, 1100, 420); if (t > 9.2 && t < 11.1) speedlines(c, t, .2, '#bff0ff', 28, 640, 900, 520);
  c.drawImage(VIG, 0, 0, W, H); for (const [q, d, col, a] of FLASH) if (t >= q && t < q + d) { c.save(); c.globalAlpha = a * (1 - (t - q) / d); c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
  const w = '#fff';
  head(c, t, 0, 3.3, [[['NOBODY CAN', w]], [['STOP', w], ['FEAR', '#c98bff']]], 118);
  head(c, t, 4.3, 6.08, [[['EVERY FIGHT', w]], [['MAKES HIM', w], ['BIGGER', '#ff5a4a']]], 104);
  head(c, t, 12.35, 14.0, [[['HE', w], ['LIKES', '#ff5a4a'], ['IT', w]]], 112);
  head(c, t, 15.6, 18.6, [[['ONLY', w], ['HOPE', C.hope]], [['WAS LEFT', w]]], 112);
  head(c, t, 20.8, 22.85, [[['SHE DIDN\'T RUN', w]]], 104);
  head(c, t, 28.5, 30.85, [[['HE WAS JUST', w]], [['SCARED TOO', '#ffe08a']]], 106);
  head(c, t, 35.35, 38.1, [[['WHO SCARED', w], ['HIM?', '#ff5a4a']]], 100);
  if (t > 36.1) { const k = pop(t, 36.1, .25) * (1 + .03 * Math.sin(t * 9)); c.save(); c.translate(W / 2, 455); c.scale(k, k); c.fillStyle = '#ff2338'; c.shadowColor = '#ff2338'; c.shadowBlur = 40; c.beginPath(); c.roundRect(-330, -52, 660, 104, 52); c.fill(); c.shadowBlur = 0; c.font = '900 50px "Inter Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('SUBSCRIBE FOR PART 2', 0, 2); c.restore(); }
}
module.exports = { draw, DUR, CUTS, HITS, fx: { burst, ring, star, dust, smoke, speedlines, ghost, head, mk, S } };
