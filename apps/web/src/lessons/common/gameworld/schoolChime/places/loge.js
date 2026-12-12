/**
 * « La nouvelle sonnerie » — place 3, « La loge » (P3: « au moins une fois » through « aucune fois »; « au moins » is not
 * « exactement »). The bell's cabinet at the entrance: ONE wheel of equal parts (low notes first, high ones last) spun
 * twice, the pegboard « La sonnerie de la semaine » (rows: the 1re note, columns: the 2e), two transparent films, a grey
 * felt hung from the grid's top-left corner whose free corner he drags. VIVRE: the wheel of 4 (one la) spun, the two
 * FILMS laid on the la row and the la column, the count typed (7), the FELT sized over the cells with no la, the
 * probability typed (7 sur 16); a wheel of 6 with the felt alone. DIRE ×2. PRÉVOIR (a wheel dealt, his fraction, the felt
 * lays itself). VARIER (the reverse: « aucune » 25 sur 64; « exactement un la »; Théo's 2 + 2). ÉCRIRE, the window.
 */
import {
  FILMS,
  FELT_HOOK,
  LOGE_WHEEL,
  PEG,
  W,
  arrowOf,
  cellCentre,
  chimeSvg,
  exactlyOf,
  feltAt,
  feltHandleSvg,
  feltSvg,
  filmPieceSvg,
  filmSvg,
  instOf,
  leastOf,
  logeDecor,
  noneOf,
  pegGrid,
  pitchOf,
  tableSvg,
  turnTo,
  wheelSvg,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askFraction,
  askNumber,
  beats,
  carry,
  clearVerdict,
  judgeCount,
  judgeFraction,
  scene,
  showGesture,
  slide,
  steps,
  tap,
} from './common';

const key = (r, c) => `${r}-${c}`;
/** « (do ; la) »: a cell's two notes, named. */
const named = (parts, r, c) => `(${parts[r]} ; ${parts[c]})`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.loge;
    const TA = ctx.story.talk.all;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: logeDecor() });
    const { sh } = sc;
    const st = {
      parts: [],
      high: 0,
      plain: false, // the notes hidden (the reverse)
      turn: 0,
      mark: null,
      spin: false, // the wheel answers his hand
      spinning: false,
      lit: new Set(), // 'r-c' the chimes heard (their card shown)
      films: { a: null, b: null }, // the row of film A, the column of film B (null: on the shelf)
      filmLive: false,
      sel: null,
      felt: [0, 0], // rows × cols covered from the top-left corner
      feltLive: false,
      lift: false, // the corner cell answers a tap
      lifted: false,
      counter: null,
      his: null,
      formula: '',
      people: ['M. Lemoine'],
    };
    // what the walk reads (apps/web/e2e/school-chime.mjs)
    sh.view.crState = () => ({
      parts: [...st.parts],
      high: st.high,
      lit: [...st.lit].sort(),
      films: { ...st.films },
      felt: [...st.felt],
      feltLive: st.feltLive,
      lift: st.lift,
      lifted: st.lifted,
      his: st.his,
    });

    const n = () => st.parts.length;
    const low = () => n() - st.high;
    const grid = () => pegGrid(n());
    const isHigh = (i) => i >= low();
    const under = (r, c) => r < st.felt[0] && c < st.felt[1];

    const paint = () => {
      const G = grid();
      const labels = st.plain ? st.parts.map(() => '') : st.parts;
      let things = `<rect x="${PEG.x}" y="${PEG.y}" width="${PEG.w}" height="${PEG.h}" rx="10" class="cr-frame cr-frame--peg"/>`;
      things += `<text x="${PEG.x + PEG.w / 2}" y="${PEG.y + PEG.h + 22}" text-anchor="middle" class="cr-caption">La sonnerie de la semaine</text>`;
      things += tableSvg(G, {
        rows: labels,
        cols: labels,
        rowTitle: '1re note',
        colTitle: '2e note',
        kind: 'peg',
        cell: (r, c, x, y, s) => {
          if (st.lifted && r === n() - 1 && c === n() - 1)
            return `<rect x="${x + 3}" y="${y + 3}" width="${s - 6}" height="${s - 6}" rx="6" class="cr-hole"/>`;
          let out = '';
          if (st.high && !st.plain && (isHigh(r) || isHigh(c)))
            out += `<circle cx="${x + s - 9}" cy="${y + 9}" r="4" class="cr-highdot"/>`;
          if (st.lit.has(key(r, c)) && !st.plain) {
            const [p1, p2] = [pitchOf(st.parts[r], instOf(st.parts[r])), pitchOf(st.parts[c], instOf(st.parts[c]))];
            out += chimeSvg(x, y, s, st.parts[r], st.parts[c], arrowOf(p1, p2));
          }
          return out;
        },
      });
      things += filmSvg(G, n(), st.films.a, true, '', 'cr-film--a');
      things += filmSvg(G, n(), st.films.b, false, '', 'cr-film--b');
      // the felt, and the high cells it covers showing red through it
      things += feltSvg(G, st.felt[0], st.felt[1]);
      for (let r = 0; r < st.felt[0]; r += 1)
        for (let c = 0; c < st.felt[1]; c += 1)
          if (!st.plain && (isHigh(r) || isHigh(c))) {
            const [cx, cy] = cellCentre(G, r, c);
            things += `<rect x="${cx - G.cell / 2 + 4}" y="${cy - G.cell / 2 + 4}" width="${G.cell - 8}" height="${G.cell - 8}" rx="5" class="cr-under"/>`;
          }
      if (st.lifted) {
        const s = G.cell;
        things += `<g transform="translate(${PEG.x + 24} ${PEG.y + PEG.h - s - 30})">${chimeSvg(0, 0, s, st.parts[n() - 1], st.parts[n() - 1], '→')}</g>`;
        things += `<text x="${PEG.x + 34 + s}" y="${PEG.y + PEG.h - s / 2 - 26}" class="cr-caption" text-anchor="start">la case du coin</text>`;
      }
      const [wx, wy, wr] = LOGE_WHEEL;
      things += wheelSvg(wx, wy, wr, st.parts.length ? st.parts : ['do'], {
        turn: st.turn,
        high: st.plain ? 0 : st.high, // the reverse hides which parts are high: he finds their number
        names: !st.plain,
        plain: st.plain,
        mark: st.mark,
        live: st.spin,
      });
      // the felt on its hook, until he takes it
      if (!st.feltLive && !st.felt[0])
        things += `<path d="M${FELT_HOOK[0]} ${FELT_HOOK[1] - 16}v10" stroke="#9aa3b5" stroke-width="3"/><rect x="${FELT_HOOK[0] - 30}" y="${FELT_HOOK[1] - 6}" width="60" height="44" rx="6" class="cr-felt cr-felt--hook"/>`;
      if (st.sel)
        things += `<rect x="${G.gx}" y="${G.gy}" width="${n() * G.cell}" height="${n() * G.cell}" class="cr-edgezone" pointer-events="none"/>`;
      if (st.people.includes('M. Lemoine')) things += who('M. Lemoine', 120, 700);
      things += zeroSvg(300, 700, 0.8);
      sc.set('things', things);
      let pieces = '';
      const la = st.parts.indexOf('la');
      if (st.filmLive && st.films.a !== la) pieces += filmPieceSvg(FILMS.a, '1re note : la', 'filmA', true);
      if (st.filmLive && st.films.b !== la) pieces += filmPieceSvg(FILMS.b, '2e note : la', 'filmB', true);
      if (st.feltLive) pieces += feltHandleSvg(G, st.felt[0], st.felt[1]);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, W / 2, 30, 'cr-formula');
      sc.plate(
        'counter',
        st.counter === null ? '' : `$${st.counter}$ ${st.counter > 1 ? 'cases' : 'case'}`,
        708,
        590,
        'cr-counter',
      );
      sc.plate('his', st.his === null ? '' : `ton annonce : ${st.his}`, 860, 46, 'cr-his');
    };

    const setWheel = (parts, high, { plain = false } = {}) => {
      st.parts = [...parts];
      st.high = high;
      st.plain = plain;
      st.turn = 0;
      st.mark = null;
      st.lit = new Set();
      st.films = { a: null, b: null };
      st.felt = [0, 0];
      st.lifted = false;
      st.counter = null;
    };

    // ── the wheel: clicked, it turns twice — a chime, its cell lit ──
    const spinOnce = (then) => {
      const i = Math.floor(ctx.rand() * n());
      const from = st.turn;
      const to = Math.ceil(from / 360) * 360 + turnTo(i, n(), 2);
      ctx.sfx.ratchet();
      steps(
        ctx,
        10,
        55,
        (k) => {
          st.turn = from + (to - from) * (1 - (1 - (k + 1) / 10) ** 2);
          st.mark = k === 9 ? i : null;
          paint();
        },
        () => then(i),
      );
    };
    tap(ctx, sc, 'wheel', () => {
      if (!st.spin || st.spinning) return;
      ctx.touch?.();
      clearVerdict(ctx);
      st.spinning = true;
      spinOnce((i) =>
        ctx.later(
          () =>
            spinOnce((j) => {
              st.spinning = false;
              st.lit.add(key(i, j));
              ctx.sfx.chime(pitchOf(st.parts[i], instOf(st.parts[i])), pitchOf(st.parts[j], instOf(st.parts[j])));
              paint();
              st.onSpin?.(i, j);
            }),
          300,
        ),
      );
    });

    // ── the films: carried onto a row (A, across) or a column (B, down), or clicked then a cell clicked ──
    const layFilm = (film, r, c) => {
      clearVerdict(ctx);
      ctx.sfx.rustle();
      st.sel = null;
      if (film === 'filmA') st.films.a = r;
      else st.films.b = c;
      paint();
      const line = film === 'filmA' ? r : c;
      if (st.parts[line] !== 'la')
        ctx.say(film === 'filmA' ? T.filmRow(st.parts[line]) : T.filmCol(st.parts[line]), 'bad');
      st.onFilm?.();
    };
    carry(ctx, sc, {
      radius: 70,
      piece: (pid) => {
        if (!st.filmLive) return null;
        const la = st.parts.indexOf('la');
        if (pid === 'filmA' && st.films.a !== la)
          return { at: FILMS.a, svg: (x, y) => filmPieceSvg([x, y], '1re note : la', '', false) };
        if (pid === 'filmB' && st.films.b !== la)
          return { at: FILMS.b, svg: (x, y) => filmPieceSvg([x, y], '2e note : la', '', false) };
        return null;
      },
      // every cell of the grid: a film snaps to the row (A) or the column (B) of the cell it is dropped on
      targets: () => {
        const G = grid();
        const out = [];
        for (let r = 0; r < n(); r += 1)
          for (let c = 0; c < n(); c += 1) out.push({ c: cellCentre(G, r, c), r, col: c });
        return out;
      },
      drop: (pid, slot) => {
        ctx.touch?.();
        layFilm(pid, slot.r, slot.col);
        return true;
      },
      click: (pid) => {
        ctx.touch?.();
        st.sel = pid;
        paint();
        showGesture(ctx, sh, T.filmQ, T.filmHow);
      },
    });

    // ── the felt: its free corner dragged (or the last cell to cover clicked) ──
    const onFeltSet = () => st.onFelt?.(st.felt[0], st.felt[1]);
    slide(ctx, sc, {
      live: (h) => h === 'felt' && st.feltLive,
      move: (h, at) => {
        const f = feltAt(grid(), at, n());
        if (f[0] === st.felt[0] && f[1] === st.felt[1]) return;
        st.felt = f;
        paint();
      },
      end: () => {
        ctx.sfx.thud();
        clearVerdict(ctx);
        onFeltSet();
      },
    });

    // ── a cell: tapped, it plays (or thuds under the felt) — or it is the place of a film, the felt, the lift ──
    tap(ctx, sc, 'cell', (v) => {
      const [r, c] = v.split('-').map(Number);
      ctx.touch?.();
      if (st.sel) {
        layFilm(st.sel, r, c);
        return;
      }
      if (st.feltLive) {
        st.felt = [r + 1, c + 1];
        ctx.sfx.thud();
        clearVerdict(ctx);
        paint();
        onFeltSet();
        return;
      }
      if (st.lift) {
        st.onLift?.(r, c);
        return;
      }
      if (st.plain) return;
      if (under(r, c)) ctx.sfx.thud();
      else {
        st.lit.add(v);
        ctx.sfx.chime(pitchOf(st.parts[r], instOf(st.parts[r])), pitchOf(st.parts[c], instOf(st.parts[c])));
        paint();
      }
    });

    /**
     * He sizes the felt over the block with no high note (`L` × `L`): a felt too big names the high cell nearest his
     * corner (`big`), too small the low cell nearest it still ringing (`small`); then done().
     */
    const feltStep = (q, { big, small }, done) => {
      st.feltLive = true;
      paint();
      showGesture(ctx, sh, q, T.feltHow);
      const L = low();
      st.onFelt = (r, c) => {
        if (r === L && c === L) {
          st.feltLive = false;
          st.onFelt = null;
          paint();
          ctx.sfx.good();
          done();
          return;
        }
        ctx.sfx.bad();
        if (r > L || c > L) {
          // the covered cell with a high note nearest his corner
          const rr = Math.min(r, n()) - 1;
          const cc = Math.min(c, n()) - 1;
          ctx.say(big(named(st.parts, rr, cc)), 'bad');
          return;
        }
        // a cell with no high note, not covered, nearest his corner
        let best = null;
        for (let i = 0; i < L; i += 1)
          for (let j = 0; j < L; j += 1) {
            if (i < r && j < c) continue;
            const d = Math.hypot(i + 0.5 - r, j + 0.5 - c);
            if (!best || d < best[2]) best = [i, j, d];
          }
        const [rr, cc] = best;
        ctx.say(small(named(st.parts, rr, cc)), 'bad');
      };
    };

    /** The felt lays itself over the block with no high note, its count running; then done(). */
    const layFelt = (done) => {
      const L = low();
      st.felt = [0, 0];
      paint();
      steps(
        ctx,
        L,
        180,
        (k) => {
          st.felt = [k + 1, k + 1];
          st.counter = (k + 1) * (k + 1);
          ctx.sfx.thud();
          paint();
        },
        done,
      );
    };
    const minus = (none, all) => `$1 - \\dfrac{${none}}{${all}}$ $= \\dfrac{${all - none}}{${all}}$`;

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalSpin, done: k > 0 },
          { text: T.goalFilms, done: k > 1 },
          { text: T.goalFelt, done: k > 2 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the wheel of 4, the films, the felt ──
    const live1 = (next) => {
      const F = S.four;
      setWheel(F.parts, F.high);
      goals(0);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.high1);
        ctx.afterVoice(() => {
          st.spin = true;
          paint();
          showGesture(ctx, sh, T.spinQ, T.spinHow);
          let chimes = 0;
          st.onSpin = () => {
            chimes += 1;
            if (chimes < 3) {
              ctx.say(T.spinAgain);
              return;
            }
            st.onSpin = null;
            st.spin = false;
            goals(1);
            paint();
            ctx.say(T.want);
            ctx.afterVoice(films, 300);
          };
        }, 300);
      }, 300);
      const films = () => {
        st.filmLive = true;
        paint();
        showGesture(ctx, sh, T.filmQ, T.filmHow);
        const la = st.parts.indexOf('la');
        st.onFilm = () => {
          // a film laid on another line stays where he put it, until he carries it again
          if (st.films.a !== la || st.films.b !== la) return;
          st.onFilm = null;
          st.filmLive = false;
          paint();
          ctx.say(T.filmsOk, 'good');
          ctx.afterVoice(count, 300);
        };
      };
      const count = () =>
        askNumber(
          ctx,
          sh,
          {
            q: T.countQ,
            small: TA.numSmall,
            id: 'lo-count',
            key: KEY,
            form: 'live',
            ev: [KEY, leastOf(n(), st.high)],
            judge: (v) =>
              judgeCount(v, {
                right: leastOf(n(), st.high),
                wrongs: { [2 * n() * st.high]: { say: T.count8, family: 'coin' } },
                T: TA,
              }),
          },
          () => {
            ctx.say(T.countOk, 'good');
            goals(2);
            ctx.afterVoice(() => {
              ctx.say(T.feltIdea);
              ctx.afterVoice(
                () =>
                  feltStep(T.feltQ, { big: T.feltBig, small: T.feltSmall }, () => {
                    st.films = { a: null, b: null };
                    st.formula = `$${n() * n()} - ${noneOf(n(), st.high)} = ${leastOf(n(), st.high)}$`;
                    paint();
                    ctx.say(T.feltOk, 'good');
                    ctx.afterVoice(least, 600);
                  }),
                300,
              );
            }, 300);
          },
        );
      const least = () => {
        st.formula = `$p(\\text{aucun la}) = \\dfrac{${noneOf(n(), st.high)}}{${n() * n()}}$`;
        paint();
        askFraction(
          ctx,
          sh,
          {
            q: T.leastQ,
            id: 'lo-least',
            key: KEY,
            form: 'live',
            ev: [KEY, `${leastOf(n(), st.high)}/${n() * n()}`],
            judge: (p, q) =>
              judgeFraction(p, q, {
                right: [leastOf(n(), st.high), n() * n()],
                wrongs: [{ p: noneOf(n(), st.high), q: n() * n(), say: T.least916, family: 'contraire' }],
                total: n() * n(),
                T: TA,
              }),
          },
          () => {
            st.formula = minus(noneOf(n(), st.high), n() * n());
            paint();
            ctx.say(T.leastOk, 'good');
            ctx.afterVoice(() => {
              goals(3);
              next();
            }, 900);
          },
        );
      };
    };

    // ── VIVRE 2: a wheel of 6, three high notes — the felt alone ──
    const live2 = (next) => {
      const X6 = S.six;
      setWheel(X6.parts, X6.high);
      st.formula = '';
      paint();
      ctx.say(T.six);
      ctx.afterVoice(
        () =>
          feltStep(T.sixFeltQ, { big: T.sixFeltBig, small: T.sixFeltSmall }, () =>
            askFraction(
              ctx,
              sh,
              {
                q: T.sixQ,
                id: 'lo-six',
                key: KEY,
                form: 'live',
                ev: [KEY, `${leastOf(n(), st.high)}/${n() * n()}`],
                judge: (p, q) =>
                  judgeFraction(p, q, {
                    right: [leastOf(n(), st.high), n() * n()],
                    wrongs: [{ p: noneOf(n(), st.high), q: n() * n(), say: T.six936, family: 'contraire' }],
                    total: n() * n(),
                    T: TA,
                  }),
              },
              () => {
                st.formula = minus(noneOf(n(), st.high), n() * n());
                paint();
                ctx.say(T.sixOk, 'good');
                ctx.afterVoice(next, 900);
              },
            ),
          ),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'lo-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'lo-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          500,
        );
      });
    };

    // ── PRÉVOIR: a wheel dealt, his fraction, the felt lays itself; a new wheel after a miss ──
    const predict = (next) => {
      let k = 0;
      st.people = [];
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        setWheel(c.parts, c.high);
        st.his = null;
        st.formula = '';
        paint();
        const all = n() * n();
        const right = leastOf(n(), st.high);
        askEstimate(ctx, sh, { q: T.estimateQ(c.what), choices: T.estimate, id: `lo-est-${k}` }, () =>
          askFraction(
            ctx,
            sh,
            {
              q: T.predictQ(c.what),
              id: `lo-pred-${k}`,
              key: KEY,
              form: 'predict',
              ev: [KEY, `${right}/${all}`],
              judge: (p, q) => {
                st.his = `$\\dfrac{${p}}{${q}}$`;
                const ok = q !== 0 && p * all === right * q;
                layFelt(() => {
                  st.formula = minus(noneOf(n(), st.high), all);
                  paint();
                  if (ok) ctx.afterVoice(why, 700);
                  else
                    ctx.afterVoice(() => {
                      k += 1;
                      deal();
                    }, 1600);
                });
                if (ok) return true;
                const family = p * all === noneOf(n(), st.high) * q ? 'contraire' : undefined;
                return { say: T.predNo(p, q), next: true, family };
              },
            },
            () => ctx.say(T.predOk, 'good'),
          ),
        );
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'lo-why', list: S.why, key: KEY, form: 'explain' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(() => {
            st.his = null;
            st.counter = null;
            next();
          }, 700);
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — « aucune » is 25 sur 64: the felt to 25 cells, then the low parts typed ──
    const reverse = (next) => {
      const R = S.reverse;
      const L = Math.round(Math.sqrt(R.none));
      setWheel(
        Array.from({ length: R.n }, (_, i) => ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si', 'do aigu'][i]),
        R.n - L,
        { plain: true },
      );
      st.formula = `$p(\\text{aucune note aiguë}) = \\dfrac{${R.none}}{${R.n * R.n}}$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        st.feltLive = true;
        paint();
        showGesture(ctx, sh, T.reverseFeltQ, T.feltHow);
        st.onFelt = (r, c) => {
          st.counter = r * c;
          paint();
          if (r * c !== R.none) {
            ctx.sfx.bad();
            ctx.say(T.feltCount(r * c), 'bad');
            return;
          }
          st.onFelt = null;
          st.feltLive = false;
          paint();
          ctx.sfx.good();
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: TA.numSmall,
              id: 'lo-reverse',
              key: KEY,
              form: 'reverse',
              judge: (v) => (v * v === R.none ? true : { say: T.reverseNo(v, v * v) }),
            },
            () => {
              st.counter = null;
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          );
        };
      }, 300);
    };

    // ── VARIER: the trap — « exactement un la » ──
    const exact = (next) => {
      const F = S.four;
      setWheel(F.parts, F.high);
      const la = st.parts.indexOf('la');
      st.films = { a: la, b: la };
      st.formula = '';
      st.people = ['M. Lemoine'];
      paint();
      ctx.say(T.exact);
      ctx.afterVoice(() => {
        st.lift = true;
        showGesture(ctx, sh, T.liftQ, T.liftHow);
        st.onLift = (r, c) => {
          clearVerdict(ctx);
          if (r !== la || c !== la) {
            ctx.sfx.bad();
            ctx.say(T.liftNo, 'bad');
            return;
          }
          st.lift = false;
          st.onLift = null;
          st.lifted = true;
          ctx.sfx.good();
          paint();
          ctx.say(T.lifted);
          ctx.afterVoice(
            () =>
              askFraction(
                ctx,
                sh,
                {
                  q: T.exactQ,
                  id: 'lo-exact',
                  key: KEY,
                  form: 'trap',
                  ev: [KEY, `${exactlyOf(n(), st.high)}/${n() * n()}`],
                  judge: (p, q) =>
                    judgeFraction(p, q, {
                      right: [exactlyOf(n(), st.high), n() * n()],
                      wrongs: [{ p: leastOf(n(), st.high), q: n() * n(), say: T.exact716, family: 'exactement' }],
                      total: n() * n(),
                      T: TA,
                    }),
                },
                () => {
                  st.formula = `$p(\\text{exactement un la}) = \\dfrac{${exactlyOf(n(), st.high)}}{${n() * n()}}$`;
                  paint();
                  ctx.say(T.exactOk, 'good');
                  ctx.afterVoice(() => {
                    ctx.say(T.exactAfter);
                    ctx.afterVoice(next, 600);
                  }, 400);
                },
              ),
            300,
          );
        };
      }, 300);
    };

    // ── VARIER: Théo's notebook — a wheel of 2, 2 + 2 ──
    const theo = (next) => {
      const X2 = S.theo;
      setWheel(X2.parts, X2.high);
      st.formula = '$2 + 2 = 4$';
      st.people = [];
      paint();
      ctx.say(T.theo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.theoQ, id: 'lo-theo', list: S.theoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.theoOk, 'good');
            layFelt(() =>
              askFraction(
                ctx,
                sh,
                {
                  q: T.theoProbQ,
                  id: 'lo-theo-prob',
                  key: KEY,
                  form: 'decide',
                  judge: (p, q) =>
                    judgeFraction(p, q, {
                      right: [leastOf(n(), st.high), n() * n()],
                      wrongs: [{ p: n() * n(), q: n() * n(), say: T.count8, family: 'coin' }],
                      total: n() * n(),
                      T: TA,
                    }),
                },
                () => {
                  st.formula = minus(noneOf(n(), st.high), n() * n());
                  st.counter = null;
                  paint();
                  ctx.say(T.theoProbOk, 'good');
                  ctx.afterVoice(next, 900);
                },
              ),
            );
          }),
        300,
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
    beats([live1, live2, dire, predict, reverse, exact, theo, ecrire]).start();
  },
};
