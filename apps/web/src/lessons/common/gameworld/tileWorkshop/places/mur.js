/**
 * « Les carreaux de ciment » — place 1, « Le mur d’échantillons » (P1, reconnaitre: which transformation sends a motif
 * onto another). A sample panel of 20 cm tiles; a tracing paper lies on motif 1 (it copies it). HIS gestures move it:
 * ✋ slid by the hand (5 cm snaps), ⤒ flipped over the line through two nodes he taps, ⟳ turned about a pin he plants
 * (15° snaps), ⤢ enlarged from a pin (ratios ½, 1, 2, 3). « Poser le calque » lays it: the world says whether it covers
 * motif 2 — or what is wrong with HIS tracing (its size, where it fell, where it points, which side its pennant is) —,
 * never the move to make. Then he names the move (a row of five names, dealt anew; a half-turn is also a rotation).
 * VIVRE 1: the frieze (one slide), the floor sample (a slide right, a slide down). VIVRE 2: the four samples (a mirror, a
 * half-turn, a quarter turn, the nested tile). DIRE, PRÉVOIR (a sample named by eye, then the tracing; a miss: a new
 * one), VARIER (motif 2 hidden under paper: he lays the tracing where it is; the short pennant: no move; Enzo's slid
 * tracing), ÉCRIRE. Design: docs/reports/DESIGN_2D_FRISES_PAVAGES_ROSACES.md « Place 1 ».
 */
import {
  FLAG,
  FLAG_SHORT,
  K1,
  angleOf,
  arcSvg,
  centroid,
  dist,
  handleSvg,
  inTile,
  label,
  move,
  murDecor,
  nodesSvg,
  norm180,
  panelOf,
  panelSvg,
  pinSvg,
  reflectAll,
  rotAll,
  round,
  scaleAll,
  snap15,
  snap5,
  snapRatio,
  square,
  tracingSvg,
  tracingVerdict,
  wallPx,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askName, beats, clearVerdict, dock, handle, row, scene } from './common';

/** The turning grip's distance from the pin, and the enlarging grip's for a ratio of 1 (px). */
const GRIP = 110;
const GROW = 60;
const NAME_KEY = {
  translation: 'Translation',
  axiale: 'Axiale',
  centrale: 'Centrale',
  rotation: 'Rotation',
  homothetie: 'Homothetie',
};

/** A sample's motif 1 (cm, in its panel) and its motif 2 by the sample's move. PURE. */
export function motifsOf(c) {
  const m1 = c.motif === 'square' ? square(c.side) : inTile(FLAG, c.from[0], c.from[1]);
  return {
    m1,
    m2: c.short ? reflectAll(inTile(FLAG_SHORT, c.from[0], c.from[1]), c.move.a, c.move.b) : moved(c.move, m1),
  };
}
/** A move played on a point set. PURE. */
export function moved(m, P) {
  if (m.kind === 'slide') return move(P, m.v);
  if (m.kind === 'reflect') return reflectAll(P, m.a, m.b);
  if (m.kind === 'rotate') return rotAll(P, m.deg, m.c);
  return scaleAll(P, m.k, m.c);
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.mur;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const NAMES = S.names; // the five names of a move, from the story
    const sc = scene(ctx, { id: ctx.place.id, art: murDecor() });
    const { sh } = sc;
    const st = {
      phase: 'intro',
      P: panelOf(80, 20),
      motifs: [],
      circled: [],
      names: [],
      his: null, // the tracing's points (cm)
      base: null, // the tracing when the current gesture began
      mode: null, // 'slide' | 'flip' | 'turn' | 'grow'
      modes: [],
      pin: null, // a node (cm)
      first: null, // the flip's first node
      axis: null, // the last flip's line [a, b]
      turn: 0,
      k: 1,
      paper: null, // a tile hidden under paper [col, row]
      ghost: null, // another tracing shown (Enzo's) { pts, text }
      corner: null, // a marked corner { at, text }
      people: ['Romy'],
      formula: '',
      live: false,
    };
    // what the walk reads (apps/web/e2e/tile-workshop.mjs)
    sh.view.twState = () => ({
      phase: st.phase,
      his: st.his,
      mode: st.mode,
      pin: st.pin,
      turn: st.turn,
      k: st.k,
      first: st.first,
      live: st.live,
    });

    const paint = () => {
      let things = panelSvg(st.P, st.motifs, { circled: st.circled, names: st.names });
      if (st.paper) {
        const [x, y] = wallPx(st.P, [20 * st.paper[0], 20 * st.paper[1] + 20]);
        things += `<g class="tw-paper" data-tw-paper><rect x="${x + 4}" y="${y + 4}" width="${20 * K1 - 8}" height="${20 * K1 - 8}" rx="6"/>${label(x + 10 * K1, y + 10 * K1 + 6, '?', 'tw-paper-t')}</g>`;
      }
      if (st.corner) {
        const [x, y] = wallPx(st.P, st.corner.at);
        things += `<circle cx="${x}" cy="${y}" r="7" class="tw-corner"/>${label(x + 16, y - 12, st.corner.text, 'tw-caption tw-caption--halo', 'start')}`;
      }
      things += zeroSvg(64, 700, 0.86);
      st.people.forEach((p, i) => {
        things += who(p, 150 + i * 76, 700);
      });
      sc.set('things', things);
      let pieces = '';
      if (st.ghost) {
        pieces += tracingSvg(st.P, st.ghost.pts, { cls: 'is-ghost' }).replace(
          'data-tw-handle="calque"',
          'data-tw-ghost',
        );
        const c = wallPx(st.P, centroid(st.ghost.pts));
        pieces += label(c[0], c[1] - 84, st.ghost.text, 'tw-caption tw-caption--halo');
      }
      if (st.his) pieces += tracingSvg(st.P, st.his, { cls: st.live && st.mode === 'slide' ? 'is-live' : '' });
      sc.set('pieces', pieces);
      let front = '';
      if (st.axis) {
        const [a, b] = st.axis.map((p) => wallPx(st.P, p));
        const d = [b[0] - a[0], b[1] - a[1]];
        const l = Math.hypot(...d) || 1;
        const u = [(d[0] / l) * 420, (d[1] / l) * 420];
        front += `<line x1="${round(a[0] - u[0], 2)}" y1="${round(a[1] - u[1], 2)}" x2="${round(a[0] + u[0], 2)}" y2="${round(a[1] + u[1], 2)}" class="tw-axis"/>`;
      }
      if (st.live && ['flip', 'turn', 'grow'].includes(st.mode)) front += nodesSvg(st.P);
      if (st.first) {
        const [x, y] = wallPx(st.P, st.first);
        front += `<circle cx="${x}" cy="${y}" r="12" class="tw-first"/>`;
      }
      if (st.pin) {
        const [x, y] = wallPx(st.P, st.pin);
        front += pinSvg(x, y);
        if (st.live && st.mode === 'turn') {
          front += arcSvg(x, y, 58, 0, st.turn, 'tw-arc');
          const a = (st.turn * Math.PI) / 180;
          front += `<line x1="${x}" y1="${y}" x2="${round(x + GRIP * Math.cos(a), 2)}" y2="${round(y - GRIP * Math.sin(a), 2)}" class="tw-arm"/>`;
          front += handleSvg('grip', x + GRIP * Math.cos(a), y - GRIP * Math.sin(a), { icon: '⟳' });
        }
        if (st.live && st.mode === 'grow') {
          const g = [x + GROW * st.k * Math.SQRT1_2, y - GROW * st.k * Math.SQRT1_2];
          front += `<line x1="${x}" y1="${y}" x2="${round(g[0], 2)}" y2="${round(g[1], 2)}" class="tw-arm"/>`;
          front += handleSvg('grow', g[0], g[1], { icon: '⤢' });
        }
      }
      sc.set('front', front);
      sc.plate('formula', st.formula, 480, 34, 'tw-formula');
      if (st.live && st.pin && st.mode === 'turn') {
        const t = norm180(st.turn);
        const [x, y] = wallPx(st.P, st.pin);
        sc.plate('read', t ? `$${Math.abs(t)}^\\circ$ ${t > 0 ? '↺' : '↻'}` : '$0^\\circ$', x, y + 44, 'tw-read');
      } else if (st.live && st.pin && st.mode === 'grow') {
        const [x, y] = wallPx(st.P, st.pin);
        sc.plate('read', `$\\times ${String(st.k).replace('.', '{,}')}$`, x, y + 44, 'tw-read');
      } else sc.plate('read', '', 0, 0);
    };

    // ── the hand: the tracing slid, the grips turned or pulled, a node tapped ──
    handle(ctx, sc, {
      live: (id) =>
        st.live &&
        ((id === 'calque' && st.mode === 'slide') ||
          (id === 'grip' && st.mode === 'turn') ||
          (id === 'grow' && st.mode === 'grow')),
      start: () => {
        st.base = st.his;
      },
      move: (id, at, start) => {
        if (id === 'calque') {
          const v = snap5([(at[0] - start[0]) / K1, -(at[1] - start[1]) / K1]);
          st.his = move(st.base, v);
        } else if (id === 'grip') {
          const p = wallPx(st.P, st.pin);
          const a = snap15(angleOf([at[0] - p[0], p[1] - at[1]]));
          if (a === st.turn) return;
          ctx.sfx.tap?.();
          st.turn = a;
          st.his = rotAll(st.pinBase, a, st.pin);
        } else {
          const p = wallPx(st.P, st.pin);
          const k = snapRatio(Math.hypot(at[0] - p[0], at[1] - p[1]) / GROW);
          if (k === st.k) return;
          ctx.sfx.tap?.();
          st.k = k;
          st.his = scaleAll(st.pinBase, k, st.pin);
        }
        clearVerdict(ctx);
        paint();
      },
      end: (id, _at, moved_) => {
        if (moved_ && id === 'calque') ctx.sfx.tap?.();
      },
      tap: (target) => {
        const n = target?.closest?.('[data-tw-node]')?.dataset.twNode;
        if (!n || !st.live) return;
        const p = n.split('_').map(Number);
        ctx.sfx.tap?.();
        clearVerdict(ctx);
        if (st.mode === 'flip') {
          if (!st.first) {
            st.first = p;
            paint();
            return;
          }
          if (dist(st.first, p) < 1e-9) {
            st.first = null;
            paint();
            return;
          }
          st.axis = [st.first, p];
          st.his = reflectAll(st.his, st.first, p);
          st.first = null;
          ctx.sfx.whoosh?.();
          paint();
          return;
        }
        // turn / grow: the pin planted here; the tracing turns (or grows) from where it is now
        st.pin = p;
        st.pinBase = st.his;
        st.turn = 0;
        st.k = 1;
        paint();
      },
    });

    const how = { slide: T.slideHow, flip: T.flipHow, turn: T.turnHow, grow: T.growHow };
    const setMode = (m, qNode) => {
      st.mode = m;
      st.first = null;
      st.pin = null;
      st.turn = 0;
      st.k = 1;
      st.axis = null;
      if (qNode) qNode.querySelector('small').innerHTML = ctx.tex(how[m]);
      document.querySelectorAll('[data-tw-mode]').forEach((b) => b.classList.toggle('is-on', b.dataset.twMode === m));
      paint();
    };

    /**
     * ONE TRACING CASE: the panel `c` shown, the tracing on motif 1; `modes` the gestures offered; `targets` motif 2
     * (or several, one after the other); `ok()` once laid on the last; `miss(v)` after a lay that does not cover it.
     */
    const tracingCase = (c, { q, modes, targets, kind = 'flag', ok, miss, hidden = null }) => {
      st.P = panelOf(c.w, c.h);
      st.live = true;
      st.modes = modes;
      st.axis = null;
      st.pin = null;
      st.first = null;
      let k = 0;
      const lay = ctx.button(T.layBtn, 'mu-lay', 'k2-btn--go');
      const back = ctx.button(T.backBtn, 'mu-back');
      const start = st.his;
      back.onclick = () => {
        ctx.touch?.();
        ctx.sfx.tap?.();
        clearVerdict(ctx);
        st.his = k === 0 ? start : st.laidAt;
        st.pin = null;
        st.axis = null;
        st.first = null;
        paint();
      };
      let qNode = null;
      const chips =
        modes.length > 1
          ? modes.map((m) => {
              const b = ctx.button(T[`${m}Btn`], `mu-mode-${m}`, 'tw-chip');
              b.dataset.twMode = m;
              b.onclick = () => {
                ctx.touch?.();
                ctx.sfx.tap?.();
                setMode(m, qNode);
              };
              return b;
            })
          : [];
      lay.onclick = () => {
        if (!st.live) return;
        ctx.touch?.();
        clearVerdict(ctx);
        const target = targets[k];
        if (hidden) st.paper = null;
        const v = coincidesOrWhy(st.his, target, kind, k === 0 ? start : st.laidAt);
        if (v === 'ok') {
          ctx.sfx.good();
          k += 1;
          st.laidAt = st.his;
          st.axis = null;
          st.pin = null;
          if (k < targets.length) {
            paint();
            ok(k);
            return;
          }
          st.live = false;
          sh.setDock();
          paint();
          ok(k);
          return;
        }
        ctx.sfx.bad();
        paint();
        miss(v, k);
      };
      sh.setDock();
      dock(
        ctx,
        sh,
        q,
        modes.length > 1 ? '' : how[modes[0]],
        ...(chips.length ? [row(ctx, chips, 'tw-modes')] : []),
        row(ctx, [back, lay]),
      );
      qNode = document.querySelector('[data-tw-q]');
      if (modes.length > 1) qNode.insertAdjacentHTML('beforeend', '<small></small>');
      setMode(modes[0], modes.length > 1 ? qNode : null);
    };
    /** 'ok', or what is wrong with HIS tracing (field.js › tracingVerdict), or « not moved ». */
    const coincidesOrWhy = (his, target, kind, from) => {
      const v = tracingVerdict(his, target, kind);
      if (v === 'ok') return v;
      if (tracingVerdict(his, from, kind) === 'ok') return { why: 'still' };
      return v;
    };
    /** HIS verdict, said: what is wrong with HIS tracing, never the move to make. */
    const sayMiss = (v) => {
      if (v.why === 'still') ctx.say(T.noMove, 'bad');
      else if (v.why === 'size') ctx.say(T.noSize(v.his, v.want), 'bad');
      else if (v.why === 'far') ctx.say(T.noFar(v.d), 'bad');
      else if (v.why === 'points') ctx.say(T.noPoints(v.his, v.want), 'bad');
      else if (v.why === 'sits') ctx.say(T.noSits(v.his, v.want), 'bad');
      else ctx.say(T.noTilt, 'bad');
    };
    const showSample = (c, { both = true, hideSecond = false } = {}) => {
      const { m1, m2 } = motifsOf(c);
      st.P = panelOf(c.w, c.h);
      st.motifs = hideSecond ? [m1] : both ? [m1, m2] : [m1];
      st.circled = hideSecond ? [0] : [0, 1];
      st.names = hideSecond ? ['1'] : ['1', '2'];
      st.his = m1;
      st.ghost = null;
      st.paper = null;
      st.corner = null;
      return { m1, m2 };
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFrise, done: k > 0 },
          { text: T.goalSol, done: k > 1 },
          { text: T.goalFour, done: k > 2 },
        ],
        ctx.place.name,
      );
    /** A sample: the tracing moved by any gesture, laid, then the move named → `then(first)`. */
    const sampleCase = (c, { q = T.sampleQ, enzoFamily = false, onMiss = null } = {}, then) => {
      const { m2 } = showSample(c);
      st.formula = '';
      paint();
      let onlySlides = true;
      const kind = c.motif === 'square' ? 'square' : 'flag';
      tracingCase(c, {
        q,
        modes: ['slide', 'flip', 'turn', 'grow'],
        targets: [m2],
        kind,
        ok: () => {
          ctx.say(T.laid, 'good');
          ctx.afterVoice(() => {
            askName(
              ctx,
              sh,
              {
                q: T.nameQ,
                id: `mu-name-${c.id}`,
                names: NAMES,
                right: c.names,
                no: (n) => T[`no${NAME_KEY[n]}`],
                family: (n) => (n === 'translation' && c.id === 'miroir' ? 'glisse-retourne' : null),
                key: KEY,
                form: 'apply',
              },
              (n, first) => {
                st.formula = NAMES[n];
                paint();
                sh.setDock();
                const said = n === 'rotation' && c.names.includes('centrale') ? T.halfTurn : T[`name${NAME_KEY[n]}`];
                ctx.say(said, 'good');
                ctx.afterVoice(() => then(first), 700);
              },
            );
          }, 300);
        },
        miss: (v) => {
          sayMiss(v);
          if (enzoFamily && onlySlides && (v.why === 'points' || v.why === 'sits'))
            ctx.learn.miss('glisse-retourne', {});
          onMiss?.(v);
        },
      });
      // a gesture other than a slide marks the case (the family of a mirror taken for a slide)
      const mark = (e) => {
        const m = e.target.closest?.('[data-tw-mode]')?.dataset.twMode;
        if (m && m !== 'slide') onlySlides = false;
      };
      ctx.on(sh.view, 'click', mark);
    };

    // ── VIVRE 1: la frise, then the floor sample ──
    const live1 = (next) => {
      st.phase = 'frise';
      const F = S.frise;
      st.P = panelOf(F.w, F.h);
      st.motifs = Array.from({ length: F.n }, (_, i) => inTile(FLAG, i, 0));
      st.circled = [0, 1];
      st.names = ['1', '2'];
      st.his = null;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.words);
        st.his = st.motifs[0];
        paint();
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.romy);
          ctx.afterVoice(() => {
            tracingCase(F, {
              q: T.friseQ,
              modes: ['slide'],
              targets: [moved(F.move, st.motifs[0])],
              ok: () => {
                st.formula = 'translation de $20$ cm';
                paint();
                ctx.learn.ok(KEY, 'explore');
                ctx.say(T.friseOk, 'good');
                ctx.afterVoice(() => {
                  goals(1);
                  next();
                }, 700);
              },
              miss: sayMiss,
            });
          }, 200);
        }, 300);
      }, 300);
    };
    const live1b = (next) => {
      st.phase = 'sol';
      const F = S.sol;
      st.P = panelOf(F.w, F.h);
      st.motifs = [];
      for (let r = 1; r >= 0; r -= 1) for (let c = 0; c < 3; c += 1) st.motifs.push(inTile(FLAG, c, r));
      st.circled = [0];
      st.names = ['1'];
      st.formula = '';
      const m1 = inTile(FLAG, F.from[0], F.from[1]);
      st.his = m1;
      const t1 = moved(F.moves[0], m1);
      const t2 = moved(F.moves[1], t1);
      paint();
      ctx.say(T.sol);
      ctx.afterVoice(() => {
        tracingCase(F, {
          q: T.solQ1,
          modes: ['slide'],
          targets: [t1, t2],
          ok: (k) => {
            if (k === 1) {
              st.formula = 'vers la droite';
              const q = document.querySelector('[data-tw-q] p');
              if (q) q.innerHTML = ctx.tex(T.solQ2);
              paint();
              return;
            }
            st.formula = 'vers la droite, puis vers le bas';
            paint();
            ctx.say(T.solOk, 'good');
            ctx.afterVoice(() => {
              goals(2);
              next();
            }, 700);
          },
          miss: sayMiss,
        });
      }, 200);
    };

    // ── VIVRE 2: the four samples ──
    const live2 = (next) => {
      st.phase = 'samples';
      st.people = ['Mme Achour'];
      st.formula = '';
      let i = 0;
      const one = () => {
        const c = S.samples[i];
        st.phase = `sample-${c.id}`;
        sampleCase(c, { enzoFamily: c.id === 'miroir' }, () => {
          i += 1;
          if (i < S.samples.length) {
            ctx.afterVoice(one, 300);
            return;
          }
          goals(3);
          st.people = ['Romy'];
          paint();
          next();
        });
      };
      ctx.say(T.four);
      ctx.afterVoice(one, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      st.live = false;
      st.formula = 'glisser · retourner · tourner · agrandir';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'mu-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: a sample named by eye, then the tracing; a miss: a new sample ──
    const predict = (next) => {
      st.phase = 'predict';
      st.people = ['Malik'];
      let k = 0;
      let first = true;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.phase = `predict-${c.id}`;
        showSample(c);
        st.live = false;
        st.formula = '';
        paint();
        askEstimate(
          ctx,
          sh,
          { q: T.estimateQ, choices: ctx.shuffle(Object.entries(NAMES)), id: `mu-est-${k}` },
          (est) => {
            const right = c.names.includes(est);
            const { m2 } = motifsOf(c);
            tracingCase(c, {
              q: T.sampleQ,
              modes: ['slide', 'flip', 'turn', 'grow'],
              targets: [m2],
              ok: () => {
                if (right) {
                  if (first) ctx.learn.ok(KEY, 'predict');
                  st.formula = NAMES[est];
                  paint();
                  ctx.say(T.predOk, 'good');
                  ctx.afterVoice(() => {
                    askChoice(ctx, sh, { q: T.whyQ, id: 'mu-why', list: S.whyList, key: KEY, form: 'explain' }, () => {
                      ctx.say(T.whyOk, 'good');
                      ctx.afterVoice(next, 700);
                    });
                  }, 800);
                  return;
                }
                first = false;
                ctx.say(T.predNo(NAMES[est]), 'bad');
                ctx.afterVoice(() => {
                  ctx.say(T.next);
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 300);
                }, 1400);
              },
              miss: sayMiss,
            });
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: motif 2 hidden under paper; he lays the tracing where it is ──
    const reverse = (next) => {
      st.phase = 'reverse';
      const c = S.reverse;
      const { m1, m2 } = motifsOf(c);
      st.P = panelOf(c.w, c.h);
      st.motifs = [m1, m2];
      st.circled = [0];
      st.names = ['1'];
      st.his = m1;
      const tile = centroid(m2).map((v) => Math.floor(v / 20));
      st.paper = tile;
      st.corner = { at: c.move.c, text: 'O' };
      st.formula = 'un quart de tour ↻ autour de $O$';
      st.live = false;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        tracingCase(c, {
          q: T.reverseQ,
          modes: ['turn', 'slide', 'flip', 'grow'],
          targets: [m2],
          hidden: true,
          ok: () => {
            st.corner = null;
            paint();
            ctx.say(T.reverseOk, 'good');
            ctx.afterVoice(next, 900);
          },
          miss: (v) => {
            ctx.say(T.reverseNo, 'bad');
            ctx.afterVoice(() => sayMiss(v), 200);
          },
        });
      }, 300);
    };

    // ── VARIER: the trap — the short pennant ──
    const trap = (next) => {
      st.phase = 'trap';
      const c = S.trap;
      showSample(c);
      st.live = false;
      st.his = null;
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'mu-trap', list: S.trapList, key: KEY, form: 'decide' }, () => {
            // the tracing flipped over the joint: its pennant goes past motif 2's
            st.ghost = { pts: reflectAll(motifsOf(c).m1, c.move.a, c.move.b), text: 'retourné' };
            paint();
            ctx.say(T.trapOk, 'good');
            ctx.afterVoice(next, 900);
          }),
        300,
      );
    };

    // ── VARIER: Enzo's tracing, slid onto the mirror ──
    const enzo = (next) => {
      st.phase = 'enzo';
      const c = S.samples.find((x) => x.id === 'miroir');
      const { m1 } = showSample(c);
      st.live = false;
      st.his = null;
      st.ghost = { pts: move(m1, S.enzo.slide), text: 'Enzo' };
      st.people = ['Enzo'];
      st.formula = '';
      paint();
      ctx.say(T.enzo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.enzoQ, id: 'mu-enzo', list: S.enzoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.enzoOk, 'good');
            ctx.afterVoice(next, 900);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.phase = 'copy';
      st.ghost = null;
      st.live = false;
      st.people = [];
      const F = S.frise;
      st.P = panelOf(F.w, F.h);
      st.motifs = Array.from({ length: F.n }, (_, i) => inTile(FLAG, i, 0));
      st.circled = [0, 1, 2, 3];
      st.names = ['F₁', 'F₂', 'F₃', 'F₄'];
      st.his = null;
      st.formula = '';
      sh.setDock();
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live1b, live2, dire, predict, reverse, trap, enzo, ecrire]).start();
  },
};
