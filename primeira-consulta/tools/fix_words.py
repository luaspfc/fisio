"""After asr_check.py: put the script's words back where Whisper heard a name differently
(l07: 'Fizem o certo.' → 'Fisiocerto.'), so the film can time visuals to the real word."""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
f = os.path.join(HERE, 'voices', 'words.json'); w = json.load(open(f))
l = w['l07']
if [x[0] for x in l[:3]] == ['Fizem', 'o', 'certo.']: w['l07'] = [['Fisiocerto.', l[0][1], l[2][2]]] + l[3:]
json.dump(w, open(f, 'w'), ensure_ascii=False, indent=1); print('words:', ' '.join(x[0] for x in w['l07']))
