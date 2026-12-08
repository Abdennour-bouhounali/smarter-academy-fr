import { slabManip } from '../../../../../../features/versLeBrevet/slabManip';
import { fr, frAll } from '../../../../../../features/versLeBrevet/text';
import { balance, dials, gauge, mirror } from '../../../../../common/gameworld/vault';
import '../../../../../common/gameworld/vault/vault.css';

/**
 * « Vers le brevet — Résoudre des équations » — what the unit DRAWS. Its four twenty-second manipulations are the
 * locks of the flat world « La chambre forte » (`gameworld/vault`, GAME_WORLD.md « The vault »), each in a box
 * (`features/versLeBrevet/slabManip`): cut the gold bar, level the balance, bring one of the two factors' meters to zero, find the
 * mirror's keys. « Encore » plays the next one of the lesson. Own numbers, away from the four lessons' yards.
 * The picture of a solved exercise is the list of its STEPS, ticked as the lines are written (`StepsPicture`).
 */
const T = frAll({ steps: 'Les étapes de la rédaction' });

/** The rounds of each lesson's manipulation, and their data, which the tests read (`brevet.test.js`). */
export const DATA = {
  fractions: [
    [
      { frac: [1, 2], of: 'whole', label: 'premier jour', say: 'On retire $\\dfrac{1}{2}$ du lingot.' },
      { frac: [1, 3], of: 'rest', label: 'second jour', say: 'Puis $\\dfrac{1}{3}$ de ce qui reste.' },
    ],
    [
      { frac: [1, 4], of: 'whole', label: 'premier jour', say: 'On retire $\\dfrac{1}{4}$ du lingot.' },
      { frac: [2, 3], of: 'rest', label: 'second jour', say: 'Puis $\\dfrac{2}{3}$ de ce qui reste.' },
    ],
  ],
  equation: [
    { left: { x: 2, u: 1 }, right: { x: 1, u: 5 }, sol: 4 }, // 2x + 1 = x + 5
    { left: { x: 3, u: 2 }, right: { x: 1, u: 8 }, sol: 3 }, // 3x + 2 = x + 8
  ],
  produit: [
    { f1: [1, -1], f2: [1, 2], range: [-4, 4] }, // (x − 1)(x + 2)
    { f1: [1, 0], f2: [1, -3], range: [-2, 5] }, // x(x − 3)
  ],
  carre: [16, -4],
};

const ROUNDS = {
  fractions: DATA.fractions.map((steps, i) => ({
    play: () =>
      gauge({
        steps,
        intro: fr(
          i === 0
            ? 'Vingt secondes : coupe le lingot, prends la part. À la seconde coupe, attention à CE que tu coupes.'
            : 'Encore : un quart, puis deux tiers de ce qui reste.',
        ),
      }),
  })),
  equation: DATA.equation.map((b, i) => ({
    play: () =>
      balance({
        ...b,
        intro: fr(
          i === 0
            ? 'Vingt secondes : retire la même chose des deux plateaux, jusqu’à isoler une caisse.'
            : 'Encore : trois caisses d’un côté, une de l’autre.',
        ),
      }),
  })),
  produit: DATA.produit.map((l, i) => ({
    play: () =>
      dials({
        ...l,
        intro: fr(
          i === 0
            ? 'Vingt secondes : glisse $x$ jusqu’à ce qu’un facteur vaille 0. Il y a deux verrous.'
            : 'Encore : ici, un côté est $x$ lui-même.',
        ),
      }),
  })),
  carre: DATA.carre.map((a, i) => ({
    play: () =>
      mirror({
        a,
        intro: fr(
          i === 0
            ? 'Vingt secondes : trouve toutes les clés dont le carré vaut 16.'
            : 'Encore : l’aire demandée est négative. Essaie des clés, puis dis ce que tu vois.',
        ),
      }),
  })),
};

export const FractionsManip = slabManip(ROUNDS.fractions);
export const EquationManip = slabManip(ROUNDS.equation);
export const ProduitManip = slabManip(ROUNDS.produit);
export const CarreManip = slabManip(ROUNDS.carre);

/** The steps of a solved exercise: `steps` (one per line), ticked up to `shown` (the lines written). */
export function StepsPicture({ steps, shown }) {
  return (
    <div className="vb-control">
      <h4>{T.steps}</h4>
      <table>
        <tbody>
          {steps.map((s, i) => (
            <tr key={s} className={i < shown ? 'is-line' : undefined}>
              <td className={i < shown ? 'is-ok' : undefined} style={{ width: '3.2rem' }}>
                {i < shown ? '✓' : i + 1}
              </td>
              <td style={{ textAlign: 'start', fontSize: '1.25rem' }}>{fr(s)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
