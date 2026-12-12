/**
 * « Les jeunes sapeurs-pompiers » — place 3, « Le tableau aimanté » (P3: the unit of a calculation). The training
 * room's whiteboard: a calculation is two number magnets and an operation; under each number its unit card, a
 * fraction (« m/s »: m on top, s below). A division's card is FLIPPED (tapped) and the ÷ becomes ×; two equal units,
 * one up one down, are carried onto each other and cancel; what remains is carried onto the result's tag.
 * VIVRE: 1,5 m/s × 16 s → m; 2 100 L ÷ 300 L/min → flip → min; Théo's 2 100 L × 300 L/min → L²/min refused. DIRE,
 * PRÉVOIR (an estimate, a unit magnet of the tray set on the result, then the board simplifies; a new calculation after
 * a miss), VARIER (a calculation composed from 1 500 L and 300 L/min that gives minutes; 2 h among minutes and the
 * « 120 min » magnet; Théo's 150 ÷ 1 350 → 1/min), ÉCRIRE, the window.
 */
import {
  GROUND,
  RESULT,
  REST,
  ROW,
  boardDecor,
  magnetSvg,
  opSvg,
  resultSvg,
  texN,
  tokenAt,
  trayAt,
  txtN,
  unitDiv,
  unitMagnetSvg,
  unitMul,
  unitOf,
  unitText,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askNumber, beats, carry, clearVerdict, scene, showGesture, tap } from './common';

/** A unit written → the tokens of its card: { top: [...], bot: [...] } (an exponent repeats the token). PURE. */
const cardOf = (u) => {
  const map = unitOf(u);
  const top = [];
  const bot = [];
  for (const [k, e] of Object.entries(map)) for (let i = 0; i < Math.abs(e); i += 1) (e > 0 ? top : bot).push(k);
  return { top, bot };
};
/** The unit of a calculation (PURE): a op b. */
const unitOfCalc = (c) => unitText((c.op === '×' ? unitMul : unitDiv)(unitOf(c.ua), unitOf(c.ub)));
const SLOT = [RESULT.x + 75, RESULT.y];
const COMPOSE = { a: [250, 470], b: [470, 470], x: [650, 470], d: [760, 470] };

export default {
  enter(ctx) {
    const T = ctx.story.talk.tableau;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: boardDecor() });
    const { sh } = sc;
    const st = {
      cur: null, // { a: { n, top, bot }, b, op, gone, live, flip }
      rest: null, // the unit that remains, a piece at REST
      restLive: false,
      result: { n: '…', unit: '', tone: '' },
      resultLive: false,
      tray: null, // [[id, unit]]
      swap: false,
      compose: null, // { a: piece | null, b, op } the slots, and the pieces left
      formula: '',
      on: {}, // what the place waits for: onCancel, onRefused, onRest, onPick, onSwap, onCompose, onFlip
    };
    sh.view.fcState = () => ({
      cur: st.cur && {
        op: st.cur.op,
        a: [st.cur.a.top, st.cur.a.bot],
        b: [st.cur.b.top, st.cur.b.bot],
        gone: st.cur.gone,
        live: st.cur.live,
        flip: st.cur.flip,
      },
      rest: st.rest,
      restLive: st.restLive,
      result: st.result,
      tray: st.tray?.map(([, u]) => u) ?? null,
      swap: st.swap,
      compose: st.compose && { a: st.compose.a, b: st.compose.b, op: st.compose.op },
    });

    const composeSvg = (id, label, [x, y], cls = '') =>
      `<g class="fc-umag fc-umag--wide ${cls}" ${id ? `data-fc-piece="${id}"` : ''} transform="translate(${x} ${y})"><rect x="-74" y="-28" width="148" height="56" rx="10"/><text class="fc-token__t" x="0" y="8" text-anchor="middle">${label}</text></g>`;
    const COMPOSE_LABEL = {
      'c-a': `${txtN(S.reverse.v)} L`,
      'c-b': `${txtN(S.reverse.rate)} L/min`,
      'c-x': '×',
      'c-d': '÷',
    };
    const COMPOSE_AT = { 'c-a': COMPOSE.a, 'c-b': COMPOSE.b, 'c-x': COMPOSE.x, 'c-d': COMPOSE.d };

    const paint = () => {
      let things = '';
      let pieces = '';
      const c = st.cur;
      if (c) {
        things += magnetSvg('a', txtN(c.a.n), c.a, { gone: c.gone, live: c.live });
        things += opSvg(c.op);
        things += magnetSvg('b', txtN(c.b.n), c.b, { gone: c.gone, live: c.live, flip: c.flip });
      }
      if (st.compose) {
        const k = st.compose;
        things += `<rect x="${ROW.a - 80}" y="${ROW.y - 40}" width="160" height="80" rx="12" class="fc-slot ${k.a ? 'is-full' : ''}" data-fc-slot="ca"/>`;
        things += `<rect x="${ROW.op - 38}" y="${ROW.y - 38}" width="76" height="76" rx="14" class="fc-slot ${k.op ? 'is-full' : ''}" data-fc-slot="cop"/>`;
        things += `<rect x="${ROW.b - 80}" y="${ROW.y - 40}" width="160" height="80" rx="12" class="fc-slot ${k.b ? 'is-full' : ''}" data-fc-slot="cb"/>`;
        if (k.a) things += composeSvg('', COMPOSE_LABEL[k.a], [ROW.a, ROW.y]);
        if (k.b) things += composeSvg('', COMPOSE_LABEL[k.b], [ROW.b, ROW.y]);
        if (k.op) things += opSvg(COMPOSE_LABEL[k.op]);
        for (const id of Object.keys(COMPOSE_LABEL))
          if (![k.a, k.b, k.op].includes(id))
            pieces += composeSvg(id, COMPOSE_LABEL[id], COMPOSE_AT[id], k.live ? 'is-live' : '');
      }
      things += resultSvg({ ...st.result, live: st.resultLive });
      if (st.rest !== null) pieces += unitMagnetSvg('rest', st.rest, [REST.x, REST.y], st.restLive ? 'is-live' : '');
      if (st.swap) pieces += unitMagnetSvg('swap', '120 min', [REST.x, REST.y], 'is-live');
      if (st.tray) st.tray.forEach(([id, u], i) => (pieces += unitMagnetSvg(id, u, trayAt(i), 'is-live')));
      things += who('Sergente Morel', 900, GROUND, 0.7) + zeroSvg(830, GROUND, 0.83);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'fc-formula');
    };
    const tokenSvg = (id, u, [x, y]) =>
      `<g class="fc-token is-live" data-fc-piece="${id}" transform="translate(${x} ${y})"><rect x="-24" y="-22" width="48" height="44" rx="8"/><text class="fc-token__t" x="0" y="8" text-anchor="middle">${u}</text></g>`;

    // ── the calculation on the board ──
    const put = (calc, { live = false } = {}) => {
      st.cur = {
        a: { n: calc.a, ...cardOf(calc.ua) },
        b: { n: calc.b, ...cardOf(calc.ub) },
        op: calc.op,
        gone: [],
        live,
        flip: false,
      };
      st.rest = null;
      st.restLive = false;
      st.result = { n: '…', unit: '', tone: '' };
      st.resultLive = false;
      paint();
    };
    const tokenOf = (id) => {
      const [side, row, i] = id.split('-');
      return { side, row, i: Number(i), u: st.cur[side][row][Number(i)] };
    };
    const liveTokens = () => {
      const c = st.cur;
      const out = [];
      for (const side of ['a', 'b'])
        for (const row of ['top', 'bot'])
          c[side][row].forEach((u, i) => {
            const id = `${side}-${row}-${i}`;
            if (!c.gone.includes(id)) out.push({ id, side, row, i, u });
          });
      return out;
    };
    /** Two tokens that cancel: the same unit, one up one down, in a product. */
    const pairOf = () => {
      const list = liveTokens();
      for (const x of list)
        for (const y of list) if (x.row === 'top' && y.row === 'bot' && x.u === y.u) return [x.id, y.id];
      return null;
    };
    const remaining = () => {
      const map = {};
      for (const t of liveTokens()) map[t.u] = (map[t.u] ?? 0) + (t.row === 'top' ? 1 : -1);
      for (const k of Object.keys(map)) if (!map[k]) delete map[k];
      return unitText(map);
    };
    /** Why two tokens do NOT cancel (null: they do). */
    const refuse = (x, y) => {
      if (st.cur.op === '÷') return T.flipFirst;
      if (x.u !== y.u) return T.notSame(x.u, y.u);
      if (x.row === y.row) return T.sameRow(x.u);
      return null;
    };
    const cancel = (x, y) => {
      st.cur.gone.push(x.id, y.id);
      ctx.sfx.good();
      paint();
      if (!pairOf()) {
        st.cur.live = false;
        paint();
        st.on.onCancel?.();
      } else ctx.say(T.cancelled, 'good');
    };
    const tryPair = (a, b) => {
      const x = tokenOf(a);
      const y = tokenOf(b);
      const why = refuse({ ...x, id: a }, { ...y, id: b });
      if (why) {
        ctx.sfx.bad();
        ctx.say(why, 'bad');
        st.on.onRefused?.(why);
        return false;
      }
      cancel({ ...x, id: a }, { ...y, id: b });
      return true;
    };
    tap(ctx, sc, 'flip', (side) => {
      if (!st.cur?.flip || side !== 'b') return;
      ctx.touch?.();
      clearVerdict(ctx);
      const b = st.cur.b;
      st.cur.b = { n: b.n, top: b.bot, bot: b.top };
      st.cur.op = '×';
      st.cur.flip = false;
      ctx.sfx.tap?.();
      paint();
      st.on.onFlip?.();
    });

    /** The rest carried (or clicked) onto the result's tag. */
    const restDone = () => {
      st.result = {
        n: typeof st.restValue === 'number' ? txtN(st.restValue) : st.restValue,
        unit: st.rest,
        tone: st.restTone ?? 'is-ok',
      };
      st.rest = null;
      st.restLive = false;
      st.resultLive = false;
      ctx.sfx.good();
      paint();
      st.on.onRest?.();
    };

    carry(ctx, sc, {
      radius: 70,
      piece: (id) => {
        if (st.cur?.live && /^[ab]-(top|bot)-\d$/.test(id)) {
          const t = tokenOf(id);
          const at = tokenAt(t.side, t.row, t.i, st.cur[t.side][t.row].length);
          return { at, svg: (x, y) => tokenSvg('', t.u, [x, y]) };
        }
        if (id === 'rest' && st.restLive)
          return { at: [REST.x, REST.y], svg: (x, y) => unitMagnetSvg('', st.rest, [x, y], 'is-held') };
        if (id === 'swap' && st.swap)
          return { at: [REST.x, REST.y], svg: (x, y) => unitMagnetSvg('', '120 min', [x, y], 'is-held') };
        if (id.startsWith('tray-') && st.tray) {
          const i = st.tray.findIndex(([k]) => k === id);
          if (i < 0) return null;
          return { at: trayAt(i), svg: (x, y) => unitMagnetSvg('', st.tray[i][1], [x, y], 'is-held') };
        }
        if (id in COMPOSE_LABEL && st.compose?.live)
          return { at: COMPOSE_AT[id], svg: (x, y) => composeSvg('', COMPOSE_LABEL[id], [x, y], 'is-held') };
        return null;
      },
      targets: (id) => {
        if (/^[ab]-/.test(id)) {
          const t = tokenOf(id);
          return liveTokens()
            .filter((y) => y.id !== id && !(y.side === t.side && y.row === t.row && y.i === t.i))
            .map((y) => ({ c: tokenAt(y.side, y.row, y.i, st.cur[y.side][y.row].length), id: y.id }));
        }
        if (id === 'swap') return [{ c: [ROW.b, ROW.y + 60], id: 'b' }];
        if (id in COMPOSE_LABEL)
          return id === 'c-x' || id === 'c-d'
            ? [{ c: [ROW.op, ROW.y], id: 'op' }]
            : [
                { c: [ROW.a, ROW.y], id: 'a' },
                { c: [ROW.b, ROW.y], id: 'b' },
              ];
        return [{ c: SLOT, id: 'result' }];
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (/^[ab]-/.test(id)) return tryPair(id, slot.id);
        if (id === 'rest') {
          restDone();
          return true;
        }
        if (id === 'swap') {
          st.swap = false;
          st.on.onSwap?.();
          return true;
        }
        if (id.startsWith('tray-')) {
          st.on.onPick?.(st.tray.find(([k]) => k === id)[1]);
          return true;
        }
        return composeIn(id, slot.id);
      },
      click: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (/^[ab]-/.test(id)) {
          const t = tokenOf(id);
          const twin = liveTokens().find((y) => y.u === t.u && y.row !== t.row);
          if (st.cur.op === '÷' || !twin) {
            const other =
              liveTokens().find((y) => y.id !== id && y.u === t.u) ?? liveTokens().find((y) => y.side !== t.side);
            if (other) tryPair(id, other.id);
            return;
          }
          tryPair(id, twin.id);
        } else if (id === 'rest' && st.restLive) restDone();
        else if (id === 'swap' && st.swap) {
          st.swap = false;
          st.on.onSwap?.();
        } else if (id.startsWith('tray-') && st.tray) st.on.onPick?.(st.tray.find(([k]) => k === id)[1]);
        else if (id in COMPOSE_LABEL && st.compose?.live) {
          const k = st.compose;
          composeIn(id, id === 'c-x' || id === 'c-d' ? 'op' : k.a ? 'b' : 'a');
        }
      },
    });
    /** A piece of the composed calculation set in its slot; when the three are set, the board says what remains. */
    const composeIn = (id, slot) => {
      const k = st.compose;
      if (!k?.live) return false;
      if (slot === 'op' && (id === 'c-x' || id === 'c-d')) k.op = id;
      else if (slot === 'a' || slot === 'b') {
        if (k[slot === 'a' ? 'b' : 'a'] === id) k[slot === 'a' ? 'b' : 'a'] = null;
        k[slot] = id;
      } else return false;
      ctx.sfx.tap?.();
      paint();
      if (k.a && k.b && k.op) st.on.onCompose?.();
      return true;
    };

    /** The board's rest after every twin cancelled: a magnet he carries onto the result (`auto`: the board does it). */
    const offerRest = (value, { auto = false, tone = 'is-ok' } = {}) => {
      st.rest = remaining();
      st.restValue = value;
      st.restTone = tone;
      st.restLive = !auto;
      st.resultLive = !auto;
      paint();
      if (auto) ctx.later(restDone, 500);
    };
    /** The board simplifies by itself (PRÉVOIR): flip, then each pair, then the rest onto the result. */
    const simplify = (done, value, tone) => {
      let t = 400;
      if (st.cur.op === '÷')
        ctx.later(() => {
          const b = st.cur.b;
          st.cur.b = { n: b.n, top: b.bot, bot: b.top };
          st.cur.op = '×';
          ctx.sfx.tap?.();
          paint();
        }, t);
      t += 500;
      const step = () => {
        const p = pairOf();
        if (!p) {
          st.on.onRest = done;
          offerRest(value, { auto: true, tone });
          return;
        }
        st.cur.gone.push(...p);
        ctx.sfx.tap?.();
        paint();
        ctx.later(step, 500);
      };
      ctx.later(step, t);
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCancel, done: k > 0 },
          { text: T.goalTheo, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: 1,5 m/s × 16 s, then 2 100 L ÷ 300 L/min ──
    const live1 = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        const L = S.ladder;
        st.formula = `$${texN(L.a)} \\text{ m/s} \\times ${L.b} \\text{ s}$`;
        put(L, { live: true });
        ctx.say(T.first);
        showGesture(ctx, sh, T.cancelQ, T.cancelHow);
        st.on = {
          onCancel: () => {
            ctx.say(T.cancelled, 'good');
            ctx.afterVoice(() => {
              showGesture(ctx, sh, T.restQ, T.restHow);
              st.on.onRest = () => {
                st.formula = `$${texN(L.a)} \\text{ m/s} \\times ${L.b} \\text{ s} = ${L.value} \\text{ m}$`;
                paint();
                ctx.say(T.restLadder, 'good');
                ctx.afterVoice(() => live2(next), 600);
              };
              offerRest(L.value);
            }, 300);
          },
        };
      }, 300);
    };
    const live2 = (next) => {
      const B = S.bache;
      st.formula = `$${texN(B.a)} \\text{ L} \\div ${B.b} \\text{ L/min}$`;
      put(B, { live: true });
      st.cur.flip = true;
      paint();
      ctx.say(T.second);
      showGesture(ctx, sh, T.flipQ, T.flipHow);
      st.on = {
        onFlip: () => {
          st.formula = `$${texN(B.a)} \\text{ L} \\times \\dfrac{\\text{min}}{\\text{L}}$`;
          paint();
          ctx.say(T.flipped, 'good');
          showGesture(ctx, sh, T.cancel2Q, T.cancelHow);
        },
        onCancel: () => {
          ctx.say(T.cancelled, 'good');
          ctx.afterVoice(() => {
            showGesture(ctx, sh, T.restQ, T.restHow);
            st.on.onRest = () => {
              st.formula = `$${texN(B.a)} \\div ${B.b} = ${B.value} \\text{ min}$`;
              paint();
              ctx.say(T.restBache, 'good');
              ctx.afterVoice(() => {
                goals(1);
                next();
              }, 600);
            };
            offerRest(B.value);
          }, 300);
        },
      };
    };
    // ── VIVRE 2: Théo's 2 100 L × 300 L/min, refused ──
    const theo = (next) => {
      const C = S.theo;
      st.formula = `$${texN(C.a)} \\text{ L} \\times ${C.b} \\text{ L/min}$`;
      put(C, { live: true });
      ctx.say(T.theo);
      showGesture(ctx, sh, T.theoQ, T.cancelHow);
      let once = false;
      st.on = {
        onRefused: () => {
          if (once) return;
          once = true;
          ctx.afterVoice(() => {
            st.cur.live = false;
            paint();
            ctx.say(T.theoLeft, 'bad');
            offerRest(C.value, { auto: true, tone: 'is-no' });
            st.on.onRest = () =>
              ctx.afterVoice(() => {
                ctx.say(T.theoNamed);
                ctx.afterVoice(() => {
                  goals(2);
                  next();
                }, 600);
              }, 300);
          }, 600);
        },
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.on = {};
      const B = S.bache;
      put(B);
      st.formula = `$\\text{L} \\div \\dfrac{\\text{L}}{\\text{min}} = \\text{L} \\times \\dfrac{\\text{min}}{\\text{L}}$`;
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ta-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ta-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          500,
        );
      });
    };

    // ── PRÉVOIR: an estimate, the unit set on the result, the board simplifies; a new calculation after a miss ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const right = unitOfCalc(c);
        st.formula = `$${texN(c.a)} \\text{ ${c.ua}} ${c.op === '×' ? '\\times' : '\\div'} ${texN(c.b)} \\text{ ${c.ub}}$`;
        put(c);
        askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `ta-est-${k}` }, () => {
          st.tray = S.trayUnits.map((u, i) => [`tray-${i}`, u]);
          st.resultLive = true;
          paint();
          showGesture(ctx, sh, T.pickQ, T.pickHow);
          st.on = {
            onPick: (u) => {
              st.tray = null;
              st.resultLive = false;
              st.result = { n: '…', unit: u, tone: '' };
              paint();
              ctx.evidence(true, KEY, right, u);
              const ok = u === right;
              if (ok) ctx.learn.ok(KEY, 'predict');
              else ctx.learn.miss(c.op === '÷' ? 'envers' : 'multiplie-divise', {});
              (ok ? ctx.sfx.good : ctx.sfx.bad)();
              simplify(
                () => {
                  if (ok) {
                    ctx.say(T.pickOk, 'good');
                    ctx.afterVoice(next, 700);
                    return;
                  }
                  ctx.say(T.pickNo(u, right), 'bad');
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 1000);
                },
                c.value,
                ok ? 'is-ok' : 'is-no',
              );
            },
          };
        });
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: a calculation composed that gives minutes ──
    const reverse = (next) => {
      st.cur = null;
      st.on = {};
      st.result = { n: '…', unit: '', tone: '' };
      st.compose = { a: null, b: null, op: null, live: true };
      st.formula = '';
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => showGesture(ctx, sh, T.reverseQ, T.reverseHow), 300);
      // the pieces are live at once: the handler is too (a piece set during the voice is never lost)
      st.on.onCompose = () => {
        const K2 = st.compose;
        K2.live = false;
        const val = (id) => (id === 'c-a' ? [S.reverse.v, 'L'] : [S.reverse.rate, 'L/min']);
        const [a, ua] = val(K2.a);
        const [b, ub] = val(K2.b);
        const op = K2.op === 'c-x' ? '×' : '÷';
        const calc = { a, ua, op, b, ub, value: op === '×' ? a * b : a / b };
        const u = unitOfCalc(calc);
        st.compose = null;
        st.formula = `$${texN(a)} \\text{ ${ua}} ${op === '×' ? '\\times' : '\\div'} ${texN(b)} \\text{ ${ub}}$`;
        put(calc);
        const ok = u === 'min';
        simplify(
          () => {
            if (!ok) {
              ctx.sfx.bad();
              ctx.learn.miss(op === '×' ? 'multiplie-divise' : 'envers', {});
              ctx.say(op === '×' ? T.composeTimes : T.composeEnvers, 'bad');
              ctx.afterVoice(() => {
                st.cur = null;
                st.result = { n: '…', unit: '', tone: '' };
                st.compose = { a: null, b: null, op: null, live: true };
                paint();
              }, 1200);
              return;
            }
            ctx.say(T.composeOk, 'good');
            st.result = { n: '…', unit: 'min', tone: 'is-ok' };
            paint();
            const box = askNumber(
              ctx,
              sh,
              {
                q: T.composeTypeQ,
                small: T.composeSmall,
                id: 'ta-compose',
                unit: 'min',
                key: KEY,
                form: 'reverse',
                judge: (v) =>
                  Math.abs(v - calc.value) < 1e-9 ? true : { say: T.composeNo(v), family: 'multiplie-divise' },
              },
              () => {
                st.result = { n: txtN(calc.value), unit: 'min', tone: 'is-ok' };
                paint();
                ctx.say(T.composeDone, 'good');
                ctx.afterVoice(next, 700);
              },
            );
            void box;
          },
          '…',
          ok ? 'is-ok' : 'is-no',
        );
      };
    };

    // ── VARIER: 2 h among minutes ──
    const hours = (next) => {
      const C = S.hours;
      st.formula = `$${C.a} \\text{ L/min} \\times ${C.b} \\text{ h}$`;
      put(C, { live: true });
      ctx.say(T.hours);
      showGesture(ctx, sh, T.hoursTryQ, T.cancelHow);
      let once = false;
      st.on = {
        onRefused: () => {
          if (once) return;
          once = true;
          ctx.afterVoice(() => {
            st.cur.live = false;
            paint();
            askChoice(ctx, sh, { q: T.hoursQ, id: 'ta-hours', list: S.hoursList, key: KEY, form: 'trap' }, () => {
              ctx.say(T.hoursOk, 'good');
              ctx.afterVoice(() => {
                st.swap = true;
                paint();
                showGesture(ctx, sh, T.swapQ, T.swapHow);
                st.on.onSwap = () => {
                  st.cur.b = { n: C.b * 60, ...cardOf('min') };
                  st.formula = `$${C.a} \\text{ L/min} \\times ${C.b * 60} \\text{ min}$`;
                  paint();
                  ctx.say(T.swapped, 'good');
                  simplify(
                    () =>
                      ctx.afterVoice(() => {
                        const box = askNumber(
                          ctx,
                          sh,
                          {
                            q: T.hoursTypeQ,
                            small: T.hoursSmall,
                            id: 'ta-hourstype',
                            unit: 'L',
                            key: KEY,
                            form: 'decide',
                            judge: (v) =>
                              Math.abs(v - C.value) < 1e-9 ? true : { say: T.hoursNo(v), family: 'deux-unites' },
                          },
                          () => {
                            st.result = { n: txtN(C.value), unit: 'L', tone: 'is-ok' };
                            paint();
                            ctx.say(T.hoursDone, 'good');
                            ctx.afterVoice(next, 700);
                          },
                        );
                        void box;
                      }, 300),
                    '…',
                    'is-ok',
                  );
                };
              }, 400);
            });
          }, 600);
        },
      };
    };

    // ── VARIER: Théo's 150 ÷ 1 350 ──
    const theo2 = (next) => {
      const C = S.theo2;
      st.formula = `$${C.a} \\text{ L/min} \\div ${texN(C.b)} \\text{ L}$`;
      put(C, { live: true });
      st.cur.flip = true;
      paint();
      ctx.say(T.theo2);
      showGesture(ctx, sh, T.theo2Q, T.flipHow);
      st.on = {
        onFlip: () => ctx.say(T.flipped, 'good'),
        onCancel: () => {
          offerRest('…', { auto: true, tone: 'is-no' });
          st.on.onRest = () => {
            ctx.say(T.theo2Left, 'bad');
            ctx.afterVoice(
              () =>
                askChoice(
                  ctx,
                  sh,
                  { q: T.theo2ListQ, id: 'ta-theo2', list: S.theoList, key: KEY, form: 'decide' },
                  () => {
                    ctx.say(T.theo2Ok, 'good');
                    ctx.afterVoice(() => {
                      const right = C.b / C.a;
                      const box = askNumber(
                        ctx,
                        sh,
                        {
                          q: T.fixQ,
                          small: T.fixSmall,
                          id: 'ta-fix',
                          unit: 'min',
                          key: KEY,
                          form: 'decide',
                          judge: (v) => (Math.abs(v - right) < 1e-9 ? true : { say: T.fixNo(v), family: 'envers' }),
                        },
                        () => {
                          st.formula = `$${texN(C.b)} \\div ${C.a} = ${right}$`;
                          st.result = { n: txtN(right), unit: 'min', tone: 'is-ok' };
                          paint();
                          ctx.say(T.fixOk, 'good');
                          ctx.afterVoice(next, 700);
                        },
                      );
                      void box;
                    }, 400);
                  },
                ),
              300,
            );
          };
        },
      };
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.on = {};
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, theo, dire, predict, reverse, hours, theo2, ecrire]).start();
  },
};
