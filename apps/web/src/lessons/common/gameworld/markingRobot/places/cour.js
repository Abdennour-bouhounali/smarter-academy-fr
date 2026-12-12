/**
 * « Le robot traceur » — place 2, « La cour de l'école » (P2, bloc-personnalise). The courtyard of the École du Parc
 * seen from above (120 px a metre, its slabs of 0,4 m), M. Garnier's chalk marelle; the code area on the right. VIVRE:
 * Romane's script paints ONE case; he carries it under the pink hat « définir »: the block « case » is born, written
 * once; he drops it into the eight holes of the main programme (« aller à » each corner), the robot paints the
 * marelle. Then M. Garnier's target of three squares: « case » only paints 0,6 m — he PULLS the number that must change
 * out of the body onto the hat (90 or 4: the world says what HIS input would change), the block becomes « carré (côté) »
 * and he types the three calls. DIRE (two choices). PRÉVOIR: calls dealt, the line they paint typed BEFORE the robot
 * paints (a miss: new calls). VARIER: the slabs — the side of 2, 4 and 6 slabs typed; Romane's « plot » that leaves
 * the stylo down: « relever le stylo » carried into the definition (into the main programme: one call only repaired).
 * L'ERREUR: Victor's input on the angle. ÉCRIRE: two squares and a move, as on the brevet.
 */
import {
  CIBLE,
  COUR,
  COUR_START,
  DEF_CARRE,
  DEF_CASE,
  DEF_PLOT,
  DEF_PLOT_FIXED,
  DEF_VICTOR,
  MARELLE,
  PLOTS,
  PREDICT2,
  SLAB,
  SLABS,
  UP,
  VICTOR_CALL,
  blockSvg,
  carres,
  caseBody,
  courSvg,
  hatSvg,
  marelle,
  paintSvg,
  robotSvg,
  runOf,
  scriptSvg,
  text,
  who,
  zeroSvg,
} from '../field';
import { slotsOf } from '../../kit2d/gestures/code/blocks';
import { fr } from '../../kit2d/num';
import { askChoice, askNumber, beats, carry, clearVerdict, play, scene, showGesture } from './common';

const KEY = 'bloc-personnalise';
const PLANE = { k: COUR.k, x: COUR.x, y: COUR.y };
const CODE_X = 470;
/** The main programme of the marelle: one row a case, « aller à » then a hole (or the call). */
const ROW = (i) => [CODE_X, 168 + i * 50];
const HOLE_X = CODE_X + 262;
/** The main programme's top when the definition above it is shown whole. */
const CALLS_LOW = 452;
const near = (a, b) => Math.abs(a - b) < 1e-9;

export default {
  enter(ctx) {
    const T = ctx.story.talk.cour;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: courSvg() });
    const { sh } = sc;
    const st = {
      run: null,
      robot: { ...COUR_START },
      phase: 'romane',
      romane: true, // Romane's loose script on screen
      hat: null, // { name, params, body?, live }
      holes: null, // [bool] the marelle's calls placed
      calls: null, // a script of calls shown (carré …)
      pull: false,
      selected: null,
      plotFix: null, // 'def' | 'main' | null
      people: ['M. Garnier'],
      formula: '',
    };
    sh.view.rbState = () => ({
      phase: st.phase,
      hat: st.hat ? { name: st.hat.name, params: [...st.hat.params] } : null,
      holes: st.holes ? st.holes.filter(Boolean).length : null,
      painted: st.run ? Math.round(st.run.segs.reduce((s, g) => s + g.len, 0) * 1000) / 1000 : 0,
    });

    const romaneAt = [CODE_X, 150];
    const hatAt = [CODE_X, 480];
    const paletteAt = [760, 600];
    const paint = () => {
      let things = '';
      let pieces = '';
      if (st.run) things += paintSvg(PLANE, st.run);
      if (st.robot) things += robotSvg(PLANE, st.robot, 1.1);
      things += `<rect x="410" y="60" width="535" height="${st.phase === 'romane' ? 600 : 560}" rx="14" class="rb-code"/>`;
      if (st.phase === 'romane' && st.hat?.name) {
        // defined: the script now lives under its hat, at the top of the code area
        things += hatSvg(st.hat.name, [], CODE_X, 80, { w: 300 });
        things += scriptSvg(caseBody(), CODE_X, 142).svg;
      } else if (st.phase === 'romane') {
        things += text(CODE_X, 132, 'Le script de Romane', 'rb-caption rb-caption--small', 'start');
        const scr = scriptSvg(caseBody(), romaneAt[0], romaneAt[1]).svg;
        if (st.romane) pieces += `<g data-rb-piece="stack">${scr}</g>`;
        things += hatSvg('', [], hatAt[0], hatAt[1], { live: true });
      }
      if (st.hat && st.phase !== 'romane') {
        if (st.hat.body) {
          things += hatSvg(st.hat.name, st.hat.params, CODE_X, 80, { w: 300, live: st.pull });
          const laid = scriptSvg(st.hat.body, CODE_X, 142);
          things += laid.svg;
          if (st.pull)
            for (const s of slotsOf(laid.laid)) {
              if (typeof s.value !== 'number') continue;
              const [x, y] = s.centre;
              pieces += `<g data-rb-piece="num-${s.value}" class="rb-numchip"><circle cx="${x}" cy="${y}" r="24" class="rb-hit"/><rect x="${x - 20}" y="${y - 13}" width="40" height="26" rx="13"/>${text(x, y + 6, fr(s.value), 'rb-chiptxt')}</g>`;
            }
        } else
          things += `<g class="rb-hatcard">${hatSvg(st.hat.name, st.hat.params, CODE_X, 72, { w: 300 })}${text(CODE_X + 316, 112, 'défini une fois', 'rb-caption rb-caption--small', 'start')}</g>`;
      }
      if (st.holes) {
        things += text(CODE_X, 158, 'Programme principal', 'rb-caption rb-caption--small', 'start');
        MARELLE.forEach(([x, y], i) => {
          const [bx, by] = ROW(i);
          things += blockSvg({ op: 'goto', args: [x, y] }, bx, by, { font: 14, w: 250 }).svg;
          things += st.holes[i]
            ? blockSvg({ op: 'call', name: 'case', args: [] }, HOLE_X, by, { font: 14, w: 120 }).svg
            : `<g data-rb-hole="${i}" class="rb-hole"><rect x="${HOLE_X}" y="${by + 4}" width="120" height="36" rx="8"/>${text(HOLE_X + 60, by + 28, '…', 'rb-caption')}</g>`;
        });
        if (st.holes.some((h) => !h))
          pieces += `<g data-rb-piece="case" class="rb-palette${st.selected === 'case' ? ' is-sel' : ''}">${blockSvg({ op: 'call', name: 'case', args: [] }, paletteAt[0], paletteAt[1], { font: 14, w: 110 }).svg}</g>`;
      }
      if (st.calls) {
        // under a definition shown whole, the main programme goes below it
        const callsY = st.hat?.body ? CALLS_LOW : 192;
        things += text(CODE_X, callsY - 12, 'Programme principal', 'rb-caption rb-caption--small', 'start');
        const laid = scriptSvg(st.calls, CODE_X, callsY, { font: 15 });
        things += laid.svg;
        if (st.plotFix === 'main') things += blockSvg(UP, CODE_X, callsY + 44, { font: 14, w: 200 }).svg;
      }
      if (st.phase === 'plot' && !st.plotFix)
        pieces += `<g data-rb-piece="up" class="rb-palette${st.selected === 'up' ? ' is-sel' : ''}">${blockSvg(UP, 740, 470, { font: 14, w: 180 }).svg}</g>`;
      things += zeroSvg(345, 700, 0.62);
      st.people.forEach((p, i) => {
        things += who(p, 255 - i * 90, 700, 0.55);
      });
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 240, 30, 'rb-formula');
    };

    const run = (list, defs, done) => {
      const full = runOf(list, COUR_START, defs);
      play(
        ctx,
        full,
        (part) => {
          st.run = part;
          if (part.at) st.robot = { ...part.at };
          paint();
        },
        () => {
          st.run = full;
          st.robot = { ...full.end };
          paint();
          done?.(full);
        },
        60,
      );
    };
    const questionCard = (q, small = '') =>
      ctx.el(`<div class="rb-q k2-q"><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`);
    const goButton = (label, id, q, fn) => {
      const b = ctx.button(label, id, 'k2-btn--go');
      sh.setDock(questionCard(q), b);
      b.onclick = () => {
        b.disabled = true;
        sh.setDock();
        fn();
      };
    };

    // ONE carry for the place: what it moves depends on the beat
    let mode = null;
    carry(ctx, sc, {
      radius: 120,
      piece: (id) => mode?.piece(id) ?? null,
      targets: (id) => mode?.targets(id) ?? [],
      drop: (id, slot) => mode?.drop(id, slot) ?? false,
      click: (id) => mode?.click?.(id),
    });
    ctx.on(sh.svg, 'click', (e) => {
      const g = e.target.closest?.('[data-rb-hole]');
      if (g) mode?.hole?.(Number(g.dataset.rbHole));
    });
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalDefine, done: k > 0 },
          { text: T.goalInput, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE: Romane's case, defined once, called eight times ──
    const live1 = (next) => {
      st.run = null;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.garnier);
        ctx.afterVoice(() => {
          ctx.say(T.romane);
          st.people = ['M. Garnier', 'Romane'];
          paint();
          ctx.afterVoice(
            () =>
              goButton(T.romaneBtn, 'co-one', T.romane, () =>
                run([{ op: 'goto', args: MARELLE[0] }, ...caseBody()], {}, () => {
                  ctx.say(T.copies);
                  ctx.afterVoice(define, 300);
                }),
              ),
            200,
          );
        }, 300);
      }, 300);
      const define = () => {
        goals(0);
        showGesture(ctx, sh, T.defineQ, T.defineHow);
        const done = () => {
          st.romane = false;
          st.hat = { name: 'case', params: [], live: false };
          st.selected = null;
          mode = null;
          ctx.sfx.good();
          paint();
          ctx.say(T.defined, 'good');
          ctx.afterVoice(callsBeat, 800);
          return true;
        };
        mode = {
          piece: (id) =>
            id === 'stack' && st.romane
              ? {
                  at: [romaneAt[0] + 100, romaneAt[1] + 20],
                  svg: (x, y) => scriptSvg(caseBody(), x - 100, y - 20).svg,
                }
              : null,
          targets: () => [{ c: [hatAt[0] + 120, hatAt[1] + 70] }],
          drop: () => done(),
          click: () => done(),
        };
      };
      const callsBeat = () => {
        st.phase = 'calls';
        st.holes = MARELLE.map(() => false);
        st.run = null;
        paint();
        showGesture(ctx, sh, T.callsQ, T.callsHow);
        const fill = (i) => {
          if (st.holes[i]) {
            ctx.say(T.slotFull);
            return false;
          }
          clearVerdict(ctx);
          st.holes[i] = true;
          st.selected = null;
          ctx.sfx.tap?.();
          paint();
          if (st.holes.every(Boolean)) {
            mode = null;
            ctx.learn.ok(KEY, 'apply');
            goButton(T.runBtn, 'co-marelle', T.callsQ, () =>
              run(marelle(), { case: DEF_CASE }, (full) => {
                st.formula = `$8 \\times 4 \\times 0{,}6 = ${fr(full.painted)}$ m`;
                paint();
                ctx.say(T.marelleOk, 'good');
                goals(1);
                ctx.afterVoice(() => live2(next), 900);
              }),
            );
          }
          return true;
        };
        mode = {
          piece: (id) =>
            id === 'case'
              ? {
                  at: [paletteAt[0] + 55, paletteAt[1] + 22],
                  svg: (x, y) =>
                    blockSvg({ op: 'call', name: 'case', args: [] }, x - 55, y - 22, { font: 14, w: 110 }).svg,
                }
              : null,
          targets: () =>
            st.holes.map((h, i) => ({ c: [HOLE_X + 60, ROW(i)[1] + 22], i })).filter((t) => !st.holes[t.i]),
          drop: (id, slot) => fill(slot.i),
          click: () => {
            st.selected = st.selected === 'case' ? null : 'case';
            paint();
          },
          hole: (i) => fill(i),
        };
      };
    };

    // ── VIVRE, goal 2: the target; the side pulled out as an input; three calls typed ──
    const live2 = (next) => {
      st.phase = 'pull';
      st.holes = null;
      st.formula = '';
      st.hat = { name: 'case', params: [], body: caseBody(), live: true };
      st.pull = false;
      paint();
      ctx.say(T.cible);
      ctx.afterVoice(() => {
        ctx.say(T.caseOnly);
        st.pull = true;
        paint();
        showGesture(ctx, sh, T.pullQ, T.pullHow);
        let first = true;
        const pulled = (v) => {
          if (near(v, 90) || near(v, 4)) {
            first = false;
            ctx.sfx.bad();
            ctx.learn.miss('entree-mal-placee', {});
            ctx.say(near(v, 90) ? T.pull90 : T.pull4, 'bad');
            return false;
          }
          st.pull = false;
          st.hat = { name: 'carré', params: ['côté'], body: DEF_CARRE.body, live: false };
          mode = null;
          if (first) ctx.learn.ok(KEY, 'apply');
          ctx.sfx.good();
          paint();
          ctx.say(T.pulled, 'good');
          ctx.afterVoice(callsTyped, 800);
          return true;
        };
        mode = {
          piece: (id) => {
            if (!st.pull || !String(id).startsWith('num-')) return null;
            const v = Number(String(id).slice(4));
            const s = slotsOf(scriptSvg(st.hat.body, CODE_X, 142).laid).find((q) => near(q.value, v));
            return s
              ? {
                  at: s.centre,
                  svg: (x, y) =>
                    `<g class="rb-numchip"><rect x="${x - 20}" y="${y - 13}" width="40" height="26" rx="13"/>${text(x, y + 6, fr(v), 'rb-chiptxt')}</g>`,
                }
              : null;
          },
          targets: () => [{ c: [CODE_X + 150, 100] }],
          drop: (id) => pulled(Number(String(id).slice(4))),
          click: (id) => pulled(Number(String(id).slice(4))),
        };
      }, 300);
      const callsTyped = () => {
        st.phase = 'cible';
        st.hat = { name: 'carré', params: ['côté'] };
        st.calls = [];
        st.run = null;
        paint();
        const used = [];
        const one = (i) => {
          askNumber(
            ctx,
            sh,
            {
              q: T.callQ(i + 1),
              small: T.callSmall,
              unit: 'm',
              id: `co-call-${i}`,
              key: KEY,
              form: 'apply',
              ev: [KEY, CIBLE[i]],
              judge: (v) => {
                if (used.some((u) => near(u, v))) return { say: T.callUsed(v) };
                if (!CIBLE.some((c) => near(c, v))) return { say: T.callNo(v), family: 'entree-mal-placee' };
                used.push(v);
                return true;
              },
            },
            () => {
              st.calls = carres(used);
              paint();
              run(st.calls, { carré: DEF_CARRE }, () => {
                if (used.length < CIBLE.length) {
                  one(used.length);
                  return;
                }
                ctx.say(T.cibleOk, 'good');
                goals(2);
                ctx.afterVoice(next, 900);
              });
            },
          );
        };
        one(0);
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'co-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'co-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 600);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: calls dealt; the line typed, then painted ──
    const predict = (next) => {
      let k = 0;
      ctx.say(T.predict);
      const deal = () => {
        const sides = PREDICT2[k % PREDICT2.length];
        st.calls = carres(sides);
        st.run = null;
        st.robot = { ...COUR_START };
        st.formula = '';
        paint();
        const right = Math.round(4 * sides.reduce((s, x) => s + x, 0) * 1000) / 1000;
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(sides),
            small: T.predictSmall,
            unit: 'm',
            id: `co-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              run(st.calls, { carré: DEF_CARRE }, (full) => {
                st.formula = `$4 \\times (${sides.map((s) => fr(s).replace(',', '{,}')).join(' + ')}) = ${fr(full.painted).replace(',', '{,}')}$ m`;
                paint();
              });
              if (near(v, right)) return true;
              const dealt = k;
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    if (dealt !== k) return;
                    k += 1;
                    deal();
                  }, 2400),
                60,
              );
              const sum = Math.round(sides.reduce((s, x) => s + x, 0) * 1000) / 1000;
              if (near(v, sum)) ctx.learn.miss('tout-recopier', {});
              return { say: T.predNo(v), next: true };
            },
          },
          () => {
            ctx.later(() => {
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(why, 900);
            }, 2000);
          },
        );
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'co-why', list: S.why, key: KEY, form: 'explain' }, () => {
          ctx.say(T.whyOk, 'good');
          st.formula = '';
          ctx.afterVoice(next, 600);
        });
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the slabs — the side of 2, 4, 6 slabs typed ──
    const reverse = (next) => {
      st.calls = [];
      st.run = null;
      st.formula = '';
      paint();
      ctx.say(T.slabs);
      const sides = [];
      let first = true;
      const one = (i) => {
        const n = SLABS[i];
        const right = Math.round(n * SLAB * 1000) / 1000;
        askNumber(
          ctx,
          sh,
          {
            q: T.slabQ(n),
            small: T.slabSmall,
            unit: 'm',
            id: `co-slab-${i}`,
            key: KEY,
            form: 'reverse',
            ev: [KEY, right],
            judge: (v) => {
              if (near(v, right)) return true;
              first = false;
              if (near(v, n)) ctx.learn.miss('entree-mal-placee', {});
              return { say: T.slabNo(v) };
            },
          },
          () => {
            sides.push(right);
            st.calls = carres(sides);
            paint();
            run(st.calls, { carré: DEF_CARRE }, () => {
              if (i + 1 < SLABS.length) {
                one(i + 1);
                return;
              }
              if (first) ctx.learn.ok(KEY, 'reverse');
              ctx.say(T.slabOk, 'good');
              ctx.afterVoice(next, 900);
            });
          },
        );
      };
      ctx.afterVoice(() => one(0), 300);
    };

    // ── VARIER, the trap: Romane's « plot » leaves the stylo down ──
    const plot = (next) => {
      st.people = ['Romane'];
      st.hat = { name: 'plot', params: ['côté'], body: DEF_PLOT.body, live: false };
      st.calls = PLOTS;
      st.run = null;
      st.robot = { ...COUR_START };
      paint();
      ctx.say(T.plot);
      ctx.afterVoice(
        () =>
          goButton(T.plotBtn, 'co-plot', T.plot, () =>
            run(PLOTS, { plot: DEF_PLOT }, () => {
              ctx.say(T.plotStray, 'bad');
              ctx.afterVoice(fix, 400);
            }),
          ),
        200,
      );
      const fix = () => {
        st.phase = 'plot';
        paint();
        showGesture(ctx, sh, T.fixQ, T.fixHow);
        const into = (where) => {
          st.selected = null;
          if (where === 'main') {
            st.plotFix = 'main';
            ctx.sfx.bad();
            ctx.learn.miss('stylo-baisse', {});
            paint();
            ctx.say(T.fixMain, 'bad');
            ctx.later(() => {
              st.plotFix = null;
              paint();
            }, 1600);
            return false;
          }
          st.plotFix = 'def';
          st.hat = { name: 'plot', params: ['côté'], body: DEF_PLOT_FIXED.body, live: false };
          st.phase = 'plotted';
          mode = null;
          paint();
          run(PLOTS, { plot: DEF_PLOT_FIXED }, () => {
            ctx.say(T.fixOk, 'good');
            ctx.afterVoice(next, 900);
          });
          return true;
        };
        // the definition's end (under its last block) or the main programme (after the first call)
        const defEnd = [CODE_X + 100, 142 + 3 * 44 + 66];
        const mainAt = [CODE_X + 100, CALLS_LOW + 66];
        mode = {
          piece: (id) =>
            id === 'up'
              ? { at: [830, 492], svg: (x, y) => blockSvg(UP, x - 90, y - 22, { font: 14, w: 180 }).svg }
              : null,
          targets: () => [
            { c: defEnd, where: 'def' },
            { c: mainAt, where: 'main' },
          ],
          drop: (id, slot) => into(slot.where),
          click: () => {
            st.selected = st.selected === 'up' ? null : 'up';
            paint();
          },
        };
      };
    };

    // ── L'ERREUR: Victor's input on the angle ──
    const mistake = (next) => {
      st.people = ['Victor'];
      st.phase = 'victor';
      st.plotFix = null;
      st.hat = { name: 'carré', params: ['côté'], body: DEF_VICTOR.body, live: false };
      st.calls = VICTOR_CALL;
      st.run = null;
      st.robot = { ...COUR_START };
      paint();
      ctx.say(T.victor);
      ctx.afterVoice(
        () =>
          goButton(T.victorBtn, 'co-victor', T.victor, () =>
            run(VICTOR_CALL, { carré: DEF_VICTOR }, () => {
              ctx.say(T.victorDone);
              ctx.afterVoice(
                () =>
                  askChoice(
                    ctx,
                    sh,
                    { q: T.victorQ, id: 'co-victor-q', list: S.victorList, key: KEY, form: 'decide' },
                    () => {
                      ctx.say(T.victorOk, 'good');
                      ctx.afterVoice(next, 700);
                    },
                  ),
                300,
              );
            }),
          ),
        200,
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
    beats([live1, dire, predict, reverse, plot, mistake, ecrire]).start();
  },
};
