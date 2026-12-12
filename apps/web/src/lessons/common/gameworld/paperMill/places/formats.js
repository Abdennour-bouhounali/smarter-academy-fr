/**
 * « Le moulin à papier » — place 3, « La salle des formats » (P3: the exponent of ONE power for a product or a quotient
 * of powers of the same number, by the definition). A big table the size of an A0 (1 m², 336 × 476 px at 0,4 px a
 * millimetre), its A1…A6 halvings faint; piles of A4, A5, A6, A7 on a shelf: he drags a sheet from a pile onto the table
 * and it snaps into the next free cell of its format (another format is refused, it glides back). The powers are CARDS
 * in the middle: pulled, a card opens into its factors (on top for a positive exponent, under the bar for a negative
 * one), the pairs go (place 1), and he types the exponent. VIVRE (eight A4 pages; A6 cards in an A2), DIRE, PRÉVOIR (five
 * cases, one by one), VARIER (A5 on an A1, two A4 side by side, Hugo's 10⁻⁸), ÉCRIRE, the window.
 */
import {
  PILES,
  SHELF,
  TABLE0,
  cardSvg,
  cellsOf,
  formatPx,
  formatsDecor,
  laidSvg,
  pileSvg,
  regionOf,
  sheetHeld,
  tableSvg,
  unfoldOf,
  unfoldTex,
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
  playSteps,
  pull,
  scene,
  showGesture,
} from './common';

/** The cards' column, between the table and the shelf. */
const CARD = { x: 508, y0: 250, y1: 390 };
const cellAt = (n, i) => cellsOf(n, TABLE0.x, TABLE0.y)[i];

export default {
  enter(ctx) {
    const T = ctx.story.talk.formats;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: formatsDecor() });
    const { sh } = sc;
    const st = {
      laid: [], // [{ n, i, cls }] sheets on the table
      lit: null, // a region that lights
      target: null, // a dotted region to pave
      piles: false, // the piles answer
      want: null, // the format the paving takes
      cards: null, // { a, x, y, op, open: [bool, bool], live }
      his: '', // HIS area drawn (svg)
      formula: '',
      people: ['Sami'],
      onLay: null,
    };
    // what the walk reads (apps/web/e2e/paper-mill.mjs)
    sh.view.pmState = () => ({
      laid: st.laid.length,
      want: st.want,
      piles: st.piles,
      cards: st.cards ? { open: st.cards.open.slice(), live: st.cards.live } : null,
      lit: Boolean(st.lit),
    });

    const paint = () => {
      let things = tableSvg({ lit: st.lit });
      if (st.target)
        things += `<rect x="${st.target[0]}" y="${st.target[1]}" width="${st.target[2]}" height="${st.target[3]}" class="pm-target pm-target--paper"/>`;
      for (const s of st.laid) things += laidSvg(cellAt(s.n, s.i), s.n, s.cls ?? '');
      if (st.lit)
        things += `<rect x="${st.lit[0]}" y="${st.lit[1]}" width="${st.lit[2]}" height="${st.lit[3]}" class="pm-lit pm-lit--edge"/>`;
      things += st.his;
      things += `<rect x="${SHELF.x}" y="${SHELF.y}" width="${SHELF.w}" height="${SHELF.h}" rx="10" class="pm-shelf"/><text x="${SHELF.x + 12}" y="${SHELF.y - 10}" class="pm-caption">les piles</text>`;
      st.people.forEach((p, i) => (things += who(p, 430 + i * 80, 700, 0.55)));
      things += zeroSvg(430 + st.people.length * 80, 700, 0.6);
      sc.set('things', things);
      let pieces = '';
      for (const n of [4, 5, 6, 7]) pieces += pileSvg(n, st.piles);
      if (st.cards) {
        const c = st.cards;
        const ys = [CARD.y0, CARD.y1];
        [c.x, c.y].forEach((e, i) => {
          pieces += cardSvg(i, c.a, e, CARD.x, ys[i], { live: c.live && !c.open[i], open: c.open[i] });
        });
        pieces +=
          c.op === '÷'
            ? `<line x1="${CARD.x - 60}" y1="${(CARD.y0 + CARD.y1) / 2}" x2="${CARD.x + 60}" y2="${(CARD.y0 + CARD.y1) / 2}" class="pm-bar"/>`
            : `<text x="${CARD.x}" y="${(CARD.y0 + CARD.y1) / 2 + 10}" text-anchor="middle" class="pm-op">×</text>`;
      }
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula || cardsTex(), 480, 40, 'pm-formula');
    };
    /** The formula line: the cards as written, or, once both are open, their factors and the pairs crossed out. */
    const cardsTex = () => {
      const c = st.cards;
      if (!c) return '';
      const w = (e) => `${c.a}^{${e}}`;
      const written = c.op === '÷' ? `\\dfrac{${w(c.x)}}{${w(c.y)}}` : `${w(c.x)} \\times ${w(c.y)}`;
      if (!c.open.every(Boolean)) return `$${written}$`;
      return `$${written} = ${unfoldTex(c.a, c.x, c.y, c.op, unfoldOf(c.x, c.y, c.op).pairs)}$`;
    };

    // ── a sheet from a pile onto the table (a click lays it too) ──
    const lay = (n) => {
      if (!st.piles) return false;
      if (n !== st.want) {
        ctx.sfx.bad();
        ctx.say(T.paveWrong, 'bad');
        return false;
      }
      return st.onLay ? st.onLay(n) : false;
    };
    carry(ctx, sc, {
      radius: 260,
      copy: () => true,
      piece: (id) => {
        if (!st.piles || !id?.startsWith('pile:')) return null;
        const n = Number(id.split(':')[1]);
        return { at: PILES[n], svg: (x, y) => sheetHeld(n, x, y) };
      },
      targets: () => [{ c: [TABLE0.x + 168, TABLE0.y + 238] }],
      drop: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        return lay(Number(id.split(':')[1]));
      },
      click: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        lay(Number(id.split(':')[1]));
      },
    });
    // ── a card pulled open (a click opens it too) ──
    pull(ctx, sc, 'piece', {
      live: (id) => Boolean(st.cards?.live && id?.startsWith('card:') && !st.cards.open[Number(id.split(':')[1])]),
      end: (id, last, start, moved) => {
        if (moved && Math.hypot(last[0] - start[0], last[1] - start[1]) < 30) return;
        clearVerdict(ctx);
        const i = Number(id.split(':')[1]);
        st.cards.open[i] = true;
        ctx.sfx.page?.();
        if (st.cards.open.every(Boolean)) st.cards.live = false;
        paint();
        if (!st.cards.live) st.onOpen?.();
      },
    });

    /** Pave `count` sheets An from cell `from` (one a gesture; `batch` a gesture past the first four) → then(). */
    const pave = ({ n, count, from = 0, q, how, batch = 1 }, then) => {
      st.piles = true;
      st.want = n;
      showGesture(ctx, sh, q, how);
      paint();
      let put = 0;
      st.onLay = () => {
        const k = put < 4 ? 1 : Math.min(batch, count - put);
        for (let j = 0; j < k; j += 1) st.laid.push({ n, i: from + put + j });
        put += k;
        ctx.sfx.tap?.();
        if (put >= count) {
          st.piles = false;
          st.onLay = null;
          paint();
          ctx.later(then, 400);
        } else paint();
        return true;
      };
    };
    /** The cards dealt live; once both are open → then(). */
    const openCards = (c, q, then) => {
      st.cards = { ...c, open: [false, false], live: true };
      st.formula = '';
      st.onOpen = () => ctx.later(then, 500);
      showGesture(ctx, sh, q, T.openHow);
      paint();
    };
    /** HIS area 2^v m² drawn beside the table (a sheet of the format −v, or « 2 m² and more » past the table). */
    const hisArea = (v) => {
      if (v <= 0 && v >= -12) {
        const [w, h] = formatPx(-v);
        const x = 400 - 6 - w;
        return `<g class="pm-laid pm-laid--his"><rect x="${Math.max(TABLE0.x, x)}" y="${TABLE0.y + 476 - h - 6}" width="${w}" height="${h}" rx="2"/></g><text x="${TABLE0.x + 168}" y="${TABLE0.y + 506}" text-anchor="middle" class="pm-caption is-no">ton aire : 2^${v} m²</text>`.replace(
          /2\^(-?\d+)/,
          (m, e) => `2<tspan dy="-8" font-size="12">${e}</tspan><tspan dy="8"> </tspan>`,
        );
      }
      return `<rect x="${TABLE0.x - 4}" y="${TABLE0.y - 4}" width="344" height="484" class="pm-outline pm-outline--his"/><text x="${TABLE0.x + 168}" y="${TABLE0.y + 506}" text-anchor="middle" class="pm-caption is-no">ton aire dépasse la table</text>`;
    };
    const reset = (o = {}) => {
      Object.assign(st, {
        laid: [],
        lit: null,
        target: null,
        piles: false,
        want: null,
        cards: null,
        his: '',
        formula: '',
        onLay: null,
        ...o,
      });
      paint();
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalPages, done: k > 0 },
          { text: T.goalCards, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: eight A4 pages ──
    const live1 = (next) => {
      sh.goals(null);
      reset();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.formats);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.pages);
          pave({ n: 4, count: 2 ** S.pages.m, q: T.paveQ, how: T.paveHow }, () => {
            ctx.say(T.paved);
            openCards({ a: 2, x: S.pages.m, y: -S.pages.n, op: '×' }, T.openQ, () => {
              ctx.say(T.opened);
              askNumber(
                ctx,
                sh,
                {
                  q: T.expQ,
                  small: T.expSmall,
                  id: 'fo-pages',
                  key: KEY,
                  form: 'explain',
                  ev: [KEY, S.pages.m - S.pages.n],
                  judge: (v) => {
                    if (v === S.pages.m - S.pages.n) {
                      st.his = '';
                      return true;
                    }
                    st.his = Number.isInteger(v) ? hisArea(v) : '';
                    paint();
                    return { say: T.expNo(v), family: v === -12 ? 'multiplie' : v === -7 ? 'cote' : undefined };
                  },
                },
                () => {
                  st.lit = regionOf(1, 0, TABLE0.x, TABLE0.y);
                  paint();
                  ctx.say(T.pagesOk, 'good');
                  ctx.afterVoice(() => {
                    goals(1);
                    next();
                  }, 900);
                },
              );
            });
          });
        }, 300);
      }, 300);
    };
    // ── VIVRE 2: A6 cards in an A2 ──
    const live2 = (next) => {
      const { big, small } = S.cards;
      reset({ target: regionOf(big, 0, TABLE0.x, TABLE0.y) });
      ctx.say(T.cards);
      pave({ n: small, count: 2 ** (small - big), q: T.cardsQ, how: T.cardsHow, batch: 4 }, () => {
        st.target = null;
        ctx.say(T.cardsPaved);
        ctx.afterVoice(
          () =>
            openCards({ a: 2, x: -big, y: -small, op: '÷' }, T.cardsOpen, () =>
              askNumber(
                ctx,
                sh,
                {
                  q: T.cardsExpQ,
                  small: T.expSmall,
                  id: 'fo-cards',
                  key: KEY,
                  form: 'explain',
                  judge: (v) =>
                    v === small - big
                      ? true
                      : { say: T.cardsExpNo(v), family: v === -(small + big) || v === -4 ? 'cote' : undefined },
                },
                () =>
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.cardsCountQ,
                      small: 'tape le nombre',
                      id: 'fo-cards-count',
                      judge: (v) => (v === 2 ** (small - big) ? true : { say: T.cardsCountNo(v) }),
                    },
                    () => {
                      ctx.say(T.cardsOk, 'good');
                      ctx.afterVoice(() => {
                        goals(2);
                        next();
                      }, 900);
                    },
                  ),
              ),
            ),
          300,
        );
      });
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      reset({ laid: Array.from({ length: 8 }, (_, i) => ({ n: 4, i })), lit: regionOf(1, 0, TABLE0.x, TABLE0.y) });
      st.formula = '$2^{3} \\times 2^{-4}$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'fo-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = `$2^{3} \\times 2^{-4} = ${unfoldTex(2, 3, -4, '×', 3)} = 2^{-1}$`;
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'fo-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: by eye, then the exponent; the sheets fly onto the table and the factors unfold; a new case after a miss ──
    const predict = (next) => {
      let k = 0;
      const said = [T.case1, T.case2, T.case3, T.case4, T.case5];
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const r = unfoldOf(c.x, c.y, c.op);
        const w = (e) => `${c.a}^{${e}}`;
        const written = c.op === '÷' ? `\\dfrac{${w(c.x)}}{${w(c.y)}}` : `${w(c.x)} \\times ${w(c.y)}`;
        reset({ people: ['Sami', 'Maëlle'] });
        st.formula = `$${written}$`;
        paint();
        ctx.say(k === 0 ? `${T.predict} ${said[0]}` : said[k % said.length]);
        ctx.afterVoice(
          () =>
            askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `fo-est-${k}` }, () =>
              askNumber(
                ctx,
                sh,
                {
                  q: T.predictQ(written, c.a),
                  small: T.predictSmall,
                  id: `fo-pred-${k}`,
                  key: KEY,
                  form: 'predict',
                  ev: [KEY, r.e],
                  judge: (v) => {
                    const right = v === r.e;
                    play(c, written, () => {
                      if (right) {
                        ctx.say(r.e === 0 ? T.zero : T.predOk, 'good');
                        ctx.afterVoice(next, 1200);
                        return;
                      }
                      ctx.afterVoice(() => {
                        k += 1;
                        deal();
                      }, 1800);
                    });
                    if (right) return true;
                    return {
                      say: T.predNo(v),
                      next: true,
                      family: v === c.x * c.y ? 'multiplie' : Math.abs(v) === Math.abs(r.e) ? 'cote' : undefined,
                    };
                  },
                },
                () => {},
              ),
            ),
          300,
        );
      };
      /** The sheets of a case in 2 fly onto the table (2^x sheets of A(−y), or 2^(x−y) of A(−y) in a quotient). */
      const play = (c, written, then) => {
        const r = unfoldOf(c.x, c.y, c.op);
        const steps = [];
        if (c.a === 2) {
          const count = c.op === '÷' ? 2 ** (c.x - c.y) : 2 ** c.x;
          const n = -c.y;
          const per = Math.max(1, Math.ceil(count / 8));
          for (let i = 0; i < count; i += per)
            steps.push(() => {
              for (let j = i; j < Math.min(count, i + per); j += 1) st.laid.push({ n, i: j });
              ctx.sfx.tap?.();
              paint();
            });
          steps.push(() => {
            const fmt = c.op === '÷' ? -c.x : -(c.x + c.y);
            if (fmt >= 0) st.lit = regionOf(fmt, 0, TABLE0.x, TABLE0.y);
            paint();
          });
        }
        steps.push(() => {
          st.formula = `$${written} = ${unfoldTex(c.a, c.x, c.y, c.op, 0)}$`;
          paint();
        });
        steps.push(() => {
          st.formula = `$${written} = ${unfoldTex(c.a, c.x, c.y, c.op, r.pairs)} = ${c.a}^{${r.e}}$`;
          ctx.sfx.bonus?.();
          paint();
        });
        playSteps(ctx, steps, then, 420);
      };
      deal();
    };

    // ── VARIER: the reverse — how many A5 cover an A1 ──
    const reverse = (next) => {
      const { small, big } = S.reverse;
      reset({ target: regionOf(big, 0, TABLE0.x, TABLE0.y), people: ['Sami'] });
      st.formula = `$2^{k} \\times 2^{-${small}} = 2^{-${big}}$`;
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
              id: 'fo-reverse',
              key: KEY,
              form: 'reverse',
              ev: [KEY, small - big],
              judge: (v) => {
                if (!Number.isInteger(v) || v < 0 || v > small)
                  return { say: `Tape un exposant entier, de 0 à ${small}.` };
                st.laid = Array.from({ length: 2 ** v }, (_, i) => ({
                  n: small,
                  i,
                  cls: v === small - big ? '' : 'pm-laid--his',
                }));
                paint();
                return v === small - big ? true : { say: T.reverseNo(v) };
              },
            },
            () => {
              st.lit = st.target;
              st.target = null;
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — two A4 side by side make an A3, not 2⁻⁸ ──
    const trap = (next) => {
      const { n } = S.trap;
      reset({ people: ['Hugo', 'Sami'] });
      st.formula = `$2^{-${n}} + 2^{-${n}} = 2^{-${2 * n}} \\;?$`;
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          pave({ n, count: 2, q: T.trapLayQ, how: T.paveHow }, () => {
            st.lit = regionOf(n - 1, 0, TABLE0.x, TABLE0.y);
            paint();
            ctx.say(T.trapShow, 'good');
            ctx.learn.miss('somme', {});
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.trapQ,
                    small: T.expSmall,
                    id: 'fo-trap',
                    key: KEY,
                    form: 'trap',
                    ev: [KEY, -(n - 1)],
                    judge: (v) =>
                      v === -(n - 1) ? true : { say: T.trapNo(v), family: v === -2 * n ? 'somme' : undefined },
                  },
                  () => {
                    st.formula = `$2^{-${n}} + 2^{-${n}} = 2^{-${n - 1}}$`;
                    paint();
                    ctx.say(T.trapOk, 'good');
                    ctx.afterVoice(next, 900);
                  },
                ),
              300,
            );
          }),
        300,
      );
    };

    // ── VARIER: Hugo's 10⁻⁸ ──
    const hugo = (next) => {
      const { a, x, y } = S.hugo;
      reset({ people: ['Hugo', 'Sami'] });
      st.formula = `$${a}^{${x}} \\times ${a}^{${y}} = ${a}^{${S.hugo.wrong}} \\;?$`;
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.hugoQ, id: 'fo-hugo', list: S.hugoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.hugoOk, 'good');
            st.formula = `$${a}^{${x}} \\times ${a}^{${y}} = ${unfoldTex(a, x, y, '×', 0)}$`;
            paint();
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.hugoValQ,
                    small: T.expSmall,
                    id: 'fo-hugo-val',
                    key: KEY,
                    form: 'decide',
                    judge: (v) =>
                      v === x + y ? true : { say: T.hugoValNo(v), family: v === x * y ? 'multiplie' : undefined },
                  },
                  () => {
                    st.formula = `$${a}^{${x}} \\times ${a}^{${y}} = ${unfoldTex(a, x, y, '×', Math.min(x, -y))} = ${a}^{${x + y}}$`;
                    paint();
                    ctx.afterVoice(next, 700);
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
    beats([live1, live2, dire, predict, reverse, trap, hugo, ecrire]).start();
  },
};
