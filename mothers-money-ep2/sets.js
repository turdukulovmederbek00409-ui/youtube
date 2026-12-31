// Places, props and faces for "They Stole His Mother's Last Money", Episode 2.
const L = require('../vyrokai-fear/engine.js'), { fx } = require('../vyrokai-fear/scene.js');
const { W, H, G, clamp, lerp, rnd, noise, fighter, glow, text } = L, { mk, S } = fx;
const HZ = G - 90, OX = 760, LW = 2600, LH = 2500, OY = 500; // layers cover world x -760..1840, y -500..2000

const C = { hero: '#ff4a22', mom: '#ffb52e', girl: '#ff6fc4', purple: '#a045ff', blue: '#2f9bff', green: '#35e06a', coach: '#dfe9ff', boss: '#ff2436' };
const light = (h, k = .5) => { const n = parseInt(h.slice(1), 16), f = (v) => Math.round(v + (255 - v) * k); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

// ---------- pieces of scenery ----------
function bricks(x, x0, y0, w, h, base, mortar, bw = 104, bh = 46) {
  x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); x.fillStyle = mortar; x.fillRect(x0, y0, w, h);
  for (let r = 0; r * bh < h; r++) for (let q = -1; q * bw < w + bw; q++) { const i = r * 31 + ((q + 25) % 25) * 7; x.fillStyle = base; x.globalAlpha = .82 + .18 * rnd(i); x.fillRect(x0 + q * bw + (r % 2 ? bw / 2 : 0) + 3, y0 + r * bh + 3, bw - 6, bh - 6); x.globalAlpha = .1; x.fillStyle = rnd(i + 3) > .5 ? '#fff' : '#000'; x.fillRect(x0 + q * bw + (r % 2 ? bw / 2 : 0) + 3, y0 + r * bh + 3, bw - 6, bh - 6); x.globalAlpha = 1; }
  x.restore();
}
function win(x, a, b, w, h, frame, glass) { x.fillStyle = frame; x.fillRect(a - 8, b - 8, w + 16, h + 16); x.fillStyle = glass; x.fillRect(a, b, w, h); x.fillStyle = '#ffffff22'; x.beginPath(); x.moveTo(a, b + h * .6); x.lineTo(a + w * .7, b); x.lineTo(a + w, b); x.lineTo(a, b + h * .85); x.fill(); x.fillStyle = frame; x.fillRect(a + w / 2 - 4, b, 8, h); x.fillRect(a, b + h * .5 - 4, w, 8); }
const layer = (f) => mk(LW, LH, (x) => { x.translate(OX, OY); f(x); });
const grad = (x, y0, y1, st) => { const g = x.createLinearGradient(0, y0, 0, y1); st.forEach(([o, c]) => g.addColorStop(o, c)); return g; };

const STREET = layer((x) => {
  x.fillStyle = grad(x, -500, HZ, [[0, '#f0cf9f'], [1, '#e2b781']]); x.fillRect(-OX, -OY, LW, HZ + OY);
  for (let r = 0; r < 4; r++) for (let q = -3; q < 8; q++) win(x, q * 260 + 40, -330 + r * 330, 120, 190, '#d6a56f', '#4a6794');
  bricks(x, -OX, HZ - 380, LW, 380, '#cf6a3f', '#a54f2c'); x.fillStyle = '#b75a33'; x.fillRect(-OX, HZ - 400, LW, 26);
  x.fillStyle = grad(x, HZ, 2000, [[0, '#a18a74'], [.2, '#b39b84'], [1, '#8f7864']]); x.fillRect(-OX, HZ, LW, 2000 - HZ);
  x.strokeStyle = '#7d6856'; x.lineWidth = 5; for (const d of [6, 110, 270, 490]) { x.beginPath(); x.moveTo(-OX, HZ + d); x.lineTo(LW, HZ + d); x.stroke(); } for (let q = -8; q < 14; q++) { x.beginPath(); x.moveTo(q * 260, HZ); x.lineTo(q * 260 - 330, 2000); x.stroke(); }
});
const box = (x, a, b, w, h) => { x.fillStyle = '#a8794c'; x.fillRect(a, b, w, h); x.fillStyle = '#c4935f'; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 34, b - 34); x.lineTo(a + w + 34, b - 34); x.lineTo(a + w, b); x.fill(); x.fillStyle = '#8a6039'; x.beginPath(); x.moveTo(a + w, b); x.lineTo(a + w + 34, b - 34); x.lineTo(a + w + 34, b + h - 34); x.lineTo(a + w, b + h); x.fill(); x.fillStyle = '#ddb27c'; x.fillRect(a + w * .42, b, w * .16, h); };
const STREETPROPS = layer((x) => {
  x.fillStyle = '#2f5a49'; x.beginPath(); x.roundRect(960, HZ - 150, 260, 190, 14); x.fill(); x.fillStyle = '#254839'; x.fillRect(945, HZ - 172, 290, 34); x.fillStyle = '#1b352a'; x.fillRect(985, HZ + 36, 36, 24); x.fillRect(1150, HZ + 36, 36, 24);
  box(x, -70, HZ - 110, 170, 140); box(x, 120, HZ - 80, 140, 112); box(x, -10, HZ - 232, 140, 116);
  x.fillStyle = '#22242e'; x.fillRect(-232, HZ - 900, 22, 930); x.fillRect(-262, HZ + 14, 82, 26); x.beginPath(); x.roundRect(-226, HZ - 916, 210, 20, 10); x.fill(); x.fillStyle = '#ffe9a8'; x.beginPath(); x.ellipse(-46, HZ - 884, 50, 22, 0, 0, 7); x.fill(); x.fillStyle = '#22242e'; x.fillRect(-100, HZ - 914, 108, 22);
});
const lampOff = [330, 1180, -360];
const GYM = layer((x) => {
  bricks(x, -OX, -OY, LW, HZ + OY, '#8d4c39', '#5e2f25'); x.fillStyle = grad(x, -500, HZ, [[0, '#1a0c10d0'], [.45, '#1a0c1055'], [1, '#1a0c1000']]); x.fillRect(-OX, -OY, LW, HZ + OY);
  x.fillStyle = '#23345f'; x.fillRect(-OX, HZ - 330, LW, 330); x.fillStyle = '#31467c'; x.fillRect(-OX, HZ - 346, LW, 20); x.fillStyle = '#1b2849'; x.fillRect(-OX, HZ - 34, LW, 34); x.strokeStyle = '#1b2849'; x.lineWidth = 6; for (let q = -6; q < 15; q++) x.strokeRect(q * 130 + 16, HZ - 300, 98, 236);
  win(x, -560, HZ - 900, 190, 470, '#3b2a2a', '#16244d'); x.fillStyle = '#e8ecff'; x.beginPath(); x.arc(-500, HZ - 800, 26, 0, 7); x.fill(); win(x, 1420, HZ - 900, 190, 470, '#3b2a2a', '#16244d');
  x.fillStyle = grad(x, HZ, 2000, [[0, '#a97a4c'], [.25, '#c4935f'], [1, '#8d633b']]); x.fillRect(-OX, HZ, LW, 2000 - HZ); x.strokeStyle = '#80572f'; x.lineWidth = 4;
  [0, 34, 78, 134, 204, 290, 396, 520].forEach((d, j) => { x.beginPath(); x.moveTo(-OX, HZ + d); x.lineTo(LW, HZ + d); x.stroke(); for (let q = -3; q < 9; q++) { const a = q * 330 + rnd(j * 3 + q) * 260; x.beginPath(); x.moveTo(a, HZ + d); x.lineTo(a - 10, HZ + d + 30 + d * .22); x.stroke(); } });
  // bench, dumbbell rack
  x.fillStyle = '#2b2430'; x.fillRect(-330, HZ - 70, 300, 24); x.fillRect(-310, HZ - 50, 18, 64); x.fillRect(-70, HZ - 50, 18, 64); for (let i = 0; i < 4; i++) { x.fillStyle = ['#d9534a', '#4a8fd9', '#e0b23c', '#57b36a'][i]; x.beginPath(); x.arc(-300 + i * 76, HZ - 92, 22, 0, 7); x.arc(-262 + i * 76, HZ - 92, 22, 0, 7); x.fill(); }
});
function poster(x, a, b, s, big) { // champion poster with the purple boxer
  x.save(); x.translate(a, b); x.scale(s, s); x.fillStyle = '#f4e3bd'; x.fillRect(-150, -210, 300, 420); x.fillStyle = '#c02a34'; x.fillRect(-150, -210, 300, 78); x.fillRect(-150, 132, 300, 78); x.strokeStyle = '#7c1a22'; x.lineWidth = 8; x.strokeRect(-150, -210, 300, 420);
  x.fillStyle = '#12081f'; x.strokeStyle = '#a045ff'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(-104, 122); x.quadraticCurveTo(-92, 42, 0, 38); x.quadraticCurveTo(92, 42, 104, 122); x.fill(); x.stroke(); x.beginPath(); x.arc(0, -36, 70, 0, 7); x.fill(); x.stroke(); x.save(); x.translate(-9, -40); x.scale(1.5, 1.5); F.grin(x, 44, 0, '#a045ff'); x.restore();
  x.font = '900 46px "Inter Display"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('CHAMPION', 0, -168); x.font = '900 40px "Inter Display"'; x.fillText('UNDEFEATED', 0, 173); x.restore();
}
const RING = layer((x) => {
  x.fillStyle = grad(x, -500, HZ, [[0, '#05060f'], [.5, '#10143a'], [1, '#2b2063']]); x.fillRect(-OX, -OY, LW, HZ + OY);
  x.fillStyle = grad(x, HZ, G + 250, [[0, '#8fa3cf'], [.3, '#c3d0ea'], [1, '#e4ebfa']]); x.fillRect(-OX, HZ, LW, G + 250 - HZ); x.fillStyle = '#c02a34'; x.fillRect(-OX, G + 250, LW, 34); x.fillStyle = grad(x, G + 284, 2000, [[0, '#1a2250'], [1, '#080b1e']]); x.fillRect(-OX, G + 284, LW, 800);
  x.strokeStyle = '#8d9fc9'; x.lineWidth = 4; x.beginPath(); x.ellipse(540, G + 60, 520, 96, 0, 0, 7); x.stroke(); x.font = '900 120px "Inter Display"'; x.textAlign = 'center'; x.fillStyle = '#ffffff30'; for (const q of [-300, 540, 1380]) x.fillText('VYROKAI', q, G + 420);
});
const HOME = layer((x) => {
  x.fillStyle = '#f6e6c8'; x.fillRect(-OX, -OY, LW, HZ + OY); x.fillStyle = '#e4cba0'; x.fillRect(-OX, HZ - 40, LW, 40);
  // window with snow mountains and orange curtains
  x.fillStyle = '#8a5a33'; x.fillRect(500, HZ - 900, 420, 470); x.fillStyle = grad(x, HZ - 880, HZ - 450, [[0, '#7db9ee'], [1, '#d3ecff']]); x.fillRect(520, HZ - 880, 380, 430); x.save(); x.beginPath(); x.rect(520, HZ - 880, 380, 430); x.clip();
  for (const [q, h, col] of [[580, 260, '#5a7db8'], [820, 300, '#4c6ea9'], [700, 340, '#6388c4']]) { x.fillStyle = col; x.beginPath(); x.moveTo(q - 230, HZ - 450); x.lineTo(q, HZ - 450 - h); x.lineTo(q + 230, HZ - 450); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(q - 78, HZ - 450 - h * .66); x.lineTo(q, HZ - 450 - h); x.lineTo(q + 78, HZ - 450 - h * .66); x.lineTo(q + 34, HZ - 450 - h * .74); x.lineTo(q, HZ - 450 - h * .6); x.lineTo(q - 38, HZ - 450 - h * .74); x.fill(); } x.restore();
  x.fillStyle = '#8a5a33'; x.fillRect(704, HZ - 880, 12, 430); for (const s of [0, 1]) { x.fillStyle = '#ef8b35'; x.beginPath(); const e = s ? 960 : 460, d = s ? -1 : 1; x.moveTo(e, HZ - 930); x.lineTo(e + d * 170, HZ - 930); x.quadraticCurveTo(e + d * 120, HZ - 640, e + d * 46, HZ - 400); x.lineTo(e, HZ - 400); x.fill(); } x.fillStyle = '#6e4526'; x.fillRect(430, HZ - 946, 560, 20);
  // wall hanging
  x.fillStyle = '#b8272f'; x.fillRect(20, HZ - 880, 360, 420); x.strokeStyle = '#f2dcae'; x.lineWidth = 12; x.strokeRect(44, HZ - 856, 312, 372); x.lineWidth = 15; x.lineCap = 'round'; for (const [a, b] of [[122, -780], [278, -780], [122, -560], [278, -560]]) for (const m of [-1, 1]) { x.beginPath(); x.moveTo(a, HZ + b + 44); x.bezierCurveTo(a + m * 8, HZ + b - 30, a + m * 58, HZ + b - 40, a + m * 48, HZ + b + 6); x.stroke(); } x.fillStyle = '#f2dcae'; x.beginPath(); x.moveTo(200, HZ - 730); x.lineTo(240, HZ - 670); x.lineTo(200, HZ - 610); x.lineTo(160, HZ - 670); x.fill();
  x.fillStyle = grad(x, HZ, 2000, [[0, '#c89a66'], [1, '#a77743']]); x.fillRect(-OX, HZ, LW, 2000 - HZ); x.fillStyle = '#c9505a'; x.beginPath(); x.ellipse(540, G + 50, 640, 92, 0, 0, 7); x.fill(); x.strokeStyle = '#f2c9b0'; x.lineWidth = 10; x.beginPath(); x.ellipse(540, G + 50, 596, 74, 0, 0, 7); x.stroke();
});
const VIG = mk(270, 480, (x) => { const g = x.createRadialGradient(135, 240, 110, 135, 240, 300); g.addColorStop(0, '#00000000'); g.addColorStop(1, '#00000070'); x.fillStyle = g; x.fillRect(0, 0, 270, 480); });

const put = (c, l, dx = 0) => c.drawImage(l, -OX + dx, -OY);
function cone(c, x, y, w, h, col = '#ffe2a0', a = .22) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.fillStyle = g; c.globalAlpha = a; c.beginPath(); c.moveTo(x - 40, y); c.lineTo(x + 40, y); c.lineTo(x + w, y + h); c.lineTo(x - w, y + h); c.fill(); c.restore(); }
function hang(c, x, y) { c.fillStyle = '#17181f'; c.fillRect(x - 4, -600, 8, y + 600 - 50); c.beginPath(); c.moveTo(x - 22, y - 56); c.lineTo(x + 22, y - 56); c.lineTo(x + 76, y); c.lineTo(x - 76, y); c.fill(); c.fillStyle = '#fff0c0'; c.beginPath(); c.ellipse(x, y, 60, 12, 0, 0, 7); c.fill(); glow(c, x, y + 10, 170, '#ffd98a', .55); }
function gym(c, t, o = {}) { put(c, GYM); poster(c, 170, HZ - 735, .86); for (const x of [-120, 520, 1160]) { hang(c, x, HZ - 1010); cone(c, x, HZ - 1000, 360, 1090); } if (o.dark) { c.fillStyle = `rgba(6,6,24,${o.dark})`; c.fillRect(-1600, -1600, 4600, 5200); } }
function crowd(c, t, up = 0) { // rows of dim fans with softly glowing outlines
  const cols = [C.blue, C.green, C.girl, C.mom, C.coach, '#46e0d8', '#ff7a4a']; for (let r = 0; r < 4; r++) for (let i = -9; i < 20; i++) {
    const x = i * 118 + (r % 2) * 59 + (rnd(i * 3 + r) - .5) * 26, k = i * 7 + r * 13, y = HZ - 800 + r * 128 - Math.abs(Math.sin(t * (up ? 9 : 2.6) + k)) * (8 + 46 * up), col = cols[Math.floor(rnd(k * 1.7 + 3) * 7)], a = .16 + r * .13;
    c.fillStyle = '#0d0c22'; c.strokeStyle = col; c.lineCap = 'round'; c.globalAlpha = 1; c.beginPath(); c.moveTo(x - 50, y + 260); c.lineTo(x - 48, y + 90); c.quadraticCurveTo(x - 44, y + 50, x, y + 50); c.quadraticCurveTo(x + 44, y + 50, x + 48, y + 90); c.lineTo(x + 50, y + 260); c.fill();
    c.globalAlpha = a; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 48, y + 96); c.quadraticCurveTo(x - 44, y + 50, x, y + 50); c.quadraticCurveTo(x + 44, y + 50, x + 48, y + 96); c.stroke(); if (up > .3 && rnd(k) > .45) { c.lineWidth = 15; c.beginPath(); c.moveTo(x - 42, y + 74); c.lineTo(x - 66, y - 46); c.moveTo(x + 42, y + 74); c.lineTo(x + 66, y - 46); c.stroke(); }
    c.globalAlpha = 1; c.beginPath(); c.arc(x, y, 42, 0, 7); c.fill(); c.globalAlpha = a + .1; c.lineWidth = 6; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 13, y - 3, 6, 0, 7); c.arc(x + 13, y - 3, 6, 0, 7); c.fill(); } c.globalAlpha = 1; const g = c.createLinearGradient(0, HZ - 420, 0, HZ - 150); g.addColorStop(0, '#0d0c2200'); g.addColorStop(1, '#15123a'); c.fillStyle = g; c.fillRect(-1600, HZ - 420, 4600, 420);
}
const ropes = (c, bend = 0, bx = 1240, y0 = 0) => { ['#e8394a', '#f3f6ff', '#3f7dff'].forEach((col, i) => { const y = HZ - 455 + i * 150 + y0; c.strokeStyle = '#00000055'; c.lineWidth = 17; for (const [s, d] of [['#00000055', 6], [col, 0]]) { c.strokeStyle = s; c.lineWidth = 15; c.beginPath(); c.moveTo(-900, y + d); c.quadraticCurveTo(bx, y + d - bend * (1 - i * .2), 2000, y + d); c.stroke(); } }); };
const post = (c, x, col) => { c.fillStyle = '#c9d2ea'; c.fillRect(x - 15, HZ - 540, 30, 570); c.fillStyle = col; c.beginPath(); c.roundRect(x - 34, HZ - 500, 68, 400, 16); c.fill(); c.fillStyle = '#ffffff40'; c.fillRect(x - 24, HZ - 488, 12, 376); };
function ring(c, t, o = {}) { put(c, RING); crowd(c, t, o.up || 0); c.fillStyle = `rgba(5,6,24,${o.dim ?? .25})`; c.fillRect(-1600, -1600, 4600, HZ + 1600); for (const x of [60, 540, 1020]) cone(c, x + Math.sin(t * .7 + x) * 40, -260, 330, HZ + 330, '#cfd8ff', .2); if (!o.noropes) { ropes(c, o.bend || 0, o.bx); post(c, -90, '#e8394a'); post(c, 1170, '#3f7dff'); } }
const night = (c, a) => { c.fillStyle = `rgba(9,16,52,${a})`; c.fillRect(-1700, -1700, 4900, 5400); };
function street(c, t, o = {}) { const p = 2080, s = -((o.scroll || 0) % p); if (o.scroll) { put(c, STREET, s); put(c, STREET, s + p); put(c, STREETPROPS, s + 200); put(c, STREETPROPS, s + p + 200); } else { put(c, STREET); put(c, STREETPROPS); } if (o.night) night(c, o.night); }
function rain(c, t, a = .5) { c.save(); c.strokeStyle = '#bcd8ff'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 130; i++) { const q = (t * (1.9 + rnd(i)) + rnd(i * 3)) % 1, x = rnd(i * 7) * 1500 - 100 - q * 240, y = q * 2200 - 150; c.globalAlpha = a * (.35 + .65 * rnd(i * 5)); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 13, y + 88); c.stroke(); } c.restore(); }
const splash = (c, t, x, s = 1) => { for (let i = 0; i < 7; i++) { const q = (t * 2.6 + i * .37) % 1, a = -2.6 + i * .34; c.globalAlpha = 1 - q; c.fillStyle = '#cfe4ff'; c.beginPath(); c.arc(x + Math.cos(a) * 70 * q * s, G + 10 + Math.sin(a) * 60 * q + 70 * q * q, 7 * (1 - q) + 2, 0, 7); c.fill(); } c.globalAlpha = 1; };

// ---------- props ----------
function jar(c, x, y, s = 1, fill = 1, o = {}) { // origin: middle of the base
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s); if (o.glow) glow(c, 0, -60, 190, '#9dffb0', o.glow);
  const body = () => { c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(-46, 0, -46, -12); c.lineTo(-46, -92); c.quadraticCurveTo(-46, -112, -30, -118); c.lineTo(30, -118); c.quadraticCurveTo(46, -112, 46, -92); c.lineTo(46, -12); c.quadraticCurveTo(46, 0, 34, 0); c.closePath(); };
  body(); c.fillStyle = '#bfe4ff50'; c.fill(); if (fill > 0) { c.save(); body(); c.clip(); for (let i = 0; i < 9; i++) { const q = i / 9; if (q > fill) break; c.save(); c.translate((rnd(i * 3) - .5) * 26, -12 - q * 84); c.rotate((rnd(i * 5) - .5) * .5); c.fillStyle = '#3f9d50'; c.fillRect(-38, -12, 76, 25); c.strokeStyle = '#a8eab0'; c.lineWidth = 3; c.strokeRect(-34, -8, 68, 17); c.fillStyle = '#1f6a32'; c.fillRect(-9, -5, 18, 11); c.restore(); } c.restore(); }
  body(); c.strokeStyle = '#e9f6ff'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#ffffffb0'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-30, -92); c.lineTo(-30, -30); c.stroke();
  if (!o.open) { c.fillStyle = '#d9b682'; c.strokeStyle = '#a9824e'; c.lineWidth = 4; c.beginPath(); c.roundRect(-38, -140, 76, 25, 7); c.fill(); c.stroke(); } c.restore();
}
function glove(c, ax, ay, bx, by, col = '#d9a55c', s = 1) { c.save(); c.translate(bx, by); c.rotate(Math.atan2(by - ay, bx - ax)); c.scale(s, s); c.shadowBlur = 0; c.fillStyle = '#fff'; c.strokeStyle = '#2a1a10'; c.lineWidth = 4; c.beginPath(); c.roundRect(-30, -19, 24, 38, 7); c.fill(); c.stroke(); c.fillStyle = col; c.beginPath(); c.ellipse(16, 0, 32, 27, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(8, -19, 17, 11, .35, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffffff55'; c.beginPath(); c.ellipse(24, -10, 11, 6, .3, 0, 7); c.fill(); c.restore(); }
function bag(c, x, y, a, o = {}) { // x,y: hook in the ceiling
  c.save(); c.translate(x, y); c.rotate(-a); c.scale(o.s || 1.5, o.s || 1.5); if (!o.loose) { c.strokeStyle = '#8b93a8'; c.lineWidth = 9; c.setLineDash([16, 9]); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 500); c.stroke(); c.setLineDash([]); c.strokeStyle = '#8b93a8'; c.lineWidth = 6; c.beginPath(); c.moveTo(-64, 580); c.lineTo(0, 500); c.lineTo(64, 580); c.stroke(); }
  c.translate(0, 760); c.scale(1 - (o.dent || 0) * .22, 1); const g = c.createLinearGradient(-78, 0, 78, 0); g.addColorStop(0, '#0d0e14'); g.addColorStop(.35, '#3a3e4e'); g.addColorStop(1, '#14151d'); c.fillStyle = g; c.strokeStyle = '#05060a'; c.lineWidth = 6; c.beginPath(); c.roundRect(-78, -185, 156, 380, 34); c.fill(); c.stroke(); c.fillStyle = '#eceff6'; c.fillRect(-76, -96, 152, 24); c.fillRect(-76, 78, 152, 24); c.restore();
}
function umbrella(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.strokeStyle = '#f7e9f2'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -230); c.stroke(); const n = 6; for (let i = 0; i < n; i++) { const a = Math.PI + i / n * Math.PI, b = Math.PI + (i + 1) / n * Math.PI; c.fillStyle = i % 2 ? '#fff' : '#ff7cc4'; c.beginPath(); c.moveTo(0, -330); c.quadraticCurveTo(Math.cos(a) * 190, -200 + Math.sin(a) * 118, Math.cos(a) * 200, -178); c.quadraticCurveTo((Math.cos(a) + Math.cos(b)) * 100, -200, Math.cos(b) * 200, -178); c.quadraticCurveTo(Math.cos(b) * 190, -200 + Math.sin(b) * 118, 0, -330); c.fill(); } c.restore(); }
function dayCard(c, t, a, b, n) { // tear-off calendar page, screen space
  if (t < a || t > b) return; const k = L.pop(t, a, .22) * clamp((b - t) / .1); c.save(); c.translate(W / 2, 330); c.rotate(-.04 + .02 * Math.sin(t * 3)); c.scale(k, k); c.shadowColor = '#00000090'; c.shadowBlur = 40; c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-190, -165, 380, 330, 30); c.fill(); c.shadowBlur = 0; c.fillStyle = '#e8394a'; c.beginPath(); c.roundRect(-190, -165, 380, 104, [30, 30, 0, 0]); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 72px "Inter Display"'; c.fillStyle = '#fff'; c.fillText('DAY', 0, -110); c.font = '900 200px "Inter Display"'; c.fillStyle = '#1b1420'; c.fillText(String(n), 0, 58); c.fillStyle = '#2b2430'; c.beginPath(); c.arc(-90, -165, 13, 0, 7); c.arc(90, -165, 13, 0, 7); c.fill(); c.restore();
}

// ---------- faces (drawn at the head, looking right) ----------
const EX = [-13, 21];
const dot = (c, x, y, w, h) => { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill(); };
const slant = (c) => { for (const [a, m] of [[EX[0], 1], [EX[1] + 2, -1]]) { c.beginPath(); c.moveTo(a - 14 * m, -17); c.lineTo(a + 13 * m, -4); c.quadraticCurveTo(a + 4 * m, 8, a - 11 * m, 2); c.closePath(); c.fill(); } };
const teeth = (c, x0, x1, y, h, curve = 5) => { c.save(); c.beginPath(); c.moveTo(x0, y - curve); c.quadraticCurveTo((x0 + x1) / 2, y + curve, x1, y - curve); c.quadraticCurveTo((x0 + x1) / 2 + 2, y + h * 1.7 + curve, x0, y - curve); c.fill(); c.clip(); c.strokeStyle = '#17101f'; c.lineWidth = 2.4; for (let i = 1; i < 6; i++) { const x = lerp(x0, x1, i / 6); c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x, y + 30); c.stroke(); } c.beginPath(); c.moveTo(x0, y + h * .45); c.lineTo(x1, y + h * .45); c.stroke(); c.restore(); };
const arc = (c, x, y, r, a, b) => { c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
const base = (f) => (c, r, t, col) => { c.save(); c.shadowBlur = 0; c.strokeStyle = '#ffffff3a'; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round'; arc(c, 0, 0, r - 11, 3.5, 4.5); c.fillStyle = c.strokeStyle = '#fff'; f(c, t, col); c.restore(); };
const lash = (c) => { c.lineWidth = 4; for (const [x, s] of [[EX[0], -1], [EX[1], 1]]) for (const q of [0, 1]) { c.beginPath(); c.moveTo(x + s * (5 + q * 4), -12 + q * 4); c.lineTo(x + s * (12 + q * 6), -22 + q * 8); c.stroke(); } };
const drop = (c, x, y, s) => { c.fillStyle = '#8fd4ff'; c.beginPath(); c.moveTo(x, y - 9 * s); c.quadraticCurveTo(x + 8 * s, y + 3 * s, x, y + 7 * s); c.quadraticCurveTo(x - 8 * s, y + 3 * s, x, y - 9 * s); c.fill(); };
const cry = (c, t) => { for (let i = 0; i < 4; i++) { const q = (t * 1.3 + i * .25) % 1; c.globalAlpha = 1 - q * q; drop(c, EX[i % 2] + (i % 2 ? 5 : -5) * q * 2, 10 + q * 40, 1 + .3 * q); } c.globalAlpha = 1; };
const F = {
  calm: base((c) => { dot(c, EX[0], -4, 8, 10); dot(c, EX[1], -4, 8, 10); c.lineWidth = 5; arc(c, 4, 6, 13, .35, Math.PI - .35); }),
  joy: base((c) => { c.lineWidth = 6; arc(c, EX[0], 1, 9, Math.PI * 1.08, Math.PI * 1.92); arc(c, EX[1], 1, 9, Math.PI * 1.08, Math.PI * 1.92); c.beginPath(); c.arc(4, 9, 15, 0, Math.PI); c.closePath(); c.fill(); }),
  angry: base((c) => { slant(c); teeth(c, -14, 24, 14, 9, -2); }),
  firm: base((c) => { slant(c); c.lineWidth = 5; c.beginPath(); c.moveTo(-8, 18); c.lineTo(18, 18); c.stroke(); }),
  grin: base((c) => { slant(c); teeth(c, -24, 32, 9, 13, 5); }),
  shock: base((c, t) => { const j = noise(t * 3, 2); dot(c, EX[0], -6, 12, 15); dot(c, EX[1], -6, 12, 15); c.fillStyle = '#120a18'; dot(c, EX[0] + 2 + j, -5, 4, 5); dot(c, EX[1] + 2 + j, -5, 4, 5); c.fillStyle = '#fff'; dot(c, 5, 22, 8, 10); c.fillStyle = '#120a18'; dot(c, 5, 22, 4, 6); }),
  hurt: base((c) => { c.lineWidth = 6; for (const [x, m] of [[EX[0], 1], [EX[1], -1]]) { c.beginPath(); c.moveTo(x - 9 * m, -13); c.lineTo(x + 7 * m, -5); c.lineTo(x - 9 * m, 3); c.stroke(); } teeth(c, -12, 22, 16, 8, -3); }),
  ko: base((c) => { c.lineWidth = 6; for (const x of EX) { c.beginPath(); c.moveTo(x - 8, -13); c.lineTo(x + 8, 3); c.moveTo(x + 8, -13); c.lineTo(x - 8, 3); c.stroke(); } c.beginPath(); c.moveTo(-10, 20); c.quadraticCurveTo(-3, 13, 4, 20); c.quadraticCurveTo(11, 27, 18, 20); c.stroke(); }),
  sad: base((c) => { dot(c, EX[0], -2, 8, 10); dot(c, EX[1], -2, 8, 10); c.lineWidth = 5; c.beginPath(); c.moveTo(EX[0] - 14, -14); c.lineTo(EX[0] + 5, -23); c.moveTo(EX[1] + 14, -14); c.lineTo(EX[1] - 5, -23); c.stroke(); arc(c, 4, 26, 11, Math.PI + .4, -.4); }),
  cry: base((c, t) => { c.lineWidth = 6; arc(c, EX[0], -10, 10, .2, Math.PI - .2); arc(c, EX[1], -10, 10, .2, Math.PI - .2); c.beginPath(); c.moveTo(-10, 25); c.quadraticCurveTo(4, 6, 18, 25); c.closePath(); c.fill(); cry(c, t); }),
  smug: base((c) => { slant(c); c.lineWidth = 5; c.beginPath(); c.moveTo(-10, 16); c.quadraticCurveTo(10, 24, 26, 8); c.stroke(); }),
};
const girly = (f) => (c, r, t, col) => { f(c, r, t, col); c.save(); c.strokeStyle = '#fff'; c.lineCap = 'round'; lash(c); c.restore(); };

// ---------- people ----------
const K = 1.75; // people are drawn this much larger than the engine's default
function man(c, col, o) {
  const y = o.y ?? G, s = (o.s || 1) * K, up = clamp((G - y) / 700); c.save(); c.globalAlpha *= .42 * (1 - up) * (o.alpha ?? 1); c.fillStyle = '#0a0612'; c.beginPath(); c.ellipse(o.x + (o.sx || 0), (o.floor ?? G) + 14, (o.sw || 62) * s * (1 - .4 * up), 10 * s, 0, 0, 7); c.fill(); c.restore();
  return fighter(c, { w: 18, r: 42, blur: 34, fill: col === C.purple ? '#160726' : '#121017', col, line: light(col, .42), ...o, s });
}
const armG = (col, s) => (c, { fa }) => glove(c, fa[0], fa[1], fa[2], fa[3], col, s);
const pack = (c, { sh }) => { c.save(); c.shadowBlur = 0; c.fillStyle = '#27b3c4'; c.strokeStyle = '#0f5a66'; c.lineWidth = 5; c.beginPath(); c.roundRect(sh[0] * .5 - 66, sh[1] + 6, 56, 84, 18); c.fill(); c.stroke(); c.fillStyle = '#1b8b99'; c.beginPath(); c.roundRect(sh[0] * .5 - 62, sh[1] + 46, 38, 34, 9); c.fill(); c.restore(); };
const hero = (c, o) => man(c, C.hero, { eyes: F.calm, ...o, front: (x, q) => { if (o.glove !== false) armG('#d9a55c')(x, q); if (o.front) o.front(x, q); } });
const purple = (c, o) => man(c, C.purple, { eyes: F.grin, s: 1.12, ...o, front: (x, q) => { if (o.belt !== false && o.belt) { x.save(); x.shadowBlur = 0; x.fillStyle = '#ffcf3c'; x.strokeStyle = '#8a5a10'; x.lineWidth = 4; x.beginPath(); x.roundRect(-34, -24, 68, 34, 8); x.fill(); x.stroke(); x.beginPath(); x.arc(4, -7, 25, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#e8394a'; x.beginPath(); x.arc(4, -7, 11, 0, 7); x.fill(); x.restore(); } if (o.gloves) { glove(x, q.ba[0], q.ba[1], q.ba[2], q.ba[3], '#6a22b8', 1.05); glove(x, q.fa[0], q.fa[1], q.fa[2], q.fa[3], '#7d2fd0', 1.05); } if (o.front) o.front(x, q); } });
const mom = (c, o) => man(c, C.mom, { ...o, eyes: girly(o.eyes || F.calm), s: o.s || .96, front: (x, q) => { x.save(); x.shadowBlur = 0; x.fillStyle = '#fff3dc'; x.strokeStyle = '#d98c2a'; x.lineWidth = 4; x.beginPath(); x.moveTo(q.ch[0] * .7 - 14, q.ch[1] * .68); x.lineTo(q.ch[0] * .7 + 20, q.ch[1] * .68); x.lineTo(30, 34); x.quadraticCurveTo(4, 50, -20, 34); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#e8394a'; x.beginPath(); x.roundRect(-4, 0, 22, 18, 5); x.fill(); x.restore(); if (o.front) o.front(x, q); } });
const girl = (c, o) => man(c, C.girl, { ...o, eyes: girly(o.eyes || F.calm), s: o.s || .92 });
const coach = (c, o) => man(c, C.coach, { eyes: F.calm, s: 1.05, ...o });

const crowdDark = (c, t) => { c.fillStyle = '#05030c'; for (let r = 0; r < 2; r++) for (let i = -9; i < 20; i++) { const x = i * 112 + r * 56, y = HZ - 190 + r * 90 - Math.abs(Math.sin(t * 2 + i * 7 + r)) * 8; c.beginPath(); c.arc(x, y, 46, 0, 7); c.fill(); c.beginPath(); c.roundRect(x - 52, y + 44, 104, 170, 40); c.fill(); } };
module.exports = { bricks, win, grad, layer, base, slant, teeth, RINGL: RING, crowdDark, K, L, fx, C, HZ, F, S, light, put, HOME, VIG, cone, hang, gym, poster, ring, crowd, ropes, post, night, street, rain, splash, jar, glove, bag, umbrella, dayCard, man, hero, purple, mom, girl, coach, pack, drop, girly };
