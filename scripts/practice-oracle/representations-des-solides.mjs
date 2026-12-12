// Oracle of the bank « representations-des-solides » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from what the sheet's text says, never from its key: the columns of a stack
// are read after « rangée de devant » / « rangée du fond », the base of a prism from its NAME (« un hexagone » → 6
// sides), the lengths after their words (« de rayon », « génératrice mesure », « profondeur de »…). Products and
// quotients are worked in EXACT rationals (helpers.mjs `q`); the views of a stack are counted cube by cube.
import { R, oracleOf, q } from './helpers.mjs';

/** A number written in a formula (« 4{,}5 », « 1\,200 ») → its exact decimal string. */
const dec = (s) => s.replace(/\\,/g, '').replace('{,}', '.');
const one = (list, what) => {
  if (list.length !== 1) throw new Error(`oracle: ${list.length} ${what}, one expected`);
  return list[0];
};
/** The number « $…$ » right after the words `before` (a regexp source). */
const after = (text, before) =>
  q(dec(one([...text.matchAll(new RegExp(`${before} \\$([\\d\\\\,{}.]+)\\$`, 'g'))], before)[1]));
/** The answer the student types: an exact rational written as a decimal. */
const out = (Q) => {
  const [n, d] = String(Q).split('/');
  if (!d) return R(n);
  const v = Number(n) / Number(d);
  const r = Math.round(v * 1e6) / 1e6;
  if (Math.abs(r - v) > 1e-12) throw new Error(`oracle: ${Q} is not a short decimal`);
  return R(String(r));
};
/** « de $2$, $1$ et $3$ cubes » → [2, 1, 3]. */
const columns = (s) => [...s.matchAll(/\$(\d+)\$/g)].map((m) => Number(m[1]));
const SIDES = { triangle: 3, losange: 4, carré: 4, rectangle: 4, pentagone: 5, hexagone: 6, heptagone: 7, octogone: 8 };
/** An exact square root of a whole number, or a refusal. */
const root = (n) => {
  const r = Math.round(Math.sqrt(n));
  if (r * r !== n) throw new Error(`oracle: √${n} is not whole`);
  return r;
};

/** The sheet's French spaces (U+00A0, U+202F) read as plain spaces. */
const plain = (s) => String(s).replace(/[\u00a0\u202f]/g, ' ');
const plainly = (families) =>
  Object.fromEntries(
    Object.entries(families).map(([k, fn]) => [
      k,
      (sh) => fn({ ...sh, text: plain(sh.text), asks: sh.asks.map(plain) }),
    ]),
  );

export const ORACLE = oracleOf(
  'representations-des-solides',
  plainly({
    // the top view: one square per occupied case; the front view: the tallest column of each file
    'Les vues d’un empilement': ({ text }) => {
      const front = columns(
        one([...text.matchAll(/rangée de devant a des colonnes de ([^.]*?) cubes, la rangée du fond/g)], 'front')[1],
      );
      const back = columns(one([...text.matchAll(/rangée du fond de ([^(]*?) cubes \(/g)], 'back')[1]);
      let cells = 0;
      for (const h of [...front, ...back]) if (h > 0) cells += 1;
      let squares = 0;
      front.forEach((h, i) => {
        squares += h >= back[i] ? h : back[i];
      });
      return [R(cells), R(squares)];
    },
    // a right prism over an n-gon: n + 2 faces, n rectangles
    'Le patron d’un prisme droit': ({ text }) => {
      const name = one([...text.matchAll(/dont la base est une? (\p{L}+)/gu)], 'bases')[1];
      const n = SIDES[name];
      if (!n) throw new Error(`oracle: unknown base « ${name} »`);
      return [R(n + 2), R(n)];
    },
    // the front face keeps its lengths; a receding edge is the depth × 0,5
    'Une boîte en perspective cavalière': ({ text }) => {
      const w = after(text, 'pavé droit de');
      const d = after(text, 'haut et');
      return [out(w), out(d.mul(q('1/2')))];
    },
    // six faces, two of each kind; the strip goes round: two widths, two heights
    'Le patron d’une boîte': ({ text }) => {
      const L = after(text, 'pavé droit de longueur');
      const l = after(text, 'de largeur');
      const h = after(text, 'de hauteur');
      const area = L.mul(l).add(L.mul(h)).add(l.mul(h)).mul(q(2));
      return [out(area), out(l.add(h).mul(q(2)))];
    },
    // every file: its tallest column, and at least one cube behind or in front (fewest) or as tall (most)
    'Au moins, au plus': ({ text }) => {
      const face = columns(one([...text.matchAll(/des colonnes de ([^;]*?) carrés ;/g)], 'face')[1]);
      let few = 0;
      let most = 0;
      for (const h of face) {
        few += h + 1;
        most += h + h;
      }
      return [R(few), R(most)];
    },
    // the arc of the sector is the base's round: angle = r / g × 360; back: r = angle / 360 × g
    'Le patron d’un cône': ({ text, asks }) => {
      const r = after(text, 'un rayon de');
      const g = after(text, 'génératrice mesure');
      const a2 = q(one([...asks[1].matchAll(/secteur de \$(\d+)\^\\circ\$/g)], 'angles')[1]);
      return [out(r.div(g).mul(q(360))), out(a2.div(q(360)).mul(g))];
    },
    // a receding edge: depth × 0,5; a true depth: the drawn edge ÷ 0,5
    'Dessiner et relire une perspective': ({ text }) => {
      const d = after(text, 'une profondeur de');
      const drawn = after(text, 'mesurent');
      return [out(d.mul(q('1/2'))), out(drawn.div(q('1/2')))];
    },
    // three rectangles L × a, L × b, L × c; then two right triangles a × b ÷ 2
    'Le patron d’un prisme à base triangulaire': ({ text }) => {
      const L = after(text, 'de longueur');
      const [a, b, c] = [...one([...text.matchAll(/côtés \$(\d+)\$ cm, \$(\d+)\$ cm et \$(\d+)\$ cm/g)], 'sides')]
        .slice(1)
        .map(q);
      // the angle is right: the text says so, and the oracle checks it
      if (String(a.mul(a).add(b.mul(b))) !== String(c.mul(c))) throw new Error('oracle: the triangle is not right');
      const side = L.mul(a.add(b).add(c));
      return [out(side), out(side.add(a.mul(b)))];
    },
    // the apothem: √((c/2)² + h²); the net: c² + 4 triangles c × apothem ÷ 2
    'Le patron d’une pyramide': ({ text }) => {
      const c = Number(String(after(text, 'de côté')));
      const h = Number(String(after(text, 'de hauteur')));
      const a = root((c / 2) ** 2 + h ** 2);
      return [R(a), R(c * c + 4 * ((c * a) / 2))];
    },
    // the front view of a cylinder topped by a cone: a rectangle 2r wide under a triangle; its height h + k
    'La vue de face d’un silo': ({ text }) => {
      const r = after(text, 'de rayon');
      const h = after(text, 'm et de hauteur');
      const k = after(text, 'même base et de hauteur');
      return [out(r.mul(q(2))), out(h.add(k))];
    },
  }),
);
