# Score and sound effects of "They Stole His Mother's Last Money", Episode 2.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vyrokai-fear'))
import synth; from synth import *
init(45.0, 11); A = np.arange

def pluck(m, d=.35, g=1.0): t = tt(d); f = nt(m); return fade(sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (9 + 5 * k)) / k for k in range(1, 7)) * g, .002, .05)
def brass(ms, d): y = sum(saw(nt(m), d, 12, q) for m in ms for q in (-.003, .003)) / len(ms); n = len(y); return filt(y * np.minimum(tt(d) / .04, 1) * np.minimum((n - A(n)) / (.18 * SR), 1), 80, 3200)
def bass(m, d): return fade(filt(saw(nt(m), d, 16), 30, 900) * env(int(SR * d), .004, .2), .003, .02)
def ding(m=88, d=2.2): t = tt(d); f = nt(m); return fade(sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 2), (1.51, .6, 2.6), (2.4, .5, 4), (3.9, .3, 7))), .001, .2)
def gong():
    y = np.zeros(int(SR * 2.8))
    for q in (0, .16, .3): x = ding(83, 2.4); i = int(SR * q); y[i:i + len(x)] += x
    return y
def crowd(d, rise=.2):  # many voices as moving bands of noise
    n = int(SR * d); y = np.zeros(n)
    for lo, hi in ((300, 700), (700, 1300), (1300, 2600)): m = np.interp(A(n), A(0, n + 2400, 2400), .6 + .4 * rng.random(len(A(0, n + 2400, 2400)))); y += filt(noise(d)[:n], lo, hi) * m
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
hit = lambda q, g=1.0, w=.12, pan=0: (put('sfx', smackx(1.0 + .5 * g), q, .75 * min(g, 1.25), pan, w), put('sfx', whoosh(.12, 500, 5000), q - .1, .4 * g, pan), g > .95 and put('sfx', boom(.9, 56), q, .6 * g, pan, w))
THEME = [0, 3, 5, 8, 7, 3, 5, 0]  # mother's tune, in steps above A

# ---- 0 - 5: the robbery, then the bag ----
kit(0, 2.2, 140, (0, 6, 8, 14), (4, 12)); put('music', pad([38, 45, 50, 53], 2.4, 8, .02, .3), 0, .3, 0, .2)
for i, q in enumerate(A(0, 2.2, 60 / 140 / 2)): put('music', bass(26 + (0, 0, 12, 0, 1, 0, 12, 0)[i % 8], .2), q, .6)
hit(.22, 1.35); hit(.72, .9); put('sfx', crackle(.4, 14), .74, .5); put('sfx', laugh(5, 130), 1.02, .5, .3, .2); put('sfx', chain(.3), .95, .25, .3)
for i, m in enumerate([50, 57, 53, 57, 48, 55, 52, 55, 46, 53, 50, 53]): 
    if 2.36 + i * .214 < 3.45 or 2.36 + i * .214 > 4.1: put('music', pluck(m), 2.36 + i * .214, .55, -.2 if i % 2 else .2, .15); put('music', hat(.03), 2.36 + i * .214, .12)
hit(2.9, .5); put('sfx', chain(), 2.92, .4, .3); put('sfx', slide(500, 900, .22), 3.2, .14); put('sfx', whoosh(.34, 200, 2600), 3.16, .7, .4); hit(3.5, 1.15); put('sfx', slide(900, 210, .42), 3.54, .22, -.2, .1); hit(3.95, .85); put('sfx', chain(.7), 3.6, .35, .3)
for i in range(6): put('sfx', bell(96 + (0, 3, 5)[i % 3], .25), 4.1 + i * .14, .12, -.5, .2)
# ---- 5 - 10.4: the champion ----
put('sfx', boom(1.4, 46), 5.12, 1.0, .2, .3); put('sfx', whoosh(.5, 200, 3000, False), 5.1, .7, .2); put('music', braam(), 5.12, .6, 0, .35); put('music', pad([26, 38, 39, 45], 5.4, 7, .3, .5), 5.1, .24, 0, .25)
for q in (5.5, 5.9, 6.3): put('sfx', step(), q, .9, .3, .4); put('sfx', boom(.5, 44), q, .35, .3)
put('music', brass([38, 45, 50, 53], .55), 6.05, .4, 0, .3); put('music', brass([39, 46, 51, 55], 1.0), 6.7, .42, 0, .3); put('music', kick(), 6.05, .8); put('music', kick(), 6.7, .9); put('sfx', whoosh(.3, 400, 4000), 6.55, .5, -.4)
for i, q in enumerate(A(7.75, 10.2, .3)): put('music', bass((26, 26, 33, 26, 27, 26, 33, 24)[i % 8] + 12, .24), q, .5); i % 2 and put('music', hat(.05), q, .16)
for q in A(7.8, 8.5, .22): put('sfx', bell(93, .3), q, .1, .2, .1)
put('sfx', whoosh(.25, 400, 4500), 8.42, .6, .2); put('sfx', whoosh(.2, 300, 3000), 8.55, .5); put('sfx', laugh(4, 125), 8.8, .5, .3, .2); hit(9.35, .75); put('sfx', filt(noise(.4), 800, 3000) * np.exp(-tt(.4) * 7), 9.45, .25, -.4); put('sfx', growl(.5, 58), 9.85, .3, -.4); put('sfx', riser(.7, 120, 900), 9.7, .45)
# ---- 10.4 - 17.2: one hundred days ----
B = 60 / 132; bars = [38, 34, 41, 36]
kit(10.4, 14.85, 132, (0, 6, 8, 10), (4, 12)); q = 10.4; i = 0
while q < 14.8:
    r = bars[(i // 8) % 4]; put('music', bass(r - 12 + (12 if i % 4 == 3 else 0), B / 2 * .95), q, .62)
    for j in range(2): put('music', fade(saw(nt(r + 24 + (0, 7, 12, 15, 19, 15, 12, 7)[(i * 2 + j) % 8]), .13, 8) * env(int(SR * .13), .002, .07)), q + j * B / 4, .15, -.4 if j else .4, .25)
    if i % 8 == 0: put('music', pad([r + 12, r + 19, r + 24, r + 27 if r in (38,) else r + 28], B * 4, 7, .05, .2), q, .2, 0, .2)
    q += B / 2; i += 1
for i, n in enumerate(THEME): put('music', brass([57 + n, 69 + n], B * .9), 11.31 + i * B, .22 + .02 * i, 0, .25)
rainx = filt(noise(2.2), 1500, 9000) * np.minimum(tt(2.2) / .1, 1) * np.minimum((2.2 - tt(2.2)) / .15, 1); put('sfx', rainx, 10.38, .16)
for q in A(10.45, 12.45, .24): put('sfx', step() * 1.2 + np.pad(filt(noise(.06), 2000, 8000) * .3, (0, int(SR * .09) - int(SR * .06))), q, .55, .15 * (-1) ** int(q * 10))
for q in (10.42, 12.52, 14.72): put('sfx', pluck(84, .3), q, .4, 0, .3); put('sfx', whoosh(.18, 600, 5000), q - .1, .45)
for q, g in ((12.9, .6), (13.15, .65), (13.6, .7), (14.0, .9), (14.25, 1.05)): hit(q, g); put('sfx', chain(.3), q + .02, .25, .3)
put('sfx', whoosh(.26, 200, 2500), 13.36, .7, .4); put('music', pad([26, 38, 45], 1.1, 8, .1, .05), 14.75, .4, 0, .2); put('sfx', riser(.82, 110, 1500), 14.76, .85); put('sfx', growl(.7, 55), 14.85, .35)
hit(15.6, 1.6, .3); put('sfx', boom(1.6, 48), 15.6, 1.1, 0, .35); put('sfx', chain(.9), 15.62, .6, .2, .2); put('sfx', whoosh(.4, 300, 3500), 15.65, .7, .4); hit(16.0, 1.2, .3, .4); put('sfx', crackle(1.0, 80), 16.02, .9, .4, .3); put('sfx', slide(300, 620, .25), 16.45, .13, .3)
put('music', brass([50, 57, 62, 65], 1.0), 16.0, .42, 0, .35); put('sfx', filt(crackle(.8, 20), 300, 4000), 16.6, .4, .4)
# ---- 17.2 - 22.2: he is still too strong ----
put('sfx', crowd(5.0, .15), 17.2, .34, 0, .15); put('music', pad([26, 38, 45, 50], 2.1, 7, .1, .2), 17.2, .3, 0, .2)
for q in A(17.3, 18.5, .3): put('music', kick(.8), q, .7)
put('sfx', gong(), 18.55, .5, 0, .4); kit(18.75, 21.05, 150, (0, 3, 6, 8, 11, 14), (4, 12))
for i, q in enumerate(A(18.75, 21.05, .2)): put('music', bass(26 + (0, 0, 1, 0, 12, 0, 1, 3)[i % 8], .18), q, .6)
put('sfx', whoosh(.2, 400, 4500), 19.32, .8)
for q, g in ((19.72, .85), (19.98, .85), (20.24, .9), (20.5, .95)): hit(q, g)
put('sfx', whoosh(.3, 250, 5000), 20.85, .9); hit(21.1, 1.7, .4); put('sfx', boom(1.3, 44), 21.1, 1.0, 0, .3); hit(21.6, .95, .3, -.3); put('music', fade(np.sin(2 * np.pi * 2950 * tt(2.2)) * np.exp(-tt(2.2) * 1.1), .01, .2), 21.2, .07)
# ---- 22.2 - 26: the count, home, and her voice ----
put('sfx', filt(crowd(1.3), 80, 420), 22.15, .6)
for q in (22.3, 22.52, 22.95, 23.15): put('music', kick(.9), q, .7, 0, .2)
for q in (22.25, 22.68, 23.1): put('sfx', boom(.6, 60), q, .7, 0, .5); put('sfx', smackx(.5), q, .3, 0, .4)
put('sfx', whoosh(.5, 500, 7000), 23.05, .4, 0, .4)
for i, n in enumerate(THEME[:5]): put('music', bell(81 + n, 1.6), 23.42 + i * .22, .3, .2, .5)
put('music', pad([53, 57, 60, 65], 1.3, 4, .15, .3), 23.4, .2, 0, .4); put('sfx', whoosh(.3, 500, 6000), 24.32, .4, 0, .3)
put('sfx', crowd(1.6), 24.5, .16, 0, .2); put('music', pad([50, 57, 62, 65], 1.7, 6, .2, .2), 24.45, .24, 0, .35)
for i, n in enumerate(THEME[:7]): put('music', piano(69 + n, 1.6), 24.55 + i * .2, .55 + .05 * i, 0, .4); put('music', piano(57 + n, 1.6), 24.55 + i * .2, .3, 0, .3)
for q in (24.9, 25.24, 25.58): put('sfx', slide(520, 700, .22) * .7 + filt(slide(1040, 1400, .22), 600, 3000) * .5, q, .16, -.2, .5)
put('sfx', riser(1.4, 130, 1500), 25.55, .55)
# ---- 26 - 29.9: he gets up ----
put('sfx', crowd(4.0, .6), 26.0, .5, 0, .2); kit(26.95, 28.3, 150, (0, 3, 6, 8, 11, 14), (4, 12), 1.05)
for q in (26.05, 26.3, 26.5, 26.65, 26.8): put('music', kick(), q, .8); put('music', snare(), q, .3, 0, .2)
put('sfx', boom(1.2, 60), 26.95, .9, 0, .3); put('sfx', whoosh(.6, 200, 5000, False), 26.95, .6, 0, .2)
for i, q in enumerate(A(26.95, 28.3, .2)): put('music', bass(29 + (0, 0, 7, 12)[i % 4], .18), q, .62)
for i, n in enumerate((0, 3, 5)): put('music', brass([57 + n, 64 + n, 69 + n], .42), 26.95 + i * .43, .42, 0, .3)
for q in (27.42, 27.72): put('sfx', whoosh(.24, 500, 7000), q - .1, 1.0, .2)
hit(28.02, 1.25, .2); put('sfx', riser(.42, 200, 2600), 28.3, .8)
hit(28.72, 1.9, .5); put('sfx', boom(2.0, 46), 28.72, 1.3, 0, .5); put('sfx', whoosh(.8, 300, 6000, False), 28.8, .7, .3, .3); hit(29.45, 1.1, .3, .5); put('sfx', crowd(1.7, .05), 28.95, .85, 0, .3); put('sfx', gong(), 29.5, .35, 0, .4)
for ms, q, d in (([53, 60, 65, 69], 29.0, .34), ([55, 62, 67, 70], 29.36, .3), ([57, 64, 69, 72], 29.68, .95)): put('music', brass(ms, d), q, .55, 0, .35); put('music', kick(), q, .95); put('music', snare(), q, .5, 0, .2); put('music', bass(ms[0] - 24, d), q, .6)
# ---- 30.6 - 36.7: the jar is empty ----
put('sfx', whoosh(.3, 400, 5000), 30.4, .7, 0, .2); put('sfx', bell(98, .8), 30.62, .16, 0, .3); put('sfx', filt(crowd(1.0, .03), 300, 1100) * np.exp(-tt(1.0) * 2), 30.85, .5, 0, .3)
t = tt(1.5); put('sfx', filt(np.tanh(3 * np.sin(ph(165 + 25 * np.sin(2 * np.pi * 2.1 * t)))) * (.6 + .4 * np.sin(2 * np.pi * 34 * t)) * np.sin(np.pi * t / 1.5), 250, 2500), 30.8, .12, .2)
for i, (m, d) in enumerate(((58, .28), (57, .28), (56, .28), (55, .75))): put('music', brass([m - 12, m], d) * (1 + .15 * np.sin(2 * np.pi * 6 * tt(d))), 31.0 + i * .33, .34, 0, .25)
put('music', pad([38, 45, 50, 53], 4.4, 4, .5, .8), 32.4, .22, 0, .4)
for q, m in ((32.6, 62), (33.0, 65), (33.4, 64), (33.8, 57), (34.25, 60), (34.7, 62), (35.15, 65), (35.6, 64), (36.05, 57), (36.4, 58)): put('music', piano(m, 2.4), q, .55, .08, .5); put('music', piano(m - 24, 2.4), q, .28, -.1, .4)
for q in (32.55, 32.95): put('sfx', slide(420, 330, .3) * .6, q, .1, .3, .4)
for q in (33.75, 34.45, 35.15): put('sfx', fade(np.sin(2 * np.pi * 988 * tt(.12)), .004, .03), q, .2, 0, .2)
# ---- 36.7 - 39.6: she hugs him ----
for q, ms, d in ((36.7, [46, 53, 58, 62], .95), (37.5, [48, 55, 60, 64], .9), (38.0, [53, 57, 60, 65, 69], 1.75)): put('music', pad(ms, d + .35, 6, .2, .3), q, .36, 0, .4); put('music', fade(np.sin(2 * np.pi * nt(ms[0] - 12) * tt(d)), .02, .2), q, .3)
for i, n in enumerate(THEME): put('music', piano(69 + n + (0 if i < 7 else 12), 2.0), 37.55 + i * .235, .55, 0, .45); put('music', bell(81 + n, 1.8), 37.55 + i * .235, .17, .3, .5)
for q in A(36.75, 37.5, .2): put('sfx', step(), q, .35, -.3, .2)
# ---- 39.6 - 45: so who has the money? ----
t = tt(1.0); put('sfx', np.sin(ph(420 * np.exp(-t * 3.4))) * np.exp(-t * 2) + .5 * filt(noise(1.0), 60, 500) * np.exp(-t * 5), 39.62, .6, 0, .4)
put('music', fade(filt(saw(nt(74), .8, 5) * .4, 300, 3000) * np.linspace(0, 1, int(SR * .8)) ** 2), 39.7, .2, .3, .5)
put('music', braam(), 40.35, .75, 0, .4); put('sfx', boom(1.8, 42), 40.35, 1.1, 0, .3); put('sfx', laugh(6, 78), 41.3, .8, 0, .5); put('sfx', ding(100, 1.2), 41.62, .16, .1, .5)
for i, q in enumerate((41.15, 41.24, 41.31, 41.4)): put('sfx', ding(95 + 3 * i, .5), q, .1, .4, .3)
put('sfx', pluck(86, .3), 41.92, .35, 0, .2); put('music', braam(), 42.45, .55, 0, .4)
for i, q in enumerate((40.35, 41.05, 41.75, 42.45, 42.8, 43.15, 43.5, 43.7, 43.9, 44.1, 44.25, 44.4, 44.55)): put('music', kick(.9), q, .9); i > 3 and put('music', snare(), q, .12 + .03 * i, 0, .3)
for i, q in enumerate(A(42.45, 44.7, .175)): put('music', bass(26 + (0, 0, 1, 0)[i % 4], .16), q, .45)
put('sfx', riser(1.0, 150, 2200), 43.72, .6); put('sfx', smackx(1.4), 44.74, .8, 0, .3)
mixdown(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'audio.wav'))
