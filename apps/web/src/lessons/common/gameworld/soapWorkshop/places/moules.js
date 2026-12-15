/**
 * « La savonnerie » — place 2, « Les moules » (P3: the volumes × k³).
 * The moulding room: the bench in cavalier perspective (20 px a cm), the cart on the left with the brick soaps
 * (7 × 4,5 × 2,5 cm) and the small mould full of paste. VIVRE: the mould × 2 filled with eight bricks carried from the
 * cart (two layers of four); the mould × 1,5 filled by pouring the small mould — three full pourings and a part — then
 * its volume TYPED: HIS paste poured to HIS level. DIRE, PRÉVOIR (a mould and a ratio dealt, HIS paste poured into the
 * enlarged mould, a new case after a miss), VARIER (the ratio found back from 175,5 cm³; the flat tray; Arthur's 315
 * cm³, his paste stopped at half the mould, then corrected), ÉCRIRE, the window. Every volume is the product of the
 * drawn edges (`field.js`).
 */
import {
  boxSvg,
  cellCentre,
  cellsOf,
  mouldBack,
  mouldDecor,
  mouldFront,
  pasteSvg,
  round,
  scaleBox,
  texN,
  txtN,
  volumeOf,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askNumber, beats, carry, clearVerdict, same, scene, showGesture } from './common';

/** Where the moulds stand on the bench (px of their front-bottom-left corner), and the cart's things. */
const BENCH = [430, 470];
const CART = [70, 330];
const CART_TOP = [70, 220];

export default {
  enter(ctx) {
    const T = ctx.story.talk.moules;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const brick = [S.brick.a, S.brick.b, S.brick.c];
    const V0 = volumeOf(brick);
    const sc = scene(ctx, { id: ctx.place.id, art: mouldDecor() });
    const { sh } = sc;
    const st = {
      view: 'big',
      mould: scaleBox(brick, S.k1), // the mould on the bench (cm)
      mouldTone: '',
      cells: [], // the bricks laid in it: { i, j, z, at }
      level: 0, // the paste in it (cm)
      his: null, // HIS paste level (cm)
      cart: 'brick', // what waits on the cart: 'brick', 'pour', or a box [a, b, c] (a small mould shown)
      cartFill: 1, // the small mould's paste, a fraction of it
      pours: 0,
      who: ['Mme Perrin', 880],
      formula: '',
    };
    sh.view.svState = () => ({
      view: st.view,
      cells: st.cells.length,
      level: round(st.level, 6),
      pours: st.pours,
      cart: typeof st.cart === 'string' ? st.cart : 'box',
      his: st.his,
    });

    const cartPiece = () => {
      if (st.cart === 'brick') {
        const at = [CART_TOP[0] + 85, CART_TOP[1] - 40];
        return { at, draw: (x, y, id = '') => boxSvg([x - 85, y + 40], [0, 0, 0], brick, { id }) };
      }
      if (st.cart === 'pour' && st.cartFill > 0.999) {
        const at = [CART[0] + 85, CART[1] - 40];
        return {
          at,
          draw: (x, y, id = '') =>
            `<g ${id ? `data-sv-piece="${id}"` : ''}>${mouldBack([x - 85, y + 40], brick)}${pasteSvg([x - 85, y + 40], brick, brick[2])}${mouldFront([x - 85, y + 40], brick)}</g>`,
        };
      }
      return null;
    };

    const paint = () => {
      let things = '';
      let pieces = '';
      const m = st.mould;
      things += mouldBack(BENCH, m);
      if (st.cells.length)
        for (const c of cellsOf(brick, [2, 2, 2]))
          if (st.cells.some((x) => x.i === c.i && x.j === c.j && x.z === c.z))
            things += boxSvg(BENCH, c.at, brick, { cls: 'sv-soap is-laid' });
      if (st.his !== null) things += pasteSvg(BENCH, m, st.his, { his: true });
      else things += pasteSvg(BENCH, m, st.level);
      things += mouldFront(BENCH, m, { tone: st.mouldTone });
      things += `<text class="sv-caption sv-caption--small" x="${BENCH[0]}" y="${BENCH[1] + 34}">${st.mouldWord ?? ''}</text>`;
      // the cart: a brick to carry, the small mould (full, or what it kept), or a small mould shown
      if (st.cart === 'brick') pieces += cartPiece().draw(...cartPiece().at, 'brick');
      if (st.cart === 'pour') {
        if (st.cartFill > 0.999) pieces += cartPiece().draw(...cartPiece().at, 'pour');
        else things += mouldBack(CART, brick) + pasteSvg(CART, brick, brick[2] * st.cartFill) + mouldFront(CART, brick);
      }
      if (Array.isArray(st.cart))
        things += mouldBack(CART, st.cart) + pasteSvg(CART, st.cart, st.cart[2]) + mouldFront(CART, st.cart);
      if (st.cartWord)
        things += `<text class="sv-caption sv-caption--small" x="${CART[0]}" y="${CART[1] + 34}">${st.cartWord}</text>`;
      const [name, px] = st.who;
      things += who(name, px, 704, 0.72) + zeroSvg(770, 704, 0.85);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 26, 'sv-formula');
    };

    let slots = () => [];
    let onDrop = () => false;
    carry(ctx, sc, {
      piece: (id) => {
        const p = cartPiece();
        if (!p || id !== st.cart) return null;
        return { at: p.at, svg: (x, y) => p.draw(x, y) };
      },
      copy: () => true,
      targets: () => slots(),
      drop: (id, slot) => onDrop(id, slot),
      miss: () => clearVerdict(ctx),
      radius: 130,
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalBig, done: k > 0 },
          { text: T.goalMid, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the mould × 2 filled with eight bricks ──
    const big = (next) => {
      st.mouldWord = 'le grand moule';
      st.cartWord = `${txtN(V0)} cm³`;
      const all = cellsOf(brick, [2, 2, 2]);
      const has = (i, j, z) => st.cells.some((c) => c.i === i && c.j === j && c.z === z);
      slots = () =>
        all
          .filter((c) => !has(c.i, c.j, c.z) && (c.z === 0 || has(c.i, c.j, c.z - 1)))
          .map((c) => ({ ...c, c: cellCentre(BENCH, brick, c) }));
      onDrop = (id, c) => {
        st.cells.push({ i: c.i, j: c.j, z: c.z, at: c.at });
        ctx.sfx.tap?.();
        st.formula = `$${st.cells.length} \\text{ savon${st.cells.length > 1 ? 's' : ''}}$`;
        paint();
        if (st.cells.length === all.length) {
          slots = () => [];
          st.cart = null;
          st.formula = `$2 \\times 2 \\times 2 = 8 \\qquad 8 \\times ${texN(V0)} = ${texN(volumeOf(st.mould))} \\text{ cm}^3$`;
          paint();
          ctx.sfx.good();
          ctx.learn.ok(KEY, 'calc');
          ctx.later(() => {
            ctx.say(T.bigDone, 'good');
            ctx.afterVoice(() => {
              goals(1);
              next();
            }, 700);
          }, 300);
        }
        return true;
      };
      st.formula = `$7 \\times 4{,}5 \\times 2{,}5 = ${texN(V0)} \\text{ cm}^3$`;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        // (a quick hand may have filled the mould already: nothing is asked again)
        if (st.cells.length >= 8) return;
        ctx.say(T.big);
        showGesture(ctx, sh, T.bigQ, T.bigHow);
      }, 300);
    };

    // ── VIVRE 2: the mould × 1,5 filled by pouring the small mould; its volume typed ──
    const mid = (next) => {
      st.view = 'mid';
      st.cells = [];
      st.mould = scaleBox(brick, S.k2);
      st.mouldWord = 'le moule moyen';
      st.cart = 'pour';
      st.cartFill = 1;
      st.cartWord = `${txtN(V0)} cm³`;
      const base = st.mould[0] * st.mould[1];
      const cap = volumeOf(st.mould);
      st.formula = `$\\text{versé} : 0 \\text{ petit moule}$`;
      paint();
      sh.setDock(); // the big step's card must not stay while the voice speaks
      ctx.say(T.mid);
      slots = () => (st.cartFill > 0.999 ? [{ c: [BENCH[0] + 150, BENCH[1] - 80] }] : []);
      onDrop = () => {
        const room = cap - st.level * base;
        const poured = Math.min(V0, room);
        st.level = round(st.level + poured / base, 9);
        st.pours = round(st.pours + poured / V0, 9);
        // a full pouring: the small mould is filled again at the jug; the last one keeps what did not fit
        st.cartFill = poured >= V0 - 1e-9 ? 1 : round(1 - poured / V0, 9);
        ctx.sfx.whoosh?.();
        st.formula = `$\\text{versé} : ${texN(st.pours)} \\text{ petit${st.pours > 1 ? 's' : ''} moule${st.pours > 1 ? 's' : ''}}$`;
        paint();
        if (st.cartFill > 0.999) return true;
        slots = () => [];
        ctx.later(() => {
          ctx.say(T.pourFull, 'good');
          ctx.afterVoice(volume, 500);
        }, 300);
        return true;
      };
      const right = round(cap, 1);
      const volume = () =>
        askNumber(
          ctx,
          sh,
          {
            q: T.midVolQ,
            small: T.volSmall,
            id: 'mo-mid',
            unit: 'cm³',
            key: KEY,
            form: 'calc',
            ev: [KEY, right],
            judge: (v) => {
              if (same(v, right)) {
                st.his = null;
                paint();
                return true;
              }
              if (Math.abs(v - cap) < 0.01) return { say: T.midRound };
              st.his = Math.max(0, Math.min(v / base, st.mould[2] * 1.2));
              ctx.sfx.whoosh?.();
              paint();
              if (Math.abs(v / cap - 2 / 3) < 0.003)
                return {
                  say: T.midTwoThirds(v),
                  family: Math.abs(v - V0 * S.k2 * S.k2) < 0.01 ? 'volume-k2' : undefined,
                };
              return { say: v > cap ? T.midOver(v) : T.midLess(v) };
            },
          },
          () => {
            st.formula = `$${texN(st.pours)} \\times ${texN(V0)} \\approx ${texN(right)} \\text{ cm}^3$`;
            paint();
            ctx.say(T.midOk, 'good');
            ctx.afterVoice(() => {
              goals(2);
              next();
            }, 700);
          },
        );
      ctx.afterVoice(() => st.pours === 0 && showGesture(ctx, sh, T.midQ, T.midHow), 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'mo-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: a mould and a ratio dealt; HIS paste poured into the enlarged mould ──
    const predict = (next) => {
      let n = 0;
      st.view = 'predict';
      const deal = () => {
        const c = S.predict[n % S.predict.length];
        st.cart = c.dims;
        st.cartWord = `${txtN(c.V)} cm³`;
        st.mould = scaleBox(c.dims, c.k);
        st.mouldWord = `rapport ${txtN(c.k)}`;
        st.level = 0;
        st.his = null;
        const base = st.mould[0] * st.mould[1];
        const right = volumeOf(st.mould);
        st.formula = `$${texN(c.V)} \\text{ cm}^3 \\qquad k = ${texN(c.k)}$`;
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `mo-est-${n}` }, () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(c),
              small: T.predictSmall,
              id: `mo-pred-${n}`,
              unit: 'cm³',
              key: KEY,
              form: 'predict',
              ev: [KEY, right],
              judge: (v) => {
                ctx.sfx.whoosh?.();
                if (same(v, right)) {
                  st.level = st.mould[2];
                  paint();
                  return true;
                }
                st.his = Math.max(0, Math.min(v / base, st.mould[2] * 1.2));
                paint();
                ctx.later(
                  () =>
                    ctx.afterVoice(() => {
                      n += 1;
                      deal();
                    }, 1400),
                  300,
                );
                return { say: T.predNo(v), next: true, family: same(v, c.V * c.k * c.k) ? 'volume-k2' : undefined };
              },
            },
            () => {
              st.formula = `$${texN(c.k)}^3 \\times ${texN(c.V)} = ${texN(right)} \\text{ cm}^3$`;
              paint();
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the ratio found back from 175,5 cm³ ──
    const reverse = (next) => {
      st.view = 'reverse';
      const R = S.reverse;
      const k = Math.cbrt(R.V2 / R.V);
      st.cart = R.dims;
      st.cartWord = `${txtN(R.V)} cm³`;
      st.mould = scaleBox(R.dims, k);
      st.mouldWord = `${txtN(R.V2)} cm³`;
      st.level = st.mould[2];
      st.his = null;
      st.who = ['Inaya', 880];
      st.formula = `$${texN(R.V)} \\text{ cm}^3 \\longrightarrow ${texN(R.V2)} \\text{ cm}^3$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'mo-rev',
              key: KEY,
              form: 'reverse',
              ev: [KEY, round(k, 6)],
              judge: (v) => {
                if (same(v, k)) return true;
                if (same(v, R.V2 / R.V)) return { say: T.reverseCube, family: 'volume-k2' };
                return { say: T.reverseNo(v, volumeOf(scaleBox(R.dims, v))) };
              },
            },
            () => {
              st.formula = `$${texN(k)} \\times ${texN(k)} \\times ${texN(k)} = ${texN(R.V2 / R.V)}$`;
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — the flat tray ──
    const trap = (next) => {
      st.view = 'trap';
      st.cart = brick;
      st.cartWord = 'le petit moule';
      st.mould = [S.tray.a, S.tray.b, S.tray.c];
      st.mouldWord = 'le plateau';
      st.level = 0;
      st.who = ['Gabin', 880];
      st.formula = `$${texN(S.tray.a)} \\times ${texN(S.tray.b)} \\times ${texN(S.tray.c)} \\text{ cm}$`;
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'mo-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
            ctx.say(T.trapOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };

    // ── VARIER: Arthur's « × 4 » — his paste stops at half the mould × 2; then corrected ──
    const arthur = (next) => {
      st.view = 'arthur';
      st.mould = scaleBox(brick, S.k1);
      st.mouldWord = 'le grand moule';
      const base = st.mould[0] * st.mould[1];
      st.his = S.arthur / base;
      st.mouldTone = '';
      st.cart = brick;
      st.cartWord = `${txtN(V0)} cm³`;
      st.who = ['Arthur', 880];
      st.formula = `$${texN(V0)} \\times 4 = ${texN(S.arthur)} \\text{ cm}^3$`;
      paint();
      ctx.say(T.arthur);
      const right = volumeOf(st.mould);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.arthurQ, id: 'mo-arthur', list: S.arthurList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.arthurOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.fixQ,
                    small: T.fixSmall,
                    id: 'mo-fix',
                    unit: 'cm³',
                    judge: (v) => {
                      st.his = Math.max(0, Math.min(v / base, st.mould[2] * 1.2));
                      ctx.sfx.whoosh?.();
                      paint();
                      if (same(v, right)) return true;
                      if (same(v, S.arthur)) return { say: T.fixHalf(v), family: 'volume-k2' };
                      return { say: T.fixNo(v) };
                    },
                  },
                  () => {
                    st.formula = `$2^3 \\times ${texN(V0)} = ${texN(right)} \\text{ cm}^3$`;
                    paint();
                    ctx.say(T.fixOk, 'good');
                    ctx.afterVoice(next, 800);
                  },
                ),
              400,
            );
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([big, mid, dire, predict, reverse, trap, arthur, ecrire]).start();
  },
};
