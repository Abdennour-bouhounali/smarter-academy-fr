/**
 * « La recyclerie du quartier » — place 2, « L’étagère en parpaings » (P2: solve, the unknown in both members, brackets
 * developed first). The workshop's corner from the front: two supports — stacks of parpaings (« x cm »), lattes of 10 cm,
 * cales of 5 cm — and a shelf resting on their two tops that tilts by the TRUE difference of heights (4 px a cm): the
 * world plays the physics, never a verdict. He drags pieces OFF the supports (the pieces above close the gap), slides a
 * latte UNDER a stack, opens a strapped bundle with the cutter, and draws the CORDEAU down across both supports: each
 * stack splits into equal piles. The formula line writes each level state, one step a line. VIVRE: 3x + 10 = x + 50 down
 * to x = 20; the caniveau (4x − 10 = 2x + 30: add the same under both). DIRE, PRÉVOIR (a brick's height typed; HIS
 * bricks built; the world then plays the moves), VARIER (bundles 3(x + 20) = x + 100; Sami's notebook read backwards;
 * the trap 10 = 30; Enzo's one-sided move), ÉCRIRE, the window.
 */
import {
  BLOCK_KINDS,
  CM,
  SLAB,
  SUP,
  SUP_W,
  cordeauSvg,
  linTex,
  pieceCm,
  shelfSvg,
  slabSvg,
  solve,
  stockSvg,
  supportAB,
  supportCm,
  supportSvg,
  topY,
  warehouseSvg,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  formulaLines,
  scene,
  showGesture,
  slide,
} from './common';

/** How long one line of the world's own solving stays before the next. */
const STEP = 900;
const CORD_REST = 140;
// the piles stand on the floor, the parpaings' under the shelf between the supports: never over Sami and Zéro
const STOCK = { L: [110, SLAB], P: [480, SLAB], B: [480, SLAB] };
const CUTTER = [880, 120];
const NAMES = { P: 'un parpaing', B: 'une brique', L: 'une latte', C: 'une cale' };
/** The equation a·x + b = c·x + d line by line, as the world solves it (PURE). */
export function solveLines([a, b, c, d]) {
  const x = solve(a, b, c, d);
  return [
    `${linTex(a, b)} = ${linTex(c, d)}`,
    `${linTex(a - c, b)} = ${linTex(0, d)}`,
    `${linTex(a - c, 0)} = ${linTex(0, d - b)}`,
    `x = ${linTex(0, x)}`,
  ];
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.etagere;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: warehouseSvg(SLAB) });
    const { sh } = sc;
    const st = {
      x: 20,
      l: [],
      r: [],
      sink: { l: 0, r: 0 },
      block: 'P',
      mode: null, // 'off' | null
      cord: false, // the cordeau answers
      cordY: CORD_REST,
      split: null, // { k } while the piles are shown
      removed: { l: [], r: [] },
      said: false, // « Elle penche ! » said for this tilt
      lines: [],
      plan: '',
      cutter: false,
      onMove: null,
      beat: '',
    };
    /** The largest brick height that keeps a support under 150 cm (the scene's wall). */
    const tallest = (side) => {
      const [a, b] = supportAB(st[side], st.sink[side]);
      return a ? Math.floor((150 - b) / a) : Infinity;
    };
    const hOf = (side) => supportCm(st[side], st.x, st.sink[side]);
    const abOf = (side) => supportAB(st[side], st.sink[side]);
    const level = () => hOf('l') === hOf('r');
    const eqNow = () => `${linTex(...abOf('l'))} = ${linTex(...abOf('r'))}`;
    // what the walk reads (apps/web/e2e/reuse-workshop.mjs)
    sh.view.rwState = () => ({
      beat: st.beat,
      mode: st.mode,
      l: st.l.join(''),
      r: st.r.join(''),
      hl: hOf('l'),
      hr: hOf('r'),
      level: level(),
      split: st.split?.k ?? null,
      cord: st.cord,
      lines: [...st.lines],
    });

    /** The piles after a cut: each support drawn as its member divided by k. */
    const splitSvg = (side) => {
      const [a, b] = abOf(side);
      const k = st.split.k;
      const share = a / k;
      const whole = Math.floor(share);
      const pile = [...Array(whole).fill(st.block)];
      let svg = supportSvg(side, pile, st.x);
      let y = SLAB - whole * st.x * CM;
      if (share > whole) {
        const hp = (share - whole) * st.x * CM;
        svg += `<rect class="rw-block rw-block--half" x="${SUP[side] - SUP_W / 2}" y="${y - hp}" width="${SUP_W}" height="${hp}" rx="3"/>`;
        y -= hp;
      }
      if (b / k > 0)
        svg += `<rect class="rw-latte" x="${SUP[side] - SUP_W / 2 - 6}" y="${y - (b / k) * CM}" width="${SUP_W + 12}" height="${(b / k) * CM}" rx="3"/><text x="${SUP[side] + SUP_W / 2 + 14}" y="${y - (b / k) * CM * 0.5 + 5}" class="rw-latte__cm">${linTex(0, b / k)}</text>`;
      // the other piles, slid aside
      const ghosts = Array.from(
        { length: k - 1 },
        (_, i) =>
          `<rect class="rw-pile-ghost" x="${SUP[side] + (side === 'l' ? -1 : 1) * (SUP_W / 2 + 18 + i * 26)}" y="${SLAB - ((a * st.x + b) / k) * CM}" width="20" height="${((a * st.x + b) / k) * CM}" rx="3"/>`,
      ).join('');
      return `${ghosts}${svg}`;
    };
    const splitHeight = (side) => {
      const [a, b] = abOf(side);
      return (a * st.x + b) / st.split.k;
    };
    const paint = () => {
      let things = slabSvg(st.split ? { l: 0, r: 0 } : st.sink);
      things += who('Sami', 820, 650, 0.66) + zeroSvg(902, 652, 0.84);
      if (st.split) things += splitSvg('l') + splitSvg('r');
      sc.set('things', things);
      const live = st.mode === 'off' && !st.split;
      let pieces = '';
      if (!st.split)
        pieces +=
          supportSvg('l', st.l, st.x, { sink: st.sink.l, live }) +
          supportSvg('r', st.r, st.x, { sink: st.sink.r, live });
      pieces += stockSvg('L', ...STOCK.L, st.x, { live, count: 3, label: 'lattes' });
      if (st.mode === 'off')
        pieces += stockSvg(st.block, ...STOCK[st.block], st.x, {
          live,
          count: 2,
          label: st.block === 'P' ? 'parpaings' : 'briques',
        });
      if (st.cutter)
        pieces += `<g class="rw-cutter" data-rw-piece="cutter" transform="translate(${CUTTER[0]} ${CUTTER[1]})"><rect x="-34" y="-16" width="68" height="32" rx="8"/><text y="6" text-anchor="middle">cisaille</text></g>`;
      sc.set('pieces', pieces);
      const hl = st.split ? splitHeight('l') : hOf('l');
      const hr = st.split ? splitHeight('r') : hOf('r');
      sc.set('front', `${shelfSvg(hl, hr)}${st.cord || st.cordY !== CORD_REST ? cordeauSvg(st.cordY, st.cord) : ''}`);
      sc.plate('plan', st.plan, 480, 104, 'rw-plan');
      formulaLines(sc, st.lines);
    };
    const write = (line) => {
      if (st.lines.at(-1) !== line) st.lines = [...st.lines, line];
    };
    /** After any move: the shelf tells, the line follows when level. */
    const moved = (side, kind, how) => {
      clearVerdict(ctx);
      if (how === 'off') st.removed[side] = [...st.removed[side], kind];
      paint();
      if (level()) {
        st.removed = { l: [], r: [] };
        st.said = false;
        write(eqNow());
        paint();
        ctx.sfx.good();
        if (!st.onMove?.('level')) ctx.say(T.level, 'good');
        return;
      }
      ctx.sfx.bad();
      if (st.onMove?.('tilt')) return;
      const [rl, rr] = [st.removed.l, st.removed.r];
      if (rl.length && rr.length) {
        const pk = BLOCK_KINDS.includes(rl[0]) && rr[0] === 'L';
        ctx.say(pk ? T.unCote : T.unCoteOf(NAMES[rl[0]] ?? 'une pièce', NAMES[rr[0]] ?? 'une pièce'), 'bad');
        ctx.learn.miss('un-cote', {});
      } else if (!st.said) {
        st.said = true;
        ctx.say(T.tilt, 'bad');
      }
    };
    const take = (side, i) => {
      const kind = st[side][i];
      if (kind === 'K') {
        ctx.sfx.bad();
        ctx.say(T.strapped, 'bad');
        return false;
      }
      st[side] = st[side].filter((_, j) => j !== i);
      ctx.sfx.tap?.();
      moved(side, kind, 'off');
      return true;
    };
    const open = (side, i) => {
      if (st[side][i] !== 'K') return false;
      st[side] = [...st[side].slice(0, i), 'L', 'L', 'P', ...st[side].slice(i + 1)];
      ctx.sfx.tap?.();
      paint();
      st.onOpen?.();
      return true;
    };
    const supTargets = () =>
      ['l', 'r'].flatMap((side) => [0, 1, 2, 3].map((k) => ({ c: [SUP[side], SLAB - 40 - k * 100], side })));
    const backTargets = () => [
      { c: [STOCK.L[0], SLAB - 30], back: true },
      { c: [STOCK.P[0], SLAB - 30], back: true },
      { c: [SUP.l - 130, SLAB - 20], back: true },
      { c: [SUP.r + 130, SLAB - 20], back: true },
    ];
    const pieceAt = (side, i) => {
      let y = SLAB + st.sink[side] * CM;
      for (let j = 0; j < i; j += 1) y -= pieceCm(st[side][j], st.x) * CM;
      const hp = pieceCm(st[side][i], st.x) * CM;
      return [SUP[side], y - hp / 2, hp];
    };
    carry(ctx, sc, {
      piece: (id) => {
        if (id === 'cutter')
          return {
            at: CUTTER,
            svg: (x, y) =>
              `<g class="rw-cutter" transform="translate(${x} ${y})"><rect x="-34" y="-16" width="68" height="32" rx="8"/><text y="6" text-anchor="middle">cisaille</text></g>`,
          };
        if (id.startsWith('stock:')) {
          const p = id.slice(6);
          const hp = pieceCm(p, st.x) * CM;
          return {
            at: [STOCK[p][0], SLAB - hp / 2],
            svg: (x, y) => pieceDrawn(p, x, y),
          };
        }
        const [side, i] = id.split(':');
        if (!st[side]?.[Number(i)]) return null;
        const p = st[side][Number(i)];
        const [cx, cy] = pieceAt(side, Number(i));
        return { at: [cx, cy], svg: (x, y) => pieceDrawn(p, x, y) };
      },
      copy: (id) => id.startsWith('stock:'),
      targets: (id) => {
        if (id === 'cutter')
          return ['l', 'r'].flatMap((side) =>
            st[side].map((p, i) => (p === 'K' ? { c: pieceAt(side, i).slice(0, 2), side, i } : null)).filter(Boolean),
          );
        if (id.startsWith('stock:')) return supTargets();
        return [...backTargets(), ...supTargets()];
      },
      radius: 80,
      drop: (id, slot) => {
        ctx.touch?.();
        if (id === 'cutter') return open(slot.side, slot.i) && false;
        if (id.startsWith('stock:')) {
          const p = id.slice(6);
          const side = slot.side;
          // a latte slides UNDER the stack; a block goes on top
          st[side] = p === 'L' ? [p, ...st[side]] : [...st[side], p];
          ctx.sfx.tap?.();
          moved(side, p, 'add');
          return true;
        }
        const [side, i] = id.split(':');
        if (slot.back) return take(side, Number(i));
        const p = st[side][Number(i)];
        if (p === 'K') {
          ctx.sfx.bad();
          ctx.say(T.strapped, 'bad');
          return false;
        }
        // put down on a support: it goes on top
        st[side] = st[side].filter((_, j) => j !== Number(i));
        st[slot.side] = [...st[slot.side], p];
        ctx.sfx.tap?.();
        moved(slot.side, p, 'add');
        return true;
      },
      click: (id) => {
        ctx.touch?.();
        if (id === 'cutter' || id.startsWith('stock:')) return;
        const [side, i] = id.split(':');
        if (st.cutter && st[side][Number(i)] === 'K') {
          open(side, Number(i));
          return;
        }
        take(side, Number(i));
      },
    });
    /** A piece carried in the hand, centred on (x, y). */
    function pieceDrawn(p, x, y) {
      const hp = pieceCm(p, st.x) * CM;
      return supportSvg('l', [p], st.x).replace(
        '<g class="rw-support"',
        `<g transform="translate(${x - SUP.l} ${y + hp / 2 - SLAB})" class="rw-support"`,
      );
    }

    // ── the cordeau: drawn down across both supports, it splits both stacks ──
    let parts = null;
    slide(ctx, sc, {
      live: (id) => id === 'cordeau' && st.cord && !st.split && !parts,
      zone: (at) => (st.cord && at[0] < 90 && Math.abs(at[1] - st.cordY) < 40 ? 'cordeau' : null),
      move: (id, at) => {
        st.cordY = Math.max(CORD_REST, Math.min(SLAB - 10, at[1]));
        paint();
      },
      end: () => {
        const over = (side) => st.cordY > topY(hOf(side)) + 6 && st.cordY < SLAB;
        if (!over('l') || !over('r')) {
          ctx.sfx.bad();
          ctx.say(T.oneSide, 'bad');
          st.cordY = CORD_REST;
          paint();
          return;
        }
        ctx.sfx.tap?.();
        parts = askNumber(
          ctx,
          sh,
          {
            q: T.partsQ,
            small: T.partsSmall,
            id: `et-parts-${st.lines.length}`,
            judge: (k) => (Number.isInteger(k) && k >= 2 && k <= 8 ? true : { say: T.partsSmall }),
          },
          (k) => cut(k),
        );
      },
    });
    const cut = (k) => {
      st.split = { k };
      paint();
      const [al] = abOf('l');
      const [ar] = abOf('r');
      const one = (al === k && ar === 0) || (ar === k && al === 0);
      if (one) {
        // the piles are the new supports: one block alone on one side
        const [, bl] = abOf('l');
        const [, br] = abOf('r');
        write(`${linTex(al / k, bl / k)} = ${linTex(ar / k, br / k)}`);
        st.l = al ? [st.block] : [];
        st.r = ar ? [st.block] : [];
        const rest = (bl || br) / k;
        const lattes = Array(Math.round(rest / 10)).fill('L');
        if (al) st.r = lattes;
        else st.l = lattes;
        st.sink = { l: 0, r: 0 };
        st.split = null;
        st.cord = false;
        st.cordY = CORD_REST;
        parts = null;
        paint();
        ctx.sfx.good();
        st.onCut?.(true);
        return;
      }
      ctx.sfx.bad();
      const say =
        al && ar ? T.stillBoth : T.notOne(k, String(Math.round((Math.max(al, ar) / k) * 100) / 100).replace('.', ','));
      ctx.say(say, 'bad');
      if (Math.max(al, ar) / k < 1) ctx.learn.miss('division', {});
      // the piles slide back together once it is said
      ctx.afterVoice(() => {
        st.split = null;
        st.cordY = CORD_REST;
        parts = null;
        sh.setDock();
        paint();
        st.onCut?.(false);
      }, 1200);
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalLevel, done: k > 0 },
          { text: T.goalDrain, done: k > 1 },
        ],
        ctx.place.name,
      );
    const setup = (c, { block = 'P', sink = 0 } = {}) => {
      st.l = [...c.l];
      st.r = [...c.r];
      st.x = c.x;
      st.block = block;
      st.sink = { l: sink, r: 0 };
      st.split = null;
      st.removed = { l: [], r: [] };
      st.said = false;
      st.lines = [eqNow()];
      st.plan = '';
      paint();
    };
    /** Free moves on the supports until one block stands alone: the cordeau answers whenever the shelf is level. */
    const solveFree = (q, done) => {
      st.mode = 'off';
      st.cord = true;
      paint();
      showGesture(ctx, sh, q, `${T.offHow} ${T.cordeauHow}`);
      st.onCut = (one) => {
        if (!one) {
          showGesture(ctx, sh, q, `${T.offHow} ${T.cordeauHow}`);
          return;
        }
        st.onCut = null;
        st.mode = null;
        st.cord = false;
        sh.setDock();
        paint();
        done();
      };
    };

    // ── VIVRE 1: 3x + 10 = x + 50, the same height off both, then the cordeau ──
    const live = (next) => {
      st.beat = 'first';
      sh.goals(null);
      setup(S.first);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.yanis);
        ctx.afterVoice(
          () =>
            solveFree(T.offQ, () => {
              ctx.say(T.found, 'good');
              goals(1);
              ctx.afterVoice(next, 900);
            }),
          200,
        );
      }, 300);
    };
    // ── VIVRE 2: the caniveau — add the same under both ──
    const drain = (next) => {
      st.beat = 'drain';
      setup(S.drain, { sink: S.drain.sink });
      ctx.say(T.drain);
      ctx.afterVoice(() => {
        st.mode = 'off';
        paint();
        showGesture(ctx, sh, T.underQ, T.underHow);
        let filled = false;
        st.onMove = (how) => {
          if (how === 'level' && st.l[0] === 'L' && st.r[0] === 'L') {
            st.onMove = null;
            ctx.say(T.drainLevel, 'good');
            ctx.afterVoice(() => {
              ctx.say(T.drainGo);
              solveFree(T.offQ, () => {
                ctx.say(T.found2, 'good');
                goals(2);
                ctx.afterVoice(next, 900);
              });
            }, 500);
            return true;
          }
          if (!filled && st.l[0] === 'L' && how === 'tilt') {
            filled = true;
            ctx.say(T.filled);
            return true;
          }
          return false;
        };
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      st.beat = 'dire';
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'et-dire1', list: S.whyLevel, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'et-dire2', list: S.whyDivide, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          300,
        );
      });
    };

    // ── PRÉVOIR: a brick's height typed; HIS bricks built; then the world solves line by line ──
    const predict = (next) => {
      st.beat = 'predict';
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        setup({ ...c, x: c.x }, { block: 'B', sink: c.sink ?? 0 });
        st.lines = [];
        const eqTex = `${linTex(c.eq[0], c.eq[1])} = ${linTex(c.eq[2], c.eq[3])}`;
        st.plan = `$${eqTex}$`;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(eqTex),
            small: T.predictSmall,
            unit: 'cm',
            id: `et-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, c.x],
            judge: (v) => {
              // HIS bricks on both supports (drawn no taller than the wall: 150 cm), then the world's moves, then the
              // true bricks
              st.x = Math.max(1, Math.min(v, ...['l', 'r'].map((sd) => tallest(sd))));
              paint();
              const lines = solveLines(c.eq);
              lines.forEach((l, i) =>
                ctx.later(
                  () => {
                    st.lines = [...st.lines, l];
                    paint();
                  },
                  (i + 1) * STEP,
                ),
              );
              const ms = (lines.length + 1) * STEP;
              ctx.later(() => {
                st.x = c.x;
                paint();
              }, ms);
              if (v === c.x) {
                ctx.later(() => ctx.afterVoice(next, 900), ms + 300);
                return true;
              }
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 1200),
                ms + 400,
              );
              return { say: T.predNo(v), next: true };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      const c0 = S.predict[0];
      setup(c0, { block: 'B', sink: c0.sink ?? 0 });
      st.lines = [];
      ctx.say(T.predict);
      ctx.afterVoice(
        () =>
          askEstimate(
            ctx,
            sh,
            {
              q: T.estQ,
              choices: [
                ['more', 'Plus haute'],
                ['less', 'Moins haute'],
              ],
              id: 'et-est',
            },
            deal,
          ),
        300,
      );
    };

    // ── VARIER 1: the bundles — the straps first (developing), then the same moves ──
    const bundles = (next) => {
      st.beat = 'bundles';
      setup(S.bundles);
      st.lines = ['3(x + 20) = x + 100'];
      paint();
      ctx.say(T.bundles);
      ctx.afterVoice(() => {
        st.mode = 'off';
        st.cutter = true;
        paint();
        showGesture(ctx, sh, T.cutQ, T.cutHow);
        st.onOpen = () => {
          if (st.l.includes('K')) return;
          st.onOpen = null;
          st.cutter = false;
          write(eqNow());
          paint();
          ctx.sfx.good();
          ctx.say(T.developed, 'good');
          ctx.afterVoice(
            () =>
              solveFree(T.offQ, () => {
                ctx.say(T.found3, 'good');
                ctx.afterVoice(next, 800);
              }),
            300,
          );
        };
      }, 300);
    };

    // ── VARIER 2: Sami's notebook, read backwards ──
    const reverse = (next) => {
      st.beat = 'reverse';
      setup(S.reverse, { block: 'B' });
      st.plan = '$5x + 20 = 2x + 50$ → $3x + 20 = 50$';
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        st.mode = 'off';
        paint();
        showGesture(ctx, sh, T.reverseQ, T.offHow);
        const target = (side) => S.reverse[side].filter((p) => p === 'B').length - S.reverse.take;
        st.onMove = (how) => {
          const bl = st.l.filter((p) => p === 'B').length;
          const br = st.r.filter((p) => p === 'B').length;
          if (how === 'level' && bl === target('l') && br === target('r') && eqNow() === '3x + 20 = 50') {
            st.onMove = null;
            st.mode = null;
            sh.setDock();
            paint();
            ctx.say(T.reverseOk, 'good');
            ctx.afterVoice(next, 900);
            return true;
          }
          return false;
        };
      }, 300);
    };

    // ── VARIER 3: the trap — 10 = 30, no height makes it level ──
    const trap = (next) => {
      st.beat = 'trap';
      setup(S.trap);
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        st.mode = 'off';
        st.said = true; // it tilts from the start: no « Elle penche ! » each time
        paint();
        showGesture(ctx, sh, T.trapQ, T.offHow);
        st.onMove = () => {
          if (st.l.includes('P') || st.r.includes('P')) return true;
          st.onMove = null;
          st.mode = null;
          write(eqNow());
          paint();
          sh.setDock();
          ctx.say(T.trapWritten, 'bad');
          ctx.afterVoice(() => {
            ctx.say(T.trapNone);
            askChoice(ctx, sh, { q: T.trapPickQ, id: 'et-trap', list: S.trapPick, key: KEY, form: 'decide' }, () =>
              ctx.afterVoice(next, 600),
            );
          }, 500);
          return true;
        };
      }, 300);
    };

    // ── VARIER 4: Enzo's one-sided move ──
    const enzo = (next) => {
      st.beat = 'enzo';
      setup(S.first);
      ctx.say(T.enzo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.enzoQ, id: 'et-enzo', list: S.enzoWhy, key: KEY, form: 'decide' }, () => {
            ctx.say(T.enzoOk, 'good');
            ctx.afterVoice(next, 800);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.beat = 'copy';
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live, drain, dire, predict, bundles, reverse, trap, enzo, ecrire]).start();
  },
};
