/**
 * « Le club d'agility » — place 1, « L'atelier des cales » (P1: name the hypotenuse, the adjacent side and the opposite
 * side — for THE angle looked at). The wooden wedge seen from the side, exact at 5 px a cm (80, 60, 100 cm); three rolls
 * of tape on the rack: he CARRIES a roll onto a side (it sticks or glides back with what is wrong with HIS side); he TIPS
 * the wedge about its right angle (its top corner dragged, magnetic at 0° or 90°, or the button): the tapes stay on the
 * wood, the slope's angle moves to the other corner, and he carries the TAGS to their new sides.
 * VIVRE (the tapes; the wedge tipped), DIRE, PRÉVOIR (a side tapped, the wedge tipped, the world lays the tape; five
 * cases, the last two with letters), VARIER (the reverse: on which side to lay the long wedge; the trap: the table whose
 * hypotenuse lies on the ground; Noé's tag kept for the other angle), ÉCRIRE, the window.
 */
import {
  LONG,
  ROLLS,
  TABLE,
  TAPE,
  WEDGE,
  atelierDecor,
  centroid,
  outside,
  roleOfSide,
  rolesOf,
  rollSvg,
  sideTargets,
  slopeAt,
  snapTip,
  tipAt,
  wedgePts,
  wedgeSvg,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  beats,
  carry,
  clearVerdict,
  dockButton,
  glideValue,
  scene,
  showGesture,
  slide,
  tap,
} from './common';

const SIDES = { AB: ['A', 'B'], BC: ['B', 'C'], AC: ['A', 'C'] };
/** A side as a small natural, for the evidence (kit2d sends naturals). */
const IDX = { AB: 1, BC: 2, AC: 3 };

export default {
  enter(ctx) {
    const T = ctx.story.talk.atelier;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: atelierDecor() });
    const { sh } = sc;
    const st = {
      view: 'wedge', // 'wedge' | 'long' | 'table'
      theta: 0,
      at: null, // the angle looked at (null: the slope's, by the tipping)
      letters: false,
      tapes: {}, // side → role
      tags: {}, // role → { side, state, live }
      roll: null, // the roll that answers his hand
      gone: {}, // role → its roll is used
      tipLive: false,
      tapLive: false,
      glow: null,
      flash: null,
      hint: false,
      formula: '',
      people: ['Mme Roche'],
      onDrop: null,
      onTip: null,
      onTap: null,
    };
    const geo = () => (st.view === 'long' ? LONG : WEDGE);
    const pts = () => (st.view === 'table' ? TABLE.pts : wedgePts(geo(), st.theta));
    const angleAt = () => st.at ?? slopeAt(st.theta);
    const roles = () => rolesOf('ABC', 'B', angleAt());
    const roleOf = (side) => roleOfSide(roles(), side);
    // what the walk reads (apps/web/e2e/agility-club.mjs)
    sh.view.agState = () => ({
      view: st.view,
      theta: st.theta,
      at: angleAt(),
      tapes: { ...st.tapes },
      tags: Object.fromEntries(Object.entries(st.tags).map(([r, t]) => [r, [t.side, t.state ?? '']])),
      roll: st.roll,
      tipLive: st.tipLive,
      tapLive: st.tapLive,
      glow: st.glow,
    });
    const tagPos = (role) => {
      const t = st.tags[role];
      const P = pts();
      const [a, b] = SIDES[t.side];
      return outside(P[a], P[b], centroid(P), 26);
    };

    const paint = () => {
      const P = pts();
      const tapes = Object.fromEntries(Object.entries(st.tapes).map(([s, r]) => [s, TAPE[r].color]));
      let things = wedgeSvg(P, {
        at: angleAt(),
        tapes,
        letters: st.letters,
        glow: st.glow,
        flash: st.flash,
        tags: st.tags,
        id: st.view,
      });
      if (st.hint && st.roll) {
        const [a, b] = SIDES.AC;
        const m = [(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2];
        const r = ROLLS[st.roll];
        things += `<path class="ag-hint" d="M${r[0]} ${r[1]} Q${(r[0] + m[0]) / 2} ${Math.min(r[1], m[1]) - 80} ${m[0]} ${m[1]}"/>`;
      }
      if (st.tipLive && st.view !== 'table') {
        const top = st.theta >= 45 ? P.A : P.C;
        things += `<g class="ag-tipgrip" data-ag-handle="tip" transform="translate(${top[0]} ${top[1]})"><circle r="26" class="ag-hit"/><circle r="13"/><path d="M-6 -2 a8 8 0 1 1 8 8" /></g>`;
      }
      things += who('Mme Roche', 66, 706, 0.55) + zeroSvg(150, 706, 0.72);
      for (const name of st.people) if (name !== 'Mme Roche') things += who(name, 890, 706, 0.55);
      sc.set('things', things);
      sc.set(
        'pieces',
        st.view === 'table' && !st.roll
          ? ''
          : Object.keys(ROLLS)
              .map((r) => rollSvg(r, ROLLS[r], { live: st.roll === r, gone: st.gone[r] }))
              .join(''),
      );
      sc.plate('formula', st.formula, 480, 34, 'ag-formula');
    };

    // ── the rolls and the tags: carried onto a side ──
    carry(ctx, sc, {
      radius: 34,
      piece: (id) => {
        if (id.startsWith('roll-')) {
          const r = id.slice(5);
          return st.roll === r
            ? { at: ROLLS[r], svg: (x, y) => rollSvg(r, [x, y], { live: true, piece: false }) }
            : null;
        }
        if (id.startsWith('tag-')) {
          const r = id.slice(4);
          if (!st.tags[r]?.live) return null;
          const at = tagPos(r);
          return {
            at,
            svg: (x, y) =>
              `<g class="ag-tag is-${r} is-live" transform="translate(${x} ${y})"><rect x="-50" y="-15" width="100" height="30" rx="9"/><text x="0" y="6" text-anchor="middle">${TAPE[r].tag}</text></g>`,
          };
        }
        return null;
      },
      targets: () => sideTargets(pts()),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        st.hint = false;
        return st.onDrop?.(id, slot.side) ?? false;
      },
      click: (id) => {
        if (id.startsWith('roll-')) showGesture(ctx, sh, T.rollQ, T.rollHow);
      },
    });

    // ── the wedge tipped by its top corner, about its right angle ──
    const tipTo = (to, done) => {
      ctx.sfx.whoosh?.();
      glideValue(
        ctx,
        st.theta,
        to,
        (v) => {
          st.theta = v;
          paint();
        },
        () => {
          st.theta = to;
          ctx.sfx.bump?.();
          paint();
          done?.();
        },
        { n: 12, ms: 36 },
      );
    };
    slide(ctx, sc, {
      live: (id) => id === 'tip' && st.tipLive,
      move: (id, at) => {
        st.theta = tipAt(geo().B, at);
        paint();
      },
      end: () => {
        const to = snapTip(st.theta);
        tipTo(to, () => st.onTip?.(to));
      },
    });
    const tipButton = () => [
      T.tipBtn,
      'ag-tip',
      () => {
        if (!st.tipLive) return;
        const to = st.theta >= 45 ? 0 : 90;
        tipTo(to, () => st.onTip?.(to));
      },
    ];
    // ── a side tapped (the prediction) ──
    tap(ctx, sc, 'side', (side) => {
      if (!st.tapLive) return;
      ctx.touch?.();
      st.onTap?.(side);
    });

    /** Why a side does not hold the role `want` for the slope's angle (the role it holds: `got`). */
    const C = (r) => r[0].toUpperCase() + r.slice(1);
    const whyNot = (want, got) => T[`why${C(want)}${C(got)}`];

    /** A roll laid onto its side: the roll's role (for the current angle) must be the side's. */
    const layRoll = (role, then) => {
      st.roll = role;
      paint();
      st.onDrop = (id, side) => {
        if (id !== `roll-${role}`) return false;
        const got = roleOf(side);
        if (got !== role) {
          ctx.sfx.bad();
          ctx.say(whyNot(role, got), 'bad');
          ctx.learn.miss(role === 'hyp' ? 'hypotenuse' : 'roles', {});
          return false;
        }
        st.tapes[side] = role;
        st.tags[role] = { side };
        st.gone[role] = true;
        st.roll = null;
        ctx.sfx.good();
        paint();
        then(side);
        return true;
      };
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTapes, done: k > 0 },
          { text: T.goalTip, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the three tapes ──
    const live1 = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.blue);
        st.hint = true;
        showGesture(ctx, sh, T.rollQ, T.rollHow);
        layRoll('hyp', () => {
          ctx.say(T.blueOk, 'good');
          ctx.afterVoice(() => {
            ctx.say(T.green);
            showGesture(ctx, sh, T.rollQ, T.rollHow);
            layRoll('adj', () => {
              ctx.say(T.greenOk, 'good');
              ctx.afterVoice(() => {
                ctx.say(T.orange);
                showGesture(ctx, sh, T.rollQ, T.rollHow);
                layRoll('opp', () => {
                  ctx.say(T.orangeOk, 'good');
                  goals(1);
                  ctx.afterVoice(next, 700);
                });
              }, 300);
            });
          }, 300);
        });
      }, 300);
    };

    // ── VIVRE 2: the wedge tipped onto its upright; the tags carried to their new sides ──
    const live2 = (next) => {
      st.people = ['Mme Roche', 'Lina'];
      paint();
      ctx.say(T.lina);
      ctx.afterVoice(() => {
        st.tipLive = true;
        paint();
        dockButton(ctx, sh, T.tipQ, T.tipHow, [tipButton()]);
        st.onTip = (to) => {
          if (to !== 90) return;
          st.tipLive = false;
          st.onTip = null;
          paint();
          ctx.say(T.tipped);
          ctx.afterVoice(() => {
            for (const r of Object.keys(st.tags)) st.tags[r].live = true;
            paint();
            showGesture(ctx, sh, T.tagQ, T.tagHow);
            st.onDrop = (id, side) => {
              const role = id.slice(4);
              if (role === 'hyp') {
                ctx.sfx.bad();
                ctx.say(T.hypStays, 'bad');
                return false;
              }
              const got = roleOf(side);
              st.tags[role] = { side, live: true, state: got === role ? 'ok' : 'no' };
              paint();
              if (got !== role) {
                ctx.sfx.bad();
                ctx.say(whyNot(role, got), 'bad');
                ctx.learn.miss('roles', {});
                return true;
              }
              ctx.sfx.good();
              if (st.tags.adj.state === 'ok' && st.tags.opp.state === 'ok') {
                for (const r of Object.keys(st.tags)) st.tags[r].live = false;
                paint();
                ctx.say(T.tagsOk, 'good');
                goals(2);
                ctx.afterVoice(next, 900);
              }
              return true;
            };
          }, 300);
        };
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.onDrop = null;
      askChoice(ctx, sh, { q: T.dire1Q, id: 'at-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'at-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: a side tapped before the wedge moves; the world lays the tape where it belongs ──
    const predict = (next) => {
      let k = 0;
      const cases = S.predict;
      const deal = () => {
        const c = cases[k];
        st.view = c.wedge === 'long' ? 'long' : 'wedge';
        st.theta = c.from;
        st.at = c.at ?? null;
        st.letters = Boolean(c.letters);
        st.tapes = {};
        st.tags = {};
        st.gone = {};
        st.glow = null;
        st.flash = null;
        st.people = ['Mme Roche', 'Rayan'];
        st.formula = c.at ? `$\\widehat{${c.at === 'A' ? 'BAC' : 'ACB'}}$` : '';
        st.tapLive = true;
        paint();
        showGesture(ctx, sh, T[`pred${k}Q`], T.predHow);
        st.onTap = (side) => {
          st.tapLive = false;
          st.glow = side;
          paint();
          const after = () => {
            const right = roles()[c.ask];
            st.tapes[right] = c.ask;
            const ok = side === right;
            if (ok) st.glow = null;
            else st.flash = side;
            ctx.sfx[ok ? 'good' : 'bad']();
            paint();
            if (k === 0) ctx.evidence(true, KEY, IDX[right], IDX[side]);
            if (ok) {
              if (k === 0) ctx.learn.ok(KEY, 'predict');
              ctx.say(T.predOk, 'good');
            } else {
              ctx.learn.miss('roles', {});
              ctx.say(whyNot(c.ask, roleOf(side)), 'bad');
            }
            ctx.afterVoice(() => {
              k += 1;
              if (k < cases.length) deal();
              else next();
            }, 1400);
          };
          if (c.to !== c.from) tipTo(c.to, () => ctx.later(after, 300));
          else ctx.later(after, 400);
        };
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — which side the long wedge lies on ──
    const reverse = (next) => {
      st.view = 'long';
      st.theta = 90;
      st.at = null;
      st.letters = false;
      st.tapes = {};
      st.tags = {};
      st.glow = null;
      st.flash = null;
      st.formula = '';
      st.people = ['Mme Roche', 'Lina'];
      st.tipLive = true;
      paint();
      ctx.say(T.reverse);
      st.onTip = null;
      ctx.afterVoice(() => {
        dockButton(ctx, sh, T.reverseQ, T.tipHow, [
          tipButton(),
          [
            T.readyBtn,
            'ag-ready',
            () => {
              clearVerdict(ctx);
              if (st.theta < 45) {
                st.tipLive = false;
                st.tapes.BC = 'opp';
                paint();
                ctx.sfx.good();
                ctx.learn.ok(KEY, 'reverse');
                ctx.say(T.reverseOk, 'good');
                ctx.afterVoice(next, 900);
              } else {
                ctx.sfx.bad();
                ctx.learn.miss('roles', {});
                ctx.say(T.reverseNo, 'bad');
              }
            },
            'k2-btn--go',
          ],
        ]);
      }, 300);
    };

    // ── VARIER: the trap — the hypotenuse on the ground ──
    const trap = (next) => {
      st.view = 'table';
      st.theta = 0;
      st.at = 'A';
      st.tipLive = false;
      st.tapes = {};
      st.tags = {};
      st.gone = {};
      st.roll = null;
      st.people = ['Mme Roche', 'Rayan'];
      paint();
      ctx.say(T.table);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.tableQ, id: 'at-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
            ctx.say(T.tableOk, 'good');
            ctx.afterVoice(() => {
              showGesture(ctx, sh, T.tableTapeQ, T.rollHow);
              layRoll('hyp', () => {
                ctx.say(T.tableTaped, 'good');
                ctx.afterVoice(next, 800);
              });
            }, 300);
          }),
        300,
      );
    };

    // ── VARIER: Noé's tag kept for the other angle ──
    const noe = (next) => {
      st.view = 'wedge';
      st.theta = 0;
      st.at = 'C';
      st.letters = true;
      st.tapes = {};
      st.gone = {};
      st.roll = null;
      st.tags = { adj: { side: 'AB' } };
      st.formula = '$\\widehat{ACB}$';
      st.people = ['Mme Roche', 'Noé'];
      paint();
      ctx.say(T.noe);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.noeQ, id: 'at-noe', list: S.noeList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.noeOk, 'good');
            ctx.afterVoice(() => {
              st.tags.adj.live = true;
              paint();
              showGesture(ctx, sh, T.noeTagQ, T.tagHow);
              st.onDrop = (id, side) => {
                if (id !== 'tag-adj') return false;
                if (side === 'BC') {
                  st.tags.adj = { side, state: 'ok' };
                  ctx.sfx.good();
                  paint();
                  ctx.say(T.noeFixed, 'good');
                  ctx.afterVoice(next, 900);
                  return true;
                }
                st.tags.adj = { side, state: 'no', live: true };
                ctx.sfx.bad();
                paint();
                ctx.say(side === 'AC' ? T.noeAC : T.noeAB, 'bad');
                return true;
              };
            }, 300);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.onDrop = null;
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, trap, noe, ecrire]).start();
  },
};
