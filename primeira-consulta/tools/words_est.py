"""Fallback word timings when faster-whisper can't be downloaded: spread each line's words over its WAV,
weighted by letters, with pauses at punctuation placed on the WAV's real silences. Writes voices/words.json
in asr_check.py's format ({id: [[word, t0, t1], ...]}). Replace with asr_check.py output when available."""
import json, os, sys, re, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lines = json.load(open(os.path.join(HERE, 'lines.json'))); out = {}
for L in lines:
    y, sr = sf.read(os.path.join(HERE, 'voices', L['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    hop = int(sr * .01); e = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y) - hop, hop)])
    on = e > e.max() * .06; T = len(e) * .01
    # silent runs ≥ 120 ms inside the line = punctuation pauses
    sil = []; i = 0
    while i < len(on):
        if not on[i]:
            j = i
            while j < len(on) and not on[j]: j += 1
            if i > 0 and j < len(on) and (j - i) >= 12: sil.append((i * .01, j * .01))
            i = j
        else: i += 1
    words = L['text'].split(); chunks = [[]]
    for w in words:
        chunks[-1].append(w)
        if re.search(r'[,.:;?!]$', w): chunks.append([])
    chunks = [c for c in chunks if c]
    # speech spans between silences; match chunk count when possible
    t0s = [0.0] + [b for a, b in sil]; t1s = [a for a, b in sil] + [T]
    spans = list(zip(t0s, t1s))
    if len(spans) != len(chunks): spans = [(0.0, T)]; chunks = [words]
    res = []
    for (a, b), c in zip(spans, chunks):
        wts = [len(re.sub(r'\W', '', w)) + 1.5 for w in c]; tot = sum(wts); t = a
        for w, k in zip(c, wts):
            d = (b - a) * k / tot; res.append([w, round(t, 3), round(t + d, 3)]); t += d
    out[L['id']] = res
    print(L['id'], len(spans), 'spans', ' '.join(f"{w}@{t0:.2f}" for w, t0, _ in res))
json.dump(out, open(os.path.join(HERE, 'voices', 'words.json'), 'w'), ensure_ascii=False, indent=1)
