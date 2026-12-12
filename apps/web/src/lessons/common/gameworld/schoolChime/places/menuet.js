/**
 * « La nouvelle sonnerie » — place 2, « Le menuet aux dés » (P2: a probability by counting the favourable cells; the
 * eleven sums are not equiprobable, the cells are). The « salle polyvalente »: the piano, the dice tray and its cup,
 * eleven music stands numbered 2 to 12, the great score on an easel — the table 6 × 6, rows « dé rouge » 1 to 6
 * downwards, columns « dé bleu » 1 to 6 rightwards, each cell its two dice faces and NOT its sum. VIVRE: Mme Arnaud's
 * throw, he THROWS three times, then BRUSHES the cells that call stand 7 (one stroke along the anti-diagonal), stand 2,
 * stand 12; the score cascades into eleven stacks; the probability typed (6 sur 36). DIRE ×2. PRÉVOIR (an event dealt, his
 * fraction, the score paints itself). VARIER (the reverse: the stand as often as 5; ONE wheel of 11 parts; Théo's 4).
 * ÉCRIRE, the window.
 */
import {
  EASEL,
  RED_DIE,
  BLUE_DIE,
  CUP,
  cupSvg,
  SCORE,
  STAND,
  W,
  brushHits,
  cellsWhere,
  dieSvg,
  salleDecor,
  simplest,
  stackAt,
  standsSvg,
  sumCount,
  traySvg,
  wheelSvg,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  beats,
  brush,
  askFraction,
  carry,
  clearVerdict,
  judgeFraction,
  scene,
  showGesture,
  steps,
  tap,
} from './common';

const N = 6;
const TOTAL = N * N;
const id = (r, c) => `${r}-${c}`;
/** The sum a cell (r, c from 0) calls: the red face plus the blue face. */
const sumAt = (r, c) => r + c + 2;
/** The cells of an event (from 0): a list of sums, or « the same face ». */
const cellsOfEvent = (ev) =>
  cellsWhere(N, N, (r, c) => (ev.same ? r === c : ev.sums.includes(r + c))).map(([r, c]) => [r - 1, c - 1]);

export default {
  enter(ctx) {
    const T = ctx.story.talk.menuet;
    const TA = ctx.story.talk.all;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: salleDecor() });
    const { sh } = sc;
    const st = {
      dice: [null, null],
      cup: false, // the cup answers his hand
      throws: 0,
      blink: null,
      litStand: null,
      mode: 'off', // 'brush' | 'stand' | 'off'
      target: null, // the sums the brush paints
      painted: new Map(), // 'r-c' → class
      shown: new Set(), // 'r-c' showing its sum
      counts: {},
      stacks: null, // { s: k } after the cascade
      gone: false, // the score's cells went down to the stands
      wheel: false,
      stroke: null,
      counter: null,
      his: null,
      formula: '',
      people: ['Mme Arnaud'],
      onThrow: null,
      onStand: null,
    };
    // what the walk reads (apps/web/e2e/school-chime.mjs)
    sh.view.crState = () => ({
      dice: [...st.dice],
      throws: st.throws,
      mode: st.mode,
      target: st.target,
      painted: [...st.painted.keys()].sort(),
      shown: [...st.shown].sort(),
      counts: { ...st.counts },
      stacks: st.stacks ? { ...st.stacks } : null,
      his: st.his,
      wheel: st.wheel,
    });

    const scoreSvg = () => {
      const { gx, gy, cell: s } = SCORE;
      let out = `<rect x="${EASEL.x}" y="${EASEL.y}" width="${EASEL.w}" height="${EASEL.h}" rx="10" class="cr-frame cr-frame--easel"/>`;
      out += `<path d="M${EASEL.x + 60} ${EASEL.y + EASEL.h}l-30 120M${EASEL.x + EASEL.w - 60} ${EASEL.y + EASEL.h}l30 120" class="cr-easel-leg"/>`;
      out += `<text x="${gx + (N * s) / 2}" y="${gy - 34}" text-anchor="middle" class="cr-edge">dé bleu</text>`;
      out += `<text class="cr-edge cr-edge--side" text-anchor="middle" x="${gx - 44}" y="${gy + (N * s) / 2}">dé rouge</text>`;
      for (let k = 0; k < N; k += 1) {
        out += dieSvg(gx + k * s + s / 2 - 11, gy - 26, 22, k + 1, BLUE_DIE);
        out += dieSvg(gx - 30, gy + k * s + s / 2 - 11, 22, k + 1, RED_DIE);
      }
      for (let r = 0; r < N; r += 1)
        for (let c = 0; c < N; c += 1) {
          const x = gx + c * s;
          const y = gy + r * s;
          const key = id(r, c);
          const paint = st.painted.get(key) ?? '';
          const gone = st.gone ? ' is-gone' : '';
          out += `<g data-cr-cell="${key}" class="cr-scorecell ${paint}${gone}"><rect x="${x}" y="${y}" width="${s}" height="${s}" class="cr-cell"/>`;
          if (st.shown.has(key))
            out += `<text x="${x + s / 2}" y="${y + s / 2 + 9}" text-anchor="middle" class="cr-sum">${sumAt(r, c)}</text>`;
          else out += `${dieSvg(x + 8, y + 8, 22, r + 1, RED_DIE)}${dieSvg(x + 34, y + 34, 22, c + 1, BLUE_DIE)}`;
          if (st.blink === key)
            out += `<rect x="${x + 2}" y="${y + 2}" width="${s - 4}" height="${s - 4}" rx="6" class="cr-blink"/>`;
          out += '</g>';
        }
      return out;
    };
    const stacksSvg = () => {
      if (!st.stacks) return '';
      let out = '';
      for (const [s, k] of Object.entries(st.stacks))
        for (let i = 0; i < k; i += 1) {
          const [x, y] = stackAt(Number(s), i);
          out += `<rect x="${x - STAND.stack / 2 + 2}" y="${y - STAND.stack / 2 + 2}" width="${STAND.stack - 4}" height="${STAND.stack - 4}" rx="4" class="cr-stackcell"/>`;
        }
      return out;
    };
    const paint = () => {
      let things = scoreSvg();
      things += standsSvg({ counts: st.counts, lit: st.litStand, live: st.mode === 'stand' });
      things += stacksSvg();
      things += traySvg({ red: st.dice[0], blue: st.dice[1], cup: st.cup ? null : CUP });
      if (st.wheel)
        things += wheelSvg(
          370,
          152,
          62,
          Array.from({ length: 11 }, () => ''),
          {
            plain: true,
            names: false,
            numbers: Array.from({ length: 11 }, (_, i) => i + 2),
          },
        );
      st.people.forEach((p, i) => {
        things += who(p, 640 + i * 70, 700);
      });
      things += zeroSvg(880, 700, 0.8);
      sc.set('things', things);
      sc.set('pieces', st.cup ? cupSvg(CUP, true) : '');
      sc.set(
        'front',
        st.stroke ? `<polyline points="${st.stroke.map((p) => p.join(',')).join(' ')}" class="cr-stroke"/>` : '',
      );
      sc.plate('formula', st.formula, W / 2, 30, 'cr-formula');
      sc.plate(
        'counter',
        st.counter === null ? '' : `$${st.counter}$ ${st.counter > 1 ? 'cases' : 'case'}`,
        720,
        556,
        'cr-counter',
      );
      sc.plate('his', st.his === null ? '' : `ton annonce : ${st.his}`, 860, 46, 'cr-his');
    };

    // ── a measure: the stand of the sum lights and the piano plays it ──
    const measure = (s) => {
      st.litStand = s;
      ctx.sfx.measure(s);
    };

    // ── the throw: the cup dragged onto the tray and released, or clicked ──
    // `then` is called with the dice once they rest: his throws go to `st.onThrow`, Mme Arnaud's demo to nothing
    const roll = (fixed = null, then = (dice) => st.onThrow?.(dice)) => {
      st.cup = false;
      ctx.sfx.dice();
      steps(
        ctx,
        5,
        90,
        (k) => {
          st.dice = k < 4 ? [1 + Math.floor(ctx.rand() * 6), 1 + Math.floor(ctx.rand() * 6)] : st.dice;
          if (k === 4) {
            st.dice = fixed ?? [1 + Math.floor(ctx.rand() * 6), 1 + Math.floor(ctx.rand() * 6)];
            st.blink = id(st.dice[0] - 1, st.dice[1] - 1);
            measure(st.dice[0] + st.dice[1]);
          }
          paint();
        },
        () => then(st.dice),
      );
    };
    carry(ctx, sc, {
      radius: 220,
      piece: (pid) => (pid === 'cup' && st.cup ? { at: CUP, svg: (x, y) => cupSvg([x, y], false) } : null),
      targets: () => [{ c: [370, 280] }],
      drop: () => {
        ctx.touch?.();
        clearVerdict(ctx);
        roll();
        return true;
      },
      click: () => {
        if (!st.cup) return;
        ctx.touch?.();
        clearVerdict(ctx);
        roll();
      },
    });

    // ── the brush: a stroke along cells, or a cell tapped ──
    const brushCells = (hits) => {
      if (st.mode !== 'brush' || !hits.length) return;
      clearVerdict(ctx);
      let wrong = null;
      for (const [r, c] of hits) {
        const key = id(r, c);
        const s = sumAt(r, c);
        st.shown.add(key);
        if (st.target.includes(s)) {
          if (st.painted.has(key)) st.painted.delete(key);
          else st.painted.set(key, 'is-paint');
        } else if (wrong === null) wrong = s;
      }
      paint();
      if (wrong !== null) {
        measure(wrong);
        paint();
        ctx.sfx.bad();
        ctx.say(T.notOf(wrong), 'bad');
      } else ctx.sfx.tap();
      st.onBrush?.();
    };
    brush(ctx, sc, {
      live: () => st.mode === 'brush',
      zone: ([x, y]) =>
        x >= SCORE.gx && x <= SCORE.gx + N * SCORE.cell && y >= SCORE.gy && y <= SCORE.gy + N * SCORE.cell,
      draw: (pts) => {
        st.stroke = pts;
        sc.set('front', pts ? `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" class="cr-stroke"/>` : '');
      },
      end: (pts) => {
        st.stroke = null;
        brushCells(brushHits(SCORE, pts, N, N));
      },
    });
    tap(ctx, sc, 'cell', (v) => {
      if (st.mode !== 'brush') return;
      ctx.touch?.();
      brushCells([v.split('-').map(Number)]);
    });
    tap(ctx, sc, 'stand', (v) => {
      ctx.touch?.();
      const s = Number(v);
      if (st.mode === 'stand') {
        st.onStand?.(s);
        return;
      }
      measure(s);
      paint();
    });

    /** He paints the cells of the sums `sums`; once they are all painted, done(). */
    const paintSums = (sums, q, done) => {
      st.target = sums;
      st.mode = 'brush';
      showGesture(ctx, sh, q, T.brushHow);
      const want = cellsOfEvent({ sums });
      st.onBrush = () => {
        const all = want.every(([r, c]) => st.painted.get(id(r, c)) === 'is-paint');
        if (!all) return;
        st.onBrush = null;
        st.mode = 'off';
        for (const s of sums) st.counts[s] = sumCount(s);
        paint();
        done();
      };
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalThrow, done: k > 0 },
          { text: T.goalPaint, done: k > 1 },
          { text: T.goalProb, done: k > 2 },
        ],
        ctx.place.name,
      );

    /** Every cell goes down under its stand, diagonal after diagonal: eleven stacks. */
    const cascade = (done) => {
      st.stacks = {};
      st.painted = new Map();
      for (let r = 0; r < N; r += 1) for (let c = 0; c < N; c += 1) st.shown.add(id(r, c));
      paint();
      steps(
        ctx,
        11,
        220,
        (k) => {
          const s = k + 2;
          st.stacks[s] = sumCount(s);
          st.counts[s] = sumCount(s);
          if (k === 10) st.gone = true;
          ctx.sfx.tap();
          paint();
        },
        done,
      );
    };

    // ── VIVRE 1: the throws, then the brush on the 7, the 2, the 12; the cascade ──
    const live1 = (next) => {
      goals(0);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.history);
        ctx.afterVoice(() => {
          ctx.say(T.arnaud);
          // the cup comes to him once her dice rest AND her sentence is said, whichever comes last
          let waiting = 2;
          const both = (fn) => () => {
            waiting -= 1;
            if (!waiting) fn();
          };
          const hisTurn = both(() => {
            st.people = ['Nora', 'Yasmine'];
            st.cup = true;
            paint();
            showGesture(ctx, sh, T.throwQ, T.throwHow);
            st.onThrow = ([a, b]) => {
              st.throws += 1;
              ctx.say(T.thrown(a, b, a + b));
              if (st.throws < 3) {
                st.cup = true;
                paint();
                return;
              }
              st.onThrow = null;
              goals(1);
              ctx.afterVoice(() => {
                st.blink = null;
                st.litStand = null;
                paint();
                ctx.say(T.nora);
                ctx.afterVoice(() => {
                  ctx.say(T.yasmine);
                  ctx.afterVoice(
                    () =>
                      paintSums([S.first], T.brushQ, () => {
                        ctx.say(T.sevenDone, 'good');
                        ctx.afterVoice(
                          () =>
                            paintSums([S.ends[0]], T.twoQ, () => {
                              ctx.say(T.twoDone, 'good');
                              ctx.afterVoice(
                                () =>
                                  paintSums([S.ends[1]], T.twelveQ, () => {
                                    ctx.say(T.twelveDone, 'good');
                                    ctx.afterVoice(() => {
                                      ctx.say(T.cascade);
                                      // Yasmine speaks once the cascade is down AND its sentence is said: never cut
                                      cascade(() =>
                                        ctx.afterVoice(() => {
                                          ctx.say(T.yasmine2);
                                          ctx.afterVoice(() => {
                                            goals(2);
                                            next();
                                          }, 500);
                                        }, 300),
                                      );
                                    }, 400);
                                  }),
                                300,
                              );
                            }),
                          300,
                        );
                      }),
                    200,
                  );
                }, 300);
              }, 600);
            };
          });
          ctx.later(() => roll(S.demo, hisTurn), 400);
          ctx.afterVoice(hisTurn, 600);
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: the probability of the measure 7 ──
    const live2 = (next) =>
      askFraction(
        ctx,
        sh,
        {
          q: T.probQ,
          id: 'me-prob',
          key: KEY,
          form: 'live',
          ev: [KEY, `${sumCount(S.first)}/${TOTAL}`],
          judge: (p, q) =>
            judgeFraction(p, q, {
              right: [sumCount(S.first), TOTAL],
              wrongs: [
                { p: 1, q: 11, say: T.prob11, family: 'sommes-egales' },
                { p: sumCount(S.first), q: 11, say: T.prob611, family: 'sommes-egales' },
              ],
              total: TOTAL,
              T: TA,
            }),
        },
        () => {
          const [a, b] = simplest(sumCount(S.first), TOTAL);
          st.formula = `$p(\\text{mesure } ${S.first}) = \\dfrac{${sumCount(S.first)}}{${TOTAL}}$ $= \\dfrac{${a}}{${b}}$`;
          paint();
          ctx.say(T.probOk, 'good');
          ctx.afterVoice(() => {
            goals(3);
            next();
          }, 900);
        },
      );

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.shown = new Set();
      st.painted = new Map([
        [id(1, 4), 'is-paint'],
        [id(4, 1), 'is-paint'],
      ]);
      st.gone = false;
      st.stacks = null;
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'me-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'me-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          500,
        );
      });
    };

    /** The score paints the cells of an event by itself, its counter running; then done(). */
    const run = (ev, done) => {
      const cells = cellsOfEvent(ev);
      st.counter = 0;
      paint();
      steps(
        ctx,
        cells.length,
        160,
        (k) => {
          const [r, c] = cells[k];
          st.painted.set(id(r, c), 'is-paint');
          st.shown.add(id(r, c));
          st.counter = k + 1;
          ctx.sfx.tap();
          paint();
        },
        () => {
          if (!ev.same) for (const s of ev.sums) st.counts[s] = sumCount(s);
          paint();
          done();
        },
      );
    };

    // ── PRÉVOIR: an event dealt, his fraction, the score paints itself; a new event after a miss ──
    const predict = (next) => {
      let k = 0;
      st.people = [];
      const deal = () => {
        const ev = S.predict[k % S.predict.length];
        const right = cellsOfEvent(ev).length;
        st.painted = new Map();
        st.shown = new Set();
        st.counts = {};
        st.counter = null;
        st.his = null;
        st.formula = '';
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ(ev.label), choices: T.estimate, id: `me-est-${k}` }, () =>
          askFraction(
            ctx,
            sh,
            {
              q: T.predictQ(ev.label),
              id: `me-pred-${k}`,
              key: KEY,
              form: 'predict',
              ev: [KEY, `${right}/${TOTAL}`],
              judge: (p, q) => {
                st.his = `$\\dfrac{${p}}{${q}}$`;
                const ok = q !== 0 && p * TOTAL === right * q;
                run(ev, () => {
                  st.formula = `$p = \\dfrac{${right}}{${TOTAL}}$`;
                  paint();
                  if (ok) ctx.afterVoice(why, 700);
                  else
                    ctx.afterVoice(() => {
                      k += 1;
                      deal();
                    }, 1600);
                });
                if (ok) return true;
                return { say: T.predNo(p, q), next: true, family: q === 11 ? 'sommes-egales' : undefined };
              },
            },
            () => ctx.say(T.predOk, 'good'),
          ),
        );
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'me-why', list: S.why, key: KEY, form: 'explain' }, () => {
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

    // ── VARIER: the reverse — which stand is called as often as the 5 ──
    const reverse = (next) => {
      const five = S.reverse;
      st.painted = new Map(cellsOfEvent({ sums: [five] }).map(([r, c]) => [id(r, c), 'is-paint']));
      st.shown = new Set(st.painted.keys());
      st.counts = { [five]: sumCount(five) };
      st.formula = '';
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        st.mode = 'stand';
        paint();
        showGesture(ctx, sh, T.reverseQ, T.reverseHow);
        st.onStand = (s) => {
          clearVerdict(ctx);
          measure(s);
          if (s === five) {
            paint();
            ctx.say(T.reverseSelf, 'bad');
            return;
          }
          // his stand's diagonal painted beside the 5's; it stays until he picks another
          for (const [k, cls] of [...st.painted]) if (cls === 'is-paint2') st.painted.delete(k);
          for (const k of Object.keys(st.counts)) if (Number(k) !== five) delete st.counts[k];
          for (const [r, c] of cellsOfEvent({ sums: [s] })) {
            st.painted.set(id(r, c), 'is-paint2');
            st.shown.add(id(r, c));
          }
          st.counts[s] = sumCount(s);
          paint();
          if (sumCount(s) === sumCount(five)) {
            ctx.sfx.good();
            st.mode = 'off';
            st.onStand = null;
            paint();
            ctx.say(T.reverseOk, 'good');
            ctx.afterVoice(next, 900);
            return;
          }
          ctx.sfx.bad();
          ctx.learn.miss('sommes-egales', {});
          ctx.say(T.reverseNo(s, sumCount(s)), 'bad');
        };
      }, 300);
    };

    // ── VARIER: the trap — ONE wheel of 11 equal parts ──
    const wheel = (next) => {
      const parts = S.wheel.to - S.wheel.from + 1;
      st.painted = new Map();
      st.shown = new Set();
      st.counts = {};
      st.dice = [null, null];
      st.wheel = true;
      paint();
      ctx.say(T.wheel);
      ctx.afterVoice(
        () =>
          askFraction(
            ctx,
            sh,
            {
              q: T.wheelQ,
              id: 'me-wheel',
              key: KEY,
              form: 'trap',
              ev: [KEY, `1/${parts}`],
              judge: (p, q) => {
                if (q !== 0 && p * parts === q) return true;
                if (q !== 0 && p * TOTAL === sumCount(S.first) * q) return { say: T.wheelNo, family: 'sommes-egales' };
                if (q !== parts) return { say: T.wheelDenom(q) };
                return { say: TA.numer(p) };
              },
            },
            () => {
              st.formula = `$p(7) = \\dfrac{1}{${parts}}$`;
              paint();
              ctx.say(T.wheelOk, 'good');
              ctx.afterVoice(() => {
                ctx.say(T.wheelAfter);
                ctx.afterVoice(() => {
                  st.wheel = false;
                  next();
                }, 600);
              }, 400);
            },
          ),
        300,
      );
    };

    // ── VARIER: Théo's notebook — the measure 4 ──
    const theo = (next) => {
      const s = S.theo;
      st.formula = `$1 + 3$ et $2 + 2$`;
      paint();
      ctx.say(T.theo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.theoQ, id: 'me-theo', list: S.theoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.theoOk, 'good');
            run({ sums: [s] }, () =>
              askFraction(
                ctx,
                sh,
                {
                  q: T.theoProbQ,
                  id: 'me-theo-prob',
                  key: KEY,
                  form: 'decide',
                  judge: (p, q) =>
                    judgeFraction(p, q, {
                      right: [sumCount(s), TOTAL],
                      wrongs: [{ p: 2, q: TOTAL, say: TA.numer(2), family: 'ordre' }],
                      total: TOTAL,
                      T: TA,
                    }),
                },
                () => {
                  st.formula = `$p(\\text{mesure } ${s}) = \\dfrac{${sumCount(s)}}{${TOTAL}}$`;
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
    beats([live1, live2, dire, predict, reverse, wheel, theo, ecrire]).start();
  },
};
