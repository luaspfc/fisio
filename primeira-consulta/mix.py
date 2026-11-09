"""Foley + VO + score → mix.wav. Every stroke on the board makes its own marker sound, shaped by the engine's
hand-speed curve; pans follow the stroke's screen position. Layers: room tone + wall clock (owns the silences) |
foley (marker, magnet drops and slides, cap off/on, pen air) | VO (pf_dora) | piano (ducked under the voice).
Run with the library's Python: LIB=<library> $LIB/.venv/bin/python mix.py"""
import sys, os, json, numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB') or sys.exit('set LIB to the Lemo-Opuscar library folder')
sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit
from core.audio import sampler as S
HERE = os.path.dirname(os.path.abspath(__file__))
ev = json.load(open(os.path.join(HERE, 'events.json'))); E = ev['ev']; DUR = ev['dur']
C = next(e for e in E if e['type'] == 'cues')
rng = np.random.default_rng(23)
NS = int((DUR + 1) * SR)
fol, room, vo = (np.zeros((NS, 2), np.float32) for _ in range(3))
tt = lambda d: np.arange(int(d * SR)) / SR
def db(x): return 10 ** (x / 20)
def dec(d, tau): return np.exp(-tt(d) / tau)

_band = {}
def band(n, lo, hi):
    k = (lo, hi)
    if k not in _band: _band[k] = bp(rng.standard_normal(SR * 8), lo, hi, 2).astype(np.float32)
    b = _band[k]; i = int(rng.integers(0, len(b) - n - 1)); return b[i:i + n]
def marker(dur, length, kind, pen, z=1.):
    d = max(.03, dur); n = int(d * SR); u = np.linspace(0, 1, n)
    v = 1 - .8 * np.cos(2 * np.pi * u)
    if kind == 'dash': v = np.ones(n) * 1.2
    a = (v / 1.8) ** .8 * np.minimum(1, u * d / .006) * np.minimum(1, (1 - u) * d / .012)
    br = {'black': 1.0, 'orange': 1.12, 'blue': .92}.get(pen, 1.)
    hiss = band(n, 2200 * br, 7500 * br) * (.55 + .45 * v / 1.8)
    body = band(n, 500 * br, 1500 * br) * .45
    grain = (rng.random(n) < .004 * (1 + v)) * rng.standard_normal(n) * .8
    x = (hiss + body + bp(grain, 1500, 6000)) * a
    if kind != 'dash' and length > 160 and rng.random() < .22:          # dry-erase squeak
        s0 = rng.uniform(.15, .55) * d; sd = min(d - s0, rng.uniform(.06, .14))
        if sd > .03:
            m = int(sd * SR); ts = np.arange(m) / SR; f0 = rng.uniform(1500, 2600) * br
            f = f0 * (1 + .03 * np.sin(2 * np.pi * rng.uniform(7, 13) * ts))
            sq = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * ts / sd) ** 1.5 * .3
            i0 = int(s0 * SR); x[i0:i0 + m] += sq[:len(x) - i0]
    k = int(.004 * SR); x[:k] += bp(rng.standard_normal(k), 2500, 6500) * np.linspace(1, 0, k) * 1.4
    return x * .32 * min(1.3, z ** .5)
def tap(z=1.):
    n = int(.03 * SR); return bp(rng.standard_normal(n), 1800, 6000) * dec(.03, .004) * .36 * min(1.3, z ** .5)
def ring(fs, taus, amps, d):
    x = np.zeros(int(d * SR)); t = tt(d)
    for f, ta, am in zip(fs, taus, amps): x += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / ta) * am
    return x
def magnet(big=0):
    d = .5; x = np.zeros(int(d * SR)); k = int(.005 * SR)
    x[:k] += bp(rng.standard_normal(k), 2000, 9000) * np.linspace(1, 0, k) * 1.5
    x += ring([830, 1370, 2210, 3120], [.07, .05, .035, .02], [.35, .25, .15, .08], d)
    x += ring([140 + 30 * big], [.09 + .06 * big], [.9 + .6 * big], d) * .9
    return x * (.45 + .4 * big)
def slide(d):
    n = int(d * SR); t = tt(d); sh = np.sin(np.pi * t / d) ** 1.5
    return (bp(rng.standard_normal(n), 300, 2400) * .5 + bp(rng.standard_normal(n), 2400, 6000) * .15) * sh * .35
def cap_pop():
    d = .25; x = np.zeros(int(d * SR)); m = int(.07 * SR)
    x[:m] += bp(rng.standard_normal(m), 1200, 5000) * np.linspace(.2, 1, m) * .35
    p = ring([1750, 3400], [.03, .012], [.8, .3], d - .07); x[m:m + len(p)] += p; x[m:m + 60] += rng.standard_normal(60) * .9
    return x * .6
def cap_on():
    d = .2; x = np.zeros(int(d * SR))
    for k, o in enumerate([0, .045]):
        i = int(o * SR); m = int(.006 * SR); x[i:i + m] += bp(rng.standard_normal(m), 2500, 9000) * np.linspace(1, 0, m) * (1 - .4 * k)
        r = ring([2600], [.015], [.4], .06); x[i:i + len(r)] += r
    return x * .7
def whoosh(d, v=1.):
    n = int(d * SR); t = tt(d); return bp(rng.standard_normal(n), 300, 2400) * np.sin(np.pi * t / d) ** 2 * .35 * v
def clock_tick(k):
    d = .25; y = np.zeros(int(d * SR)); m = int(.004 * SR); y[:m] += bp(rng.standard_normal(m), 3000, 9000) * 1.2
    y += ring([1250 if k % 2 else 1480, 2900], [.018, .01], [.35, .15], d); return y * .22
def put(buf, x, t, g=1., pan=0.):
    if 0 <= t < DUR: add(buf, np.asarray(x, np.float32), t, g, pan)

for e in E:
    ty, t = e['type'], e['t']; pan = e.get('pan', 0); z = e.get('z', 1); off = db(-9) if e.get('on', 1) == 0 else 1
    if ty in ('stroke', 'write', 'dash'): put(fol, marker(e['dur'], e['len'], ty, e.get('pen'), z), t, off * (.8 if ty == 'write' else 1.), pan)
    elif ty == 'tap': put(fol, tap(z), t, off, pan)
    elif ty == 'magnet': put(fol, magnet(e.get('big', 0)), t, 1.1 if e.get('big') else .7, -.1)
    elif ty == 'slide' and 'dur' in e: put(fol, slide(e['dur']), t, 1, -.1)
    elif ty == 'cap': put(fol, cap_pop(), t, 1.1, .3)
    elif ty == 'capOn': put(fol, cap_on(), t, 1.1, .35)

by_pen = {}                                                # pens flying in / out of frame
for e in E:
    if e['type'] in ('stroke', 'write', 'dash', 'tap'): by_pen.setdefault(e['pen'], []).append(e)
for pen, L in by_pen.items():
    L.sort(key=lambda e: e['t'])
    for a, b in zip(L, L[1:]):
        if b['t'] - (a['t'] + a['dur']) > .75: put(fol, whoosh(.38, .3), a['t'] + a['dur'], 1, .45); put(fol, whoosh(.42, .4), b['t'] - .42, 1, .4)
    put(fol, whoosh(.42, .4), L[0]['t'] - .42, 1, .4)
for t0, d, v in [(15.6, 1.0, .7), (23.4, .9, .5), (30.5, 1.1, .5), (38.8, 1.3, .6), (40.5, .8, .5)]:   # camera moves
    put(fol, whoosh(d, v), t0, 1, 0)

# room: tone + a wall clock that owns the plan's end, both silences and the full-board view (L-cut over the turn)
room_tone = lp(rng.standard_normal(NS), 900) * .010 + lp(rng.standard_normal(NS), 180) * .012
room[:, 0] += room_tone; room[:, 1] += np.roll(room_tone, 311)
ticks = list(np.arange(28.0, 32.6, .75)) + list(np.arange(39.0, 41.4, .75))
for k, t in enumerate(ticks):
    g = 1.25 if (C['sil1'][0] - .2 < t < C['sil1'][1] + .3 or C['sil2'][0] < t < C['sil2'][1]) else .55
    put(room, clock_tick(k), t, g, -.4)
room = S.room(room, size=.35, mix=.25)

lines = json.load(open(os.path.join(HERE, 'lines.json')))
vo_t = {e['id']: e['t'] for e in E if e['type'] == 'vo'}
vm = np.zeros(NS, np.float32)
for L in lines:
    y, sr = sf.read(os.path.join(HERE, 'voices', L['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = soxr.resample(y.astype(np.float32), sr, SR); i = int(vo_t[L['id']] * SR); vm[i:i + len(y)] += y[:NS - i]
vm = hp(vm, 70); vm = compress(vm / (np.abs(vm).max() + 1e-9) * .8, thr=.2, ratio=3.0, att=.004, rel=.1)
vo[:, 0] = vm; vo[:, 1] = vm
vo = vo * .85 + S.room(vo, size=.2, mix=.1) * .15

mus, _ = sf.read(os.path.join(HERE, 'music', 'score.wav')); mus = mus[:NS]
if len(mus) < NS: mus = np.pad(mus, ((0, NS - len(mus)), (0, 0)))
env = np.convolve(np.abs(vm), np.ones(int(.05 * SR)) / int(.05 * SR), 'same'); on = (env > .02).astype(np.float32)
att, rel = int(.06 * SR), int(.35 * SR); g = 0.; dk = np.zeros(NS, np.float32)
for j in range(0, NS, 240):
    tgt = on[j]; g += (tgt - g) * (240 / att if tgt > g else 240 / rel); dk[j:j + 240] = g
mus = mus * (1 - (1 - db(-8)) * dk)[:, None]

def rms(x): m = np.abs(x).max(1) > 1e-4; return float(np.sqrt(np.mean(x[m] ** 2))) if m.any() else 1.
vo_r, mu_r, fo_r = rms(vo), rms(mus), rms(fol)
music = mus * (vo_r / mu_r) * db(-9); foley = fol * (vo_r / fo_r) * db(-12)
mix = vo + music + foley + room
mix = np.stack([limit(mix[:, c], .95) for c in range(2)], 1)
os.makedirs(os.path.join(HERE, 'out', 'stems'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
for name, x in [('vo', vo), ('music', music), ('foley', foley), ('room', room)]:
    sf.write(os.path.join(HERE, 'out', 'stems', name + '.wav'), x[:int(DUR * SR)].astype(np.float32), SR)
print('rms dB vo/music/foley', *(round(20 * np.log10(r), 1) for r in (vo_r, mu_r, fo_r)), 'peak', round(float(np.abs(mix).max()), 3))
