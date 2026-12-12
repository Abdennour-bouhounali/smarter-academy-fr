/**
 * « Une journée sur l’île » — place 1, « La planche à pain » (P1, K.operation: the words of an order choose the
 * operation). The port's bakery: M. Kerbrat's bread board, its ruler in baguettes (to scale), the pieces A and B of an
 * order on their rows, four TOOLS on the wall — la pince (A + B), le couteau (A − B), le peigne à parts (the parts of
 * A), le gabarit (how many times B goes in A). He carries a tool onto the bread (or clicks it): the tool PLAYS, its
 * result stays on the result row with its calculation, the tool's sign shown only once it has played; a tool the
 * order's words do not call plays too, and Zéro says what HIS tool did — never which one was meant.
 * VIVRE: four orders dealt anew, then one more with a single try. DIRE (the parts OF a piece: a product; « combien de
 * fois »: a division), PRÉVOIR (the length announced before the tool cuts; his mark stays on the ruler; a new order
 * after a miss), VARIER (6 equal sandwiches; Malo's 2/3 that measure 1/2; Théo's 31/20), ÉCRIRE (a brevet copy).
 */
import {
  BOARD,
  TOOL,
  TOOLS,
  breadSvg,
  breadX,
  boardSvg,
  div,
  eq,
  fracSvg,
  fx,
  mul,
  num,
  portSvg,
  slipSvg,
  stepsSvg,
  ticksOf,
  toolAt,
  toolPlays,
  toolSvg,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askFrac, beats, carry, clearVerdict, nextCase, scene, showGesture } from './common';

/** How long a tool plays before he can use another. */
const SHOW = 1100;
const SLIP_WORDS = {
  pince: ['en tout ?'],
  couteau: ['il en reste ?'],
  peigne: ['les … de'],
  gabarit: ['combien de fois ?'],
};

/** What Zéro says when HIS tool is not the order's: [the order's kind][his tool] → the talk key. */
const WRONG1 = {
  pince: { couteau: 'w1Couteau', peigne: 'w1Peigne', gabarit: 'w1Gabarit' },
  couteau: { pince: 'w2Pince', peigne: 'w2Peigne', gabarit: 'w2Gabarit' },
  peigne: { pince: 'w3Pince', couteau: 'w3Couteau', gabarit: 'w3Gabarit' },
  gabarit: { pince: 'wCount', couteau: 'wCount', peigne: 'wCount' },
};
/** The same, for orders met later (general sentences). */
const WRONG2 = {
  pince: { couteau: 'gSumCouteau', peigne: 'gSumPeigne', gabarit: 'gSumGabarit' },
  couteau: { pince: 'gLeftPince', peigne: 'gLeftPeigne', gabarit: 'w2Gabarit' },
  peigne: { pince: 'w3Pince', couteau: 'gPartCouteau', gabarit: 'gPartGabarit' },
  gabarit: { pince: 'wCount', couteau: 'wCount', peigne: 'wCount' },
};
const FAMILY = { pince: 'somme', couteau: 'somme', peigne: 'somme', gabarit: 'produit' };
const ORDER1 = { pince: 'orderPince', couteau: 'orderCouteau', peigne: 'orderPeigne', gabarit: 'orderGabarit' };
const ORDER2 = { pince: 'orderPince2', couteau: 'orderCouteau2', peigne: 'orderPeigne2', gabarit: 'orderGabarit2' };
const OK = { pince: 'okPince', couteau: 'okCouteau', peigne: 'okPeigne', gabarit: 'okGabarit' };

export default {
  enter(ctx) {
    const T = ctx.story.talk.planche;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: portSvg() });
    const { sh } = sc;
    const st = {
      a: null, // the piece A (a fraction of baguette)
      b: null, // the piece B
      kind: null, // the order's tool
      result: null, // { tool, value, count, tex } what the last tool did
      mark: null, // his announced length, a mark on the ruler
      den: 4,
      tools: [], // the tools that answer the hand now
      live: false,
      busy: false,
      slip: [],
      extra: '', // Malo or Théo beside the board
      slices: null, // the trap's slices { n, of, carried }
      whole: null, // the trap's whole piece, without its length
      formula: '',
      onTool: null, // what a tool on the bread does now
    };
    // what the walk reads (apps/web/e2e/island-day.mjs)
    sh.view.iyState = () => ({
      place: 'planche',
      a: st.a,
      b: st.b,
      kind: st.kind,
      result: st.result && { tool: st.result.tool, value: st.result.value, count: st.result.count },
      mark: st.mark,
      tools: [...st.tools],
      live: st.live,
      busy: st.busy,
      formula: st.formula,
      slices: st.slices && { ...st.slices },
    });

    const paint = () => {
      let things = boardSvg(st.den);
      TOOLS.forEach((t, i) => {
        if (!st.tools.includes(t.id) || !st.live) things += toolSvg(t.id, TOOL.xs[i], TOOL.y, { cls: 'is-still' });
      });
      things += slipSvg(st.slip);
      things += who('M. Kerbrat', 50, 700) + zeroSvg(150, 706, 0.9);
      if (st.extra) things += who(st.extra, 880, 700);
      sc.set('things', things);
      let pieces = '';
      TOOLS.forEach((t, i) => {
        if (st.tools.includes(t.id) && st.live) pieces += toolSvg(t.id, TOOL.xs[i], TOOL.y, { piece: `tool-${t.id}` });
      });
      if (st.slices && !st.slices.carried)
        pieces += breadSvg([1, st.slices.of], BOARD.rows.r, { piece: 'slice', from: 700, label: false });
      sc.set('pieces', pieces);
      let front = '';
      if (st.a) front += breadSvg(st.a, BOARD.rows.a, { cls: 'is-a' });
      if (st.b) front += breadSvg(st.b, BOARD.rows.b, { cls: 'is-b' });
      if (st.slices) {
        const n = st.slices.n + (st.slices.carried ? 1 : 0);
        for (let k = 0; k < n; k += 1)
          front += breadSvg([1, st.slices.of], BOARD.rows.b, {
            from: breadX([k, st.slices.of]),
            label: false,
            cls: 'is-slice',
          });
      }
      if (st.whole) front += breadSvg(st.whole, BOARD.rows.r, { label: false, cls: 'is-whole' });
      const r = st.result;
      if (r && r.count) front += stepsSvg(r.a, r.b, BOARD.rows.r);
      else if (r && r.parts) front += breadSvg(r.a, BOARD.rows.r, { parts: r.parts, label: false });
      else if (r && num(r.value) > 0) front += breadSvg(r.value, BOARD.rows.r, { cls: 'is-result' });
      else if (r) front += `<text x="${BOARD.x0 + 10}" y="${BOARD.rows.r + 30}" class="iy-empty">∅</text>`;
      if (st.mark && num(st.mark) > 0 && num(st.mark) <= num(BOARD.max))
        front += `<g class="iy-mark" data-iy-mark><path d="M${breadX(st.mark)} ${BOARD.rows.r - 12}V${BOARD.ruler + 40}"/>${fracSvg(breadX(st.mark), BOARD.rows.r - 30, st.mark, { size: 15, fill: '#d2453a' })}</g>`;
      sc.set('front', front);
      sc.plate('formula', st.formula, 480, 30, 'iy-formula');
    };

    /** Clear the board for an order of kind `kind`, pieces a and b; the slip shows its words. */
    const order = ({ kind, a, b }) => {
      st.kind = kind;
      st.a = a;
      st.b = b;
      st.result = null;
      st.mark = null;
      st.slices = null;
      st.whole = null;
      st.formula = '';
      st.slip = [...SLIP_WORDS[kind]];
      st.den = ticksOf(...[a, b, kind === 'peigne' && b ? mul(a, b) : null].filter(Boolean));
      paint();
    };

    let plays = 0;
    /** The tool `tool` plays on the board's pieces: the result stays with its calculation. */
    const play = (tool) => {
      const mine = (plays += 1);
      const p = toolPlays(tool, st.a, st.b);
      st.result = {
        tool,
        value: p.value,
        count: p.count,
        a: st.a,
        b: st.b,
        parts: tool === 'peigne' ? { n: st.b[1], keep: st.b[0] } : null,
      };
      if (tool === 'peigne') st.result.a = st.a;
      st.formula = `$${p.tex} = ${fx(p.value)}$`;
      st.busy = true;
      ctx.sfx.tap?.();
      paint();
      if (tool === 'peigne')
        ctx.later(() => {
          if (mine !== plays) return;
          st.result = { ...st.result, parts: null };
          paint();
        }, SHOW * 0.6);
      ctx.later(() => {
        if (mine !== plays) return;
        st.busy = false;
        paint();
      }, SHOW);
      return p;
    };

    const toolsOn = (ids, fn) => {
      st.tools = ids;
      st.live = true;
      st.onTool = fn;
      paint();
    };
    const toolsOff = () => {
      st.live = false;
      st.onTool = null;
      paint();
    };
    const used = (id) => {
      if (!st.live || st.busy || !st.onTool) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      st.onTool(id.replace('tool-', ''));
      return true;
    };
    carry(ctx, sc, {
      piece: (id) => {
        if (id === 'slice' && st.slices && !st.slices.carried)
          return {
            at: [700 + BOARD.px / st.slices.of / 2, BOARD.rows.r + BOARD.rh / 2],
            svg: (x, y) =>
              breadSvg([1, st.slices.of], y - BOARD.rh / 2, { from: x - BOARD.px / st.slices.of / 2, label: false }),
          };
        if (!id.startsWith('tool-') || !st.live || st.busy) return null;
        const t = id.replace('tool-', '');
        return { at: toolAt(t), svg: (x, y) => toolSvg(t, x - TOOL.w / 2, y - TOOL.h / 2, { cls: 'is-lifted' }) };
      },
      targets: (id) =>
        id === 'slice'
          ? [{ c: [breadX([st.slices.n, st.slices.of]) + BOARD.px / st.slices.of / 2, BOARD.rows.b + BOARD.rh / 2] }]
          : [{ c: [BOARD.x + BOARD.w / 2, BOARD.rows.b + 10] }],
      radius: 220,
      drop: (id) => {
        if (id === 'slice') {
          st.slices.carried = true;
          ctx.sfx.tap?.();
          paint();
          st.onSlice?.();
          return true;
        }
        return used(id) && false; // the tool goes back to the wall once it has played
      },
      click: (id) => id !== 'slice' && used(id),
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalOrders, done: k > 0 },
          { text: T.goalOne, done: k > 1 },
        ],
        ctx.place.name,
      );
    const allTools = TOOLS.map((t) => t.id);

    // ── VIVRE 1: four orders, dealt anew; every tool plays, the order's words choose ──
    const live1 = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        const list = ctx.shuffle(S.orders);
        let k = 0;
        const one = () => {
          const o = list[k];
          order(o);
          ctx.say(T[ORDER1[o.kind]]);
          showGesture(ctx, sh, T.toolQ, T.toolHow);
          toolsOn(allTools, (tool) => {
            play(tool);
            if (tool !== o.kind) {
              ctx.sfx.bad();
              ctx.say(T[WRONG1[o.kind][tool]], 'bad');
              ctx.learn.miss(FAMILY[o.kind], {});
              return;
            }
            toolsOff();
            ctx.later(() => {
              ctx.sfx.good();
              ctx.say(T[OK[o.kind]], 'good');
              ctx.afterVoice(() => {
                k += 1;
                if (k < list.length) one();
                else {
                  goals(1);
                  ctx.say(T.served, 'good');
                  ctx.afterVoice(next, 700);
                }
              }, 600);
            }, SHOW);
          });
        };
        one();
      }, 300);
    };

    // ── VIVRE 2: one more order, a single try ──
    const live2 = (next) => {
      const o = S.predict[1 + Math.floor(ctx.rand() * 3)];
      order(o);
      ctx.say(T.one);
      ctx.afterVoice(() => {
        ctx.say(T[ORDER2[o.kind]]);
        showGesture(ctx, sh, T.toolQ, T.toolHow);
        toolsOn(allTools, (tool) => {
          toolsOff();
          play(tool);
          ctx.later(() => {
            if (tool === o.kind) {
              ctx.sfx.good();
              ctx.learn.ok(KEY, 'choose');
              ctx.say(T[OK[o.kind]], 'good');
            } else {
              ctx.sfx.bad();
              ctx.learn.miss(FAMILY[o.kind], {});
              ctx.say(T[WRONG2[o.kind][tool]], 'bad');
            }
            goals(2);
            ctx.afterVoice(next, 900);
          }, SHOW);
        });
      }, 300);
    };

    // ── DIRE: what the words of the orders call ──
    const dire = (next) => {
      sh.goals(null);
      order(S.orders[2]);
      st.slip = [];
      play('peigne');
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'pl-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
          ctx.say(T.named1, 'good');
          ctx.afterVoice(() => {
            order(S.orders[3]);
            st.slip = [];
            play('gabarit');
            askChoice(ctx, sh, { q: T.dire2Q, id: 'pl-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            });
          }, 500);
        });
      }, 300);
    };

    // ── PRÉVOIR: the result announced before the tool cuts; his mark stays; a new order after a miss ──
    const predict = (next) => {
      sh.setDock();
      let k = 0;
      /** His fraction typed for the order `o` (its tool posed): the tool plays, HIS mark stays. */
      const announce = (o) => {
        const right = toolPlays(o.kind, o.a, o.b);
        const id = `pl-pred-${k}`;
        const again = () =>
          nextCase(ctx, q, T.nextBtn, id, () => {
            k += 1;
            deal();
          });
        const q = askFrac(
          ctx,
          sh,
          {
            q: T.predQ,
            small: T.predSmall,
            id,
            key: KEY,
            form: 'predict',
            whole: right.count,
            onEdit: () => {
              st.mark = null;
              paint();
            },
            judge: (v) => {
              if (eq(v, right.value)) {
                if (!right.count && v[1] !== right.value[1]) return { simpler: true, say: T.simpler };
                if (right.count && v[1] !== 1) return { simpler: true, say: T.simpler };
                if (!right.count) st.mark = right.value;
                play(o.kind);
                ctx.later(() => ctx.afterVoice(next, 600), SHOW + 200);
                return true;
              }
              if (!right.count) st.mark = v;
              play(o.kind);
              ctx.later(again, SHOW);
              const less = num(v) < num(right.value);
              if (right.count) return { say: less ? T.countShort : T.countLong, next: true };
              return { say: less ? T.predShort : T.predLong, next: true };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      const deal = () => {
        const o = S.predict[k % S.predict.length];
        order(o);
        if (k === 0) {
          // the first case: the tool is the order's, an estimate by eye first
          ctx.say(T[ORDER2[o.kind]]);
          ctx.afterVoice(() => {
            askEstimate(
              ctx,
              sh,
              {
                q: T.estQ,
                choices: [
                  ['short', 'Plus court'],
                  ['long', 'Plus long'],
                ],
                id: 'pl-est',
              },
              () => announce(o),
            );
          }, 300);
          return;
        }
        // later cases: he chooses the tool first; a tool the words do not call plays at once
        ctx.say(T[ORDER2[o.kind]]);
        showGesture(ctx, sh, T.predToolQ, T.toolHow);
        toolsOn(allTools, (tool) => {
          if (tool !== o.kind) {
            play(tool);
            ctx.sfx.bad();
            ctx.say(T[WRONG2[o.kind][tool]], 'bad');
            ctx.learn.miss(FAMILY[o.kind], {});
            return;
          }
          toolsOff();
          st.result = null;
          st.formula = '';
          paint();
          announce(o);
        });
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER 1: 9/4 shared in 6 equal sandwiches (a division by 6 is a sixth of it) ──
    const reverse = (next) => {
      sh.setDock();
      const { a, parts } = S.reverse;
      order({ kind: 'peigne', a, b: null });
      st.slip = ['6 sandwichs'];
      st.den = 8;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.toolQ, T.toolHow);
        toolsOn(allTools, (tool) => {
          if (tool !== 'peigne') {
            ctx.sfx.bad();
            ctx.say(T[{ pince: 'revPince', couteau: 'revCouteau', gabarit: 'revGabarit' }[tool]], 'bad');
            return;
          }
          toolsOff();
          st.result = { tool, value: div(a, [parts, 1]), count: false, a, parts: { n: parts, keep: 1 } };
          ctx.sfx.tap?.();
          paint();
          askFrac(
            ctx,
            sh,
            {
              q: T.revQ,
              small: T.predSmall,
              id: 'pl-rev',
              key: KEY,
              form: 'reverse',
              judge: (v) => {
                const right = div(a, [parts, 1]);
                if (eq(v, right)) return v[1] === right[1] ? true : { simpler: true, say: T.simpler };
                return { say: T.revNo };
              },
            },
            () => {
              st.formula = `$${fx(a)} \\div ${parts} = \\tfrac{1}{${parts}} \\times ${fx(a)} = ${fx(div(a, [parts, 1]))}$`;
              paint();
              ctx.say(T.revOk, 'good');
              ctx.afterVoice(next, 900);
            },
          );
        });
      }, 300);
    };

    // ── VARIER 2: the 2/3 of Malo's piece measure 1/2 (the piece is the unknown) ──
    const trap = (next) => {
      sh.setDock();
      const { part, is } = S.trap;
      order({ kind: 'gabarit', a: is, b: null });
      st.slip = [];
      st.extra = 'Malo';
      st.den = part[0] * is[1];
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.trapQ, id: 'pl-trap', list: S.trapSays, key: KEY, form: 'decide' }, () => {
          // the half baguette is 2 slices: each a third of his piece
          st.a = null;
          st.slices = { n: part[0], of: part[0] * is[1], carried: false };
          paint();
          ctx.say(T.trapSlices, 'good');
          ctx.afterVoice(() => {
            showGesture(ctx, sh, T.trapSliceQ);
            st.onSlice = () => {
              st.onSlice = null;
              const whole = div(is, part);
              ctx.later(() => {
                st.slices = null;
                st.whole = whole;
                st.den = whole[1];
                paint();
                ctx.say(T.trapWhole);
                askFrac(
                  ctx,
                  sh,
                  {
                    q: T.trapLenQ,
                    small: T.predSmall,
                    id: 'pl-trap-len',
                    key: KEY,
                    form: 'reverse',
                    judge: (v) =>
                      eq(v, whole) ? (v[1] === whole[1] ? true : { simpler: true, say: T.simpler }) : { say: T.trapNo },
                  },
                  () => {
                    st.formula = `$${fx(is)} \\div ${fx(part)} = ${fx(whole)}$`;
                    paint();
                    ctx.say(T.trapOk, 'good');
                    ctx.afterVoice(() => {
                      st.extra = '';
                      next();
                    }, 900);
                  },
                );
              }, 600);
            };
          }, 300);
        });
      }, 300);
    };

    // ── VARIER 3: Théo's 3/4 + 4/5 = 31/20; he lays the peigne himself ──
    const theo = (next) => {
      sh.setDock();
      const { a, b, wrote } = S.theo;
      order({ kind: 'peigne', a, b });
      st.slip = [];
      st.extra = 'Théo';
      st.formula = `$${fx(b)} + ${fx(a)} = ${fx(wrote)}$ ?`;
      paint();
      ctx.say(T.theo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.theoQ, id: 'pl-theo', list: S.theoSays, key: KEY, form: 'decide' }, () => {
          ctx.say(T.theoTool);
          showGesture(ctx, sh, T.theoTool);
          toolsOn(['peigne'], () => {
            toolsOff();
            play('peigne');
            ctx.later(() => {
              ctx.say(T.theoOk, 'good');
              ctx.afterVoice(() => {
                st.extra = '';
                next();
              }, 900);
            }, SHOW);
          });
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
    beats([live1, live2, dire, predict, reverse, trap, theo, ecrire]).start();
  },
};
