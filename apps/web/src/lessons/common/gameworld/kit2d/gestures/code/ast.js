/**
 * KIT2D GESTURES — code/ast.js: A PROGRAMME OF BLOCKS AS A TREE (GESTURE_LIBRARY_DESIGN.md §6.9 « h.blocks »: « a tree,
 * never pixels »). PURE: no DOM, no clock, no chance. It names no lesson and no world: the BLOCKS a lesson offers are its
 * palette (`specs`, below); their meaning is the interpreter's ops (`code/interp.js`).
 *
 * A BLOCK is a plain object, never mutated (every edit returns a new tree):
 *   { op, args?: [Arg], body?: [Block], else?: [Block], name?: string }
 *     op 'call' + name     a call of a custom block (« mes blocs »): args are its inputs, in the order of its params
 *     body / else          the mouths of a C-block (« répéter », « si … alors … sinon »)
 *   Arg = number | string | Expr | { ref: 'côté' } (an input of the custom block being run) | { var: 'score' } (a
 *         variable) | null (an empty slot)
 *   Expr = { op: '+' | '-' | '*' | '/' | '>' | '<' | '=' | 'and' | 'or' | 'not' | 'random' | …, args: [Arg] }
 * A SCRIPT is a list of blocks; a programme's custom blocks are DEFINITIONS { name, params: [string], body: [Block] }.
 *
 * A PATH names a block in a script: [i] at the top, [i, 'body', j] inside a mouth, [i, 'else', j] in « sinon ». A PLACE
 * to insert is { list: path-of-the-list (a path ending on 'body'/'else', or [] for the top), index }.
 *
 *   same(a, b, eps)            two blocks equal BLOCK FOR BLOCK AND NUMBER FOR NUMBER (numbers within eps) — never
 *                              « the same drawing »: that is the world's to show (risk 5 of the robot's design)
 *   sameList(a, b, eps)        two scripts equal block for block
 *   count(list)                how many blocks, every mouth counted, the C-block itself counted once
 *   walk(list, fn)             fn(block, path) for every block, depth first, in reading order
 *   getAt(list, path)          the block at a path (undefined when none)
 *   insertAt(list, place, b)   a new script with `b` (a block or a list of blocks) inserted
 *   removeAt(list, path)       → { list, block } the script without the block at `path`, and that block
 *   replaceAt(list, path, b)   a new script with the block at `path` replaced
 *   setArg(list, path, i, v)   a new script with the i-th arg of the block at `path` set to v
 *   cut(list, seams)           the pieces of a RIBBON cut after the blocks numbered by `seams` (1-based: a seam k is
 *                              between block k and block k + 1); seams outside 1 … n − 1 are ignored
 *   seamsOf(pieces)            the seams that give these pieces back (the inverse of cut)
 *   distinct(pieces, eps)      → { cards: [piece], calls: [card index per piece] } the twins stacked: one card for
 *                              pieces equal block for block (the first met), the main programme as card indices
 *   rebuild(cards, calls)      the ribbon rebuilt from the cards and the main programme (the pieces end to end)
 *   define(stack, name, params) a definition { name, params, body }
 *   call(name, args)           a call block { op: 'call', name, args }
 *   numbersOf(list)            [{ path, i, value }] every number written in an arg, in reading order (an input pulled
 *                              out of a block is one of these)
 *   toInput(def, path, i, param) → { def, value } the definition whose arg i at `path` becomes the input `param` (added
 *                              to its params if new); `value`: the number that was written there
 *   wrap(list, op, args)       a C-block holding the whole list in its mouth
 *   expand(list, defs)         the script with every call replaced by its definition's body, inputs substituted
 *                              (refs bound to the call's args); an unknown call is kept as it is
 *   specOf(specs, block)       the palette entry of a block ({ op } or, for a call, { op: 'call:<name>' } then 'call')
 *   wordsOf(block, specs, o)   the block read as words: [{ text } | { arg: i, value, kind }] (o.short: the short form)
 *   textOf(block, specs, o)    the same as one French string (numbers with a comma, « ☐ » for an empty slot)
 *   fmt(v)                     a number written the French way (3.5 → '3,5'), a ref / var by its name
 *
 * A PALETTE ENTRY (`specs[op]`): { op, cat, shape: 'stack' | 'c' | 'cc' | 'hat' | 'cap' | 'reporter' | 'boolean',
 *   words: [string | { arg: i, kind: 'num' | 'text' | 'bool' | 'menu' }], short?: same (a narrow form, e.g. a ribbon) }
 * `cat` is Scratch's family: 'motion' 'pen' 'control' 'custom' 'variables' 'events' 'operators' 'sensing' 'looks'.
 * SPECS below is the French Scratch 3 wording of the blocks the 3e programmes use; a lesson may add or override entries.
 */

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

/** Two args equal (numbers within eps, refs and vars by name, expressions deeply). */
function sameArg(a, b, eps) {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= eps;
  if (!isObj(a) || !isObj(b)) return a === b;
  if ('ref' in a || 'ref' in b) return a.ref === b.ref;
  if ('var' in a || 'var' in b) return a.var === b.var;
  return same(a, b, eps);
}

/** Two blocks equal block for block and number for number. */
export function same(a, b, eps = 1e-9) {
  if (!isObj(a) || !isObj(b)) return a === b;
  if (a.op !== b.op || (a.name ?? null) !== (b.name ?? null)) return false;
  const aa = a.args ?? [];
  const ba = b.args ?? [];
  if (aa.length !== ba.length || !aa.every((x, i) => sameArg(x, ba[i], eps))) return false;
  return sameList(a.body ?? null, b.body ?? null, eps) && sameList(a.else ?? null, b.else ?? null, eps);
}

/** Two scripts equal block for block. */
export function sameList(a, b, eps = 1e-9) {
  if (a === null || b === null) return a === b;
  return a.length === b.length && a.every((x, i) => same(x, b[i], eps));
}

/** How many blocks (each mouth's blocks counted, the C-block itself once). */
export function count(list) {
  let n = 0;
  walk(list, () => {
    n += 1;
  });
  return n;
}

/** fn(block, path) for every block, in reading order. */
export function walk(list, fn, base = []) {
  (list ?? []).forEach((b, i) => {
    const p = [...base, i];
    fn(b, p);
    if (b.body) walk(b.body, fn, [...p, 'body']);
    if (b.else) walk(b.else, fn, [...p, 'else']);
  });
}

/** The block at a path. */
export function getAt(list, path) {
  let cur = list;
  let block;
  for (const step of path) {
    if (typeof step === 'number') {
      block = cur?.[step];
      cur = block;
    } else cur = cur?.[step];
  }
  return block;
}

/** A copy of `list` where the list at `listPath` is replaced by fn(thatList). */
function editList(list, listPath, fn) {
  if (listPath.length === 0) return fn(list);
  const [i, key, ...rest] = listPath;
  return list.map((b, k) => (k === i ? { ...b, [key]: editList(b[key] ?? [], rest, fn) } : b));
}

/** A new script with `b` (a block or blocks) inserted at the place { list, index }. */
export function insertAt(list, { list: lp = [], index }, b) {
  const add = Array.isArray(b) ? b : [b];
  return editList(list, lp, (l) => [...l.slice(0, index), ...add, ...l.slice(index)]);
}

/** → { list, block }: the script without the block at `path`. */
export function removeAt(list, path) {
  const block = getAt(list, path);
  const lp = path.slice(0, -1);
  const i = path[path.length - 1];
  return { list: editList(list, lp, (l) => l.filter((_, k) => k !== i)), block };
}

/** A new script with the block at `path` replaced by `b`. */
function replaceAt(list, path, b) {
  const lp = path.slice(0, -1);
  const i = path[path.length - 1];
  return editList(list, lp, (l) => l.map((x, k) => (k === i ? b : x)));
}

/** A new script with the i-th arg of the block at `path` set to v. */
export function setArg(list, path, i, v) {
  const b = getAt(list, path);
  const args = [...(b.args ?? [])];
  args[i] = v;
  return replaceAt(list, path, { ...b, args });
}

// ───────────────────────── a ribbon cut in pieces ─────────────────────────

/** The seams kept: whole numbers 1 … n − 1, sorted, once each. */
const cleanSeams = (seams, n) =>
  [...new Set(seams)].filter((k) => Number.isInteger(k) && k >= 1 && k <= n - 1).sort((a, b) => a - b);

/** The pieces of a ribbon cut after the blocks numbered by `seams` (1-based). */
export function cut(list, seams) {
  const s = cleanSeams(seams, list.length);
  const pieces = [];
  let from = 0;
  for (const k of [...s, list.length]) {
    pieces.push(list.slice(from, k));
    from = k;
  }
  return pieces;
}

/** The seams that give these pieces back. */
export function seamsOf(pieces) {
  const out = [];
  let k = 0;
  pieces.slice(0, -1).forEach((p) => {
    k += p.length;
    out.push(k);
  });
  return out;
}

/** The twins stacked: one card per distinct piece, the main programme as card indices. */
export function distinct(pieces, eps = 1e-9) {
  const cards = [];
  const calls = pieces.map((p) => {
    const i = cards.findIndex((c) => sameList(c, p, eps));
    if (i >= 0) return i;
    cards.push(p);
    return cards.length - 1;
  });
  return { cards, calls };
}

/** The ribbon rebuilt from the cards and the main programme. */
export const rebuild = (cards, calls) => calls.flatMap((i) => cards[i]);

// ───────────────────────── custom blocks ─────────────────────────

export const define = (stack, name, params = []) => ({ name, params: [...params], body: stack });
export const call = (name, args = []) => ({ op: 'call', name, args: [...args] });

/** Every number written in an arg, in reading order. */
export function numbersOf(list) {
  const out = [];
  walk(list, (b, path) =>
    (b.args ?? []).forEach((a, i) => {
      if (typeof a === 'number') out.push({ path, i, value: a });
    }),
  );
  return out;
}

/** The definition whose arg i at `path` becomes the input `param`. */
export function toInput(def, path, i, param) {
  const b = getAt(def.body, path);
  const value = b?.args?.[i];
  const body = setArg(def.body, path, i, { ref: param });
  const params = def.params.includes(param) ? def.params : [...def.params, param];
  return { def: { ...def, params, body }, value };
}

/** A C-block holding the whole list in its mouth. */
export const wrap = (list, op = 'repeat', args = [null]) => ({ op, args: [...args], body: list });

/** An arg with the refs bound (`scope`: { name → value }). */
function bindArg(a, scope) {
  if (isObj(a) && 'ref' in a) return a.ref in scope ? scope[a.ref] : a;
  if (isObj(a) && a.op) return { ...a, args: (a.args ?? []).map((x) => bindArg(x, scope)) };
  return a;
}

/** The script with every call replaced by its definition's body, inputs substituted. */
export function expand(list, defs = {}, scope = {}, depth = 0) {
  if (depth > 32) throw new Error('expand: un bloc s’appelle lui-même sans fin');
  return list.flatMap((b) => {
    const bound = { ...b, args: (b.args ?? []).map((a) => bindArg(a, scope)) };
    if (b.op === 'call' && defs[b.name]) {
      const d = defs[b.name];
      const inner = Object.fromEntries(d.params.map((p, i) => [p, bound.args[i] ?? null]));
      return expand(d.body, defs, inner, depth + 1);
    }
    const out = { ...bound };
    if (b.body) out.body = expand(b.body, defs, scope, depth);
    if (b.else) out.else = expand(b.else, defs, scope, depth);
    return [out];
  });
}

// ───────────────────────── words ─────────────────────────

const N = (arg, kind = 'num') => ({ arg, kind });

/** The French Scratch 3 wording of the blocks the 3e programmes use (a lesson may add or override entries). */
export const SPECS = {
  // mouvement
  forward: { cat: 'motion', shape: 'stack', words: ['avancer de', N(0)], short: ['avancer', N(0)] },
  turnLeft: {
    cat: 'motion',
    shape: 'stack',
    words: ['tourner à gauche de', N(0), '°'],
    short: ['↺ gauche', N(0), '°'],
  },
  turnRight: {
    cat: 'motion',
    shape: 'stack',
    words: ['tourner à droite de', N(0), '°'],
    short: ['↻ droite', N(0), '°'],
  },
  goto: { cat: 'motion', shape: 'stack', words: ['aller à x :', N(0), 'y :', N(1)] },
  glide: { cat: 'motion', shape: 'stack', words: ['glisser en', N(0), 's à x :', N(1), 'y :', N(2)] },
  setX: { cat: 'motion', shape: 'stack', words: ['donner la valeur', N(0), 'à x'] },
  changeY: { cat: 'motion', shape: 'stack', words: ['ajouter', N(0), 'à y'] },
  pointTo: { cat: 'motion', shape: 'stack', words: ['s’orienter à', N(0), '°'] },
  // stylo
  penDown: { cat: 'pen', shape: 'stack', words: ['stylo en position d’écriture'], short: ['stylo baissé'] },
  penUp: { cat: 'pen', shape: 'stack', words: ['relever le stylo'], short: ['stylo relevé'] },
  clear: { cat: 'pen', shape: 'stack', words: ['effacer tout'] },
  // contrôle
  repeat: { cat: 'control', shape: 'c', words: ['répéter', N(0), 'fois'] },
  forever: { cat: 'control', shape: 'c', words: ['répéter indéfiniment'] },
  until: { cat: 'control', shape: 'c', words: ['répéter jusqu’à', N(0, 'bool')] },
  if: { cat: 'control', shape: 'c', words: ['si', N(0, 'bool'), 'alors'] },
  ifElse: { cat: 'control', shape: 'cc', words: ['si', N(0, 'bool'), 'alors'], elseWords: ['sinon'] },
  wait: { cat: 'control', shape: 'stack', words: ['attendre', N(0), 'secondes'] },
  waitUntil: { cat: 'control', shape: 'stack', words: ['attendre jusqu’à ce que', N(0, 'bool')] },
  stop: { cat: 'control', shape: 'cap', words: ['stop', N(0, 'menu')] },
  // variables
  set: { cat: 'variables', shape: 'stack', words: ['mettre', N(0, 'menu'), 'à', N(1)] },
  change: { cat: 'variables', shape: 'stack', words: ['ajouter', N(1), 'à', N(0, 'menu')] },
  // événements
  whenFlag: { cat: 'events', shape: 'hat', words: ['quand le drapeau est cliqué'] },
  whenKey: { cat: 'events', shape: 'hat', words: ['quand la touche', N(0, 'menu'), 'est pressée'] },
  whenReceive: { cat: 'events', shape: 'hat', words: ['quand je reçois', N(0, 'menu')] },
  broadcast: { cat: 'events', shape: 'stack', words: ['envoyer à tous', N(0, 'menu')] },
  // opérateurs
  '+': { cat: 'operators', shape: 'reporter', words: [N(0), '+', N(1)] },
  '-': { cat: 'operators', shape: 'reporter', words: [N(0), '−', N(1)] },
  '*': { cat: 'operators', shape: 'reporter', words: [N(0), '×', N(1)] },
  '/': { cat: 'operators', shape: 'reporter', words: [N(0), '÷', N(1)] },
  '>': { cat: 'operators', shape: 'boolean', words: [N(0), '>', N(1)] },
  '<': { cat: 'operators', shape: 'boolean', words: [N(0), '<', N(1)] },
  '=': { cat: 'operators', shape: 'boolean', words: [N(0), '=', N(1)] },
  and: { cat: 'operators', shape: 'boolean', words: [N(0, 'bool'), 'et', N(1, 'bool')] },
  or: { cat: 'operators', shape: 'boolean', words: [N(0, 'bool'), 'ou', N(1, 'bool')] },
  not: { cat: 'operators', shape: 'boolean', words: ['non', N(0, 'bool')] },
  random: { cat: 'operators', shape: 'reporter', words: ['nombre aléatoire entre', N(0), 'et', N(1)] },
  // capteurs
  touching: { cat: 'sensing', shape: 'boolean', words: ['touche le', N(0, 'menu'), '?'] },
  // apparence
  say: { cat: 'looks', shape: 'stack', words: ['dire', N(0, 'text')] },
  // mes blocs: a call and a definition's hat
  call: { cat: 'custom', shape: 'stack', words: [] },
  define: { cat: 'custom', shape: 'hat', words: ['définir'] },
};

/** The palette entry of a block. */
export function specOf(specs, block) {
  if (block.op === 'call') return specs[`call:${block.name}`] ?? specs.call ?? SPECS.call;
  return specs[block.op] ?? SPECS[block.op];
}

/** A number written the French way; a ref / var by its name; an empty slot « ☐ ». */
export function fmt(v) {
  if (v === null || v === undefined) return '☐';
  if (typeof v === 'number') {
    const t = Math.round(v * 1e6) / 1e6;
    return String(t).replace('-', '−').replace('.', ',');
  }
  if (isObj(v) && 'ref' in v) return v.ref;
  if (isObj(v) && 'var' in v) return v.var;
  return String(v);
}

/** The block read as words: [{ text } | { arg, value, kind }]. A call reads « name (inputs) ». */
export function wordsOf(block, specs = SPECS, { short = false } = {}) {
  if (block.op === 'call' && !specs[`call:${block.name}`]) {
    const out = [{ text: block.name }];
    (block.args ?? []).forEach((value, arg) => out.push({ arg, value, kind: 'num' }));
    return out;
  }
  const sp = specOf(specs, block);
  if (!sp) return [{ text: block.op }];
  const list = (short && sp.short) || sp.words;
  return list.map((w) =>
    typeof w === 'string' ? { text: w } : { arg: w.arg, value: block.args?.[w.arg] ?? null, kind: w.kind },
  );
}

/** The block as one French string. An arg that is an expression reads its own words in brackets. */
export function textOf(block, specs = SPECS, o = {}) {
  const parts = wordsOf(block, specs, o).map((w) => {
    if ('text' in w) return w.text;
    if (isObj(w.value) && w.value.op) return `(${textOf(w.value, specs, o)})`;
    return fmt(w.value);
  });
  let s = parts.join(' ').replace(/ °/g, '°').replace(/ \?/g, ' ?');
  if (block.op === 'call' && !specs[`call:${block.name}`] && block.args?.length)
    s = `${block.name} (${block.args.map((a) => fmt(a)).join(' ; ')})`;
  return s;
}
