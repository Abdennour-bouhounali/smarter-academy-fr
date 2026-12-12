/**
 * THE QUICK QUESTIONS of lesson `rotation` — PURE. One generator per kind of bare question: a wave is { type, key, q,
 * o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const NB = ' ';
const M = (s) => `$${s}$`;
/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, ' :')
            .replace(/ ([;?!])/g, ' $1')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const makeWave = (rand, base, right, slips) =>
  new Set([right, ...slips.map((s) => s[0])]).size < 3
    ? null
    : rawWave(
        rand,
        { ...base, q: fr(base.q) },
        fr(right),
        slips.map(([t, why]) => [fr(t), fr(why)]),
      );
/** A number in a formula: « 6{,}5 ». */
const n = (v) => String(Math.round(v * 1000) / 1000).replace('.', '{,}');
const qty = (v, u) => `${M(n(v))}${NB}${u}`;
const deg = (v) => M(`${n(v)}^\\circ`);
const pt = ([x, y]) => M(`(${n(x)} ; ${n(y)})`);
const SENS = {
  cw: 'dans le sens des aiguilles d’une montre ↻',
  ccw: 'dans le sens inverse des aiguilles d’une montre ↺',
};
/** The quarter turn about the origin, exact: ↺ (x ; y) → (−y ; x), ↻ (x ; y) → (y ; −x). */
const quarter = ([x, y], sens) => (sens === 'ccw' ? [-y, x] : [y, -x]);
const nz = (rand, a, b) => {
  const v = int(rand, a, b);
  return v === 0 ? b : v;
};

export const GENERATORS = {
  /** The image stays at the same distance from the centre. */
  cercle(rand, { key }) {
    const d = int(rand, 5, 25) / 2;
    const a = 5 * int(rand, 4, 30);
    return makeWave(
      rand,
      { type: 'cercle', key, d, a, q: `Rotation de centre $O$ d’angle ${deg(a)} : $OM = ${n(d)}$ cm. $OM'$ mesure :` },
      qty(d, 'cm'),
      [
        [qty(2 * d, 'cm'), 'En tournant, le point ne s’éloigne pas du centre.'],
        [qty(d / 2, 'cm'), 'En tournant, le point ne se rapproche pas du centre.'],
      ],
    );
  },
  /** The same stop, said in the other sens. */
  sens(rand, { key }) {
    const a = 5 * int(rand, 1, 17);
    const s = int(rand, 0, 1) ? 'cw' : 'ccw';
    const other = s === 'cw' ? 'inverse des aiguilles' : 'des aiguilles';
    return makeWave(
      rand,
      { type: 'sens', key, a, s, q: `Tourner de ${deg(a)} ${SENS[s]}, c’est tourner dans le sens ${other} de :` },
      deg(360 - a),
      [
        [deg(a), 'Le même angle dans l’autre sens : le point arriverait de l’autre côté.'],
        [deg(180 - a), 'C’est le reste d’un demi-tour, pas d’un tour complet.'],
      ],
    );
  },
  /** A quarter turn about the origin, on a grid. */
  quart(rand, { key }) {
    const p = [nz(rand, -6, 6), nz(rand, -6, 6)];
    const s = int(rand, 0, 1) ? 'cw' : 'ccw';
    return makeWave(
      rand,
      {
        type: 'quart',
        key,
        p,
        s,
        q: `Le point $A$ ${pt(p)} tourne de ${deg(90)} ${SENS[s]} autour de $O$ ${pt([0, 0])}. Son image $A'$ :`,
      },
      pt(quarter(p, s)),
      [
        [pt(quarter(p, s === 'cw' ? 'ccw' : 'cw')), 'C’est un quart de tour dans l’autre sens.'],
        [pt([-p[0], -p[1]]), 'C’est un demi-tour.'],
      ],
    );
  },
  /** A side and its image make the angle of the rotation. */
  cote(rand, { key }) {
    const a = 5 * int(rand, 4, 17);
    return makeWave(
      rand,
      {
        type: 'cote',
        key,
        a,
        q: `Une figure tourne de ${deg(a)} autour d’un point. Un de ses côtés et l’image de ce côté forment un angle de :`,
      },
      deg(a),
      [
        [deg(0), 'Le côté tourne avec la figure : il ne reste pas parallèle à lui-même.'],
        [deg(180 - a), 'C’est l’angle qui reste pour faire un demi-tour.'],
      ],
    );
  },
  /** What a rotation keeps: a length, an angle or an area. */
  garde(rand, { key }) {
    const kind = int(rand, 0, 2);
    const turn = 5 * int(rand, 6, 30);
    if (kind === 0) {
      const v = int(rand, 7, 39) / 2;
      return makeWave(
        rand,
        {
          type: 'garde',
          key,
          kind,
          v,
          turn,
          q: `Un segment de ${qty(v, 'cm')} tourne de ${deg(turn)}. Son image mesure :`,
        },
        qty(v, 'cm'),
        [
          [qty(v + turn / 10, 'cm'), 'Une rotation ne rallonge pas un segment.'],
          [qty(v / 2, 'cm'), 'Une rotation ne raccourcit pas un segment.'],
        ],
      );
    }
    if (kind === 1) {
      const v = 5 * int(rand, 6, 24);
      return makeWave(
        rand,
        { type: 'garde', key, kind, v, turn, q: `Un angle de ${deg(v)} tourne de ${deg(turn)}. Son image mesure :` },
        deg(v),
        [
          [deg(v + turn), 'L’angle de la rotation ne s’ajoute pas à l’angle de la figure.'],
          [deg(turn), 'C’est l’angle de la rotation, pas celui de la figure.'],
        ],
      );
    }
    const v = int(rand, 5, 60);
    return makeWave(
      rand,
      {
        type: 'garde',
        key,
        kind,
        v,
        turn,
        q: `Une figure d’aire ${qty(v, 'cm²')} tourne de ${deg(turn)}. L’aire de son image :`,
      },
      qty(v, 'cm²'),
      [
        [qty(2 * v, 'cm²'), 'La figure ne se dédouble pas en tournant.'],
        [qty(v / 2, 'cm²'), 'La figure ne rétrécit pas en tournant.'],
      ],
    );
  },
  /** n pieces around a centre: 360 ÷ n between two neighbours. */
  rosace(rand, { key }) {
    const k = [3, 4, 5, 6, 8, 9, 10, 12][int(rand, 0, 7)];
    return makeWave(
      rand,
      {
        type: 'rosace',
        key,
        k,
        q: `Une rosace a ${M(k)} pétales identiques, régulièrement répartis autour de son centre. L’angle entre deux pétales voisins :`,
      },
      deg(360 / k),
      [
        [deg(180 / k), 'C’est la moitié de l’écart : les pétales font un tour complet.'],
        [deg(360 - 360 / k), 'C’est ce qui reste du tour après un pétale, pas l’écart entre deux voisins.'],
      ],
    );
  },
};
