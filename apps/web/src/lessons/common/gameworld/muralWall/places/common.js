/**
 * « La fresque du préau » — what the four places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `mw`, and the gestures of its own:
 *   rackSvg / rackPiece   the rack of stencils, drawn and carried (a click on a stencil poses it, a mouse-only student)
 *   dropped               a stencil let go on the wall: posed, or seen gliding back to the rack when the wall refuses it
 *   askFraction           a FRACTION typed in two boxes, top then bottom (Entrée: from the top to the bottom, then checks)
 *   askNumber             kit2d's, for WHOLE numbers: an empty box, a decimal, a 0 each get their own sentence, no try counted
 *   askTwo                a verdict between two buttons (« il se regroupe encore / il ne se regroupe plus »)
 *   tap                   a thing of the scene TAPPED (a tile, a prime card)
 *   slideX                a handle slid along a line of the wall (Tim's marker)
 *   cardsHand             the prime cards struck in pairs, top and bottom (`cardsOf`, `cardsFormula`: their data and line)
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { placeKit } from '../../kit2d/place';
import {
  H,
  RACK,
  STENCIL,
  W,
  allPairs,
  commonLeft,
  fracTex,
  leftOf,
  productTex,
  rackAt,
  shelfSvg,
  stencilSvg,
} from '../field';

const K = placeKit({ prefix: 'mw', w: W, h: H });
export const { beats, clearVerdict, scene, carry, askChoice, showGesture } = K;

/** What is wrong with a number as such, before the maths: empty, a decimal, a 0 where nothing counts 0 (`min`). */
const notWhole = (ctx, v, min) => {
  if (v === null) return KIT_SAY.typeNumber;
  if (!Number.isInteger(v)) return ctx.story.whole.comma;
  return v < min ? ctx.story.whole.zero : null;
};
/**
 * kit2d's typed number, for a WHOLE number from `o.min` (1 by default, 0 for a remainder): a decimal or a 0 gets its own
 * sentence, as an empty box does; the question stays, no try is counted, nothing is sent.
 */
export function askNumber(ctx, sh, { min = 1, ...o }, done) {
  let why = null;
  const mine = Object.create(ctx);
  mine.field = (...a) => {
    const f = ctx.field(...a);
    return {
      ...f,
      value: () => {
        const v = f.value();
        why = notWhole(ctx, v, min);
        return why ? null : v;
      },
    };
  };
  mine.say = (text, ...rest) => ctx.say(text === KIT_SAY.typeNumber && why ? why : text, ...rest);
  return K.askNumber(mine, sh, o, done);
}

/**
 * The rack of stencils `list` (default RACK): each one a piece `st-<p>` while `live`; `off`: the ones greyed out; `now`:
 * the one the world is trying.
 */
export const rackSvg = (live, { list = RACK, off = [], now = null } = {}) =>
  shelfSvg(list.length) +
  list
    .map((p, i) => {
      const [x, y] = rackAt(i);
      const on = live && !off.includes(p);
      return `<rect class="mw-slot" x="${x - 4}" y="${y - 4}" width="${STENCIL.w + 8}" height="${STENCIL.h + 8}" rx="11"/>${stencilSvg(x, y, p, { ...STENCIL, piece: on ? `st-${p}` : '', cls: p === now ? 'is-now' : on ? '' : 'is-off' })}`;
    })
    .join('');
/** The carried stencil of the rack: what kit2d's carry lifts. */
export const rackPiece = (p, list = RACK) => {
  const [x, y] = rackAt(list.indexOf(p));
  return {
    at: [x + STENCIL.w / 2, y + STENCIL.h / 2],
    svg: (cx, cy) => stencilSvg(cx - STENCIL.w / 2, cy - STENCIL.h / 2, p, { ...STENCIL, cls: 'is-lifted' }),
  };
};
/** A stencil let go on the wall: `posed` (the place's verdict) → the kit's; refused, its slot is empty while it glides back. */
export const dropped = (sc, id, posed) => {
  if (!posed) sc.layers.pieces.querySelector(`[data-mw-piece="${id}"]`)?.classList.add('is-lifted');
  return posed;
};
/** « st-7 » → 7 (null for another piece). */
export const stencilOf = (id) => (id.startsWith('st-') ? Number(id.slice(3)) : null);

/**
 * A FRACTION typed in two boxes, top then bottom, and judged: `o.judge([n, d], tries)` → true / { say, family } (his
 * values stay) / { next: true } (a prediction: a new case is dealt). Entrée in the top box goes to the bottom one; in
 * the bottom one it checks. No evidence is sent: the server's claim is one whole number, a fraction is two.
 */
export function askFraction(ctx, sh, o, done) {
  const top = ctx.field('', '', `${o.id}-n`);
  const low = ctx.field('', '', `${o.id}-d`);
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const box = ctx.el(`<div class="mw-frac" data-mw-frac="${o.id}"></div>`);
  const bar = ctx.el('<span class="mw-frac__bar"></span>');
  box.append(top.node, bar, low.node);
  const q = ctx.el(
    `<div class="mw-q k2-q" data-mw-q><p>${ctx.tex(o.q)}</p>${o.small ? `<small>${ctx.tex(o.small)}</small>` : ''}</div>`,
  );
  sh.setDock(q, box, go);
  top.focus();
  let tries = 0;
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const v = [top.value(), low.value()];
    const off = v.findIndex((x) => notWhole(ctx, x, 1));
    if (off >= 0) {
      ctx.sfx.bad();
      ctx.say(notWhole(ctx, v[off], 1), 'bad');
      (off ? low : top).input.select();
      return;
    }
    tries += 1;
    clearVerdict(ctx);
    const verdict = o.judge(v, tries);
    const ok = verdict === true;
    box.classList.toggle('is-no', !ok);
    box.classList.toggle('is-ok', ok);
    if (ok || verdict?.next) {
      top.lock(true);
      low.lock(true);
      go.disabled = true;
    }
    if (ok) {
      ctx.sfx.good();
      if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
      done(v, tries === 1);
      return;
    }
    ctx.sfx.bad();
    if (verdict?.family) ctx.learn.miss(verdict.family, {});
    ctx.say(verdict?.say ?? KIT_SAY.numberOff, 'bad');
    if (!verdict?.next) top.input.select();
  };
  go.onclick = check;
  ctx.on(top.input, 'keydown', (e) => {
    if (e.key === 'Enter') low.input.select(); // selected: what he types replaces the number refused
  });
  ctx.on(low.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { top, low, go };
}

/** A VERDICT between two buttons: `choices` [[id, label], …] (dealt anew) → `o.judge(id)`: true / { say, next, family }. */
export function askTwo(ctx, sh, o, done) {
  const q = ctx.el(`<div class="mw-q k2-q" data-mw-q><p>${ctx.tex(o.q)}</p></div>`);
  const row = ctx.el(`<div class="mw-two" data-mw-two="${o.id}"></div>`);
  let over = false;
  for (const [id, label] of ctx.shuffle(o.choices)) {
    const b = ctx.button(label, `${o.id}-${id}`, 'k2-btn--choice');
    b.onclick = () => {
      if (over) return;
      over = true;
      ctx.touch?.();
      clearVerdict(ctx);
      row.querySelectorAll('button').forEach((x) => (x.disabled = true));
      const verdict = o.judge(id);
      b.classList.add(verdict === true ? 'is-right' : 'is-wrong');
      if (verdict === true) {
        ctx.sfx.good();
        if (o.key && o.form) ctx.learn.ok(o.key, o.form);
        done(id);
        return;
      }
      ctx.sfx.bad();
      if (verdict?.family) ctx.learn.miss(verdict.family, {});
      if (verdict?.say) ctx.say(verdict.say, 'bad');
    };
    row.append(b);
  }
  sh.setDock(q, row);
}

/**
 * A THING TAPPED: a press on `[data-mw-<name>="<value>"]` of the scene calls `fn(value, at)`. On the PRESS, not the click:
 * the scene is drawn again while a wall regroups, and a click whose press fell on the old drawing never comes.
 */
export function tap(ctx, sc, name, fn) {
  const key = `mw${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'pointerdown', (e) => {
    if (e.button) return;
    const g = e.target.closest?.(`[data-mw-${name}]`);
    if (g) fn(g.dataset[key], sc.sh.toSvg(e));
  });
}

/** A HANDLE SLID ALONG A LINE (`[data-mw-piece="<id>"]` or a click in `o.zone`): `o.move(x)`, then `o.end(x)`. */
export function slideX(ctx, sc, o) {
  const { sh } = sc;
  let on = false;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (on || !o.live()) return;
    const at = sh.toSvg(e);
    if (!e.target.closest?.(`[data-mw-piece="${o.id}"]`) && !o.zone(at)) return;
    on = true;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
    o.move(at[0]);
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (on) o.move(sh.toSvg(e)[0]);
  });
  const up = (e) => {
    if (!on) return;
    on = false;
    o.end(sh.toSvg(e)[0]);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/** Play `steps` one after the other, `gap` ms apart; → the time they take. */
export const play = (ctx, steps, gap = 900) => {
  steps.forEach((fn, i) => ctx.later(fn, i * gap));
  return steps.length * gap;
};

/**
 * THE PRIME CARDS of a fraction or of a product of fractions: `head` (its KaTeX), the primes of the top and of the
 * bottom, the pairs struck so far, the card chosen, where they stand (`at`). PURE.
 */
export const cardsOf = (head, top, bottom, at = null) => ({
  head,
  top,
  bottom,
  struckT: [],
  struckB: [],
  sel: null, // the card chosen, { row, i }
  bad: null, // the refused pair, until his next press
  ...(at ? { at } : {}),
});
/** The line of the cards: the head, the two products with what is struck, and what is left once it is over. PURE. */
export const cardsFormula = (c) => {
  const over = !commonLeft(c.top, c.bottom, c.struckT, c.struckB).length;
  const products = `$${c.head} = \\dfrac{${productTex(c.top, c.struckT)}}{${productTex(c.bottom, c.struckB)}}$`;
  return over ? `${products} $= ${fracTex(leftOf(c.top, c.struckT), leftOf(c.bottom, c.struckB))}$` : products;
};
/**
 * THE HAND ON THE CARDS (`st.cards`, while `st.mode === 'cards'`): a tapped card waits for the same one in the other
 * row; two different primes are refused (`T.pairNo`), a pair is struck (`T.pairOk`, when the place says it), the wall
 * regrouped (`o.regroup(p)`); no common prime left: `st.onDone`. → { strikeAll(after) }: the cards strike themselves.
 */
export function cardsHand(ctx, sc, st, T, o) {
  const strike = (i, j) => {
    const c = st.cards;
    const p = c.top[i];
    c.struckT.push(i);
    c.struckB.push(j);
    c.sel = null;
    o.regroup?.(p);
    st.formula = cardsFormula(c);
    o.paint();
    return { p, over: !commonLeft(c.top, c.bottom, c.struckT, c.struckB).length };
  };
  tap(ctx, sc, 'card', (id) => {
    const c = st.cards;
    if (st.mode !== 'cards' || !c) return;
    const [row, i] = id.split('-');
    const me = Number(i);
    ctx.touch?.();
    clearVerdict(ctx);
    c.bad = null;
    const other = c.sel;
    if (!other || other.row === row) {
      c.sel = { row, i: me };
      ctx.sfx.tap?.();
      o.paint();
      return;
    }
    const [t, b] = row === 't' ? [me, other.i] : [other.i, me];
    if (c.top[t] !== c.bottom[b]) {
      ctx.sfx.bad();
      ctx.say(T.pairNo(c.top[t], c.bottom[b]), 'bad');
      ctx.learn.miss('un-seul-cote', {});
      c.sel = null;
      c.bad = [t, b];
      o.paint();
      return;
    }
    ctx.sfx.good();
    const { p, over } = strike(t, b);
    if (T.pairOk) ctx.say(T.pairOk(p), 'good');
    if (over) {
      st.mode = null;
      o.paint();
      ctx.later(() => st.onDone?.(), 1400);
    }
  });
  const strikeAll = (after = () => {}) => {
    const { struckT, struckB } = allPairs(st.cards.top, st.cards.bottom);
    const steps = struckT.map((i, k) => () => {
      strike(i, struckB[k]);
      ctx.sfx.tap?.();
    });
    ctx.later(after, play(ctx, steps) + 200);
  };
  return { strikeAll };
}
