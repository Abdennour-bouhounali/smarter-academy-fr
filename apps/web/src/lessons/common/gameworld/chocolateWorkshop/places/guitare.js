/**
 * « La chocolaterie » — place 3, « La guitare » (P3: decompose a piece into known solids). The chocolate guitar's wire
 * across a frame, the piece on a turntable, the shelf of six moulds (boule, demi-boule, cylindre, cône, pavé droit,
 * pyramide). VIVRE: he slides the wire (every 0,5 cm) and cuts; at a joint the parts fall apart and he carries each into
 * its mould (a wrong mould shows the gap: a cone in the cylinder's mould leaves room); off a joint the top part keeps two
 * shapes glued and the parts join again. The tower, the bite, the little house; the keep (two cuts) and the praline
 * pot, whose dashed hollow he lifts out. DIRE, PRÉVOIR (a mould laid on each part before the cut, the cut runs; a new
 * piece after a miss), VARIER (the reverse: a dragée assembled from three parts; the beaker that fits no mould; Théo's
 * ball), ÉCRIRE, the window.
 */
import {
  GUITAR,
  SHELF,
  SHELF_NAMES,
  SHELF_SHAPE,
  cellOf,
  cutStack,
  jointsOf,
  label,
  mouldOf,
  roomDecor,
  segH,
  segSvg,
  shelfSvg,
  stackH,
  stackSvg,
  turntableSvg,
  who,
  wireAt,
  wireSvg,
  wireY,
  zeroSvg,
} from '../field';
import { askChoice, beats, carry, gestureWithButton, scene, showGesture, slide, tap } from './common';

const { k: K, cx: CX, base: BASE } = GUITAR;
/** The x of each part on the table: one in the middle, two side by side. */
const xsOf = (n) => (n === 1 ? [CX] : n === 2 ? [190, 410] : [180, 300, 420]);

export default {
  enter(ctx) {
    const T = ctx.story.talk.guitare;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const PIECES = ctx.story.pieces;
    const sc = scene(ctx, { id: ctx.place.id, art: roomDecor(660) });
    const { sh } = sc;
    const st = {
      parts: [], // [{ stack, sort: true when it goes to the shelf now }]
      wire: null, // the wire's height (cm) on the part in the middle, null: no wire
      wireLive: false,
      lifted: null, // a cut off a joint: the wire's height, the top part lifted a little
      sortLive: false,
      sel: null, // a part or an icon chosen by a click (mouse-only), waiting for its target
      named: [],
      fitted: {},
      misfit: null,
      icons: false,
      guess: [], // the prediction: the mould laid on each segment
      hole: false, // the pot's hollow, lifted out by hand
      halves: null, // the reverse: { top, bottom } placed
      person: 'Malo',
      formula: '',
      onCut: null,
      onSort: null,
      onIcon: null,
      onHalf: null,
    };
    sh.view.cwState = () => ({
      wire: st.wire,
      parts: st.parts.map((p) => p.stack.map((s) => s.kind).join('+')),
      fitted: Object.keys(st.fitted),
      guess: st.guess.slice(),
    });

    /** The y of each segment's middle for the stack standing in the middle. */
    const midsOf = (stack) => {
      let z = 0;
      return stack.map((s) => {
        const h = segH(s);
        const m = BASE - (z + h / 2) * K;
        z += h;
        return m;
      });
    };
    const paint = () => {
      let things = turntableSvg();
      things += zeroSvg(34, 700, 0.58);
      if (st.person) things += who(st.person, 84, 700, 0.46);
      things += shelfSvg({
        named: st.named,
        fitted: st.fitted,
        misfit: st.misfit,
        live: st.sortLive || st.icons,
        icons: false,
      });
      sc.set('things', things);
      let pieces = '';
      const xs = xsOf(st.parts.length);
      st.parts.forEach((p, i) => {
        const live = st.sortLive && p.sort;
        if (st.lifted !== null && st.parts.length === 1) {
          // a cut off a joint: the part above the wire lifted 26 px, the two still one shape each
          const y = wireY(st.lifted);
          pieces += `<defs><clipPath id="cw-low"><rect x="0" y="${y}" width="560" height="${BASE - y + 30}"/></clipPath><clipPath id="cw-high"><rect x="0" y="0" width="560" height="${y}"/></clipPath></defs>`;
          pieces += `<g clip-path="url(#cw-low)">${stackSvg(p.stack, CX, BASE, K).svg}</g><g transform="translate(0 -26)"><g clip-path="url(#cw-high)">${stackSvg(p.stack, CX, BASE, K).svg}</g></g>`;
          return;
        }
        pieces += `<g data-cw-piece="part-${i}" class="${live ? 'is-live' : ''} ${st.sel === `part-${i}` ? 'is-picked' : ''}">${stackSvg(p.stack, xs[i], BASE, K).svg}<rect x="${xs[i] - 100}" y="${BASE - stackH(p.stack) * K - 10}" width="200" height="${stackH(p.stack) * K + 20}" fill="transparent"/></g>`;
      });
      if (st.hole) {
        const pot = st.parts[0]?.stack[0];
        if (pot?.hole)
          pieces += `<g data-cw-piece="hole" class="is-live">${segSvg({ ...pot.hole, hole: null }, CX, BASE - (pot.hole.from ?? 0) * K, K, 'cw-hollow is-live').svg}</g>`;
      }
      if (st.icons) {
        for (const kind of SHELF) {
          const c = cellOf(kind);
          pieces += `<g data-cw-piece="icon-${kind}" class="is-live ${st.sel === `icon-${kind}` ? 'is-picked' : ''}"><rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="12" fill="transparent"/></g>`;
        }
        const stack = st.parts[0]?.stack ?? [];
        midsOf(stack).forEach((y, i) => {
          pieces += `<rect data-cw-seg="${i}" x="${CX - 110}" y="${y - 22}" width="220" height="44" fill="transparent"/>`;
          if (st.guess[i])
            pieces += label(CX + 128, y + 6, SHELF_NAMES[st.guess[i]], { size: 16, anchor: 'start', cls: 'cw-guess' });
        });
        for (const j of jointsOf(stack))
          pieces += `<line class="cw-joint" x1="${CX - 120}" y1="${wireY(j)}" x2="${CX + 120}" y2="${wireY(j)}"/>`;
      }
      if (st.halves) {
        const cyl = st.halves.cyl;
        const y0 = BASE - cyl.r * K;
        pieces += segSvg(cyl, CX, y0, K).svg;
        if (st.halves.bottom) pieces += segSvg({ kind: 'domeDown', r: cyl.r }, CX, BASE, K).svg;
        else
          pieces += `<g data-cw-piece="half-b" class="is-live">${segSvg({ kind: 'domeDown', r: cyl.r }, 160, BASE, K).svg}<rect x="100" y="${BASE - 60}" width="120" height="70" fill="transparent"/></g>`;
        if (st.halves.top) pieces += segSvg({ kind: 'dome', r: cyl.r }, CX, y0 - cyl.h * K, K).svg;
        else
          pieces += `<g data-cw-piece="half-a" class="is-live">${segSvg({ kind: 'dome', r: cyl.r }, 440, BASE, K).svg}<rect x="380" y="${BASE - 60}" width="120" height="70" fill="transparent"/></g>`;
      }
      if (st.wire !== null) pieces += wireSvg(st.wire, st.wireLive);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'cw-formula');
    };

    // ── the wire: slid along the piece in the middle (every 0,5 cm) ──
    slide(ctx, sc, {
      live: (id) => id === 'wire' && st.wireLive,
      zone: (at) =>
        st.wireLive && at[0] > GUITAR.wire[0] - 30 && at[0] < GUITAR.wire[1] + 30 && at[1] > 90 && at[1] < BASE
          ? 'wire'
          : null,
      move: (id, at) => {
        const c = wireAt(at[1], stackH(st.parts[0].stack));
        if (c === st.wire) return;
        st.wire = c;
        paint();
      },
      end: () => ctx.sfx.tap?.(),
    });
    // ── the carry: a part into a mould, an icon onto a part, a half onto the cylinder, the hollow out of the pot ──
    const cellTargets = () =>
      SHELF.map((kind) => {
        const c = cellOf(kind);
        return { c: [c.x + c.w / 2, c.y + c.h / 2], kind };
      });
    carry(ctx, sc, {
      radius: 100,
      copy: (id) => id.startsWith('icon-'),
      piece: (id) => {
        if (id.startsWith('part-') && st.sortLive) {
          const i = Number(id.slice(5));
          const p = st.parts[i];
          if (!p?.sort) return null;
          const x = xsOf(st.parts.length)[i];
          const h = stackH(p.stack) * K;
          return { at: [x, BASE - h / 2], svg: (px, py) => stackSvg(p.stack, px, py + h / 2, K).svg };
        }
        if (id === 'hole' && st.hole) {
          const hole = st.parts[0].stack[0].hole;
          const h = segH(hole) * K;
          return {
            at: [CX, BASE - h / 2],
            svg: (px, py) => segSvg({ ...hole, hole: null }, px, py + h / 2, K, 'cw-hollow').svg,
          };
        }
        if (id.startsWith('icon-') && st.icons) {
          const kind = id.slice(5);
          const c = cellOf(kind);
          return {
            at: [c.x + c.w / 2, c.y + c.h / 2],
            svg: (px, py) => segSvg(SHELF_SHAPE[kind], px, py + 30, 18, 'cw-recess').svg,
          };
        }
        if (id.startsWith('half-') && st.halves) {
          const kind = id === 'half-a' ? 'dome' : 'domeDown';
          const x = id === 'half-a' ? 440 : 160;
          return { at: [x, BASE - 22], svg: (px, py) => segSvg({ kind, r: st.halves.cyl.r }, px, py + 22, K).svg };
        }
        return null;
      },
      targets: (id) => {
        if (id.startsWith('icon-')) return midsOf(st.parts[0]?.stack ?? []).map((y, i) => ({ c: [CX, y], i }));
        if (id.startsWith('half-')) {
          const cyl = st.halves.cyl;
          const y0 = BASE - cyl.r * K;
          return [
            { c: [CX, y0 - cyl.h * K - 20], at: 'top' },
            { c: [CX, BASE - 20], at: 'bottom' },
          ];
        }
        return cellTargets();
      },
      drop: (id, slot) => {
        ctx.touch?.();
        st.sel = null;
        if (id.startsWith('icon-')) return st.onIcon?.(id.slice(5), slot.i) ?? false;
        if (id.startsWith('half-')) return st.onHalf?.(id, slot.at) ?? false;
        return st.onSort?.(id, slot.kind) ?? false;
      },
      click: (id) => {
        ctx.touch?.();
        if (id.startsWith('half-')) {
          st.onHalf?.(id, st.halves.top ? 'bottom' : 'top');
          return;
        }
        st.sel = id;
        paint();
      },
    });
    // a click on a mould (after a part was chosen) or on a segment (after an icon was chosen)
    tap(ctx, sc, 'cell', (kind) => {
      if (!st.sel || st.sel.startsWith('icon-')) return;
      ctx.touch?.();
      const id = st.sel;
      st.sel = null;
      st.onSort?.(id, kind);
      paint();
    });
    tap(ctx, sc, 'seg', (i) => {
      if (!st.sel?.startsWith('icon-')) return;
      ctx.touch?.();
      const kind = st.sel.slice(5);
      st.sel = null;
      st.onIcon?.(kind, Number(i));
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCut, done: k > 0 },
          { text: T.goalThree, done: k > 1 },
        ],
        ctx.place.name,
      );

    /**
     * Sorting the parts marked `sort` into their moulds; `extra(id, kind)` handles a piece that is not a part (the
     * hollow). → then() once every part is in.
     */
    const sortParts = (then) => {
      st.sortLive = true;
      paint();
      showGesture(ctx, sh, T.sortQ, T.sortHow);
      st.onSort = (id, kind) => {
        const i = Number(id.slice(5));
        const p = st.parts[i];
        if (!p?.sort) return false;
        const seg = p.stack[0];
        if (mouldOf(seg) !== kind) {
          st.misfit = { kind, seg };
          paint();
          ctx.sfx.bad();
          ctx.learn.miss('faces', {});
          ctx.say(
            (seg.kind === 'cone' || seg.kind === 'coneDown') && kind === 'cyl'
              ? T.coneInCyl
              : T.misfit(SHELF_NAMES[kind]),
            'bad',
          );
          return false;
        }
        st.misfit = null;
        st.fitted = { ...st.fitted, [kind]: seg };
        if (!st.named.includes(kind)) st.named = [...st.named, kind];
        st.parts = st.parts.filter((_, j) => j !== i);
        ctx.sfx.good();
        ctx.say(T.fits(SHELF_NAMES[kind]), 'good');
        paint();
        if (!st.parts.some((x) => x.sort)) {
          st.sortLive = false;
          st.onSort = null;
          ctx.afterVoice(then, 400);
        }
        return true;
      };
    };

    /** One piece cut (at every joint it needs) and sorted → then(). */
    const cutPiece = (stack, then) => {
      st.parts = [{ stack, sort: false }];
      st.fitted = {};
      st.misfit = null;
      st.wire = 0.5;
      st.wireLive = true;
      paint();
      const ask = () =>
        gestureWithButton(
          ctx,
          sh,
          T.wireQ,
          T.wireHow,
          T.cutBtn,
          `gu-cut-${jointsOf(st.parts[0].stack).join('-')}`,
          (btn) => {
            const part = st.parts[0].stack;
            const { atJoint, lower, upper } = cutStack(part, st.wire);
            if (!atJoint) {
              btn.disabled = true;
              st.wireLive = false;
              st.lifted = st.wire;
              ctx.sfx.bad();
              ctx.learn.miss('faces', {});
              paint();
              const tour =
                upper.some((s) => s.kind === 'cone' && !s.part) && upper.some((s) => s.kind === 'cyl' && s.part);
              ctx.say(tour ? T.inside : T.insideAny, 'bad');
              ctx.afterVoice(() => {
                st.lifted = null;
                st.wireLive = true;
                paint();
                ctx.say(T.rejoin);
                ask();
              }, 900);
              return;
            }
            btn.disabled = true;
            st.wireLive = false;
            st.wire = null;
            ctx.sfx.whoosh?.();
            st.parts = [lower, upper].map((s) => ({ stack: s, sort: s.length === 1 }));
            paint();
            sortParts(() => {
              if (!st.parts.length) {
                ctx.say(T.next, 'good');
                ctx.afterVoice(then, 600);
                return;
              }
              // a part of two solids is left: on the turntable again, the wire again
              ctx.say(T.again);
              st.parts = [{ stack: st.parts[0].stack, sort: false }];
              st.wire = 0.5;
              st.wireLive = true;
              paint();
              ctx.afterVoice(ask, 200);
            });
          },
        );
      ask();
    };

    // ── VIVRE: the tower, the bite, the little house; the keep and the pot ──
    const live1 = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.malo);
        let i = 0;
        const one = () => {
          if (i === S.goal1.length) {
            goals(1);
            next();
            return;
          }
          const id = S.goal1[i];
          i += 1;
          ctx.say(T.piece(NAMES[id]));
          ctx.afterVoice(() => cutPiece(PIECES[id], one), 200);
        };
        ctx.afterVoice(one, 200);
      }, 200);
    };
    const live2 = (next) => {
      ctx.say(T.piece(NAMES.donjon));
      ctx.afterVoice(
        () =>
          cutPiece(PIECES.donjon, () => {
            // the pot: no joint, a hollow lifted out
            st.parts = [{ stack: PIECES.pot, sort: false }];
            st.fitted = {};
            st.hole = true;
            paint();
            ctx.say(T.pot);
            // the hollow answers the hand at once (it is drawn live); the question comes after the sentence
            ctx.afterVoice(() => {
              if (st.hole) showGesture(ctx, sh, T.liftQ, T.liftHow);
            }, 200);
            {
              st.sortLive = true;
              st.onSort = (id, kind) => {
                if (id !== 'hole') return false;
                if (kind !== 'cone') {
                  st.misfit = { kind, seg: { kind: 'cone', r: 4, h: 6 } };
                  paint();
                  ctx.sfx.bad();
                  ctx.say(T.misfit(SHELF_NAMES[kind]), 'bad');
                  return false;
                }
                st.misfit = null;
                st.hole = false;
                st.fitted = { cone: { kind: 'cone', r: 4, h: 6 } };
                st.parts = [{ stack: PIECES.pot, sort: true }];
                ctx.sfx.good();
                ctx.say(T.fits(SHELF_NAMES.cone), 'good');
                paint();
                // the body is live at once: its sorting answers the very next gesture
                sortParts(() => {
                  st.formula = '$\\text{pot} = \\text{cylindre} - \\text{cône}$';
                  paint();
                  ctx.say(T.potOk, 'good');
                  goals(2);
                  ctx.afterVoice(next, 800);
                });
                return true;
              };
              // a click on the hollow then on a mould: the same as carrying it
              paint();
            }
          }),
        200,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.parts = [{ stack: PIECES.tour, sort: false }];
      st.fitted = {};
      st.formula = '';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'gu-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'gu-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: a mould laid on each part, then the cut runs; a new piece after a miss ──
    const predict = (next) => {
      let n = 0;
      const deal = () => {
        const id = S.cases[n % S.cases.length];
        const stack = PIECES[id];
        st.parts = [{ stack, sort: false }];
        st.fitted = {};
        st.misfit = null;
        st.guess = stack.map(() => null);
        st.icons = true;
        paint();
        st.onIcon = (kind, i) => {
          st.guess[i] = kind;
          ctx.sfx.tap?.();
          paint();
          return false; // the icon is a copy: it glides home, its name stays on the part
        };
        gestureWithButton(ctx, sh, T.predictQ(NAMES[id]), T.predictHow, T.predictGo, `gu-pred-${n}`, (btn) => {
          if (st.guess.some((g) => !g)) {
            ctx.sfx.bad();
            ctx.say(T.predMissing, 'bad');
            return;
          }
          btn.disabled = true;
          st.icons = false;
          const wrong = stack.filter((s, i) => mouldOf(s) !== st.guess[i]).length;
          if (n === 0) ctx.evidence(true, KEY, 0, wrong);
          // the cut runs: each part falls into the mould he laid on it
          const fitted = {};
          let misfit = null;
          stack.forEach((s, i) => {
            if (mouldOf(s) === st.guess[i]) fitted[st.guess[i]] = s;
            else misfit = { kind: st.guess[i], seg: s };
          });
          st.parts = [];
          st.fitted = fitted;
          st.misfit = misfit;
          ctx.sfx.whoosh?.();
          paint();
          if (!wrong) {
            ctx.sfx.good();
            ctx.learn.ok(KEY, 'predict');
            ctx.say(T.predOk, 'good');
            ctx.afterVoice(() => {
              st.misfit = null;
              st.guess = [];
              next();
            }, 900);
            return;
          }
          ctx.sfx.bad();
          ctx.learn.miss('faces', {});
          ctx.say(T.predNo(wrong), 'bad');
          ctx.afterVoice(() => {
            n += 1;
            deal();
          }, 1400);
        });
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — a dragée assembled ──
    const reverse = (next) => {
      st.parts = [];
      st.fitted = {};
      st.misfit = null;
      st.halves = { cyl: { kind: 'cyl', r: 1.5, h: 2 }, top: false, bottom: false };
      paint();
      ctx.say(T.reverse);
      // the halves answer the hand at once (they are drawn live); the question comes after the sentence
      ctx.afterVoice(() => {
        if (st.halves) showGesture(ctx, sh, T.reverseQ, T.reverseHow);
      }, 200);
      {
        st.onHalf = (id, at) => {
          if (st.halves[at]) return false;
          st.halves[at] = id;
          ctx.sfx.good();
          paint();
          if (st.halves.top && st.halves.bottom) {
            st.halves = null;
            st.parts = [{ stack: PIECES.dragee, sort: false }];
            st.formula = '$\\text{dragée} = \\text{demi-boule} + \\text{cylindre} + \\text{demi-boule}$';
            paint();
            ctx.learn.ok(KEY, 'reverse');
            ctx.say(T.reverseOk, 'good');
            ctx.afterVoice(next, 900);
          }
          return true;
        };
      }
    };

    // ── VARIER: the trap — the beaker fits no mould ──
    const trap = (next) => {
      st.parts = [{ stack: PIECES.gobelet, sort: true }];
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        st.sortLive = true;
        paint();
        showGesture(ctx, sh, T.trapQ, T.trapHow);
        let tries = 0;
        st.onSort = (id, kind) => {
          tries += 1;
          st.misfit = { kind, seg: PIECES.gobelet[0] };
          paint();
          ctx.sfx.bad();
          if (kind === 'cyl') ctx.learn.miss('faces', {});
          ctx.say(kind === 'cyl' ? T.trapCyl : T.trapOther, 'bad');
          if (tries === 1) {
            st.sortLive = false;
            ctx.afterVoice(() => {
              st.misfit = null;
              paint();
              ctx.say(T.trapOk, 'good');
              ctx.afterVoice(next, 900);
            }, 600);
          }
          return false;
        };
      }, 200);
    };

    // ── VARIER: Théo's ball ──
    const theo = (next) => {
      st.person = 'Théo';
      st.parts = [{ stack: PIECES.bouchee, sort: false }];
      st.fitted = {};
      st.misfit = null;
      paint();
      ctx.say(T.theo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.theoQ, id: 'gu-theo', list: S.theoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.theoOk, 'good');
            ctx.afterVoice(() => {
              const [cyl, dome] = PIECES.bouchee;
              st.parts = [
                { stack: [cyl], sort: false },
                { stack: [dome], sort: true },
              ];
              st.sortLive = true;
              paint();
              showGesture(ctx, sh, T.theoDropQ, T.sortHow);
              st.onSort = (id, kind) => {
                const p = st.parts[Number(id.slice(5))];
                if (!p?.sort) return false;
                if (kind !== 'dome') {
                  st.misfit = { kind, seg: dome };
                  paint();
                  ctx.sfx.bad();
                  if (kind === 'ball') ctx.learn.miss('demi', {});
                  ctx.say(T.misfit(SHELF_NAMES[kind]), 'bad');
                  return false;
                }
                st.misfit = null;
                st.fitted = { dome };
                st.parts = [{ stack: [cyl], sort: false }];
                st.sortLive = false;
                ctx.sfx.good();
                ctx.learn.ok(KEY, 'decide');
                ctx.say(T.fits(SHELF_NAMES.dome), 'good');
                paint();
                ctx.afterVoice(next, 900);
                return true;
              };
            }, 300);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.person = null;
      st.parts = [{ stack: PIECES.donjon, sort: false }];
      st.fitted = {};
      paint();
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

/** The pieces' names as the console says them. */
const NAMES = {
  tour: 'la tour',
  bouchee: 'la bouchée',
  maisonnette: 'la maisonnette',
  donjon: 'le donjon',
  pot: 'le pot à pralines',
  pion: 'le pion',
  sablier: 'le sablier',
  lanterne: 'la lanterne',
  dragee: 'la dragée',
  gobelet: 'le gobelet',
};
