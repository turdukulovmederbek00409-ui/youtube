# Score and sound effects of "Nobody Could Stop FEAR".
import synth; from synth import *
init(38.0)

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

mixdown()
