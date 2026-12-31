# Original score and sound effects, synthesised from scratch (no samples, no licences needed).
import numpy as np, wave
SR = 48000; DUR = 38.0; N = int(SR * DUR); rng = np.random.default_rng(7)
bus = {k: np.zeros((N, 2)) for k in ('music', 'sfx', 'wet')}

def tt(d): return np.arange(int(SR * d)) / SR
def put(b, x, t, g=1.0, pan=0.0, wet=0.0):
    i = int(t * SR); x = np.asarray(x) * g
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n <= 0: return
    st = np.stack([x[:n] * np.sqrt((1 - pan) / 2), x[:n] * np.sqrt((1 + pan) / 2)], 1) * 1.414
    bus[b][i:i + n] += st
    if wet: bus['wet'][i:i + n] += st * wet
def filt(x, lo=0, hi=SR / 2, s=.25):  # smooth band filter in the frequency domain
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6; m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / f) ** (1 / s))
    if hi < SR / 2: m *= 1 / (1 + (f / hi) ** (1 / s))
    return np.fft.irfft(X * (m[:, None] if x.ndim > 1 else m), len(x), axis=0)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / d)
def fade(x, a=.005, r=.02):
    x = x.copy(); a = int(a * SR); r = int(r * SR); x[:a] *= np.linspace(0, 1, a); x[-r:] *= np.linspace(1, 0, r); return x
def ph(f): return 2 * np.pi * np.cumsum(f) / SR
def saw(f, d, h=14, det=0.0):
    t = tt(d); y = 0
    for k in range(1, h + 1):
        if f * k > 14000: break
        y = y + np.sin(2 * np.pi * f * (1 + det) * k * t + k) / k
    return y
nt = lambda m: 440 * 2 ** ((m - 69) / 12)
noise = lambda d: rng.standard_normal(int(SR * d))

# ---- instruments ----
def kick(p=1.0): t = tt(.34); return np.sin(ph(48 * p + 150 * np.exp(-t * 34))) * np.exp(-t * 9) + .25 * noise(.34) * np.exp(-t * 300)
def snare(): t = tt(.24); return filt(noise(.24), 900, 9000) * np.exp(-t * 20) * .8 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 26) * .5
def hat(d=.05): return filt(noise(.12), 7000) * np.exp(-tt(.12) / d)
def piano(m, d=2.2, g=1.0):
    t = tt(d); f = nt(m); y = sum(np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) * np.exp(-t * (1.1 + .75 * k)) / k ** 1.5 for k in range(1, 9)); return fade(y * g, .003, .2)
def bell(m, d=2.5): t = tt(d); f = nt(m); return fade(sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 1.6), (2.76, .35, 3), (5.4, .16, 6))), .002, .2)
def pad(ms, d, h=5, a=.6, r=.7):
    y = 0
    for m in ms:
        for det in (-.003, .0025): y = y + saw(nt(m), d, h, det)
    n = int(SR * d); e = np.minimum(np.arange(n) / (a * SR), 1) * np.minimum((n - np.arange(n)) / (r * SR), 1); return y / len(ms) * e
# ---- effects ----
def boom(d=1.3, f=52): t = tt(d); return np.tanh(2.2 * np.sin(ph(f * .55 + f * 2.2 * np.exp(-t * 11))) * np.exp(-t * 3.4)) + filt(noise(d), 40, 420) * np.exp(-t * 5) * 1.6
def smackx(g=1.0): t = tt(.3); return np.tanh(3 * g * (filt(noise(.3), 180, 4200) * np.exp(-t * 26) + np.sin(ph(70 + 260 * np.exp(-t * 40))) * np.exp(-t * 16)))
def whoosh(d=.4, lo=300, hi=3800, up=True):
    n = noise(d); t = np.linspace(0, 1, len(n)); a = filt(n, lo, lo * 3); b = filt(n, hi / 3, hi); k = t if up else 1 - t; e = np.sin(np.pi * t ** (1.6 if up else .6)); return (a * (1 - k) + b * k) * e
def riser(d, f0=90, f1=900): t = tt(d); k = t / d; return (np.sin(ph(f0 * (f1 / f0) ** k)) * .35 + filt(noise(d), 1200, 9000) * .5) * k ** 2.4
def glass(d=1.6, n=60):
    y = np.zeros(int(SR * d));
    for i in range(n):
        s = rng.random() ** 2 * (d - .3); q = tt(.25); f = rng.uniform(2200, 8200); x = np.sin(2 * np.pi * f * q) * np.exp(-q * rng.uniform(16, 50)); j = int(s * SR); y[j:j + len(x)] += x * rng.uniform(.2, 1)
    return y
def crackle(d, n):
    y = np.zeros(int(SR * d))
    for i in range(n): j = int(rng.random() ** .6 * (d - .05) * SR); q = tt(.04); y[j:j + len(q)] += filt(noise(.04), 1200, 7000) * np.exp(-q * 160) * rng.uniform(.4, 1.3)
    return y
def roar(d):
    t = tt(d); w = 1 + .06 * np.sin(2 * np.pi * 27 * t) + .03 * np.interp(t, tt(d)[::2400], rng.standard_normal(len(tt(d)[::2400]))); f = (62 + 40 * np.exp(-t * 3)) * w
    y = np.tanh(5 * (np.sin(ph(f)) + .7 * np.sin(ph(f * 1.51)) + .5 * np.sin(ph(f * 2.98)))) + filt(noise(d), 200, 1500) * 1.4 * (1 + .6 * np.sin(2 * np.pi * 31 * t))
    e = np.minimum(t / .07, 1) * np.minimum((d - t) / .5, 1); return filt(y * e, 45, 2600)
def soul(d=.9): t = tt(d); k = t / d; return (np.sin(ph(300 + 900 * k + 40 * np.sin(2 * np.pi * 14 * t))) * .4 + filt(noise(d), 900, 5000) * .5) * np.sin(np.pi * k) ** 1.2
def growl(d=.7, f=48): t = tt(d); return np.tanh(4 * np.sin(ph(f * (1 + .5 * t / d) * (1 + .1 * np.sin(2 * np.pi * 22 * t))))) * np.sin(np.pi * t / d)
def braam(d=2.9):
    t = tt(d); y = sum(saw(nt(m), d, 18, q) for m in (26, 38, 45) for q in (-.004, .004)); e = np.minimum(t / .05, 1) * np.exp(-t * .75); return np.tanh(filt(y, 30, 900) * e * 1.1)

# ---- music: dark drive (0 - 12.2), D minor, 142 bpm ----
B = 60 / 142; t = 0.0; i = 0
roots = [38, 38, 34, 36]
while t < 11.55:
    bar = int(i // 8) % 4; r = roots[bar]; step = i % 8
    if step % 2 == 0: put('music', kick(), t, .95)
    if step in (2, 6): put('music', snare(), t, .55, .05, .12)
    put('music', hat(.03 if step % 2 == 0 else .06), t + (B / 4), .16, .3 if i % 2 else -.3)
    if not 6.1 < t < 7.3:
        for q in range(2):
            m = r + (12 if (step * 2 + q) % 4 == 3 else 0); put('music', fade(filt(saw(nt(m), B / 4 * .95, 16), 30, 1100) * env(int(SR * B / 4 * .95), .003, .16)), t + q * B / 4, .42)
        arp = [0, 7, 12, 15, 12, 7, 3, 7][step]; put('music', fade(saw(nt(r + 24 + arp), .16, 9) * env(int(SR * .16), .002, .07)), t, .16, -.4 if step % 2 else .4, .25)
    t += B / 2; i += 1
put('music', pad([50, 57, 62, 65], 6.2, 6), 0, .10, 0, .2); put('music', pad([46, 53, 58, 62], 6.2, 6), 6.0, .11, 0, .2)
put('sfx', riser(1.1, 120, 1300), 10.5, .5)
# ---- dread (12.2 - 20.6) ----
put('music', pad([26, 38, 39], 8.6, 7, .3, .8), 12.2, .26, 0, .25)
for q in np.arange(15.5, 18.7, .82): put('music', kick(.8), q, .7); put('music', kick(.75), q + .2, .45)
put('music', fade(filt(saw(nt(74), 2.9, 5) * .4, 300, 3000) * np.linspace(0, 1, int(SR * 2.9)) ** 2), 15.8, .13, .3, .5)
# ---- hope: lonely piano, then warmth (20.6 - 33.9) ----
mel = [(20.75, 69), (21.3, 72), (21.85, 74), (22.4, 76), (23.0, 77), (23.55, 76), (24.1, 72), (24.65, 74), (25.3, 69), (25.85, 72), (26.4, 77)]
for q, m in mel: put('music', piano(m), q, .5, .08, .5); put('music', piano(m - 24, 2.4), q, .2, -.15, .4)
put('music', pad([50, 57, 62, 65], 2.6, 4, 1.0, .8), 22.8, .12, 0, .4); put('music', pad([46, 53, 58, 65], 2.4, 5, .8, .3), 25.1, .17, 0, .4)
chords = [(27.35, [53, 57, 60, 65]), (28.75, [48, 55, 60, 64]), (30.15, [50, 57, 62, 65]), (31.5, [46, 53, 58, 65]), (32.8, [48, 55, 60, 67])]
for j, (q, ch) in enumerate(chords):
    d = (chords[j + 1][0] if j + 1 < len(chords) else 34.05) - q + .35; put('music', pad(ch, d, 6, .12, .35), q, .30, 0, .35); put('music', fade(np.sin(2 * np.pi * nt(ch[0] - 12) * tt(d)), .02, .2), q, .3)
for q, m in [(27.7, 81), (28.05, 84), (28.4, 88), (28.8, 84), (29.4, 79), (29.8, 84), (30.2, 86), (30.75, 81), (31.1, 84), (31.5, 89), (31.85, 86), (32.2, 84), (32.55, 81), (32.85, 84), (33.2, 88), (33.55, 91)]: put('music', bell(m), q, .17, .25, .5); put('music', piano(m - 12), q, .34, -.1, .4)
for k, q in enumerate(np.arange(30.95, 33.6, B)): put('music', kick(), q, .5); (k % 2) and put('music', snare(), q, .25, 0, .2)
# ---- threat (33.9 - 38) ----
t9 = tt(1.2); put('music', fade(np.sin(ph(330 * np.exp(-t9 * 2.3))) * .5 + filt(noise(1.2), 40, 260) * t9), 33.95, .5, 0, .3)
put('music', braam(), 35.1, .62, 0, .35); put('sfx', boom(1.6, 44), 35.1, .9, 0, .2)
for q in (36.1, 36.6, 37.1, 37.35, 37.6): put('music', kick(.8), q, .85); put('music', snare(), q, .18, 0, .3)
put('sfx', growl(1.2, 40), 36.3, .4, 0, .3); put('sfx', riser(.8, 200, 1600), 37.15, .4)

# ---- picture-locked effects ----
put('sfx', whoosh(.36), 0, .9, -.4); put('sfx', smackx(1.3), .34, .95, 0, .15); put('sfx', boom(.7, 60), .34, .5)
put('sfx', growl(.5, 60), .55, .35); put('sfx', whoosh(.3, 200, 2400), 1.2, .5); put('sfx', whoosh(.16, 400, 5000), 1.5, .8); put('sfx', boom(), 1.66, 1.0, 0, .2); put('sfx', crackle(.5, 24), 1.68, .7, 0, .2)
put('sfx', soul(1.0), 1.95, .5, -.1, .3); put('sfx', growl(.5, 46), 2.4, .5); put('sfx', growl(.5, 40), 2.85, .6)
put('sfx', bell(86, 1.0), 3.34, .22, -.4, .3); put('sfx', whoosh(.4), 3.74, .9, -.4); put('sfx', smackx(1.5), 4.12, 1.0, -.1, .2); put('sfx', boom(.9, 60), 4.12, .7); put('sfx', whoosh(.5, 300, 4000, False), 4.18, .5, -.6)
for q, g in ((4.85, .3), (5.02, .18), (5.12, .1)): put('sfx', bell(98, .7), q, g, .1, .2)
put('sfx', soul(1.0), 4.4, .5, -.1, .3); put('sfx', growl(.5, 42), 4.75, .55); put('sfx', growl(.7, 36), 5.2, .7); put('sfx', boom(.9, 40), 5.45, .5)
put('sfx', whoosh(.5, 200, 1800), 6.05, .4); put('sfx', smackx(.5), 6.7, .25); put('sfx', boom(.7, 40), 7.3, .4); put('sfx', whoosh(.3, 400, 5200), 9.2, .9)
for j, q in enumerate([9.5, 9.78, 10.06, 10.3, 10.44, 10.58, 10.72, 10.86, 11.0]): put('sfx', smackx(1.0 + .1 * (j % 3)), q, .62, .25 * (-1) ** j, .1); put('sfx', whoosh(.1, 600, 5000), q - .09, .35)
put('sfx', whoosh(.34, 300, 5200), 11.28, .9); put('sfx', smackx(1.7), 11.62, 1.0, 0, .3); put('sfx', boom(1.2, 56), 11.62, .95, 0, .3)
put('sfx', growl(.9, 38), 12.5, .7, 0, .3); put('sfx', whoosh(.16, 300, 4000), 13.36, .9); put('sfx', smackx(1.7), 13.5, 1.0, 0, .2); put('sfx', boom(1.1, 56), 13.5, .8); put('sfx', whoosh(.55, 300, 3000, False), 13.55, .5, -.5); put('sfx', boom(1.0, 60), 14.12, .7, -.4, .2); put('sfx', crackle(.5, 20), 14.14, .5, -.4, .2)
for q in (16.35, 16.9): put('sfx', boom(.9, 44), q, .75, .3, .2)
put('sfx', growl(.8, 40), 17.7, .4, .2, .3); put('sfx', roar(1.75), 18.95, .85, .1, .25); put('sfx', whoosh(2.0, 250, 1600, False), 18.95, .6)
for q in np.arange(20.75, 22.9, .42): put('sfx', filt(noise(.07), 200, 1400) * np.exp(-tt(.07) * 60), q, .3, 0, .4)
put('sfx', bell(84, 2.0), 23.7, .2, 0, .6); put('sfx', crackle(2.9, 60), 24.4, .45, .15, .3); put('sfx', riser(1.25, 160, 1700), 26.05, .55, 0, .2)
put('sfx', boom(1.6, 60), 27.3, .9, 0, .4); put('sfx', glass(2.4, 90), 27.3, .22, 0, .6); put('sfx', whoosh(1.4, 400, 6000, False), 27.3, .45, 0, .4)
for q, p in ((31.25, .5), (31.45, -.7), (31.7, -.3)): put('sfx', smackx(.4), q, .28, p, .1)

# ---- mix ----
ir = noise(1.9)[:, None] * np.ones(2); ir[:, 1] = noise(1.9); ir *= np.exp(-tt(1.9) * 3.3)[:, None]; ir = filt(ir, 250, 5200); ir /= np.sqrt((ir ** 2).sum(0))
L = N + len(ir); wet = np.fft.irfft(np.fft.rfft(bus['wet'], L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:N]
e = np.abs(bus['sfx']).max(1); k = int(.03 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); duck = 1 / (1 + .9 * np.clip(e, 0, 1.2))[:, None]
mix = bus['music'] * duck * .85 + bus['sfx'] * .8 + wet * .55; mix = filt(mix, 28, 17000)
mix = np.tanh(mix * .42) / .42; mix[:96] *= np.linspace(0, 1, 96)[:, None]; mix[-960:] *= np.linspace(1, 0, 960)[:, None]; mix *= .89 / np.abs(mix).max()
with wave.open('audio.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
for a in range(0, 38, 2): x = mix[a * SR:(a + 2) * SR]; print(f'{a:2d}-{a+2:2d}s rms {20*np.log10(np.sqrt((x**2).mean())+1e-9):6.1f} dB')
