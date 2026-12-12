/**
 * « La chocolaterie » — place 4, « La vitrine » (P4: the volume of an assembly, of a carved solid). The shop's counter
 * under the empty window; each piece has its custom mould, and the copper pot pours exactly the volume HE typed into it.
 * VIVRE: he stacks the cone on the tower's cylinder, types the total (44π): the pot pours his number — 40π stops at the
 * joint, the right total fills to the tip; the bite (6,75π); the praline pot — he presses a cone cutter into a full
 * cylinder, the hollow is taken away (64π); the truffle block — four dome cutters, 192 − 9π ≈ 163,7. DIRE, PRÉVOIR (the
 * pion against the tower, then a volume typed and poured; a new piece after a miss), VARIER (the reverse: the tower's
 * cylinder stretched to hold 56π; the box's air 162 − 27π; Théo's cup), ÉCRIRE, the window.
 */
import {
  COUNTER,
  kCone,
  kCyl,
  kDome,
  label,
  potSvg,
  pourSvg,
  roomDecor,
  round,
  segSvg,
  stackH,
  stackK,
  stackSvg,
  texN,
  who,
  windowSvg,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  gestureWithButton,
  glideValue,
  scene,
  showGesture,
  slide,
} from './common';

const same = (a, b) => Math.abs(a - b) < 1e-9;
const { k: K, base: BASE, mould: MX, pot: PX } = COUNTER;
const LEFT = 150; // the piece on the counter
const SIDE = 330; // the part waiting beside it

export default {
  enter(ctx) {
    const T = ctx.story.talk.vitrine;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const PIECES = ctx.story.pieces;
    const sc = scene(ctx, { id: ctx.place.id, art: roomDecor(600, '#fbf6ee', '#efe3d3') });
    const { sh } = sc;
    const st = {
      done: [], // the pieces in the window
      piece: null, // the stack on the counter
      part: null, // { seg, to: 'top' } waiting beside it, carried onto its top
      partLive: false,
      mould: null, // the custom mould's stack
      v: 0, // the chocolate poured into it (cm³)
      moulds: null, // [{ stack, x, v }] two moulds side by side (the estimate)
      punches: 0,
      punchLive: false,
      handle: null, // the reverse: the cylinder's height (cm)
      handleLive: false,
      box: false,
      person: 'Mme Roux',
      potLive: false,
      formula: '',
      onPart: null,
      onHandle: null,
      field: null,
    };
    sh.view.cwState = () => ({
      v: round(st.v, 4),
      piece: st.piece?.map((s) => s.kind),
      punches: st.punches,
      handle: st.handle,
    });

    const paint = () => {
      let things = windowSvg(st.done);
      things += `<rect x="0" y="${BASE}" width="960" height="22" fill="#e2cfb6"/>`;
      if (st.piece) things += stackSvg(st.piece, LEFT, BASE, K).svg;
      if (st.box) {
        things += stackSvg([{ kind: 'pave', w: 9, d: 6, h: 3 }], LEFT, BASE, K, 'cw-boxside').svg;
        for (let i = 0; i < 3; i += 1) things += segSvg({ kind: 'ball', r: 1.5 }, LEFT - 60 + i * 60, BASE, K).svg;
      }
      if (st.mould) things += pourSvg(st.mould, MX, BASE, K, st.v, { id: 'm' });
      if (st.moulds)
        st.moulds.forEach(
          (m, i) =>
            (things +=
              pourSvg(m.stack, m.x, BASE, K, m.v, { id: `m${i}`, spill: false }) +
              label(m.x, BASE - stackH(m.stack) * K - 14, m.name, { size: 15 })),
        );
      if (st.handle !== null) {
        const tower = [
          { kind: 'cyl', r: S.newTower.r, h: st.handle },
          { kind: 'cone', r: S.newTower.r, h: S.newTower.cone },
        ];
        things += pourSvg(tower, MX, BASE, K, st.v, { id: 'tower' });
        const y = BASE - st.handle * K;
        things += `<g class="cw-grip ${st.handleLive ? 'is-live' : ''}" data-cw-handle="top"><rect x="${MX - 90}" y="${y - 18}" width="180" height="36" fill="transparent"/><path d="M${MX + 54} ${y}h34M${MX + 71} ${y - 14}l-10 10h20zM${MX + 71} ${y + 14}l-10 -10h20z"/></g>${label(MX + 96, y + 6, `${String(st.handle).replace('.', ',')} cm`, { size: 16, anchor: 'start' })}`;
      }
      things += potSvg(PX, BASE, st.potLive);
      things += zeroSvg(450, 708, 0.6);
      if (st.person) things += who(st.person, 912, 708, 0.48);
      sc.set('things', things);
      let pieces = '';
      if (st.part) {
        const at = partAt();
        pieces += `<g data-cw-piece="part" class="${st.partLive ? 'is-live' : ''}">${segSvg(st.part.seg, at[0], at[1] + (segH2(st.part.seg) * K) / 2, K, st.part.cls ?? 'cw-choc').svg}<rect x="${at[0] - 70}" y="${at[1] - 60}" width="140" height="120" fill="transparent"/></g>`;
      }
      if (st.punchLive) pieces += label(SIDE, BASE + 18, `logements : ${st.punches}`, { size: 16 });
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'cw-formula');
    };
    const segH2 = (s) => stackH([s]);
    const partAt = () => [SIDE, BASE - (segH2(st.part.seg) * K) / 2];
    const topOf = () => [LEFT, BASE - stackH(st.piece) * K];

    /** The pot pours `V` cm³ into the custom mould (the chocolate glides up), then `done`. */
    const pour = (V, done) => {
      ctx.sfx.whoosh?.();
      st.potLive = true;
      glideValue(
        ctx,
        0,
        V,
        (x) => {
          st.v = x;
          paint();
        },
        () => {
          st.v = V;
          st.potLive = false;
          paint();
          done?.();
        },
        { n: 16, ms: 50 },
      );
    };

    // ── the carry: a part onto the piece's top (a cone, a dome, a cutter) ──
    carry(ctx, sc, {
      radius: 110,
      piece: (id) =>
        id === 'part' && st.partLive
          ? {
              at: partAt(),
              svg: (x, y) => segSvg(st.part.seg, x, y + (segH2(st.part.seg) * K) / 2, K, st.part.cls ?? 'cw-choc').svg,
            }
          : null,
      targets: () => [{ c: [topOf()[0], topOf()[1] - 20] }],
      drop: () => {
        ctx.touch?.();
        st.onPart?.();
        return true;
      },
      click: () => {
        ctx.touch?.();
        st.onPart?.();
      },
    });
    // ── the reverse: the top of the tower's cylinder slid (every 0,5 cm) ──
    slide(ctx, sc, {
      live: (id) => id === 'top' && st.handleLive,
      zone: (at) => (st.handleLive && Math.abs(at[0] - MX) < 110 && at[1] > 340 && at[1] < BASE ? 'top' : null),
      move: (id, at) => {
        const h = Math.max(1, Math.min(14, Math.round(((BASE - at[1]) / K) * 2) / 2));
        if (h === st.handle) return;
        st.handle = h;
        st.v = 0;
        if (st.field?.input) st.field.input.value = String(h).replace('.', ',');
        paint();
      },
      end: () => {
        if (!st.handleLive) return;
        clearVerdict(ctx);
        st.onHandle?.(st.handle);
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalStack, done: k > 0 },
          { text: T.goalCarve, done: k > 1 },
        ],
        ctx.place.name,
      );

    /** The total typed (the number in front of π) and poured into the piece's mould → then(). */
    const total = ({ id, stack, wrongs = [], form = 'explain', ev = null }, then) => {
      const right = stackK(stack).k;
      st.mould = stack;
      st.v = 0;
      paint();
      askNumber(
        ctx,
        sh,
        {
          q: T.totalQ,
          small: T.totalSmall,
          id,
          key: KEY,
          form,
          ev,
          judge: (v) => {
            ctx.say(T.pours);
            pour(Math.max(0, v) * Math.PI);
            if (same(v, right)) return true;
            for (const [w, say, family] of wrongs) if (same(v, w)) return { say, family };
            return { say: T.pourNo(v, v > right) };
          },
        },
        // the pour's sentence is heard to its end before the verdict of the full mould
        () => ctx.afterVoice(() => then(right), 900),
      );
    };
    /** A part carried onto the piece's top → then(). */
    const stackOn = (q, then) => {
      st.partLive = true;
      paint();
      showGesture(ctx, sh, q, T.stackHow);
      st.onPart = () => {
        st.onPart = null;
        st.partLive = false;
        st.piece = [...st.piece, st.part.seg];
        st.part = null;
        ctx.sfx.good();
        paint();
        then();
      };
    };

    // ── VIVRE 1: the tower and the bite, stacked ──
    const live1 = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.roux);
        ctx.afterVoice(() => {
          const [r, h] = S.tour.cyl;
          const [cr, ch] = S.tour.cone;
          st.piece = [{ kind: 'cyl', r, h }];
          st.part = { seg: { kind: 'cone', r: cr, h: ch } };
          paint();
          ctx.say(T.tour);
          ctx.afterVoice(
            () =>
              stackOn(T.stackQ, () =>
                total(
                  {
                    id: 'vi-tour',
                    stack: PIECES.tour,
                    wrongs: [
                      [kCyl(r, h), T.tour40],
                      [kCyl(r, h) - kCone(cr, ch), T.tour36],
                    ],
                  },
                  (k) => {
                    st.formula = `$${texN(kCyl(r, h))}\\pi + ${texN(kCone(cr, ch))}\\pi = ${texN(k)}\\pi$`;
                    ctx.say(T.flush, 'good');
                    st.done = [PIECES.tour];
                    paint();
                    ctx.afterVoice(() => bite(next), 600);
                  },
                ),
              ),
            200,
          );
        }, 200);
      }, 200);
    };
    const bite = (next) => {
      const [r, h] = S.bouchee.cyl;
      st.piece = [{ kind: 'cyl', r, h }];
      st.part = { seg: { kind: 'dome', r: S.bouchee.dome } };
      st.mould = null;
      st.formula = '';
      paint();
      ctx.say(T.bouchee);
      ctx.afterVoice(
        () =>
          stackOn(T.stackDomeQ, () =>
            total({ id: 'vi-bouchee', stack: PIECES.bouchee }, (k) => {
              st.formula = `$${texN(kCyl(r, h))}\\pi + ${texN(kDome(S.bouchee.dome))}\\pi = ${texN(k)}\\pi$`;
              ctx.say(T.flush, 'good');
              st.done = [PIECES.tour, PIECES.bouchee];
              goals(1);
              paint();
              ctx.afterVoice(next, 600);
            }),
          ),
        200,
      );
    };

    // ── VIVRE 2: the praline pot pressed, the truffle block punched ──
    const live2 = (next) => {
      const [r, h] = S.pot.cyl;
      const [cr, ch] = S.pot.cone;
      st.piece = [{ kind: 'cyl', r, h }];
      st.part = { seg: { kind: 'coneDown', r: cr, h: ch }, cls: 'cw-cutter' };
      st.mould = null;
      st.v = 0;
      st.formula = '';
      paint();
      ctx.say(T.pot);
      ctx.afterVoice(() => {
        st.partLive = true;
        paint();
        showGesture(ctx, sh, T.pressQ, T.pressHow);
        st.onPart = () => {
          st.onPart = null;
          st.partLive = false;
          st.part = null;
          ctx.sfx.tap?.();
          paint();
          gestureWithButton(ctx, sh, T.pressQ, '', T.pressBtn, 'vi-press', (btn) => {
            btn.disabled = true;
            st.piece = PIECES.pot;
            ctx.sfx.whoosh?.();
            paint();
            ctx.say(T.pressed, 'good');
            ctx.afterVoice(
              () =>
                total(
                  {
                    id: 'vi-pot',
                    stack: PIECES.pot,
                    wrongs: [
                      [kCyl(r, h) + kCone(cr, ch), T.pot128, 'creux-ajoute'],
                      [kCyl(r, h), T.pot96, 'creux-ajoute'],
                    ],
                  },
                  (k) => {
                    st.formula = `$${texN(kCyl(r, h))}\\pi - ${texN(kCone(cr, ch))}\\pi = ${texN(k)}\\pi$`;
                    ctx.say(T.potOk, 'good');
                    st.done = [PIECES.tour, PIECES.bouchee, PIECES.pot];
                    paint();
                    ctx.afterVoice(() => block(next), 600);
                  },
                ),
              200,
            );
          });
        };
      }, 200);
    };
    const blockStack = (n) => {
      const [w, d, h] = S.bloc.pave;
      return [
        { kind: 'pave', w, d, h, ...(n ? { hole: { kind: 'domeDown', r: S.bloc.r, from: h - S.bloc.r, n } } : {}) },
      ];
    };
    const block = (next) => {
      st.piece = blockStack(0);
      st.part = { seg: { kind: 'domeDown', r: S.bloc.r }, cls: 'cw-cutter' };
      st.mould = null;
      st.v = 0;
      st.punches = 0;
      st.formula = '';
      paint();
      ctx.say(T.bloc);
      ctx.afterVoice(() => {
        st.partLive = true;
        st.punchLive = true;
        paint();
        showGesture(ctx, sh, T.punchQ, T.punchHow);
        const punch = () => {
          st.punches += 1;
          st.piece = blockStack(st.punches);
          ctx.sfx.tap?.();
          if (st.punches < S.bloc.domes) {
            st.partLive = true;
            st.onPart = punch;
            paint();
            return;
          }
          st.partLive = false;
          st.part = null;
          st.onPart = null;
          paint();
          ctx.say(T.punched, 'good');
          ctx.afterVoice(() => blockCount(next), 300);
        };
        st.onPart = punch;
      }, 200);
    };
    const blockCount = (next) => {
      const pave = S.bloc.pave.reduce((a, b) => a * b, 1);
      const k = round(S.bloc.domes * kDome(S.bloc.r));
      const right = round(pave - k * Math.PI, 1);
      askNumber(
        ctx,
        sh,
        {
          q: T.blocPiQ,
          small: T.totalSmall,
          id: 'vi-bloc-pi',
          key: KEY,
          form: 'explain',
          judge: (v) =>
            same(v, k) ? true : { say: T.blocPiNo(v), family: same(v, kDome(S.bloc.r)) ? 'demi' : undefined },
        },
        () => {
          st.formula = `$${pave} - ${texN(k)}\\pi$`;
          paint();
          st.mould = blockStack(S.bloc.domes);
          st.v = 0;
          paint();
          askNumber(
            ctx,
            sh,
            {
              q: T.blocQ,
              small: T.blocSmall,
              id: 'vi-bloc',
              unit: 'cm³',
              key: KEY,
              form: 'trap',
              ev: [KEY, right],
              judge: (v) => {
                pour(Math.max(0, v));
                if (Math.abs(v - right) < 1e-6) return true;
                if (same(v, pave - k)) return { say: T.bloc183, family: 'pi-partout' };
                if (same(v, pave)) return { say: T.bloc192, family: 'creux-ajoute' };
                return { say: T.blocNo(v, v > right) };
              },
            },
            () =>
              ctx.later(() => {
                st.formula = `$${pave} - ${texN(k)}\\pi \\approx ${texN(right)} \\text{ cm}^3$`;
                st.done = [PIECES.tour, PIECES.bouchee, PIECES.pot, blockStack(S.bloc.domes)];
                paint();
                ctx.say(T.blocOk, 'good');
                goals(2);
                ctx.afterVoice(next, 900);
              }, 900),
          );
        },
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.piece = PIECES.pot;
      st.mould = null;
      st.punchLive = false;
      st.formula = '';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'vi-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.piece = blockStack(S.bloc.domes);
          st.formula = `$192 - 9\\pi$`;
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'vi-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 400);
      });
    };

    // ── PRÉVOIR: the pion against the tower, then volumes typed and poured; a new piece after a miss ──
    const predict = (next) => {
      st.piece = null;
      st.formula = '';
      paint();
      ctx.say(T.predict);
      ctx.afterVoice(
        () =>
          askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: 'vi-est' }, () => {
            st.moulds = [
              { stack: PIECES.tour, x: 470, v: 0, name: 'la tour' },
              { stack: PIECES.pion, x: 650, v: 0, name: 'le pion' },
            ];
            ctx.say(T.sideBySide);
            const tour = stackK(PIECES.tour).k * Math.PI;
            const pion = stackK(PIECES.pion).k * Math.PI;
            glideValue(
              ctx,
              0,
              tour,
              (x) => {
                st.moulds[0].v = x;
                st.moulds[1].v = Math.min(x, pion);
                paint();
              },
              () => ctx.afterVoice(deal, 900),
              { n: 20, ms: 60 },
            );
          }),
        300,
      );
      let n = 0;
      const deal = () => {
        st.moulds = null;
        const id = S.cases[n % S.cases.length];
        const stack = PIECES[id];
        const { k, c } = stackK(stack);
        const pi = k !== 0;
        const right = pi ? k : c;
        st.piece = stack;
        st.mould = stack;
        st.v = 0;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(NAMES[id], pi),
            small: T.predictSmall(pi),
            id: `vi-pred-${n}`,
            unit: pi ? '' : 'cm³',
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              pour(Math.max(0, pi ? v * Math.PI : v));
              if (same(v, right)) {
                ctx.later(() => ctx.afterVoice(next, 900), 1100);
                return true;
              }
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    n += 1;
                    deal();
                  }, 1500),
                1100,
              );
              return { say: T.predNo(v), next: true };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
    };

    // ── VARIER: the reverse — the new tower's cylinder stretched to hold 56π ──
    const reverse = (next) => {
      const { k, r, cone } = S.newTower;
      st.piece = null;
      st.mould = null;
      st.handle = 5;
      st.v = 0;
      st.formula = `$${texN(k)}\\pi \\text{ cm}^3$`;
      paint();
      ctx.say(T.reverse);
      let over = false;
      const judge = (h) => {
        st.handle = h;
        st.v = 0;
        paint();
        pour(k * Math.PI);
        if (same(h, S.newTower.h)) return true;
        const right = round((k - kCone(r, cone)) / (r * r));
        return { say: h > right ? T.reverseOver(h) : T.reverseUnder(h) };
      };
      const finish = () => {
        if (over) return;
        over = true;
        st.handleLive = false;
        st.field = null;
        ctx.later(() => {
          paint();
          ctx.say(T.reverseOk, 'good');
          ctx.afterVoice(next, 900);
        }, 900);
      };
      ctx.afterVoice(() => {
        st.handleLive = true;
        paint();
        const box = askNumber(
          ctx,
          sh,
          {
            q: T.reverseQ,
            small: T.reverseHow,
            id: 'vi-reverse',
            label: T.reverseField,
            unit: 'cm',
            key: KEY,
            form: 'reverse',
            judge: (h) => {
              if (h < 1 || h > 14) return { say: T.reverseUnder(h) };
              const j = judge(h);
              if (j === true) {
                over = true;
                st.handleLive = false;
                ctx.later(() => {
                  ctx.say(T.reverseOk, 'good');
                  ctx.afterVoice(next, 900);
                }, 900);
              }
              return j;
            },
          },
          () => {},
        );
        st.field = box.field;
        st.onHandle = (h) => {
          const j = judge(h);
          if (j !== true) {
            ctx.sfx.bad();
            ctx.say(j.say, 'bad');
            return;
          }
          box.field.lock?.(true);
          box.go.disabled = true;
          ctx.sfx.good();
          ctx.learn.ok(KEY, 'reverse');
          finish();
        };
      }, 300);
    };

    // ── VARIER: the box's air ──
    const coffret = (next) => {
      st.handle = null;
      st.v = 0;
      st.mould = null;
      st.box = true;
      const box = S.coffret.box.reduce((a, b) => a * b, 1);
      const k = round(S.coffret.n * (4 / 3) * S.coffret.r ** 3);
      const right = round(box - k * Math.PI, 1);
      st.formula = '';
      paint();
      ctx.say(T.coffret);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.coffretQ,
              small: T.coffretSmall,
              id: 'vi-coffret',
              unit: 'cm³',
              key: KEY,
              form: 'trap',
              ev: [KEY, right],
              judge: (v) => {
                if (Math.abs(v - right) < 1e-6) return true;
                if (same(v, round(box + k * Math.PI, 1))) return { say: T.coffretAdd, family: 'air' };
                if (same(v, box)) return { say: T.coffret162, family: 'air' };
                if (same(v, round(k * Math.PI, 1))) return { say: T.coffretTruffles, family: 'air' };
                return { say: T.coffretNo(v) };
              },
            },
            () => {
              st.formula = `$${box} - ${texN(k)}\\pi \\approx ${texN(right)} \\text{ cm}^3$`;
              paint();
              ctx.say(T.coffretOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: Théo's cup ──
    const theo = (next) => {
      st.box = false;
      st.person = 'Théo';
      const [r, h] = S.coupelle.cyl;
      const [cr, ch] = S.coupelle.cone;
      const cup = [{ kind: 'cyl', r, h, hole: { kind: 'coneDown', r: cr, h: ch, from: 0 } }];
      st.piece = cup;
      st.mould = cup;
      st.v = S.coupelle.wrong * Math.PI;
      st.formula = '';
      paint();
      ctx.say(T.theo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.theoQ, id: 'vi-theo', list: S.theoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.theoOk, 'good');
            ctx.afterVoice(
              () =>
                total(
                  {
                    id: 'vi-theo-fix',
                    stack: cup,
                    form: 'decide',
                    wrongs: [[S.coupelle.wrong, T.pourNo(S.coupelle.wrong, true), 'creux-ajoute']],
                  },
                  (k) => {
                    st.formula = `$${texN(kCyl(r, h))}\\pi - ${texN(kCone(cr, ch))}\\pi = ${texN(k)}\\pi$`;
                    paint();
                    ctx.say(T.flush, 'good');
                    ctx.afterVoice(next, 900);
                  },
                ),
              300,
            );
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.person = null;
      st.piece = null;
      st.mould = null;
      st.formula = '';
      paint();
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, coffret, theo, ecrire]).start();
  },
};

/** The pieces' names as the console says them. */
const NAMES = { pion: 'Le pion', lanterne: 'La lanterne', dragee: 'La dragée' };
