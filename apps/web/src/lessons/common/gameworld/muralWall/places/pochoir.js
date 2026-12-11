/**
 * « La fresque du préau » — place 1, « Le pochoir » (P2: decompose, strike the common prime factors). The wall as a
 * frieze of tiles, some painted; the rack of stencils 2, 3, 5, 7, 11, 13 on the left. THE UNKNOWN: a prime factor that is
 * in the top AND in the bottom.
 * VIVRE: he carries a stencil onto the wall (a click does the same) — the joints are redrawn with bigger tiles and the
 * paint does not move, or the tiles that do not fit a group blink, counted, until his next pose; then a wall of 120 tiles whose
 * prime factors stand on cards: he taps a card above and the same below — both are struck and the wall regroups by that
 * factor. DIRE (the share does not change; what may be struck), PRÉVOIR (what is left, a fraction typed, then the cards
 * strike themselves and the wall shows it; a new wall after a miss), VARIER (the cards alone; Tim strikes a digit; Tim
 * takes 4 away: two walls one under the other, a marker slid to where his paint ends), ÉCRIRE (a brevet copy), the window.
 */
import {
  CARDS_MID,
  CATCH,
  RACK,
  TWO,
  WALL,
  cardsSvg,
  catchOf,
  commonLeft,
  contourSvg,
  countOf,
  fracTex,
  jointX,
  markerSvg,
  misfits,
  preauSvg,
  primeFactors,
  reduce,
  regroup,
  sameShare,
  stencilOn,
  wallStart,
  wallSvg,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askFraction,
  beats,
  carry,
  cardsFormula,
  cardsHand,
  cardsOf,
  clearVerdict,
  dropped,
  rackPiece,
  rackSvg,
  scene,
  showGesture,
  slideX,
  stencilOf,
} from './common';

/** The wall on one line of tiles (Tim's beat). */
const strip = (n, k) => ({
  R0: 1,
  C0: n,
  R: 1,
  C: n,
  marks: Array.from({ length: n }, (_, i) => (i < k ? 'p' : '')),
});

export default {
  enter(ctx) {
    const T = ctx.story.talk.pochoir;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: preauSvg() });
    const { sh } = sc;
    /** The place with nothing on its wall: every beat starts from it (`fresh`). */
    const blank = () => ({
      wall: null,
      trail: [], // the walls of the regroupings, from the first
      left: [], // the tiles that do not fit the last stencil: they blink, counted, until his next pose
      was: null, // the wall before a regrouping: the contour of its paint stays, dashed
      cards: null, // the prime cards (common.js › cardsOf)
      mode: null, // 'rack' | 'cards' | 'marker' | null
      formula: '',
      extra: '', // Tim, when he comes
      two: false, // Tim's beat: the two walls
      mark: 0, // the joint the marker stands at
      ended: false, // Tim's beat: the line from the true wall's paint end
      clean: true, // no wrong joint so far: the form is earned on a first try only
      onDone: null,
    });
    const st = blank();
    /** A beat starts: nothing of the one before stays, then what this one shows. */
    const fresh = (patch = {}) => {
      Object.assign(st, blank(), patch);
      sh.setDock();
    };
    // what the walk reads (apps/web/e2e/mural-wall.mjs)
    sh.view.mwState = () => ({
      ...(st.wall ? countOf(st.wall) : {}),
      mode: st.mode,
      left: st.left.length,
      cards: st.cards ? commonLeft(st.cards.top, st.cards.bottom, st.cards.struckT, st.cards.struckB) : null,
      mark: st.mark,
    });

    const paint = () => {
      let things = '';
      if (st.two) {
        const { his, true: real } = S.timMinus;
        things += wallSvg(strip(real[1], real[0]), TWO.top, { id: 'true' });
        things += wallSvg(strip(his[1], his[0]), TWO.low, { id: 'tim' });
        things += `<text class="mw-caption" x="${TWO.top.x}" y="${TWO.top.y - 12}">le vrai mur</text><text class="mw-caption" x="${TWO.low.x}" y="${TWO.low.y - 40}">le mur de Tim</text>`;
        if (st.ended) {
          // in two parts: the line never crosses the count written under the first wall
          const x = jointX(TWO.top, real[1], real[0]);
          const foot = TWO.top.y + TWO.top.h;
          things += `<path class="mw-end" d="M${x} ${TWO.top.y - 6}V${foot + 6}M${x} ${foot + 38}V${TWO.low.y + TWO.low.h + 6}"/>`;
        }
      } else if (st.wall)
        things += wallSvg(st.wall, WALL, { left: st.left }) + (st.was ? contourSvg(st.was, WALL) : '');
      if (st.cards) things += cardsSvg(st.cards.top, st.cards.bottom, { ...st.cards, live: st.mode === 'cards' });
      things += who('Mme Roche', 226, 704) + zeroSvg(340, 706);
      if (st.extra) things += who(st.extra, 456, 704);
      sc.set('things', things);
      let pieces = st.two ? '' : rackSvg(st.mode === 'rack');
      if (st.two) {
        const x = jointX(TWO.low, S.timMinus.his[1], st.mark);
        pieces += markerSvg(x, TWO.low, st.mode === 'marker');
        if (st.mark)
          pieces += `<text class="mw-caption" x="${x}" y="${TWO.low.y + TWO.low.h + 62}" text-anchor="middle">${st.mark} carreau${st.mark > 1 ? 'x' : ''}</text>`;
      }
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'mw-formula');
      sc.plate('rule', st.two ? '' : T.rule, 88, 92, 'mw-rule');
    };

    // ── a stencil on the wall: the tiles regrouped, or the tiles that do not fit ──
    const formulaOf = (walls) => {
      const cs = walls.map(countOf);
      return cs.map((c, i) => `$${i ? '= ' : ''}${fracTex(c.k, c.n)}$`).join(' ');
    };
    const pose = (p) => {
      if (st.mode !== 'rack' || !st.wall) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      const { n, k } = countOf(st.wall);
      const verdict = stencilOn(st.wall, p);
      if (verdict !== 'ok') {
        st.left = misfits(st.wall, p);
        paint();
        ctx.sfx.bad();
        ctx.say(verdict === 'wall' ? T.badWall(n, p) : T.badPainted(k, p), 'bad');
        return false;
      }
      const next = regroup(st.wall, p);
      st.left = [];
      st.trail.push(next);
      st.wall = next;
      st.formula = formulaOf(st.trail);
      const over = RACK.every((q) => stencilOn(next, q) !== 'ok');
      if (over) st.mode = null;
      paint();
      ctx.sfx.good();
      const c = countOf(next);
      ctx.say(T.works(c.k, c.n), 'good');
      if (over) ctx.later(() => st.onDone?.(), 1800);
      return true;
    };

    // ── the cards: a pair of the same prime, top and bottom (common.js › cardsHand) ──
    const { strikeAll } = cardsHand(ctx, sc, st, T, {
      paint: () => paint(),
      regroup: (p) => {
        if (st.wall) st.wall = regroup(st.wall, p) ?? st.wall;
      },
    });
    /** The cards of a / b on the table, the line written. */
    const deckOf = ([x, y], at = null) => {
      st.cards = cardsOf(fracTex(x, y), primeFactors(x), primeFactors(y), at);
      st.formula = cardsFormula(st.cards);
    };

    carry(ctx, sc, {
      radius: CATCH,
      piece: (id) => {
        const p = stencilOf(id);
        return p && st.mode === 'rack' ? rackPiece(p) : null;
      },
      targets: () => catchOf(WALL),
      drop: (id) => dropped(sc, id, pose(stencilOf(id))),
      click: (id) => stencilOf(id) && pose(stencilOf(id)),
    });
    const low = TWO.low;
    const jointOf = (x) =>
      Math.max(0, Math.min(S.timMinus.his[1], Math.round(((x - low.x) * S.timMinus.his[1]) / low.w)));
    slideX(ctx, sc, {
      id: 'marker',
      live: () => st.mode === 'marker',
      zone: ([x, y]) => x > low.x - 20 && x < low.x + low.w + 20 && y > low.y - 50 && y < low.y + low.h + 30,
      move: (x) => {
        st.mark = jointOf(x);
        paint();
      },
      end: (x) => {
        st.mark = jointOf(x);
        paint();
        clearVerdict(ctx);
        if (!st.mark) return; // still at the edge of the wall: he has not answered yet
        if (st.mark === S.timMinus.his[0]) {
          st.mode = null;
          st.ended = true;
          paint();
          ctx.sfx.good();
          st.onDone?.();
        } else {
          st.clean = false;
          ctx.sfx.bad();
          ctx.say(T.tim2No(st.mark), 'bad');
        }
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalRegroup, done: k > 0 },
          { text: T.goalStrike, done: k > 1 },
        ],
        ctx.place.name,
      );

    /** A wall of b tiles, a painted, before any stencil; its line. */
    const startAt = ([a, b], patch = {}) => {
      const w0 = wallStart(b, a);
      fresh({ wall: w0, trail: [w0], formula: formulaOf([w0]), ...patch });
    };

    // ── VIVRE: regroup the wall by hand, then strike the cards ──
    const live = (next) => {
      startAt(S.free);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        st.mode = 'rack';
        st.onDone = () => {
          st.onDone = null;
          sh.setDock();
          goals(1);
          ctx.say(T.end, 'good');
          ctx.afterVoice(next, 700);
        };
        paint();
        showGesture(ctx, sh, T.regroupQ, T.regroupHow);
      }, 300);
    };
    const strikeWall = (next) => {
      startAt(S.cards);
      deckOf(S.cards);
      paint();
      ctx.say(T.cards);
      ctx.afterVoice(() => {
        st.mode = 'cards';
        st.onDone = () => {
          st.onDone = null;
          st.mode = null;
          sh.setDock();
          goals(2);
          paint();
          ctx.say(T.struck, 'good');
          ctx.afterVoice(next, 800);
        };
        paint();
        showGesture(ctx, sh, T.strikeQ, T.strikeHow);
      }, 300);
    };

    // ── DIRE: each question over the wall it talks about ──
    const dire = (next) => {
      sh.goals(null);
      startAt(S.free);
      st.was = st.wall;
      paint();
      ctx.say(T.dire);
      ctx.later(() => {
        st.wall = regroup(st.wall, 3);
        st.trail.push(st.wall);
        st.formula = formulaOf(st.trail);
        paint();
        ctx.sfx.tap?.();
      }, 1600);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.dire1Q, id: 'po-dire1', list: S.regroup, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named1, 'good');
            ctx.afterVoice(dire2(next), 500);
          }),
        2600,
      );
    };
    const dire2 = (next) => () => {
      startAt(S.cards);
      deckOf(S.cards);
      paint();
      askChoice(ctx, sh, { q: T.dire2Q, id: 'po-dire2', list: S.which, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named2, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: what is left, typed; then the cards strike themselves and the wall shows it ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const [a, b] = S.predict[k % S.predict.length];
        const [p, q] = reduce(a, b);
        startAt([a, b]);
        paint();
        askFraction(
          ctx,
          sh,
          {
            q: T.predictQ(`$${fracTex(a, b)}$`),
            small: T.predictSmall,
            id: `po-pred-${k}`,
            key: KEY,
            form: 'predict',
            judge: ([n, d]) => {
              const right = n === p && d === q;
              deckOf([a, b]);
              paint();
              strikeAll(() => {
                if (right) {
                  ctx.say(T.predOk, 'good');
                  ctx.afterVoice(next, 900);
                } else
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 3200);
              });
              if (right) return true;
              if (sameShare(n, d, a, b)) return { say: T.predMore(n, d), next: true, family: 'pas-fini' };
              return { say: T.predNo(n, d), next: true };
            },
          },
          () => {},
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the cards alone, no wall ──
    const alone = (next) => {
      fresh();
      deckOf(S.alone, CARDS_MID);
      paint();
      ctx.say(T.alone);
      ctx.afterVoice(() => {
        st.mode = 'cards';
        st.onDone = () => {
          st.onDone = null;
          st.mode = null;
          sh.setDock();
          paint();
          ctx.say(T.aloneOk, 'good');
          ctx.afterVoice(next, 800);
        };
        paint();
        showGesture(ctx, sh, T.strikeQ, T.strikeHow);
      }, 300);
    };

    // ── VARIER: Tim strikes a digit; Tim takes 2 away ──
    const tim1 = (next) => {
      const [a, b] = S.timDigit;
      startAt([a, b], { extra: 'Tim', formula: `$${fracTex(a, b)} = ${fracTex(1, 9)}$` });
      paint();
      ctx.say(T.tim1);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.tim1Q, id: 'po-tim1', list: S.digit, key: KEY, form: 'decide' }, () => {
          st.formula = `$${fracTex(a, b)} = ${fracTex(...reduce(a, b))}$`;
          paint();
          ctx.say(T.tim1Ok, 'good');
          ctx.afterVoice(next, 2500);
        });
      }, 400);
    };
    const tim2 = (next) => {
      const { his, true: real } = S.timMinus;
      fresh({ two: true, extra: 'Tim', formula: `$${fracTex(...real)}$ et $${fracTex(...his)}$` });
      paint();
      ctx.say(T.tim2);
      ctx.afterVoice(() => {
        st.mode = 'marker';
        st.onDone = () => {
          st.onDone = null;
          sh.setDock();
          if (st.clean) ctx.learn.ok(KEY, 'decide');
          ctx.say(T.tim2Ok, 'good');
          ctx.afterVoice(next, 1200);
        };
        paint();
        showGesture(ctx, sh, T.tim2Q, T.tim2How);
      }, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      fresh();
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live, strikeWall, dire, predict, alone, tim1, tim2, ecrire]).start();
  },
};
