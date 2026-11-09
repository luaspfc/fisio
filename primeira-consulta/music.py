"""Original score for "Primeira consulta" — solo grand piano, 80 BPM (bar = 3.0 s), C major.
One figure that grows with the journey: a lone right hand (the hook), the left hand when the path starts,
chords for the talk, a higher register for the exam, a calm arpeggio for the plan, then a full stop.
After the silence the same figure returns fuller and brighter (the exercises); a held note under the full-board
view; a C add9 roll for the name. Writes music/score.wav (stereo 48 kHz).
Run with the library's Python: LIB=<library> $LIB/.venv/bin/python music.py"""
import sys, os, json, numpy as np, soundfile as sf
LIB = os.environ.get('LIB') or sys.exit('set LIB to the Lemo-Opuscar library folder')
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
HERE = os.path.dirname(os.path.abspath(__file__))
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur']
C = next(e for e in ev['ev'] if e['type'] == 'cues')
B = C['BEAT']; BAR = 4 * B
S.seed(5)
N = []
def n(t, p, d, v=.5, pan=0.):
    if t < DUR: N.append((t, 'piano', p, d, v, pan))

CH = {'C': ['C', 'E', 'G'], 'Am': ['A', 'C', 'E'], 'F': ['F', 'A', 'C'], 'G': ['G', 'B', 'D'], 'Em': ['E', 'G', 'B'], 'Dm': ['D', 'F', 'A']}
ROOT = {'C': 'C2', 'Am': 'A1', 'F': 'F1', 'G': 'G1', 'Em': 'E2', 'Dm': 'D2'}
def up(p, k): return S.name(S.midi(p) + k)
def tones(ch, oct):                                       # chord tones ascending from octave `oct`
    out, last = [], -1
    for nm in CH[ch]:
        m = S.midi(nm + str(oct))
        while m <= last: m += 12
        out.append(m); last = m
    return out

def figure(t0, ch, oct=4, v=.36, pan=.15, bars=1):
    """the right-hand figure: 1-5-8-10 / 8-5 in eighths (gentle, open)"""
    for b in range(bars):
        r, th, f = tones(ch, oct); seq = [r, f, r + 12, th + 12, r + 12, f, th + 12, f]
        for i, m in enumerate(seq):
            n(t0 + b * BAR + i * B / 2, S.name(m), B * .9, v * (1.08 if i % 4 == 0 else .92), pan)

def lh(t0, ch, v=.42, half=True, octave=False):
    r = ROOT[ch]
    n(t0, up(r, 12), BAR * .95 if not half else 2 * B * .95, v, -.2)
    if octave: n(t0, r, BAR * .95, v * .8, -.25)
    if half: n(t0 + 2 * B, up(r, 19), 2 * B * .9, v * .75, -.15)

def chord(t0, ch, oct=3, v=.32, d=None, roll=.02):
    for i, m in enumerate(tones(ch, oct)): n(t0 + i * roll, S.name(m), d or BAR * .95, v, -.05 + i * .05)

PROG = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'Am', 'F']        # bars 0–9 (0–30 s)
for k, ch in enumerate(PROG):
    t = k * BAR
    if k < 2: figure(t, ch, 4, .30 + .03 * k)                        # hook: lone right hand
    elif k == 2: figure(t, ch, 4, .36); lh(t, ch, .36)                # the path: left hand enters
    elif k < 5: figure(t, ch, 4, .36); lh(t, ch); chord(t + 2 * B, ch, 3, .22, 2 * B * .9)    # talk
    elif k < 8: figure(t, ch, 5, .34, .25); lh(t, ch, .44, octave=True)                       # exam: higher
    else:                                                             # plan: calm arpeggio, thinning out
        figure(t, ch, 4, .30 - .05 * (k - 8)); lh(t, ch, .38 - .06 * (k - 8), half=False)
# little melodic answers on the key words (one note each, high and soft)
for t, p in [(9.3, 'E6'), (16.8, 'G5'), (18.4, 'A5'), (19.4, 'B5'), (20.4, 'D6'), (24.3, 'C6')]:
    n(t, p, 1.2, .3, .3)
# full stop before the turn (music ends at sil1[0]); the turn: same figure, fuller and brighter
R = C['sil1'][1] + .45                                                # first downbeat after the silence
for k, ch in enumerate(['F', 'G', 'C']):
    t = R + k * BAR
    figure(t, ch, 5, .40, .2); lh(t, ch, .48, octave=True); chord(t, ch, 4, .26, BAR * .9, .03)
    for i, p in enumerate({'F': ['A5', 'C6', 'F6'], 'G': ['B5', 'D6', 'G6'], 'C': ['C6', 'E6', 'G6']}[ch]):
        n(t + (1 + i) * B, p, B * 1.2, .34, .3)
# the held note under the full-board view, then the name: C add9, rolled
n(C['sil2'][0] - .2, 'G5', 2.4, .30, .1); n(C['sil2'][0] - .2, 'C3', 2.4, .26, -.2)
T = C['sil2'][1]
for i, p in enumerate(['C2', 'G2', 'E3', 'D4', 'G4', 'E5', 'D6']): n(T + i * .07, p, DUR - T, .40 - .02 * i, -.3 + i * .1)
n(C['CAPON'] - .02, 'G6', 1.0, .22, .35)                              # a tiny bell on the cap

mus = S.render(N, dur=DUR + 1)
mus = S.room(mus, size=.45, mix=.2)
# hard silence for the first gap (before the turn)
a, b = int(C['sil1'][0] * SR), int(R * SR) - int(.02 * SR); f = int(.25 * SR)
mus[a:a + f] *= np.linspace(1, 0, f)[:, None]; mus[a + f:b] = 0
os.makedirs(os.path.join(HERE, 'music'), exist_ok=True)
sf.write(os.path.join(HERE, 'music', 'score.wav'), mus.astype(np.float32), SR)
print('score', len(N), 'notes', round(len(mus) / SR, 2), 's')
