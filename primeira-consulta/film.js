// "Primeira consulta" — Fisiocerto · Whiteboard Explainer, 1080×1920 (Reels).
// One tall board; a single path runs top to bottom; the pin magnet (the patient) slides from stop to stop.
// All times in seconds. VO start times live in VO; visual beats hang off spoken words via at(id, word).
import * as W from './engine/wb.js';
import { clamp, lerp, TAU, mulberry } from '/core/lib.js';

const { INK } = W;
export const VWp = 1080, VHp = 1920;
export const BPM = 80, BEAT = 60 / BPM;                 // bar = 3.0 s
export const VO = { l01: 0.8, l02: 6.0, l03: 9.3, l04: 16.8, l05: 24.3, l06: 31.6, l07: 41.0 };
export const END = 45.0;

export async function build() {
  W.setView(VWp, VHp);
  await W.loadFont('tech', 'fonts/EMSTech.json');
  const words = await (await fetch('voices/words.json')).json();
  const lines = await (await fetch('lines.json')).json();
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  const at = (id, w, k = 0, which = 1) => {
    let n = 0; for (const x of words[id]) if (norm(x[0]).startsWith(norm(w)) && n++ === k) return VO[id] + Math.max(0, x[which]);
    throw new Error(`word ${w} not in ${id}`);
  };
  const atS = (id, w, k = 0) => at(id, w, k, 1), atE = (id, w, k = 0) => at(id, w, k, 2);
  const voEnd = id => VO[id] + words[id][words[id].length - 1][2];

  const tl = new W.Timeline();
  const K = new W.Pen('black', INK.black, { park: [1260, 1500] });
  const O = new W.Pen('orange', INK.orange, { park: [1300, 1250] });
  const B = new W.Pen('blue', INK.blue, { park: [1240, 1700] });
  const PENS = [K, O, B];
  const T = W.text;
  const TT = (str, x, y, h, o = {}) => { const r = T(str, x, y, { h, ...o }); const k = Math.min(1, (1690 - x) / r.width); return k < 1 ? T(str, x, y, { h: h * k, ...o }) : r; };

  // ───────── layout (world units; board 2400 × 8300)
  const BW = 2400, BH = 8300;
  const STOP = [[720, 2000], [700, 3350], [730, 4700], [700, 6050], [1200, 7230]];
  const PX = 840;                                             // title column

  // ghosts of old lessons
  const ghosts = [], gR = mulberry(77);
  const gw = ['seg 8h', 'joelho', 'L4-L5', 'ok', 'qua', '3x10', 'gelo', '→ 2', 'alongar'];
  for (let i = 0; i < 40; i++) {
    const x = gR() * 2100 + 150, y = gR() * 7900 + 200, k = gR();
    const o = { w: 12, alpha: .05 + gR() * .05, color: gR() < .2 ? '#8aa0c8' : '#9aa0a8' };
    if (k < .35) ghosts.push(...T(gw[i % gw.length], x, y, { h: 50 + gR() * 30, ...o }));
    else if (k < .6) ghosts.push(W.circle(x, y, 40 + gR() * 90, o));
    else if (k < .8) ghosts.push(...W.arrow(x, y, x + (gR() - .5) * 400, y + (gR() - .5) * 260, o));
    else ghosts.push(W.line(x, y, x + 150 + gR() * 350, y + (gR() - .5) * 60, o));
  }

  // ───────── stick figure (feet at x,y; scale s). Returns strokes in drawing order (head first).
  function figure(x, y, s, pose = 'stand', o = {}) {
    const S = (dx, dy) => [x + dx * s, y + dy * s], w = o.w ?? Math.max(7, 10 * s);
    const st = { w, ...o };
    if (pose === 'stand') return [
      W.circle(...S(0, -560), 62 * s, st),
      W.curve([S(0, -495), S(4, -380), S(0, -265)], st),
      W.curve([S(-6, -455), S(-70, -370), S(-96, -270)], st), W.curve([S(6, -455), S(70, -370), S(96, -270)], st),
      W.curve([S(-4, -265), S(-38, -135), S(-58, 0)], st), W.curve([S(4, -265), S(40, -135), S(58, 0)], st),
      W.line(...S(-58, 0), ...S(-100, 0), st), W.line(...S(58, 0), ...S(100, 0), st)];
    if (pose === 'squat') return [
      W.circle(...S(40, -420), 62 * s, st),
      W.curve([S(20, -360), S(-20, -270), S(-70, -185)], st),
      W.curve([S(10, -330), S(110, -300), S(210, -300)], st), W.curve([S(16, -320), S(120, -280), S(215, -270)], st),
      W.curve([S(-74, -185), S(60, -150), S(40, 0)], st), W.curve([S(-66, -180), S(80, -160), S(60, 0)], st),
      W.line(...S(40, 0), ...S(0, 0), st), W.line(...S(60, 0), ...S(110, 0), st)];
    if (pose === 'side') return [                              // profile, front arm raised (shoulder at 0,-455)
      W.circle(...S(8, -560), 62 * s, st),
      W.curve([S(0, -495), S(-6, -380), S(0, -265)], st),
      W.curve([S(0, -455), S(-10, -360), S(-6, -270)], st),     // back arm down
      W.curve([S(4, -455), S(90, -560), S(160, -660)], st),      // front arm raised
      W.curve([S(-4, -265), S(-10, -135), S(-12, 0)], st), W.curve([S(4, -265), S(16, -135), S(14, 0)], st),
      W.line(...S(-12, 0), ...S(70, 0), st)];
    throw new Error(pose);
  }

  // path segments between stops (one hand line each, gently sinuous)
  const segPts = (a, b, k) => {
    const [ax, ay] = a, [bx, by] = b, p = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; p.push([lerp(ax, bx, u) + Math.sin(u * Math.PI) * (k % 2 ? -70 : 70), lerp(ay, by, u)]); }
    return p;
  };
  const PATH0 = [[1200, 1560], [1150, 1720], [950, 1860], [720, 2000]];
  const SEG = [W.curve(PATH0, { w: 9 }), ...[0, 1, 2].map(k => W.curve(segPts(STOP[k], STOP[k + 1], k), { w: 9 })),
    W.curve([[700, 6050], [650, 6400], [660, 6800], [720, 7080], [900, 7190], [1200, 7230]], { w: 9 })];
  const STOPDOT = STOP.slice(0, 4).map(([x, y]) => W.circle(x, y, 34, { w: 8 }));

  // ───────── 0 · HOOK: a knee that hurts
  const FIG = [1200, 1450], FS = 1.25, KNEE = [FIG[0] + 40 * FS, FIG[1] - 135 * FS];
  const fig0 = figure(...FIG, FS, 'stand');
  // legs first (close on the knee), then the rest of the body
  tl.draw(K, [fig0[5], fig0[4], fig0[7], fig0[6]], 0.15, { by: 0.85 });
  tl.draw(O, [W.circle(...KNEE, 88, { w: 11, lap: .9 })], 0.95, { by: 1.75 });
  tl.draw(O, [W.line(KNEE[0] + 110, KNEE[1] - 70, KNEE[0] + 150, KNEE[1] - 100, { w: 9 }), W.line(KNEE[0] + 118, KNEE[1], KNEE[0] + 168, KNEE[1], { w: 9 }), W.line(KNEE[0] + 110, KNEE[1] + 70, KNEE[0] + 150, KNEE[1] + 100, { w: 9 })], 1.8, { by: 2.15 });
  tl.draw(K, [fig0[0], fig0[1], fig0[2], fig0[3]], 1.2, { by: 2.3 });
  const t01 = Math.max(2.45, atS('l01', 'primeira'));
  tl.draw(K, T('1ª consulta', 1200, 470, { h: 120, align: 'center' }), t01, { by: Math.max(t01 + .9, atE('l01', 'consulta') + .15) });
  tl.draw(B, T('de fisioterapia', 1200, 590, { h: 64, align: 'center' }), atS('l01', 'fisioterapia') - .05, { by: atE('l01', 'fisioterapia') + .25 });

  // ───────── path into stop 1 (pen leads the camera) + the pin magnet drops
  const DROP = 5.55; tl.cue(DROP, 'magnet', { big: 1, x: 1200, y: 1560 });
  tl.draw(K, [SEG[0]], 6.1, { by: 8.2 });
  tl.draw(K, [STOPDOT[0]], 8.25, { by: 8.6 });
  tl.cue(8.7, 'slide');

  // ───────── 1 · CONVERSA
  const R1 = STOP[0][1];
  const f1a = figure(960, R1 + 1150, .55, 'stand'), f1b = figure(1480, R1 + 1150, .55, 'stand');
  tl.draw(K, [...f1a, ...f1b], 8.65, { by: 9.25 });
  tl.draw(K, TT('1 · CONVERSA', PX, R1 + 40, 92), VO.l03 + .05, { by: VO.l03 + .85 });
  const BUB = [810, R1 + 200, 760, 530];
  const bub = [W.roundRect(...BUB, 60, { w: 9 }), W.curve([[960, BUB[1] + BUB[3]], [940, BUB[1] + BUB[3] + 70], [900, BUB[1] + BUB[3] + 110]], { w: 9 })];
  tl.draw(K, bub, VO.l03 + .9, { by: atS('l03', 'onde') - .15 });
  tl.draw(B, T('onde dói?', 860, BUB[1] + 140, { h: 62 }), atS('l03', 'onde') - .1, { by: atE('l03', 'doi') + .1 });
  tl.draw(B, T('desde quando?', 860, BUB[1] + 290, { h: 62 }), atS('l03', 'desde') - .05, { by: atE('l03', 'quando') + .15 });
  tl.draw(B, T('e a sua rotina?', 860, BUB[1] + 440, { h: 62 }), atS('l03', 'como'), { by: atE('l03', 'rotina') + .15 });
  tl.draw(K, [SEG[1]], 15.0, { by: 16.25 });
  tl.draw(K, [STOPDOT[1]], 16.3, { by: 16.6 });
  tl.cue(16.0, 'slide');

  // ───────── 2 · AVALIAÇÃO
  const R2 = STOP[1][1], F2 = [1020, R2 + 1100];
  tl.draw(K, TT('2 · AVALIAÇÃO', PX, R2 + 40, 92), VO.l04 + .05, { by: VO.l04 + .8 });
  const f2 = figure(...F2, 1.0, 'side');
  tl.draw(K, f2, VO.l04 + .85, { by: VO.l04 + 1.9 });
  const SH = [F2[0] + 4, F2[1] - 455];
  tl.draw(B, [...W.dashed([[F2[0] - 2, R2 + 420], [F2[0] - 2, F2[1] + 30]], { w: 7, dash: 34, gap: 24, smooth: 0 }), ...T('postura', 1300, R2 + 470, { h: 54 })], atS('l04', 'postura') - .4, { by: atS('l04', 'movimento') - .05 });
  tl.draw(B, [...W.arrow(SH[0] + 6, SH[1] + 170, SH[0] + 130, SH[1] - 120, { w: 8, curve: [SH[0] + 175, SH[1] + 60], head: 28 }), ...T('movimento', 1300, R2 + 700, { h: 54 })], atS('l04', 'movimento'), { by: atE('l04', 'movimento') + .15 });
  const HAND = [F2[0] + 160, F2[1] - 660];
  tl.draw(B, [...W.arrow(HAND[0] + 40, HAND[1] - 210, HAND[0] + 10, HAND[1] - 40, { w: 9, head: 30 }), ...T('força', 1300, R2 + 930, { h: 54 })], atS('l04', 'forca') - .05, { by: atE('l04', 'forca') + .2 });
  tl.draw(B, [0, 1, 2].map(i => T('✓', 1248, R2 + 470 + i * 230, { h: 54 })).flat(), atS('l04', 'testes'), { by: voEnd('l04') + .1 });
  tl.draw(K, [SEG[2]], 22.45, { by: 23.75 });
  tl.draw(K, [STOPDOT[2]], 23.8, { by: 24.1 });
  tl.cue(23.5, 'slide');

  // ───────── 3 · PLANO
  const R3 = STOP[2][1], CB = [930, R3 + 260, 700, 780];
  tl.draw(K, TT('3 · PLANO', PX, R3 + 40, 92), VO.l05 + .05, { by: atE('l05', 'isso') + .1 });
  const clip = [...W.rect(...CB, { w: 9 }), W.roundRect(CB[0] + 210, CB[1] - 40, 200, 80, 22, { w: 9 })];
  tl.draw(K, clip, atS('l05', 'voce'), { by: atE('l05', 'acontecendo') });
  const rows = [0, 1, 2].map(i => CB[1] + 160 + i * 175);
  const boxes = rows.map(y => W.rect(CB[0] + 60, y - 40, 70, 70, { w: 7, over: 4 })).flat();
  const squig = rows.map((y, i) => W.curve([...Array(9)].map((_, k) => [CB[0] + 180 + k * 44 * (i === 2 ? .7 : 1), y + Math.sin(k * 1.9 + i) * 10]), { w: 7 }));
  tl.draw(K, [...boxes, ...squig], atE('l05', 'acontecendo') + .02, { by: atS('l05', 'plano') + .1 });
  tl.draw(K, T('plano de tratamento', CB[0] + CB[2] / 2, CB[1] + CB[3] - 60, { h: 44, align: 'center' }), atS('l05', 'plano'), { by: voEnd('l05') + .25 });
  tl.draw(B, rows.map(y => T('✓', CB[0] + 95, y + 28, { h: 72, w: 11 })).flat(), voEnd('l05') + .35, { by: voEnd('l05') + 1.0 });
  tl.draw(K, [SEG[3]], 29.9, { by: 30.75 });
  tl.cue(30.95, 'clock');

  // ───────── 4 · EXERCÍCIOS (the turn: orange stops meaning pain and starts meaning movement)
  const R4 = STOP[3][1];
  tl.cue(31.05, 'cap', { x: 1300, y: R4 });
  tl.draw(O, [STOPDOT[3]], 31.25, { by: 31.65 });
  tl.draw(O, TT('4 · EXERCÍCIOS', PX, R4 + 40, 92), atS('l06', 'melhor') + .1, { by: atE('l06', 'exercicios') + .15 });
  const FY = R4 + 640, ex = [figure(960, FY, .72, 'stand'), figure(1210, FY, .72, 'squat'), figure(1500, FY, .72, 'stand')];
  tl.draw(K, ex.flat(), atS('l06', 'voce'), { by: atE('l06', 'exercicios') + .3 });
  tl.draw(O, [...W.arrow(1015, FY - 470, 1150, FY - 360, { w: 9, curve: [1100, FY - 520], head: 26 }), ...W.arrow(1300, FY - 360, 1440, FY - 470, { w: 9, curve: [1360, FY - 520], head: 26 })], atE('l06', 'exercicios') + .05, { by: atE('l06', 'exercicios') + .75 });
  const HX = 1000, HY = R4 + 860;
  const house = [W.line(HX, HY, HX + 120, HY - 100, { w: 9 }), W.line(HX + 120, HY - 100, HX + 240, HY, { w: 9 }), W.poly([[HX + 30, HY - 20], [HX + 30, HY + 120], [HX + 210, HY + 120], [HX + 210, HY - 20]], { w: 9 }), W.poly([[HX + 95, HY + 120], [HX + 95, HY + 50], [HX + 145, HY + 50], [HX + 145, HY + 120]], { w: 8 })];
  tl.draw(O, house, atE('l06', 'exercicios') + .8, { by: atE('l06', 'casa') + .4 });
  tl.draw(O, T('em casa', HX + 300, HY + 100, { h: 64 }), atE('l06', 'casa') + .45, { by: atE('l06', 'casa') + 1.2 });
  tl.draw(K, [SEG[4]], 37.0, { by: 38.3 });
  tl.cue(38.4, 'slide');

  // ───────── END: the whole board, then the name
  const NM = [1200, 7540];
  const t07 = VO.l07;
  tl.draw(K, T('Fisiocerto', NM[0], NM[1], { h: 118, align: 'center' }), t07 - .05, { by: atE('l07', 'fisiocerto') + .25 });
  tl.draw(O, [W.arc(NM[0], NM[1] - 60, 440, -2.4, -2.4 + TAU * 1.12, { ry: 140, w: 11 }), W.arc(NM[0], NM[1] - 56, 425, -2.2, -2.2 + TAU * 1.05, { ry: 132, w: 9 })], atS('l07', 'primeiro'), { by: voEnd('l07') + .1 });
  const CAPON = voEnd('l07') + .45; tl.cue(CAPON, 'capOn', { x: 1600, y: NM[1] });
  tl.end();

  // ───────── the pin magnet: the patient, carried from stop to stop
  const slides = [[8.7, 9.6, 0], [16.0, 16.9, 1], [23.5, 24.4, 2], [31.0, 31.9, 3], [38.4, 39.3, 4]];
  const segStroke = [SEG[0], SEG[1], SEG[2], SEG[3], SEG[4]];
  function pin(t) {
    if (t < DROP - .45) return { vis: false };
    if (t < DROP) { const u = (t - DROP + .45) / .45; return { vis: true, x: 1200, y: 1560, lift: 1 - u * u }; }
    let x = 1200, y = 1560;
    for (const [a, b, k] of slides) {
      const S = segStroke[k];
      if (t >= b) { [x, y] = S.end; continue; }
      if (t > a) { const u = (t - a) / (b - a), e = u * u * (3 - 2 * u), p = S.at(e * S.len); return { vis: true, x: p[0], y: p[1], lift: Math.sin(Math.PI * u) * .35 }; }
      break;
    }
    return { vis: true, x, y, lift: 0 };
  }
  for (const [a, b] of slides) tl.ev.push({ t: a, type: 'slide', dur: b - a }, { t: b, type: 'magnet', big: 0 });
  tl.ev.sort((a, b) => a.t - b.t);

  // ───────── camera (portrait: z .92 shows ~1174 × 2087 world units)
  const cam = new W.Camera([
    [0, KNEE[0] + 30, KNEE[1] + 40, 2.05, 0],
    [1.5, KNEE[0] + 20, KNEE[1] + 30, 1.95, 0, 'l'],
    [3.3, 1200, 1085, .92, 0, 'io'],                         // pull back: the knee belongs to someone
    [6.0, 1200, 1100, .93, 0, 'l'],
    [9.0, 1160, R1 + 560, .92, 0, 'io'],                     // ride the line down
    [15.0, 1180, R1 + 580, .98, 0, 'l'],                     // slow push while they talk
    [16.5, 1160, R2 + 560, .92, 0, 'io'],                    // whip to the next idea
    [22.6, 1170, R2 + 570, .96, 0, 'l'],
    [24.3, 1160, R3 + 560, .92, 0, 'io'],
    [30.2, 1260, R3 + 640, 1.12, 0, 'l'],                    // slow push into the plan
    [31.7, 1160, R4 + 560, .92, 0, 'io'],
    [38.6, 1170, R4 + 590, .96, .012, 'l'],                  // faint tilt: things are moving now
    [40.1, 1200, 4150, .225, 0, 'io'],                       // the whole consultation as one picture
    [40.5, 1200, 4150, .224, 0, 'l'],
    [41.3, 1200, 7330, 1.0, 0, 'io'],                        // into the name
    [END, 1200, 7340, 1.03, 0, 'l'],
  ]);

  const board = new W.Board(tl, { ghosts, W: BW, H: BH });
  board.objs.push({ draw: (ctx, t, c) => { const p = pin(t); if (p.vis) W.drawPinMagnet(ctx, p.x, p.y, c, { lift: p.lift, size: 130 }); } });
  const q = new URLSearchParams(location.search);
  if (!q.has('nopens')) board.objs.push({ draw: (ctx, t, c) => { for (const p of PENS) { if (p === K && t > CAPON - .4) continue; W.drawMarker(ctx, p, W.penPose(p, t, cam), c, t); } } });

  // ───────── subtitles (≤ 32 chars per row in portrait, clause splits)
  const subs = [];
  const SPLIT = {                                             // caption breaks chosen by hand (≤ 2 rows, ≥ 1.8 s each)
    l03: ['Primeiro, a gente conversa: onde dói, desde quando,', 'e como é a sua rotina.'],
    l04: ['Depois, a avaliação: postura, movimento e força,', 'com testes simples.'],
    l05: ['Com isso, você entende o que está acontecendo', 'e recebe um plano de tratamento.'],
    l06: ['E o melhor: você já sai com os primeiros exercícios', 'para fazer em casa.'],
  };
  for (const L of lines) {
    const ws = words[L.id], t0 = VO[L.id], parts = SPLIT[L.id] || [L.text];
    let wi = 0;
    for (const p of parts) {
      const n = p.trim().split(/\s+/).length, a = ws[wi], b = ws[Math.min(ws.length - 1, wi + n - 1)]; wi += n;
      subs.push({ t0: t0 + Math.max(0, a[1]) - .05, t1: t0 + b[2] + .55, text: p.trim() });   // Whisper can start a line's first word before 0
    }
  }
  for (let i = 0; i < subs.length; i++) {
    const nx = subs[i + 1] ? subs[i + 1].t0 - .04 : END;
    subs[i].t1 = Math.min(Math.max(subs[i].t1, subs[i].t0 + 1.8), nx);
  }
  window.SUBS = subs;
  const wrap = (ctx, s, max) => {
    if (ctx.measureText(s).width <= max) return [s];
    const ws = s.split(' '); let best = 1, bd = 1e9;
    for (let i = 1; i < ws.length; i++) { const d = Math.abs(ctx.measureText(ws.slice(0, i).join(' ')).width - ctx.measureText(ws.slice(i).join(' ')).width); if (d < bd) { bd = d; best = i; } }
    return [ws.slice(0, best).join(' '), ws.slice(best).join(' ')];
  };
  if (!q.has('nosubs')) board.overlays.push({
    draw: (ctx, t) => {
      const s = subs.find(s => t >= s.t0 && t < s.t1); if (!s) return;
      const a = Math.min(1, (t - s.t0) / .12, (s.t1 - t) / .12);
      ctx.font = '54px AD';
      const rows = wrap(ctx, s.text, 880);
      const w = Math.max(...rows.map(r => ctx.measureText(r).width)) + 70, h = 84 + (rows.length - 1) * 64, y0 = 1800 - h;
      ctx.globalAlpha = a * .9; ctx.fillStyle = '#fdfcf8'; ctx.shadowColor = 'rgba(30,30,40,.18)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
      ctx.beginPath(); ctx.roundRect(540 - w / 2, y0, w, h, 16); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.globalAlpha = a;
      ctx.fillStyle = INK.orange; ctx.fillRect(540 - w / 2 + 24, y0 + h - 13, 40, 4);
      ctx.fillStyle = '#23262c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      rows.forEach((r, i) => ctx.fillText(r, 540, y0 + 44 + i * 64));
    }
  });

  // board text for readcheck (titles and labels; world → screen)
  const LABELS = [];
  const addL = (id, text, strokes, pass) => { const ts = strokes.flat(); LABELS.push({ id, text, t0: Math.min(...ts.map(s => s.t0)), t1: Math.max(...ts.map(s => s.t1)), box: [Math.min(...ts.map(s => s.box[0])), Math.min(...ts.map(s => s.box[1])), Math.max(...ts.map(s => s.box[2])), Math.max(...ts.map(s => s.box[3]))], pass }); };
  for (const s of tl.strokes) if (s.kind === 'text') s._t = 1;
  // collect text groups by time clusters of consecutive text strokes of the same pen
  let grp = null; const groups = [];
  for (const s of tl.strokes.filter(s => s.kind === 'text')) {
    if (grp && grp.pen === s.pen && s.t0 - grp.end < .2 && Math.abs(s.box[1] - grp.y) < 120) { grp.s.push(s); grp.end = s.t1; }
    else { grp = { pen: s.pen, s: [s], end: s.t1, y: s.box[1] }; groups.push(grp); }
  }
  groups.forEach((g, i) => addL('b' + i, 'x'.repeat(Math.max(1, g.s.length / 1.4 | 0)), [g.s], g.s.length < 4));
  window.TEXTS = t => {
    const c = cam.at(t), out = [];
    for (const L of LABELS) {
      if (t < L.t1) continue;
      const [x0, y0] = W.toScreen(c, L.box[0], L.box[1]), [x1, y1] = W.toScreen(c, L.box[2], L.box[3]);
      if (x1 < 0 || x0 > VWp || y1 < 0 || y0 > VHp) continue;
      if (c.z < .5) continue;                                 // the full-board overview isn't for reading
      out.push({ id: L.id, text: L.text, x0, y0, x1, y1, pass: L.pass || undefined });
    }
    return out;
  };

  // ───────── frame render with camera motion blur on fast moves
  const off = new OffscreenCanvas(VWp, VHp), oc = off.getContext('2d');
  function render(ctx, t) {
    const dt = 1 / 24, a = cam.at(t), b = cam.at(Math.max(0, t - dt));
    const sp = Math.hypot((a.x - b.x) * a.z, (a.y - b.y) * a.z) + Math.abs(Math.log(a.z / b.z)) * 900;
    const N = sp > 14 ? Math.min(12, Math.ceil(sp * .5 / 4)) : 1;
    if (N === 1) { board.render(ctx, t, cam); return; }
    const ov = board.overlays; board.overlays = [];
    for (let i = 0; i < N; i++) { board.render(oc, t - dt * .5 * i / (N - 1), cam); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(off, 0, 0); }
    ctx.globalAlpha = 1; board.overlays = ov;
    for (const o of ov) { ctx.save(); o.draw(ctx, t); ctx.restore(); }
  }

  const ev = [...tl.ev, ...Object.entries(VO).map(([id, t]) => ({ t, type: 'vo', id }))].sort((a, b) => a.t - b.t);
  for (const e of ev) if (e.x != null) { const c = cam.at(e.t), [px, py] = W.toScreen(c, e.x, e.y); e.pan = +clamp((px - VWp / 2) / 900, -.6, .6).toFixed(2); e.z = +c.z.toFixed(2); e.on = px > -100 && px < VWp + 100 && py > -100 && py < VHp + 100 ? 1 : 0; }
  return { dur: END, render, ev, subs, cam, tl, VO, cues: { BEAT, BPM, CAPON, DROP, sil1: [30.55, 31.05], sil2: [39.2, 40.9] } };
}
