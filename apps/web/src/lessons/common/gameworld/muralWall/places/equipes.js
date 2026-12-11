/**
 * « La fresque du préau » — place 4, « Les deux équipes » (P3: the result of a calculation in its irreducible form).
 * THE UNKNOWN: the result of a calculation, in its simplest writing.
 * VIVRE: a bare wall whose number of tiles he chooses — each team must paint whole tiles (1/4 for Rayan's, blue; 5/12 for
 * Clara's, orange) — then he regroups the tiles with the rack's stencils down to the simplest fraction. Then a product:
 * two thirds of a wall of 24 are prepared (pale); he paints 3 of every 8 of them; then the shorter way, the prime cards
 * struck BEFORE multiplying. DIRE (how a result is given; when a product is simplified), PRÉVOIR (a result typed in its
 * simplest form, then the two teams paint it, or the cards strike themselves), VARIER (a rain washes half the wall: the
 * paint is seen running to the gutter, where it is counted; a bigger product on cards; Tim added tops and bottoms: the two walls one under the
 * other), ÉCRIRE (a brevet copy), the window.
 */
import {
  CARDS_MID,
  CATCH,
  CLOUD,
  RACK,
  TWO,
  WALL,
  WASHED,
  bracketSvg,
  cardsSvg,
  catchOf,
  cloudSvg,
  bareSvg,
  commonLeft,
  countOf,
  allPairs,
  fracTex,
  gcd,
  gutterAt,
  gutterSvg,
  misfits,
  preauSvg,
  primeFactors,
  rainSvg,
  reduce,
  regroup,
  regroupBy,
  sameShare,
  stencilOn,
  wallStart,
  wallSvg,
  washedSvg,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askFraction,
  askNumber,
  beats,
  cardsFormula,
  cardsHand,
  cardsOf,
  carry,
  clearVerdict,
  dropped,
  rackPiece,
  rackSvg,
  scene,
  showGesture,
  stencilOf,
  tap,
} from './common';
import { glide } from '../../kit2d/snap';

const lcm = (a, b) => (a * b) / gcd(a, b);
const addTex = ([a, b], [c, d], op) => `${fracTex(a, b)} ${op === '×' ? '\\times' : op} ${fracTex(c, d)}`;
/** A wall of n tiles painted by the two teams: a tiles of the first (« a »), then b of the second (« b »). */
const teamWall = (n, a, b, o = {}) =>
  wallStart(
    n,
    Array.from({ length: n }, (_, i) => (i < a ? 'a' : i < a + b ? 'b' : '')),
    o,
  );
/** A wall on one line of tiles (Tim's beat). */
const strip = (marks) => ({ R0: 1, C0: marks.length, R: 1, C: marks.length, marks });

export default {
  enter(ctx) {
    const T = ctx.story.talk.equipes;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: preauSvg() });
    const { sh } = sc;
    /** The place with a bare wall: every beat starts from it (`fresh`). */
    const blank = () => ({
      wall: null,
      left: [], // the tiles that do not fit the last stencil: they blink, counted, until his next pose
      teams: null, // { a, b, n }: the tiles each team painted, of the n of the wall first drawn
      rack: false,
      cells: false, // the tiles answer the hand (the prepared wall)
      rows: null, // the prepared rows and what he painted in each
      cards: null,
      cloud: false,
      rain: false,
      gutter: null, // the tiles washed that are in the gutter (null: no gutter)
      two: false,
      mode: null, // 'rack' | 'paint' | 'cards' | 'cloud' | null
      formula: '',
      extra: [], // the people who come
      clean: true, // no refused size, no refused stencil so far: the form is earned on a first try only
      onDone: null,
    });
    const st = blank();
    /** A beat starts: nothing of the one before stays, then what this one shows. */
    const fresh = (patch = {}) => {
      Object.assign(st, blank(), patch);
      sc.set('front', '');
      sh.setDock();
    };
    sh.view.mwState = () => ({
      ...(st.wall ? countOf(st.wall) : {}),
      mode: st.mode,
      left: st.left.length,
      rows: st.rows ? [...st.rows] : null,
      gutter: st.gutter,
      cards: st.cards ? commonLeft(st.cards.top, st.cards.bottom, st.cards.struckT, st.cards.struckB) : null,
    });

    const paint = () => {
      let things = '';
      if (st.two) {
        const n = 12;
        things += wallSvg(strip(Array.from({ length: n }, (_, i) => (i < 3 ? 'a' : i < 8 ? 'b' : ''))), TWO.top, {
          id: 'true',
        });
        const [p, q] = S.tim;
        things += wallSvg(strip(Array.from({ length: q }, (_, i) => (i < p ? 'p' : ''))), TWO.low, { id: 'tim' });
        things += `<text class="mw-caption" x="${TWO.top.x}" y="${TWO.top.y - 12}">le vrai mur</text><text class="mw-caption" x="${TWO.low.x}" y="${TWO.low.y - 14}">le mur de Tim</text>`;
      } else if (st.wall) {
        things += wallSvg(st.wall, WALL, { left: st.left, tap: st.cells });
        if (st.rows)
          things += st.rows.map((k, r) => bracketSvg(WALL, st.wall.R, [r], `${k} sur ${st.wall.C}`)).join('');
        if (st.teams) {
          // each team's count is of the tiles first drawn: once they are regrouped, the name and its colour alone
          const of = (k) => (countOf(st.wall).n === st.teams.n ? ` : ${k} sur ${st.teams.n}` : '');
          things += `<text class="mw-caption mw-team-a" x="${WALL.x + 10}" y="${WALL.y + WALL.h + 60}">Rayan${of(st.teams.a)}</text><text class="mw-caption mw-team-b" x="${WALL.x + 210}" y="${WALL.y + WALL.h + 60}">Clara${of(st.teams.b)}</text>`;
        }
      } else if (!st.cards) things += bareSvg(WALL);
      if (st.cards) things += cardsSvg(st.cards.top, st.cards.bottom, { ...st.cards, live: st.mode === 'cards' });
      if (st.rain) things += rainSvg(WALL);
      if (st.gutter !== null) things += gutterSvg(st.gutter);
      things += zeroSvg(340, 706);
      st.extra.forEach((name, i) => {
        things += who(name, 226 + i * 230, 704);
      });
      sc.set('things', things);
      let pieces = st.rack ? rackSvg(st.mode === 'rack') : '';
      if (st.cloud) pieces += cloudSvg(st.mode === 'cloud');
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'mw-formula');
      sc.plate('rule', st.rack ? T.rule : '', 88, 92, 'mw-rule');
    };

    // ── the rack: he regroups the painted wall down to its simplest writing ──
    const pose = (p) => {
      if (st.mode !== 'rack') return false;
      ctx.touch?.();
      clearVerdict(ctx);
      const { n, k } = countOf(st.wall);
      const verdict = stencilOn(st.wall, p);
      if (verdict !== 'ok') {
        st.left = misfits(st.wall, p);
        st.clean = false;
        paint();
        ctx.sfx.bad();
        ctx.say(verdict === 'wall' ? T.badWall(n, p) : T.badPainted(k, p), 'bad');
        return false;
      }
      st.left = [];
      st.wall = regroup(st.wall, p);
      const c = countOf(st.wall);
      st.formula += ` $= ${fracTex(c.k, c.n)}$`;
      const over = RACK.every((q) => stencilOn(st.wall, q) !== 'ok');
      if (over) st.mode = null;
      paint();
      ctx.sfx.good();
      if (over) ctx.later(() => st.onDone?.(), 900);
      return true;
    };
    // ── the prepared wall: 3 of every 8 tiles of a prepared row ──
    tap(ctx, sc, 'cell', (j) => {
      if (st.mode !== 'paint') return;
      const i = Number(j);
      const row = Math.floor(i / st.wall.C0);
      const marks = [...st.wall.marks];
      ctx.touch?.();
      clearVerdict(ctx);
      if (marks[i] === 'p') {
        marks[i] = 'prep';
        st.rows[row] -= 1;
      } else if (marks[i] !== 'prep') {
        ctx.sfx.bad();
        ctx.say(T.notReady, 'bad');
        return;
      } else if (st.rows[row] >= S.prepared.of[0]) {
        ctx.sfx.bad();
        ctx.say(T.rowFull, 'bad');
        return;
      } else {
        marks[i] = 'p';
        st.rows[row] += 1;
        ctx.sfx.tap?.();
      }
      st.wall = { ...st.wall, marks };
      const over = st.rows.every((x) => x === S.prepared.of[0]);
      if (over) {
        st.mode = null;
        st.cells = false;
      }
      paint();
      if (over) ctx.later(() => st.onDone?.(), 900);
    });
    // ── the cards, struck before multiplying ──
    const { strikeAll } = cardsHand(ctx, sc, st, T, { paint: () => paint() });
    /** The cards of a product x × y on the table, the line written. */
    const deckOf = ([a, b], [c, d], at) => {
      st.cards = cardsOf(
        `${fracTex(a, b)} \\times ${fracTex(c, d)}`,
        [...primeFactors(a), ...primeFactors(c)],
        [...primeFactors(b), ...primeFactors(d)],
        at,
      );
      st.formula = cardsFormula(st.cards);
    };
    // ── the rain: half of the wall washed, the paint of those tiles runs to the gutter and is found there, counted ──
    const rainFalls = () => {
      if (st.mode !== 'cloud') return;
      const { painted, washed, n } = S.rain;
      const gone = (n * washed[0]) / washed[1];
      const kept = (n * painted[0]) / painted[1] - gone;
      st.mode = null;
      st.rain = true;
      st.gutter = 0;
      ctx.touch?.();
      paint();
      ctx.sfx.tap?.();
      ctx.later(() => {
        const { R0, C0, marks } = st.wall;
        const [w, h] = [WALL.w / C0, WALL.h / R0];
        const out = marks.flatMap((m, i) => (m && i >= kept ? [i] : []));
        st.wall = { ...st.wall, marks: marks.map((m, i) => (out.includes(i) ? '' : m)) };
        paint();
        glide(
          ctx.later,
          out.map((i) => [WALL.x + ((i % C0) + 0.5) * w, WALL.y + (Math.floor(i / C0) + 0.5) * h, w - 8, h - 8]),
          out.map((_, i) => [...gutterAt(i), WASHED, WASHED]),
          (all) => sc.set('front', all.map(washedSvg).join('')),
          () => {
            sc.set('front', '');
            st.gutter = gone;
            st.rain = false;
            st.cloud = false;
            paint();
            ctx.sfx.good();
            ctx.later(() => st.onDone?.(), 500);
          },
          { steps: 30, ms: 45 },
        );
      }, 1200);
    };
    carry(ctx, sc, {
      radius: CATCH,
      piece: (id) => {
        if (id === 'cloud' && st.mode === 'cloud')
          return {
            at: [CLOUD.x, CLOUD.y],
            svg: (x, y) => `<g transform="translate(${x - CLOUD.x} ${y - CLOUD.y})">${cloudSvg(false)}</g>`,
          };
        const p = stencilOf(id);
        return p && st.mode === 'rack' ? rackPiece(p) : null;
      },
      targets: () => catchOf(WALL),
      drop: (id) => (id === 'cloud' ? (rainFalls(), true) : dropped(sc, id, pose(stencilOf(id)))),
      click: (id) => (id === 'cloud' ? rainFalls() : pose(stencilOf(id))),
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalSum, done: k > 0 },
          { text: T.goalProduct, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE: a wall for two teams, then its simplest writing ──
    const sum = (next) => {
      fresh({ extra: ['Rayan', 'Clara'], formula: `$${addTex(S.teams.a, S.teams.b, '+')}$` });
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        askNumber(
          ctx,
          sh,
          {
            q: T.sizeQ,
            small: T.sizeSmall,
            id: 'eq-size',
            key: KEY,
            judge: (n) => {
              if (n > 60) return { say: T.sizeRange };
              if (n % S.teams.a[1]) return { say: T.notQuarter(n) };
              if (n % S.teams.b[1]) return { say: T.notTwelfths(n, n / S.teams.a[1]) };
              return true;
            },
          },
          (n, first) => {
            if (!first) st.clean = false;
            const a = (n * S.teams.a[0]) / S.teams.a[1];
            const b = (n * S.teams.b[0]) / S.teams.b[1];
            st.teams = { a, b, n };
            st.wall = teamWall(n, a, b);
            st.formula = `$${addTex(S.teams.a, S.teams.b, '+')}$ $= ${addTex([a, n], [b, n], '+')}$ $= ${fracTex(a + b, n)}$`;
            paint();
            ctx.say(T.painted(a, b, n), 'good');
            ctx.later(() => {
              st.rack = true;
              st.mode = 'rack';
              st.onDone = () => {
                st.onDone = null;
                sh.setDock();
                goals(1);
                if (st.clean) ctx.learn.ok(KEY, 'choose');
                ctx.say(T.sumOk, 'good');
                ctx.afterVoice(next, 900);
              };
              paint();
              showGesture(ctx, sh, T.simpleQ, T.simpleHow);
            }, 2600);
          },
        );
      }, 300);
    };

    // ── VIVRE: three eighths of the two thirds; then the cards struck before multiplying ──
    const product = (next) => {
      const { of, wall, n } = S.prepared;
      const ready = (n * wall[0]) / wall[1];
      fresh({
        extra: ['Mme Roche'],
        wall: wallStart(
          n,
          Array.from({ length: n }, (_, i) => (i < ready ? 'prep' : '')),
          { g: of[1] },
        ),
        rows: Array(ready / of[1]).fill(0),
        formula: `$${addTex(of, wall, '×')}$`,
      });
      paint();
      ctx.say(T.second);
      ctx.afterVoice(() => {
        st.mode = 'paint';
        st.cells = true;
        st.onDone = () => {
          st.onDone = null;
          const k = countOf(st.wall).k;
          st.formula = `$${fracTex(...of)} \\times ${fracTex(...wall)}$ $= ${fracTex(k, n)}$`;
          paint();
          ctx.say(T.product, 'good');
          ctx.afterVoice(() => {
            askFraction(
              ctx,
              sh,
              {
                q: T.productQ,
                id: 'eq-product',
                key: KEY,
                form: 'choose',
                judge: ([x, y]) => {
                  const [p, q] = reduce(k, n);
                  if (x === p && y === q) return true;
                  if (sameShare(x, y, k, n)) return { say: T.notSimple(x, y), family: 'non-simplifie' };
                  return { say: T.notSame(x, y) };
                },
              },
              () => {
                goals(2);
                st.formula += ` $= ${fracTex(...reduce(k, n))}$`;
                paint();
                ctx.say(T.productOk, 'good');
                ctx.afterVoice(next, 2500);
              },
            );
          }, 400);
        };
        paint();
        showGesture(ctx, sh, T.paintQ, T.paintHow);
      }, 300);
    };
    const shortcut = (next) => {
      const { of, wall } = S.prepared;
      fresh();
      deckOf(of, wall, CARDS_MID);
      paint();
      ctx.say(T.shortcut);
      ctx.afterVoice(() => {
        st.mode = 'cards';
        st.onDone = () => {
          st.onDone = null;
          sh.setDock();
          paint();
          ctx.say(T.shortcutOk, 'good');
          ctx.afterVoice(next, 800);
        };
        paint();
        showGesture(ctx, sh, T.strikeQ, T.strikeHow);
      }, 300);
    };

    // ── DIRE: each question over the calculation it talks about ──
    const dire = (next) => {
      sh.goals(null);
      const { a: x, b: y } = S.teams;
      const n = lcm(x[1], y[1]);
      const [a, b] = [(x[0] * n) / x[1], (y[0] * n) / y[1]];
      fresh({
        extra: ['Rayan', 'Clara'],
        wall: regroupBy(teamWall(n, a, b), gcd(a + b, n)),
        teams: { a, b, n },
        formula: `$${addTex(x, y, '+')}$ $= ${fracTex(a + b, n)}$ $= ${fracTex(...reduce(a + b, n))}$`,
      });
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'eq-dire1', list: S.form, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          fresh();
          deckOf(S.prepared.of, S.prepared.wall, CARDS_MID);
          Object.assign(st.cards, allPairs(st.cards.top, st.cards.bottom));
          st.formula = cardsFormula(st.cards);
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'eq-dire2', list: S.before, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the result typed, then the teams paint it (a product: the cards strike themselves) ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const { op, x, y } = S.predict[k % S.predict.length];
        const product2 = op === '×';
        const n = product2 ? x[1] * y[1] : lcm(x[1], y[1]);
        const top = product2 ? x[0] * y[0] : (x[0] * n) / x[1] + (y[0] * n) / y[1];
        const [p, q] = reduce(top, n);
        fresh({ extra: product2 ? ['Mme Roche'] : ['Rayan', 'Clara'], formula: `$${addTex(x, y, op)}$` });
        paint();
        askFraction(
          ctx,
          sh,
          {
            q: T.predictQ(`$${addTex(x, y, op)}$`),
            small: T.predictSmall,
            id: `eq-pred-${k}`,
            key: KEY,
            form: 'predict',
            judge: ([a, b]) => {
              const right = a === p && b === q;
              const after = () => {
                if (right) {
                  ctx.say(product2 ? T.predOkCards : T.predOk, 'good');
                  ctx.afterVoice(next, 900);
                } else
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 3200);
              };
              if (product2) {
                deckOf(x, y, CARDS_MID);
                paint();
                strikeAll(after);
              } else {
                const ta = (x[0] * n) / x[1];
                const tb = (y[0] * n) / y[1];
                st.teams = { a: ta, b: tb, n };
                st.wall = teamWall(n, ta, tb);
                st.formula = `$${addTex(x, y, op)}$ $= ${fracTex(top, n)}$`;
                paint();
                ctx.later(() => {
                  st.wall = regroupBy(st.wall, gcd(top, n)) ?? st.wall;
                  st.formula += ` $= ${fracTex(p, q)}$`;
                  paint();
                }, 1800);
                ctx.later(after, 2800);
              }
              if (right) return true;
              if (sameShare(a, b, top, n)) return { say: T.predSimple(a, b), next: true, family: 'non-simplifie' };
              const added = !product2 && a === x[0] + y[0] && b === x[1] + y[1];
              return { say: T.predAdded(a, b), next: true, ...(added ? { family: 'haut-plus-bas' } : {}) };
            },
          },
          () => {},
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the rain; a bigger product on cards; Tim's sum ──
    const rain = (next) => {
      const { painted, washed, n } = S.rain;
      const k = (n * painted[0]) / painted[1];
      const kept = k - (n * washed[0]) / washed[1];
      fresh({
        extra: ['Mme Roche'],
        wall: wallStart(
          n,
          Array.from({ length: n }, (_, i) => (i < k ? 'p' : '')),
          { g: gcd(kept, n) },
        ),
        cloud: true,
        formula: `$${fracTex(...painted)} - ${fracTex(...washed)}$`,
      });
      paint();
      ctx.say(T.rain);
      ctx.afterVoice(() => {
        st.mode = 'cloud';
        st.onDone = () => {
          st.onDone = null;
          sh.setDock();
          ctx.say(T.rainFell);
          ctx.afterVoice(() => {
            askFraction(
              ctx,
              sh,
              {
                q: T.rainAskQ,
                id: 'eq-rain',
                key: KEY,
                form: 'decide',
                judge: ([a, b]) => {
                  const [p, q] = reduce(kept, n);
                  if (a === p && b === q) return true;
                  if (sameShare(a, b, kept, n)) return { say: T.notSimple(a, b), family: 'non-simplifie' };
                  return { say: T.notSame(a, b) };
                },
              },
              () => {
                const gone = (n * washed[0]) / washed[1];
                st.formula += ` $= ${fracTex(k, n)} - ${fracTex(gone, n)}$ $= ${fracTex(kept, n)}$ $= ${fracTex(...reduce(kept, n))}$`;
                st.wall = regroup(st.wall, gcd(kept, n)) ?? st.wall;
                paint();
                ctx.say(T.rainOk, 'good');
                ctx.afterVoice(next, 3000);
              },
            );
          }, 300);
        };
        paint();
        showGesture(ctx, sh, T.rainQ);
      }, 300);
    };
    const bigger = (next) => {
      fresh();
      deckOf(S.cards.x, S.cards.y, CARDS_MID);
      paint();
      ctx.say(T.cards);
      ctx.afterVoice(() => {
        st.mode = 'cards';
        st.onDone = () => {
          st.onDone = null;
          sh.setDock();
          paint();
          ctx.say(T.cardsOk, 'good');
          ctx.afterVoice(next, 800);
        };
        paint();
        showGesture(ctx, sh, T.strikeQ, T.strikeHow);
      }, 300);
    };
    const tim = (next) => {
      fresh({
        two: true,
        extra: ['Tim'],
        formula: `$${addTex(S.teams.a, S.teams.b, '+')}$ $= ${fracTex(...S.tim)}$`,
      });
      paint();
      ctx.say(T.tim);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.timQ, id: 'eq-tim', list: S.timWhy, key: KEY, form: 'decide' }, () => {
          ctx.say(T.timOk, 'good');
          ctx.afterVoice(next, 900);
        });
      }, 400);
    };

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
    beats([sum, product, shortcut, dire, predict, rain, bigger, tim, ecrire]).start();
  },
};
