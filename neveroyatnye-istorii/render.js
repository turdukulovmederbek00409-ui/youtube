// node render.js sheet out.jpg 0.5 3 ...   contact sheet of moments
// node render.js part K N out.mp4          frames of slice K of N (no sound)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const FPS = +process.env.FPS || 30, [mode, ...a] = process.argv.slice(2);
const srv = http.createServer((q, r) => {
  const f = path.join(__dirname, q.url.split('?')[0]);
  if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><meta charset=utf8><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><body><script type="module" src="/scene.js"></script></body>'); }
  r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'text/plain'); fs.createReadStream(f).on('error', () => { r.statusCode = 404; r.end(); }).pipe(r);
}).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('pageerror', e => { console.error('page error:', e.message); process.exit(1); }); p.on('console', m => { if (m.type() === 'error') console.error(m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction('window.ready', null, { timeout: 60000 });
  if (mode === 'sheet') {
    const [out, ...ts] = a, w = +process.env.CELL || 270, dir = fs.mkdtempSync(path.join(process.env.TMP_DIR || '/tmp', 'sheet-')), t0 = Date.now();
    for (const [i, t] of ts.entries()) fs.writeFileSync(path.join(dir, String(i).padStart(3, '0') + '.jpg'), Buffer.from(await p.evaluate(([t, w]) => window.small(t, w), [+t, w]), 'base64'));
    const cols = Math.min(ts.length, +process.env.COLS || 6); execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(dir, '%03d.jpg'), '-vf', `tile=${cols}x${Math.ceil(ts.length / cols)}:padding=6`, '-frames:v', '1', out]); console.log(ts.length, 'moments,', ((Date.now() - t0) / ts.length).toFixed(0), 'ms each');
  } else {
    const [K, N, out] = a, total = Math.round(await p.evaluate('window.DUR') * FPS), from = Math.floor(total * K / N), to = Math.floor(total * (+K + 1) / N), t0 = Date.now();
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = from; i < to; i++) { const d = Buffer.from(await p.evaluate(t => window.frame(t), i / FPS), 'base64'); if (!ff.stdin.write(d)) await new Promise(r => ff.stdin.once('drain', r)); if ((i - from) % 60 === 0) console.log(`part ${K}: ${i - from}/${to - from} ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(`part ${K} done`);
  }
  await b.close(); srv.close();
});
