# Nobody Could Stop FEAR

A 38-second vertical Short (1080×1920, 60 fps) for the VYROKAI channel. The picture is drawn in code and the music and sound effects are synthesised in code, so it uses no outside footage or samples.

| File | What it does |
| --- | --- |
| `scene.js` | The story: shots, camera, on-screen text, effects |
| `engine.js` | Stickman poses, faces, hair, capes and scarves |
| `audio.py` | Music and sound effects, written to `audio.wav` |
| `synth.py` | Instruments, effects and mixing, shared with later episodes |
| `render.js` | Draws every frame and joins it with the sound |
| `sheet.js` | Draws chosen moments on one image, for checking |

## Make the video

Needs Node.js, Python 3 with NumPy, ffmpeg and the fonts Inter and Inter Display.

```sh
npm install
python3 audio.py
node render.js              # writes nobody-can-stop-fear.mp4
node sheet.js check.png 0 4.6 13 29 37
```
