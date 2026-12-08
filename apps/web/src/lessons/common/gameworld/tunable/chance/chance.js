/**
 * THE SCENE KIND `chance` — PURE (no React, no DOM): a stand of the school fair where ONE thing is drawn at random —
 * a WHEEL that is spun once (`skin: 'wheel'`), or a duck fished in a POND (`skin: 'pond'`). The thing drawn is one of
 * the equal PARTS of the wheel, or one of the ducks: `PARTS` is the list of their colours (indices of `NAMES`), in the
 * order of the wheel. On a wheel, neighbours of the same colour are ONE sector until the wheel is cut (`merged`): the
 * rim keeps a tick at every equal part.
 *
 * Whatever he announces is played, and the right number is never said after a miss:
 *   `list`      `[PARTS]`: the number of outcomes of the wheel (its colours). Each colour is flagged up to his number.
 *   `fair`      `[PARTS]`: the number of outcomes AND whether they have the same chances. The wheel is cut in its
 *               equal parts and every colour is given its number of parts.
 *   `chance`    `[PARTS, EVENT]`: the probability of an event (colours): his favourable outcomes are ticked, then his
 *               possible outcomes are counted.
 *   `contrary`  `[PARTS, EVENT]`: the probability of the CONTRARY event, the event's being given: on the board, the
 *               parts of the event then HIS parts are laid along one turn of the wheel.
 * `checkChance(spec)` THROWS on data the scene cannot play.
 */
const NB = ' ';
const KINDS = ['list', 'fair', 'chance', 'contrary'];
/** The colours of a part or of a duck; `blanc` is a part that carries nothing, `étoile` a part that carries a star. */
export const NAMES = ['rouge', 'bleu', 'vert', 'jaune', 'violet', 'rose', 'blanc', 'étoile'];
export const STAR = 7;
/** The greatest number a handle takes. */
const TOP = 30;
const T = (s) => `\\text{${s}}`;
const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** A fraction in a formula; `short`: its irreducible writing when it has one that differs. */
const frac = (a, n) => `\\dfrac{${a}}{${n}}`;
const short = (a, n) => (gcd(a, n) > 1 ? frac(a / gcd(a, n), n / gcd(a, n)) : null);

/** The colours of a wheel or of a pond, in the order they are met. */
export const coloursOf = (parts) => [...new Set(parts)];
/** How many parts (or ducks) belong to an event. */
export const countOf = (parts, event) => parts.filter((c) => event.includes(c)).length;
/** [colour, its number of parts], in the order the colours are met. */
export const talliesOf = (parts) => coloursOf(parts).map((c) => [c, countOf(parts, [c])]);
/** Do the colours have the same chances? */
export const equalOf = (parts) => new Set(talliesOf(parts).map(([, k]) => k)).size === 1;
/** The sectors of a wheel that is not cut: [{ c, from, parts }] — neighbours of the same colour are one sector. */
export function runsOf(parts) {
  const n = parts.length;
  if (parts.every((c) => c === parts[0])) return [{ c: parts[0], from: 0, parts: n }];
  let s = 0;
  while (parts[(s - 1 + n) % n] === parts[s]) s += 1;
  const runs = [];
  for (let i = 0; i < n; ) {
    const from = (s + i) % n;
    let k = 1;
    while (i + k < n && parts[(s + i + k) % n] === parts[from]) k += 1;
    runs.push({ c: parts[from], from, parts: k });
    i += k;
  }
  return runs;
}

export function handlesOf(G) {
  if (G.kind === 'list') return ['n'];
  return G.kind === 'fair' ? ['n', 'e'] : ['a', 'n'];
}
export const rangeOf = (name) => (name === 'e' ? [0, 1] : [0, TOP]);
/** His word on the chances starts unsaid (−1); his numbers at 0. */
export const startHis = (G) => Object.fromEntries(handlesOf(G).map((h) => [h, h === 'e' ? -1 : 0]));
export function setHandle(his, name, v) {
  const [lo, hi] = rangeOf(name);
  const next = Math.max(lo, Math.min(hi, Math.round(v)));
  return next === his[name] ? his : { ...his, [name]: next };
}
/** A `fair` launch needs his word. */
export const mustChoose = (G, his) => G.kind === 'fair' && his.e < 0;

/** What a launch plays. `ok`; `why`: the part that does not hold; `side`: his number against it; `values`: a claim. */
export function outcomeOf(G, nums, his) {
  const parts = nums[0];
  if (G.kind === 'list' || G.kind === 'fair') {
    const have = coloursOf(parts).length;
    const list = { ok: his.n === have, side: Math.sign(his.n - have), have };
    if (G.kind === 'list') return { ...list, values: [his.n] };
    const equal = equalOf(parts);
    const said = (his.e === 1) === equal;
    return {
      ...list,
      ok: list.ok && said,
      why: list.ok ? (said ? null : 'fair') : 'list',
      equal,
      values: [his.n, his.e],
    };
  }
  const total = parts.length;
  const event = countOf(parts, nums[1]);
  if (G.kind === 'chance') {
    const why = his.a !== event ? 'fav' : his.n !== total ? 'total' : null;
    return {
      ok: !why,
      why,
      side: why === 'fav' ? Math.sign(his.a - event) : Math.sign(his.n - total),
      fav: event,
      total,
      values: [his.a, his.n],
    };
  }
  const rest = total - event;
  const why = his.n !== total ? 'total' : his.a !== rest ? 'rest' : null;
  return {
    ok: !why,
    why,
    side: why === 'total' ? Math.sign(his.n - total) : Math.sign(his.a - rest),
    event,
    total,
    values: [his.a, his.n],
  };
}

/**
 * THE FILM of a launch: the frames the scene shows one after the other.
 *   { marked: n — the colours flagged, in the order of the wheel; cut — the wheel shows its equal parts; tally — every
 *     colour is given its number of parts; ticked: n — the favourable parts (or ducks) ticked, in order; counted: n —
 *     the parts (or ducks) numbered; bar: { total, have, his } | null — one turn of the wheel on the board }
 */
export function playOf(G, nums, his, o) {
  const blank = { marked: 0, cut: false, tally: false, ticked: 0, counted: 0, bar: null };
  const frames = [];
  const push = (f) => frames.push({ ...blank, ...f });
  const half = (n) => Math.ceil(n / 2);
  if (G.kind === 'list' || G.kind === 'fair') {
    const upto = Math.min(his.n, o.have);
    for (let i = 1; i <= upto; i += 1) push({ marked: i });
    if (!upto) push({});
    if (G.kind === 'list' || o.why === 'list') return frames;
    push({ marked: o.have, cut: true });
    push({ marked: o.have, cut: true, tally: true });
    return frames;
  }
  if (G.kind === 'chance') {
    const cut = Boolean(G.merged);
    const ticked = Math.min(his.a, o.fav);
    if (cut) push({ cut });
    if (ticked > 1) push({ cut, ticked: half(ticked) });
    push({ cut, ticked });
    if (o.why === 'fav') return frames;
    const counted = Math.min(his.n, o.total);
    if (counted > 1) push({ cut, ticked, counted: half(counted) });
    push({ cut, ticked, counted });
    return frames;
  }
  if (o.why === 'total') {
    const counted = Math.min(his.n, o.total);
    if (counted > 1) push({ counted: half(counted) });
    push({ counted });
    return frames;
  }
  push({ bar: { total: o.total, have: o.event, his: 0 } });
  push({ bar: { total: o.total, have: o.event, his: his.a } });
  return frames;
}

/** « Démo ▸ »: the handles that win the question. */
export function winOf(G, nums) {
  const parts = nums[0];
  if (G.kind === 'list') return { n: coloursOf(parts).length };
  if (G.kind === 'fair') return { n: coloursOf(parts).length, e: equalOf(parts) ? 1 : 0 };
  const event = countOf(parts, nums[1]);
  return G.kind === 'chance' ? { a: event, n: parts.length } : { a: parts.length - event, n: parts.length };
}

// ───────────────────────── the words ─────────────────────────
/** An event inside a formula: « rouge », « rouge ou bleu », « étoile ». */
export const eventLabel = (event) => event.map((c) => NAMES[c]).join(' ou ');
/** Its contrary inside a formula: « pas rouge », « ni rouge ni bleu », « pas d’étoile ». */
export const notLabel = (event) =>
  event.length > 1
    ? event.map((c) => `ni ${NAMES[c]}`).join(' ')
    : event[0] === STAR
      ? 'pas d’étoile'
      : `pas ${NAMES[event[0]]}`;
const onWheel = (c) => (c === STAR ? 'une étoile' : `le ${NAMES[c]}`);
/** An event in a sentence: « le rouge ou le bleu », « une étoile » (a wheel); « un canard rouge ou bleu » (a pond). */
export const eventWords = (skin, event) =>
  skin === 'pond' ? `un canard ${eventLabel(event)}` : event.map(onWheel).join(' ou ');
const many = (n, one, more) => `$${n}$${NB}${n > 1 ? more : one}`;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const P = (label) => `p(${T(label)})`;
/** His word on the chances, as it is written: the plain words until the name is given (`named`). */
export const fairWord = (G, e) =>
  G.named ? (e === 1 ? 'équiprobables' : 'pas équiprobables') : e === 1 ? 'autant de chances' : 'pas autant de chances';

/** The formula line, on top, with HIS numbers. */
export function askTex(G, nums, his) {
  if (G.kind === 'list') return `${T('nombre d’issues')} = ${his.n}\\;?`;
  if (G.kind === 'fair')
    return `${his.n}${T(' issues')} \\qquad ${his.e < 0 ? T(`${fairWord(G, 1)} ?`) : T(fairWord(G, his.e))}`;
  const mine = frac(his.a, his.n || '?');
  if (G.kind === 'chance') return `${P(eventLabel(nums[1]))} = ${mine}`;
  const event = countOf(nums[0], nums[1]);
  return `${P(eventLabel(nums[1]))} = ${frac(event, nums[0].length)} \\qquad ${P(notLabel(nums[1]))} = ${mine}`;
}
/** The formula line once the launch is played. A miss writes HIS number against the stand, never the answer. */
export function holdTex(G, nums, o, his) {
  if (G.kind === 'list' || o.why === 'list')
    return o.side ? `${his.n} \\neq ${T('le nombre d’issues')}` : `${his.n}${T(' issues')}`;
  if (G.kind === 'fair') {
    const k = talliesOf(nums[0]).map(([, n]) => n);
    return o.equal ? k.join(' = ') : `${Math.max(...k)} \\neq ${Math.min(...k)}`;
  }
  if (o.why === 'fav') return `${his.a} \\neq ${T('les issues favorables')}`;
  if (o.why === 'total') return `${his.n} \\neq ${T('les issues possibles')}`;
  if (G.kind === 'chance') {
    const s = short(o.fav, o.total);
    return `${P(eventLabel(nums[1]))} = ${frac(o.fav, o.total)}${s ? ` = ${s}` : ''}`;
  }
  if (o.why === 'rest') return `${frac(o.event, o.total)} + ${frac(his.a, o.total)} \\neq 1`;
  return `${P(notLabel(nums[1]))} = 1 - ${frac(o.event, o.total)} = ${frac(his.a, o.total)}`;
}
/** A row of his table: what he announced. */
export function rowTex(G, nums, o, his) {
  if (G.kind === 'list') return `${his.n}${T(' issues')}`;
  if (G.kind === 'fair') return `${his.n}${T(' issues, ')}${T(fairWord(G, his.e))}`;
  const label = G.kind === 'chance' ? eventLabel(nums[1]) : notLabel(nums[1]);
  return `${P(label)} = ${frac(his.a, his.n || '?')}`;
}

function listWords(o, his) {
  if (!o.side)
    return `La roue peut s’arrêter sur $${o.have}$ couleurs${NB}: cette expérience a $${o.have}$ issues possibles.`;
  return o.side < 0
    ? `Tu annonces ${many(his.n, 'issue', 'issues')}, et la roue peut encore s’arrêter sur une couleur que tu n’as pas comptée.`
    : `Toutes les couleurs sont comptées avant d’arriver à $${his.n}$. Une issue est un résultat possible${NB}: ici, une couleur.`;
}
function fairWords(G, nums, o) {
  const tallies = talliesOf(nums[0]);
  if (o.equal) {
    const each = `${many(tallies[0][1], 'part', 'parts')} pour chaque couleur`;
    return o.ok
      ? `Coupée en parts égales, la roue montre ${each}${NB}: les $${o.have}$ issues ont toutes autant de chances${G.named ? ', elles sont équiprobables' : ''}.`
      : `Coupée en parts égales, la roue montre ${each}${NB}: aucune couleur n’est avantagée.`;
  }
  const top = tallies.reduce((a, b) => (b[1] > a[1] ? b : a));
  const low = tallies.reduce((a, b) => (b[1] < a[1] ? b : a));
  const both = `${many(top[1], 'part', 'parts')} pour ${onWheel(top[0])} et $${low[1]}$ pour ${onWheel(low[0])}`;
  return o.ok
    ? `Coupée en parts égales, la roue montre ${both}${NB}: ces issues n’ont pas autant de chances${G.named ? ', elles ne sont pas équiprobables' : ''}.`
    : `Coupée en parts égales, la roue montre ${both}. Regarde les traits du bord${NB}: ils marquent les parts égales.`;
}
/** What Zéro says of a launch. A miss says what the stand does with HIS number, never the answer. */
export function runWords(S, G, nums, o, his) {
  const N = S.noun;
  if (G.kind === 'list' || o.why === 'list') return listWords(o, his);
  if (G.kind === 'fair') return fairWords(G, nums, o);
  if (o.why === 'fav')
    return o.side < 0
      ? `Tu annonces ${many(his.a, 'issue favorable', 'issues favorables')}, et il en reste à cocher. ${cap(N.each)} compte pour une issue.`
      : `Toutes les issues favorables sont cochées avant d’arriver à $${his.a}$. Une issue favorable réalise l’événement.`;
  if (o.why === 'total') {
    if (G.kind === 'contrary')
      return `Tu annonces ${many(his.n, 'issue possible', 'issues possibles')}${NB}: ce n’est pas le nombre de ${N.many}. Un événement et son contraire se partagent les mêmes issues.`;
    return o.side < 0
      ? `Tes issues favorables tiennent. Mais tu annonces ${many(his.n, 'issue possible', 'issues possibles')}, et il reste des ${N.many} à compter.`
      : `Tes issues favorables tiennent. Mais ${N.counted} avant d’arriver à $${his.n}$.`;
  }
  if (G.kind === 'chance') {
    const s = short(o.fav, o.total);
    return `${cap(many(o.fav, 'issue favorable', 'issues favorables'))} sur $${o.total}$ issues possibles, qui ont toutes autant de chances${NB}: $${P(eventLabel(nums[1]))} = ${frac(o.fav, o.total)}$${s ? `, soit $${s}$` : ''}.`;
  }
  if (o.why === 'rest')
    return o.side < 0
      ? `Avec les ${many(o.event, N.one, N.many)} de l’événement, tes ${many(his.a, N.one, N.many)} ne font pas le tour de la roue${NB}: il reste de la place.`
      : `Avec les ${many(o.event, N.one, N.many)} de l’événement, tes ${many(his.a, N.one, N.many)} dépassent le tour de la roue.`;
  return `L’événement et son contraire se partagent toutes les issues${NB}: $${frac(o.event, o.total)} + ${frac(his.a, o.total)} = 1$. Donc $${P(notLabel(nums[1]))} = 1 - ${frac(o.event, o.total)} = ${frac(his.a, o.total)}$.`;
}

export function addRow(rows, row) {
  const next = [...rows, row];
  return next.length > 6 ? next.slice(next.length - 6) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;

const NOUNS = {
  wheel: { one: 'part', many: 'parts', counted: 'toutes les parts sont comptées', each: 'chaque part égale' },
  pond: { one: 'canard', many: 'canards', counted: 'tous les canards sont comptés', each: 'chaque canard' },
};
const fail = (why) => {
  throw new Error(`chance: ${why}`);
};
export function checkChance(spec) {
  if (!spec?.goals?.length) fail('a stand has goals');
  if (!NOUNS[spec.skin]) fail(`skin « ${spec.skin} »`);
  const S = { host: 'Nora, à la roue des couleurs', ...spec, noun: NOUNS[spec.skin] };
  const wheel = S.skin === 'wheel';
  S.goals.forEach((G, g) => {
    if (!KINDS.includes(G.kind)) fail(`goal ${g}: kind « ${G.kind} »`);
    if (!wheel && G.kind !== 'chance') fail(`goal ${g}: a pond plays « chance » only`);
    if (!wheel && G.merged) fail(`goal ${g}: only a wheel has sectors`);
    if (G.battery !== undefined && !whole(G.battery, 1, 8))
      fail(`goal ${g}: a battery has 1 to 8 cells (${G.battery})`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    if (new Set(G.pool.map((n) => JSON.stringify(n))).size !== G.pool.length)
      fail(`goal ${g}: a question is dealt once`);
    const merged = G.kind === 'list' || G.kind === 'fair' || Boolean(G.merged);
    G.pool.forEach((n, i) => {
      const where = `goal ${g}, question ${i}`;
      const parts = n[0];
      if (!Array.isArray(parts) || !whole(parts.length, 3, wheel ? 24 : 20))
        fail(`${where}: 3 to ${wheel ? 24 : 20} ${S.noun.many}`);
      if (!parts.every((c) => whole(c, 0, NAMES.length - 1))) fail(`${where}: colours that exist (${parts})`);
      const colours = coloursOf(parts);
      if (colours.length < 2 || colours.length > 6) fail(`${where}: two to six colours (${colours.length})`);
      if (merged && runsOf(parts).length !== colours.length) fail(`${where}: one sector per colour (${parts})`);
      if (merged && parts[0] === parts[parts.length - 1]) fail(`${where}: the first sector starts at the top`);
      if (G.kind === 'list' || G.kind === 'fair') {
        if (n.length !== 1) fail(`${where}: a wheel alone`);
        return;
      }
      const event = n[1];
      if (n.length !== 2 || !Array.isArray(event) || !whole(event.length, 1, 2) || new Set(event).size !== event.length)
        fail(`${where}: an event of one or two colours`);
      if (!event.every((c) => colours.includes(c))) fail(`${where}: an event of the stand's colours (${event})`);
      const have = countOf(parts, event);
      if (have === 0 || have === parts.length) fail(`${where}: an event that is neither impossible nor certain`);
    });
  });
  return S;
}
