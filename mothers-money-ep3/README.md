# They Stole His Mother's Last Money, Episode 3

A 44-second vertical Short (1080×1920, 60 fps) for the VYROKAI channel. The picture is drawn in code and the music and sound effects are synthesised in code, so it uses no outside footage or samples.

| File | What it does |
| --- | --- |
| `scene.js` | The story: shots, camera, on-screen text, effects |
| `sets.js` | City at night, the hall, the vault, the boss, guards, bicycle, limousine and other props |
| `audio.py` | Music and sound effects, written to `audio.wav` |
| `render.js` | Draws every frame and joins it with the sound |
| `sheet.js` | Draws chosen moments on one image, for checking |

The people, faces and poses come from `../mothers-money-ep2`. The stickman engine, the shared effects and the instruments come from `../vyrokai-fear`.

## Make the video

Needs Node.js, Python 3 with NumPy, ffmpeg and the fonts Inter and Inter Display.

```sh
(cd ../vyrokai-fear && npm install)
python3 audio.py
node render.js              # writes mothers-money-ep3.mp4
node render.js join         # after a change to the sound only
node sheet.js check.png 0 6.5 12.6 23.9 40
```
