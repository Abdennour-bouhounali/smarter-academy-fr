/**
 * THE QUICK QUESTIONS of lesson `scripts-en-parallele` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const M = (s) => `$${s}$`;
/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, ' :')
            .replace(/ ([;?!])/g, ' $1')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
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
/** A number in a sentence: the minus sign and the decimal comma of the platform. */
const n = (v) => String(v).replace('-', '−').replace('.', ',');
/** A number in a formula: its decimal comma. */
const t = (v) => String(v).replace('.', '{,}');
const exact = (v) => Math.round(v * 1e9) / 1e9;
/** A sprite gliding from −a to a in T seconds, then back, forever: its x at the instant t. PURE. */
export function patrol(a, T, at) {
  const p = ((at % (2 * T)) + 2 * T) % (2 * T);
  const v = (2 * a) / T;
  return exact(p <= T ? -a + v * p : a - v * (p - T));
}

export const GENERATORS = {
  /** A wait, then a glide: the instant of arrival. */
  arrivee(rand, { key }) {
    const wait = exact(int(rand, 2, 39) / 10);
    const glide = int(rand, 1, 3);
    return makeWave(
      rand,
      {
        type: 'arrivee',
        key,
        wait,
        glide,
        q: `Au drapeau vert, le ballon attend ${n(wait)} s puis glisse en ${glide} s. À quel instant arrive-t-il ?`,
      },
      M(`${t(exact(wait + glide))}\\text{ s}`),
      [
        [M(`${t(wait)}\\text{ s}`), 'C’est l’instant de son départ : il glisse encore ensuite.'],
        [M(`${t(glide)}\\text{ s}`), 'C’est la durée du glissement seul : il attend d’abord.'],
      ],
    );
  },
  /** A patrolling keeper: where at an instant. */
  position(rand, { key }) {
    const T = int(rand, 1, 3);
    const a = (int(rand, 3, 9) * 10 * T) / 2;
    const at = exact(T + int(rand, 1, 2 * T - 1) / 2);
    const x = patrol(a, T, at);
    return makeWave(
      rand,
      {
        type: 'position',
        key,
        a,
        T,
        at,
        q: `Le gardien glisse de x = ${n(-a)} à x = ${a} en ${T} s, puis revient, sans fin. Où est-il à ${n(at)} s ?`,
      },
      M(`x = ${t(x)}`),
      [
        [M(`x = ${t(exact(-a + ((2 * a) / T) * at))}`), 'Le retour a été oublié : après l’aller, le gardien revient.'],
        [M(`x = ${t(-x)}`), 'Le sens a été inversé : après l’aller, il part de la droite.'],
      ],
    );
  },
  /** Two centres, a reach: do they touch? */
  contact(rand, { key }) {
    const reach = int(rand, 20, 40);
    const k = int(rand, -60, 60);
    const gap = int(rand, 5, 70);
    const b = k + (int(rand, 0, 1) ? gap : -gap);
    if (gap === reach) return null;
    const yes = gap < reach;
    return makeWave(
      rand,
      {
        type: 'contact',
        key,
        reach,
        k,
        b,
        q: `Deux lutins se touchent quand leurs centres sont à moins de ${reach} pas. Le gardien est en x = ${n(k)}, le ballon en x = ${n(b)}. Se touchent-ils ?`,
      },
      yes ? `oui : écart ${gap}` : `non : écart ${gap}`,
      [
        [yes ? `non : écart ${gap}` : `oui : écart ${gap}`, `L’écart ${gap} a été mal comparé à ${reach}.`],
        [
          `${yes ? 'non' : 'oui'} : écart ${Math.abs(Math.abs(b) - Math.abs(k)) === gap ? gap + 1 : Math.abs(Math.abs(b) - Math.abs(k))}`,
          'Les signes ont été oubliés dans l’écart.',
        ],
      ],
    );
  },
  /** Two widths: the reach under which the costumes touch. */
  seuil(rand, { key }) {
    const w1 = 2 * int(rand, 15, 30);
    const w2 = 2 * int(rand, 5, 14);
    return makeWave(
      rand,
      {
        type: 'seuil',
        key,
        w1,
        w2,
        q: `Un lutin mesure ${w1} pas de large, l’autre ${w2}. Sous quel écart de leurs centres leurs costumes se touchent-ils ?`,
      },
      M((w1 + w2) / 2),
      [
        [M(w1 + w2), 'La somme des largeurs : il en faut la moitié, de chaque centre à son bord.'],
        [M(w1 / 2), 'Seule la moitié du premier costume a été comptée.'],
      ],
    );
  },
  /** Presses on the arrows: the aim. */
  touches(rand, { key }) {
    const step = int(rand, 8, 20);
    const r = int(rand, 2, 6);
    const l = int(rand, 1, r - 1);
    return makeWave(
      rand,
      {
        type: 'touches',
        key,
        step,
        r,
        l,
        q: `Depuis x = 0, chaque pression sur → ajoute ${step} à x, chaque pression sur ← enlève ${step}. Le joueur appuie ${r} fois sur →, puis ${l} fois sur ←. Où vise-t-il ?`,
      },
      M(`x = ${step * (r - l)}`),
      [
        [M(`x = ${step * (r + l)}`), 'Les pressions sur ← ont été ajoutées : elles enlèvent.'],
        [M(`x = ${step * r}`), 'Les pressions sur ← ont été oubliées : chacune lance son script.'],
      ],
    );
  },
};
