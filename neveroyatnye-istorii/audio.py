# Original score, cartoon voices and sound effects, synthesised from scratch (no samples, no licences needed).
import numpy as np, wave
SR = 48000; DUR = 39.0; N = int(SR * DUR); rng = np.random.default_rng(11); pi2 = 2 * np.pi
bus = {k: np.zeros((N, 2)) for k in ('music', 'sfx', 'wet')}
def tt(d): return np.arange(int(SR * d)) / SR
def put(b, x, t, g=1.0, pan=0.0, wet=0.0):
    i = int(t * SR); x = np.asarray(x) * g
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n <= 0: return
    st = np.stack([x[:n] * np.sqrt((1 - pan) / 2), x[:n] * np.sqrt((1 + pan) / 2)], 1) * 1.414; bus[b][i:i + n] += st
    if wet: bus['wet'][i:i + n] += st * wet
def filt(x, lo=0, hi=SR / 2, s=.25):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6; m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / f) ** (1 / s))
    if hi < SR / 2: m *= 1 / (1 + (f / hi) ** (1 / s))
    return np.fft.irfft(X * (m[:, None] if x.ndim > 1 else m), len(x), axis=0)
def fade(x, a=.004, r=.02):
    x = x.copy(); a = int(a * SR); r = min(int(r * SR), len(x)); x[:a] *= np.linspace(0, 1, a); x[-r:] *= np.linspace(1, 0, r); return x
ph = lambda f: pi2 * np.cumsum(f) / SR
nt = lambda m: 440 * 2 ** ((m - 69) / 12)
noise = lambda d: rng.standard_normal(int(SR * d))
def saw(f, d, h=14, det=0.0): t = tt(d); return sum(np.sin(pi2 * f * (1 + det) * k * t + k) / k for k in range(1, h + 1) if f * k < 14000)
# ---- instruments ----
def pluck(m, d=.5, q=1.0): t = tt(d); f = nt(m); return fade(sum(np.sin(pi2 * f * k * t) * np.exp(-t * (5 + 3.2 * k) * q) / k ** 1.1 * (1.25 if k % 2 else .6) for k in range(1, 9)), .002, .05)
def pizz(m): return pluck(m, .32, 2.2)
def tuba(m, d=.24): t = tt(d); f = nt(m); return fade(np.tanh(1.6 * sum(np.sin(pi2 * f * k * t) / k ** 1.4 for k in (1, 2, 3, 4))) * np.exp(-t * 4), .012, .06)
def flute(m, d): t = tt(d); f = nt(m) * (1 + .006 * np.sin(pi2 * 5.5 * t) * np.minimum(t / .15, 1)); p = ph(f); return fade(np.sin(p) + .22 * np.sin(2 * p) + .06 * np.sin(3 * p) + .05 * filt(noise(d), 2000, 6000), .02, .05)
def clar(m, d): t = tt(d); p = ph(nt(m) * (1 + .004 * np.sin(pi2 * 5 * t))); return fade(sum(np.sin(k * p) / k for k in (1, 3, 5, 7)), .015, .05)
def bell(m, d=2.2): t = tt(d); f = nt(m); return fade(sum(a * np.sin(pi2 * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 2), (2.76, .3, 4), (5.4, .13, 8))), .002, .2)
def block(f=900): t = tt(.12); return (np.sin(pi2 * f * t) + .5 * np.sin(pi2 * f * 1.52 * t)) * np.exp(-t * 48)
def kick(): t = tt(.28); return np.sin(ph(50 + 130 * np.exp(-t * 36))) * np.exp(-t * 11)
def snare(): t = tt(.2); return filt(noise(.2), 1200, 9000) * np.exp(-t * 24) * .8 + np.sin(pi2 * 200 * t) * np.exp(-t * 30) * .4
def hat(q=60): return filt(noise(.09), 7500) * np.exp(-tt(.09) * q)
def pad(ms, d, h=4, a=.5, r=.6): y = sum(saw(nt(m), d, h, q) for m in ms for q in (-.003, .0025)); n = int(SR * d); return y / len(ms) * np.minimum(np.arange(n) / (a * SR), 1) * np.minimum((n - np.arange(n)) / (r * SR), 1)
def brass(ms, d): t = tt(d); return fade(filt(np.tanh(sum(saw(nt(m), d, 12, q) for m in ms for q in (-.004, .003)) * .5), 80, 2600) * np.exp(-t * 1.2), .02, .08)
def theremin(ms, d): t = tt(d); n = len(ms); k = np.interp(t / d * n, np.arange(n) + .3, ms); p = ph(nt(k) * (1 + .012 * np.sin(pi2 * 5.6 * t))); return fade(np.sin(p) + .25 * np.sin(2 * p), .15, .3)
# ---- voices: a buzzing source through vowel resonances ----
VOW = dict(a=(800, 1250, 2700), o=(480, 850, 2600), e=(520, 1850, 2600), i=(320, 2300, 3000), m=(260, 900, 2300), u=(350, 700, 2500))
def voice(f, v, a=.02, r=.06, br=.05):
    n = len(f); p = ph(f); y = sum(np.sin(k * p) / k ** .8 * (f * k < 9000) for k in range(1, 22)) + br * rng.standard_normal(n) * 3; X = np.fft.rfft(y); q = np.fft.rfftfreq(n, 1 / SR)
    m = sum(g * np.exp(-((q - c) / w) ** 2) for c, w, g in zip(VOW[v], (150, 200, 320), (1, .7, .35))) + .03; y = np.fft.irfft(X * m, n); return fade(y / (np.abs(y).max() + 1e-9), a, r)
def syl(f0, f1, d, v): t = np.linspace(0, 1, int(SR * d)); return voice(f0 + (f1 - f0) * t + 6 * np.sin(pi2 * 6 * t * d), v)
def babble(t, base, seq, g, pan):
    for (dt, k0, k1, d, v) in seq: put('sfx', syl(base * k0, base * k1, d, v), t + dt, g, pan, .08)
def scream(base, d, v='a', up=1.25, wob=22): t = tt(d); k = t / d; return voice(base * (up - (up - 1) * np.exp(-t * 7)) * (1 + .035 * np.sin(pi2 * wob * t)) * (1 - .1 * k ** 3), v, .04, .18, .1)
D, Y = 245, 330   # the two friends
# ---- effects ----
def boom(d=1.6, f=46): t = tt(d); return np.tanh(2.4 * np.sin(ph(f * .6 + f * 2.4 * np.exp(-t * 10))) * np.exp(-t * 2.8)) + filt(noise(d), 40, 500) * np.exp(-t * 4) * 1.6
def whoosh(d=.4, lo=300, hi=3800, up=True): n = noise(d); t = np.linspace(0, 1, len(n)); k = t if up else 1 - t; return (filt(n, lo, lo * 3) * (1 - k) + filt(n, hi / 3, hi) * k) * np.sin(np.pi * t ** (1.6 if up else .6))
def slide(f0, f1, d): t = tt(d); k = t / d; p = ph(f0 * (f1 / f0) ** k * (1 + .01 * np.sin(pi2 * 7 * t))); return fade(np.sin(p) + .15 * np.sin(2 * p), .02, .06)
def click(): t = tt(.16); return np.sin(pi2 * 1500 * t) * np.exp(-t * 150) + filt(noise(.16), 1500, 8000) * np.exp(-t * 220) * .8 + np.sin(ph(170 - 300 * t)) * np.exp(-t * 28) * 1.3
def flap(d, r=24): t = tt(d); return filt(noise(d), 250, 2600) * np.maximum(np.sin(pi2 * r / 2 * t), 0) ** 2
def coo(d=.55, f=430, tr=22): t = tt(d); k = t / d; p = ph(f * (1 + .16 * np.sin(np.pi * k)) * (1 + .03 * np.sin(pi2 * tr * t))); return fade((np.sin(p) + .3 * np.sin(2 * p)) * (.65 + .35 * np.sin(pi2 * tr * t)), .04, .1)
def squawk(d=.3): t = tt(d); p = ph(900 - 900 * t + 90 * np.sin(pi2 * 60 * t)); return fade(np.tanh(3 * (np.sin(p) + .6 * np.sin(2.02 * p))), .005, .08)
def rumble(d, a=.3): t = tt(d); return (filt(noise(d), 25, 140) * 2.4 + filt(noise(d), 140, 900) * .35) * np.minimum(t / a, 1) * np.minimum((d - t) / .25, 1) * (1 + .3 * np.sin(pi2 * 11 * t))
def alarm(d): t = tt(d); return fade(np.tanh(2 * np.sin(ph(np.where((t * 4.4) % 1 < .5, 720, 540)))), .02, .1)
def bonk(): t = tt(.35); return np.sin(ph(420 + 260 * np.exp(-t * 30))) * np.exp(-t * 15) + .4 * np.sin(pi2 * 1130 * t) * np.exp(-t * 26)
def hiss(d, lo=2500): t = tt(d); return filt(noise(d), lo, 11000) * np.minimum(t / .02, 1) * np.minimum((d - t) / .15, 1)
def clank(f=1700): t = tt(.4); return sum(np.sin(pi2 * f * k * t) * np.exp(-t * q) for k, q in ((1, 14), (1.47, 18), (2.09, 24), (2.56, 30))) * .4
def pop(f=600): t = tt(.09); return np.sin(ph(f + 1600 * t / .09)) * np.exp(-t * 30)
def debris(d, n):
    y = np.zeros(int(SR * d))
    for _ in range(n): j = int(rng.random() ** 1.7 * (d - .1) * SR); q = tt(.06); y[j:j + len(q)] += filt(noise(.06), 300, 3500) * np.exp(-q * 90) * rng.uniform(.2, 1)
    return y

# ==== 1. bouncy street tune (0 - 5.2), C major ====
B = 60 / 132
def tune(t0, t1, roots, mel, g=1.0):
    i = 0; t = t0
    while t < t1 - .05:
        r = roots[int(i // 4) % len(roots)]
        if i % 2 == 0: put('music', tuba(r - 12 + (7 if i % 4 == 2 else 0)), t, .42 * g); put('music', kick(), t, .3 * g)
        else:
            for m in (0, 4, 7): put('music', pluck(r + 12 + m, .25, 1.6), t + m * .001, .16 * g, -.25)
            put('music', snare(), t, .10 * g, .1)
        put('music', block(1050 if i % 2 else 820), t + B / 2, .10 * g, .4); t += B; i += 1
    for (b, m, d) in mel:
        q = t0 + b * B
        if q < t1 - .05: put('music', flute(m, d * B * .92), q, .17 * g, .15, .15); put('music', pluck(m + 12, .3), q, .10 * g, .3)
tune(0, 5.2, [48, 48, 53, 55], [(0, 76, .5), (.5, 79, .5), (1, 84, 1), (2, 81, .5), (2.5, 79, .5), (3, 76, 1), (4, 74, .5), (4.5, 76, .5), (5, 79, 1), (6, 76, .5), (6.5, 74, .5), (7, 72, .8), (8, 77, .5), (8.5, 81, .5), (9, 84, .8), (10, 83, .4), (10.5, 81, .4), (11, 79, .4)])
put('sfx', syl(Y * 1.0, Y * 1.35, .28, 'o'), .25, .2, .3, .1); put('sfx', syl(Y * 1.3, Y * 1.6, .35, 'i'), .62, .16, .3, .1)
babble(1.15, D, [(0, 1.1, 1.0, .14, 'm'), (.17, 1.35, 1.1, .22, 'a')], .26, -.3)
babble(1.8, D, [(0, 1.5, 1.4, .13, 'e'), (.17, 1.6, 1.4, .13, 'a'), (.34, 1.5, 1.7, .13, 'e'), (.51, 1.8, 1.4, .2, 'a'), (.78, 1.5, 1.2, .3, 'o')], .3, -.3); babble(2.95, Y, [(0, 1.1, .85, .3, 'u'), (.33, .9, .7, .22, 'm')], .24, .3)
put('sfx', flap(.75), 3.45, .55, .05); put('sfx', pop(420), 4.14, .3)
for q in np.arange(3.7, 5.2, .19): k = int(q * 100); f = D if k % 2 else Y; put('sfx', syl(f * rng.uniform(.9, 1.4), f * rng.uniform(.9, 1.4), .13, 'aeoiu'[k % 5]), q, .10, -.4 if k % 2 else .4)
put('sfx', coo(.42), 4.42, .30); put('sfx', coo(.3, 380), 4.86, .24); put('sfx', flap(.16, 30), 5.15, .5)
# ==== 2. click, alarm, lift-off (5.35 - 11.9) ====
for c in (5.35, 25.6, 37.0): put('sfx', click(), c, .95, 0, .15)
put('sfx', alarm(1.8), 5.5, .13, 0, .1); put('sfx', rumble(6.1, .8), 5.6, .55); put('sfx', syl(D * .9, D * 1.3, .3, 'o'), 5.95, .28, -.3); put('sfx', syl(Y * .9, Y * 1.3, .3, 'o'), 6.05, .26, .3)
put('sfx', scream(D * 1.7, .85), 6.5, .34, -.35, .1); put('sfx', scream(Y * 1.75, .85), 6.54, .32, .35, .1)
put('sfx', boom(1.8), 7.32, .9, 0, .2); put('sfx', debris(2.2, 90), 7.35, .5, 0, .15); put('sfx', whoosh(2.5, 200, 3000), 7.4, .5, 0, .2); put('sfx', scream(D * 1.9, 1.7, 'a', 1.4), 7.7, .12, -.2, .4); put('sfx', scream(Y * 1.9, 1.7, 'a', 1.4), 7.75, .12, .2, .4)
for j, q in enumerate(np.arange(6.1, 11.5, 60 / 160)):
    put('music', kick(), q, .5)
    if j % 2: put('music', snare(), q, .22)
    r = [45, 45, 48, 50][(j // 4) % 4]
    for z in range(2): put('music', tuba(r - 12 + (12 if z else 0), .15), q + z * 60 / 320, .32)
for q, c in ((7.32, [45, 52, 57, 60]), (8.82, [48, 55, 60, 64]), (10.32, [50, 57, 62, 66])): put('music', brass(c, 1.4), q, .17, 0, .2)
put('sfx', whoosh(2.0, 500, 6000), 9.8, .5, 0, .1); put('sfx', voice(D * (.9 + .02 * np.sin(pi2 * 13 * tt(1.5))), 'm'), 9.95, .22, -.3); put('sfx', voice(Y * (.9 + .02 * np.sin(pi2 * 14 * tt(1.5))), 'm'), 10.0, .2, .3); put('sfx', slide(300, 1500, .4), 11.5, .16, 0, .3)
# ==== 3. weightless waltz (11.9 - 17.2) ====
put('sfx', filt(noise(13.8), 60, 400) * np.minimum(tt(13.8) / 1, 1) * .5, 11.9, .07)
for j, ch in enumerate(([53, 60, 64, 69], [52, 59, 64, 67], [50, 57, 62, 65], [48, 55, 60, 64])): put('music', pad(ch, 1.9, 4, .4, .6), 11.9 + j * 1.35, .13, 0, .6)
for j, m in enumerate([81, 84, 88, 86, 84, 79, 77, 81, 84, 83, 79, 76]): put('music', bell(m), 12.0 + j * .45, .15, .5 * np.sin(j), .7)
put('music', theremin([69, 76, 74, 72, 71, 72], 5.0), 12.1, .10, .2, .6)
babble(14.4, D, [(0, 1.7, 2.1, .5, 'a'), (.6, 2.1, 1.6, .5, 'a'), (1.3, 1.7, 2.2, .55, 'o'), (2.0, 2.1, 1.7, .5, 'a')], .2, -.4); babble(14.6, Y, [(0, 1.1, 1.4, .3, 'u'), (.95, 1.2, 1.9, .5, 'i'), (1.6, 1.8, 1.4, .45, 'e')], .18, .4); put('sfx', filt(coo(.6, 400), 200, 1500), 15.3, .3, .2, .5); put('sfx', filt(coo(.5, 360), 200, 1500), 16.3, .26, -.3, .5)
# ==== 4. the can: shake, pssht, gallop (17.2 - 22.2) ====
put('sfx', whoosh(.35), 17.2, .3); put('sfx', clank(2100), 17.62, .3); put('sfx', syl(D * 1.1, D * 1.7, .3, 'a'), 17.7, .24, -.1)
for q in np.arange(17.95, 18.75, .1): put('sfx', filt(noise(.07), 900, 5000) * np.hanning(int(SR * .07)), q, .5, .15 * np.sin(q * 60)); put('music', snare(), q, .06 + (q - 17.95) * .16)
put('sfx', clank(2600), 18.84, .3); put('sfx', hiss(.55), 18.85, .42); put('sfx', hiss(3.1, 900), 19.2, .30); put('sfx', whoosh(.6), 19.15, .5)
G = 60 / 168
for j in range(17):
    q = 19.2 + j * G * .5
    if q > 22.1: break
    r = [48, 48, 53, 55][(j // 4) % 4]; put('music', kick() if j % 2 == 0 else snare(), q, .42 if j % 2 == 0 else .2); put('music', tuba(r - 12, .13), q, .3)
    for z, m in enumerate([(84, 88), (91, 88), (89, 86), (84, 86), (88, 91), (93, 91), (89, 88), (86, 84)][j % 8]): put('music', flute(m, G * .23), q + z * G * .25, .15, .1); put('music', pluck(m - 12, .2, 1.8), q + z * G * .25, .16, -.2)
put('sfx', scream(D * 1.8, 1.35, 'a', 1.3), 19.35, .24, -.2, .15); put('sfx', scream(Y * 1.9, 1.4, 'a', 1.35), 19.4, .24, .2, .15); put('sfx', scream(D * 1.9, 1.2, 'o', 1.2), 20.9, .2, .2, .15); put('sfx', scream(Y * 1.8, 1.2, 'a', 1.5), 20.95, .22, -.2, .15)
for q in (19.75, 20.4, 21.2): put('sfx', whoosh(.45, 300, 4500), q - .2, .4, .4 * np.sin(q * 9))
# ==== 5. the idea and the throw (22.2 - 25.6) ====
for j, m in enumerate([48, 55, 51, 55, 48, 56, 53, 56]): put('music', pizz(m), 22.25 + j * .22, .42, -.1, .1)
for j, m in enumerate([48, 49, 50, 51, 52, 53]): put('music', pizz(m + 12), 24.2 + j * .14, .34, .1, .1)
put('sfx', syl(D * 1.0, D * .7, .5, 'm'), 22.35, .26, -.3); put('music', bell(88, .8), 22.55, .2, .2, .2); put('sfx', syl(Y * 1.2, Y * 1.8, .25, 'a'), 22.6, .24, .3); put('sfx', whoosh(.3), 23.12, .6, .3); put('sfx', slide(1500, 700, 1.15), 23.9, .07, 0, .3); put('sfx', whoosh(.7, 400, 2600), 24.35, .28, -.4)
put('sfx', bonk(), 25.05, .85, 0, .2); put('sfx', squawk(), 25.1, .22, 0, .2); put('sfx', flap(.45, 34), 25.12, .55); put('sfx', slide(1300, 500, .42), 25.16, .14)
# ==== 6. falling (25.6 - 30.2) ====
put('music', bell(84, 1.0), 26.2, .16, -.2, .2); put('music', bell(88, 1.0), 26.32, .16, .2, .2); put('sfx', syl(Y * 1.3, Y * 1.6, .25, 'e'), 26.2, .2, .3); put('sfx', slide(620, 480, .35), 26.62, .2); put('sfx', syl(D * 1.0, D * .75, .3, 'u'), 26.75, .24, -.3)
put('sfx', rumble(3.3, 1.4), 26.9, .5); put('sfx', slide(1900, 260, 2.75), 27.4, .13, 0, .2); put('sfx', scream(D * 2.0, 2.0, 'a', 1.3, 18), 27.25, .30, -.35, .12); put('sfx', scream(Y * 2.0, 2.0, 'a', 1.3, 20), 27.3, .28, .35, .12); put('sfx', whoosh(3.0, 300, 5500), 27.2, .55, 0, .1)
for q in np.arange(27.5, 30.1, .125): put('music', snare(), q, .07 + (q - 27.5) * .07)
for j, q in enumerate(np.arange(27.5, 30.0, .31)): put('music', brass([57 - j, 60 - j, 63 - j], .28), q, .15)
# ==== 7. landing (30.2 - 35) ====
put('sfx', boom(2.4, 40), 30.2, 1.25, 0, .3); put('sfx', boom(1.2, 70), 30.23, .5); put('sfx', debris(2.4, 130), 30.25, .8, 0, .2)
for q, f in ((30.75, 1900), (30.98, 1500), (31.35, 2200), (31.6, 1700), (31.78, 1700), (31.9, 1700)): put('sfx', clank(f), q, .2, .4 * np.sin(q * 20), .2)
put('sfx', debris(1.3, 14), 31.2, .35, 0, .2); put('sfx', syl(D * .9, D * .7, .3, 'e'), 32.0, .16, -.3); put('sfx', syl(Y * .9, Y * .75, .25, 'u'), 32.2, .16, .3); put('music', clar(55, .22), 32.35, .13); put('music', clar(54, .22), 32.62, .13); put('music', clar(53, .4), 32.88, .13)
tune(33.33, 34.95, [48, 55], [(0, 79, .5), (.5, 79, .5), (1, 84, .9), (2, 83, .5), (2.5, 81, .5), (3, 84, .6)], .85); put('sfx', syl(Y * 1.3, Y * 1.7, .3, 'e'), 33.4, .2, .3); put('sfx', syl(D * 1.2, D * 1.5, .3, 'e'), 33.5, .22, -.3)
put('sfx', pop(500), 32.93, .35); put('sfx', click(), 34.0, .5); put('music', bell(91, 1.2), 34.03, .22, 0, .3); put('music', bell(96, 1.2), 34.13, .18, 0, .3)
# ==== 8. not again (35 - 39) ====
put('sfx', flap(.55), 35.0, .55); put('sfx', pop(420), 35.54, .3); put('sfx', coo(.45), 35.75, .32); put('sfx', flap(.16, 30), 36.8, .5)
for j, m in enumerate([48, 49, 50, 51, 52, 53, 54, 55]): put('music', pizz(m), 35.6 + j * .17, .36 + j * .02, 0, .1)
put('sfx', syl(D * .9, D * 1.3, .25, 'o'), 35.75, .22, -.35); put('sfx', scream(D * 1.6, .85, 'o', 1.3), 36.15, .32, -.35, .1); put('sfx', scream(Y * 1.7, .85, 'e', 1.3), 36.2, .3, .35, .1)
put('sfx', boom(1.7), 37.27, 1.0, 0, .2); put('sfx', rumble(1.6, .1), 37.3, .5); put('sfx', whoosh(1.6, 200, 4000), 37.35, .55, 0, .2); put('sfx', slide(400, 2400, 1.3), 37.5, .12, 0, .3); put('sfx', scream(D * 2.0, 1.2, 'a', 1.6), 37.45, .16, -.2, .4); put('sfx', scream(Y * 2.1, 1.2, 'a', 1.6), 37.5, .16, .2, .4)
put('music', brass([48, 55, 60, 64], .5), 37.28, .2, 0, .2); put('music', brass([48, 55, 60, 64, 67], .7), 38.25, .22, 0, .2)

# ==== mix ====
wet = bus['wet']; L = int(SR * 1.5); ir = np.stack([rng.standard_normal(L), rng.standard_normal(L)], 1) * np.exp(-np.arange(L) / SR * 4.2)[:, None]; ir[:int(.012 * SR)] = 0; ir = filt(ir, 250, 6500); ir /= np.sqrt((ir ** 2).sum(0)); n2 = 1 << int(np.ceil(np.log2(N + L)))
rev = np.stack([np.fft.irfft(np.fft.rfft(wet[:, c], n2) * np.fft.rfft(ir[:, c], n2), n2)[:N] for c in (0, 1)], 1)
e = np.sqrt(np.convolve((bus['sfx'] ** 2).mean(1), np.ones(4800) / 4800, 'same')); duck = 1 / (1 + 2.2 * np.maximum(e - .06, 0) / .2); duck = np.convolve(duck, np.ones(2400) / 2400, 'same')
mix = bus['music'] * duck[:, None] * 1.15 + bus['sfx'] + rev * .55; mix = filt(mix, 32); mix = np.tanh(mix * .95); mix[-int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR))[:, None]; mix *= .84 / np.abs(mix).max()
with wave.open('audio.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('seconds', len(mix) / SR, 'peak', np.abs(mix).max().round(3)); print('level per second (dB):', ' '.join(f"{20*np.log10(np.sqrt((mix[i*SR:(i+1)*SR]**2).mean())+1e-9):.0f}" for i in range(39)))
