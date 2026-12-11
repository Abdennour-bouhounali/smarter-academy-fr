/**
 * « L’atelier des nichoirs » — place 4, « Le panneau » (P3: Euclid's algorithm, the last remainder that is not 0). The
 * panel saw seen from above: a plywood PANEL to scale (its two sides share one unit), a square TEMPLATE as wide as the
 * strip's small side, and on the right the SHEET where each line of cuts writes its division.
 * VIVRE 1: 40 by 24 — the template carried onto the lit strip (a click does the same) cuts the biggest square; once it
 * no longer fits it is refused (« Il ne reste que 16 cm… »), the line is written and the template shrinks; then the big
 * squares are tapped and break into squares of 8 — the proof. VIVRE 2: 72 by 42 — each line typed (the number of
 * squares, the remainder) before the saw runs HIS line — it stays cut on the panel until he changes it (founder,
 * 2026-12-11: no timer clears what he did). DIRE (when it stops; which number is the PGCD), PRÉVOIR (the
 * last square's side, typed, then the saw runs every cut; a new panel after a miss), VARIER (1 078 and 322 with the
 * numbers alone — the name « algorithme d’Euclide »; 49 by 20; Maël's first remainder), ÉCRIRE, the window.
 */
import {
  PANEL,
  TEMPLATE,
  cutsOf,
  euclid,
  gcd,
  lineTex,
  panelScale,
  panelSvg,
  stripAfter,
  templateSvg,
  texN,
  who,
  whole,
  workshopSvg,
  zeroSvg,
} from '../field';
import { KIT_SAY } from '../../kit2d/feedback';
import { ask, askChoice, askWhole, beats, carry, clearVerdict, nextCase, refuse, scene, tap } from './common';

/** How long one square of an autoplayed saw takes. */
const STEP = 260;
/** How long an unvoiced sentence stays before the next one takes its place. */
const READ = 3200;
/** The sheet of cuts beside the panel, or alone in the middle (the numbers alone). */
const SHEET = {
  side: { x: 664, y: 104, w: 260, h: 330, cx: 794, y0: 166, dy: 46 },
  alone: { x: 190, y: 110, w: 580, h: 360, cx: 480, y0: 190, dy: 64 },
};

export default {
  enter(ctx) {
    const T = ctx.story.talk.panneau;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: workshopSvg([24, 72, 912, 400]) });
    const { sh } = sc;
    const st = {
      mode: 'panel', // 'panel' | 'numbers' (no drawing: the sheet alone)
      a: S.first[0],
      b: S.first[1],
      done: 0, // the squares cut
      lines: [], // the sheet's divisions, KaTeX
      tpl: null, // the template's side (cm), null: no template
      broken: [], // the squares broken into small ones (the proof)
      small: null,
      live: false,
      busy: false,
      formula: '',
      extra: '',
      onPlace: null,
      onBreak: null,
    };
    // what the walk reads (apps/web/e2e/nest-boxes.mjs)
    sh.view.nxState = () => ({
      mode: st.mode,
      a: st.a,
      b: st.b,
      done: st.done,
      squares: cutsOf(st.a, st.b).length,
      lines: st.lines.length,
      tpl: st.tpl,
      broken: [...st.broken],
      live: st.live,
      busy: st.busy,
    });
    const u = () => panelScale(st.a, st.b);
    const squares = () => cutsOf(st.a, st.b);

    const paint = () => {
      const sheet = st.mode === 'numbers' ? SHEET.alone : SHEET.side;
      let things = `<g class="nx-sheet"><rect x="${sheet.x}" y="${sheet.y}" width="${sheet.w}" height="${sheet.h}" rx="10"/><text class="nx-sheet__title" x="${sheet.x + sheet.w / 2}" y="${sheet.y + 30}" text-anchor="middle">${T.rule}</text></g>`;
      if (st.mode === 'panel')
        things += panelSvg(st.a, st.b, { done: st.done, broken: st.broken, small: st.small, live: st.live && st.tpl });
      things += who('M. Brunet', 610, 700) + zeroSvg(716, 706, 0.82);
      if (st.extra) things += who(st.extra, 840, 700);
      sc.set('things', things);
      sc.set(
        'pieces',
        st.mode === 'panel' && st.tpl
          ? templateSvg(st.tpl, u(), TEMPLATE.x, TEMPLATE.y, { piece: st.live ? 'tpl' : '' })
          : '',
      );
      sc.plate('formula', st.formula, 480, 30, 'nx-formula');
      for (let i = 0; i < 6; i += 1)
        sc.plate(`line-${i}`, st.lines[i] ? `$${st.lines[i]}$` : '', sheet.cx, sheet.y0 + i * sheet.dy, 'nx-line');
    };
    const panel = (a, b, mode = 'panel') => {
      st.mode = mode;
      st.a = a;
      st.b = b;
      st.done = 0;
      st.lines = [];
      st.tpl = null;
      st.broken = [];
      st.small = null;
      st.formula = '';
    };
    /** The line k of the sheet: the division of the panel's cuts. */
    const writeLine = (k) => {
      const row = euclid(st.a, st.b)[k];
      if (row && !st.lines[k]) st.lines[k] = lineTex(row);
    };

    /** The saw runs by itself from the square `done` to the last one → `done()` at the end. */
    const runCuts = (done) => {
      st.busy = true;
      const sq = squares();
      const from = st.done;
      for (let i = from; i < sq.length; i += 1)
        ctx.later(
          () => {
            st.done = i + 1;
            if (sq[i + 1]?.k !== sq[i].k) writeLine(sq[i].k);
            ctx.sfx.tap?.();
            paint();
          },
          (i - from + 1) * STEP,
        );
      ctx.later(
        () => {
          st.busy = false;
          done?.();
        },
        (sq.length - from + 1) * STEP + 200,
      );
    };

    /** The template laid on the strip (VIVRE 1): the biggest square is cut, or it does not fit any more. */
    const place = () => {
      if (!st.live || st.busy || !st.tpl) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      const sq = squares();
      const next = sq[st.done];
      if (!next) return false;
      if (next.s !== st.tpl) {
        // the strip is narrower than the template: refused, the line is written, the template takes the small side
        const strip = stripAfter(st.a, st.b, st.done);
        const rest = Math.min(strip.w, strip.h);
        ctx.sfx.bad();
        ctx.say(T.noFit(rest, st.tpl), 'bad');
        writeLine(sq[st.done - 1].k);
        st.tpl = next.s;
        paint();
        // that sentence has HIS numbers, so no voice holds it: it stays the time to be read, unless he has cut again
        const was = st.done;
        ctx.later(() => st.live && st.done === was && ctx.say(T.smaller), READ);
        return false;
      }
      st.done += 1;
      ctx.sfx.good();
      ctx.say(T.cut(next.s), 'good');
      if (st.done === sq.length) {
        writeLine(next.k);
        st.tpl = null;
        paint();
        st.onPlace?.();
        return true;
      }
      paint();
      return true;
    };
    carry(ctx, sc, {
      radius: 200,
      piece: (id) => {
        if (id !== 'tpl' || !st.live || st.busy || !st.tpl) return null;
        const side = st.tpl * u();
        return {
          at: [TEMPLATE.x + side / 2, TEMPLATE.y - side / 2],
          svg: (x, y) => templateSvg(st.tpl, u(), x - side / 2, y + side / 2, { cls: 'is-lifted' }),
        };
      },
      targets: () => {
        const s = stripAfter(st.a, st.b, st.done);
        return [{ c: [PANEL.x + (s.x + s.w / 2) * u(), PANEL.y + (s.y + s.h / 2) * u()] }];
      },
      drop: () => place(),
      click: () => place(),
    });
    tap(ctx, sc, 'strip', () => place());
    tap(ctx, sc, 'sq', (v) => {
      if (!st.onBreak) return;
      const i = Number(v);
      const s = squares()[i];
      if (!s || s.s <= st.small || st.broken.includes(i)) return;
      ctx.touch?.();
      st.broken = [...st.broken, i];
      ctx.sfx.tap?.();
      paint();
      st.onBreak();
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalSquare, done: k > 0 },
          { text: T.goalTyped, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: 40 by 24 — the biggest square, again and again; the proof by breaking the big squares ──
    const live1 = (next) => {
      sh.goals(null);
      panel(...S.first);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        st.tpl = squares()[0].s;
        st.live = true;
        st.onPlace = () => {
          st.onPlace = null;
          st.live = false;
          paint();
          ctx.afterVoice(() => {
            ctx.say(T.used, 'good');
            ctx.afterVoice(() => prove(next), 400);
          }, 300);
        };
        paint();
        sh.setDock(ask(ctx, T.placeQ, T.placeHow));
      }, 300);
    };
    const prove = (next) => {
      const g = gcd(st.a, st.b);
      st.small = g;
      const big = squares()
        .map((s, i) => (s.s > g ? i : -1))
        .filter((i) => i >= 0);
      st.onBreak = () => {
        if (!big.every((i) => st.broken.includes(i))) return;
        st.onBreak = null;
        st.formula = `$${st.a} = ${g} \\times ${st.a / g} \\qquad ${st.b} = ${g} \\times ${st.b / g}$`;
        paint();
        sh.setDock();
        goals(1);
        ctx.sfx.good();
        ctx.say(T.proof, 'good');
        ctx.afterVoice(next, 900);
      };
      paint();
      sh.setDock(ask(ctx, T.breakQ, T.breakHow));
    };

    // ── VIVRE 2: 72 by 42 — each line typed before the saw runs it ──
    const typedLines = (next) => {
      panel(...S.typed);
      paint();
      ctx.say(T.typed);
      const rows = euclid(st.a, st.b);
      const lineAt = (k) => {
        if (k >= rows.length) {
          sh.setDock();
          goals(2);
          ctx.say(T.typedOk, 'good');
          ctx.afterVoice(next, 900);
          return;
        }
        const row = rows[k];
        const fq = ctx.field('', `$\\times ${texN(row.b)}$`, `pa-q-${k}`, { before: `$${texN(row.a)} =$` });
        const fr = ctx.field('', '', `pa-r-${k}`, { before: '$+$' });
        const go = ctx.button(T.lineBtn, `pa-line-${k}`, 'k2-btn--go');
        const line = ctx.el('<div class="nx-lineform"></div>');
        line.append(fq.node, fr.node);
        sh.setDock(ask(ctx, T.lineQ(row.b), T.lineHow), line, go);
        fq.focus();
        let tries = 0;
        const start = st.done; // the squares cut before this line
        /** The panel as it was before his try: his squares go when he changes his line, or tries another one. */
        const uncut = () => {
          if (st.done === start || go.disabled) return;
          st.done = start;
          paint();
        };
        const check = () => {
          if (st.busy || go.disabled) return;
          const q = fq.value();
          const r = fr.value();
          fq.node.classList.remove('is-no');
          fr.node.classList.remove('is-no');
          // no try is spent by what is not a whole number: it is told on its own field
          if (q === null) return refuse(ctx, fq, KIT_SAY.typeNumber);
          if (!whole(q, 0)) return refuse(ctx, fq, T.wholeQ);
          if (r === null) return refuse(ctx, fr, KIT_SAY.typeNumber);
          if (!whole(r, 0)) return refuse(ctx, fr, T.whole);
          ctx.touch?.();
          clearVerdict(ctx);
          tries += 1;
          uncut();
          // the line is right only with BOTH numbers: a right remainder beside a wrong quotient is a miss
          if (tries === 1) ctx.evidence(true, KEY, row.r, q === row.q ? r : null);
          const bad = (say, family, node) => {
            fq.node.classList.toggle('is-no', node === fq);
            fr.node.classList.toggle('is-no', node === fr);
            ctx.sfx.bad();
            ctx.say(say, 'bad');
            if (family) ctx.learn.miss(family, {});
          };
          if (q < row.q) {
            // the saw runs HIS line, and it stays: a square of the side still fits in what is left
            st.done = start + q;
            paint();
            bad(T.qLess(row.a - q * row.b, row.b), 'reste-trop-grand', fq);
            return;
          }
          if (q > row.q) return bad(T.qMore(q, row.b, row.a), null, fq);
          if (r !== row.r) return bad(T.rWrong(q, row.b, r, row.a), r >= row.b ? 'reste-trop-grand' : null, fr);
          fq.node.classList.add('is-ok');
          fr.node.classList.add('is-ok');
          fq.lock(true);
          fr.lock(true);
          go.disabled = true;
          ctx.sfx.good();
          if (tries === 1 && k === 0) ctx.learn.ok(KEY, 'apply');
          st.done = start + row.q;
          st.lines[k] = lineTex(row);
          paint();
          ctx.later(() => lineAt(k + 1), 700);
        };
        go.onclick = check;
        for (const f of [fq, fr])
          ctx.on(f.input, 'input', () => {
            f.node.classList.remove('is-no');
            uncut();
          });
        ctx.on(fr.input, 'keydown', (e) => e.key === 'Enter' && check());
        ctx.on(fq.input, 'keydown', (e) => e.key === 'Enter' && fr.input.focus());
      };
      ctx.afterVoice(() => lineAt(0), 300);
    };

    // ── DIRE: when it stops; which number is the PGCD ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'pa-dire1', list: S.stop, key: KEY, form: 'explain' }, () => {
          ctx.say(T.named1, 'good');
          ctx.afterVoice(() => {
            askChoice(ctx, sh, { q: T.dire2Q, id: 'pa-dire2', list: S.which, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            });
          }, 500);
        });
      }, 300);
    };

    // ── PRÉVOIR: the last square's side, typed; the saw runs every cut; a new panel when he asks ──
    const predict = (next) => {
      sh.setDock();
      let k = 0;
      const round = () => {
        const [a, b] = S.predict[k % S.predict.length];
        panel(a, b);
        const right = gcd(a, b);
        const rows = euclid(a, b);
        paint();
        const id = `pa-pred-${k}`;
        const q = askWhole(
          ctx,
          sh,
          {
            q: T.predictQ(a, b),
            small: T.predictSmall,
            whole: T.whole,
            min: 0,
            id,
            unit: 'cm',
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              runCuts(() => {
                if (v === right) ctx.afterVoice(next, 900);
                else
                  nextCase(ctx, q, T.nextBtn, id, () => {
                    k += 1;
                    round();
                  });
              });
              if (v === right) return true;
              if (v === 0) return { say: T.predZero, next: true }; // at the remainder 0 the saw HAS finished
              if (rows.some((row) => row.q === v)) return { say: T.predQuot(v), next: true, family: 'quotient-reste' };
              if (rows.some((row) => row.r === v)) return { say: T.predFirst(v), next: true, family: 'arret-tot' };
              return { say: T.predNot(v), next: true };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(round, 300);
    };

    // ── VARIER: the numbers alone — each remainder typed, then the PGCD; the name of the algorithm ──
    const numbers = (next) => {
      sh.setDock();
      panel(...S.numbers, 'numbers');
      paint();
      ctx.say(T.numbers);
      const rows = euclid(st.a, st.b);
      const rowAt = (k) => {
        if (k >= rows.length) return last();
        const row = rows[k];
        st.lines[k] = `${texN(row.a)} = ${row.q} \\times ${texN(row.b)} + \\square`;
        paint();
        askWhole(
          ctx,
          sh,
          {
            q: T.restQ,
            small: T.restSmall,
            whole: T.whole,
            min: 0,
            id: `pa-num-${k}`,
            before: `$${texN(row.a)} = ${row.q} \\times ${texN(row.b)} +$`,
            key: KEY,
            form: 'apply',
            ev: [KEY, row.r],
            judge: (v) => {
              if (v === row.r) return true;
              if (v >= row.b) return { say: T.restBig(v, row.b), family: 'reste-trop-grand' };
              return { say: T.restNo(row.a, row.q, row.b, v) };
            },
          },
          () => {
            st.lines[k] = lineTex(row);
            paint();
            ctx.later(() => rowAt(k + 1), 500);
          },
        );
      };
      const last = () => {
        const right = gcd(st.a, st.b);
        askWhole(
          ctx,
          sh,
          {
            q: T.lastQ,
            small: T.lastSmall,
            whole: T.whole,
            min: 0,
            id: 'pa-num-last',
            key: KEY,
            form: 'apply',
            ev: [KEY, right],
            judge: (v) => {
              if (v === right) return true;
              if (rows.some((row) => row.q === v)) return { say: T.lastNo(v), family: 'quotient-reste' };
              return { say: T.lastNo(v), family: v === 0 ? 'arret-tot' : undefined };
            },
          },
          () => {
            st.formula = `$\\text{PGCD}(${texN(st.a)} ; ${texN(st.b)}) = ${right}$`;
            paint();
            ctx.say(T.euclide, 'good');
            ctx.afterVoice(next, 900);
          },
        );
      };
      ctx.afterVoice(() => rowAt(0), 300);
    };

    // ── VARIER: the narrow panel, 49 by 20 ──
    const coprime = (next) => {
      sh.setDock();
      panel(...S.coprime);
      const [a, b] = S.coprime;
      const right = gcd(a, b);
      paint();
      ctx.say(T.coprime);
      ctx.afterVoice(() => {
        askWhole(
          ctx,
          sh,
          {
            q: T.sideQ(a, b),
            small: T.sideSmall,
            whole: T.whole,
            min: 0,
            id: 'pa-coprime',
            unit: 'cm',
            key: KEY,
            form: 'apply',
            ev: [KEY, right],
            judge: (v) => (v === right ? true : { say: T.sideNo(v) }),
          },
          () =>
            runCuts(() => {
              st.formula = `$\\text{PGCD}(${a} ; ${b}) = ${right}$`;
              paint();
              ctx.say(T.coprimeOk, 'good');
              ctx.afterVoice(next, 900);
            }),
        );
      }, 300);
    };

    // ── VARIER: Maël stops at the first remainder ──
    const mael = (next) => {
      sh.setDock();
      panel(...S.typed);
      const first = euclid(st.a, st.b)[0];
      st.done = first.q;
      st.lines = [lineTex(first)];
      st.extra = 'Maël';
      st.formula = `$\\text{PGCD}(${st.a} ; ${st.b}) = ${first.r}$ ?`;
      paint();
      ctx.say(T.mael);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.maelQ, id: 'pa-mael', list: S.maelSays, key: KEY, form: 'decide' }, () => {
          st.formula = '';
          paint();
          // said while the saw goes on: no reason of a wrong choice stays beside the right one
          ctx.say(T.maelOk, 'good');
          runCuts(() => {
            ctx.afterVoice(() => {
              st.extra = '';
              paint();
              next();
            }, 800);
          });
        });
      }, 400);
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
    beats([live1, typedLines, dire, predict, numbers, coprime, mael, ecrire]).start();
  },
};
