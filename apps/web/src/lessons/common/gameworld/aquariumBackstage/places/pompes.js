/**
 * « Les coulisses de l’aquarium » — place 3, « Le tunnel et la salle des pompes » (P3: « combien de fois » is a quotient;
 * its size is an order of magnitude). The glass tunnel under the big tank: two cards (the shark's length, a copepod's)
 * dropped into the fraction frame « combien de fois ? » — the order is his —, his result typed as a scientific writing,
 * then LAID under the shark by packs of 10ᵏ; down the stair the pump room: the spare pump run for HIS minutes, the
 * tank's « filtered » level rising, the clock in hours.
 * VIVRE: « Un requin en copépodes », « La pompe de secours », the size beat. DIRE. PRÉVOIR: the reef's pump, the
 * phytoplankton along a copepod; a new case after a miss. VARIER: the rotifers along the shark (≈ 10⁴: the trap of the
 * size), the rate found back, a « combien » that is a product, Enzo's frame. ÉCRIRE, the window.
 */
import {
  FRAME,
  cardOf,
  cardSvg,
  clockSvg,
  dec,
  div,
  frameSvg,
  isFront,
  mul,
  num,
  pumpDecor,
  pumpSvg,
  same,
  sciOf,
  sciTex,
  sharkSvg,
  stripSvg,
  tankSvg,
  tunnelDecor,
  tx,
  txt,
  valueOf,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askSci,
  beats,
  carry,
  clearVerdict,
  glideValue,
  scene,
  showGesture,
  tap,
} from './common';

/** A case of the story with its two cards drawn and valued (`field.js › cardOf`). PURE. */
export const prep = (c) => ({ ...c, big: cardOf(c.big), small: cardOf(c.small) });
/** How many times the tank passes through the filter: minutes × rate ÷ volume (strings or exact decimals). PURE. */
const D = (v) => (typeof v === 'string' ? dec(v) : v);
export const passesOf = (minutes, rate, volume) => num(mul(D(minutes), D(rate))) / num(D(volume));
/** The two cards' quotient, big over small (exact). PURE. */
export const timesOf = (big, small) => div(dec(big), dec(small));

const HOME = [
  [60, 540],
  [330, 540],
];
const PUMP_HOME = [
  [450, 494],
  [690, 494],
];

export default {
  enter(ctx) {
    const T = ctx.story.talk.pompes;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: `<g data-aq-room>${tunnelDecor()}</g>`, ground: '#e9f4f7' });
    const { sh } = sc;
    const room = sh.svg.querySelector('[data-aq-room]');
    const st = {
      room: 'tunnel',
      c: null, // { big: { text, v }, small: { text, v }, kind: 'strip'|'pump', op }
      slots: { top: null, bottom: null }, // card ids in the frame
      live: false,
      op: '÷',
      strip: null, // { count } laid under the shark
      minutes: 0,
      level: 0,
      times: null,
      running: false,
      people: [],
      formula: '',
      onFull: null,
    };
    sh.view.aqState = () => ({
      room: st.room,
      top: st.slots.top,
      bottom: st.slots.bottom,
      strip: st.strip ? txt(st.strip) : null,
      minutes: st.minutes,
      level: st.level,
      times: st.times,
    });
    const setRoom = (r) => {
      st.room = r;
      room.innerHTML = r === 'tunnel' ? tunnelDecor() : pumpDecor();
    };
    const cardText = (id) => st.c?.[id]?.text ?? '';
    const paint = () => {
      let things = '';
      const c = st.c;
      if (st.room === 'tunnel') {
        if (c?.shark !== false) things += sharkSvg(40, 300, 880, { sign: false, cls: 'aq-shark is-big' });
        if (c?.bigPic) things += c.bigPic;
        things += stripSvg(
          st.strip
            ? { count: st.strip, small: dec(c.small.v), big: dec(c.big.v), label: c.stripLabel }
            : { label: c?.stripLabel ?? '' },
        );
        things += zeroSvg(900, 640, 0.82) + (c?.who ? who(c.who, 815, 640, 0.66) : '');
      } else {
        things += tankSvg(st.level, { name: c?.tank ?? '', times: st.times });
        things += pumpSvg(c?.plate ?? '', st.running) + clockSvg(st.minutes);
        // Nadia, the pump technician, and Zéro on the room's floor, under the cards
        things += zeroSvg(560, 704, 0.8) + who('Nadia', 650, 704, 0.66);
      }
      if (st.enzo) things += who('Enzo', st.room === 'tunnel' ? 740 : 760, st.room === 'tunnel' ? 640 : 704, 0.62);
      things += frameSvg({
        top: st.slots.top ? cardText(st.slots.top) : '',
        bottom: st.slots.bottom ? cardText(st.slots.bottom) : '',
        live: st.frameLive,
        op: st.op,
      });
      sc.set('things', things);
      let pieces = '';
      const home = st.room === 'tunnel' ? HOME : PUMP_HOME;
      ['big', 'small'].forEach((id, i) => {
        if (!c || st.slots.top === id || st.slots.bottom === id || c.hide?.includes(id)) return;
        const at = c.homes?.[id] ?? home[c.order?.[i] ?? i];
        pieces += cardSvg(id, cardText(id), at[0], at[1], { live: st.live, name: c[id].name });
      });
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, /dfrac/.test(st.formula) ? 44 : 34, 'aq-formula');
    };
    const homeOf = (id) => {
      const home = st.room === 'tunnel' ? HOME : PUMP_HOME;
      return home[st.c.order?.[id === 'big' ? 0 : 1] ?? (id === 'big' ? 0 : 1)];
    };
    const frameFormula = () => {
      const { top, bottom } = st.slots;
      if (!top || !bottom) return '';
      const t = st.c[top].tex;
      const b = st.c[bottom].tex;
      return st.op === '×' ? `$${t} \\times ${b}$` : `$\\dfrac{${t}}{${b}}$`;
    };
    let onFrame = null;
    // ── the carry: a card into a slot of the frame ──
    carry(ctx, sc, {
      radius: 140,
      piece: (id) =>
        st.live && st.c?.[id] && st.slots.top !== id && st.slots.bottom !== id
          ? { at: homeOf(id), svg: (x, y) => cardSvg('', cardText(id), x, y) }
          : null,
      targets: () => [
        { s: 'top', c: [FRAME.top[0], FRAME.top[1]] },
        { s: 'bottom', c: [FRAME.bottom[0], FRAME.bottom[1]] },
      ],
      drop: (id, slot) => put(id, slot.s),
      click: (id) => put(id, st.slots.top ? 'bottom' : 'top'),
    });
    function put(id, s) {
      ctx.touch?.();
      clearVerdict(ctx);
      const other = s === 'top' ? 'bottom' : 'top';
      if (st.slots[s]) {
        if (st.slots[other]) return false;
        st.slots[other] = st.slots[s];
      }
      st.slots[s] = id;
      ctx.sfx.tap();
      if (st.slots.top && st.slots.bottom) {
        st.live = false;
        st.formula = frameFormula();
      }
      paint();
      if (st.slots.top && st.slots.bottom) onFrame?.();
      return true;
    }
    // a tap on the frame turns it (its two cards change places)
    tap(ctx, sc, 'frame', () => {
      if (!st.frameLive || !st.slots.top || !st.slots.bottom) return;
      ctx.touch?.();
      clearVerdict(ctx);
      [st.slots.top, st.slots.bottom] = [st.slots.bottom, st.slots.top];
      st.formula = frameFormula();
      ctx.sfx.tap();
      paint();
      onFrame?.();
    });

    /** Lay a case: its two cards on the floor (or already in the frame, `inFrame`: 'right' | 'wrong'). */
    const lay = (c0, { inFrame = null, still = false } = {}) => {
      const c = prep(c0);
      st.c = c;
      st.op = '÷';
      st.strip = null;
      st.times = null;
      st.minutes = 0;
      st.level = 0;
      st.slots = inFrame
        ? inFrame === 'right'
          ? { top: 'big', bottom: 'small' }
          : { top: 'small', bottom: 'big' }
        : { top: null, bottom: null };
      // `still`: the case is shown while it is told; its cards wake up when `oneCase` lays it again
      st.live = !inFrame && !still;
      st.frameLive = false;
      st.formula = inFrame ? frameFormula() : (c.formula ?? '');
      if ((c.kind === 'pump') !== (st.room === 'pump')) setRoom(c.kind === 'pump' ? 'pump' : 'tunnel');
      paint();
    };
    const rightOrder = () => st.slots.top === 'big' && st.slots.bottom === 'small';

    /** What his number DOES: laid under the big thing, or the pump run for his minutes → then(). */
    const runHis = (value, then) => {
      const c = st.c;
      if (c.kind === 'strip') {
        st.strip = value;
        ctx.sfx.whoosh();
        paint();
        ctx.later(then, 700);
        return;
      }
      // the pump: his minutes × the rate, over the volume; the clock in hours
      const minutes = num(value);
      const passes = passesOf(value, c.small.v, c.big.v);
      st.running = true;
      glideValue(
        ctx,
        0,
        1,
        (t) => {
          st.minutes = Math.round(minutes * t);
          st.level = Math.min(1, passes * t);
          paint();
        },
        () => {
          st.running = false;
          st.times = passes > 1.0001 ? `${Math.floor(passes)}` : null;
          paint();
          then();
        },
        { n: 16, ms: 70 },
      );
    };
    /** HIS value said back, never the right one: the strip's or the pump's own reading. */
    const sayHis = (value) => {
      const c = st.c;
      if (c.kind === 'strip') {
        const len = mul(value, dec(c.small.v));
        return T.stripHis(`$${tx(value)}$`, c.smallName, `${txt(len)} m`, c.bigName);
      }
      const passes = passesOf(value, c.small.v, c.big.v);
      return passes > 1 ? T.pumpOver(`$${tx(value)}$`) : T.pumpShort(`$${tx(value)}$`);
    };

    /**
     * ONE « combien de fois »: the two cards into the frame (unless `inFrame`), the order judged, the writing typed and
     * RUN; `then()` at the end. `o.predict`: a miss deals a new case (o.onMiss).
     */
    const oneCase = (c0, o, then) => {
      lay(c0, { inFrame: o.inFrame });
      const c = st.c;
      const R = timesOf(c.big.v, c.small.v);
      const sci = sciOf(R);
      const typed = () => {
        st.frameLive = false;
        paint();
        askSci(
          ctx,
          sh,
          {
            q: o.q ?? c.q,
            small: o.small ?? T.sciSmall,
            id: `po-${c.id}${o.k ?? ''}`,
            key: KEY,
            form: o.form ?? null,
            ev: o.ev ? [KEY, sci.n] : null,
            judge: (a, n) => {
              const his = valueOf(a, n);
              const right = same(his, R) && isFront(a);
              if (o.predict) {
                runHis(his, () => {});
                // right: the done callback below goes on (once)
                if (right) return true;
                ctx.later(() => ctx.afterVoice(o.onMiss, 1400), 1600);
                if (same(his, R)) return { say: T.notSci(`$${sciTex(a, n)}$`), next: true, family: 'pas-fini' };
                return { say: sayHis(his), next: true, family: 'zeros' };
              }
              runHis(his, () => {});
              if (right) return true;
              if (same(his, R)) return { say: T.notSci(`$${sciTex(a, n)}$`), family: 'pas-fini' };
              return { say: sayHis(his) };
            },
          },
          () => {
            st.formula = `${frameFormula()} $= ${sciTex(sci.a, sci.n)}$`;
            paint();
            ctx.later(
              () => {
                ctx.say(c.ok, 'good');
                ctx.afterVoice(then, 900);
              },
              c.kind === 'pump' ? 1300 : 700,
            );
          },
        );
      };
      const judgeFrame = () => {
        if (rightOrder()) {
          onFrame = null;
          ctx.later(typed, 300);
          return;
        }
        st.frameLive = true;
        st.strip = null;
        paint();
        ctx.sfx.bad();
        ctx.learn.miss('inverse', {});
        ctx.say(c.kind === 'strip' ? T.upsideStrip(c.smallName, c.bigName) : T.upsidePump, 'bad');
        showGesture(ctx, sh, T.turnQ, T.turnHow);
      };
      if (o.inFrame) {
        ctx.afterVoice(() => {
          onFrame = judgeFrame;
          judgeFrame();
        }, 300);
        return;
      }
      showGesture(ctx, sh, T.frameQ, T.frameHow);
      onFrame = judgeFrame;
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalShark, done: k > 0 },
          { text: T.goalPump, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: « Un requin en copépodes » ──
    const live1 = (next) => {
      sh.goals(null);
      lay(S.shark, { still: true });
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.shark);
        ctx.afterVoice(
          () =>
            oneCase(S.shark, {}, () => {
              goals(1);
              next();
            }),
          200,
        );
      }, 300);
    };
    // ── VIVRE 2: « La pompe de secours », then the size beat ──
    const live2 = (next) => {
      lay(S.pump, { still: true });
      ctx.say(T.pump);
      ctx.afterVoice(
        () =>
          oneCase(S.pump, {}, () => {
            goals(2);
            askChoice(ctx, sh, { q: T.sizeQ, id: 'po-size', list: S.size, key: KEY, form: 'size' }, () => {
              ctx.say(T.sizeOk, 'good');
              ctx.afterVoice(next, 800);
            });
          }),
        200,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'po-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'po-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: the frame given, the size by eye, the writing typed and RUN; a new case after a miss ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        lay(c, { inFrame: 'right' });
        ctx.say(c.say);
        ctx.afterVoice(
          () =>
            askEstimate(ctx, sh, { q: c.estimateQ, choices: c.estimate, id: `po-est-${k}` }, () =>
              oneCase(
                c,
                {
                  inFrame: 'right',
                  predict: true,
                  q: T.predictQ,
                  small: T.sciSmall,
                  k,
                  form: 'predict',
                  ev: true,
                  onMiss: () => {
                    k += 1;
                    deal();
                  },
                },
                () => {
                  ctx.say(T.predOk, 'good');
                  ctx.afterVoice(next, 900);
                },
              ),
            ),
          300,
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the rotifers along the shark — 9,6 × 10³ is about 10⁴ ──
    const rotifers = (next) => {
      const c = S.rotifers;
      lay(c, { still: true });
      ctx.say(c.say);
      ctx.afterVoice(
        () =>
          oneCase(c, {}, () =>
            askChoice(ctx, sh, { q: T.aboutQ, id: 'po-about', list: S.about, key: KEY, form: 'trap' }, () => {
              ctx.say(T.aboutOk, 'good');
              ctx.afterVoice(next, 900);
            }),
          ),
        200,
      );
    };

    // ── VARIER: the reverse — the pump's rate for a given time ──
    const reverse = (next) => {
      const c = S.reverse;
      lay(c);
      const base = { ...st.c, hide: ['small'] };
      st.c = base;
      st.slots = { top: 'big', bottom: null };
      st.live = false;
      st.formula = `$\\dfrac{${base.big.tex}}{\\square} = ${c.timeTex}$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askSci(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'po-rev',
              unit: 'L/min',
              key: KEY,
              form: 'reverse',
              ev: [KEY, sciOf(dec(c.rate)).n],
              judge: (a, n) => {
                const his = valueOf(a, n);
                const passes = passesOf(his, c.time, base.big.v);
                st.c = {
                  ...base,
                  hide: [],
                  small: cardOf({ a: txt(a), n, unit: 'L/min', name: 'la pompe' }),
                  plate: `débit : ${txt(his)} L/min`,
                };
                st.slots.bottom = 'small';
                runHis(dec(c.time), () => {});
                if (same(his, dec(c.rate)) && isFront(a)) return true;
                if (same(his, dec(c.rate))) return { say: T.notSci(`$${sciTex(a, n)}$`), family: 'pas-fini' };
                return {
                  say: passes > 1 ? T.rateOver(`$${tx(his)}$`) : T.rateShort(`$${tx(his)}$`),
                  family: 'inverse',
                };
              },
            },
            () => {
              ctx.later(() => {
                st.formula = `$\\dfrac{${base.big.tex}}{${c.rateTex}} = ${c.timeTex}$`;
                paint();
                ctx.say(T.reverseOk, 'good');
                ctx.afterVoice(next, 900);
              }, 1300);
            },
          ),
        300,
      );
    };

    // ── VARIER: a « combien » that is a product ──
    const product = (next) => {
      const c = prep(S.product);
      st.c = c;
      st.slots = { top: 'big', bottom: 'small' };
      st.op = '÷';
      st.live = false;
      st.strip = null;
      if (st.room !== 'tunnel') setRoom('tunnel');
      st.formula = '';
      paint();
      ctx.say(T.product);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.productQ, id: 'po-op', list: S.productList, key: KEY, form: 'trap' }, () => {
            st.op = '×';
            st.formula = `$${c.big.tex} \\times ${c.small.tex}$`;
            paint();
            askSci(
              ctx,
              sh,
              {
                q: T.productSciQ,
                small: T.sciSmall,
                id: 'po-prod',
                judge: (a, n) => {
                  const his = valueOf(a, n);
                  const R = mul(dec(c.big.v), dec(c.small.v));
                  if (same(his, R) && isFront(a)) return true;
                  if (same(his, R)) return { say: T.notSci(`$${sciTex(a, n)}$`), family: 'pas-fini' };
                  return { say: T.productNo(`$${sciTex(a, n)}$`), family: 'exposants-fois' };
                },
              },
              () => {
                const R = sciOf(mul(dec(c.big.v), dec(c.small.v)));
                st.formula = `$${c.big.tex} \\times ${c.small.tex} = ${sciTex(R.a, R.n)}$`;
                paint();
                ctx.say(T.productOk, 'good');
                ctx.afterVoice(next, 900);
              },
            );
          }),
        300,
      );
    };

    // ── VARIER: Enzo's frame, upside down ──
    const enzo = (next) => {
      st.enzo = true;
      lay(S.shark, { inFrame: 'wrong' });
      const c = st.c;
      st.formula = `${frameFormula()} $= ${S.enzoTex}$`;
      st.strip = null;
      paint();
      ctx.say(T.enzo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.enzoQ, id: 'po-enzo', list: S.enzoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.enzoOk, 'good');
            ctx.afterVoice(() => {
              st.frameLive = true;
              paint();
              showGesture(ctx, sh, T.turnQ, T.turnHow);
              onFrame = () => {
                if (!rightOrder()) return;
                onFrame = null;
                st.frameLive = false;
                const R = timesOf(c.big.v, c.small.v);
                const sci = sciOf(R);
                st.formula = `${frameFormula()} $= ${sciTex(sci.a, sci.n)}$`;
                runHis(R, () => {
                  ctx.say(T.enzoFixed, 'good');
                  ctx.afterVoice(next, 900);
                });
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
    beats([live1, live2, dire, predict, rotifers, reverse, product, enzo, ecrire]).start();
  },
};
