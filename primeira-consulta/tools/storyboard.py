"""Storyboard sheet: python tools/storyboard.py out.jpg  (reads out/stills/sb_<t>.jpg)"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = [
 (2.0, '1', 'close no joelho, depois afasta', '0,0–3,3 s', '"Vai fazer sua primeira consulta de fisioterapia?"'),
 (7.4, '2', 'médio · ímã cai, a linha desce', '3,3–9,0 s', '"Veja como ela funciona, passo a passo."'),
 (13.6, '3', 'médio · avanço lento', '9,0–16,5 s', '"Primeiro, a gente conversa: onde dói, desde quando…"'),
 (21.6, '4', 'chicote para baixo, depois parada', '16,5–24,0 s', '"Depois, a avaliação: postura, movimento e força…"'),
 (29.9, '5', 'avanço lento até o plano', '24,0–31,5 s', '"…e recebe um plano de tratamento." (silêncio)'),
 (36.8, '6', 'médio · leve inclinação · laranja', '31,5–39,0 s', '"E o melhor: você já sai com os primeiros exercícios…"'),
 (40.35, '7', 'quadro inteiro (assinatura)', '39,0–40,9 s', '(silêncio: só o relógio)'),
 (44.2, '8', 'avanço até a marca · tampa', '40,9–45,0 s', '"Fisiocerto. Primeira consulta, primeiro passo."'),
]
fw, fh, cap, cols = 400, 711, 132, 4
font = ImageFont.truetype(os.path.join(HERE, 'fonts/ArchitectsDaughter-Regular.ttf'), 22)
fontb = ImageFont.truetype(os.path.join(HERE, 'fonts/ArchitectsDaughter-Regular.ttf'), 28)
rows = (len(SHOTS) + cols - 1) // cols
S = Image.new('RGB', (cols * fw + (cols + 1) * 16, rows * (fh + cap) + (rows + 1) * 16 + 70), (246, 244, 239)); d = ImageDraw.Draw(S)
d.text((16, 18), 'Primeira consulta · Fisiocerto · Whiteboard Explainer · 45 s · 1080×1920 · storyboard', fill=(35, 38, 44), font=fontb)
def wrap(t, w):
    out, cur = [], ''
    for word in t.split():
        if d.textlength((cur + ' ' + word).strip(), font=font) > w: out.append(cur); cur = word
        else: cur = (cur + ' ' + word).strip()
    return out + [cur]
for k, (t, n, fr, du, line) in enumerate(SHOTS):
    x = 16 + (k % cols) * (fw + 16); y = 70 + 16 + (k // cols) * (fh + cap + 16)
    im = Image.open(os.path.join(HERE, f'out/stills/sb_{t}.jpg')).convert('RGB').resize((fw, fh))
    S.paste(im, (x, y)); d.rectangle([x, y, x + fw - 1, y + fh - 1], outline=(200, 196, 188))
    d.text((x, y + fh + 6), f'{n} · {fr}', fill=(217, 119, 87), font=font)
    d.text((x, y + fh + 32), du, fill=(42, 92, 179), font=font)
    for i, l in enumerate(wrap(line, fw)[:3]): d.text((x, y + fh + 58 + i * 24), l, fill=(35, 38, 44), font=font)
S.save(sys.argv[1], quality=90); print(sys.argv[1], S.size)
