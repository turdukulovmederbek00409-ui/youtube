// node sheet.js out.png t1 t2 ... — contact sheet for review
const { createCanvas } = require("../vyrokai-fear/engine.js"); const fs = require('fs'); const { draw } = require('./scene.js');
const [out, ...ts] = process.argv.slice(2), n = ts.length, cols = Math.min(6, n), rows = Math.ceil(n / cols), w = 300, h = 533;
const s = createCanvas(cols * w, rows * h), x = s.getContext('2d'), f = createCanvas(1080, 1920), c = f.getContext('2d'); let ms = Date.now();
ts.forEach((t, i) => { draw(c, +t); x.drawImage(f, (i % cols) * w, Math.floor(i / cols) * h, w, h); x.fillStyle = '#fff'; x.font = '22px Inter'; x.fillText(t, (i % cols) * w + 8, Math.floor(i / cols) * h + 526); });
console.log('ms/frame', (Date.now() - ms) / n); fs.writeFileSync(out, s.toBuffer('image/png'));
