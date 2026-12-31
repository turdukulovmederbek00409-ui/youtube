# НЕ НАЖИМАТЬ!

A 39-second vertical Short (1080×1920, 30 fps) for the НЕВЕРОЯТНЫЕ ИСТОРИИ channel. Two friends, a pigeon and a red button that launches the whole street into space. The 3D characters, the city, the music and the voices are all made in code, so it uses no outside footage or samples.

| File | What it does |
| --- | --- |
| `scene.js` | The story: shots, cameras, effects, the subscribe button |
| `world.js` | Characters, poses, faces, the pigeon, props, the city and space |
| `audio.py` | Music, voices and sound effects, written to `audio.wav` |
| `render.js` | Draws frames in a headless browser, or a sheet of chosen moments |
| `build.sh` | Makes the finished video |

## Make the video

Needs Node.js, Playwright with Chromium, Python 3 with NumPy, ffmpeg and the font Inter Display.

```sh
npm install
bash build.sh                          # writes ne-nazhimat.mp4
node render.js sheet check.jpg 0 5.4 15 30
```
