/**
 * « La course de caisses à savon » — place 1, « Le garage » (P1: the points aligned in the SAME ORDER). M. Lefèvre's
 * garage floor seen from above (3,2 px/cm, a ruler « 50 cm »): La Boulonnée, its X chassis, its four wheel clamps;
 * the workbench on the right. The unknown is the ORDER — on which side of the bolt a wheel goes.
 * VIVRE: Ilan's blue front wheel carried across the bolt, « Pousser » (one drag, one push); the seat bar's blue end on
 * its hole; Maëlys's two front wheels on the rear halves (parallel, no nose); M. Lefèvre's two cards. A plank tapped
 * writes its order, the bolt tapped shows the two halves. DIRE, PRÉVOIR (an order read in a sentence, the cart built
 * to scale and pushed; a new cart after a miss), VARIER (the order of another team's planks written with three
 * letters; « la patte décalée »; Tiago's Mini, then its wheel carried across), ÉCRIRE, the window.
 */
import {
  cartFrom,
  cartOf,
  cartSvg,
  garageDecor,
  orderOf,
  plankPx,
  poseAt,
  round,
  sketchSvg,
  texN,
  turnOf,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, beats, carry, clearVerdict, scene, showGesture, tap } from './common';

const TEAM_V = { ox: 400, oy: 360, k: 3.2 };
const BIG_V = { ox: 400, oy: 370, k: 6.4 };
const PATTE_V = { ox: 420, oy: 350, k: 4.8 };
/** The three seats of the order row, and where the letters wait on the bench. */
const SEATS = [
  [300, 650],
  [400, 650],
  [500, 650],
];
const BENCH = [
  [860, 220],
  [860, 310],
  [860, 400],
];
const same = (a, b) => Math.abs(a - b) < 1e-6;

export default {
  enter(ctx) {
    const T = ctx.story.talk.garage;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: garageDecor() });
    const { sh } = sc;
    const team = S.team;
    const st = {
      view: 'team',
      V: TEAM_V,
      // the cart on the floor: its rear lengths and its wheels' signed places (t < 0: the front half)
      cart: { r: team.r, OB: team.OB, OC: team.OC, tM: -team.OM, tN: team.ON, off: 0 },
      front: 75,
      live: null, // the wheel he may carry: 'N' | 'M' | 'seat' | null
      pose: null,
      chips: {},
      halves: false,
      seat: null, // [tRed, tBlue] | null
      seatTone: '',
      sketch: null,
      row: null, // { plank, letters: [{ l, at: 'bench' | 0 | 1 | 2 }], truth }
      rowsDone: [],
      bracket: false,
      patteLive: false,
      push: null,
      who: ['Ilan', 160],
      formula: '',
      letters: ['M', 'B', 'N', 'C'],
    };
    // what the walk reads (apps/web/e2e/soapbox-race.mjs)
    sh.view.ksState = () => ({
      view: st.view,
      tM: st.cart.tM,
      tN: st.cart.tN,
      live: st.live,
      rolled: Boolean(st.pose),
      straight: turnOf(cartOf(st.cart)).straight,
      chips: { ...st.chips },
      halves: st.halves,
      seat: st.seat,
      row: st.row && st.row.letters.map((x) => [x.l, x.at]),
      bracket: st.bracket,
    });

    const cart = () => cartOf(st.cart);
    const paint = () => {
      let things = '';
      let pieces = '';
      if (st.sketch) things += sketchSvg(480, 330, st.sketch);
      else {
        const c = cart();
        things += cartSvg(c, st.V, {
          front: st.front,
          ticks: st.view === 'team',
          axles: true,
          pose: st.pose,
          hide: st.live && st.live !== 'seat' ? st.live : null,
          halves: st.halves,
          seat: st.seat,
          seatTone: st.seatTone,
          bracket: st.bracket,
          letters: st.letters,
        });
        if (st.view === 'team')
          things += `<g transform="translate(40 690)"><line x1="0" y1="0" x2="${50 * TEAM_V.k}" y2="0" stroke="#16203d" stroke-width="3"/><text class="ks-tick" x="${25 * TEAM_V.k}" y="-8" text-anchor="middle">50 cm</text></g>`;
        // the order a plank wrote, on its own side of the cart, at mid-height: clear of the planks, the persons and Zéro
        for (const plank of ['red', 'blue']) {
          if (!st.chips[plank]) continue;
          const x = plank === 'red' ? 690 : 110;
          const y = 470;
          things += `<g class="ks-order ks-order--${plank}"><rect x="${x - 58}" y="${y - 17}" width="116" height="34" rx="10"/><text x="${x}" y="${y + 7}" text-anchor="middle">${st.chips[plank]}</text></g>`;
        }
        if (st.patteLive) {
          const m0 = plankPx(st.V, c, 'red', c.tM);
          const m1 = [round(st.V.ox + st.V.k * c.M[0]), round(st.V.oy + st.V.k * c.M[1])];
          things += `<line class="ks-hitline" x1="${m0[0]}" y1="${m0[1]}" x2="${m1[0]}" y2="${m1[1]}" data-ks-patte="1"/><circle class="ks-pulse" cx="${m1[0]}" cy="${m1[1]}" r="26" data-ks-patte="1"/>`;
        }
        // the piece he may carry
        if (st.live === 'N' || st.live === 'M') {
          const p = wheelAt(st.live);
          pieces += clampSvg(`wheel-${st.live}`, p, st.live === 'M' ? 'red' : 'blue');
        }
        if (st.live === 'seat') pieces += clampSvg('seat', seatEnd(), 'blue', 'is-seat');
      }
      if (st.row) {
        SEATS.forEach(([x, y], i) => {
          things += `<rect class="ks-seatbox" x="${x - 36}" y="${y - 30}" width="72" height="60" rx="12"/><text class="ks-caption ks-caption--small" x="${x}" y="${y + 50}" text-anchor="middle">${i + 1}</text>`;
        });
        for (const x of st.row.letters) pieces += letterSvg(`letter-${x.l}`, x.l, letterPos(x), st.row.tone);
      }
      for (const [plank, text] of st.rowsDone)
        things += `<text class="ks-caption" x="${plank === 'rouge' ? 40 : 40}" y="${plank === 'rouge' ? 120 : 150}">planche ${plank} : ${text}</text>`;
      const [name, x] = st.who;
      things += who(name, x, 690) + zeroSvg(70, 690, 0.85);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula.replace(/\$ \$/g, '$\u2003\u2003$'), 480, 30, 'ks-formula');
    };
    /** Where the carried wheel sits now (pixels). */
    const wheelAt = (id) => {
      const c = cart();
      return [round(st.V.ox + st.V.k * c[id][0]), round(st.V.oy + st.V.k * c[id][1])];
    };
    const seatEnd = () => plankPx(st.V, cart(), 'blue', st.seat?.[1] ?? 12);
    const clampSvg = (id, [x, y], tone, cls = '') =>
      `<g class="ks-clamp ks-clamp--${tone} ${cls}" data-ks-piece="${id}"><circle cx="${x}" cy="${y}" r="26" class="ks-hit"/><circle cx="${x}" cy="${y}" r="15"/><rect x="${x - 5}" y="${y - 13}" width="10" height="26" rx="3" class="ks-clamp__wheel"/></g>`;
    const letterSvg = (id, l, [x, y], tone = '') =>
      `<g class="ks-letterchip ${tone}" data-ks-piece="${id}"><rect x="${x - 30}" y="${y - 26}" width="60" height="52" rx="12"/><text x="${x}" y="${y + 10}" text-anchor="middle">${l}</text></g>`;
    const letterPos = (x) => (x.at === 'bench' ? BENCH[st.row.letters.indexOf(x)] : SEATS[x.at]);

    /** The holes of a plank a wheel can be clamped on: whole centimetres both sides of O, and the plan's own holes. */
    const holes = (plank, extra = []) => {
      const c = cart();
      const end = plank === 'red' ? c.OB : c.OC;
      const list = [];
      for (let t = -st.front; t <= end - 4; t += 1) if (Math.abs(t) >= 4) list.push(t);
      for (const t of extra) if (!list.some((u) => same(u, t))) list.push(t);
      return list.map((t) => ({ c: plankPx(st.V, c, plank, t), t }));
    };
    /** The cart rolls 2 m (straight: a short run down the driveway), then `done(turn)`. */
    const roll = (done) => {
      const c = cart();
      const turn = turnOf(c);
      const S0 = turn.straight ? 30 : 200;
      ctx.sfx.whoosh?.();
      for (let i = 1; i <= 20; i += 1)
        ctx.later(() => {
          st.pose = poseAt(c, (S0 * i) / 20);
          paint();
          if (i === 20) done(turn);
        }, i * 55);
    };
    /** Maëlys pulls the cart back to where it stood: his setting at rest again, then `done`. */
    const back = (done) => {
      const from = st.pose;
      if (!from) return done?.();
      for (let i = 1; i <= 8; i += 1)
        ctx.later(() => {
          const k = 1 - i / 8;
          st.pose = i === 8 ? null : { ...from, deg: from.deg * k, dy: from.dy * k };
          paint();
          if (i === 8) done?.();
        }, i * 50);
    };
    const pushButton = (onPush) => {
      const b = ctx.button(T.pushBtn, 'ga-push', 'k2-btn--go');
      sh.dock.append(b);
      b.onclick = () => {
        ctx.touch?.();
        clearVerdict(ctx);
        onPush(b);
      };
      return b;
    };

    // ── the wheels, the seat's end and the letters: carried ──
    let onWheel = null;
    let onSeat = null;
    let onRow = null;
    carry(ctx, sc, {
      radius: 60,
      piece: (id) => {
        if (id.startsWith('wheel-') && st.live === id.slice(6)) {
          const tone = st.live === 'M' ? 'red' : 'blue';
          return { at: wheelAt(st.live), svg: (x, y) => clampSvg('', [x, y], tone, 'is-held') + holeLabel(x, y) };
        }
        if (id === 'seat' && st.live === 'seat')
          return { at: seatEnd(), svg: (x, y) => clampSvg('', [x, y], 'blue', 'is-held') };
        if (id.startsWith('letter-') && st.row?.live) {
          const x = st.row.letters.find((y) => `letter-${y.l}` === id);
          return { at: letterPos(x), svg: (px, py) => letterSvg('', x.l, [px, py], 'is-held') };
        }
        return null;
      },
      targets: (id) => {
        if (id.startsWith('wheel-')) return holes(id === 'wheel-M' ? 'red' : 'blue', st.extraHoles ?? []);
        if (id === 'seat') return holes('blue');
        return SEATS.map((c, i) => ({ c, slot: i }));
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id.startsWith('wheel-')) {
          st.pose = null;
          if (id === 'wheel-M') st.cart.tM = slot.t;
          else st.cart.tN = slot.t;
          ctx.sfx.tap?.();
          paint();
          onWheel?.();
          return true;
        }
        if (id === 'seat') {
          st.seat = [st.seat[0], slot.t];
          ctx.sfx.tap?.();
          paint();
          onSeat?.(slot.t);
          return true;
        }
        putLetter(id.slice(7), slot.slot);
        return true;
      },
      click: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        // a click carries the wheel to the same distance on the other side of the bolt
        if (id.startsWith('wheel-')) {
          st.pose = null;
          if (id === 'wheel-M') st.cart.tM = -st.cart.tM;
          else st.cart.tN = -st.cart.tN;
          ctx.sfx.tap?.();
          paint();
          onWheel?.();
          return;
        }
        if (id.startsWith('letter-')) {
          const x = st.row.letters.find((y) => `letter-${y.l}` === id);
          const free = [0, 1, 2].find((i) => !st.row.letters.some((y) => y.at === i));
          putLetter(x.l, x.at === 'bench' ? (free ?? 0) : 'bench');
        }
      },
    });
    /** The distance of the hole under a carried wheel, written beside it. */
    const holeLabel = (x, y) => {
      const list = holes(st.live === 'M' ? 'red' : 'blue', st.extraHoles ?? []);
      let best = null;
      for (const h of list)
        if (!best || Math.hypot(h.c[0] - x, h.c[1] - y) < Math.hypot(best.c[0] - x, best.c[1] - y)) best = h;
      if (!best) return '';
      return `<g class="ks-loupe"><rect x="${x + 22}" y="${y - 52}" width="150" height="34" rx="10"/><text x="${x + 97}" y="${y - 29}" text-anchor="middle">${texN(Math.abs(best.t), 1).replace('{,}', ',')} cm ${best.t < 0 ? 'devant' : 'derrière'}</text></g>`;
    };
    const putLetter = (l, at) => {
      const x = st.row.letters.find((y) => y.l === l);
      const other = st.row.letters.find((y) => y !== x && y.at === at);
      if (other) other.at = x.at;
      x.at = at;
      st.row.tone = '';
      ctx.sfx.tap?.();
      paint();
      onRow?.();
    };

    // ── a plank tapped writes its order; the bolt tapped shows the two halves ──
    tap(ctx, sc, 'plank', (plank) => {
      if (st.sketch || st.row) return;
      ctx.touch?.();
      const c = cart();
      const [f, b, n, cc] = st.letters;
      st.chips[plank] = plank === 'red' ? orderOf(c.tM, c.OB, [f, b]) : orderOf(c.tN, c.OC, [n, cc]);
      ctx.sfx.tap?.();
      paint();
    });
    tap(ctx, sc, 'bolt', () => {
      if (st.sketch) return;
      ctx.touch?.();
      st.halves = !st.halves;
      ctx.sfx.tap?.();
      paint();
    });
    tap(ctx, sc, 'patte', () => {
      if (!st.patteLive) return;
      ctx.touch?.();
      st.patteLive = false;
      st.bracket = true;
      paint();
      st.onPatte?.();
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalIlan, done: k > 0 },
          { text: T.goalSeat, done: k > 1 },
        ],
        ctx.place.name,
      );
    const ratios = (c) =>
      `$\\dfrac{OM}{OB} = \\dfrac{${texN(c.OM)}}{${texN(c.OB)}}$ $\\dfrac{ON}{OC} = \\dfrac{${texN(c.ON)}}{${texN(c.OC)}}$`;

    // ── VIVRE 1: Ilan's wheel — one drag, one push ──
    const live1 = (next) => {
      st.cart.tN = team.ON; // Ilan's clamp: 60 cm, on the REAR half
      st.formula = `${ratios(team)} $= ${texN(team.OM / team.OB)}$`;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.ilan);
        ctx.afterVoice(() => {
          roll(() => {
            ctx.say(T.ilanSpin);
            ctx.afterVoice(() => {
              back();
              st.live = 'N';
              paint();
              showGesture(ctx, sh, T.ilanQ, T.ilanHow);
              let first = true;
              const push = pushButton((b) => {
                b.disabled = true;
                st.live = null;
                roll((turn) => {
                  if (turn.straight) {
                    if (first) ctx.learn.ok(KEY, 'live');
                    st.chips = { red: 'M, O, B', blue: 'N, O, C' };
                    ctx.sfx.good();
                    paint();
                    ctx.say(T.ilanOk, 'good');
                    ctx.afterVoice(() => {
                      goals(1);
                      next();
                    }, 700);
                    return;
                  }
                  first = false;
                  ctx.sfx.bad();
                  ctx.learn.miss('ordre', {});
                  ctx.say(T.wrongSide(st.cart.tN, turn.far), 'bad');
                  ctx.later(
                    () =>
                      back(() => {
                        st.live = 'N';
                        b.disabled = false;
                        paint();
                      }),
                    900,
                  );
                });
              });
              onWheel = () => {
                push.disabled = false;
              };
            }, 300);
          });
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: the seat bar, then Maëlys's two wheels on the rear halves ──
    const live2 = (next) => {
      st.pose = null;
      st.seat = [S.seat.red, 12];
      st.seatTone = '';
      st.live = 'seat';
      st.who = ['M. Lefèvre', 700];
      st.formula = `$OM_{\\text{barre}} = ${texN(S.seat.red)}$ cm`;
      paint();
      ctx.say(T.seat);
      ctx.afterVoice(() => showGesture(ctx, sh, T.seatQ, T.seatHow), 300);
      let first = true;
      onSeat = (t) => {
        const ok = same(t, S.seat.blue);
        st.seatTone = ok ? 'ok' : 'no';
        paint();
        if (!ok) {
          first = false;
          ctx.sfx.bad();
          ctx.learn.miss('ordre', {});
          ctx.say(t < 0 ? T.seatFront : T.seatOff(t), 'bad');
          return;
        }
        onSeat = null;
        st.live = null;
        if (first) ctx.learn.ok(KEY, 'live');
        st.formula = `$\\dfrac{${texN(S.seat.red)}}{${team.OB}} = ${texN(S.seat.red / team.OB)}$ $\\dfrac{${S.seat.blue}}{${team.OC}} = ${texN(S.seat.blue / team.OC)}$`;
        ctx.sfx.good();
        paint();
        ctx.say(T.seatOk, 'good');
        ctx.afterVoice(() => {
          goals(2);
          st.who = ['Maëlys', 700];
          st.seat = null;
          paint();
          ctx.say(T.nose);
          ctx.afterVoice(() => {
            st.cart.tM = team.OM;
            st.cart.tN = team.ON;
            st.chips = {};
            paint();
            roll(() => {
              ctx.say(T.noseDone);
              ctx.afterVoice(() => {
                st.pose = null;
                st.cart.tM = -team.OM;
                st.cart.tN = -team.ON;
                st.who = ['M. Lefèvre', 700];
                paint();
                ctx.say(T.rule1);
                ctx.afterVoice(() => {
                  ctx.say(T.rule2);
                  ctx.afterVoice(next, 700);
                }, 400);
              }, 400);
            });
          }, 300);
        }, 700);
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.formula = '';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ga-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.sketch = { red: 'M, O, B', blue: 'O, C, N' };
          paint();
          ctx.say(T.dire2);
          ctx.afterVoice(
            () =>
              askChoice(ctx, sh, { q: T.dire2Q, id: 'ga-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
                st.sketch = { ...st.sketch, lines: true };
                paint();
                ctx.say(T.named2, 'good');
                ctx.afterVoice(next, 900);
              }),
            300,
          );
        }, 500);
      });
    };

    // ── PRÉVOIR: an order read in a sentence; the cart built to scale and pushed; a new cart after a miss ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const p = S.predict[k % S.predict.length];
        st.sketch = { red: p.red, blue: p.blue };
        st.pose = null;
        st.chips = {};
        st.formula = `$\\dfrac{${texN(p.OM)}}{${texN(p.OB)}} = \\dfrac{${texN(p.ON)}}{${texN(p.OC)}}$`;
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `ga-est-${k}` }, (pick) => {
          const b = ctx.button(T.predictBtn, `ga-build-${k}`, 'k2-btn--go');
          showGesture(ctx, sh, T.estimateQ);
          sh.dock.append(b);
          b.onclick = () => {
            ctx.touch?.();
            b.disabled = true;
            const c = cartFrom({ ...p, sideM: p.red.startsWith('M') ? 1 : -1, sideN: p.blue.startsWith('N') ? 1 : -1 });
            st.sketch = null;
            st.view = 'predict';
            st.V = BIG_V;
            st.front = Math.max(p.OM, p.ON) + 6;
            st.cart = { r: c.r, OB: c.OB, OC: c.OC, tM: c.tM, tN: c.tN, off: 0 };
            st.chips = { red: orderOf(c.tM, c.OB, ['M', 'B']), blue: orderOf(c.tN, c.OC, ['N', 'C']) };
            paint();
            roll((turn) => {
              const right = (pick === 'oui') === turn.straight;
              ctx.evidence(true, KEY, turn.straight ? 1 : 0, pick === 'oui' ? 1 : 0);
              if (right) {
                ctx.sfx.good();
                ctx.say(T.predOk, 'good');
                ctx.afterVoice(why, 700);
                return;
              }
              ctx.sfx.bad();
              ctx.learn.miss('ordre', {});
              ctx.say(T.predNo, 'bad');
              ctx.afterVoice(() => {
                k += 1;
                deal();
              }, 1400);
            });
          };
        });
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'ga-why', list: S.why, key: KEY, form: 'predict' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(next, 700);
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the order of another team's planks, written with three letters ──
    const reverse = (next) => {
      const R = S.reverse;
      const c = cartFrom(R);
      st.view = 'reverse';
      st.sketch = null;
      st.V = BIG_V;
      st.front = Math.max(R.OM, R.ON) + 6;
      st.cart = { r: c.r, OB: c.OB, OC: c.OC, tM: c.tM, tN: c.tN, off: 0 };
      st.pose = null;
      st.chips = {};
      st.formula = '';
      st.who = ['Maëlys', 700];
      paint();
      ctx.say(T.reverse);
      const rowOf = (plank, letters, truth, then) => {
        st.row = { plank, live: true, tone: '', truth, letters: ctx.shuffle(letters).map((l) => ({ l, at: 'bench' })) };
        paint();
        showGesture(ctx, sh, T.rowQ(plank), T.rowHow);
        onRow = () => {
          const seated = [0, 1, 2].map((i) => st.row.letters.find((x) => x.at === i)?.l);
          if (seated.some((l) => !l)) return;
          const want = truth.split(', ');
          const ok = seated.join() === want.join() || seated.join() === [...want].reverse().join();
          if (!ok) {
            const wrong = seated.find((l, i) => l !== want[i]);
            st.row.tone = 'is-no';
            paint();
            ctx.sfx.bad();
            ctx.learn.miss('ordre', {});
            ctx.say(T.rowNo(wrong), 'bad');
            return;
          }
          onRow = null;
          st.rowsDone.push([plank, seated.join(', ')]);
          st.row = null;
          ctx.sfx.good();
          paint();
          ctx.say(T.rowOk, 'good');
          ctx.afterVoice(then, 500);
        };
      };
      ctx.afterVoice(
        () =>
          rowOf('rouge', ['M', 'O', 'B'], R.red, () =>
            rowOf('bleue', ['N', 'O', 'C'], R.blue, () =>
              askChoice(ctx, sh, { q: T.sameQ, id: 'ga-same', list: S.sameList, key: KEY, form: 'reverse' }, () => {
                st.rowsDone = [];
                roll(() => {
                  ctx.say(T.sameOk, 'good');
                  ctx.afterVoice(next, 700);
                });
              }),
            ),
          ),
        300,
      );
    };

    // ── VARIER: the trap — « la patte décalée » ──
    const patte = (next) => {
      const P = S.patte;
      const c = cartFrom(P);
      st.view = 'patte';
      st.V = PATTE_V;
      st.front = Math.max(P.OM, P.ON) + 6;
      st.cart = { r: c.r, OB: c.OB, OC: c.OC, tM: c.tM, tN: c.tN, off: c.off };
      st.pose = null;
      st.chips = {};
      st.formula = `$\\dfrac{${P.OM}}{${P.OB}} = \\dfrac{${texN(P.ON)}}{${P.OC}}$`;
      paint();
      ctx.say(T.patte);
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.patteQ);
        pushButton((b) => {
          b.disabled = true;
          roll(() => {
            ctx.sfx.bad();
            ctx.say(T.patteTurn);
            // Maëlys pulls it back onto its spot: the patte is tapped on the cart at rest, where its line is drawn
            ctx.later(
              () =>
                back(() => {
                  st.patteLive = true;
                  paint();
                }),
              700,
            );
            showGesture(ctx, sh, T.patteTapQ);
            st.onPatte = () => {
              st.onPatte = null;
              ctx.say(T.patteOk, 'good');
              ctx.afterVoice(next, 900);
            };
          });
        });
      }, 300);
    };

    // ── VARIER: Tiago's Mini — his wheel M on the wrong side ──
    const mini = (next) => {
      const Mi = S.mini;
      const c = cartFrom({ ...Mi, sideM: -1 });
      st.view = 'mini';
      st.V = BIG_V;
      st.front = Math.max(Mi.OM, Mi.ON) + 6;
      st.cart = { r: c.r, OB: c.OB, OC: c.OC, tM: c.tM, tN: c.tN, off: 0 };
      st.extraHoles = [Mi.OM, -Mi.OM];
      st.bracket = false;
      st.pose = null;
      st.chips = {};
      st.who = ['Tiago', 700];
      st.formula = `$\\dfrac{${texN(Mi.OM)}}{${Mi.OB}} = \\dfrac{${texN(Mi.ON)}}{${Mi.OC}} = ${texN(Mi.OM / Mi.OB)}$`;
      paint();
      ctx.say(T.mini);
      ctx.afterVoice(
        () =>
          roll(() => {
            ctx.say(T.miniTurn);
            ctx.afterVoice(
              () =>
                askChoice(ctx, sh, { q: T.miniQ, id: 'ga-mini', list: S.miniList, key: KEY, form: 'trap' }, () => {
                  ctx.say(T.miniOk, 'good');
                  ctx.afterVoice(() => {
                    st.pose = null;
                    st.live = 'M';
                    paint();
                    showGesture(ctx, sh, T.miniFix, T.miniFixHow);
                    const push = pushButton((b) => {
                      b.disabled = true;
                      st.live = null;
                      roll((turn) => {
                        if (turn.straight) {
                          ctx.sfx.good();
                          ctx.say(T.miniFixed, 'good');
                          ctx.afterVoice(next, 700);
                          return;
                        }
                        ctx.sfx.bad();
                        ctx.learn.miss('ordre', {});
                        ctx.say(T.wrongSide(st.cart.tM, turn.far), 'bad');
                        ctx.later(
                          () =>
                            back(() => {
                              st.live = 'M';
                              b.disabled = false;
                              paint();
                            }),
                          900,
                        );
                      });
                    });
                    push.disabled = true;
                    onWheel = () => {
                      push.disabled = false;
                    };
                  }, 500);
                }),
              300,
            );
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.extraHoles = null;
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, patte, mini, ecrire]).start();
  },
};
