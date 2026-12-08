/**
 * THE SCENE KIND `solid` — PURE (no React, no DOM): the equipment room of a swimming pool, where the VOLUME of a thing
 * is measured the way Archimedes did it: the thing is lowered into a basin full to the brim, and the water it pushes
 * out runs into a graduated jar. Lengths are in decimetres, so a volume in dm³ is read in LITRES.
 *
 *   a piece  { s, r?, h?, a?, b?, flip?, hole? }   s: 'ball' | 'half' (a half-ball) | 'cyl' | 'cone' | 'box' | 'pyr';
 *                                                  r the radius, h the height, a × b the base of a box or a pyramid;
 *                                                  `flip`: a dome or a point that looks DOWN; `hole`: a piece carved
 *                                                  OUT of the first one (its volume is taken away).
 *   a solid  P = [piece, piece?, piece?]           stacked from the bottom up; a hole is carved from the top of P[0].
 *
 * A question is an object (the lesson's data). Whatever he announces is played — his volume is a mark on the jar, then
 * the solid is lowered and the water says the volume —, and the right answer is never said after a miss:
 *   `dip`     {}                    he chooses the radius of a ball and lowers it: the jar reads its volume, a row is
 *                                   kept (r, V, V ÷ r³). `need` DIFFERENT radii.
 *   `law`     { r, diam? }          he writes the formula of the ball: the number in front of π (`COEFS`) and the
 *                                   power of the radius (`EXPS`). HIS formula is computed for this ball. `diam`: the
 *                                   figure gives the diameter, and he also chooses the number he raises to the power.
 *   `exact`   { P: [piece], diam? } one ROUND solid: he writes the number k of its exact volume kπ (`diam`: the
 *                                   figure gives the diameter).
 *   `approx`  { k, digits }         the calculator shows kπ: he rounds it to the unit (0) or to the tenth (1).
 *   `parts`   { P }                 a solid made of two or three pieces: he names each of them.
 *   `total`   { P: [p0, p1] }       two pieces, all round or all straight: he says whether the two volumes are added
 *                                   or one is taken away, and writes the volume (k of kπ, or the plain number).
 * `checkSolid(spec)` THROWS on data the scene cannot play.
 */
const NB = ' ';
const KINDS = ['dip', 'law', 'exact', 'approx', 'parts', 'total'];
const T = (s) => `\\text{${s}}`;
const EPS = 1e-9;

const SHAPES = ['ball', 'half', 'cyl', 'cone', 'box', 'pyr'];
export const SHAPE_NAMES = ['boule', 'demi-boule', 'cylindre', 'cône', 'pavé droit', 'pyramide'];
const ARTICLE = ['une boule', 'une demi-boule', 'un cylindre', 'un cône', 'un pavé droit', 'une pyramide'];
/** What makes each solid itself: said of the name HE gave, never of the piece's own name. */
const TRAIT = [
  'une boule est ronde de tous les côtés, sans aucune face plane',
  'une demi-boule a une seule face plane, un disque, sous un dôme',
  'un cylindre a deux disques pour bases, l’un en face de l’autre',
  'un cône a un disque pour base et se termine par une pointe',
  'un pavé droit n’a que des faces rectangulaires',
  'une pyramide a une base aux côtés droits et se termine par une pointe',
];
/** The numbers he may put in front of π (fractions [top, bottom]) and the powers of the radius. */
export const COEFS = [
  [1, 3],
  [2, 3],
  [1, 1],
  [4, 3],
  [2, 1],
  [4, 1],
];
const EXPS = [2, 3];
const BALL = { coef: 3, exp: 1 };
const ROUND = ['ball', 'half', 'cyl', 'cone'];

// ───────────────────────── volumes ─────────────────────────
/** The exact volume of a piece: `k` litres, or `k`π litres when `pi`. */
export function volOf(p) {
  if (p.s === 'ball') return { k: (4 * p.r ** 3) / 3, pi: true };
  if (p.s === 'half') return { k: (2 * p.r ** 3) / 3, pi: true };
  if (p.s === 'cyl') return { k: p.r ** 2 * p.h, pi: true };
  if (p.s === 'cone') return { k: (p.r ** 2 * p.h) / 3, pi: true };
  if (p.s === 'box') return { k: p.a * p.b * p.h, pi: false };
  return { k: (p.a * p.b * p.h) / 3, pi: false };
}
/** A volume in litres. */
export const litres = ({ k, pi }) => (pi ? k * Math.PI : k);
/** The exact volume of a solid: its pieces added, its holes taken away. */
export function totalOf(P) {
  let k = 0;
  for (const p of P) k += (p.hole ? -1 : 1) * volOf(p).k;
  return { k, pi: volOf(P[0]).pi };
}
const whole = (v) => Math.abs(v - Math.round(v)) < EPS;
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

/** A number as French writes it, `n` decimals at most — inside a formula, and in plain text. */
const dec = (v, n = 1) => String(Number(v.toFixed(n))).replace('.', '{,}');
export const plainDec = (v, n = 1) => String(Number(v.toFixed(n))).replace('.', ',');
/** A display CUT after `n` decimals, as a calculator's screen shows it before « … ». */
export const cut = (v, n) => Math.floor(v * 10 ** n) / 10 ** n;
const L = (v, n = 1) => `${dec(v, n)}${T(`${NB}L`)}`;
/** An exact volume in a formula: « 36π L », « 240 L ». */
const exactTex = (k, pi) => `${dec(k, 2)}${pi ? '\\pi' : ''}${T(`${NB}L`)}`;
/** A fraction in front of π: « \dfrac{4}{3} », « 2 ». */
export const coefTex = ([a, b], size = 'd') => (b === 1 ? String(a) : `\\${size}frac{${a}}{${b}}`);
/** The top of the jar for a volume: 1, 2 or 5 times a power of ten, the first one above it. */
export function jarTop(v) {
  const need = Math.max(v, 1) * 1.12;
  const p = 10 ** Math.floor(Math.log10(need));
  return [1, 2, 5, 10].map((m) => m * p).find((t) => t >= need - EPS);
}
/** Where a piece stands in its solid, as a sentence starts: « La partie du bas », « Le creux ». */
export function placeOf(P, i) {
  if (P[i].hole) return 'Le creux';
  const full = P.map((p, k) => (p.hole ? -1 : k)).filter((k) => k >= 0);
  const at = full.indexOf(i);
  if (full.length === 1) return 'Le solide';
  if (at === 0) return 'La partie du bas';
  return at === full.length - 1 ? 'La partie du haut' : 'La partie du milieu';
}

// ───────────────────────── his handles ─────────────────────────
export function handlesOf(G, n = null) {
  if (G.kind === 'dip') return ['r'];
  if (G.kind === 'law') return n?.diam ? ['coef', 'base', 'exp'] : ['coef', 'exp'];
  if (G.kind === 'exact') return ['k'];
  if (G.kind === 'approx') return n?.digits ? ['u', 't'] : ['u'];
  if (G.kind === 'parts') return (n?.P ?? []).map((_, i) => `p${i}`);
  return ['op', 'k'];
}
/** A handle that is a WORD he chooses (the others are numbers he sets). */
export const isChoice = (G, name) => G.kind === 'law' || G.kind === 'parts' || name === 'op';
const shapesOf = (G) => G.shapes ?? [0, 1, 2, 3, 4, 5];
/** The values a handle takes: [lo, hi] for a number, the list of its choices for a word. */
export function rangeOf(G, name) {
  if (name === 'r') return G.range ?? [1, 6];
  if (name === 'coef') return COEFS.map((_, i) => i);
  if (name === 'exp' || name === 'op') return [0, 1];
  if (name === 't') return [0, 9];
  if (G.kind === 'parts') return shapesOf(G);
  return [0, 9999];
}
/** His numbers start at 0 (a radius at the second step of its range); his words start unsaid (−1). */
export function startHis(G, n) {
  if (G.kind === 'dip') return { r: Math.min(rangeOf(G, 'r')[0] + 1, rangeOf(G, 'r')[1]) };
  return Object.fromEntries(handlesOf(G, n).map((k) => [k, isChoice(G, k) ? -1 : 0]));
}
export function setHandle(G, his, name, v) {
  let next;
  if (isChoice(G, name)) {
    if (!rangeOf(G, name).includes(v)) return his;
    next = v;
  } else {
    const [lo, hi] = rangeOf(G, name);
    next = Math.max(lo, Math.min(hi, Math.round(v)));
  }
  return next === his[name] ? his : { ...his, [name]: next };
}
/** The next choice of a word handle (↑ ↓). */
export function stepChoice(G, his, name, dir) {
  const list = rangeOf(G, name);
  const i = list.indexOf(his[name]);
  return list[i < 0 ? (dir > 0 ? 0 : list.length - 1) : (i + dir + list.length) % list.length];
}
/** What is still to choose before a launch: null, or a sentence. */
export function mustChoose(G, n, his) {
  if (G.kind === 'law' && handlesOf(G, n).some((k) => his[k] < 0))
    return n.diam
      ? 'Choisis d’abord le nombre devant $\\pi$, le nombre que tu élèves à une puissance, et cette puissance.'
      : 'Choisis d’abord le nombre devant $\\pi$ et la puissance du rayon.';
  if (G.kind === 'parts' && n.P.some((_, i) => his[`p${i}`] < 0))
    return 'Donne d’abord un nom à chaque partie du solide.';
  if (G.kind === 'total' && his.op < 0) return 'Dis d’abord si les deux volumes s’ajoutent ou si l’un se retranche.';
  if ((G.kind === 'exact' || G.kind === 'total') && his.k === 0) return 'Écris d’abord ton nombre.';
  if (G.kind === 'approx' && his.u === 0 && !his.t) return 'Écris d’abord ta valeur arrondie.';
  return null;
}

// ───────────────────────── a launch ─────────────────────────
/** The volume of a ball of radius r, in litres. */
export const ballOf = (r) => (4 / 3) * Math.PI * r ** 3;
/** The number HIS formula raises to a power: the radius — or the diameter, when the figure gives it and he took it. */
const baseOf = (n, his) => (n.diam && his.base === 1 ? 2 * n.r : n.r);
/** What the calculator shows in an `approx` question, and its rounding. */
const shownOf = (n) => n.k * Math.PI;
const roundTo = (v, digits) => Math.round(v * 10 ** digits) / 10 ** digits;
/** The numbers the right answer of a question carries (what a claim compares). */
export function answerOf(G, n) {
  if (G.kind === 'law') return [...COEFS[BALL.coef], EXPS[BALL.exp], n.r];
  if (G.kind === 'exact') return [Math.round(volOf(n.P[0]).k)];
  if (G.kind === 'approx') return [Math.round(roundTo(shownOf(n), n.digits) * 10 ** n.digits)];
  if (G.kind === 'parts') return n.P.map((p) => SHAPES.indexOf(p.s));
  if (G.kind === 'total') return [n.P[1].hole ? 1 : 0, Math.round(totalOf(n.P).k)];
  return [];
}
/**
 * What a launch gives: `ok`, `why` (what is off in HIS answer), `values` (his numbers, as `answerOf` orders them),
 * `said` (the litres he announces: his mark on the jar) and `level` (the litres the jar receives).
 */
export function outcomeOf(G, n, his, seen = []) {
  if (G.kind === 'dip') {
    const again = seen.includes(his.r);
    return { ok: !again, why: again ? 'seen' : null, values: [his.r], said: null, level: ballOf(his.r), r: his.r };
  }
  if (G.kind === 'law') {
    const [a, b] = COEFS[his.coef];
    const e = EXPS[his.exp];
    const base = baseOf(n, his);
    const law = his.coef === BALL.coef && his.exp === BALL.exp;
    const ok = law && base === n.r;
    return {
      ok,
      why: ok ? null : law ? 'diam' : 'value',
      values: [a, b, e, base],
      said: (a / b) * Math.PI * base ** e,
      level: ballOf(n.r),
    };
  }
  if (G.kind === 'exact') {
    const p = n.P[0];
    const k = Math.round(volOf(p).k);
    const ok = his.k === k;
    let why = ok ? null : 'value';
    if (!ok && n.diam && his.k === Math.round(volOf({ ...p, r: 2 * p.r }).k)) why = 'diam';
    else if (!ok && p.s === 'half' && his.k === 2 * k) why = 'whole';
    else if (!ok && p.s === 'cone' && his.k === 3 * k) why = 'third';
    return { ok, why, values: [his.k], said: his.k * Math.PI, level: k * Math.PI };
  }
  if (G.kind === 'approx') {
    const value = shownOf(n);
    const said = his.u + (n.digits ? his.t / 10 : 0);
    const right = roundTo(value, n.digits);
    const ok = Math.abs(said - right) < EPS;
    const chopped = Math.abs(said - cut(value, n.digits)) < EPS;
    return {
      ok,
      why: ok ? null : chopped ? 'cut' : 'value',
      values: [Math.round(said * 10 ** n.digits)],
      said,
      value,
      lo: cut(value, n.digits),
      hi: cut(value, n.digits) + 10 ** -n.digits,
      level: null,
    };
  }
  if (G.kind === 'parts') {
    const names = n.P.map((_, i) => his[`p${i}`]);
    const at = n.P.findIndex((p, i) => names[i] !== SHAPES.indexOf(p.s));
    return { ok: at < 0, why: at < 0 ? null : 'name', at, values: names, said: null, level: null };
  }
  const truth = totalOf(n.P);
  const op = n.P[1].hole ? 1 : 0;
  const k = Math.round(truth.k);
  const ok = his.op === op && his.k === k;
  return {
    ok,
    why: ok ? null : his.op !== op ? 'op' : 'value',
    values: [his.op, his.k],
    said: litres({ k: his.k, pi: truth.pi }),
    level: litres(truth),
  };
}
/** The calculation HE composed, as the calculator's screen writes it. */
function calcTex(G, n, his, o) {
  if (G.kind === 'law')
    return `${coefTex(COEFS[his.coef])} \\times \\pi \\times ${baseOf(n, his)}^${EXPS[his.exp]} \\approx ${L(o.said)}`;
  const pi = G.kind === 'exact' ? true : totalOf(n.P).pi;
  return pi ? `${his.k} \\times \\pi \\approx ${L(o.said)}` : `V = ${L(o.said, 0)}`;
}
/**
 * The FILM of a launch, frame after frame: `calc` (the calculator's screen), `mark` (his volume on the jar), `down`
 * (the solid is in the basin), `pour` (the water he pushed out is in the jar), `apart` (how many pieces are taken
 * apart) with `pass` (was HIS name of the last one right), `zoom` (the ruler of a rounding).
 */
export function playOf(G, n, his, o) {
  if (G.kind === 'dip') return o.ok ? [{ down: true }, { down: true, pour: true }] : [];
  if (G.kind === 'approx') return [{ zoom: true }];
  if (G.kind === 'parts') {
    const frames = [];
    const last = o.ok ? n.P.length - 1 : o.at;
    for (let i = 0; i <= last; i += 1) frames.push({ apart: i + 1, pass: o.ok || i < o.at });
    return frames;
  }
  const calc = calcTex(G, n, his, o);
  return [
    { calc },
    { calc, mark: true },
    { calc, mark: true, down: true },
    { calc, mark: true, down: true, pour: true },
  ];
}
/** The handles that win a question. */
export function winOf(G, n, seen = []) {
  if (G.kind === 'dip') {
    const [lo, hi] = rangeOf(G, 'r');
    for (let r = lo; r <= hi; r += 1) if (!seen.includes(r)) return { r };
    return { r: lo };
  }
  if (G.kind === 'law') return n.diam ? { ...BALL, base: 0 } : { ...BALL };
  if (G.kind === 'exact') return { k: answerOf(G, n)[0] };
  if (G.kind === 'approx') {
    const [scaled] = answerOf(G, n);
    return n.digits ? { u: Math.floor(scaled / 10), t: scaled % 10 } : { u: scaled };
  }
  if (G.kind === 'parts') return Object.fromEntries(n.P.map((p, i) => [`p${i}`, SHAPES.indexOf(p.s)]));
  const [op, k] = answerOf(G, n);
  return { op, k };
}

// ───────────────────────── the words ─────────────────────────
const hisName = (i) => (i < 0 ? '\\ldots' : T(SHAPE_NAMES[i]));
const hisK = (k) => (k ? String(k) : '\\ldots');
const partsTex = (n, his) =>
  n.P.map((p, i) => `${p.hole ? '-' : i ? '+' : ''} ${hisName(his[`p${i}`])}`)
    .join(' ')
    .trim();
/** The formula line while he sets his handles. */
export function askTex(G, n, his) {
  if (G.kind === 'dip') return `r = ${his.r}${T(`${NB}dm`)} \\qquad V = \\,?`;
  if (G.kind === 'law') {
    const c = his.coef < 0 ? '\\ldots' : coefTex(COEFS[his.coef]);
    const e = his.exp < 0 ? '{\\ldots}' : EXPS[his.exp];
    const b = !n.diam ? 'r' : his.base < 0 ? '\\ldots' : baseOf(n, his);
    return `V = ${c} \\times \\pi \\times ${b}^${e}`;
  }
  if (G.kind === 'exact') return `V = ${hisK(his.k)}\\,\\pi${T(`${NB}L`)}`;
  if (G.kind === 'approx') {
    const said = `${his.u}${n.digits ? `{,}${his.t}` : ''}`;
    return `${n.k}\\pi \\approx ${his.u || his.t ? said : '\\ldots'}${T(`${NB}L`)}`;
  }
  if (G.kind === 'parts') return partsTex(n, his);
  const { pi } = totalOf(n.P);
  const op = his.op < 0 ? '\\;\\ldots\\;' : his.op ? '-' : '+';
  return `V = V_1 ${op} V_2 = ${hisK(his.k)}${pi ? '\\,\\pi' : ''}${T(`${NB}L`)}`;
}
/** His volume beside what the jar receives: above it, or under it (the measure itself is never written). */
const sideTex = (o) => (o.said > o.level ? '>' : '<');
const sideWords = (o) => (o.said > o.level ? 'moins' : 'plus');
/** The formula line once a launch is played. */
export function holdTex(G, n, o, his) {
  if (G.kind === 'dip') return `r = ${o.r}${T(`${NB}dm`)} \\qquad V \\approx ${L(o.level)}`;
  if (G.kind === 'law') {
    const mine = `${coefTex(COEFS[his.coef])} \\times \\pi \\times ${baseOf(n, his)}^${EXPS[his.exp]} \\approx ${L(o.said)}`;
    return o.ok ? `V = \\dfrac{4}{3} \\times \\pi \\times r^3` : `${mine} \\; ${sideTex(o)} \\; ${T('éprouvette')}`;
  }
  if (G.kind === 'approx') {
    const said = dec(o.said, n.digits);
    return `${n.k}\\pi = ${dec(cut(o.value, 4), 4)}\\ldots ${o.ok ? '\\approx' : '\\quad'} ${said}${T(`${NB}L`)}`;
  }
  if (G.kind === 'parts') return partsTex(n, his);
  const pi = G.kind === 'exact' ? true : totalOf(n.P).pi;
  const mine = `${exactTex(his.k, pi)}${pi ? ` \\approx ${L(o.said)}` : ''}`;
  return o.ok ? `V = ${mine}` : `${mine} \\; ${sideTex(o)} \\; ${T('éprouvette')}`;
}
/** The row a launch leaves in his table. */
export function rowTex(G, n, o, his) {
  if (G.kind === 'dip')
    return `r = ${o.r} :\\ V \\approx ${dec(o.level)} \\quad V \\div r^3 \\approx ${dec(o.level / o.r ** 3, 2)}`;
  if (G.kind === 'law')
    return `${coefTex(COEFS[his.coef], 't')} \\times \\pi \\times ${baseOf(n, his)}^${EXPS[his.exp]} \\approx ${dec(o.said)}`;
  if (G.kind === 'approx') return `${n.k}\\pi \\approx ${dec(o.said, n.digits)}`;
  if (G.kind === 'parts') return partsTex(n, his);
  const pi = G.kind === 'exact' ? true : totalOf(n.P).pi;
  const head = G.kind === 'total' ? `V_1 ${his.op ? '-' : '+'} V_2 = ` : 'V = ';
  return `${head}${dec(his.k, 0)}${pi ? '\\pi' : ''}`;
}
const M = (s) => `$${s}$`;
const litresText = (v, n = 1) => `${M(dec(v, n))}${NB}L`;
/** What the host says after a launch: HIS numbers and what the jar received, never the answer he missed. */
export function runWords(S, G, n, o, his) {
  if (G.kind === 'dip') {
    if (!o.ok) return `Tu as déjà plongé un ballon de rayon ${M(o.r)}${NB}dm. Change le rayon.`;
    return `Rayon ${M(o.r)}${NB}dm${NB}: le ballon chasse environ ${litresText(o.level)} d’eau. Divisé par ${M(`${o.r}^3 = ${o.r ** 3}`)}, cela fait environ ${M(dec(o.level / o.r ** 3, 2))}.`;
  }
  if (G.kind === 'law') {
    if (o.ok)
      return `Ta formule annonce environ ${litresText(o.said)}, et l’éprouvette les reçoit${NB}: le volume d’une boule de rayon ${M('r')} est ${M('\\dfrac{4}{3} \\times \\pi \\times r^3')}.`;
    if (o.why === 'diam')
      return `Tu as calculé avec ${M(2 * n.r)}${NB}: c’est le diamètre du ballon. La formule demande le rayon.`;
    return `Pour ce ballon, ta formule annonce environ ${litresText(o.said)}${NB}; l’éprouvette en reçoit ${sideWords(o)}.`;
  }
  if (G.kind === 'approx') {
    const how = n.digits ? 'au dixième' : 'à l’unité';
    if (o.ok)
      return `${M(`${n.k}\\pi`)} arrondi ${how}${NB}: ${litresText(o.said, n.digits)}. Le chiffre suivant a décidé.`;
    if (o.why === 'cut')
      return `Tu as coupé l’affichage sans regarder le chiffre suivant${NB}: c’est lui qui décide si l’on arrondit au-dessus.`;
    return `${M(dec(o.said, n.digits))} n’est pas l’arrondi ${how} de ce que montre la calculatrice. Regarde le chiffre qui suit celui que tu gardes.`;
  }
  if (G.kind === 'parts') {
    if (o.ok) {
      const names = n.P.map((p) => `${p.hole ? 'creusé par ' : ''}${ARTICLE[SHAPES.indexOf(p.s)]}`);
      return `Démonté${NB}: ${names.join(', ')}. Chaque partie est un solide dont tu connais le volume.`;
    }
    const mine = his[`p${o.at}`];
    return `${placeOf(n.P, o.at)} n’est pas ${ARTICLE[mine]}${NB}: ${TRAIT[mine]}.`;
  }
  const pi = G.kind === 'exact' ? true : totalOf(n.P).pi;
  const mine = `${M(`${dec(his.k, 0)}${pi ? '\\pi' : ''}`)}${NB}L`;
  const about = pi ? `, soit environ ${litresText(o.said)}` : '';
  if (o.ok) {
    if (G.kind === 'exact')
      return `${mine}${about}${NB}: c’est ce que reçoit l’éprouvette. ${M(`${his.k}\\pi`)} est la valeur exacte.`;
    return `${mine}${about}${NB}: c’est ce que reçoit l’éprouvette. ${n.P[1].hole ? 'Le volume du creux se retranche.' : 'Les deux volumes s’ajoutent.'}`;
  }
  if (o.why === 'diam')
    return `Tu as calculé avec ${M(2 * n.P[0].r)}${NB}: c’est le diamètre. La formule demande le rayon.`;
  if (o.why === 'whole') return `Tu annonces le volume d’une boule entière${NB}: ce solide n’en est que la moitié.`;
  if (o.why === 'third')
    return `Tu annonces le volume d’un cylindre de même base et de même hauteur${NB}: un cône tient dedans, il est plus petit.`;
  if (o.why === 'op')
    return n.P[1].hole
      ? `Tu as ajouté le volume du creux${NB}: là où le solide est creusé, il n’y a pas de matière.`
      : `Tu as retranché un volume${NB}: ici les deux parties sont pleines, l’une posée sur l’autre.`;
  return `Tu annonces ${mine}${about}${NB}; l’éprouvette en reçoit ${sideWords(o)}.`;
}

export function addRow(rows, row) {
  const next = [...rows, row];
  return next.length > 6 ? next.slice(next.length - 6) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;

// ───────────────────────── the check of a place ─────────────────────────
const fail = (why) => {
  throw new Error(`solid: ${why}`);
};
function checkPiece(p, where) {
  if (!SHAPES.includes(p?.s)) fail(`${where}: a piece that exists (${p?.s})`);
  const round = ROUND.includes(p.s);
  if (round && !isInt(p.r, 1, 9)) fail(`${where}: a radius from 1 to 9 dm`);
  if (!round && !(isInt(p.a, 1, 12) && isInt(p.b, 1, 12))) fail(`${where}: a base of whole sides`);
  if (!['ball', 'half'].includes(p.s) && !isInt(p.h, 1, 12)) fail(`${where}: a whole height`);
}
export function checkSolid(spec) {
  if (!spec?.goals?.length) fail('a place has goals');
  const S = { host: 'Le maître-nageur', ...spec, goals: [...spec.goals] };
  S.goals.forEach((G0, g) => {
    if (!KINDS.includes(G0.kind)) fail(`goal ${g}: kind « ${G0.kind} »`);
    // a `dip` asks nothing: its one « question » is the ball he sets himself
    const G = G0.kind === 'dip' ? { pool: [{}], ...G0 } : G0;
    S.goals[g] = G;
    if (G.battery !== undefined && !isInt(G.battery, 1, 8)) fail(`goal ${g}: a battery has 1 to 8 cells`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals another question after a miss`);
    if (new Set(G.pool.map((n) => JSON.stringify(n))).size !== G.pool.length)
      fail(`goal ${g}: a question is dealt once`);
    if (G.kind === 'dip') {
      const [lo, hi] = rangeOf(G, 'r');
      if (!isInt(lo, 1, 9) || !isInt(hi, lo, 9)) fail(`goal ${g}: radii from 1 to 9 dm`);
      if ((G.need ?? 1) > hi - lo + 1) fail(`goal ${g}: more radii asked than the range holds`);
      return;
    }
    if (G.shapes && !G.shapes.every((s) => isInt(s, 0, SHAPES.length - 1))) fail(`goal ${g}: shapes that exist`);
    G.pool.forEach((n, i) => {
      const where = `goal ${g}, question ${i}`;
      if (G.kind === 'law') {
        if (!isInt(n.r, 2, 9)) fail(`${where}: a radius from 2 to 9 dm`);
        // no other formula he can compose gives this ball's volume
        const bases = n.diam ? [n.r, 2 * n.r] : [n.r];
        const same = bases
          .flatMap((base) => COEFS.flatMap(([a, b]) => EXPS.map((e) => (a / b) * base ** e)))
          .filter((v) => Math.abs(v - (4 / 3) * n.r ** 3) < EPS);
        if (same.length !== 1) fail(`${where}: ONE formula gives this ball's volume`);
        return;
      }
      if (G.kind === 'approx') {
        if (!isInt(n.k, 1, 999) || ![0, 1].includes(n.digits)) fail(`${where}: k from 1 to 999, the unit or the tenth`);
        const scaled = shownOf(n) * 10 ** n.digits;
        if (Math.abs(scaled - Math.floor(scaled) - 0.5) < 0.03) fail(`${where}: a value that is not half-way`);
        if (shownOf(n) >= 9999) fail(`${where}: a value his handle can write`);
        return;
      }
      if (!Array.isArray(n.P)) fail(`${where}: a solid (P)`);
      n.P.forEach((p, j) => checkPiece(p, `${where}, piece ${j}`));
      if (n.P[0].hole) fail(`${where}: the first piece is full`);
      if (G.kind === 'exact') {
        const p = n.P[0];
        if (n.P.length !== 1 || !ROUND.includes(p.s)) fail(`${where}: ONE round solid`);
        if (!whole(volOf(p).k)) fail(`${where}: a volume that is a whole number of π (${volOf(p).k})`);
        if (volOf(p).k > 9999) fail(`${where}: a volume his handle can write`);
        if (n.diam && !['ball', 'half'].includes(p.s)) fail(`${where}: a diameter is given for a ball or a half-ball`);
        return;
      }
      if (G.kind === 'parts') {
        if (!isInt(n.P.length, 2, 3)) fail(`${where}: two or three pieces`);
        if (!n.P.every((p) => shapesOf(G).includes(SHAPES.indexOf(p.s)))) fail(`${where}: pieces he can name`);
        return;
      }
      if (n.P.length !== 2) fail(`${where}: two pieces`);
      if (new Set(n.P.map((p) => volOf(p).pi)).size !== 1) fail(`${where}: two round pieces, or two straight ones`);
      const total = totalOf(n.P);
      if (!n.P.every((p) => whole(volOf(p).k)))
        fail(`${where}: each piece is a whole number${total.pi ? ' of π' : ''}`);
      if (total.k <= 0 || total.k > 9999) fail(`${where}: a volume his handle can write (${total.k})`);
    });
  });
  return S;
}
