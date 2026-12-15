// Oracle of the bank « scripts-en-parallele » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what the sheet's text says, never from its key: the scripts are read from the
// statement (the waits, the glides, the widths, the steps), then PLAYED here on a clock of its own — a sprite that
// patrols is walked a hundredth of a second at a time, bouncing at each end; two costumes touch when their intervals
// on the x axis overlap; a « si score > L » is tested after every message.
import { R, oracleOf } from './helpers.mjs';

/** A number read in a piece of LaTeX text: « $-100$ », « $2{,}5$ ». */
const num = (s) => Number(String(s).replace(/\\,/g, '').replace('−', '-').replace('{,}', '.'));
const N = String.raw`(-?\d+(?:\{,\}\d+)?)`;
const grab = (text, re, what) => {
  const m = String(text)
    .replace(/[\u00a0\u202f]/g, ' ')
    .match(re);
  if (!m) throw new Error(`oracle: no ${what} in « ${text} »`);
  return m.slice(1).map(num);
};
const rx = (s) => new RegExp(s.replace(/#/g, N));
/** The answer the student types, rounded to the thousandth (a clock of hundredths). */
const out = (v) => R(String(Math.round(v * 1000) / 1000 + 0));
/** The patrol walked by hand: from −a towards +a, a hundredth of a second at a time, bouncing at each end. */
const walk = (a, T, at) => {
  const v = (2 * a) / T;
  let x = -a;
  let dir = 1;
  for (let i = 0; i < Math.round(at * 100); i += 1) {
    x += (dir * v) / 100;
    if (x >= a - 1e-9) {
      x = 2 * a - x;
      dir = -1;
    } else if (x <= -a + 1e-9 && dir < 0) {
      x = -2 * a - x;
      dir = 1;
    }
  }
  return x;
};
/** The first instant (by hundredths) the patrol stands at −a again after leaving it. */
const firstBack = (a, T) => {
  for (let i = 1; i < 100000; i += 1) if (Math.abs(walk(a, T, i / 100) + a) < 1e-6) return i / 100;
  throw new Error('oracle: the patrol never comes back');
};
/** Two costumes as intervals: do they overlap? */
const overlap = (x1, w1, x2, w2) => Math.min(x1 + w1 / 2, x2 + w2 / 2) - Math.max(x1 - w1 / 2, x2 - w2 / 2) > 1e-9;
const PATROL = rx(String.raw`glisse de \$x = #\$ à \$x = #\$ en \$#\$ s`);

export const ORACLE = oracleOf('scripts-en-parallele', {
  // attend w, glisse en g de x0 à x1: arrives at w + g; (x1 − x0) / g a second
  'Attendre, puis glisser': ({ text }) => {
    const [x0] = grab(text, rx(String.raw`est en \$x = #\$`), 'start');
    const [w, g, x1] = grab(
      text,
      rx(String.raw`attend \$#\$ s, puis le fait glisser en \$#\$ s jusqu’à \$x = #\$`),
      'glide',
    );
    return [out(w + g), out((x1 - x0) / g)];
  },
  // two widths, two centres: the smallest gap that is no longer a touch… read as the reach; the gap
  'Quand deux costumes se touchent': ({ text }) => {
    const [wa, wb] = grab(text, rx(String.raw`mesure \$#\$ pas de large, celui [^$]*\$#\$ pas`), 'widths');
    const [xa, xb] = grab(text, rx(String.raw`en \$x = #\$, [^$]* en \$x = #\$`), 'centres');
    // the reach: the gap under which the intervals overlap, found by sliding one costume away
    let gap = 0;
    while (overlap(0, wa, gap, wb)) gap += 0.5;
    return [out(gap), out(Math.abs(xb - xa))];
  },
  'Un lutin qui fait des allers-retours': ({ text, asks }) => {
    const [, a, T] = grab(text, PATROL, 'patrol');
    const [at] = grab(asks[1], rx(String.raw`à \$#\$ s`), 'instant');
    return [out((walk(a, T, 1) - walk(a, T, 0)) / 1), out(walk(a, T, at))];
  },
  'Un message et son récepteur': ({ text }) => {
    const [p] = grab(text, rx(String.raw`ajouter \$#\$ à score`), 'points');
    const [shots, miss] = grab(text, rx(String.raw`compte \$#\$ tirs ; \$#\$ ne touchent pas`), 'shots');
    let score = 0;
    let sent = 0;
    for (let i = 0; i < shots; i += 1)
      if (i >= miss) {
        sent += 1;
        score += p;
      }
    return [R(sent), R(score)];
  },
  'Arriver au bon moment': ({ text }) => {
    const [, a, T] = grab(text, PATROL, 'patrol');
    const [g] = grab(text, rx(String.raw`puis glisse en \$#\$ s jusqu’à`), 'glide');
    const back = firstBack(a, T);
    return [out(back), out(back - g)];
  },
  'Le moment du test': ({ text }) => {
    const [w, g] = grab(text, rx(String.raw`attendre \$#\$ s ; glisser en \$#\$ s`), 'script');
    return [out(w + g), out(w)];
  },
  'Les touches du joueur': ({ text, asks }) => {
    const [s] = grab(text, rx(String.raw`ajouter \$#\$ à x`), 'step');
    const [r, l] = grab(asks[0], rx(String.raw`appuie \$#\$ fois sur la flèche droite, puis \$#\$ fois`), 'presses');
    const [target] = grab(asks[1], rx(String.raw`atteindre \$x = #\$`), 'target');
    let x = 0;
    for (let i = 0; i < r; i += 1) x += s;
    for (let i = 0; i < l; i += 1) x -= s;
    let n = 0;
    for (let y = 0; y < target; y += s) n += 1;
    return [R(x), R(n)];
  },
  'Arrêt ou but': ({ text }) => {
    const [, a, T] = grab(text, PATROL, 'patrol');
    const [w, g, X] = grab(text, rx(String.raw`attend \$#\$ s puis glisse en \$#\$ s jusqu’à \$x = #\$`), 'glide');
    const x = walk(a, T, w + g);
    return [out(x), out(Math.abs(X - x))];
  },
  'La fin de la partie': ({ text }) => {
    const [p] = grab(text, rx(String.raw`ajouter \$#\$ à score`), 'points');
    const [L] = grab(text, rx(String.raw`score \$> #\$`), 'limit');
    let score = 0;
    let sent = 0;
    while (!(score > L)) {
      score += p;
      sent += 1;
    }
    return [R(sent), R(score)];
  },
  'Deux lutins en même temps': ({ text, asks }) => {
    const re = rx(String.raw`glisse de \$x = #\$ à \$x = #\$ en \$#\$ s`);
    const [, a1, T1] = grab(text, re, 'first');
    const rest = text.slice(text.search(re) + 10);
    const [, a2, T2] = grab(rest, re, 'second');
    const [at] = grab(asks[0], rx(String.raw`à \$#\$ s`), 'instant');
    return [out(walk(a1, T1, at)), out(walk(a2, T2, at))];
  },
});
