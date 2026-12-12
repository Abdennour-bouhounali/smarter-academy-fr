/**
 * « Les coulisses de l’aquarium » — place 1, « Les panneaux des bassins » (P1: write a number in scientific notation).
 * The public corridor along the big tank: a long new panel on the glass, its number painted as digit tiles, a brass
 * COMMA CLIP he slides between them (or moves with ← →); the line a × 10ⁿ follows — always the same number —, and the
 * tank's GAUGE on the left redraws: its marks are worth 10ⁿ litres, the water reaches a marks. « Afficher ▸ » (by the
 * clip) lights the panel: one stop only is the scientific one.
 * VIVRE: « Trop de zéros » (2 400 000 L, 380 000 visitors, 72 000 L: the clip to the LEFT), « La nurserie » (0,003 5 m,
 * 0,000 25 m, 0,000 04 m: to the RIGHT, the gauge a ruler). DIRE. PRÉVOIR: the writing typed, the clip runs to HIS
 * exponent; a new case after a miss. VARIER: the reverse (the decimals come back), the otter's 1,1 (nothing to move),
 * Enzo's panel. ÉCRIRE, the window.
 */
import {
  PANEL,
  clipAt,
  clipFor,
  clipOf,
  corridorDecor,
  dec,
  gaugeSvg,
  isFront,
  layoutOf,
  loupeSvg,
  panelOf,
  panelSvg,
  same,
  sciClip,
  sciOf,
  sciTex,
  sharkSvg,
  tx,
  txt,
  underOne,
  valueOf,
  who,
  zeroSvg,
  before,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  askSci,
  beats,
  clearVerdict,
  scene,
  showGesture,
  slide,
  tap,
} from './common';

const WORDS = ['aucun', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
/** What is wrong with HIS stop (a front that is not between 1 and 10), or null when it is the scientific one. */
export function stopFault(a, n) {
  if (isFront(a)) return null;
  const w = `$${sciTex(a, n)}$`;
  if (underOne(a)) return `${w} : il y a un zéro avant la virgule.`;
  const k = before(a);
  return `${w} : $${tx(a)}$ a ${WORDS[k] ?? k} chiffres avant la virgule.`;
}

let keyFn = null;

export default {
  key(e) {
    keyFn?.(e);
  },
  leave() {
    keyFn = null;
  },
  enter(ctx) {
    const T = ctx.story.talk.panneaux;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: corridorDecor(), ground: '#eef7fa' });
    const { sh } = sc;
    const st = {
      P: null,
      c: 0,
      range: [0, 0],
      mode: 'full',
      title: '',
      unit: '',
      kind: 'L',
      animal: null,
      live: false,
      show: false,
      bubble: null,
      k: 0,
      hint: false,
      nursery: false,
      romane: false,
      enzo: false,
      formula: '',
      onShow: null,
    };
    const writing = () => clipOf(st.P, st.c);
    // what the walk reads (apps/web/e2e/aquarium-backstage.mjs)
    sh.view.aqState = () => {
      const w = st.P ? writing() : null;
      return {
        title: st.title,
        c: st.c,
        n: w?.n ?? null,
        a: w ? txt(w.a) : null,
        live: st.live,
        show: st.show,
        range: st.range,
      };
    };

    const paint = () => {
      let things = '';
      if (st.nursery) {
        things += `<rect x="180" y="470" width="300" height="160" rx="12" class="aq-nursery"/><text x="330" y="616" text-anchor="middle" class="aq-caption">la nurserie</text>`;
        if (st.animal) things += loupeSvg(590, 528, st.animal);
      } else things += sharkSvg(200, 556, 420);
      if (st.P) {
        const w = writing();
        things += gaugeSvg(w.a, { kind: st.kind, k: w.n });
        things += `<text class="aq-same" x="${PANEL.cx}" y="458" text-anchor="middle">même nombre ✓</text>`;
        if (st.hint) {
          const lay = layoutOf(st.P, st.range, st.mode);
          const from = PANEL.cx + 250;
          const to = lay.x0 + 50;
          things += `<path class="aq-hint" d="M${from} 346 C${from - 80} 370 ${to + 80} 370 ${to} 346" marker-end="url(#aq-arrow)"/>`;
        }
      }
      things += `<defs><marker id="aq-arrow" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#3b6cf6"/></marker></defs>`;
      // with Romane there, the three stand closer to the loupe so that their names do not touch
      things += st.romane
        ? zeroSvg(730, 640, 0.82) + who('Mme Delaunay', 805, 640, 0.72) + who('Romane', 905, 640, 0.66)
        : who('Mme Delaunay', 840, 640, 0.72) + zeroSvg(770, 640, 0.82);
      if (st.enzo) things += who('Enzo', 120, 640, 0.62);
      sc.set('things', things);
      if (st.P) {
        const p = panelSvg(st.P, {
          c: st.c,
          range: st.range,
          mode: st.mode,
          title: st.title,
          unit: st.unit,
          live: st.live,
          show: st.show,
          bubble: st.bubble,
          from: st.from,
        });
        sc.set('pieces', p.svg);
        const w = writing();
        sc.plate('line', `$${sciTex(w.a, w.n)}$${st.unit ? ` ${st.unit}` : ''}`, PANEL.cx, 420, 'aq-line');
        sc.plate('gauge', `1 graduation : $10^{${w.n}}$ ${st.unitWord ?? st.unit}`, 150, 84, 'aq-gplate');
      } else {
        sc.set('pieces', '');
        sc.plate('line', '');
        sc.plate('gauge', '');
      }
      sc.plate('formula', st.formula, 480, 34, 'aq-formula');
    };
    const setFormula = () => {
      const w = writing();
      st.formula = `$${tx(st.P.x)} = ${sciTex(w.a, w.n)}$`;
    };
    /** A new panel on the glass. */
    const show = (c, { mode = 'full', range, live = true, button = true } = {}) => {
      st.P = panelOf(dec(c.v));
      st.title = c.title;
      st.unit = c.unit ?? '';
      st.unitWord = c.unitWord ?? c.unit ?? '';
      st.kind = c.unit === 'm' ? 'm' : 'L';
      st.animal = c.animal ?? null;
      st.mode = mode;
      st.range = range ?? [0, st.P.c0];
      st.c = c.start ?? st.P.c0;
      st.live = live;
      st.show = live && button;
      st.bubble = null;
      // the ranks are counted from the integers' end; in the reverse, from the writing he starts with
      st.from = mode === 'grow' ? st.c : st.P.c0;
      setFormula();
      paint();
    };
    const moveTo = (c) => {
      if (c === st.c) return;
      st.bubble = { text: c < st.c ? '× 10' : '÷ 10', k: (st.bubble?.k ?? 0) + 1 };
      st.c = c;
      st.hint = false;
      setFormula();
      ctx.sfx.tap?.();
      paint();
    };
    // ── the clip: slid along the tiles, or ← → ──
    slide(ctx, sc, {
      live: (id) => id === 'clip' && st.live,
      zone: (at) =>
        st.live && at[1] > PANEL.y && at[1] < PANEL.y + PANEL.h && at[0] > PANEL.x && at[0] < PANEL.x + PANEL.w
          ? 'clip'
          : null,
      move: (id, at) => moveTo(clipAt(layoutOf(st.P, st.range, st.mode), at[0], st.range)),
      end: () => clearVerdict(ctx),
    });
    keyFn = (e) => {
      if (!st.live || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      ctx.touch?.();
      const c = st.c + (e.key === 'ArrowLeft' ? -1 : 1);
      if (c >= st.range[0] && c <= st.range[1]) moveTo(c);
    };
    tap(ctx, sc, 'act', (v) => {
      if (v !== 'show' || !st.show) return;
      ctx.touch?.();
      clearVerdict(ctx);
      st.onShow?.();
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalBig, done: k > 0 },
          { text: T.goalSmall, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** One panel: the clip stopped where the front has one non-zero digit before the comma, then `then`. */
    const onePanel = (c, opts, q, okSay, then) => {
      show(c, opts);
      showGesture(ctx, sh, q, T.clipHow);
      st.onShow = () => {
        const w = writing();
        const fault = stopFault(w.a, w.n);
        if (fault) {
          ctx.sfx.bad();
          ctx.learn.miss('zeros', {});
          ctx.say(fault, 'bad');
          return;
        }
        st.live = false;
        st.show = false;
        ctx.sfx.good();
        paint();
        ctx.say(okSay, 'good');
        ctx.afterVoice(then, 900);
      };
    };

    // ── VIVRE 1: « Trop de zéros » — three panels, the clip to the left ──
    const live1 = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.tooMany);
        const run = (k) => {
          if (k >= S.big.length) {
            goals(1);
            next();
            return;
          }
          const c = S.big[k];
          if (k === 0) st.hint = true;
          onePanel(c, { range: [0, panelOf(dec(c.v)).c0] }, T.bigQ, k === 0 ? T.bigOk : T.nextOk, () => {
            if (k + 1 < S.big.length) ctx.say(S.big[k + 1].say);
            ctx.afterVoice(() => run(k + 1), 300);
          });
        };
        run(0);
      }, 300);
    };
    // ── VIVRE 2: « La nurserie » — the clip to the right, the gauge a ruler ──
    const live2 = (next) => {
      st.nursery = true;
      st.romane = true;
      st.P = null;
      st.formula = '';
      paint();
      ctx.say(T.nursery);
      ctx.afterVoice(() => {
        const run = (k) => {
          if (k >= S.small.length) {
            goals(2);
            next();
            return;
          }
          const c = S.small[k];
          const P = panelOf(dec(c.v));
          ctx.say(c.say);
          onePanel(c, { range: [P.c0, P.D.length] }, T.smallQ, k === 0 ? T.smallOk : T.nextOk, () => run(k + 1));
        };
        run(0);
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.live = false;
      st.show = false;
      const P = panelOf(dec(S.small[0].v));
      st.P = P;
      st.c = sciClip(P);
      st.animal = S.small[0].animal;
      st.title = S.small[0].title;
      st.unit = 'm';
      st.unitWord = 'm';
      st.kind = 'm';
      st.range = [P.c0, P.D.length];
      setFormula();
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'pa-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.nursery = false;
          st.romane = false;
          show(S.big[0], { range: [0, 7], live: false });
          askChoice(ctx, sh, { q: T.dire2Q, id: 'pa-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the writing typed, the clip runs to HIS exponent; a new case after a miss ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const x = dec(c.v);
        const right = sciOf(x);
        const P = panelOf(x);
        const big = P.c0 > 1 || P.fnz === 0;
        show(c, { range: [0, P.D.length], live: false });
        st.nursery = !big;
        st.romane = false;
        paint();
        askEstimate(ctx, sh, { q: c.estimate, choices: c.choices, id: `pa-est-${k}` }, () =>
          askSci(
            ctx,
            sh,
            {
              q: T.predictQ(c.title, `$${tx(x)}$ ${c.unit ?? ''}`),
              small: T.predictSmall,
              id: `pa-pred-${k}`,
              unit: c.unit ?? '',
              key: KEY,
              form: 'predict',
              ev: [KEY, right.n],
              judge: (a, n) => {
                // the clip runs to HIS exponent: the gauge shows the number ÷ 10 to his power
                st.c = Math.max(0, Math.min(P.D.length, clipFor(P, n)));
                setFormula();
                st.formula = `$\\text{ta notation : } ${sciTex(a, n)}$`;
                paint();
                const his = valueOf(a, n);
                if (same(his, x) && isFront(a)) {
                  ctx.later(() => ctx.afterVoice(next, 900), 600);
                  return true;
                }
                ctx.later(
                  () =>
                    ctx.afterVoice(() => {
                      k += 1;
                      deal();
                    }, 1400),
                  900,
                );
                if (same(his, x)) return { say: T.predNotSci(`$${sciTex(a, n)}$`), next: true, family: 'pas-fini' };
                return {
                  say: T.predNo(`$${sciTex(a, n)}$`, `$${tx(his)}$`, c.unit ?? ''),
                  next: true,
                  family: n === -right.n ? 'sens' : 'zeros',
                };
              },
            },
            () => ctx.say(T.predOk, 'good'),
          ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the decimals come back as the clip moves ──
    const reverse = (next) => {
      st.nursery = false;
      ctx.say(T.reverse);
      const run = (k) => {
        if (k >= S.reverse.length) {
          next();
          return;
        }
        const c = S.reverse[k];
        const x = valueOf(dec(c.a), c.n);
        const P = panelOf(x);
        const s = sciClip(P);
        const range = [Math.min(s, P.c0), Math.max(s, P.c0)];
        st.nursery = c.n < 0;
        ctx.afterVoice(() => {
          show({ ...c, v: tx(x).replace(/\\,/g, '').replace('{,}', ','), start: s }, { mode: 'grow', range });
          st.formula = `$${sciTex(dec(c.a), c.n)} = \\; ?$`;
          paint();
          showGesture(ctx, sh, T.reverseQ, T.clipHow);
          st.onShow = () => {
            const w = writing();
            if (w.n !== 0) {
              ctx.sfx.bad();
              ctx.say(T.reverseNo(`$${sciTex(w.a, w.n)}$`), 'bad');
              return;
            }
            st.live = false;
            st.show = false;
            setFormula();
            st.formula = `$${sciTex(dec(c.a), c.n)} = ${tx(x)}$`;
            ctx.sfx.good();
            paint();
            ctx.say(T.reverseOk(`$${tx(x)}$`), 'good');
            ctx.afterVoice(() => run(k + 1), 900);
          };
        }, 300);
      };
      run(0);
    };

    // ── VARIER: the trap — the otter's 1,1 m, nothing to move ──
    const otter = (next) => {
      const P = panelOf(dec(S.otter.v));
      show(S.otter, { range: [0, P.D.length], live: false });
      st.nursery = false;
      paint();
      ctx.say(T.otter);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.otterQ,
              small: T.otterSmall,
              id: 'pa-otter',
              key: KEY,
              form: 'trap',
              ev: [KEY, 0],
              judge: (v) => {
                if (!Number.isInteger(v)) return { say: 'Un exposant est un nombre entier.' };
                st.c = Math.max(0, Math.min(P.D.length, clipFor(P, v)));
                setFormula();
                paint();
                if (v === 0) return true;
                const w = clipOf(P, clipFor(P, v));
                return { say: T.otterNo(`$${sciTex(w.a, v)}$`), family: 'zeros' };
              },
            },
            () => {
              ctx.say(T.otterOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: Enzo's panel — he counted the zeros ──
    const enzo = (next) => {
      st.enzo = true;
      const P = panelOf(dec(S.enzo.v));
      show({ ...S.enzo, start: clipFor(P, S.enzo.n) }, { range: [0, P.c0], live: false });
      st.formula = S.enzo.claim;
      paint();
      ctx.say(T.enzo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.enzoQ, id: 'pa-enzo', list: S.enzoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.enzoOk, 'good');
            ctx.afterVoice(() => {
              st.live = true;
              st.show = true;
              paint();
              showGesture(ctx, sh, T.enzoMoveQ, T.clipHow);
              st.onShow = () => {
                const w = writing();
                const fault = stopFault(w.a, w.n);
                if (fault) {
                  ctx.sfx.bad();
                  ctx.say(fault, 'bad');
                  return;
                }
                st.live = false;
                st.show = false;
                ctx.sfx.good();
                paint();
                ctx.say(T.enzoFixed, 'good');
                ctx.afterVoice(next, 900);
              };
            }, 400);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.enzo = false;
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, otter, enzo, ecrire]).start();
  },
};
