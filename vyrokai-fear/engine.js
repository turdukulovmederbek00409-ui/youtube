// Small deterministic 2D stickman engine: everything is a pure function of time.
const { createCanvas } = require('@napi-rs/canvas');
const W = 1080, H = 1920, G = 1440; // canvas size and ground line

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const E = {
  lin: k => k,
  io: k => (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2),
  in: k => k * k * k,
  out: k => 1 - Math.pow(1 - k, 3),
  back: k => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2),
  hold: () => 0,
};
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const noise = (t, s = 0) => Math.sin(t * 13.7 + s) * .5 + Math.sin(t * 23.3 + s * 2.1) * .3 + Math.sin(t * 41.1 + s * 3.7) * .2;

// keyframes: [[time, value, easeIntoThisKey], ...]; value is a number or an array
function kf(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    if (t < ks[i][0]) {
      const [t0, a] = ks[i - 1], [t1, b, e = 'io'] = ks[i];
      const k = E[e]((t - t0) / (t1 - t0));
      return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], k)) : lerp(a, b, k);
    }
  }
  return ks[ks.length - 1][1];
}

// pose: [hipX, hipH, lean, rot, headTilt, backHandX,Y, frontHandX,Y, backFootX,H, frontFootX,H]
const P = {
  stand: [0, 143, .03, 0, 0, -24, 108, 26, 108, -30, 0, 30, 0],
  guard: [0, 130, .14, 0, .05, 52, 26, 74, -8, -58, 0, 48, 0],
  punchR: [26, 124, .36, 0, .0, 22, 34, 119, -4, -92, 0, 62, 0],
  punchL: [22, 124, .30, 0, .0, 119, -8, 24, 30, -84, 0, 66, 0],
  flyKick: [0, 150, -.55, .35, .3, -60, 40, 46, 34, 10, 95, 146, 128],
  slamDown: [0, 150, .5, .1, .1, -50, -60, 108, 40, -90, 60, 20, 40],
  crouch: [0, 82, .55, 0, -.2, -46, 74, 70, 84, -66, 0, 48, 0],
  proud: [0, 145, -.12, 0, -.1, -46, 62, 50, 62, -48, 0, 44, 0],
  shock: [0, 140, -.2, 0, -.1, -50, 20, 66, 6, -40, 0, 34, 0],
  tumble: [0, 120, .3, 0, .3, -80, -40, 84, -30, -60, 40, 80, 60],
  lie: [0, 30, .05, -1.52, .05, -40, 96, 30, 100, -26, -110, 26, -104],
  hover: [0, 170, .06, 0, -.05, -40, 92, 44, 88, -18, 34, 24, 14],
  cast: [0, 165, .16, 0, .02, 108, 16, 112, -8, -46, 30, 26, 12],
  kneel: [0, 80, .42, 0, .35, 30, 70, 46, 66, -74, 0, 44, 0],
  cover: [-6, 112, .38, 0, .35, 62, -34, 66, -14, -62, 0, 44, 0],
  hug: [6, 138, .16, 0, .22, 104, -6, 106, 22, -34, 0, 22, 0],
  reach: [4, 138, .12, 0, .1, -18, 104, 112, 14, -30, 0, 26, 0],
  sit: [0, 34, .42, 0, .55, 52, 62, 58, 60, 70, 0, 86, 0],
  hide: [0, 120, .22, 0, .2, 62, 22, 70, 10, -26, 0, 24, 0],
  // villain
  loom: [0, 138, .2, 0, .12, -6, 122, 40, 122, -44, 0, 40, 0],
  catchF: [6, 134, .24, 0, .12, -20, 116, 112, 26, -52, 0, 48, 0],
  lift: [0, 142, -.06, 0, -.1, -36, 104, 58, -122, -48, 0, 44, 0],
  slam: [14, 112, .62, 0, .1, -50, 80, 104, 100, -70, 0, 60, 0],
  windup: [-12, 134, -.18, 0, .05, -30, 100, -100, -64, -56, 0, 40, 0],
  smack: [18, 122, .42, 0, .1, -60, 70, 136, 26, -80, 0, 62, 0],
  block: [-6, 122, .36, 0, .2, 74, -26, 84, 4, -84, 0, 50, 0],
  suck: [6, 132, .3, 0, -.25, -84, 60, 92, 74, -64, 0, 52, 0],
  roar: [0, 134, -.12, 0, -.3, -112, 10, 116, 4, -66, 0, 58, 0],
  look: [6, 132, .42, 0, .55, 8, 126, 54, 118, -50, 0, 40, 0],
  touched: [0, 136, .34, 0, .62, 36, 60, 74, 34, -48, 0, 40, 0],
};
function pose(t, ks) { return kf(t, ks.map(([a, n, e]) => [a, typeof n === 'string' ? P[n] : n, e])); }
function walk(ph, amt = 1) {
  const s = Math.sin(ph), c = Math.cos(ph);
  return [0, 138 + Math.abs(c) * 5, .08, 0, .05, -s * 42 * amt - 2, 104, s * 42 * amt + 6, 102,
    s * 46 * amt, Math.max(0, c) * 26 * amt, -s * 46 * amt, Math.max(0, -c) * 26 * amt];
}
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

function ik(ax, ay, bx, by, l1, l2, bend) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .001; const m = (l1 + l2) * .995;
  if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [ax + dx / d * a + bend * dy / d * h, ay + dy / d * a - bend * dx / d * h, bx, by];
}

// soft round sprite used for smoke, sparks and glows
const sprites = {};
function soft(col) {
  if (sprites[col]) return sprites[col];
  const s = createCanvas(128, 128), x = s.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, col); g.addColorStop(.35, col + 'aa'); g.addColorStop(1, col + '00');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return (sprites[col] = s);
}
function glow(c, x, y, r, col, a = 1, mode = 'lighter') {
  if (a <= 0 || r <= 0) return; c.save(); c.globalAlpha *= clamp(a); c.globalCompositeOperation = mode;
  c.drawImage(soft(col), x - r, y - r, r * 2, r * 2); c.restore();
}

function face(c, type, r, t, col) {
  c.save(); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round';
  const e = (x, y, w, h) => { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill(); };
  if (type === 'angry' || type === 'evil') {
    if (type === 'evil') { c.shadowColor = col; c.shadowBlur = 25; }
    for (const [a, b] of [[-17, -1], [32, -1]]) {
      c.beginPath(); const m = a < 0 ? 1 : -1;
      c.moveTo(a - 13 * m, b - 14); c.lineTo(a + 14 * m, b - 1); c.quadraticCurveTo(a + 4 * m, b + 12, a - 11 * m, b + 5); c.closePath(); c.fill();
    }
  } else if (type === 'scared' || type === 'wide') {
    e(-13, -3, 12, 15); e(23, -3, 12, 15); c.fillStyle = '#0b0612'; const j = noise(t * 2, 1) * 2;
    e(-10 + j, -2, 4.5, 5.5); e(26 + j, -2, 4.5, 5.5);
  } else if (type === 'sad') {
    e(-12, 0, 9, 11); e(22, 0, 9, 11); c.lineWidth = 5;
    c.beginPath(); c.moveTo(-26, -15); c.lineTo(-6, -23); c.moveTo(36, -15); c.lineTo(16, -23); c.stroke();
  } else if (type === 'happy') {
    c.beginPath(); c.arc(-12, 3, 10, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(22, 3, 10, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.beginPath(); c.arc(6, 12, 11, .2, Math.PI - .2); c.stroke();
  } else if (type === 'dead') {
    c.lineWidth = 6; for (const a of [-13, 21]) { c.beginPath(); c.moveTo(a - 8, -8); c.lineTo(a + 8, 8); c.moveTo(a + 8, -8); c.lineTo(a - 8, 8); c.stroke(); }
  } else { e(-10, -2, 8, 11); e(22, -2, 8, 11); }
  c.restore();
}

function fighter(c, o) {
  const { x, y = G, s = 1, dir = 1, p, col, t = 0, eyes = 'normal', w = 27, r = 44, arm = 60, alpha = 1, blur = 30, fill = '#0b0612' } = o;
  if (alpha <= 0) return null;
  const [hx, hh, lean, rot, head, blx, bly, frx, fry, bfx, bfh, ffx, ffh] = p;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(dir * s, s); c.translate(hx, -hh); c.rotate(rot);
  const ch = [Math.sin(lean) * 116, -Math.cos(lean) * 116], sh = [ch[0] * .9, ch[1] * .9];
  const hd = [ch[0] + Math.sin(lean + head) * (r + 4), ch[1] - Math.cos(lean + head) * (r + 4)];
  const bl = ik(0, 0, bfx - hx, hh - bfh, 76, 76, 1), fl = ik(0, 0, ffx - hx, hh - ffh, 76, 76, 1);
  const ba = ik(sh[0], sh[1], sh[0] + blx * arm / 60, sh[1] + bly * arm / 60, arm, arm, -1), fa = ik(sh[0], sh[1], sh[0] + frx * arm / 60, sh[1] + fry * arm / 60, arm, arm, -1);
  c.lineCap = c.lineJoin = 'round';
  const stroke = (fn) => {
    c.shadowColor = col; c.shadowBlur = blur * Math.min(1.6, s); c.strokeStyle = o.line || col; c.lineWidth = w + 9; c.beginPath(); fn(); c.stroke();
    c.shadowBlur = 0; c.strokeStyle = fill; c.lineWidth = w - 1; c.beginPath(); fn(); c.stroke();
  };
  const claws = (h, el) => {
    if (!o.claws) return; const a = Math.atan2(h[3] - h[1], h[2] - h[0]);
    c.save(); c.translate(h[2], h[3]); c.rotate(a); c.fillStyle = fill; c.strokeStyle = col; c.lineWidth = 3.5; c.shadowColor = col; c.shadowBlur = 14;
    for (const k of [-.55, 0, .55]) { c.save(); c.rotate(k); c.beginPath(); c.moveTo(8, -7); c.lineTo(42, 0); c.lineTo(8, 7); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.restore();
  };
  if (o.behind) o.behind(c, { hd, ch, sh });
  claws(ba); stroke(() => { c.moveTo(sh[0], sh[1]); c.lineTo(ba[0], ba[1]); c.lineTo(ba[2], ba[3]); });
  stroke(() => { c.moveTo(0, 0); c.lineTo(bl[0], bl[1]); c.lineTo(bl[2], bl[3]); });
  if (o.hair) o.hair(c, hd, r);
  stroke(() => { c.moveTo(fl[2], fl[3]); c.lineTo(fl[0], fl[1]); c.lineTo(0, 0); c.lineTo(ch[0], ch[1]); });
  c.shadowColor = col; c.shadowBlur = blur; c.fillStyle = fill; c.strokeStyle = o.line || col; c.lineWidth = 6;
  c.beginPath(); c.arc(hd[0], hd[1], r, 0, 7); c.fill(); c.stroke(); c.shadowBlur = 0;
  c.save(); c.translate(hd[0], hd[1]); c.rotate((lean + head) * .6); typeof eyes === 'function' ? eyes(c, r, t, col) : face(c, eyes, r, t, col);
  if (o.mouth > 0) {
    const m = o.mouth; c.fillStyle = '#fff'; c.shadowColor = col; c.shadowBlur = 20; c.beginPath();
    const n = 7, x0 = -22, x1 = 38; c.moveTo(x0, 14);
    for (let i = 1; i <= n; i++) c.lineTo(lerp(x0, x1, i / n), 14 + (i % 2 ? 7 : 0));
    for (let i = n; i >= 0; i--) c.lineTo(lerp(x0, x1, i / n), 14 + 9 + m * 20 * Math.sin(Math.PI * (i + .2) / (n + .4)) - (i % 2 ? 6 : 0));
    c.closePath(); c.fill();
  }
  c.restore();
  claws(fa); stroke(() => { c.moveTo(sh[0], sh[1]); c.lineTo(fa[0], fa[1]); c.lineTo(fa[2], fa[3]); });
  if (o.front) o.front(c, { hd, ch, sh, fa, ba });
  if (o.cracks > 0) {
    c.strokeStyle = '#fff'; c.shadowColor = '#ffe9b0'; c.shadowBlur = 26; c.lineWidth = 5;
    [[[ffx - hx, hh - ffh], [fl[0], fl[1]]], [[fl[0], fl[1]], [0, 0]], [[0, 0], ch], [ch, hd], [sh, [fa[0], fa[1]]], [sh, [ba[0], ba[1]]], [[0, 0], [bl[0], bl[1]]], [[hd[0] - 30, hd[1] + 20], [hd[0] + 26, hd[1] - 34]]].forEach(([a, b], i) => {
      const k = clamp(o.cracks * 8 - i); if (k <= 0) return; c.beginPath(); c.moveTo(a[0], a[1]);
      for (let j = 1; j <= 6; j++) { const q = j / 6 * k; c.lineTo(lerp(a[0], b[0], q) + (rnd(i * 9 + j) - .5) * 26, lerp(a[1], b[1], q) + (rnd(i * 7 + j + 3) - .5) * 26); } c.stroke();
    });
  }
  // world position of the points other effects need
  const m = c.getTransform(); c.restore();
  const wp = (q) => [m.a * q[0] + m.c * q[1] + m.e, m.b * q[0] + m.d * q[1] + m.f];
  return { head: wp(hd), hand: wp([fa[2], fa[3]]), chest: wp(ch) };
}

// ---- hair and accessories ----
const flameHair = (t, col) => (c, hd, r) => {
  c.save(); c.translate(hd[0], hd[1]); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 30; c.beginPath(); c.moveTo(-r - 4, 6);
  for (let i = 0; i <= 6; i++) { const a = Math.PI + i / 6 * Math.PI, k = 1.55 + .35 * Math.sin(t * 17 + i * 2.3) + (i % 2 ? 0 : .3); const b = a + Math.PI / 12;
    c.lineTo(Math.cos(a) * r * k - 8, Math.sin(a) * r * k); if (i < 6) c.lineTo(Math.cos(b) * r * 1.05, Math.sin(b) * r * 1.05); }
  c.lineTo(r + 4, 6); c.closePath(); c.fill(); c.restore();
};
const crown = (col) => (c, hd, r) => {
  c.save(); c.translate(hd[0], hd[1] - r + 4); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 25; c.beginPath();
  c.moveTo(-32, 0); c.lineTo(-40, -44); c.lineTo(-18, -20); c.lineTo(0, -56); c.lineTo(18, -20); c.lineTo(40, -44); c.lineTo(32, 0); c.closePath(); c.fill(); c.restore();
};
const cape = (t, col, blow = 0) => (c, { sh }) => {
  c.save(); c.fillStyle = col; c.globalAlpha *= .85; c.beginPath(); c.moveTo(sh[0] + 6, sh[1] - 4);
  const f = Math.sin(t * 6) * 12; c.quadraticCurveTo(-60 - blow, -40 + f, -96 - blow, 96 + f); c.lineTo(-50 - blow * .8, 84 - f); c.lineTo(-20 - blow * .4, 104); c.quadraticCurveTo(-4, 10, sh[0] - 4, sh[1] + 20); c.closePath(); c.fill(); c.restore();
};
const scarf = (t, col, blow = 20) => (c, { ch }) => {
  c.save(); c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = 22; c.shadowColor = col; c.shadowBlur = 16;
  c.beginPath(); c.moveTo(ch[0] - 16, ch[1] + 6); c.lineTo(ch[0] + 16, ch[1] + 8); c.stroke(); c.lineWidth = 17; c.beginPath(); c.moveTo(ch[0] - 12, ch[1] + 8);
  for (let i = 1; i <= 6; i++) c.lineTo(ch[0] - 12 - i * (7 + blow * .24), ch[1] + 8 + i * Math.max(2, 13 - blow * .16) + Math.sin(t * (7 + blow * .1) - i) * 6); c.stroke(); c.restore();
};
const spikes = (t, col, fill) => (c, hd, r) => {
  c.save(); c.translate(hd[0], hd[1]); c.fillStyle = fill; c.strokeStyle = col; c.lineWidth = 6; c.shadowColor = col; c.shadowBlur = 24; c.lineJoin = 'round'; c.beginPath();
  for (let i = 0; i <= 8; i++) { const a = Math.PI * .92 + i / 8 * Math.PI * 1.16, k = 1.55 + .22 * Math.sin(t * 5 + i * 1.9) + (i % 2 ? .35 : 0), b = a + Math.PI * .07;
    c.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k); if (i < 8) c.lineTo(Math.cos(b) * r, Math.sin(b) * r); }
  c.closePath(); c.fill(); c.stroke(); c.restore();
};

function text(c, str, x, y, size, col, o = {}) {
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); const k = o.k ?? 1; c.scale(k, k); c.globalAlpha *= o.a ?? 1;
  c.font = `900 ${size}px "Inter Display"`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = o.edge || '#05020a'; c.lineWidth = size * .2; c.strokeText(str, 0, 0);
  if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = 30; } c.fillStyle = col; c.fillText(str, 0, 0); c.restore();
}
const pop = (t, t0, d = .22) => t < t0 ? 0 : E.back(clamp((t - t0) / d));

module.exports = { W, H, G, clamp, lerp, E, rnd, noise, kf, P, pose, walk, mix, fighter, glow, soft, flameHair, crown, cape, scarf, spikes, text, pop, createCanvas };
