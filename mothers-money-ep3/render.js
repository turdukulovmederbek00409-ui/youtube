// node render.js            -> renders all frames on every core, then joins them with audio.wav
// node render.js part a b f -> internal: frames a..b into file f
// node render.js join         -> only joins frames drawn earlier with a new audio.wav
const { spawn, spawnSync } = require('child_process'); const os = require('os'), path = require('path'), fs = require('fs');
const FPS = 60, { DUR } = require('./scene.js'), TOTAL = Math.round(DUR * FPS), TMP = process.env.TMP_DIR || path.join(__dirname, 'tmp');
async function part(a, b, out) {
  const { createCanvas } = require('../vyrokai-fear/engine.js'), { draw } = require('./scene.js'); const f = createCanvas(1080, 1920), c = f.getContext('2d');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1080x1920', '-r', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-threads', '1', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a; i < b; i++) { draw(c, i / FPS); const d = c.getImageData(0, 0, 1080, 1920).data; if (!ff.stdin.write(Buffer.from(d.buffer, d.byteOffset, d.length))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((r, j) => ff.on('close', x => x ? j(new Error('ffmpeg ' + x)) : r()));
}
async function main() {
  const join = process.argv[2] === 'join'; // join: only put the drawn parts and audio.wav together
  fs.mkdirSync(TMP, { recursive: true }); const n = os.cpus().length, step = 60, jobs = []; for (let a = 0; a < TOTAL; a += step) jobs.push([a, Math.min(TOTAL, a + step), path.join(TMP, `p${String(a).padStart(5, '0')}.mp4`)]);
  const files = jobs.map(j => j[2]), t0 = Date.now(); let k = 0;
  if (!join) await Promise.all(Array.from({ length: n }, async () => { while (k < jobs.length) { const j = jobs[k++]; await new Promise((r, x) => spawn(process.execPath, [__filename, 'part', ...j], { stdio: 'inherit' }).on('close', c => c ? x(new Error('part failed ' + j)) : r())); } }));
  fs.writeFileSync(path.join(TMP, 'list.txt'), files.map(f => `file '${f}'`).join('\n'));
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(TMP, 'list.txt'), '-i', path.join(__dirname, 'audio.wav'), '-c:v', 'copy', '-af', process.env.AF || 'anull', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-t', String(DUR), '-movflags', '+faststart', path.join(__dirname, 'mothers-money-ep3.mp4')], { stdio: 'inherit' });
  console.log('done', r.status, ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
process.argv[2] === 'part' ? part(+process.argv[3], +process.argv[4], process.argv[5]) : main();
