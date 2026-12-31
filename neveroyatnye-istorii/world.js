// Characters, props and the city, all built from simple shapes (three.js, runs in the browser page).
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
export const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const E = { lin: k => k, io: k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, in: k => k * k * k, out: k => 1 - (1 - k) ** 3, back: k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 };
export const S = (t, a, b, e = 'io') => E[e](clamp((t - a) / (b - a)));
export function kf(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [t0, a] = ks[i - 1], [t1, b, e = 'io'] = ks[i], k = E[e]((t - t0) / (t1 - t0)); return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], k)) : lerp(a, b, k); }
  return ks[ks.length - 1][1];
}
const mats = {};
export const mat = (c, r = .55, o = {}) => mats[c + r + JSON.stringify(o)] ||= new T.MeshStandardMaterial({ color: c, roughness: r, ...o });
const add = (p, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const box = (w, h, d, r = .05, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cyl = (a, b, h, n = 24) => new T.CylinderGeometry(a, b, h, n), sph = (r, a = 24, b = 16) => new T.SphereGeometry(r, a, b);
const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const canvasTex = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { x, w, h }; return t; };

// ---------- faces (drawn on a small canvas every frame) ----------
export function drawFace(tex, o) {
  const { x: c, w, h } = tex.userData, { open = 1, look = [0, 0], brow = 0, tilt = 0, mouth = 'smile', lid = 0, col = '#1c1512' } = o; c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const x = w / 2 + s * 92, y = 168, rx = 46, ry = 58 * open;
    if (open < .14) { c.strokeStyle = col; c.lineWidth = 13; c.beginPath(); c.arc(x, y - 4, 34, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
    else {
      c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#2a1d18'; c.stroke(); c.clip();
      const px = x + look[0] * 24 - s * 5, py = y + look[1] * 26, pr = 23 * Math.min(1, .72 + open * .22) * (o.tiny || 1); c.fillStyle = '#17100e'; c.beginPath(); c.arc(px, py, pr, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px + 8, py - 9, 7, 0, 7); c.fill();
      if (lid > 0) { c.fillStyle = o.skin || '#f2bf94'; c.fillRect(x - 60, y - 70, 120, 140 * lid); } c.restore();
    }
    c.save(); c.translate(x, 88 - brow * 24); c.rotate(s * tilt); c.strokeStyle = o.hair || col; c.lineWidth = 19; c.beginPath(); c.moveTo(-38, 3); c.quadraticCurveTo(0, -11, 38, 3); c.stroke(); c.restore();
  }
  const X = w / 2, Y = 300; c.strokeStyle = '#4a201c'; c.fillStyle = '#6d1f26'; c.lineWidth = 11;
  if (mouth === 'smile') { c.beginPath(); c.arc(X, Y - 42, 62, .25 * Math.PI, .75 * Math.PI); c.stroke(); }
  else if (mouth === 'grin') { c.beginPath(); c.moveTo(X - 74, Y - 22); c.quadraticCurveTo(X, Y - 6, X + 74, Y - 22); c.quadraticCurveTo(X + 56, Y + 58, X, Y + 58); c.quadraticCurveTo(X - 56, Y + 58, X - 74, Y - 22); c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(X - 80, Y - 30, 160, 34); c.fillStyle = '#e8707a'; c.beginPath(); c.ellipse(X, Y + 58, 40, 22, 0, 0, 7); c.fill(); c.restore(); }
  else if (mouth === 'flat') { c.beginPath(); c.moveTo(X - 44, Y); c.lineTo(X + 44, Y); c.stroke(); }
  else if (mouth === 'o') { c.beginPath(); c.ellipse(X, Y + 6, 24, 30, 0, 0, 7); c.fill(); c.stroke(); }
  else if (mouth === 'scream') { const k = 1 + .12 * Math.sin((o.t || 0) * 40); c.beginPath(); c.ellipse(X, Y + 16, 52, 58 * k, 0, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(X - 60, Y - 60, 120, 32); c.fillStyle = '#e8707a'; c.beginPath(); c.ellipse(X, Y + 70, 40, 28, 0, 0, 7); c.fill(); c.restore(); c.stroke(); }
  else if (mouth === 'worry') { c.beginPath(); c.moveTo(X - 56, Y + 8); c.bezierCurveTo(X - 30, Y - 26, X - 14, Y + 26, X, Y); c.bezierCurveTo(X + 14, Y - 26, X + 30, Y + 26, X + 56, Y - 4); c.stroke(); }
  tex.needsUpdate = true;
}

// ---------- the two friends ----------
const SKIN = '#f2bf94';
export function makeGuy(kind) {
  const dark = kind === 'dark', top = dark ? '#2b2d33' : '#f6b521', trim = dark ? '#44474f' : '#d9502a', jean = dark ? '#3a4150' : '#2f6fd0', shoe = dark ? '#1d1e22' : '#d8302b';
  const root = new T.Group(), body = grp(root, 0, .95), g = { root, body };
  add(body, box(.88, .9, .5, .13), top, 0, .46); add(body, box(.92, .13, .54, .06), trim, 0, .06); add(body, box(.52, .27, .08, .04), dark ? '#24262b' : '#e8a416', 0, .25, .25);
  add(body, new T.TorusGeometry(.25, .1, 10, 24), top, 0, .88, -.03, Math.PI / 2 - .25); for (const s of [-1, 1]) { add(body, cyl(.017, .017, .26, 8), '#ffffff', s * .11, .7, .262); add(body, sph(.028, 8, 8), '#ffffff', s * .11, .56, .265); }
  const head = grp(body, 0, .96); g.head = head; add(head, cyl(.16, .16, .14), SKIN, 0, .02); add(head, box(.76, .7, .68, .25, 6), SKIN, 0, .42);
  g.tex = canvasTex(512, 420, () => {}); const f = new T.Mesh(new T.PlaneGeometry(.64, .525), new T.MeshStandardMaterial({ map: g.tex, transparent: true, roughness: .6 })); f.position.set(0, .42, .348); head.add(f);
  if (dark) {
    const hm = mat('#1b1c20', .42); add(head, box(.84, .46, .74, .2, 5), hm, 0, .66, -.06); add(head, box(.82, .5, .3, .13), hm, 0, .46, -.26);
    const sp = (x, y, z, rx, rz, l = .42, r = .13) => { const m = add(head, new T.ConeGeometry(r, l, 7), hm, x, y, z, rx, 0, rz); m.scale.z = .75; };
    for (let i = 0; i < 9; i++) { const a = -1.25 + i / 8 * 2.5; sp(Math.sin(a) * .36, .86 + Math.cos(a) * .1, .12 - (i % 2) * .16, .3 - (i % 3) * .35, -a * 1.05, .4 + rnd(i) * .16); }
    for (let i = 0; i < 6; i++) sp(-.33 + i * .13, .73 + (i % 2) * .02, .33, 2.75, (i - 2.5) * .13, .34 + rnd(i + 5) * .1, .1); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) sp(s * .41, .72 - i * .1, .12 - i * .13, 2.9, s * (.45 - i * .1), .36, .1); for (let i = 0; i < 7; i++) sp(-.33 + i * .11, .5 - (i % 2) * .1, -.4, -2.7, (i - 3) * .12, .4, .11);
    add(body, new T.TorusGeometry(.31, .045, 10, 28, Math.PI * 1.25), '#111216', 0, .93, .02, Math.PI / 2, 0, Math.PI * .875 + Math.PI); for (const s of [-1, 1]) add(body, cyl(.13, .13, .12, 20), '#16171b', s * .24, .85, .25, Math.PI / 2 - .2, 0, 0);
  } else {
    const hm = mat('#b23a17', .5); add(head, box(.8, .4, .72, .19, 5), hm, 0, .68, -.05); let n = 0;
    for (let i = 0; i < 120; i++) { const y = 1 - i / 119 * 1.55, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .35 && y < .42) continue; if (y < .0 && z > -.05) continue; add(head, sph(.1 + rnd(i) * .035, 12, 10), hm, x * .42, .56 + y * .4, z * .38 - .04); n++; }
  }
  g.arm = {}; g.leg = {};
  for (const [k, s] of [['A', -1], ['B', 1]]) {
    const sh = grp(body, s * .56, .8), el = grp(sh, 0, -.42); add(sh, box(.31, .56, .34, .13), top, 0, -.17); add(el, box(.29, .42, .32, .12), top, 0, -.13); add(el, box(.31, .1, .34, .05), trim, 0, -.33);
    const hand = grp(el, 0, -.47); add(hand, box(.25, .24, .27, .1), SKIN); add(hand, box(.09, .17, .11, .04), SKIN, -s * .13, .0, .1, .3); g.arm[k] = { sh, el, hand, s };
    const hp = grp(body, s * .225, .04), kn = grp(hp, 0, -.44); add(hp, box(.4, .56, .44, .13), jean, 0, -.2); add(kn, box(.385, .46, .42, .12), jean, 0, -.16); if (dark) add(hp, box(.08, .22, .26, .03), '#333947', s * .2, -.3, 0);
    add(kn, box(.41, .22, .62, .1), shoe, 0, -.4, .09); add(kn, box(.43, .08, .65, .04), '#f4f4f4', 0, -.5, .09); for (let i = 0; i < 4; i++) add(kn, box(.32, .03, .07, .012), dark ? '#8a8f99' : '#e06a5f', 0, -.535, -.12 + i * .14); for (let i = 0; i < 2; i++) add(kn, box(.24, .03, .04, .012), '#ffffff', 0, -.295 - i * .02, .24 + i * .09, .3); g.leg[k] = { hp, kn, s };
  }
  return g;
}
// pose = [torso x,y,z | head x,y,z | armA fwd,out,bend | armB ... | legA fwd,out,bend | legB ...]
export const PO = {
  stand: [0, 0, 0, 0, 0, 0, .05, .12, .15, .05, .12, .15, 0, .03, 0, 0, .03, 0],
  point: [.18, -.35, -.05, .12, -.05, 0, 1.12, -.1, .25, -.3, .3, .5, .15, .05, 0, -.25, .05, .1],
  no: [.05, .3, 0, 0, .1, 0, 1.45, .25, .75, 1.45, .25, .75, .1, .06, 0, -.1, .06, 0],
  lookdown: [.12, 0, 0, .55, 0, 0, .3, .55, .4, .3, .55, .4, .1, .1, .1, -.1, .1, .1],
  flailA: [-.1, .1, .1, -.1, 0, .1, 2.6, .5, .4, .6, 1.2, .5, .7, .2, .9, -.4, .25, .7],
  flailB: [.1, -.1, -.1, .1, 0, -.1, .6, 1.2, .5, 2.6, .5, .4, -.4, .25, .7, .7, .2, .9],
  hold: [.1, 0, 0, .15, 0, 0, 1.25, -.18, .55, 1.25, -.18, .55, .3, .1, .6, .1, .1, .5],
  rocket: [-.35, 0, 0, -.1, 0, 0, 1.55, -.2, .1, 1.55, -.2, .1, .9, .15, .3, .75, .15, .35],
  grab: [-.1, 0, 0, -.5, 0, 0, 3.0, -.05, .1, 3.0, -.05, .1, -.4, .1, .5, -.2, .1, .7],
  wave: [0, 0, 0, .35, 0, 0, 2.7, .3, .4, 2.7, .3, .4, .3, .2, .5, 0, .2, .7],
  palm: [.1, 0, 0, .45, 0, 0, 2.0, -.35, 1.9, .2, .3, .3, .2, .15, .5, 0, .15, .6],
  throwA: [-.2, .3, 0, .2, -.2, 0, .5, .2, .3, 3.3, .2, .9, .4, .1, .6, -.2, .1, .6],
  throwB: [.35, -.3, 0, .2, .2, 0, -.3, .4, .5, 1.0, .0, .1, .2, .1, .7, .3, .1, .4],
  hang: [0, 0, 0, 0, 0, 0, .15, .5, .3, .15, .5, .3, .15, .1, .3, .05, .1, .3],
  fall: [0, 0, 0, -.2, 0, 0, 2.9, .45, .2, 2.9, .45, .2, .35, .3, .5, -.1, .3, .5],
  sit: [-.1, 0, 0, .05, 0, 0, .1, .35, .3, .1, .35, .3, 1.5, .18, .25, 1.4, .18, .2],
  thumb: [-.05, 0, 0, 0, 0, 0, .1, .35, .3, 1.5, .25, .9, 1.5, .18, .25, 1.4, .18, .2],
  idea: [-.05, 0, 0, 0, 0, 0, .1, .3, .3, 1.5, .25, .95, .2, .1, .4, 0, .1, .5],
  ideaL: [-.05, 0, 0, 0, 0, 0, 1.5, .25, .95, .1, .3, .3, .2, .1, .4, 0, .1, .5],
  throwL1: [-.2, -.3, 0, .2, .2, 0, 3.3, .2, .9, .5, .2, .3, -.2, .1, .6, .4, .1, .6],
  throwL2: [.35, .3, 0, .2, -.2, 0, 1.0, 0, .1, -.3, .4, .5, .3, .1, .4, .2, .1, .7],
  nooo: [.2, 0, 0, -.05, 0, 0, 1.6, .1, .1, 1.6, .1, .1, 1.4, .2, .4, 1.3, .2, .5],
  hug: [0, .5, 0, 0, .1, 0, 1.4, -.2, .8, 1.4, -.2, .8, 1.4, .2, .4, 1.3, .2, .5],
};
export const pose = (t, ks) => kf(t, ks.map(([a, n, e]) => [a, typeof n === 'string' ? PO[n] : n, e]));
export function applyPose(g, p) {
  g.body.rotation.set(p[0], p[1], p[2]); g.head.rotation.set(p[3], p[4], p[5]);
  [['A', 6], ['B', 9]].forEach(([k, i]) => { const a = g.arm[k]; a.sh.rotation.set(-p[i], 0, a.s * p[i + 1]); a.el.rotation.set(-p[i + 2], 0, 0); }); [['A', 12], ['B', 15]].forEach(([k, i]) => { const l = g.leg[k]; l.hp.rotation.set(-p[i], 0, l.s * p[i + 1]); l.kn.rotation.set(p[i + 2], 0, 0); });
}

// ---------- pigeon ----------
export function makePigeon() {
  const root = new T.Group(), body = grp(root, 0, .42), g = { root, body, legs: [], wings: [], lids: [], pupils: [] }; const blue = '#6f7fae', dk = '#4c5a86';
  const b = add(body, sph(.3), blue, 0, 0, -.04, .35); b.scale.set(.88, .86, 1.22); add(body, box(.24, .06, .42, .03), dk, 0, -.03, -.48, .25);
  const neck = grp(body, 0, .16, .2); g.neck = neck; const n1 = add(neck, cyl(.15, .22, .2), mat('#8a3fb0', .4), 0, .02, 0, .12); const n2 = add(neck, cyl(.135, .152, .16), mat('#1fa77a', .4), 0, .18, .01, .05); const head = grp(neck, 0, .3, .03); g.head = head; const h = add(head, sph(.185), blue, 0, .06); h.scale.set(1, .95, 1);
  for (const s of [-1, 1]) { const e = grp(head, s * .11, .11, .115); e.rotation.y = s * .42; add(e, sph(.088), mat('#ff9a2e', .4)); add(e, sph(.072), mat('#fff3dc', .4), 0, 0, .024); const p = grp(e, 0, 0, 0); add(p, sph(.043), mat('#0c0c10', .25), 0, 0, .062); g.pupils.push(p); const lid = add(e, new T.SphereGeometry(.096, 20, 10, 0, 6.3, 0, Math.PI / 2), dk); g.lids.push(lid); }
  add(head, new T.ConeGeometry(.055, .17, 12), mat('#f2a51d', .45), 0, .03, .24, Math.PI / 2 + .15); add(head, sph(.045, 12, 8), '#fff', 0, .07, .185);
  for (const s of [-1, 1]) { const w = grp(body, s * .25, .08, 0); const m = add(w, box(.09, .32, .58, .045), dk, s * .02, -.1, -.1, .2); add(w, box(.095, .06, .4, .03), '#2f3757', s * .024, -.16, -.16, .2); g.wings.push([w, s]); const l = grp(body, s * .11, -.2, .02); add(l, cyl(.022, .022, .2, 8), '#e8603a', 0, -.1); for (const a of [-.5, 0, .5]) add(l, box(.03, .025, .13, .01), '#e8603a', Math.sin(a) * .06, -.205, .05 + Math.cos(a) * .02, 0, a); g.legs.push([l, s]); }
  return g;
}
export function posePigeon(g, o) {
  const { x = 0, y = 0, z = 0, ry = 0, walk = 0, amt = 0, hx = 0, hy = 0, hz = 0, lid = .25, look = [0, 0], flap = 0, crouch = 0, foot = 0, peck = 0, angry = 0 } = o; g.root.position.set(x, y, z); g.root.rotation.set(o.rx || 0, ry, o.rz || 0);
  const s = Math.sin(walk), bob = Math.abs(Math.cos(walk)) * .04 * amt; g.body.position.y = .42 + bob - crouch * .12; g.body.rotation.x = peck * .75; g.neck.position.z = .2 + Math.sin(walk * 2) * .05 * amt; g.head.rotation.set(hx + peck * .4, hy, hz);
  g.legs.forEach(([l, sg], i) => { l.rotation.x = s * sg * .6 * amt - (i ? foot * 1.2 : 0) - peck * .75; l.position.y = -.2 + (i ? foot * .1 : 0) + crouch * .1; }); g.wings.forEach(([w, sg]) => { w.rotation.z = sg * flap; }); g.lids.forEach((l, i) => { l.rotation.set(-1.35 + lid * 1.6, 0, (i ? -1 : 1) * -angry * .5); }); g.pupils.forEach(p => p.rotation.set(look[1] * .5, look[0] * .5, 0));
}

// ---------- props ----------
const label = (a, b) => canvasTex(128, 64, (c) => { c.fillStyle = a; c.fillRect(0, 0, 128, 64); c.fillStyle = b; c.fillRect(0, 22, 128, 20); });
const canMats = [['#d8302b', '#ffffff'], ['#7a3fc4', '#f3e2b0'], ['#1fa58a', '#f3e2b0'], ['#f2b01e', '#ffffff']].map(([a, b]) => new T.MeshStandardMaterial({ map: label(a, b), roughness: .35, metalness: .15 }));
export function makeCan(i = 0, s = 1) { const g = new T.Group(); add(g, cyl(.13, .13, .34), canMats[i % 4]); for (const y of [-.18, .18]) add(g, cyl(.105, .125, .04).rotateX(y < 0 ? Math.PI : 0), mat('#d6dbe2', .3, { metalness: .5 }), 0, y); add(g, box(.09, .012, .05, .005), mat('#aab2bd', .3), 0, .206, 0); g.scale.setScalar(s); return g; }
export function makeVending() {
  const g = new T.Group(), r = '#d92f26'; add(g, box(1.7, 3.1, 1.1, .09), r, 0, 1.55); add(g, box(1.1, 2.0, .06, .03), mat('#dfefff', .2, { emissive: '#bfe0ff', emissiveIntensity: .35 }), -.18, 1.85, .55); for (let r1 = 0; r1 < 4; r1++) { add(g, box(1.06, .04, .1, .01), '#ffffff', -.18, 1.0 + r1 * .48, .6); for (let i = 0; i < 4; i++) { const c = makeCan(r1 + i, .95); c.position.set(-.56 + i * .255, 1.2 + r1 * .48, .62); g.add(c); } }
  add(g, box(.24, .16, .05, .02), mat('#0d2b22', .3, { emissive: '#1fe08a', emissiveIntensity: .5 }), .61, 2.55, .56); ['#ffcf3a', '#3fb0ff', '#ff6a5a', '#39c27a', '#ffffff', '#ffcf3a'].forEach((c, i) => add(g, box(.09, .09, .05, .02), c, .56 + (i % 2) * .12, 2.25 - Math.floor(i / 2) * .16, .57)); add(g, box(1.1, .32, .08, .04), '#5a1512', -.18, .42, .55);
  add(g, box(1.8, .2, 1.2, .07), '#f3e6cf', 0, 3.15); for (let i = 0; i < 7; i++) add(g, sph(.06, 12, 8), mat('#fff0a8', .3, { emissive: '#ffd860', emissiveIntensity: 1.1 }), -.75 + i * .25, 3.02, .62); return g;
}
export function makeBench() { const g = new T.Group(); for (let i = 0; i < 3; i++) add(g, box(2.1, .09, .2, .03), '#b8763d', 0, .55, -.22 + i * .23); for (let i = 0; i < 2; i++) add(g, box(2.1, .18, .07, .03), '#b8763d', 0, .85 + i * .25, -.38, -.18); for (const s of [-1, 1]) { add(g, box(.1, .55, .62, .03), '#3b3f47', s * .85, .27, 0); add(g, box(.1, .7, .09, .03), '#3b3f47', s * .85, .85, -.4, -.18); } return g; }
export function makeBin() { const g = new T.Group(); add(g, cyl(.46, .38, 1.05, 28), '#1f7d52', 0, .53); add(g, new T.TorusGeometry(.46, .055, 10, 32), '#17603f', 0, 1.06, 0, Math.PI / 2); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; add(g, box(.05, .8, .03, .01), '#17603f', Math.sin(a) * .43, .55, Math.cos(a) * .43, 0, a); } add(g, cyl(.4, .4, .02), '#0d2a1d', 0, 1.0); return g; }
export function makeCar(c = '#3b8fe0') { const g = new T.Group(); add(g, box(3.4, .72, 1.55, .22), c, 0, .7); add(g, box(1.8, .66, 1.38, .22), c, -.12, 1.28); for (const s of [-1, 1]) { add(g, box(.72, .4, .05, .04), mat('#243447', .15), -.52, 1.3, s * .69); add(g, box(.72, .4, .05, .04), mat('#243447', .15), .3, 1.3, s * .69); add(g, box(.06, .42, 1.1, .04), mat('#243447', .15), s * .8 - .12, 1.3, 0, 0, 0, s * .2); for (const x of [-1.05, 1.05]) { add(g, cyl(.36, .36, .26), '#1b1c20', x, .37, s * .7, Math.PI / 2); add(g, cyl(.17, .17, .28), '#d6dbe2', x, .37, s * .7, Math.PI / 2); } add(g, box(.07, .16, .3, .03), mat('#fff6cf', .3, { emissive: '#ffe9a0', emissiveIntensity: .5 }), 1.69, .76, s * .5); add(g, box(.07, .14, .26, .03), '#c8241f', -1.69, .76, s * .5); } return g; }
export function makeTree(s = 1) { const g = new T.Group(); add(g, box(.34, 1.7, .34, .08), '#7a4b2c', 0, .85); add(g, box(1.9, 1.3, 1.9, .3, 4), '#58b338', 0, 2.1); add(g, box(1.4, .95, 1.4, .26, 4), '#6cc744', .08, 2.95, .05); g.scale.setScalar(s); return g; }
export function makeLamp() { const g = new T.Group(); add(g, cyl(.07, .1, 4.2, 12), '#30343c', 0, 2.1); add(g, box(.7, .1, .16, .04), '#30343c', .28, 4.2); add(g, box(.36, .12, .24, .05), mat('#fff6cf', .3, { emissive: '#ffe9a0', emissiveIntensity: .6 }), .5, 4.12); return g; }
export function makeButton() {
  const g = new T.Group(); add(g, box(1.02, .82, .92, .09), '#e3e6ea', 0, .41); add(g, box(1.1, .1, 1.0, .04), '#3b3f47', 0, .05); for (let i = 0; i < 5; i++) { /* hazard band */ }
  const band = canvasTex(512, 64, (c) => { c.fillStyle = '#ffd21f'; c.fillRect(0, 0, 512, 64); c.fillStyle = '#17181c'; for (let i = -1; i < 10; i++) { c.beginPath(); c.moveTo(i * 64, 64); c.lineTo(i * 64 + 32, 64); c.lineTo(i * 64 + 64, 0); c.lineTo(i * 64 + 32, 0); c.fill(); } }); add(g, box(1.06, .15, .96, .03), new T.MeshStandardMaterial({ map: band, roughness: .5 }), 0, .8);
  add(g, cyl(.4, .43, .08, 36), '#4a4e57', 0, .9); const cap = grp(g, 0, .93); add(cap, cyl(.31, .33, .2, 36), mat('#ff1f1f', .25, { emissive: '#ff0000', emissiveIntensity: .28 }), 0, .1); const d = add(cap, sph(.31, 32, 12), mat('#ff1f1f', .25, { emissive: '#ff0000', emissiveIntensity: .28 }), 0, .2); d.scale.y = .32; g.userData.cap = cap;
  const sign = canvasTex(1024, 512, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 1024, 512); c.strokeStyle = '#e02020'; c.lineWidth = 36; c.strokeRect(18, 18, 988, 476); c.fillStyle = '#e02020'; c.textAlign = 'center'; c.font = '900 200px "Inter Display"'; c.fillText('НЕ', 512, 225); c.font = '900 158px "Inter Display"'; c.fillText('НАЖИМАТЬ!', 512, 415, 920); }); add(g, box(.92, .46, .04, .015), new T.MeshStandardMaterial({ map: sign, roughness: .5 }), 0, .42, .475); return g;
}
// box UVs of rounded boxes stretch a texture per face, which is what the sign and band need

// ---------- city block ----------
export function makeCity() {
  const g = new T.Group(); const tile = canvasTex(256, 256, (c) => { c.fillStyle = '#9ea6b3'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { c.fillStyle = ['#b9c0cb', '#b1b8c4', '#b5bcc8', '#bdc4ce'][i]; c.fillRect((i % 2) * 128 + 3, (i >> 1) * 128 + 3, 122, 122); } }); tile.wrapS = tile.wrapT = T.RepeatWrapping;
  const plane = (w, d, m, x, y, z) => { const o = add(g, new T.PlaneGeometry(w, d), m, x, y, z, -Math.PI / 2); o.castShadow = false; return o; };
  tile.repeat.set(22, 7); plane(44, 14, new T.MeshStandardMaterial({ map: tile, roughness: .8 }), 0, 0, 3); plane(44, 7, mat('#565c68', .9), 0, -.12, -8); add(g, box(44, .3, .3, .06), '#e6e9ee', 0, -.14, -4.3); for (let i = 0; i < 11; i++) plane(1.9, .22, mat('#f2f2f2', .8), -20 + i * 4, -.11, -8); plane(44, 11, mat('#b9bfc9', .85), 0, 0, -17); add(g, box(44, .3, .3, .06), '#e6e9ee', 0, -.14, -11.6);
  const win = (base, frame) => { const t = canvasTex(256, 256, (c) => { c.fillStyle = base; c.fillRect(0, 0, 256, 256); c.globalAlpha = .13; c.fillStyle = '#000'; for (let y = 0; y < 16; y++) for (let x = 0; x < 9; x++) c.fillRect(x * 32 - (y % 2) * 16 + 1, y * 16 + 14, 30, 2); c.globalAlpha = 1; c.fillStyle = frame; c.fillRect(58, 48, 140, 160); const q = c.createLinearGradient(0, 60, 0, 200); q.addColorStop(0, '#9fdcff'); q.addColorStop(1, '#4d9fd8'); c.fillStyle = q; c.fillRect(70, 60, 54, 136); c.fillRect(132, 60, 54, 136); c.fillStyle = '#ffffff88'; c.beginPath(); c.moveTo(74, 120); c.lineTo(110, 60); c.lineTo(122, 60); c.lineTo(74, 142); c.fill(); }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const cols = [['#b5533c', '#f3e6cf'], ['#4fa39c', '#ffffff'], ['#e2b877', '#ffffff'], ['#cf7f92', '#fff3ee'], ['#6a8fd0', '#ffffff'], ['#c96f43', '#f7ead6']]; g.userData.buildings = [];
  const bld = (x, z, w, h, d, i, ry = 0) => { const b = grp(g, x, 0, z); b.rotation.y = ry; const [a, f] = cols[i % 6], t = win(a, f); t.repeat.set(Math.round(w / 1.7), Math.round(h / 1.9)); const m = new T.MeshStandardMaterial({ map: t, roughness: .75 }), m2 = mat(a, .8), o = new T.Mesh(new T.BoxGeometry(w, h, d), [m, m, m2, m2, m, m]); o.position.y = h / 2; o.castShadow = o.receiveShadow = true; b.add(o); add(b, box(w + .4, .5, d + .4, .1), f, 0, h, 0); add(b, box(w + .1, 2.2, .3, .06), '#39404c', 0, 1.1, d / 2); add(b, box(w - .4, 1.4, .1, .04), mat('#bfe6ff', .15), 0, 1.15, d / 2 + .14); const aw = add(b, box(w, .12, 1.1, .05), ['#e8463c', '#2f8fd6', '#f2b01e'][i % 3], 0, 2.35, d / 2 + .55, .3); if (i % 2) add(b, box(w * .3, 1.2, d * .3, .08), '#9aa2b0', w * .18, h + .7, 0); g.userData.buildings.push(b); };
  let x = -20; [[6.5, 13], [7, 18], [6, 11], [7.5, 16], [6.4, 12.5], [6, 17]].forEach(([w, h], i) => { bld(x + w / 2, -17.5, w, h, 6, i); x += w + .25; }); [[-19, -2, 6, 12, 1], [-19, 5, 6, 9, 3], [19, -2, 6, 14, 5], [19, 5, 6, 10, 0]].forEach(([a, z, w, h, i]) => bld(a, z, w, h, 6, i, a < 0 ? Math.PI / 2 : -Math.PI / 2));
  for (const [a, z, s] of [[-7.2, -3.2, 1], [7.4, -3.2, 1.1], [-11.5, -3.3, .9], [12, -3.2, 1], [-3.6, -12.6, .9], [4.5, -12.6, 1]]) { const t = makeTree(s); t.position.set(a, 0, z); g.add(t); } for (const a of [-9.4, 9.8]) { const l = makeLamp(); l.position.set(a, 0, -3.7); g.add(l); } return g;
}
export function makeClouds() { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#dfeeff', emissiveIntensity: .35 }); [[-9, 15, -12, 1.5], [8, 19, -14, 1.9], [-4, 24, -10, 1.6], [11, 27, -8, 1.4], [-12, 29, -6, 1.8], [3, 33, -12, 2], [-14, 21, -16, 2]].forEach(([x, y, z, s], i) => { const c = grp(g, x, y, z); for (let j = 0; j < 7; j++) { const o = add(c, sph(.8 + rnd(i * 9 + j) * .6, 16, 12), m, (j - 3) * .85, rnd(i + j * 3) * .7 - (Math.abs(j - 3) * .14), rnd(j + i) * .8); o.castShadow = false; } c.scale.setScalar(s); }); return g; }
export function makeSpace() {
  const g = new T.Group(); const earth = canvasTex(1024, 512, (c) => { c.fillStyle = '#2b7fd6'; c.fillRect(0, 0, 1024, 512); c.fillStyle = '#4fb357'; for (let i = 0; i < 26; i++) { const x = rnd(i) * 1024, y = 70 + rnd(i * 3) * 370; for (let j = 0; j < 9; j++) { c.beginPath(); c.ellipse(x + (rnd(i * 7 + j) - .5) * 150, y + (rnd(i * 5 + j) - .5) * 90, 20 + rnd(j + i) * 40, 14 + rnd(j * 2 + i) * 26, 0, 0, 7); c.fill(); } } c.fillStyle = '#ffffffcc'; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(rnd(i * 11) * 1024, rnd(i * 13) * 512, 30 + rnd(i) * 60, 7 + rnd(i * 2) * 9, 0, 0, 7); c.fill(); } });
  const e = add(g, sph(70, 96, 64), new T.MeshStandardMaterial({ map: earth, roughness: .8 }), -16, -118, -60, .5, 1.1, .2); e.castShadow = e.receiveShadow = false; const at = new T.Mesh(sph(73.5, 64, 48), new T.MeshBasicMaterial({ color: '#6fc3ff', transparent: true, opacity: .2, side: T.BackSide })); at.position.copy(e.position); g.add(at);
  // the hole the block was torn from
  const hole = grp(g, -10, -51.5, -36); hole.lookAt(new T.Vector3(-10 * 1.6, 0, -8)); add(hole, new T.CircleGeometry(9, 40), mat('#5a3a22', 1), 0, 0, 1.4).castShadow = false; add(hole, new T.CircleGeometry(7.4, 40), mat('#2b1a10', 1), 0, 0, 1.6).castShadow = false;
  const rock = grp(g, 0, 0, -5); g.userData.rock = rock; add(rock, box(45, 2.2, 32, .5), '#7a4f2e', 0, -1.4, -.5); for (let i = 0; i < 46; i++) { const a = rnd(i) * 6.283, l = Math.floor(i / 12), r = (1 - l * .24) * (6 + rnd(i * 3) * 11); add(rock, box(6 + rnd(i) * 5, 5 + rnd(i * 2) * 4, 6 + rnd(i * 5) * 4, .9), ['#6b4327', '#7d5332', '#5a3820', '#8a5f3c'][i % 4], Math.cos(a) * r * 1.1, -4 - l * 4.2 - rnd(i * 7) * 2, Math.sin(a) * r * .75, rnd(i) * .4, rnd(i * 4) * 3, rnd(i * 6) * .4); }
  const moon = grp(g, 22, 31, -34); g.userData.moon = moon; add(moon, sph(6.5, 48, 32), mat('#cfd2d8', .95)); for (let i = 0; i < 16; i++) { const a = rnd(i * 3) * 6.283, b = rnd(i * 5) * 1.4 - .2, d = new T.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)), c = add(moon, cyl(.5 + rnd(i) * .8, .5 + rnd(i) * .8, .12, 24), mat('#a9adb6', 1)); c.position.copy(d.multiplyScalar(6.46)); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); } return g;
}
export { T, add, grp, box, sph, cyl };
