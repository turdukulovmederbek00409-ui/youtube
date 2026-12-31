# Score and sound effects of "They Stole His Mother's Last Money", Episode 3.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vyrokai-fear'))
import synth; from synth import *
init(44.0, 23)
hit = lambda q, g=1.0, w=.12, pan=0: (put('sfx', smackx(1.0 + .5 * g), q, .75 * min(g, 1.25), pan, w), put('sfx', whoosh(.12, 500, 5000), q - .1, .4 * g, pan), g > .95 and put('sfx', boom(.9, 56), q, .6 * g, pan, w))
THEME = [0, 3, 5, 8, 7, 3, 5, 0]  # mother's tune, in steps above A
def munch(q, pan=0):
    for i in range(3): put('sfx', filt(crackle(.09, 9), 400, 5000), q + i * .13, .45, pan)
def engine(d):
    t = tt(d); return filt(np.tanh(3 * np.sin(ph(62 + 9 * np.sin(2 * np.pi * .7 * t) + 4 * np.sin(2 * np.pi * 27 * t)))) + .4 * noise(d), 40, 700) * np.minimum(t / .15, 1) * np.minimum((d - t) / .3, 1)
def bikebell(): return sum(np.concatenate([np.zeros(int(SR * q)), ding(100, .5)[:int(SR * .5)], np.zeros(int(SR * .2) - int(SR * q))]) for q in (0, .1))
def clang(f=310, d=1.8): t = tt(d); return fade(sum(a * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * q) for k, a, q in ((1, 1, 2.4), (1.83, .8, 3), (2.71, .6, 4), (4.13, .5, 6), (6.2, .3, 9))) + noise(d) * np.exp(-t * 40) * .8, .001, .2)
def heart(q, g=.8): put('sfx', boom(.35, 50), q, g, 0, .15); put('sfx', boom(.3, 44), q + .16, g * .7, 0, .15)

# ---- 0 - 4.6: the fist, then the hand ----
put('music', braam(), 0, .6, 0, .3); put('sfx', whoosh(.26, 150, 3000), 0, 1.0); hit(.26, 1.9, .3); put('sfx', boom(1.9, 42), .26, 1.3, 0, .35); put('sfx', crackle(.8, 60), .28, .7, 0, .2)
for q, a in ((.34, 420), (.4, 360)): put('sfx', slide(a, a * 2.2, .5), q, .12, -.4 if a > 400 else .4)
hit(1.0, .7, pan=-.4); hit(1.05, .7, pan=.4); put('sfx', laugh(6, 76), .85, .9, 0, .45); put('sfx', chain(.4), 1.5, .22, .4); put('sfx', whoosh(.7, 120, 1500, False), 1.72, .9, 0, .3)
for i, q in enumerate(A(.6, 2.2, .2)): put('music', bass(26 + (0, 0, 1, 0)[i % 4], .18), q, .5)
put('music', pad([38, 45, 50, 53], 1.5, 5, .3, .3), 2.4, .22, 0, .35)
for q, m in ((2.45, 62), (2.8, 65), (3.15, 64), (3.45, 69)): put('music', piano(m, 1.6), q, .55, 0, .4)
for q in (2.5, 2.72, 2.92): put('sfx', step(), q, .7, .3, .15)
put('sfx', whoosh(.25, 300, 2500), 3.02, .4, .2); hit(3.74, .95, .3); put('sfx', ding(86, 1.6), 3.76, .2, 0, .4); put('sfx', crowd(1.0, .06), 3.78, .6, 0, .25); put('music', kick(), 3.74, 1.0); put('music', brass([53, 60, 65, 69], .9), 3.74, .5, 0, .35); put('music', bass(29, .8), 3.74, .7)
# ---- 4.6 - 8.2: the chase ----
BP = 168; b = 60 / BP; kit(4.6, 8.15, BP, (0, 4, 8, 12), (2, 6, 10, 14), .85)
put('sfx', engine(3.6), 4.6, .3, .4); put('sfx', bikebell(), 4.72, .3, -.4, .15); put('sfx', bikebell(), 5.5, .26, -.3, .15); put('sfx', whoosh(.5, 300, 3500), 4.55, .6, .3)
q = 4.6; i = 0; oom = [38, 45, 38, 45, 43, 50, 45, 52]
while q < 8.1:
    m = oom[(i // 2) % 8]
    if not 6.44 < q < 6.75:
        put('music', bass(m - (0 if i % 2 == 0 else -7), b * .45), q, .55)
        put('music', pluck(m + 24 + (0, 3, 7, 12)[i % 4], .2), q, .32, .3 if i % 2 else -.3, .1)
    q += b / 2; i += 1
for i, n in enumerate([0, 0, 3, 5, 5, 3, 0, 3, 5, 8, 7, 5]): 
    if 4.6 + b * i < 6.4: put('music', brass([57 + n], b * .55), 4.6 + b * i, .3, 0, .15)
for i, n in enumerate([12, 8, 7, 5, 8]): put('music', brass([57 + n, 64 + n], b * .6), 6.8 + b * .75 * i, .34, 0, .15)
put('sfx', laugh(4, 118), 4.95, .4, .5, .15); put('sfx', slide(380, 1150, .4), 6.05, .22, -.2, .1)
hit(6.46, 1.6, .2); put('sfx', crackle(.9, 70), 6.47, 1.0, 0, .2); put('sfx', glass(1.0, 26), 6.5, .35, .2, .2); put('sfx', filt(noise(.3), 150, 1400) * np.exp(-tt(.3) * 12), 6.52, 1.0, -.3); put('sfx', slide(900, 260, .45), 6.62, .15, .3)
munch(7.2, -.1); munch(7.75, -.1); put('sfx', whoosh(.3, 400, 5000), 8.0, .7)
# ---- 8.2 - 10.2: lift music, then a hundred guards ----
for i, m in enumerate([57, 64, 60, 64, 57, 64]): put('music', pluck(m + 12, .3), 8.22 + i * .13, .4, .2 * (-1) ** i, .15); put('music', hat(.02), 8.22 + i * .13, .1)
put('sfx', ding(84, 1.4), 8.36, .5, -.3, .3); put('sfx', whoosh(.3, 200, 1500), 8.4, .5, -.2); munch(8.62, -.3); put('sfx', whoosh(.26, 400, 6000), 8.96, .9); put('music', braam(), 9.22, .8, 0, .35); put('sfx', boom(1.3, 46), 9.22, .9, 0, .3)
for i in range(4): put('sfx', ding(98 + 2 * i, .5), 9.3 + i * .06, .13, .1 + .2 * i, .3)
for i in range(4): put('sfx', whoosh(.16, 300, 3000), 9.68 + i * .05, .4, .1 * i)
put('sfx', riser(.45, 150, 1400), 9.78, .5)
# ---- 10.2 - 14.4: two against a hundred ----
kit(10.2, 11.95, 150, (0, 3, 6, 8, 11, 14), (4, 12)); kit(11.95, 13.55, 150, (0, 2, 4, 6, 8, 10, 12, 14), (4, 12))
for i, q in enumerate(A(10.2, 13.55, .2)): put('music', bass(26 + (0, 0, 3, 0, 5, 0, 3, 1)[i % 8] + (12 if i % 4 == 3 else 0), .18), q, .6)
for i, n in enumerate(THEME): put('music', brass([57 + n, 64 + n], .19), 10.2 + i * .2, .3, 0, .2)
for k, q in enumerate((10.55, 10.75, 11.05, 11.25, 11.5, 11.7)): hit(q, .85 + .06 * k, pan=.4 if k % 2 == 0 else -.4); put('sfx', slide(300, 700, .3), q + .04, .09, .5 if k % 2 == 0 else -.5)
u = 0; th = [11.95 + 1.62 * (k * np.pi / 15.4) ** (1 / 1.5) for k in range(1, 5)]
for k, q in enumerate(th): put('sfx', whoosh(.3 - .03 * k, 300, 4000), q - .12, .9, (-1) ** k * .5)
put('sfx', slide(240, 900, 1.5), 12.0, .1); put('sfx', riser(1.5, 100, 1100), 12.0, .4)
for k, q in enumerate((12.35, 12.6, 12.85, 13.1, 13.35)): hit(q, 1.0 + .1 * k, pan=.5 if k % 2 == 0 else -.5)
hit(13.62, .6); 
for i in range(5): put('sfx', boom(.4, 60), 13.6 + i * .07, .45, -.5 + .25 * i)
for i in range(6): put('sfx', bell(93 + (0, 3, 5)[i % 3], .25), 13.74 + i * .11, .13, .3, .2)
put('music', brass([53, 60, 65, 69], .5), 13.7, .45, 0, .3); put('music', kick(), 13.7, .9)
# ---- 14.4 - 18.2: behind the door ----
put('sfx', riser(.55, 120, 1500), 14.4, .7); put('sfx', whoosh(.3, 200, 3500), 14.62, .8); hit(14.95, 1.7, .4); put('sfx', clang(150, 2.4), 14.95, .55, 0, .4); put('sfx', clang(231, 2.0), 14.97, .3, .2, .4); put('sfx', boom(1.8, 40), 15.25, 1.2, 0, .4); put('sfx', crackle(.6, 40), 15.27, .5, 0, .2)
put('music', pad([53, 57, 60, 65, 72], 3.0, 5, .5, .5), 15.3, .3, 0, .5)
for i, n in enumerate(THEME): put('music', bell(81 + n, 1.8), 15.6 + i * .3, .28, .25, .5); put('music', piano(57 + n, 2.0), 15.6 + i * .3, .4, 0, .4)
for q in A(16.6, 17.3, .24): put('sfx', step(), q, .6, .1, .15)
put('sfx', ding(93, 1.8), 17.62, .3, .1, .5); put('sfx', filt(crackle(.12, 6), 1500, 9000), 17.6, .4)
# ---- 18.2 - 23.75: the boss ----
t = tt(.5); put('sfx', np.sin(ph(500 * np.exp(-t * 7))) * np.exp(-t * 4), 18.18, .5, 0, .3); heart(18.28, .7)
put('sfx', boom(1.8, 42), 18.5, 1.3, 0, .4); put('sfx', clang(420, .9), 18.5, .3, .2, .4); put('music', braam(), 18.5, .85, 0, .4); put('sfx', laugh(5, 88), 18.85, .7, .3, .35); put('sfx', ding(100, 1.0), 19.35, .2, .2, .5)
for i, q in enumerate(A(18.5, 20.1, .2)): put('music', bass(26 + (0, 0, 1, 0, 0, 3, 1, 0)[i % 8], .17), q, .5)
kit(20.1, 21.85, 150, (0, 3, 6, 8, 11, 14), (4, 12), 1.0)
for i, q in enumerate(A(20.1, 21.85, .2)): put('music', bass(26 + (0, 1, 0, 4, 0, 1, 0, 6)[i % 8], .18), q, .62)
hit(20.4, .65); put('sfx', whoosh(.25, 300, 3500), 20.62, .9, -.3); hit(20.95, .4); put('sfx', clang(980, .7), 20.95, .4, .1, .3); put('sfx', whoosh(.16, 500, 6000), 21.1, .9); hit(21.25, 1.2, pan=-.2); put('sfx', whoosh(.18, 400, 6000), 21.68, 1.0); hit(21.85, 1.7, .3); put('sfx', boom(1.3, 44), 21.85, 1.0, 0, .3)
put('sfx', glass(1.5, 70), 22.2, .9, -.5, .3); hit(22.2, .9, pan=-.5); hit(22.62, .7, pan=-.3)
for q in (22.55, 22.8, 23.02): put('sfx', boom(.5, 46), q, .8, .2, .3)
put('music', pad([26, 38, 39, 45], 1.3, 8, .3, .05), 22.4, .32, 0, .2); put('sfx', riser(.75, 130, 1900), 23.0, .85); put('sfx', whoosh(.16, 300, 6000), 23.6, 1.0)
# ---- 23.75 - 26.2: he takes the blow ----
hit(23.75, 1.9, .55); put('sfx', boom(2.2, 40), 23.75, 1.3, 0, .5); put('sfx', crackle(.25, 40), 23.76, 1.1, .1, .3); put('music', fade(np.sin(2 * np.pi * 2790 * tt(1.6)) * np.exp(-tt(1.6) * 1.6), .01, .2), 23.8, .06)
for q in (24.72, 24.84, 24.92): put('sfx', clang(1250, .3), q, .14, .5, .3)
put('music', pad([50, 53, 57, 62], 2.6, 4, .4, .4), 24.0, .28, 0, .5)
for q, m in ((24.1, 69), (24.38, 72), (24.66, 74), (24.94, 77), (25.22, 76), (25.5, 72)): put('music', piano(m, 2.2), q, .6, .05, .5); put('music', piano(m - 24, 2.2), q, .32, -.1, .4)
hit(25.2, .35); heart(25.3, .5); put('sfx', riser(1.15, 90, 1300), 25.5, .7); put('sfx', growl(.8, 52), 25.6, .35)
# ---- 26.2 - 29.2: together ----
q = 26.2; k = 0
while q < 27.4: put('music', kick(), q, .8); put('music', snare(), q, .2 + .02 * k, 0, .2); q += max(.07, .2 - .012 * k); k += 1
for i, (r, ms) in enumerate(((29, [53, 60, 65]), (31, [55, 62, 67]), (33, [57, 64, 69]))): put('music', brass(ms, .42), 26.25 + i * .4, .4, 0, .3); put('music', bass(r, .38), 26.25 + i * .4, .65)
put('sfx', boom(1.3, 58), 26.78, .9, 0, .3); put('sfx', whoosh(.6, 200, 5000, False), 26.78, .6, 0, .2); put('sfx', riser(.5, 200, 2800), 27.1, .9); put('sfx', whoosh(.2, 300, 7000), 27.42, 1.0)
hit(27.6, 2.1, .55); put('sfx', boom(2.3, 42), 27.6, 1.4, 0, .5); put('sfx', smackx(1.8), 27.63, .8, -.1, .3); put('sfx', whoosh(.5, 300, 6000), 27.84, .9, .4, .2); put('sfx', slide(500, 1500, .5), 27.86, .1, .1, .2)
put('sfx', glass(1.6, 80), 28.12, 1.0, .5, .35); hit(28.12, 1.2, .3, .5); hit(28.6, .9, .2, .4)
for ms, q, d in (([53, 60, 65, 69], 27.95, .34), ([55, 62, 67, 70], 28.3, .34), ([57, 64, 69, 72], 28.65, .55)): put('music', brass(ms, d), q, .5, 0, .35); put('music', kick(), q, .9); put('music', snare(), q, .45, 0, .2); put('music', bass(ms[0] - 24, d), q, .6)
# ---- 29.2 - 34.6: the hat and the photo ----
put('sfx', slide(1300, 420, .75), 29.2, .13, .1, .3); put('sfx', filt(boom(.3, 90), 60, 900), 29.95, .6, .1, .15); put('sfx', whoosh(.2, 300, 1800), 30.14, .35, .1); put('sfx', filt(boom(.25, 110), 60, 900), 30.36, .5, .1, .1); put('sfx', whoosh(.34, 1500, 8000), 30.42, .35, -.1, .1)
for q in (30.36, 30.58, 30.8): put('sfx', step(), q, .7, -.4, .15)
put('sfx', filt(crackle(.2, 16), 2000, 9000), 31.05, .5, -.2)
put('music', pad([45, 52, 57, 60], 5.0, 3, 1.0, .5), 29.8, .16, 0, .5)
for i in range(16):  # music box: mother's tune, slowly
    q = 30.55 + i * .235
    if q < 33.3: put('music', bell(81 + THEME[i % 8], 1.5), q, .36, .2 * (-1) ** i, .5)
put('sfx', whoosh(.4, 200, 5000), 33.22, .8, 0, .2); put('music', braam(), 33.62, .6, 0, .45); put('sfx', boom(1.2, 48), 33.62, .8, 0, .4); put('sfx', ding(100, 1.4), 33.74, .24, .2, .5); heart(34.1, .7)
# ---- 34.6 - 39.2: she knows him ----
put('music', pad([53, 60, 65, 69, 72], 2.4, 5, .25, .4), 34.55, .32, 0, .5); put('sfx', whoosh(.5, 500, 7000), 34.45, .5, 0, .3)
for q in (34.68, 34.9, 35.08): put('sfx', step(), q, .6, 0, .3)
put('music', piano(81, 2.4), 35.35, .7, 0, .5); put('music', brass([50, 57, 62, 65], .8), 35.62, .5, 0, .45); put('music', kick(), 35.62, .8)
for i, n in enumerate((8, 7, 3, 5)): put('music', piano(69 + n, 2.2), 35.75 + i * .27, .6, 0, .5)
heart(36.85); heart(37.45, .7); put('music', pad([38, 45, 50, 53], 1.4, 4, .3, .4), 36.75, .24, 0, .4)
for q, m in ((36.9, 57), (37.2, 60), (37.5, 64)): put('music', piano(m, 2.4), q, .6, 0, .5); put('music', piano(m - 24, 2.4), q, .3, 0, .4)
put('music', pad([41, 53, 57, 60, 65], 1.8, 5, .5, .4), 37.7, .3, 0, .5); put('sfx', whoosh(1.0, 200, 5000), 37.7, .3, 0, .4)
for i, n in enumerate(THEME[:5]): put('music', bell(81 + n, 1.8), 37.9 + i * .25, .3, .2, .5); put('music', piano(69 + n, 1.8), 37.9 + i * .25, .5, 0, .4)
# ---- 39.2 - 44: his father ----
put('sfx', boom(2.0, 44), 39.35, 1.2, 0, .45); put('music', braam(), 39.35, .7, 0, .45); put('sfx', whoosh(.3, 300, 5000), 39.08, .7)
B = .54; prog = [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]]
for i in range(8):
    q = 39.7 + i * B; ms = prog[(i // 2) % 4]
    if i % 2 == 0: put('music', pad(ms, B * 2 + .3, 6, .15, .3), q, .32, 0, .4); put('music', bass(ms[0] - 24, B * 1.8), q, .6)
    put('music', kick(), q, .85); put('music', snare(), q + B / 2, .3 + .03 * i, 0, .2); put('music', kick(.7), q + B * .75, .5)
    n = THEME[i]; put('music', brass([57 + n, 69 + n], B * .95), q, .4, 0, .35); put('music', piano(81 + n, 1.6), q, .4, .1, .4)
put('sfx', pluck(86, .3), 41.32, .4, 0, .2); put('sfx', whoosh(.2, 500, 6000), 42.24, .5); hit(42.36, .5, .2); put('sfx', riser(.75, 200, 2300), 43.1, .5); put('sfx', smackx(1.3), 43.82, .6, 0, .3); put('sfx', boom(.3, 50), 43.78, .7)
mixdown(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'audio.wav'))
