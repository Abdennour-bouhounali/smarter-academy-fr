/**
 * THE QUICK QUESTIONS of lesson `frequence-et-probabilite` — PURE. One generator per kind of bare calculation: a wave
 * is { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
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
/** A whole number inside a formula, grouped by thousands. */
const nb = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
const pct = (f) => M(`${f}\\,\\%`);
const COLOURS = ['rouges', 'bleues', 'vertes', 'jaunes'];
const SHOWN = ['rouge', 'bleu', 'vert', 'jaune'];
/** Numbers of throws that give a frequency in whole percents (an even count of hits out of 200). */
const TOTALS = [20, 25, 50, 200];

export const GENERATORS = {
  /** The upper bound of the random function that simulates a numbered experiment. */
  bornes(rand, { key }) {
    const n = int(rand, 4, 12);
    return makeWave(
      rand,
      {
        type: 'bornes',
        key,
        n,
        q: `Une roue a $${n}$ parts égales numérotées de $1$ à $${n}$. Pour la simuler, on tire un nombre entier au hasard entre $1$ et :`,
      },
      M(n),
      [
        [M(n - 1), 'Avec cette borne, la plus grande part ne sortirait jamais.'],
        [M(n + 1), 'Avec cette borne, un nombre ne correspond à aucune part.'],
      ],
    );
  },
  /** How many of the numbers stand for the colour. */
  code(rand, { key }) {
    const n = int(rand, 5, 10);
    const k = int(rand, 1, n - 2);
    const c = int(rand, 0, COLOURS.length - 1);
    return makeWave(
      rand,
      {
        type: 'code',
        key,
        n,
        k,
        c,
        q: `Une roue a $${n}$ parts égales, dont $${k}$ ${COLOURS[c]}. On tire un nombre entre $1$ et $${n}$. Combien de ces nombres doivent afficher « ${SHOWN[c]} » :`,
      },
      M(k),
      [
        [M(n - k), 'Ce nombre compte les parts des autres couleurs.'],
        [M(n), 'Tous les nombres afficheraient cette couleur.'],
      ],
    );
  },
  /** A frequency in percent, from the hits and the throws. */
  frequence(rand, { key }) {
    const total = TOTALS[int(rand, 0, TOTALS.length - 1)];
    const hits = total === 200 ? 2 * int(rand, 5, 80) : int(rand, 2, total - 3);
    const f = (100 * hits) / total;
    return makeWave(
      rand,
      {
        type: 'frequence',
        key,
        total,
        hits,
        q: `Sur $${total}$ lancers, l’issue est sortie $${hits}$ fois. Sa fréquence :`,
      },
      pct(f),
      [
        [pct(hits), 'Ce nombre est l’effectif : une fréquence le compare au nombre de lancers.'],
        [pct(100 - f), 'Ce pourcentage compte les lancers où l’issue n’est pas sortie.'],
      ],
    );
  },
  /** Where the frequency settles over a great many throws: the probability. */
  stable(rand, { key }) {
    const n = [4, 5, 10][int(rand, 0, 2)];
    const k = int(rand, 1, n - 1);
    const c = int(rand, 0, COLOURS.length - 1);
    if (2 * k === n) return null;
    return makeWave(
      rand,
      {
        type: 'stable',
        key,
        n,
        k,
        c,
        q: `Une roue a $${n}$ parts égales, dont $${k}$ ${COLOURS[c]}. Sur $${nb(5000)}$ lancers simulés, la fréquence du ${SHOWN[c]} se stabilise autour de :`,
      },
      pct((100 * k) / n),
      [
        [pct(50), 'Deux issues n’ont pas forcément autant de chances l’une que l’autre.'],
        [pct(k), 'Ce nombre compte des parts : la fréquence les compare à toutes les parts de la roue.'],
      ],
    );
  },
  /** The expected count of each face of a balanced experiment. */
  attendu(rand, { key }) {
    const faces = [4, 5, 6, 8][int(rand, 0, 3)];
    const each = int(rand, 2, 15) * 10;
    const total = faces * each;
    return makeWave(
      rand,
      {
        type: 'attendu',
        key,
        faces,
        total,
        q: `Un dé équilibré à $${faces}$ faces est lancé $${nb(total)}$ fois. Chaque face est attendue environ :`,
      },
      `${M(nb(each))} fois`,
      [
        [`${M(nb(total - faces))} fois`, 'Les faces se partagent les lancers : elles ne s’en retirent pas.'],
        [`${M(nb(total))} fois`, 'Une seule face ne peut pas prendre tous les lancers.'],
      ],
    );
  },
  /** Which observed count puts a balanced model in doubt. */
  ecart(rand, { key }) {
    const each = int(rand, 5, 20) * 10;
    const far = Math.round(each * (1.6 + int(rand, 0, 3) / 10));
    const up = each + int(rand, 2, 6);
    const down = each - int(rand, 2, 6);
    return makeWave(
      rand,
      {
        type: 'ecart',
        key,
        each,
        far,
        q: `Un dé à six faces est lancé $${nb(6 * each)}$ fois. Le modèle « dé équilibré » est mis en doute si le $3$ sort :`,
      },
      `${M(nb(far))} fois`,
      [
        [`${M(nb(up))} fois`, `Un si petit écart avec l’effectif attendu est dû au hasard.`],
        [`${M(nb(down))} fois`, `Sortir un peu moins que prévu n’a rien d’étonnant : c’est le hasard.`],
      ],
    );
  },
};
