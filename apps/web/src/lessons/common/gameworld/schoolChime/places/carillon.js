/**
 * « La nouvelle sonnerie » — place 1, « Le carillon » (P1: the double-entry table of all the outcomes of two épreuves).
 * The music room: a rack of low wooden bars, a frame of high bells, a cork board « Les sonneries possibles » whose rows
 * are the bars (1re note) and whose columns are the bells (2e note). VIVRE: Nora plays do then mi, he STRIKES a bar then
 * a bell and each chime is pinned in its cell (2 × 3); then the labels of 3 bars and 5 bells CARRIED to the board's
 * edges, the cells tapped to hear, the count typed (15). DIRE ×2. PRÉVOIR (racks dealt, his number, the machine fills the
 * board). VARIER (the reverse: 14 with 2 bars; ONE rack of 3 bells used twice: 9; Théo's 2 + 6). ÉCRIRE, the window.
 */
import {
  BARS,
  BELLS,
  BOARD,
  W,
  arrowOf,
  barX,
  bellX,
  BELL_Y,
  boardGrid,
  cellCentre,
  cellsOf,
  chimeSvg,
  labelTagSvg,
  pitchOf,
  racksSvg,
  roomDecor,
  tableSvg,
  barTagY,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  judgeCount,
  scene,
  showGesture,
  steps,
  tap,
} from './common';

/** The pitch of a chime's two notes, by the instrument each one is played on. */
const notesOf = (a, ia, b, ib) => [pitchOf(a, ia), pitchOf(b, ib)];

export default {
  enter(ctx) {
    const T = ctx.story.talk.carillon;
    const TA = ctx.story.talk.all;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: roomDecor() });
    const { sh } = sc;
    const st = {
      bars: [],
      bells: [],
      strike: false, // the racks answer his mallet
      first: null, // the bar struck, waiting for a bell
      lit: {},
      labels: null, // { bar: [i…], bell: [j…] } the labels still on the table
      sel: null, // a label picked by a click, waiting for an edge
      rows: [], // the board's row labels (names, '' blank)
      cols: [],
      rowInst: 'bar', // the instrument of the 1re note
      colInst: 'bell',
      rowTitle: '1re note : une lame',
      colTitle: '2e note : une clochette',
      pinned: new Set(), // 'r-c' the chimes pinned (their card shown)
      all: false, // every cell shows its chime
      cellsLive: false,
      blink: null, // 'r-c' the cell to tap
      shine: null, // 'r-c' a card pulsing
      counter: null, // the machine's counter
      his: null, // HIS number beside the board
      formula: '',
      people: ['Nora'],
      onCell: null,
    };
    // what the walk reads (apps/web/e2e/school-chime.mjs)
    sh.view.crState = () => ({
      bars: [...st.bars],
      bells: [...st.bells],
      rows: [...st.rows],
      cols: [...st.cols],
      pinned: [...st.pinned].sort(),
      labels: st.labels ? { bar: [...st.labels.bar], bell: [...st.labels.bell] } : null,
      counter: st.counter,
      his: st.his,
      blink: st.blink,
    });

    const grid = () => boardGrid(st.cols.length);
    const paint = () => {
      const G = grid();
      let things = `<rect x="${BOARD.x}" y="${BOARD.y}" width="${BOARD.w}" height="${BOARD.h}" rx="10" class="cr-frame cr-frame--cork"/>`;
      things += `<text x="${BOARD.x + BOARD.w / 2}" y="${BOARD.y + BOARD.h - 14}" text-anchor="middle" class="cr-caption">Les sonneries possibles</text>`;
      things += tableSvg(G, {
        rows: st.rows,
        cols: st.cols,
        rowTitle: st.rowTitle,
        colTitle: st.colTitle,
        cell: (r, c, x, y, s) => {
          const id = `${r}-${c}`;
          const a = st.rows[r];
          const b = st.cols[c];
          const blink =
            st.blink === id
              ? `<rect x="${x + 2}" y="${y + 2}" width="${s - 4}" height="${s - 4}" rx="6" class="cr-blink"/>`
              : '';
          if (!(st.all || st.pinned.has(id)) || !a || !b) return blink;
          const [p1, p2] = notesOf(a, st.rowInst, b, st.colInst);
          return `${chimeSvg(x, y, s, a, b, arrowOf(p1, p2), { cls: st.shine === id ? 'is-shine' : '' })}${blink}`;
        },
      });
      // the edges answer a label picked by a click (a tap names the edge by its node)
      if (st.sel) {
        things += `<rect data-cr-edge="left" x="${G.gx - 50}" y="${G.gy}" width="50" height="${5 * G.cell}" rx="8" class="cr-edgezone"/>`;
        things += `<rect data-cr-edge="top" x="${G.gx}" y="${G.gy - 30}" width="${7 * G.cell}" height="30" rx="8" class="cr-edgezone"/>`;
      }
      things += racksSvg({
        bars: st.bars,
        bells: st.bells,
        lit: st.lit,
        live: st.strike,
        labels: st.labels,
        wheels: true,
      });
      things += zeroSvg(452, 700, 0.8);
      if (st.people.includes('Nora')) things += who('Nora', 120, 700);
      if (st.people.includes('Yasmine')) things += who('Yasmine', 300, 700);
      sc.set('things', things);
      // the labels still on the table are the pieces he carries
      let pieces = '';
      if (st.labels) {
        st.labels.bar.forEach((i) => {
          pieces += labelTagSvg(
            barX(i),
            barTagY(i),
            st.bars[i],
            `bar-${i}`,
            true,
            true,
            st.sel === `bar-${i}` ? 'is-sel' : '',
          );
        });
        st.labels.bell.forEach((j) => {
          pieces += labelTagSvg(
            bellX(j),
            BELL_Y + 42 + (j % 2) * 30,
            st.bells[j],
            `bell-${j}`,
            true,
            true,
            st.sel === `bell-${j}` ? 'is-sel' : '',
          );
        });
      }
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, W / 2, 30, 'cr-formula');
      sc.plate(
        'counter',
        st.counter === null ? '' : `$${st.counter}$ ${st.counter > 1 ? 'sonneries' : 'sonnerie'}`,
        716,
        470,
        'cr-counter',
      );
      sc.plate('his', st.his === null ? '' : `ton annonce : $${st.his}$`, 880, 46, 'cr-his');
    };

    // ── the instruments: a bar, then a bell ──
    const strikeBar = (i) => {
      st.first = i;
      st.lit = { bar: i };
      ctx.sfx.note(pitchOf(st.bars[i], 'bar'));
      paint();
    };
    tap(ctx, sc, 'bar', (v) => {
      if (!st.strike) return;
      ctx.touch?.();
      clearVerdict(ctx);
      strikeBar(Number(v));
      ctx.say(T.barLit);
    });
    tap(ctx, sc, 'bell', (v) => {
      if (!st.strike) return;
      ctx.touch?.();
      clearVerdict(ctx);
      const j = Number(v);
      ctx.sfx.note(pitchOf(st.bells[j], 'bell'));
      if (st.first === null) {
        st.lit = { bell: j };
        paint();
        ctx.say(T.bellFirst, 'bad');
        return;
      }
      const i = st.first;
      st.first = null;
      st.lit = { bar: i, bell: j };
      st.onChime?.(i, j);
    });
    // ── a cell tapped: it plays its two notes (and shows its chime) ──
    tap(ctx, sc, 'cell', (v) => {
      if (!st.cellsLive) return;
      ctx.touch?.();
      const [r, c] = v.split('-').map(Number);
      const a = st.rows[r];
      const b = st.cols[c];
      if (!a || !b) return;
      ctx.sfx.chime(...notesOf(a, st.rowInst, b, st.colInst));
      st.pinned.add(v);
      st.shine = v;
      paint();
      st.onCell?.(r, c);
    });

    // ── the labels: carried to an edge (or clicked, then the edge clicked) ──
    const lay = (id, edge) => {
      const [kind, n] = id.split('-');
      const k = Number(n);
      if (kind === 'bar' && edge !== 'left') {
        ctx.sfx.bad();
        ctx.say(T.topNo, 'bad');
        return false;
      }
      if (kind === 'bell' && edge !== 'top') {
        ctx.sfx.bad();
        ctx.say(T.leftNo, 'bad');
        return false;
      }
      clearVerdict(ctx);
      ctx.sfx.tap();
      st.sel = null;
      if (kind === 'bar') {
        st.labels.bar = st.labels.bar.filter((x) => x !== k);
        st.rows.push(st.bars[k]);
      } else {
        st.labels.bell = st.labels.bell.filter((x) => x !== k);
        st.cols.push(st.bells[k]);
      }
      paint();
      if (!st.labels.bar.length && !st.labels.bell.length) st.onLaid?.();
      return true;
    };
    carry(ctx, sc, {
      radius: 120,
      piece: (id) => {
        if (!st.labels) return null;
        const [kind, n] = id.split('-');
        const k = Number(n);
        if (kind === 'bar' && st.labels.bar.includes(k))
          return { at: [barX(k), barTagY(k)], svg: (x, y) => labelTagSvg(x, y, st.bars[k], '', false, true) };
        if (kind === 'bell' && st.labels.bell.includes(k))
          return {
            at: [bellX(k), BELL_Y + 42 + (k % 2) * 30],
            svg: (x, y) => labelTagSvg(x, y, st.bells[k], '', false, true),
          };
        return null;
      },
      // the edges: every slot of the left edge and of the top edge
      targets: () => {
        const G = grid();
        const left = Array.from({ length: 5 }, (_, r) => ({ c: [G.gx - 24, cellCentre(G, r, 0)[1]], edge: 'left' }));
        const top = Array.from({ length: 7 }, (_, c) => ({ c: [cellCentre(G, 0, c)[0], G.gy - 12], edge: 'top' }));
        return [...left, ...top];
      },
      drop: (id, slot) => {
        ctx.touch?.();
        return lay(id, slot.edge);
      },
      click: (id) => {
        ctx.touch?.();
        st.sel = id;
        paint();
        ctx.say(T.pickEdge);
      },
    });
    tap(ctx, sc, 'edge', (edge) => {
      if (!st.sel) return;
      ctx.touch?.();
      if (!lay(st.sel, edge)) {
        st.sel = null;
        paint();
      }
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalPlay, done: k > 0 },
          { text: T.goalTable, done: k > 1 },
          { text: T.goalCount, done: k > 2 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: strike in order, every chime pinned in its cell ──
    const live1 = (next) => {
      const L = S.live1;
      st.bars = [...L.bars];
      st.bells = [...L.bells];
      st.rows = [...L.bars];
      st.cols = [...L.bells];
      goals(0);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.nora);
        // Nora plays do, then mi: the card is pinned in its cell
        const [i, j] = L.demo;
        ctx.later(() => strikeBar(i), 500);
        ctx.later(() => {
          st.lit = { bar: i, bell: j };
          st.first = null; // Nora's chime is whole: his first stroke starts a new one
          ctx.sfx.note(pitchOf(st.bells[j], 'bell'));
          st.pinned.add(`${i}-${j}`);
          st.shine = `${i}-${j}`;
          paint();
        }, 1100);
        ctx.afterVoice(() => {
          st.lit = {};
          st.strike = true;
          paint();
          showGesture(ctx, sh, T.strikeQ, T.strikeHow);
          st.onChime = (a, b) => {
            const id = `${a}-${b}`;
            st.shine = id;
            if (st.pinned.has(id)) {
              paint();
              ctx.say(T.already);
              return;
            }
            st.pinned.add(id);
            ctx.sfx.chime(pitchOf(st.bars[a], 'bar'), pitchOf(st.bells[b], 'bell'));
            paint();
            if (st.pinned.size === cellsOf(L.bars.length, L.bells.length)) {
              st.strike = false;
              st.onChime = null;
              ctx.later(() => {
                st.lit = {};
                paint();
                ctx.say(T.allSix, 'good');
                ctx.afterVoice(() => {
                  goals(1);
                  next();
                }, 900);
              }, 700);
            }
          };
        }, 600);
      }, 300);
    };

    // ── VIVRE 2: the labels to the edges, then the count ──
    const live2 = (next) => {
      const L = S.live2;
      st.bars = [...L.bars];
      st.bells = [...L.bells];
      st.rows = [];
      st.cols = [];
      st.pinned = new Set();
      st.shine = null;
      st.labels = { bar: L.bars.map((_, i) => i), bell: L.bells.map((_, j) => j) };
      st.people = ['Yasmine'];
      paint();
      ctx.say(T.yasmine);
      ctx.afterVoice(() => showGesture(ctx, sh, T.labelQ, T.labelHow), 200);
      st.onLaid = () => {
        st.onLaid = null;
        st.labels = null;
        st.cellsLive = true;
        paint();
        ctx.say(T.tapCells);
        ctx.afterVoice(count, 300);
      };
      const count = () =>
        askNumber(
          ctx,
          sh,
          {
            q: T.countQ,
            small: TA.numSmall,
            id: 'ca-count',
            key: KEY,
            form: 'live',
            ev: [KEY, 15],
            judge: (v) =>
              judgeCount(v, {
                right: cellsOf(L.bars.length, L.bells.length),
                wrongs: {
                  [L.bars.length + L.bells.length]: { say: T.count8, family: 'somme' },
                  [cellsOf(L.bars.length, L.bells.length) + 1]: { say: T.count16 },
                },
                T: TA,
              }),
          },
          () => {
            st.all = true;
            st.formula = `$${L.bars.length} \\times ${L.bells.length} = ${cellsOf(L.bars.length, L.bells.length)}$`;
            paint();
            ctx.say(T.countOk, 'good');
            ctx.afterVoice(() => {
              goals(2);
              next();
            }, 900);
          },
        );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ca-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ca-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          500,
        );
      });
    };

    /** The machine lays its labels and fills the board row by row, its counter running; then done(). */
    const machine = (a, b, done) => {
      st.bars = BARS.slice(0, a);
      st.bells = BELLS.slice(0, b);
      st.rows = [...st.bars];
      st.cols = [...st.bells];
      st.pinned = new Set();
      st.all = false;
      st.counter = 0;
      paint();
      steps(
        ctx,
        a * b,
        45,
        (k) => {
          st.pinned.add(`${Math.floor(k / b)}-${k % b}`);
          st.counter = k + 1;
          if (k % b === 0) ctx.sfx.tap();
          paint();
        },
        () => {
          ctx.sfx.bonus?.();
          done?.();
        },
      );
    };

    // ── PRÉVOIR: the racks dealt, his number, the machine fills the board; a new case after a miss ──
    const predict = (next) => {
      let k = 0;
      st.people = [];
      st.cellsLive = true;
      const deal = () => {
        const [a, b] = S.predict[k % S.predict.length];
        st.bars = BARS.slice(0, a);
        st.bells = BELLS.slice(0, b);
        st.rows = [];
        st.cols = [];
        st.pinned = new Set();
        st.all = false;
        st.counter = null;
        st.his = null;
        st.formula = '';
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ(a, b), choices: T.estimate, id: `ca-est-${k}` }, () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(a, b),
              small: TA.numSmall,
              id: `ca-pred-${k}`,
              key: KEY,
              form: 'predict',
              ev: [KEY, a * b],
              judge: (v) => {
                st.his = v;
                const right = v === cellsOf(a, b);
                machine(a, b, () => {
                  st.formula = `$${a} \\times ${b} = ${cellsOf(a, b)}$`;
                  paint();
                  if (right) ctx.afterVoice(why, 700);
                  else
                    ctx.afterVoice(() => {
                      k += 1;
                      deal();
                    }, 1600);
                });
                if (right) return true;
                return { say: T.predNo(v), next: true, family: v === a + b ? 'somme' : undefined };
              },
            },
            () => ctx.say(T.predOk, 'good'),
          ),
        );
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'ca-why', list: S.why, key: KEY, form: 'explain' }, () => {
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

    // ── VARIER: the reverse — 14 chimes with 2 bars ──
    const reverse = (next) => {
      const R = S.reverse;
      st.bars = BARS.slice(0, R.bars);
      st.bells = [];
      st.rows = [...st.bars];
      st.cols = [];
      st.pinned = new Set();
      st.all = true;
      st.counter = null;
      st.formula = `$${R.bars} \\times \\ldots = ${R.want}$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: TA.numSmall,
              id: 'ca-reverse',
              key: KEY,
              form: 'reverse',
              judge: (v) => {
                if (v > 12) return { say: T.reverseBig };
                if (v < 1) return { say: TA.count(v) };
                // the board shows 2 rows of HIS number of columns (blank labels past 7)
                st.bells = BELLS.slice(0, Math.min(v, 7));
                st.cols = Array.from({ length: v }, (_, c) => (c < 7 ? BELLS[c] : ''));
                st.counter = cellsOf(R.bars, v);
                st.formula = `$${R.bars} \\times ${v} = ${cellsOf(R.bars, v)}$`;
                paint();
                if (cellsOf(R.bars, v) === R.want) return true;
                return { say: T.reverseNo(v, cellsOf(R.bars, v)) };
              },
            },
            () => {
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — ONE rack of bells used twice ──
    const twice = (next) => {
      const notes = S.twice;
      st.bars = [];
      st.bells = [...notes];
      st.rows = [...notes];
      st.cols = [...notes];
      st.rowInst = 'bell';
      st.colInst = 'bell';
      st.rowTitle = '1re note : une clochette';
      st.colTitle = '2e note : une clochette';
      st.pinned = new Set();
      st.all = false;
      st.counter = null;
      st.formula = '';
      st.people = ['Yasmine'];
      paint();
      const la = notes.indexOf('la');
      const mi = notes.indexOf('mi');
      const order = [
        [`${mi}-${la}`, T.twiceTap1, T.twiceUp],
        [`${la}-${mi}`, T.twiceTap2, T.twiceDown],
        [`${la}-${la}`, T.twiceTap3, T.twiceSame],
      ];
      let k = 0;
      const ask = () => {
        st.blink = order[k][0];
        paint();
        showGesture(ctx, sh, order[k][1], T.twiceHow);
      };
      st.onCell = (r, c) => {
        if (k >= order.length || `${r}-${c}` !== order[k][0]) return;
        st.blink = null;
        paint();
        ctx.say(order[k][2]);
        k += 1;
        if (k < order.length) ctx.afterVoice(ask, 300);
        else {
          st.onCell = null;
          ctx.afterVoice(count, 300);
        }
      };
      const count = () =>
        askNumber(
          ctx,
          sh,
          {
            q: T.twiceQ,
            small: TA.numSmall,
            id: 'ca-twice',
            key: KEY,
            form: 'trap',
            ev: [KEY, 9],
            judge: (v) =>
              judgeCount(v, {
                right: cellsOf(notes.length, notes.length),
                wrongs: {
                  [notes.length * (notes.length - 1)]: { say: T.twice6, family: 'double' },
                  [(notes.length * (notes.length - 1)) / 2]: { say: T.twice3, family: 'ordre' },
                },
                T: TA,
              }),
          },
          () => {
            st.all = true;
            st.formula = `$${notes.length} \\times ${notes.length} = ${cellsOf(notes.length, notes.length)}$`;
            paint();
            ctx.say(T.twiceOk, 'good');
            ctx.afterVoice(next, 900);
          },
        );
      ctx.say(T.twice);
      ctx.afterVoice(ask, 300);
    };

    // ── VARIER: Théo's notebook — 2 + 6 ──
    const theo = (next) => {
      const [a, b] = S.theo;
      st.rowInst = 'bar';
      st.colInst = 'bell';
      st.rowTitle = '1re note : une lame';
      st.colTitle = '2e note : une clochette';
      st.bars = BARS.slice(0, a);
      st.bells = BELLS.slice(0, b);
      st.rows = [];
      st.cols = [];
      st.pinned = new Set();
      st.all = false;
      st.people = [];
      st.formula = `$${a} + ${b} = ${a + b}$`;
      paint();
      ctx.say(T.theo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.theoQ, id: 'ca-theo', list: S.theoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.theoOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.theoCountQ,
                    small: TA.numSmall,
                    id: 'ca-theo-count',
                    key: KEY,
                    form: 'decide',
                    judge: (v) =>
                      judgeCount(v, {
                        right: cellsOf(a, b),
                        wrongs: { [a + b]: { say: T.count8, family: 'somme' } },
                        T: TA,
                      }),
                  },
                  () => {
                    machine(a, b, () => {
                      st.formula = `$${a} \\times ${b} = ${cellsOf(a, b)}$`;
                      paint();
                      ctx.say(T.theoCountOk, 'good');
                      ctx.afterVoice(next, 900);
                    });
                  },
                ),
              400,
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
    beats([live1, live2, dire, predict, reverse, twice, theo, ecrire]).start();
  },
};
