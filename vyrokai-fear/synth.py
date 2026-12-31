# Instruments, effects and mixing shared by the videos: all synthesised, no samples.
import numpy as np, wave
SR = 48000; rng = np.random.default_rng(7); bus = {}
def init(dur, seed=7):
    global N, rng
    N = int(SR * dur); rng = np.random.default_rng(seed)
    for k in ('music', 'sfx', 'wet'): bus[k] = np.zeros((N, 2))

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

# ---- added for the Mother's Money episodes ----
A = np.arange
def pluck(m, d=.35, g=1.0): t = tt(d); f = nt(m); return fade(sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (9 + 5 * k)) / k for k in range(1, 7)) * g, .002, .05)
def brass(ms, d): y = sum(saw(nt(m), d, 12, q) for m in ms for q in (-.003, .003)) / len(ms); n = len(y); return filt(y * np.minimum(tt(d) / .04, 1) * np.minimum((n - A(n)) / (.18 * SR), 1), 80, 3200)
def bass(m, d): return fade(filt(saw(nt(m), d, 16), 30, 900) * env(int(SR * d), .004, .2), .003, .02)
def ding(m=88, d=2.2): t = tt(d); f = nt(m); return fade(sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 2), (1.51, .6, 2.6), (2.4, .5, 4), (3.9, .3, 7))), .001, .2)
def gong():
    y = np.zeros(int(SR * 2.8))
    for q in (0, .16, .3): x = ding(83, 2.4); i = int(SR * q); y[i:i + len(x)] += x
    return y
crowd_rng = rng  # its own stream, so a crowd never shifts the other random sounds
def crowd(d, rise=.2):  # many voices as moving bands of noise
    n = int(SR * d); y = np.zeros(n)
    for lo, hi in ((300, 700), (700, 1300), (1300, 2600)): m = np.interp(A(n), A(0, n + 2400, 2400), .6 + .4 * crowd_rng.random(len(A(0, n + 2400, 2400)))); y += filt(noise(d)[:n], lo, hi) * m
    return y * np.minimum(tt(d) / rise, 1) * np.minimum((d - tt(d)) / .4, 1)
def laugh(n=5, f=150): return np.concatenate([np.concatenate([(lambda t: filt(np.tanh(3 * np.sin(ph(f * (1.25 - .05 * i) * np.exp(-t * 2.4)))) + .3 * noise(.11), 250, 1900) * np.sin(np.pi * t / .11))(tt(.11)), np.zeros(int(SR * .055))]) for i in range(n)])
def slide(a, b, d): t = tt(d); return np.sin(ph(a * (b / a) ** (t / d) * (1 + .012 * np.sin(2 * np.pi * 9 * t)))) * np.sin(np.pi * t / d) ** .5
def step(): return filt(noise(.09), 120, 900) * np.exp(-tt(.09) * 45)
def chain(d=.5): return filt(crackle(d, 26), 2600, 12000)
def kit(t0, t1, bpm, pat_k, pat_s, g=1.0, hats=True):
    b = 60 / bpm / 4; i = 0
    while t0 + i * b < t1 - .01:
        q = t0 + i * b; s = i % 16
        if s in pat_k: put('music', kick(), q, .95 * g)
        if s in pat_s: put('music', snare(), q, .6 * g, .05, .14)
        if hats and i % 2 == 0: put('music', hat(.03 if i % 4 else .06), q, .17 * g, .3 if i % 4 else -.3)
        i += 1


def mixdown(path='audio.wav', room=1.9, music=.85, sfx=.8):
    ir = noise(room)[:, None] * np.ones(2); ir[:, 1] = noise(room); ir *= np.exp(-tt(room) * 3.3)[:, None]; ir = filt(ir, 250, 5200); ir /= np.sqrt((ir ** 2).sum(0))
    L = N + len(ir); wet = np.fft.irfft(np.fft.rfft(bus['wet'], L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:N]
    e = np.abs(bus['sfx']).max(1); k = int(.03 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); duck = 1 / (1 + .9 * np.clip(e, 0, 1.2))[:, None]
    mix = bus['music'] * duck * music + bus['sfx'] * sfx + wet * .55; mix = filt(mix, 28, 17000)
    mix = np.tanh(mix * .42) / .42; mix[:96] *= np.linspace(0, 1, 96)[:, None]; mix[-960:] *= np.linspace(1, 0, 960)[:, None]; mix *= .89 / np.abs(mix).max()
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
    for a in range(0, N // SR, 2): x = mix[a * SR:(a + 2) * SR]; print(f'{a:2d}-{a+2:2d}s rms {20*np.log10(np.sqrt((x**2).mean())+1e-9):6.1f} dB')
