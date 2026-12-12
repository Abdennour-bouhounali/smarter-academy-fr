/**
 * « Le club d'agility » — place 4, « La passerelle » (P4: calculate a length with the cosine, the sine or the tangent —
 * multiply when the wanted length is on top of the quotient, divide when it is under it). Two bands. Above, the piece to
 * make, exact at 2,2 px a cm: the known side solid with its tag, the wanted one dashed « ? ». Below, the saw bench (a
 * plank on a ruler from 0 to 230 cm, a stop that slides) and the club's phone used as a calculator, set in degrees.
 * He COMPOSES the calculation on the phone (the known length's tag carried onto its screen, × or ÷, then sin, cos or
 * tan), TYPES the length to cut (or slides the stop), « Scier »: the world cuts HIS length and assembles it — the piece
 * closes the triangle at the statement's angle, or makes another angle, or cannot close it (an hypotenuse shorter than a
 * side of the right angle). His pieces stay on the bench.
 * VIVRE (the stock's board on the hurdle — multiply; the left ramp — divide, the rounding beat; the right ramp; the
 * passerelle whole: Zéro RUNS it, Biscotte behind, two low hurdles jumped; the table's ramp), DIRE, PRÉVOIR (the left
 * ramp lowered to 16°, then three cases), VARIER (the reverse: the trestles' legs; the trap: Noé's sine rounded too
 * early; Noé's multiplication), ÉCRIRE.
 */
import {
  PASS,
  PHONE,
  PHONE_SCREEN,
  SAWBENCH,
  arcSvg,
  dogSvg,
  hurdleSvg,
  label,
  lenTagSvg,
  longValue,
  passDecor,
  passerelleGeo,
  phoneSvg,
  phoneValue,
  sawBenchSvg,
  sidesOf,
  solveLength,
  stopAt,
  tenth,
  trestleSvg,
  txt,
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
  dockButton,
  scene,
  showGesture,
  slide,
  tap,
} from './common';

const f1 = (x) => Math.round(x * 10) / 10;
const same = (a, b) => Math.abs(a - b) < 1e-9;
const FNS = ['sin', 'cos', 'tan'];
const OPS = ['×', '÷'];

/**
 * His triangle when the wanted side measures L (cm), the known side fixed: { adj, opp } in cm, or null when the piece
 * cannot close it (an hypotenuse not longer than a side of the right angle). PURE.
 */
export function hisTriangle(task, L) {
  const [known, len] = task.known;
  const w = task.wanted;
  const leg = (h, a) => (h > a ? Math.sqrt(h * h - a * a) : null);
  if (known === 'opp' && w === 'hyp') return leg(L, len) === null ? null : { adj: leg(L, len), opp: len };
  if (known === 'opp' && w === 'adj') return { adj: L, opp: len };
  if (known === 'hyp' && w === 'opp') return leg(len, L) === null ? null : { adj: leg(len, L), opp: L };
  if (known === 'hyp' && w === 'adj') return leg(len, L) === null ? null : { adj: L, opp: leg(len, L) };
  if (known === 'adj' && w === 'hyp') return leg(L, len) === null ? null : { adj: len, opp: leg(L, len) };
  return { adj: len, opp: L };
}
/** The right length of a task, to the tenth. PURE. */
export const rightOf = (task) => tenth(solveLength(task.angle, task.known[0], task.known[1], task.wanted).value);

export default {
  enter(ctx) {
    const T = ctx.story.talk.passerelle;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: passDecor() });
    const { sh } = sc;
    const mod = this;
    const st = {
      task: null,
      his: null, // the length of HIS piece laid on the figure
      world: null, // the world's own piece (a prediction run)
      noeLen: null, // Noé's piece
      left: null, // the passerelle's left ramp done: its angle
      right: false,
      phone: { len: null, op: null, fn: null },
      phoneLive: false,
      tagLive: false,
      stop: null,
      stopLive: false,
      cut: null,
      kept: [],
      loupe: false,
      view: 'work', // 'work' | 'run'
      run: null,
      people: ['Mme Roche'],
      formula: '',
      onPhone: null,
      field: null,
    };
    sh.view.agState = () => ({
      view: st.view,
      task: st.task?.id ?? null,
      his: st.his,
      world: st.world,
      phone: { ...st.phone },
      phoneLive: st.phoneLive,
      tagLive: st.tagLive,
      stop: st.stop,
      kept: [...st.kept],
      left: st.left,
      right: st.right,
      run: st.run && { x: Math.round(st.run.x), done: st.run.done, stopped: st.run.stopped, passed: st.run.passed },
    });

    // ── the figure of the top band ──
    const K = PASS.k;
    const GROUND = PASS.ground;
    /** The corners of a right triangle: R the right angle on the ground, the angle's foot F on the side `dir`. */
    const tri = (R, dir, adj, opp) => ({ F: [R[0] + dir * adj * K, R[1]], R, T: [R[0], R[1] - opp * K] });
    const anchorOf = (task) => {
      if (task.scene === 'left') return { R: [passerelleGeo(task.angle, 23).P1[0], GROUND], dir: -1 };
      if (task.scene === 'right') return { R: [passerelleGeo(st.left ?? 19, task.angle).P2[0], GROUND], dir: 1 };
      const p = sidesOf(task.angle, task.known[0], task.known[1]);
      return { R: [480 + (p.adj * K) / 2, GROUND], dir: -1 };
    };
    const sideOf = (t, role) => (role === 'adj' ? [t.F, t.R] : role === 'opp' ? [t.R, t.T] : [t.F, t.T]);
    const line = (P, Q, cls) =>
      `<line class="${cls}" x1="${f1(P[0])}" y1="${f1(P[1])}" x2="${f1(Q[0])}" y2="${f1(Q[1])}"/>`;
    const tagPos = (task) => {
      const { R, dir } = anchorOf(task);
      const p = sidesOf(task.angle, task.known[0], task.known[1]);
      const t = tri(R, dir, p.adj, p.opp);
      const [P, Q] = sideOf(t, task.known[0]);
      const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
      if (task.known[0] === 'adj') return [m[0], m[1] + 26];
      if (task.known[0] === 'opp') return [m[0] - dir * 56, m[1]];
      return [m[0] + dir * 30, m[1] - 34];
    };
    const passerelleSvg = () => {
      const g = passerelleGeo(st.task?.scene === 'left' ? st.task.angle : (st.left ?? 19), 23);
      let out = `<g data-ag-passerelle><rect class="ag-plankbody" x="${f1(g.P1[0])}" y="${f1(g.P1[1] - 10)}" width="${f1(g.P2[0] - g.P1[0])}" height="12" rx="3"/>${trestleSvg(g.P1, g.P2, GROUND)}`;
      if (st.left) out += line(g.L, g.P1, 'ag-ramp');
      if (st.right) out += line(g.P2, g.R, 'ag-ramp');
      return `${out}</g>`;
    };
    const figureSvg = () => {
      const task = st.task;
      if (!task) return '';
      const { R, dir } = anchorOf(task);
      const p = sidesOf(task.angle, task.known[0], task.known[1]);
      const plan = tri(R, dir, p.adj, p.opp);
      let out = '<g data-ag-figure clip-path="url(#ag-band)">';
      for (const role of ['adj', 'opp', 'hyp']) {
        const [P, Q] = sideOf(plan, role);
        if (role === task.known[0]) out += line(P, Q, 'ag-known');
        else if (role === task.wanted) out += line(P, Q, st.his === null ? 'ag-wanted' : 'ag-planned');
        else out += line(P, Q, 'ag-planned');
      }
      out += arcSvg(plan.F, plan.R, plan.T, 40, 'ag-arc ag-arc--plan');
      out += label(
        plan.F[0] - dir * 6 + (dir < 0 ? 46 : -46),
        plan.F[1] - 10,
        `${txt(task.angle)}°`,
        'ag-label--angle',
        dir < 0 ? 'start' : 'end',
      );
      if (st.his === null) {
        const [P, Q] = sideOf(plan, task.wanted);
        out += label(
          (P[0] + Q[0]) / 2 + (task.wanted === 'opp' ? -dir * 24 : 0),
          (P[1] + Q[1]) / 2 + (task.wanted === 'adj' ? 30 : -12),
          '?',
          'ag-label--q',
        );
      }
      const piece = (L, cls) => {
        const h = hisTriangle(task, L);
        if (!h) {
          // the piece cannot close the triangle: it lies on the ground, by the right angle
          return `<g class="${cls} is-flat">${line(R, [R[0] + dir * L * K, R[1] - 6], 'ag-piece')}${label(R[0] + (dir * (L * K)) / 2, R[1] - 18, `${txt(L, 1)} cm`, 'ag-label--small')}</g>`;
        }
        const t = tri(R, dir, h.adj, h.opp);
        const ang = (Math.atan(h.opp / h.adj) * 180) / Math.PI;
        const [P, Q] = sideOf(t, task.wanted);
        const third = ['adj', 'opp', 'hyp'].find((r) => r !== task.wanted && r !== task.known[0]);
        const [P3, Q3] = sideOf(t, third);
        return `<g class="${cls}">${line(P3, Q3, 'ag-third')}${line(P, Q, 'ag-piece')}${arcSvg(t.F, t.R, t.T, 56, 'ag-arc ag-arc--his')}${label(t.F[0] + (dir < 0 ? 62 : -62), t.F[1] - 60, `${Math.round(ang)}°`, 'ag-label--his', dir < 0 ? 'start' : 'end')}</g>`;
      };
      if (st.noeLen !== null) out += piece(st.noeLen, 'ag-noe');
      if (st.his !== null) out += piece(st.his, 'ag-his');
      if (st.world !== null) out += piece(st.world, 'ag-world');
      out += '</g>';
      if (st.loupe) {
        const [, Q] = sideOf(plan, task.wanted);
        out += `<g class="ag-loupe" transform="translate(${f1(Q[0])} ${f1(Q[1])})"><circle r="42"/><path d="M-30 6 H-4 M4 6 H30" class="ag-loupe__gap"/>${label(0, -52, 'un jour', 'ag-label--small')}</g>`;
      }
      return out;
    };

    const runSvg = () => {
      const r = st.run;
      const g = passerelleGeo(19, 23, { ...PASS, k: 1.6, ground: 560 });
      let out = `<rect x="0" y="560" width="960" height="152" fill="#e6f1dd"/><g data-ag-run>`;
      out += `<polygon class="ag-wood" points="${g.L.join(',')} ${g.P1.join(',')} ${g.P2.join(',')} ${g.R.join(',')}"/>`;
      out += line(g.L, g.P1, 'ag-ramp') + line(g.P1, g.P2, 'ag-ramp') + line(g.P2, g.R, 'ag-ramp');
      for (const h of r.hurdles) out += hurdleSvg(h, 560);
      out += label(480, 640, T.runSignField, 'ag-label--run');
      const y = r.path(r.x) - r.h;
      const yd = r.path(Math.max(20, r.x - 70));
      out += dogSvg(Math.max(20, r.x - 70), yd, 0.8) + zeroSvg(r.x, y, 0.62);
      return `${out}</g>`;
    };

    const paint = () => {
      let things = '<defs><clipPath id="ag-band"><rect x="0" y="60" width="960" height="300"/></clipPath></defs>';
      if (st.view === 'run') {
        things += runSvg();
        sc.set('things', things);
        sc.set('pieces', '');
        sc.plate('formula', '', 480, 34, 'ag-formula');
        return;
      }
      things += passerelleSvg() + figureSvg();
      things += sawBenchSvg({ stop: st.stop, live: st.stopLive, cut: st.cut, kept: st.kept });
      const { len, op, fn } = st.phone;
      const shown = [len === null ? '' : txt(len), op ?? '', fn ? `${fn} ${txt(st.task?.angle ?? 0)}°` : '']
        .join(' ')
        .trim();
      const result =
        len !== null && op && fn && st.task ? `= ${longValue(phoneValue(len, op, fn, st.task.angle))}` : '';
      things += phoneSvg({ shown, result, live: st.phoneLive });
      things += who('Mme Roche', 640, 706, 0.48) + zeroSvg(700, 706, 0.64);
      if (st.people.includes('Noé')) things += who('Noé', 580, 706, 0.48);
      if (st.people.includes('Lina')) things += who('Lina', 580, 706, 0.48);
      if (st.people.includes('Rayan')) things += who('Rayan', 580, 706, 0.48);
      sc.set('things', things);
      sc.set('pieces', st.tagLive && st.task ? lenTagSvg(tagPos(st.task), `${txt(st.task.known[1])} cm`, true) : '');
      sc.plate('formula', st.formula, 480, 34, 'ag-formula');
      if (st.task && !st.tagLive && st.task.known)
        sc.plate('known', `$${txt(st.task.known[1])}\\text{ cm}$`, ...tagPos(st.task), 'ag-knownplate');
      else sc.plate('known', '', 0, 0);
    };

    // ── the phone: the tag carried onto its screen, then its keys ──
    carry(ctx, sc, {
      radius: 90,
      piece: (id) =>
        id === 'len' && st.tagLive
          ? { at: tagPos(st.task), svg: (x, y) => lenTagSvg([x, y], `${txt(st.task.known[1])} cm`, false) }
          : null,
      targets: () => [{ c: PHONE_SCREEN }, { c: [PHONE.x + PHONE.w / 2, PHONE.y + 40] }],
      drop: (id) => {
        if (id !== 'len') return false;
        ctx.touch?.();
        clearVerdict(ctx);
        st.phone = { len: st.task.known[1], op: null, fn: null };
        st.tagLive = false;
        ctx.sfx.tap?.();
        paint();
        st.onPhone?.();
        return true;
      },
    });
    tap(ctx, sc, 'key', (key) => {
      if (!st.phoneLive) return;
      ctx.touch?.();
      clearVerdict(ctx);
      ctx.sfx.tap?.();
      const p = st.phone;
      if (key === 'C') {
        st.phone = { len: null, op: null, fn: null };
        st.tagLive = true;
      } else if (p.len === null) {
        ctx.say(T.phoneFirst, 'bad');
        return;
      } else if (OPS.includes(key)) st.phone = { ...p, op: key, fn: null };
      else if (FNS.includes(key)) {
        if (!p.op) {
          ctx.say(T.phoneOp, 'bad');
          return;
        }
        st.phone = { ...p, fn: key };
      }
      paint();
      st.onPhone?.();
    });
    // ── the saw's stop, slid along the ruler ──
    slide(ctx, sc, {
      live: (id) => id === 'stop' && st.stopLive,
      move: (id, at) => {
        st.stop = stopAt(at[0]);
        if (st.field) st.field.input.value = txt(st.stop, 1);
        paint();
      },
    });

    /** The world's verdict on HIS length L for a task (never the right length). */
    const verdictOf = (task, L) => {
      const right = rightOf(task);
      const exact = solveLength(task.angle, task.known[0], task.known[1], task.wanted).value;
      for (const op of OPS)
        for (const fn of FNS) {
          const v = tenth(phoneValue(task.known[1], op, fn, task.angle));
          if (same(v, L) && task.miss?.[`${op}${fn}`]) return { say: T[task.miss[`${op}${fn}`]], family: 'operation' };
        }
      if (same(L, Math.floor(exact * 10 + 1e-9) / 10) && !same(L, right) && Math.abs(L - exact) < 0.1)
        return { say: T.roundDown(L, longValue(exact)), family: 'arrondi', loupe: true };
      const h = hisTriangle(task, L);
      if (!h)
        return task.wanted === 'hyp'
          ? { say: T.hypShort(L, task.known[1]), family: 'operation' }
          : { say: T.legLong(L, task.known[1]), family: 'operation' };
      const ang = (Math.atan(h.opp / h.adj) * 180) / Math.PI;
      return { say: T.angleOff(L, Math.round(ang), task.angle), family: 'operation' };
    };

    /**
     * A piece to make: the phone composed, the length typed (or the stop slid), « Scier ». `o.predict`: a miss is run and
     * a new case is dealt (`then(false)`); otherwise he tries again. → then(right, first).
     */
    const cutTask = (task, then, { predict = false, id = task.id } = {}) => {
      st.task = task;
      st.his = null;
      st.world = null;
      st.loupe = false;
      st.cut = null;
      st.stop = null;
      st.phone = { len: null, op: null, fn: null };
      st.tagLive = true;
      st.phoneLive = true;
      paint();
      showGesture(ctx, sh, T.phoneQ, T.phoneHow);
      let asked = false;
      st.onPhone = () => {
        const { len, op, fn } = st.phone;
        if (len === null || !op || !fn || asked) return;
        asked = true;
        const right = rightOf(task);
        st.stopLive = true;
        st.stop = 100;
        paint();
        const q = askNumber(
          ctx,
          sh,
          {
            q: T[`${task.id}Q`] ?? T.cutQ,
            small: T.cutSmall,
            id: `ps-${id}`,
            label: T.cutField,
            unit: 'cm',
            go: T.sawBtn,
            key: KEY,
            form: predict ? 'predict' : 'apply',
            judge: (v) => {
              if (Math.round(v * 10) !== v * 10 && Math.abs(Math.round(v * 10) - v * 10) > 1e-6)
                return { say: T.tenthOnly };
              if (v > SAWBENCH.max) return { say: T.stockMax };
              if (v <= 0) return { say: T.tenthOnly };
              // the saw cuts HIS length; the piece is laid on the figure
              st.stop = v;
              st.cut = v;
              st.loupe = false;
              ctx.sfx.whoosh?.();
              paint();
              ctx.later(() => {
                st.his = v;
                st.cut = null;
                ctx.sfx.bump?.();
                if (!same(v, right)) st.kept = [...st.kept.slice(-3), v];
                paint();
              }, 500);
              if (same(v, right)) return true;
              const w = verdictOf(task, v);
              if (w.loupe)
                ctx.later(() => {
                  st.loupe = true;
                  paint();
                }, 600);
              if (predict) {
                ctx.later(() => {
                  // the world cuts its own piece beside his, then a new case is dealt
                  st.world = right;
                  st.stopLive = false;
                  paint();
                  ctx.afterVoice(() => then(false), 1600);
                }, 1200);
                return { say: w.say, family: w.family, next: true };
              }
              // his piece stays on the bench; the phone is his again
              st.tagLive = false;
              return { say: w.say, family: w.family };
            },
          },
          (v, first) => {
            st.stopLive = false;
            st.phoneLive = false;
            st.field = null;
            ctx.later(() => {
              paint();
              then(true, first);
            }, 700);
          },
        );
        st.field = q.field;
        q.field.input.value = '';
      };
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalHurdle, done: k > 0 },
          { text: T.goalLeft, done: k > 1 },
          { text: T.goalRight, done: k > 2 },
          { text: T.goalRun, done: k > 3 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the stock's board on the hurdle — multiply ──
    const live1 = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.hurdle);
        ctx.afterVoice(
          () =>
            cutTask(S.tasks.hurdle, () => {
              st.formula = '$h = 160 \\times \\sin 20^\\circ \\approx 54{,}7$';
              paint();
              ctx.say(T.hurdleOk, 'good');
              goals(1);
              ctx.afterVoice(next, 1000);
            }),
          300,
        );
      }, 300);
    };

    // ── VIVRE 2: the left ramp (divide; the rounding beat), the right ramp, the run, the table ──
    const live2 = (next) => {
      st.formula = '';
      st.kept = [];
      ctx.say(T.left);
      ctx.afterVoice(
        () =>
          cutTask(S.tasks.left, () => {
            st.left = 19;
            st.formula = '$AC = 60 \\div \\sin 19^\\circ \\approx 184{,}3$';
            paint();
            ctx.say(T.leftOk, 'good');
            goals(2);
            ctx.afterVoice(() => {
              st.formula = '';
              st.kept = [];
              ctx.say(T.right);
              ctx.afterVoice(
                () =>
                  cutTask(S.tasks.right, () => {
                    st.right = true;
                    st.task = null;
                    st.phone = { len: null, op: null, fn: null };
                    st.his = null;
                    st.formula = '$d = 60 \\div \\tan 23^\\circ \\approx 141{,}4$';
                    paint();
                    ctx.say(T.rightOk, 'good');
                    goals(3);
                    ctx.afterVoice(() => run(next), 900);
                  }),
                300,
              );
            }, 900);
          }),
        300,
      );
    };

    // ── the run: Zéro on the new passerelle, Biscotte behind (→ to run, Space to jump the two hurdles) ──
    const run = (next) => {
      const g = passerelleGeo(19, 23, { ...PASS, k: 1.6, ground: 560 });
      const path = (x) => {
        if (x <= g.L[0] || x >= g.R[0]) return 560;
        if (x < g.P1[0]) return 560 - ((x - g.L[0]) / (g.P1[0] - g.L[0])) * (560 - g.P1[1]);
        if (x <= g.P2[0]) return g.P1[1];
        return g.P2[1] + ((x - g.P2[0]) / (g.R[0] - g.P2[0])) * (560 - g.P2[1]);
      };
      st.view = 'run';
      st.formula = '';
      st.run = { x: 30, h: 0, t: null, go: false, path, hurdles: [100, 900], passed: 0, stopped: false, done: false };
      paint();
      ctx.say(T.run);
      const hold = (b, on) => {
        ctx.on(b, 'pointerdown', () => {
          ctx.touch?.();
          st.run.go = on;
        });
        ctx.on(b, 'pointerup', () => {
          st.run.go = false;
        });
        ctx.on(b, 'pointerleave', () => {
          st.run.go = false;
        });
      };
      const jump = () => {
        if (st.run.t === null && !st.run.done) {
          st.run.t = 0;
          ctx.sfx.jump?.();
        }
      };
      const [goB] = dockButton(ctx, sh, T.runQ, T.runHow, [
        [T.runBtn, 'ps-run', () => {}],
        [T.jumpBtn, 'ps-jump', jump],
      ]);
      hold(goB, true);
      mod.key = (e) => {
        if (!st.run || st.run.done) return;
        if (e.key === 'ArrowRight') st.run.go = true;
        if (e.key === ' ' || e.key === 'ArrowUp') {
          e.preventDefault?.();
          jump();
        }
      };
      mod.keyUp = (e) => {
        if (st.run && e.key === 'ArrowRight') st.run.go = false;
      };
      mod.update = (dt) => {
        const r = st.run;
        if (!r || r.done) return;
        const d = Math.min(dt, 0.05);
        if (r.t !== null) {
          r.t += d;
          r.h = Math.max(0, 4 * 70 * (r.t / 0.7) * (1 - r.t / 0.7));
          if (r.t >= 0.7) {
            r.t = null;
            r.h = 0;
          }
        }
        if (r.go) {
          let x = r.x + 190 * d;
          const hx = r.hurdles[r.passed];
          if (hx !== undefined && x > hx - 34 && r.x <= hx + 20 && r.h < 34) {
            x = Math.min(x, hx - 34);
            if (!r.stopped) ctx.sfx.bump?.();
            r.stopped = true;
          } else r.stopped = false;
          if (hx !== undefined && x > hx + 30) r.passed += 1;
          r.x = x;
        }
        paint();
        if (r.x >= 930) {
          r.done = true;
          r.go = false;
          mod.update = null;
          ctx.sfx.great?.();
          ctx.say(T.runOk, 'good');
          goals(4);
          ctx.afterVoice(() => {
            st.view = 'work';
            st.run = null;
            table(next);
          }, 900);
        }
      };
    };
    const table = (next) => {
      st.people = ['Mme Roche', 'Lina'];
      st.kept = [];
      ctx.say(T.table);
      ctx.afterVoice(
        () =>
          cutTask(S.tasks.table, () => {
            st.formula = '$d = 200 \\times \\cos 17^\\circ \\approx 191{,}3$';
            paint();
            ctx.say(T.tableOk, 'good');
            ctx.afterVoice(next, 1000);
          }),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.task = null;
      st.his = null;
      st.formula = '';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ps-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ps-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: the left ramp lowered to 16°, by eye first; then three cases ──
    const predict = (next) => {
      let k = 0;
      st.people = ['Mme Roche', 'Rayan'];
      const deal = () => {
        st.kept = [];
        st.formula = '';
        const task = S.predict[k];
        const go = () =>
          cutTask(
            task,
            (ok) => {
              if (ok) {
                ctx.say(T.predOk, 'good');
                ctx.afterVoice(next, 900);
                return;
              }
              k += 1;
              if (k < S.predict.length) deal();
              else next();
            },
            { predict: true, id: `pred-${k}` },
          );
        if (k === 0) {
          st.task = task;
          st.his = null;
          st.world = null;
          paint();
          askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: 'ps-est' }, go);
        } else go();
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the trestles' legs for a board of 2 m at 20° ──
    const reverse = (next) => {
      st.people = ['Mme Roche', 'Lina'];
      st.kept = [];
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          cutTask(S.tasks.reverse, (ok, first) => {
            if (first) ctx.learn.ok(KEY, 'reverse');
            ctx.say(T.reverseOk, 'good');
            ctx.afterVoice(next, 900);
          }),
        300,
      );
    };

    // ── VARIER: the trap — Noé's sine rounded too early ──
    const trap = (next) => {
      st.people = ['Mme Roche', 'Noé'];
      st.task = S.tasks.left;
      st.his = null;
      st.world = null;
      st.kept = [];
      st.tagLive = false;
      st.phoneLive = false;
      st.phone = { len: null, op: null, fn: null };
      st.stop = null;
      st.formula = '$\\sin 19^\\circ \\approx 0{,}3 \\qquad 60 \\div 0{,}3 = 200$';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        st.noeLen = S.noe.rounded;
        ctx.sfx.bump?.();
        paint();
        ctx.say(T.trapLaid);
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.trapQ, id: 'ps-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
              ctx.say(T.trapOk, 'good');
              ctx.afterVoice(() => {
                st.noeLen = null;
                next();
              }, 900);
            }),
          300,
        );
      }, 300);
    };

    // ── VARIER: Noé's multiplication — then he cuts the right one ──
    const noe = (next) => {
      st.task = S.tasks.noe;
      st.his = null;
      st.formula = '$AC = 120 \\times \\cos 22^\\circ \\approx 111{,}3$';
      st.noeLen = S.noe.wrong;
      paint();
      ctx.say(T.noe);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.noeQ, id: 'ps-noe', list: S.noeList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.noeOk, 'good');
            ctx.afterVoice(() => {
              st.noeLen = null;
              st.formula = '';
              st.kept = [];
              cutTask(S.tasks.noe, () => {
                st.formula = '$AC = 120 \\div \\cos 22^\\circ \\approx 129{,}4$';
                paint();
                ctx.say(T.noeFixed, 'good');
                ctx.afterVoice(next, 900);
              });
            }, 300);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.onPhone = null;
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    mod.update = null;
    mod.key = null;
    mod.keyUp = null;
    paint();
    beats([live1, live2, dire, predict, reverse, trap, noe, ecrire]).start();
  },
  leave() {
    this.update = null;
    this.key = null;
    this.keyUp = null;
  },
};
