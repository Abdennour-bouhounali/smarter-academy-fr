/**
 * « Le samedi des jeux » — place 3, « La salle des aventuriers » (P3: the contrary event, p(non A) = 1 − p(A)). The
 * maison des jeunes' role-play room: Elsa's hero must cross a bridge — at least 7 on a 20-faced die. VIVRE: he CARRIES
 * the die into the dice tower, it falls on the tray (`ctx.rand`) and Elsa tells the hero's fate; the twenty faces are
 * laid as a RING; he TAPS the faces that make the hero fall — they turn grey (a face that crosses flips back with its
 * reason); he types p(tomber), then p(franchir); he CARRIES the grey arc out of the ring and back: the two arcs close
 * it, 6/20 + 14/20 = 1. The dragon: no die, a card at 0,3 — the arc's end DRAGGED round a ring of a hundred ticks,
 * then the rest typed. DIRE (« événement contraire », « non A »; their sum 1), PRÉVOIR (cards: the contrary typed, the
 * two arcs run — a gap or an overlap stays; a miss: a new card), VARIER (a ford at 0,9; « plus de 10 »: his contrary
 * shown on the ring; Noam's gems), ÉCRIRE (a brevet copy), the window `contraire`.
 */
import { fr } from '../../kit2d/num';
import {
  RING,
  TOWER,
  TRAY3,
  cardSvg,
  d20Svg,
  dec,
  decimalAt,
  mapSvg,
  polar,
  gapOf,
  range,
  ringSvg,
  roomSvg,
  shareArcSvg,
  arcEndSvg,
  ticksSvg,
  towerSvg,
  tray3Svg,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askChoiceShown,
  askEstimate,
  askFrac,
  askNumber,
  beats,
  carry,
  clearVerdict,
  scene,
  showGesture,
  slide,
  steps,
  tap,
} from './common';

/** Where the d20 waits, where it is dropped (the tower's mouth), where it lands; where the grey arc is pulled to. */
const DIE_HOME = [640, 160];
const MOUTH = [TOWER.x + TOWER.w / 2, TOWER.y + 4];
const LANDED = [TRAY3.x + TRAY3.w / 2, TRAY3.y + TRAY3.h / 2];
const OUT = [-80, 70];
const near = (a, b) => Math.abs(a - b) < 1e-9;

export default {
  enter(ctx) {
    const T = ctx.story.talk.aventure;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: roomSvg() + towerSvg() + tray3Svg() });
    const { sh } = sc;
    const st = {
      die: null, // { at, face, live }
      ring: null, // { n, grey, hollow, lit, blue, gems, live, ticks }
      arcs: [], // [{ p0, p1, cls, out, piece }]
      end: null, // the handle of a dragged arc: its share
      map: true,
      noam: false,
      card: '',
      formula: '',
    };
    // what the walk reads (apps/web/e2e/games-saturday.mjs)
    sh.view.sjState = () => ({
      die: st.die ? { face: st.die.face, live: st.die.live } : null,
      n: st.ring?.n ?? 0,
      grey: st.ring ? [...st.ring.grey] : [],
      arcs: st.arcs.map((a) => ({ p0: a.p0, p1: a.p1, cls: a.cls, out: Boolean(a.out) })),
      end: st.end,
      gems: st.ring?.gems ? st.ring.gems.filter((g) => g.shown).length : 0,
    });

    const paint = () => {
      let things = '';
      if (st.map) things += mapSvg();
      if (st.card) things += cardSvg(16, 14, 300, 84);
      for (const a of st.arcs.filter((x) => !x.piece))
        things += shareArcSvg(a.p0, a.p1, a.cls, a.out ? { dx: OUT[0], dy: OUT[1] } : {});
      if (st.ring?.ticks) things += ticksSvg();
      if (st.ring) {
        const r = st.ring;
        const out = st.arcs.find((a) => a.out);
        things += ringSvg(r.n, { ...r, hollow: out ? r.grey : r.hollow, live: r.live });
        if (out)
          things += `<g transform="translate(${OUT[0]} ${OUT[1]})" class="sj-only-grey">${ringSvg(r.n, { grey: r.grey, nums: true })}</g>`;
      }
      if (st.end !== null) things += arcEndSvg(st.end);
      things += who('Elsa', 666, 706, 0.85) + zeroSvg(900, 708, 1);
      if (st.noam) things += who('Noam', 586, 706, 0.82);
      sc.set('things', things);
      let pieces = '';
      for (const a of st.arcs.filter((x) => x.piece))
        pieces += shareArcSvg(a.p0, a.p1, a.cls, { ...(a.out ? { dx: OUT[0], dy: OUT[1] } : {}), piece: a.piece });
      if (st.die) pieces += d20Svg(st.die.at[0], st.die.at[1], st.die.face, { piece: st.die.live ? 'd20' : '' });
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 26, 'sj-formula');
      sc.plate('card', st.card, 166, 56, 'sj-cardplate');
      sc.plate('rule', st.ring && !st.ring.ticks ? T.rule : '', RING.cx, RING.cy, 'sj-rule');
    };

    // ── THE DIE dropped in the tower; THE GREY ARC pulled out and pushed back ──
    let onDrop = null;
    let onArc = null;
    const arcMid = (a) => {
      const [x, y] = polar(180 * (a.p0 + a.p1));
      return a.out ? [x + OUT[0], y + OUT[1]] : [x, y];
    };
    carry(ctx, sc, {
      radius: 120,
      piece: (id) => {
        if (id === 'd20' && st.die?.live)
          return { at: st.die.at, svg: (x, y) => d20Svg(x, y, null, { cls: 'is-lifted' }) };
        const a = st.arcs.find((x) => x.piece === id);
        if (a && onArc) {
          const at = arcMid(a);
          return {
            at,
            svg: (x, y) =>
              shareArcSvg(a.p0, a.p1, `${a.cls} is-lifted`, {
                dx: (a.out ? OUT[0] : 0) + x - at[0],
                dy: (a.out ? OUT[1] : 0) + y - at[1],
              }),
          };
        }
        return null;
      },
      targets: (id) => {
        if (id === 'd20') return [{ c: MOUTH }];
        const a = st.arcs.find((x) => x.piece === id);
        const [x, y] = polar(180 * (a.p0 + a.p1));
        return [{ c: a.out ? [x, y] : [x + OUT[0], y + OUT[1]] }];
      },
      drop: (id) => {
        ctx.touch?.();
        if (id === 'd20') onDrop?.();
        else onArc?.();
        return true;
      },
      click: (id) => {
        ctx.touch?.();
        if (id === 'd20') onDrop?.();
        else onArc?.();
      },
    });
    let onToken = null;
    tap(ctx, sc, 'token', (f) => onToken?.(Number(f)));
    // the end of an arc, dragged round the ring (a click on the ring sets it too)
    let onEnd = null;
    slide(ctx, sc, {
      live: (id) => id === 'end' && Boolean(onEnd),
      zone: ([x, y]) => {
        const d = Math.hypot(x - RING.cx, y - RING.cy);
        return onEnd && d > RING.r - 60 && d < RING.r + 70 ? 'end' : null;
      },
      move: (id, at) => {
        const p = decimalAt(at) || 1;
        st.end = p;
        onEnd?.(p);
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalBridge, done: k > 0 },
          { text: T.goalDragon, done: k > 1 },
        ],
        ctx.place.name,
      );
    const ring = (n, o = {}) => {
      st.ring = { n, grey: [], hollow: [], lit: [], blue: null, gems: null, live: false, ticks: false, ...o };
    };
    /** The two arcs of an event whose k first faces of n are grey. */
    const arcsOf = (k, n, piece = '') => [
      { p0: 0, p1: k / n, cls: 'is-grey', piece },
      { p0: k / n, p1: 1, cls: 'is-blue' },
    ];

    // ── VIVRE 1: the bridge — the die in the tower, the ring flipped, the two arcs ──
    const bridge = (next) => {
      const { n, need } = S.bridge;
      const fall = range(1, need - 1);
      sh.goals(null);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        st.die = { at: DIE_HOME, face: null, live: true };
        paint();
        showGesture(ctx, sh, T.dropQ, T.dropHow);
        onDrop = () => {
          onDrop = null;
          st.die.live = false;
          const face = 1 + Math.floor(ctx.rand() * n);
          ctx.sfx.tap?.();
          // it tumbles down the tower's steps and rolls out on the tray
          steps(
            ctx,
            8,
            90,
            (t) => {
              const y = MOUTH[1] + (TOWER.h - 30) * Math.min(1, t * 1.15);
              st.die.at = t < 0.85 ? [MOUTH[0] + (Math.round(t * 8) % 2 ? 20 : -20), y] : LANDED;
              st.die.face = t < 1 ? null : face;
              paint();
            },
            () => {
              sh.setDock();
              ctx.say(face >= need ? T.crosses(face) : T.falls(face), face >= need ? 'good' : 'bad');
              ctx.afterVoice(() => {
                ring(n, { live: true });
                paint();
                // the faces answer his hand as soon as the ring is there, even while Zéro still speaks
                flip();
                ctx.say(T.chance);
                // once his hand is on the ring, his own feedback stays on the card: the hint and the how-to are skipped
                ctx.afterVoice(() => {
                  if (!onToken || acted) return;
                  ctx.say(T.idea);
                  ctx.afterVoice(() => onToken && !acted && showGesture(ctx, sh, T.flipQ, T.flipHow), 300);
                }, 300);
              }, 900);
            },
          );
        };
      }, 300);
      let acted = false;
      const flip = () => {
        onToken = (f) => {
          acted = true;
          ctx.touch?.();
          clearVerdict(ctx);
          if (f >= need) {
            ctx.sfx.bad();
            ctx.say(T.flipBack(f), 'bad');
            st.ring.lit = [f];
            paint();
            ctx.later(() => {
              st.ring.lit = [];
              paint();
            }, 700);
            return;
          }
          if (st.ring.grey.includes(f)) return;
          st.ring.grey = [...st.ring.grey, f].sort((a, b) => a - b);
          ctx.sfx.tap?.();
          paint();
          if (st.ring.grey.length === fall.length) {
            onToken = null;
            st.ring.live = false;
            ctx.afterVoice(fallP, 400);
          }
        };
      };
      const fallP = () =>
        askFrac(
          ctx,
          sh,
          {
            q: T.fallQ,
            small: T.fallSmall,
            id: 'av-fall',
            key: 'contraire',
            form: 'compute',
            ev: ['contraire', fall.length],
            before: '$p(\\text{tomber}) =$',
            judge: (a, b) => {
              if (a === fall.length && b === n) return true;
              if (a === n - fall.length) return { say: T.fallBlue };
              if (b !== n) return { say: T.fallDen, family: 'denominateur' };
              return { say: T.fallNum };
            },
          },
          () => {
            st.formula = `$p(\\text{tomber}) = \\dfrac{${fall.length}}{${n}}$`;
            paint();
            crossP();
          },
        );
      const crossP = () =>
        askFrac(
          ctx,
          sh,
          {
            q: T.crossQ,
            small: T.fallSmall,
            id: 'av-cross',
            ev: ['contraire', n - fall.length],
            before: '$p(\\text{franchir}) =$',
            judge: (a, b) => {
              if (a === n - fall.length && b === n) return true;
              if (a === n - fall.length && b === fall.length) return { say: T.crossOnFall, family: 'denominateur' };
              if (a === n - need && b === n) return { say: T.crossEdge, family: 'bord' };
              if (b !== n) return { say: T.fallDen, family: 'denominateur' };
              return { say: T.crossNo };
            },
          },
          () => {
            st.formula = `$p(\\text{franchir}) = \\dfrac{${n - fall.length}}{${n}}$`;
            st.arcs = arcsOf(fall.length, n, 'grey');
            paint();
            split();
          },
        );
      const split = () => {
        showGesture(ctx, sh, T.splitQ, T.splitHow);
        onArc = () => {
          const a = st.arcs[0];
          a.out = !a.out;
          ctx.sfx.tap?.();
          paint();
          if (a.out) return;
          onArc = null;
          st.arcs[0].piece = '';
          st.formula = `$\\dfrac{${fall.length}}{${n}} + \\dfrac{${n - fall.length}}{${n}} = \\dfrac{${n}}{${n}} = 1$`;
          paint();
          sh.setDock();
          ctx.say(T.closed, 'good');
          ctx.afterVoice(() => {
            ctx.say(T.notCross);
            ctx.afterVoice(() => {
              goals(1);
              next();
            }, 600);
          }, 400);
        };
      };
    };

    // ── VIVRE 2: the dragon at 0,3 — the arc's end dragged, the rest typed ──
    const dragon = (next) => {
      const p = S.dragon;
      st.die = null;
      st.arcs = [];
      st.formula = '';
      st.card = `$p(\\text{dort}) = ${dec(p).replace(',', '{,}')}$`;
      ring(100, { ticks: true });
      st.ring.n = 0;
      st.end = 0.5;
      st.arcs = [{ p0: 0, p1: 0.5, cls: 'is-blue' }];
      paint();
      ctx.say(T.dragon);
      ctx.afterVoice(() => {
        const asked = askNumber(
          ctx,
          sh,
          {
            q: T.dragQ,
            small: T.dragHow,
            id: 'av-drag',
            key: 'contraire',
            form: 'read',
            judge: (v) => {
              if (v > 0 && v <= 1) {
                st.end = v;
                st.arcs = [{ p0: 0, p1: v, cls: 'is-blue' }];
                paint();
              }
              return near(v, p) ? true : { say: T.dragNo(fr(v)) };
            },
          },
          () => {
            onEnd = null;
            st.end = null;
            paint();
            ctx.say(T.sleep);
            ctx.afterVoice(rest, 300);
          },
        );
        onEnd = (v) => {
          st.arcs = [{ p0: 0, p1: v, cls: 'is-blue' }];
          paint();
          asked.field.input.value = dec(v);
          asked.field.node.classList.add('has-value');
        };
      }, 300);
      const rest = () =>
        askNumber(
          ctx,
          sh,
          {
            q: T.notSleepQ,
            small: T.notSleepSmall,
            id: 'av-awake',
            key: 'contraire',
            form: 'compute',
            ev: ['contraire', 1 - p],
            judge: (v) => {
              if (v > 0 && v <= 1) {
                st.arcs = [
                  { p0: 0, p1: p, cls: 'is-blue' },
                  { p0: p, p1: Math.min(1, p + v), cls: 'is-his' },
                ];
                paint();
              }
              if (near(v + p, 1)) return true;
              if (near(v, p)) return { say: T.dragonSame, family: 'bord' };
              return v + p > 1 ? { say: T.dragonOver, family: 'sup-un' } : { say: T.dragonShort, family: 'bord' };
            },
          },
          () => {
            st.formula = `$1 - ${dec(p).replace(',', '{,}')} = ${dec(1 - p).replace(',', '{,}')}$`;
            paint();
            ctx.say(T.dragonOk, 'good');
            ctx.afterVoice(() => {
              ctx.say(T.same);
              ctx.afterVoice(() => {
                goals(2);
                next();
              }, 600);
            }, 400);
          },
        );
    };

    // ── DIRE: the contrary event; their sum ──
    const dire = (next) => {
      const { n, need } = S.bridge;
      sh.goals(null);
      st.card = '';
      st.end = null;
      ring(n, { grey: range(1, need - 1) });
      st.arcs = arcsOf(need - 1, n);
      st.formula = '';
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.dire1Q, id: 'av-dire1', list: S.dire1, key: 'contraire', form: 'explain' }, () => {
            st.formula = '$p(\\text{non } A) = 1 - p(A)$';
            paint();
            ctx.say(T.named1, 'good');
            ctx.afterVoice(
              () =>
                askChoice(
                  ctx,
                  sh,
                  { q: T.dire2Q, id: 'av-dire2', list: S.dire2, key: 'contraire', form: 'explain' },
                  () => {
                    st.formula = '$p(A) + p(\\text{non } A) = 1$';
                    paint();
                    ctx.say(T.named2, 'good');
                    ctx.afterVoice(next, 700);
                  },
                ),
              400,
            );
          }),
        300,
      );
    };

    // ── PRÉVOIR: cards — the contrary typed BEFORE the arcs run ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const pA = c.dec ?? c.a / c.n;
        st.arcs = [];
        st.formula = '';
        if (c.dec) {
          ring(100, { ticks: true });
          st.ring.n = 0;
        } else
          ring(c.n, {
            blue: range(1, c.a),
            gems: c.gems ? range(1, c.n).map((f) => ({ shown: true, kind: f <= c.a ? 'emerald' : 'other' })) : null,
          });
        const pTex = c.dec ? dec(c.dec).replace(',', '{,}') : `\\dfrac{${c.a}}{${c.n}}`;
        st.card = `$p(\\text{${c.say}}) = ${pTex}$`;
        paint();
        /** The world runs his answer: A's arc, then HIS arc after it — a gap or an overlap stays. */
        const run = (his) => {
          st.arcs = [{ p0: 0, p1: pA, cls: 'is-blue' }];
          paint();
          ctx.later(() => {
            st.arcs = [...st.arcs, { p0: pA, p1: Math.min(1, pA + his), cls: 'is-his' }];
            if (pA + his > 1) st.arcs.push({ p0: 0, p1: pA + his - 1, cls: 'is-over' });
            paint();
            ctx.sfx.tap?.();
          }, 400);
        };
        const miss = (say, family) => {
          ctx.sfx.bad();
          ctx.later(() => {
            ctx.say(say, 'bad');
            if (family) ctx.learn.miss(family, {});
            ctx.afterVoice(() => {
              k += 1;
              deal();
            }, 1800);
          }, 600);
          return { next: true };
        };
        const ok = () => {
          ctx.learn.ok('contraire', 'predict');
          ctx.later(() => {
            ctx.say(T.predOk, 'good');
            ctx.afterVoice(why, 900);
          }, 600);
        };
        askEstimate(
          ctx,
          sh,
          {
            q: T.eyeQ,
            id: `av-eye-${k}`,
            choices: [
              ['more', 'Plus de chances'],
              ['less', 'Moins de chances'],
            ],
          },
          () => {
            if (c.dec)
              askNumber(
                ctx,
                sh,
                {
                  q: T.pQ(c.say, c.not),
                  small: T.pSmall,
                  id: `av-pred-${k}`,
                  ev: ['contraire', 1 - c.dec],
                  judge: (v) => {
                    run(Math.max(0, v));
                    if (near(v + c.dec, 1)) return true;
                    return v + c.dec > 1 ? miss(T.pOver, 'sup-un') : miss(T.pShort, 'bord');
                  },
                },
                ok,
              );
            else
              askFrac(
                ctx,
                sh,
                {
                  q: T.pQ(c.say, c.not),
                  small: T.fallSmall,
                  id: `av-pred-${k}`,
                  ev: ['contraire', c.n - c.a],
                  judge: (a, b) => {
                    if (b > 0) run(a / b);
                    if (b === c.n && a === c.n - c.a) return true;
                    if (b !== c.n) return miss(T.pDen, 'denominateur');
                    return a + c.a > c.n ? miss(T.pOver, 'sup-un') : miss(T.pShort, 'bord');
                  },
                },
                ok,
              );
          },
        );
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'av-why', list: S.predWhy, key: 'contraire', form: 'explain' }, () => {
          st.card = '';
          st.arcs = [];
          paint();
          next();
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the ford at 0,9 — how many faces make him fall ──
    const reverse = (next) => {
      const { n, p } = S.reverse;
      ring(n);
      st.arcs = [];
      st.card = `$p(\\text{franchir}) = ${dec(p).replace(',', '{,}')}$`;
      st.formula = '';
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'av-reverse',
              key: 'contraire',
              form: 'reverse',
              ev: ['contraire', Math.round(n * (1 - p))],
              judge: (v) => {
                const k = Number.isInteger(v) && v >= 0 && v <= n ? v : 0;
                st.ring.grey = range(1, k);
                st.arcs = arcsOf(k, n);
                paint();
                if (near(v, n * (1 - p))) return true;
                return { say: T.reverseNo(fr(v), fr(Math.round((100 * (n - v)) / n) / 100)) };
              },
            },
            () => {
              st.card = '';
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 700);
            },
          ),
        300,
      );
    };

    // ── VARIER: « plus de 10 » — his contrary shown on the ring ──
    const trap = (next) => {
      ring(20, { blue: range(11, 20) });
      st.arcs = [];
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoiceShown(
            ctx,
            sh,
            { q: T.trapQ, id: 'av-trap', list: S.trap, key: 'contraire', form: 'decide' },
            (item) => {
              // HIS contrary turns grey; a face in neither is left hollow
              const his = item === S.trap[1] ? range(1, 9) : [10];
              st.ring.grey = his;
              st.ring.hollow = gapOf(20, range(11, 20), his);
              paint();
            },
            () => {
              st.ring.grey = range(1, 10);
              st.ring.hollow = [];
              st.arcs = arcsOf(10, 20);
              paint();
              ctx.say(T.trapOk, 'good');
              ctx.afterVoice(next, 700);
            },
          ),
        300,
      );
    };

    // ── VARIER: Noam's gems — 10 over 19 ──
    const noam = (next) => {
      const { n, rubies } = S.gems;
      st.noam = true;
      st.arcs = [];
      ring(n, {
        live: true,
        nums: false,
        gems: range(1, n).map((f) => ({ shown: false, kind: f <= rubies ? 'ruby' : f % 2 ? 'emerald' : 'sapphire' })),
      });
      st.formula = `$p(\\text{pas un rubis}) = \\dfrac{${rubies}}{${n - rubies}}$`;
      paint();
      ctx.say(T.noam);
      let asked = false;
      onToken = (f) => {
        ctx.touch?.();
        st.ring.gems[f - 1].shown = true;
        ctx.sfx.tap?.();
        paint();
        if (asked) return;
        asked = true;
        ctx.afterVoice(ask, 300);
      };
      // a gem tapped while Zéro still speaks already brings the question: the how-to must not cover it
      ctx.afterVoice(() => !asked && showGesture(ctx, sh, T.noamHow), 300);
      const ask = () =>
        askChoice(ctx, sh, { q: T.noamQ, id: 'av-noam', list: S.noamWhy, key: 'contraire', form: 'decide' }, () => {
          st.formula = '';
          st.ring.gems.forEach((g) => (g.shown = true));
          onToken = null;
          paint();
          askFrac(
            ctx,
            sh,
            {
              q: T.fixQ,
              small: T.fixSmall,
              id: 'av-fix',
              judge: (a, b) => {
                if (a === n - rubies && b === n) return true;
                return b !== n ? { say: T.fixDen, family: 'denominateur' } : { say: T.fixNum };
              },
            },
            () => {
              st.formula = `$p(\\text{pas un rubis}) = 1 - \\dfrac{${rubies}}{${n}} = \\dfrac{${n - rubies}}{${n}}$`;
              st.arcs = [
                { p0: 0, p1: rubies / n, cls: 'is-grey' },
                { p0: rubies / n, p1: 1, cls: 'is-blue' },
              ];
              paint();
              ctx.say(T.fixOk, 'good');
              ctx.afterVoice(() => {
                st.noam = false;
                paint();
                next();
              }, 700);
            },
          );
        });
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('contraire', 'write');
        ctx.windowOf('contraire', () => ctx.finish());
      });
    };

    paint();
    beats([bridge, dragon, dire, predict, reverse, trap, noam, ecrire]).start();
  },
};
