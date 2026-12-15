/**
 * « La récolte du rucher » — place 2, « L’étiqueteuse » (P2: write the decomposition with powers). Inès's labelling
 * bench: a lot's labels in a row, a carton whose label is made of PILES, two trays. VIVRE: he piles the equal labels of
 * 72 (a pile shows how many it holds — the small number at its top: the exponent), then pulls each pile off a closed
 * carton's label (2² × 3² × 5): it unfolds into its equal labels, and he types the pots. DIRE (what the exponent
 * counts), PRÉVOIR (the pots of a carton labelled 2³, typed; the carton opens box by box; a new carton after a miss),
 * VARIER (1 400 piled and its exponents typed; Sacha's 2 × 3³ = 18; two identical trays: 196 = 14 × 14, a full square —
 * 72 cannot), ÉCRIRE (a brevet copy), the window. « exposant » is said from DIRE on.
 */
import {
  TRAYS,
  benchAt,
  cartonSvg,
  labelSvg,
  loneLabel,
  onTray,
  openedSvg,
  powTex,
  productTex,
  squareSvg,
  texN,
  traySvg,
  traysMatch,
  valueOf,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene, showGesture } from './common';

const BENCH_Y = 250;
/** The closed carton and where each pile of its label stands. */
const CARTON = { x: 480, y: 450, w: 400, h: 210 };
const onCarton = (i, k) => [CARTON.x + (i - (k - 1) / 2) * 110, CARTON.y + 10];
const benchArt = () => `<rect width="960" height="712" fill="#f6f2e8"/>
  <rect width="960" height="600" fill="#f2f3f8"/>
  <path d="M0 600h960" stroke="#e4ddcc" stroke-width="3"/>
  <rect x="40" y="186" width="880" height="130" rx="16" fill="#fbf6ea"/>
  <rect x="40" y="304" width="880" height="14" rx="6" fill="#efe4cc"/>`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.etiquettes;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: benchArt() });
    const { sh } = sc;
    const st = {
      N: null, // the number whose labels lie on the bench
      piles: [], // the piles on the bench, in order: { p, n }
      mode: null, // 'pile' | 'open' | 'trays' | null (nothing moves)
      carton: null, // the closed carton: its label's piles { p, e, off }
      cartonText: '',
      box: null, // a carton of the prediction: { p, e, open }
      bare: false, // the piles wait for their exponents: the count on a badge, the line as the long product
      loose: [], // the trays' labels: { v, at: 'A' | 'B' | null (the bench) }
      trays: false, // the two trays are out
      square: null, // the full square built: its side
      formula: '',
      extra: '',
      onDone: null,
      onLaid: null, // a label of the trays has moved: (tray 1, tray 2, bench)
    };
    // what the walk reads (apps/web/e2e/honey-harvest.mjs)
    sh.view.hhState = () => ({
      mode: st.mode,
      piles: st.piles.map((p) => `${p.p}^${p.n}`),
      carton: st.carton ? st.carton.map((c) => c.off) : null,
      loose: st.loose.map((l) => l.at),
      box: st.box,
    });

    const pilesTex = () =>
      st.bare
        ? productTex(st.piles.flatMap((x) => Array(x.n).fill(x.p)))
        : st.piles.map((x) => (x.n > 1 ? `${texN(x.p)}^{${x.n}}` : texN(x.p))).join(' \\times ');
    /** The small number at the top of a pile of n: its exponent — not before he has typed it (`bare`: a badge counts). */
    const supOf = (n) => (n > 1 && !st.bare ? String(n) : '');
    /** Where each label of the trays stands: on its tray, or at its own place on the bench. */
    const looseAt = (i) => {
      const { at } = st.loose[i];
      return at
        ? onTray(at, st.loose.slice(0, i).filter((l) => l.at === at).length)
        : benchAt(i, st.loose.length, BENCH_Y);
    };
    const paint = () => {
      let things = '';
      if (st.carton) {
        things += cartonSvg(CARTON.x, CARTON.y, CARTON.w, CARTON.h, '', 'is-big');
        things += `<rect class="hh-carton__label" x="${CARTON.x - 180}" y="${CARTON.y - 40}" width="360" height="100" rx="12"/>`;
        if (st.cartonText)
          things += `<text class="hh-carton__count" x="${CARTON.x}" y="${CARTON.y + 90}" text-anchor="middle">${st.cartonText}</text>`;
      }
      if (st.box) {
        if (st.box.open) things += openedSvg(st.box.p, st.box.e, 180, 340, 600, 250);
        else {
          things += cartonSvg(CARTON.x, CARTON.y, 300, 190, '', 'is-big');
          things += labelSvg(CARTON.x, CARTON.y, String(st.box.p), { sup: String(st.box.e), r: 40 });
        }
      }
      if (st.trays) things += traySvg(...TRAYS.A, 'Plateau 1') + traySvg(...TRAYS.B, 'Plateau 2');
      if (st.square !== null) things += squareSvg(st.square, 340, 96, 280);
      things += who('Inès', 820, 704) + zeroSvg(900, 706, 0.82);
      if (st.extra) things += who(st.extra, 740, 704);
      sc.set('things', things);
      let pieces = st.piles
        .map((x, i) => {
          const [cx, cy] = benchAt(i, st.piles.length, BENCH_Y);
          return labelSvg(cx, cy, String(x.p), {
            n: x.n,
            sup: supOf(x.n),
            piece: st.mode === 'pile' ? `pile-${i}` : '',
          });
        })
        .join('');
      if (st.carton)
        pieces += st.carton
          .map((c, i) => {
            if (c.off) return '';
            const [cx, cy] = onCarton(i, st.carton.length);
            return labelSvg(cx, cy, String(c.p), {
              n: c.e,
              sup: c.e > 1 ? String(c.e) : '',
              piece: st.mode === 'open' ? `cpile-${i}` : '',
            });
          })
          .join('');
      pieces += st.loose
        .map((l, i) => {
          const [cx, cy] = looseAt(i);
          return labelSvg(cx, cy, String(l.v), {
            ...(l.at ? { r: 24 } : {}),
            piece: st.mode === 'trays' ? `tl-${i}` : '',
          });
        })
        .join('');
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 30, 'hh-formula');
    };

    // ── the piles: equal labels merge ──
    const pileFormula = () => (st.N ? `$${texN(st.N)} = ${pilesTex()}$` : '');
    const merge = (i, j) => {
      const a = st.piles[i];
      const b = st.piles[j];
      if (!a || !b || i === j) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      if (a.p !== b.p) {
        ctx.sfx.bad();
        ctx.say(T.pileNo, 'bad');
        return false;
      }
      b.n += a.n;
      st.piles.splice(i, 1);
      st.formula = pileFormula();
      ctx.sfx.tap?.();
      paint();
      if (new Set(st.piles.map((x) => x.p)).size === st.piles.length) st.onDone?.();
      return true;
    };
    /** A carton's pile pulled off its label: it unfolds into its equal labels on the bench. */
    const unfold = (i) => {
      const c = st.carton?.[i];
      if (!c || c.off || st.mode !== 'open') return false;
      ctx.touch?.();
      c.off = true;
      st.piles.push(...Array.from({ length: c.e }, () => ({ p: c.p, n: 1 })));
      ctx.sfx.tap?.();
      if (st.carton.every((x) => x.off))
        st.formula = `$${powTex(st.carton)} = ${productTex(st.piles.map((x) => x.p))}$`;
      paint();
      if (st.carton.every((x) => x.off)) st.onDone?.();
      return true;
    };
    /** The label i moved to tray `t`, from the bench or from the other tray (null: back to the bench). */
    const put = (i, t) => {
      const l = st.loose[i];
      if (!l || l.at === t || st.mode !== 'trays') return false;
      ctx.touch?.();
      clearVerdict(ctx);
      l.at = t;
      ctx.sfx.tap?.();
      paint();
      const on = (name) => st.loose.filter((x) => x.at === name).map((x) => x.v);
      st.onLaid?.(on('A'), on('B'), on(null));
      return true;
    };
    carry(ctx, sc, {
      radius: 220,
      piece: (id) => {
        const [kind, v] = id.split('-');
        const i = Number(v);
        if (kind === 'pile' && st.mode === 'pile' && st.piles[i]) {
          const x = st.piles[i];
          return {
            at: benchAt(i, st.piles.length, BENCH_Y),
            svg: (cx, cy) => labelSvg(cx, cy, String(x.p), { n: x.n, sup: supOf(x.n), cls: 'is-lifted' }),
          };
        }
        if (kind === 'cpile' && st.mode === 'open' && st.carton[i] && !st.carton[i].off) {
          const c = st.carton[i];
          return {
            at: onCarton(i, st.carton.length),
            svg: (cx, cy) =>
              labelSvg(cx, cy, String(c.p), { n: c.e, sup: c.e > 1 ? String(c.e) : '', cls: 'is-lifted' }),
          };
        }
        if (kind === 'tl' && st.mode === 'trays' && st.loose[i])
          return {
            at: looseAt(i),
            svg: (cx, cy) => labelSvg(cx, cy, String(st.loose[i].v), { cls: 'is-lifted' }),
          };
        return null;
      },
      targets: (id) => {
        const [kind, v] = id.split('-');
        if (kind === 'pile')
          return st.piles
            .map((_, j) => ({ c: benchAt(j, st.piles.length, BENCH_Y), j }))
            .filter((t) => t.j !== Number(v));
        if (kind === 'cpile') return [{ c: [480, BENCH_Y] }];
        return [
          { c: TRAYS.A, t: 'A' },
          { c: TRAYS.B, t: 'B' },
          // a label already laid may go back to the bench
          ...(st.loose[Number(v)].at ? [{ c: [480, BENCH_Y], t: null }] : []),
        ];
      },
      drop: (id, slot) => {
        const [kind, v] = id.split('-');
        if (kind === 'pile') return merge(Number(v), slot.j);
        if (kind === 'cpile') return unfold(Number(v));
        return put(Number(v), slot.t);
      },
      click: (id) => {
        const [kind, v] = id.split('-');
        const i = Number(v);
        if (kind === 'pile') {
          const j = st.piles.findIndex((x, k) => k !== i && x.p === st.piles[i]?.p);
          if (j < 0) {
            ctx.sfx.bad();
            ctx.say(T.pileFull, 'bad');
            return;
          }
          merge(i, j);
        } else if (kind === 'cpile') unfold(i);
        else if (st.loose[i].at)
          put(i, st.loose[i].at === 'A' ? 'B' : 'A'); // a label laid, clicked: to the other tray
        else {
          const a = st.loose.filter((l) => l.at === 'A').length;
          const b = st.loose.filter((l) => l.at === 'B').length;
          put(i, a <= b ? 'A' : 'B');
        }
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalPile, done: k > 0 },
          { text: T.goalOpen, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** The labels of N in a row, piled by his hand → `done`. */
    const piling = (N, labels, done) => {
      st.N = N;
      st.piles = labels.map((p) => ({ p, n: 1 }));
      st.mode = 'pile';
      st.formula = pileFormula();
      st.onDone = () => {
        st.onDone = null;
        st.mode = null;
        sh.setDock();
        paint();
        done();
      };
      paint();
      showGesture(ctx, sh, T.pileQ, T.pileHow);
    };

    // ── VIVRE: the labels of 72 piled; then a closed carton's label unfolded and its pots ──
    const live = (next) => {
      sh.goals(null);
      st.piles = S.pile.map((p) => ({ p, n: 1 }));
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        piling(72, S.pile, () => {
          goals(1);
          ctx.say(T.piled, 'good');
          ctx.afterVoice(next, 700);
        });
      }, 300);
    };
    const open = (next) => {
      st.piles = [];
      st.N = null;
      st.carton = S.carton.map((c) => ({ ...c, off: false }));
      st.formula = `$${powTex(st.carton)}$`;
      st.mode = 'open';
      paint();
      ctx.say(T.carton);
      st.onDone = () => {
        st.onDone = null;
        st.mode = null;
        ctx.say(T.opened);
        const right = valueOf(S.carton);
        askNumber(
          ctx,
          sh,
          {
            q: T.potsQ,
            small: T.potsSmall,
            id: 'et-pots',
            key: KEY,
            form: 'read',
            ev: [KEY, right],
            judge: (v) => {
              if (v === right) return true;
              // a label left out (180 ÷ 5, ÷ 3, ÷ 2), or an exponent read as a product (2 × 2 × 3 × 2 × 5)
              if ([36, 60, 90].includes(v)) return { say: T.potsForgot(v), family: 'produit' };
              if (v === S.carton.reduce((t, c) => t * c.p * c.e, 1))
                return { say: T.potsTimes(v), family: 'exposant-fois' };
              return { say: T.potsNo(v), family: 'produit' };
            },
          },
          () => {
            st.cartonText = `${right} pots`;
            paint();
            goals(2);
            ctx.say(T.potsOk, 'good');
            ctx.afterVoice(next, 800);
          },
        );
      };
      // his hand may be quicker than the voice: the question is shown only while the carton is still closed
      ctx.afterVoice(() => st.mode === 'open' && showGesture(ctx, sh, T.openQ, T.openHow), 300);
    };

    // ── DIRE: what the exponent counts ──
    const dire = (next) => {
      sh.goals(null);
      st.carton = null;
      st.cartonText = '';
      st.piles = S.pile.reduce((out, p) => {
        const f = out.find((x) => x.p === p);
        if (f) f.n += 1;
        else out.push({ p, n: 1 });
        return out;
      }, []);
      st.N = 72;
      st.formula = pileFormula();
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'et-dire', list: S.exponent, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: the pots of a carton labelled p^e, typed; then it opens box by box ──
    const predict = (next) => {
      let k = 0;
      st.piles = [];
      st.N = null;
      st.formula = '';
      paint();
      const deal = () => {
        const [p, e] = S.predict[k % S.predict.length];
        const right = p ** e;
        st.box = { p, e, open: false };
        st.formula = `$${texN(p)}^{${e}}$`;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(`$${p}^{${e}}$`),
            small: T.predictSmall,
            id: `et-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              st.box.open = true;
              // after a miss the boxes are his to count: their number is not written
              st.formula = `$${texN(p)}^{${e}} = ${productTex(Array(e).fill(p))}${v === right ? ` = ${right}` : ''}$`;
              paint();
              if (v === right) return true;
              ctx.later(() =>
                ctx.afterVoice(() => {
                  k += 1;
                  deal();
                }, 1800),
              );
              return v === p * e
                ? { say: T.predTimes(v), next: true, family: 'exposant-fois' }
                : { say: T.predNo(v), next: true };
            },
          },
          () => {
            ctx.say(T.predOk, 'good');
            ctx.afterVoice(() => {
              st.box = null;
              paint();
              next();
            }, 1000);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: 1 400 piled, its exponents typed ──
    const big = (next) => {
      st.box = null;
      st.piles = S.big.map((p) => ({ p, n: 1 }));
      st.N = 1400;
      st.bare = true;
      st.formula = pileFormula();
      paint();
      ctx.say(T.big);
      const exponent = (p, done, ev) => {
        const right = S.big.filter((x) => x === p).length;
        askNumber(
          ctx,
          sh,
          {
            q: T.expQ(p),
            small: T.expSmall,
            id: `et-exp-${p}`,
            ...(ev ? { key: KEY, form: 'write', ev: [KEY, right] } : {}),
            judge: (v) => (v === right ? true : { say: T.expNo(v, p), family: 'exposant-fois' }),
          },
          done,
        );
      };
      ctx.afterVoice(
        () =>
          piling(1400, S.big, () =>
            exponent(
              2,
              () =>
                exponent(
                  5,
                  () => {
                    st.bare = false;
                    st.formula = `$1\\,400 = ${powTex([
                      { p: 2, e: 3 },
                      { p: 5, e: 2 },
                      { p: 7, e: 1 },
                    ])}$`;
                    paint();
                    ctx.say(T.seven, 'good');
                    ctx.afterVoice(next, 800);
                  },
                  false,
                ),
              true,
            ),
          ),
        300,
      );
    };

    // ── VARIER: Sacha reads 2 × 3³ as 18 pots ──
    const sacha = (next) => {
      st.piles = [];
      st.N = null;
      st.extra = 'Sacha';
      st.formula = '$2 \\times 3^3$';
      paint();
      ctx.say(T.sacha);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.sachaQ, id: 'et-sacha', list: S.sacha, key: KEY, form: 'decide' }, () => {
          ctx.say(T.sachaOk, 'good');
          ctx.afterVoice(() => {
            st.extra = '';
            paint();
            next();
          }, 800);
        });
      }, 400);
    };

    // ── VARIER, BUILT WITH PIECES: two identical trays — 196 makes a full square, 72 cannot ──
    const trays = (list, q, onLaid) => {
      st.loose = list.map((v) => ({ v, at: null }));
      st.mode = 'trays';
      st.trays = true;
      st.onLaid = onLaid;
      st.formula = `$${texN(list.reduce((a, b) => a * b, 1))} = ${productTex(list)}$`;
      paint();
      showGesture(ctx, sh, q, T.traysHow);
    };
    /** The trays are judged right: nothing moves any more, the labels stay where he laid them. */
    const laid = () => {
      st.mode = null;
      st.onLaid = null;
      sh.setDock();
    };
    /** Two trays that do not match STAY: he moves a label, and they are judged again (founder, 2026-12-11). */
    const unlike = () => {
      ctx.sfx.bad();
      ctx.say(T.traysNo, 'bad');
    };
    const square = (next) => {
      st.formula = '';
      paint();
      ctx.say(T.trays);
      const start = () =>
        trays(S.trays.square, T.traysQ, (a, b, bench) => {
          if (bench.length) return;
          if (!traysMatch(a, b)) {
            unlike();
            return;
          }
          laid();
          const side = a.reduce((x, y) => x * y, 1);
          st.square = side;
          st.formula = `$196 = ${side} \\times ${side}$`;
          paint();
          ctx.sfx.good();
          ctx.say(T.traysOk, 'good');
          ctx.afterVoice(next, 900);
        });
      ctx.afterVoice(start, 300);
    };
    const odd = (next) => {
      st.square = null;
      st.loose = [];
      st.formula = '';
      paint();
      ctx.say(T.odd);
      ctx.afterVoice(
        () =>
          trays(S.trays.odd, T.oddQ, (a, b, bench) => {
            // two like trays and ONE label without a partner — left on the bench, or laid beside the others
            const alone = bench.length === 0 ? loneLabel(a, b) !== null : bench.length === 1 && traysMatch(a, b);
            if (!alone) {
              if (!bench.length) unlike();
              return;
            }
            laid();
            st.formula = `$72 = ${powTex([
              { p: 2, e: 3 },
              { p: 3, e: 2 },
            ])}$`;
            paint();
            ctx.say(T.oddNo);
            ctx.afterVoice(next, 900); // the trays stay: the copy opens over them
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
    beats([live, open, dire, predict, big, sacha, square, odd, ecrire]).start();
  },
};
