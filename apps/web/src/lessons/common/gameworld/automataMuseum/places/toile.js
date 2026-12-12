/**
 * « Le musée des automates » — place 2, « La toile de fond » (P2, K.facteurs: the smallest common multiple from the
 * prime decompositions). Behind the puppets a painted canvas turns on two rollers; two friezes are printed on it. Where
 * its ends are sewn, a frieze that does not fit is CUT. Under it, the two numbers' PRIME CARDS on two shelves, and the
 * rail « longueur de la toile »: the cards he carries there make the length (their product), two lamps say whether it
 * contains each motif, « Coudre » sews the canvas at that length — each frieze whole (its count beside it) or cut.
 * VIVRE: 30 and 50 as cards (2 × 3 × 5 and 2 × 5 × 5) until 150; then 36 and 120 with one drawer per prime and its
 * exponent typed (360). DIRE (the exponent kept for 2 — « le plus grand exposant »; the 5 of one side alone), PRÉVOIR
 * (the smallest length, typed, then HIS canvas is sewn; a new pair after a miss), VARIER (63 and 105 by the cards only;
 * Nino's « 21 »; a multiple read without calculating), ÉCRIRE (a brevet copy), the window.
 */
import {
  RAIL,
  SHELF,
  canvasSvg,
  cardSvg,
  cardsSaid,
  drawersSvg,
  holds,
  lacking,
  lampsSvg,
  lcm,
  lcmPowers,
  museumSvg,
  powTex,
  powersOf,
  primeFactors,
  productTex,
  railAt,
  railSvg,
  shelfAt,
  shelfSvg,
  texN,
  valueOf,
  who,
  zeroSvg,
} from '../field';
import { ask, askChoice, askWhole, askWholes, beats, carry, clearVerdict, nextCase, scene } from './common';

/** The motifs of each canvas, by goal. */
const KINDS = [
  ['tree', 'cloud'],
  ['flower', 'house'],
];

export default {
  enter(ctx) {
    const T = ctx.story.talk.toile;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: museumSvg(600) });
    const { sh } = sc;
    const st = {
      a: S.first[0],
      b: S.first[1],
      kinds: KINDS[0],
      L: null, // the canvas sewn at L cm (null: not sewn)
      long: false,
      sewing: false,
      cards: { L: [], R: [] }, // the shelves' cards
      rail: [], // ids on the rail, in the order he put them
      drawers: null, // goal 2: { primes, exps }
      shelves: true, // the shelves are drawn (the cards are shown)
      canvas: true, // the canvas is drawn
      live: false,
      busy: false,
      formula: '',
      extra: '',
    };
    // what the walk reads (apps/web/e2e/automata-museum.mjs)
    sh.view.amState = () => ({
      a: st.a,
      b: st.b,
      L: st.L,
      rail: st.rail.map(valueOfId),
      drawers: st.drawers ? [...st.drawers.exps] : null,
      live: st.live,
      busy: st.busy,
      formula: st.formula,
    });
    const valueOfId = (id) => st.cards[id[0]][Number(id.slice(2))];
    const railCards = () => st.rail.map(valueOfId);
    const product = () => railCards().reduce((v, p) => v * p, 1);
    const placeOf = (id) => {
      const i = st.rail.indexOf(id);
      if (i >= 0) return railAt(i, st.rail.length);
      return shelfAt(id[0], Number(id.slice(2)), st.cards[id[0]].length);
    };

    const paint = () => {
      let things = '';
      if (st.canvas)
        things += canvasSvg(
          st.L,
          [
            { len: st.a, kind: st.kinds[0] },
            { len: st.b, kind: st.kinds[1] },
          ],
          { long: st.long, sewing: st.sewing },
        );
      if (st.shelves) {
        things += shelfSvg('L', String(st.a)) + shelfSvg('R', String(st.b));
        if (st.drawers) {
          const { primes, exps } = st.drawers;
          things += drawersSvg(primes, exps);
          const v = exps.every(Number.isInteger) ? valueOf(primes.map((p, i) => ({ p, e: exps[i] }))) : null;
          things += lampsSvg(RAIL[0], RAIL[1] + RAIL[3], RAIL[2], [
            { text: `contient ${st.a}`, on: v !== null && v % st.a === 0 },
            { text: `contient ${st.b}`, on: v !== null && v % st.b === 0 },
          ]);
        } else if (st.live || st.rail.length)
          things += railSvg(st.rail.length ? product() : 0, [
            { text: `contient ${st.a}`, on: holds(railCards(), primeFactors(st.a)) },
            { text: `contient ${st.b}`, on: holds(railCards(), primeFactors(st.b)) },
          ]);
      }
      things += who('Lise', 90, 700) + zeroSvg(200, 706, 0.82);
      if (st.extra) things += who(st.extra, 860, 700);
      sc.set('things', things);
      // the cards: on their shelf or on the rail (a card that answers the hand is a piece)
      let pieces = '';
      if (st.shelves)
        for (const side of ['L', 'R'])
          st.cards[side].forEach((p, i) => {
            const id = `${side}-${i}`;
            const [x, y] = placeOf(id);
            pieces += cardSvg(x, y, p, {
              piece: st.live && !st.drawers ? id : '',
              cls: st.rail.includes(id) ? 'is-rail' : '',
              w: st.cards[side].length > 4 ? 38 : 48,
            });
          });
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 30, 'am-formula');
    };

    /** The rail changed (his gesture): the canvas he sewed is unsewn, the formula follows the cards. */
    const railChanged = () => {
      st.L = null;
      st.long = false;
      clearVerdict(ctx);
      st.formula = st.rail.length ? `$${productTex(railCards())} = ${texN(product())}$` : '';
      ctx.sfx.tap?.();
      paint();
    };
    const toRail = (id) => {
      if (st.rail.includes(id)) st.rail = st.rail.filter((x) => x !== id);
      else st.rail = [...st.rail, id];
      railChanged();
      return true;
    };
    carry(ctx, sc, {
      radius: 150,
      piece: (id) => {
        if (!st.live || st.busy || st.drawers) return null;
        const p = valueOfId(id);
        return { at: placeOf(id), svg: (x, y) => cardSvg(x, y, p, { cls: 'is-lifted' }) };
      },
      targets: (id) =>
        st.rail.includes(id)
          ? [{ c: [SHELF[id[0]][0] + SHELF[id[0]][2] / 2, SHELF[id[0]][1] + 60] }]
          : [{ c: [RAIL[0] + RAIL[2] / 2, RAIL[1] + 60] }],
      drop: (id) => toRail(id),
      click: (id) => {
        if (!st.live || st.busy || st.drawers) return;
        toRail(id);
      },
    });

    /** The canvas sewn at L cm: each frieze whole or cut; `right` its smallest length. → the verdict's facts */
    const sew = (L) => {
      st.L = L;
      st.long = L > lcm(st.a, st.b) && L % st.a === 0 && L % st.b === 0;
      st.sewing = true;
      paint();
      ctx.sfx.whoosh?.();
      ctx.later(() => {
        st.sewing = false;
        paint();
      }, 700);
      return { inA: L % st.a === 0, inB: L % st.b === 0 };
    };
    /** What is wrong with HIS length (null: it is the smallest). */
    const lengthSay = (L) => {
      const { inA, inB } = { inA: L % st.a === 0, inB: L % st.b === 0 };
      if (!inA && !inB) return T.cutBoth(L);
      if (!inA) return T.cutOne(L, st.a);
      if (!inB) return T.cutOne(L, st.b);
      if (L === lcm(st.a, st.b)) return null;
      return T.tooLong(L);
    };
    const familyOf = (L) =>
      L === st.a + st.b
        ? 'somme'
        : L === st.a * st.b && L !== lcm(st.a, st.b)
          ? 'produit'
          : L % st.a === 0 && L % st.b === 0 && L !== lcm(st.a, st.b)
            ? 'produit'
            : st.a % L === 0 && st.b % L === 0
              ? 'pgcd'
              : undefined;

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalSew, done: k > 0 },
          { text: T.goalPowers, done: k > 1 },
        ],
        ctx.place.name,
      );

    /** Two numbers and their cards on the shelves. */
    const deal = (a, b, kinds = KINDS[0]) => {
      st.a = a;
      st.b = b;
      st.kinds = kinds;
      st.cards = { L: primeFactors(a), R: primeFactors(b) };
      st.rail = [];
      st.L = null;
      st.long = false;
      st.drawers = null;
      st.formula = '';
    };

    // ── VIVRE 1: 30 and 50, cards carried to the rail, the canvas sewn until 150 ──
    const live1 = (next) => {
      sh.goals(null);
      deal(...S.first);
      paint();
      ctx.say(T.hello);
      const sewHere = () => {
        if (!st.live || st.busy) return;
        ctx.touch?.();
        clearVerdict(ctx);
        if (!st.rail.length) {
          ctx.sfx.bad();
          ctx.say(T.railEmpty, 'bad');
          return;
        }
        const L = product();
        sew(L);
        const need = lcmPowers(powersOf(st.a), powersOf(st.b));
        const needCards = need.flatMap(({ p, e }) => Array(e).fill(p));
        const say = lengthSay(L);
        if (!say) {
          st.live = false;
          go.disabled = true;
          goals(1);
          ctx.sfx.good();
          ctx.say(T.sewOk, 'good');
          ctx.afterVoice(() => {
            sh.setDock();
            next();
          }, 1200);
          return;
        }
        ctx.sfx.bad();
        if (L % st.a === 0 && L % st.b === 0) {
          ctx.learn.miss('produit', {});
          ctx.say(T.extra(cardsSaid(lacking(needCards, railCards()))), 'bad');
          return;
        }
        // the motif that is cut: what its decomposition lacks on the rail
        const cut = L % st.a ? st.a : st.b;
        const miss = lacking(railCards(), primeFactors(cut));
        if (L % st.a && L % st.b) ctx.say(T.cutBoth(L), 'bad');
        else ctx.say(T.lacks(cardsSaid(miss), productTex(primeFactors(cut))), 'bad');
      };
      const go = ctx.button(T.sewBtn, 'am-sew', 'k2-btn--go');
      go.onclick = sewHere;
      ctx.afterVoice(() => {
        goals(0);
        st.live = true;
        paint();
        ctx.say(T.first);
        sh.setDock(ask(ctx, T.sewQ, T.sewHow), go);
      }, 300);
    };

    // ── VIVRE 2: 36 and 120, one drawer per prime, the exponents typed ──
    const live2 = (next) => {
      deal(...S.powers, KINDS[1]);
      const primes = [...new Set([...primeFactors(st.a), ...primeFactors(st.b)])].sort((x, y) => x - y);
      st.drawers = { primes, exps: primes.map(() => null) };
      st.live = true;
      st.formula = `$${st.a} = ${powTex(powersOf(st.a))}$ et $${texN(st.b)} = ${powTex(powersOf(st.b))}$`;
      paint();
      ctx.say(T.powers);
      ctx.afterVoice(() => {
        const q = askWholes(
          ctx,
          sh,
          {
            q: T.powersQ,
            small: T.powersHow,
            whole: T.wholeExp,
            min: 0,
            fields: primes.map((p) => ({ label: T.expLabel(p), unit: '' })),
            go: T.sewBtn,
            id: 'to-powers',
            onEdit: () => {
              st.drawers.exps = q.fields.map((f) => {
                const v = f.value();
                return Number.isInteger(v) && v >= 0 && v <= 6 ? v : null;
              });
              st.L = null;
              st.long = false;
              paint();
            },
            judge: (es) => {
              if (es.some((e) => e > 6)) return { say: T.expBig };
              st.drawers.exps = es;
              const L = valueOf(primes.map((p, i) => ({ p, e: es[i] })));
              sew(L);
              const fa = powersOf(st.a);
              const fb = powersOf(st.b);
              const low = primes.find((p, i) => {
                const need = Math.max(fa.find((f) => f.p === p)?.e ?? 0, fb.find((f) => f.p === p)?.e ?? 0);
                return es[i] < need;
              });
              if (low !== undefined) {
                const i = primes.indexOf(low);
                const cut = L % st.a ? (L % st.b ? null : st.a) : st.b;
                return {
                  say: cut === null ? T.cutBoth(L) : T.expLow(`${low}^{${es[i]}}`, cut),
                  family:
                    (fa.find((f) => f.p === low)?.e ?? 0) !== (fb.find((f) => f.p === low)?.e ?? 0)
                      ? 'pgcd'
                      : undefined,
                };
              }
              if (L !== lcm(st.a, st.b)) {
                const high = primes.find((p, i) => {
                  const need = Math.max(fa.find((f) => f.p === p)?.e ?? 0, fb.find((f) => f.p === p)?.e ?? 0);
                  return es[i] > need;
                });
                return { say: T.expHigh(`${high}^{${es[primes.indexOf(high)]}}`), family: 'produit' };
              }
              return true;
            },
          },
          () => {
            st.live = false;
            st.formula = `$${powTex(lcmPowers(powersOf(st.a), powersOf(st.b)))} = ${texN(st.L)}$`;
            goals(2);
            paint();
            ctx.say(T.powersOk, 'good');
            ctx.afterVoice(() => {
              sh.setDock();
              next();
            }, 1200);
          },
        );
      }, 300);
    };

    // ── DIRE: the exponent kept for 2; the 5 of one side alone (the words are named) ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'to-dire1', list: S.exponent, key: KEY, form: 'explain' }, () => {
          ctx.say(T.named1, 'good');
          ctx.afterVoice(() => {
            askChoice(ctx, sh, { q: T.dire2Q, id: 'to-dire2', list: S.five, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            });
          }, 500);
        });
      }, 300);
    };

    /** Two numbers shown as their decompositions (the cards on the shelves, not pieces), the canvas empty. */
    const show = (a, b) => {
      deal(a, b);
      st.live = false;
      st.formula = `$${texN(a)} = ${powTex(powersOf(a))}$ et $${texN(b)} = ${powTex(powersOf(b))}$`;
    };

    // ── PRÉVOIR: the smallest length, typed; HIS canvas is sewn; a new pair when he asks ──
    const predict = (next) => {
      sh.setDock();
      let k = 0;
      const dealCase = () => {
        const [a, b] = S.predict[k % S.predict.length];
        show(a, b);
        paint();
        const right = lcm(a, b);
        const id = `to-pred-${k}`;
        const again = () =>
          nextCase(ctx, q, T.nextBtn, id, () => {
            k += 1;
            dealCase();
          });
        const q = askWhole(
          ctx,
          sh,
          {
            q: T.predictQ(a, b),
            small: T.predictSmall,
            whole: T.wholeLen,
            id,
            unit: 'cm',
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              sew(v);
              const say = lengthSay(v);
              if (!say) {
                ctx.later(() => ctx.afterVoice(next, 900), 800);
                return true;
              }
              ctx.later(again, 700);
              const fam = familyOf(v);
              return { say, next: true, ...(fam ? { family: fam } : {}) };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(dealCase, 300);
    };

    // ── VARIER 1: the cards alone, no canvas ──
    const cardsOnly = (next) => {
      sh.setDock();
      show(...S.cardsOnly);
      st.canvas = false;
      paint();
      const [a, b] = S.cardsOnly;
      const right = lcm(a, b);
      ctx.say(T.cardsOnly);
      ctx.afterVoice(() => {
        askWhole(
          ctx,
          sh,
          {
            q: T.cardsQ(a, b),
            small: T.predictSmall,
            whole: T.wholeLen,
            id: 'to-cards',
            key: KEY,
            form: 'apply',
            ev: [KEY, right],
            judge: (v) => {
              if (v === right) return true;
              if (v % a) return { say: T.notMultiple(v, a), family: familyOf(v) };
              if (v % b) return { say: T.notMultiple(v, b), family: familyOf(v) };
              return { say: T.notSmallest(v), family: 'produit' };
            },
          },
          () => {
            st.formula = `$${powTex(lcmPowers(powersOf(a), powersOf(b)))} = ${right}$`;
            paint();
            ctx.say(T.cardsOk, 'good');
            ctx.afterVoice(next, 900);
          },
        );
      }, 300);
    };

    // ── VARIER 2: Nino's « 21 » ──
    const nino = (next) => {
      sh.setDock();
      st.extra = 'Nino';
      st.formula = `$3 \\times 7 = ${S.nino}$`;
      paint();
      ctx.say(T.nino);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.ninoQ, id: 'to-nino', list: S.ninoSays, key: KEY, form: 'decide' }, () => {
          ctx.say(T.ninoOk, 'good');
          ctx.afterVoice(() => {
            st.extra = '';
            paint();
            next();
          }, 800);
        });
      }, 400);
    };

    // ── VARIER 3: a multiple read without calculating ──
    const inside = (next) => {
      sh.setDock();
      st.shelves = false;
      st.formula = '$2^{4} \\times 3 \\times 5$ et $2^{3} \\times 5$';
      paint();
      ctx.say(T.inside);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.insideQ, id: 'to-inside', list: S.inside, key: KEY, form: 'decide' }, () => {
          ctx.say(T.insideOk, 'good');
          ctx.afterVoice(next, 800);
        });
      }, 300);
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
    beats([live1, live2, dire, predict, cardsOnly, nino, inside, ecrire]).start();
  },
};
