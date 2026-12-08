/**
 * PLACE C — « LE MONTE-CHARGE » (docs/reports/DESIGN_2D_FONCTION_AFFINE.md). The unknown: THE EXPRESSION BY
 * CALCULATION, from two readings. The service lift left with nobody watching; Théo, the technician, wrote two
 * readings in his logbook (« 2 s : niveau 5 », « 6 s : niveau 13 »). Each reading is a point of the grid, a hook on
 * the shaft (its level) and a notch on the time rail (its second).
 * The gesture only this place has: Théo's TAPE lies ALONG the shaft — the axis of ordinates, at its scale — and his
 * STOPWATCH's span along the time rail — the axis of abscissas —; he drags each end onto a hook (it snaps: the ground,
 * reading 1, reading 2). The tape reads « fin − début » in levels (it points DOWN and reads a negative number for a
 * cabin going down), the stopwatch its seconds. He TYPES their quotient: the cabin runs at HIS pace from reading 1 and
 * meets reading 2, or passes beside it and stays there. Then he TYPES the level it left from: the cabin rewinds to HIS
 * level and runs again — through reading 1, or beside it. The tape and the stopwatch start the way the linear habit
 * would hook them (from the ground, from 0 s): a = y₁ ÷ x₁ is the family `linear`.
 * Beats: VIVRE (a, then b, on Théo's readings) — DIRE between the two —, VARIER: a cabin going DOWN (the tape reads
 * −8: family `order`), the reverse (a known, ONE reading: b alone), Clara's « a = 3 ÷ 1 »; ÉCRIRE; the window.
 */
import { BLUE, FRAMES, H, W, AMBER, dotSvg, lineSvg, personSvg } from '../tower';
import { affineTex, askChoice, askNumber, beats, dragOn, num, question, towerScene } from './common';

const F = FRAMES.monte;
/** The function through two readings → { a, b }. PURE. */
export const fromReadings = ({ x1, y1, x2, y2 }) => {
  const a = (y2 - y1) / (x2 - x1);
  return { a, b: y1 - a * x1 };
};
/** Every quotient a hooking of the tape and the stopwatch can give on a pair of readings (the hooks: 0 and the two). PURE. */
export function hookQuotients({ x1, y1, x2, y2 }) {
  const ys = [0, y1, y2];
  const xs = [0, x1, x2];
  const out = [];
  for (const ya of ys)
    for (const yb of ys)
      for (const xa of xs)
        for (const xb of xs) if (xa !== xb && ya !== yb) out.push({ ya, yb, xa, xb, q: (yb - ya) / (xb - xa) });
  return out;
}
/** A pair is fair when ONLY the hooking « reading 1 → reading 2 » (both ends in the same order) gives its a. PURE. */
export const fairPair = (p) =>
  hookQuotients(p)
    .filter((h) => Math.abs(h.q - fromReadings(p).a) < 1e-9)
    .every(
      (h) =>
        (h.ya === p.y1 && h.yb === p.y2 && h.xa === p.x1 && h.xb === p.x2) ||
        (h.ya === p.y2 && h.yb === p.y1 && h.xa === p.x2 && h.xb === p.x1),
    );
const nearest = (v, list) => list.reduce((best, m) => (Math.abs(m - v) < Math.abs(best - v) ? m : best), list[0]);

const TAPE_X = F.ox + 12;
const RAIL_Y = F.oy + 38;

export default {
  enter(ctx) {
    const T = ctx.story.talk.monte;
    const S = ctx.place.set;
    const decor = `<rect width="${W}" height="${H}" fill="#f5f6fa"/><rect y="${F.oy}" width="${W}" height="${H - F.oy}" fill="#e7e9ef"/>
      <path d="M0 ${F.oy}H${W}" stroke="#c3cbdb" stroke-width="2"/>
      <path d="M0 150h190M0 170h190" stroke="#d5dae6" stroke-width="6"/>
      ${personSvg(64, F.oy, { name: 'Théo', shirt: '#e0883c', badge: 'TECH', hair: '#2f2a33', cap: '#f2b84b' })}
      <g data-pt-book></g><g data-pt-extra></g>`;
    const tw = towerScene(ctx, F, { id: ctx.place.id, decor, label: 'monte-charge', level: 0 });
    const { sh, $ } = tw;
    const st = {
      p: S.main,
      one: false, // the reverse: only reading 1 is known
      tape: [0, S.main.y1], // [début, fin] levels — the linear habit's hooking, to undo
      watch: [0, S.main.x1],
      live: false,
      drag: null,
      hint: true,
      path: [], // where the cabin he sent really went: [[x, y]…]
      line: null,
      tools: true,
    };
    this.update = (dt) => tw.update(dt);
    const len = () => st.tape[1] - st.tape[0];
    const dur = () => st.watch[1] - st.watch[0];
    const signed = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}`;

    const book = () => {
      const { x1, y1, x2, y2 } = st.p;
      $('[data-pt-book]').innerHTML =
        `<g transform="translate(84 ${F.oy - 300})"><rect width="108" height="${st.one ? 78 : 104}" rx="8" fill="#fffdf6" stroke="#d6c9a8" stroke-width="2.5"/>
        <text x="54" y="22" class="pt-name" text-anchor="middle">carnet</text><path d="M12 30h84" stroke="#d6c9a8" stroke-width="2"/>
        <text x="54" y="54" class="pt-label" text-anchor="middle" data-pt-reading="1">${x1} s : niveau ${y1}</text>
        ${st.one ? '' : `<text x="54" y="84" class="pt-label" text-anchor="middle" data-pt-reading="2">${x2} s : niveau ${y2}</text>`}</g>`;
    };
    const paint = () => {
      const { x1, y1, x2, y2 } = st.p;
      let line = st.line ? lineSvg(F, st.line[0], st.line[1], 'rod') : '';
      if (st.path.length > 1)
        line += `<polyline points="${st.path.map(([x, y]) => `${F.px(x)},${F.py(y)}`).join(' ')}" class="pt-path" data-pt-path/>`;
      tw.set('line', line);
      const pts = st.one
        ? [[x1, y1]]
        : [
            [x1, y1],
            [x2, y2],
          ];
      let m = '';
      pts.forEach(([x, y], k) => {
        // each reading: its point, its hook on the shaft, its notch on the time rail — joined by thin guides
        m += `<line x1="${F.ox}" y1="${F.py(y)}" x2="${F.px(x)}" y2="${F.py(y)}" class="pt-guide pt-guide--thin"/><line x1="${F.px(x)}" y1="${F.oy}" x2="${F.px(x)}" y2="${F.py(y)}" class="pt-guide pt-guide--thin"/>
          ${dotSvg(F, x, y, 'reading', 8)}<text x="${F.px(x) + 12}" y="${F.py(y) - 10}" class="pt-label">relevé ${k + 1} (${x} ; ${y})</text>
          <path d="M${F.ox - 10} ${F.py(y)}h14" stroke="${AMBER}" stroke-width="5" stroke-linecap="round" data-pt-hook="y${y}"/>`;
      });
      tw.set('marks', m);
      let front = '';
      if (st.tools) {
        const [ta, tb] = st.tape;
        const [wa, wb] = st.watch;
        const hooksY = st.one ? [0, y1] : [0, y1, y2];
        const hooksX = st.one ? [0, x1] : [0, x1, x2];
        hooksX.forEach((x) => {
          front += `<path d="M${F.px(x)} ${RAIL_Y - 9}v18" stroke="${AMBER}" stroke-width="4" stroke-linecap="round" data-pt-hook="x${x}"/>`;
        });
        hooksY.forEach((y) => {
          front += `<circle cx="${TAPE_X}" cy="${F.py(y)}" r="4" fill="${AMBER}"/>`;
        });
        front += `<g class="pt-tape${st.live ? ' is-live' : ''}" data-pt-tape="${len()}">
          <line x1="${TAPE_X}" y1="${F.py(ta)}" x2="${TAPE_X}" y2="${F.py(tb)}" class="pt-tape__band"/>
          <circle cx="${TAPE_X}" cy="${F.py(ta)}" r="11" class="pt-tape__end pt-tape__end--a" data-pt-handle="ta"/>
          <circle cx="${TAPE_X}" cy="${F.py(tb)}" r="11" class="pt-tape__end" data-pt-handle="tb"/>
          <text x="${TAPE_X + 18}" y="${F.py((ta + tb) / 2) + 5}" class="pt-tool" data-pt-len>📏 ${signed(len())} niveaux</text></g>
          <g class="pt-tape pt-tape--watch${st.live ? ' is-live' : ''}" data-pt-watch="${dur()}">
          <line x1="${F.px(wa)}" y1="${RAIL_Y}" x2="${F.px(wb)}" y2="${RAIL_Y}" class="pt-tape__band"/>
          <circle cx="${F.px(wa)}" cy="${RAIL_Y}" r="11" class="pt-tape__end pt-tape__end--a" data-pt-handle="wa"/>
          <circle cx="${F.px(wb)}" cy="${RAIL_Y}" r="11" class="pt-tape__end" data-pt-handle="wb"/>
          <text x="${F.px(Math.max(wa, wb)) + 18}" y="${RAIL_Y + 5}" class="pt-tool" data-pt-dur>⏱ ${signed(dur())} s</text></g>`;
        if (st.live && st.hint)
          front += `<g class="pt-hint" data-pt-hint><path d="M${TAPE_X + 30} ${F.py(0.6)}V${F.py(y1 - 0.8)}" stroke="${BLUE}" stroke-width="3" stroke-dasharray="6 6" marker-end="url(#pt-arrow-${ctx.place.id})"/></g>`;
      }
      tw.set('front', front);
      sh.view
        .querySelector('[data-pt-quot]')
        ?.replaceChildren(
          ctx.el(`<span>${ctx.tex(`$\\dfrac{\\text{mètre}}{\\text{chrono}} = \\dfrac{${len()}}{${dur()}}$`)}</span>`),
        );
    };

    // ── the tape's and the stopwatch's ends: dragged, each snaps onto a hook ──
    const ends = () => ({
      ta: [TAPE_X, F.py(st.tape[0])],
      tb: [TAPE_X, F.py(st.tape[1])],
      wa: [F.px(st.watch[0]), RAIL_Y],
      wb: [F.px(st.watch[1]), RAIL_Y],
    });
    const setEnd = (id, v) => {
      const { x1, y1, x2, y2 } = st.p;
      if (id[0] === 't') st.tape[id === 'ta' ? 0 : 1] = nearest(v, st.one ? [0, y1] : [0, y1, y2]);
      else st.watch[id === 'wa' ? 0 : 1] = nearest(v, st.one ? [0, x1] : [0, x1, x2]);
    };
    dragOn(ctx, sh, {
      start: ([X, Y]) => {
        if (!st.live || !st.tools) return false;
        // the END of a tool before its start when both lie on one hook
        const near = ['tb', 'wb', 'ta', 'wa']
          .map((id) => ({ id, d: Math.hypot(ends()[id][0] - X, ends()[id][1] - Y) }))
          .filter((o) => o.d <= 30)
          .sort((p, q) => p.d - q.d)[0];
        if (!near) return false;
        ctx.touch?.();
        st.drag = near.id;
        st.hint = false;
        return true;
      },
      move: ([X, Y]) => {
        if (!st.drag) return;
        const before = `${st.tape}${st.watch}`;
        setEnd(st.drag, st.drag[0] === 't' ? F.yAt(Y) : F.xAt(X));
        if (before !== `${st.tape}${st.watch}`) {
          ctx.sfx.tap();
          paint();
        }
      },
      end: () => {
        st.drag = null;
        paint();
      },
    });
    // test handles (`e2e/panoramic-tower.mjs`) — never in the page's markup
    sh.view.ptHooks = (tape, watch) => {
      ctx.touch?.();
      st.tape = [...tape];
      st.watch = [...watch];
      paint();
    };
    sh.view.ptState = () => ({
      p: st.p,
      tape: st.tape,
      watch: st.watch,
      live: st.live,
      riding: tw.riding(),
      one: st.one,
    });

    /** The cabin he sent: from (x0 ; y0) at `a` levels a second until `x1` (or the frame's edge) → then(level at x1 | null). */
    const send = (x0, y0, a, x1, then) => {
      const b = y0 - a * x0;
      let to = x1;
      if (a !== 0) {
        const edge = a > 0 ? (F.yMax - b) / a : (F.yMin - b) / a;
        to = Math.max(x0, Math.min(x1, edge));
      }
      st.path = [[x0, y0]];
      tw.cabin(y0);
      tw.run({
        a,
        b,
        from: x0,
        to,
        onMove: (t, y) => {
          st.path[1] = [t, y];
          paint();
        },
        done: () => {
          ctx.sfx.bell();
          then(to === x1 ? a * x1 + b : null);
        },
      });
    };
    const reset = (p, one = false) => {
      st.p = p;
      st.one = one;
      st.tape = [0, p.y1];
      st.watch = [0, p.x1];
      st.path = [];
      st.line = null;
      st.tools = !one;
      tw.plate('fx', '');
      tw.cabin(0, null);
      book();
      paint();
    };
    const quot = () => ctx.el('<p class="pt-sum" data-pt-quot></p>');

    /** a: the tape over the stopwatch, typed; the cabin runs at HIS pace from reading 1. */
    const askA = (o, next) => {
      const p = st.p;
      const { a } = fromReadings(p);
      st.live = true;
      paint();
      const above = quot();
      askNumber(
        ctx,
        sh,
        {
          q: o.q,
          small: T.paceSmall,
          id: o.id,
          above,
          before: '$a =$',
          unit: 'niveaux par seconde',
          key: 'calcul',
          form: o.form,
          ev: ['calcul', a],
          judge: ([v], tries, api) => {
            if (dur() === 0) return { say: T.noTime };
            if (len() === 0) return { say: T.noLen };
            if (Math.abs(v - len() / dur()) > 0.06) return { say: T.badDivision(signed(len()), signed(dur()), num(v)) };
            st.live = false;
            const right = v === a;
            send(p.x1, p.y1, v, p.x2, (lv) => {
              if (right) return;
              const linear = st.tape[0] === 0 || st.watch[0] === 0;
              if (linear) ctx.learn.miss('linear', {});
              else if (v === -a) ctx.learn.miss('order', {});
              ctx.say(
                lv === null
                  ? T.paceOut(num(v))
                  : linear
                    ? T.paceLinear(num(v), p.x2, num(Math.round(lv * 10) / 10), p.y2)
                    : T.paceMiss(num(v), p.x2, num(Math.round(lv * 10) / 10), p.y2),
                'bad',
              );
              st.live = true;
              paint();
              api.retry();
            });
            return right ? true : { hold: true };
          },
        },
        () => ctx.later(() => next(a), 600 + 600 * Math.abs(p.x2 - p.x1)),
      );
      paint();
    };
    /** b: the level it left from, typed; the cabin rewinds to HIS level and runs again, through reading 1 or beside it. */
    const askB = (o, a, next) => {
      const p = st.p;
      const b = p.y1 - a * p.x1;
      st.live = false;
      st.tools = false;
      st.path = [];
      paint();
      askNumber(
        ctx,
        sh,
        {
          q: o.q,
          small: o.small ?? T.startSmall(affineTex(a, 0).replace('x', ' \\times x')),
          id: o.id,
          before: '$b =$',
          unit: '',
          key: 'calcul',
          form: o.form,
          ev: ['calcul', b],
          judge: ([v], tries, api) => {
            if (!(v >= F.yMin && v <= F.yMax)) return { say: T.startOut(num(v)) };
            const right = v === b;
            send(0, v, a, p.x1, (lv) => {
              if (right) return;
              if (v === p.y1) ctx.learn.miss('swap', {});
              ctx.say(lv === null ? T.paceOut(num(a)) : T.startMiss(num(v), p.x1, num(lv), p.y1), 'bad');
              api.retry();
            });
            return right ? true : { hold: true };
          },
        },
        () =>
          ctx.later(
            () => {
              st.path = [];
              st.line = [a, b];
              paint();
              tw.plate('fx', `$h(x) = ${affineTex(a, b)}$`, F.px(8.5), F.py(2.2), 'pt-plate--door is-ok');
              next(b);
            },
            500 + 600 * p.x1,
          ),
      );
    };
    const goals = (k) =>
      sh.goals(
        [T.goalA, T.goalB].map((text, i) => ({ text, done: i < k })),
        'Le carnet de Théo',
      );

    // ── VIVRE: Théo's two readings — a, the words, then b ──
    const vivre = (next) => {
      reset(S.main);
      goals(0);
      ctx.say(T.hello);
      askA({ q: T.paceQ, id: 'mo-a', form: 'predict' }, (a) => {
        goals(1);
        ctx.say(T.paceOk, 'good');
        ctx.afterVoice(() => {
          ctx.say(T.dire);
          askChoice(ctx, sh, { q: T.direQ, id: 'mo-dire', list: S.dire, key: 'calcul', form: 'explain' }, () => {
            ctx.say(T.named, 'good');
            ctx.afterVoice(() => {
              ctx.say(T.start);
              askB({ q: T.startQ, id: 'mo-b', form: 'predict' }, a, () => {
                goals(2);
                ctx.say(T.startOk, 'good');
                ctx.afterVoice(next, 900);
              });
            }, 800);
          });
        }, 800);
      });
    };
    // ── VARIER 1: a cabin going DOWN — the tape points down and reads a negative number ──
    const down = (next) => {
      sh.goals(null);
      reset(S.down);
      ctx.say(T.down);
      askA({ q: T.downQ, id: 'mo-da', form: 'decide' }, (a) => {
        ctx.say(T.downOk, 'good');
        ctx.afterVoice(() => {
          askB({ q: T.startQ, id: 'mo-db', form: 'decide' }, a, () => {
            ctx.say(T.downDone, 'good');
            ctx.afterVoice(next, 900);
          });
        }, 800);
      });
    };
    // ── VARIER 2: the reverse — the pace is known, ONE reading: b alone ──
    const reverse = (next) => {
      reset(S.reverse.reading, true);
      tw.plate('fx', `$h(x) = ${S.reverse.a}x + \\square$`, F.px(8.5), F.py(2.2), 'pt-plate--door');
      ctx.say(T.reverse);
      askB({ q: T.reverseQ(S.reverse.a), small: T.reverseSmall, id: 'mo-rb', form: 'reverse' }, S.reverse.a, () => {
        ctx.say(T.reverseOk, 'good');
        ctx.afterVoice(next, 900);
      });
    };
    // ── VARIER 3: Clara divides one level by its second, as for a linear function ──
    const clara = (next) => {
      const p = S.clara.pair;
      reset(p);
      st.tools = false;
      const wrongA = p.y1 / p.x1;
      $('[data-pt-extra]').innerHTML = personSvg(880, F.oy, { name: 'Clara', shirt: '#e58a5b', hair: '#2f2a33' });
      tw.plate('fx', `Clara : $a = ${p.y1} \\div ${p.x1} = ${wrongA}$`, F.px(8.5), F.py(2.2), 'pt-plate--door is-no');
      ctx.say(T.clara);
      sh.setDock(question(ctx, T.claraWatch));
      // her cabin: from the ground at her pace — it passes beside both readings
      send(0, 0, wrongA, p.x2, () => {
        askChoice(
          ctx,
          sh,
          { q: T.claraQ, id: 'mo-clara', list: S.clara.reasons, key: 'calcul', form: 'decide' },
          () => {
            const { a, b } = fromReadings(p);
            st.path = [];
            st.line = [a, b];
            paint();
            tw.plate('fx', `$h(x) = ${affineTex(a, b)}$`, F.px(8.5), F.py(2.2), 'pt-plate--door is-ok');
            ctx.say(T.claraOk, 'good');
            ctx.afterVoice(next, 900);
          },
        );
      });
    };
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('calcul', 'write');
        ctx.windowOf('calcul', () => ctx.finish());
      });
    };

    beats([vivre, down, reverse, clara, ecrire]).start();
  },
};
