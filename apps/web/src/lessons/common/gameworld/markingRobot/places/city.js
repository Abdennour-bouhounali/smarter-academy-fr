/**
 * « Le robot traceur » — place 1, « Le city-stade » (P1, decouper-en-sous-problemes). The pitch behind the collège seen
 * from above, the robot on its goal line, the 27-block RIBBON that paints it laid under it in five rows of six (a
 * fold at a row's end, never a seam). VIVRE: the robot paints the pitch; Léon must change the centre line — he CUTS the
 * ribbon with the scissors where a job ends (a block tapped: its piece is painted alone); the pieces become cards and
 * the twin zones are STACKED; the main programme of names repaints the same pitch. DIRE (two choices). PRÉVOIR: three
 * ribbons of the club, the number of different pieces typed BEFORE the robot ranges them (a miss: a new ribbon). VARIER:
 * the neighbouring town's pitch of 34 m — the cards opened, only the ways get a new number; Romane's zone painted from
 * the other corner (same lines, other blocks: refused on the zone); Victor's zone (the numbers swapped). L'ERREUR:
 * Léon's ribbon cut every six blocks, his piece 19–24. ÉCRIRE: the north city-stade as a brevet copy.
 */
import { sameList } from '../../kit2d/gestures/code/ast';
import { ribbon } from '../../kit2d/gestures/code/cut';
import {
  CITY,
  GOOD_SEAMS,
  JOB_NAMES,
  JOBS,
  LEON_SEAMS,
  LONG,
  PREDICT1,
  ROMANE,
  ROMANE_START,
  START,
  VICTOR,
  blockSvg,
  cardName,
  cityLong,
  judgeCut,
  paintSvg,
  pieceRun,
  piecesOf,
  pitchPlane,
  pitchSvg,
  robotSvg,
  runOf,
  stateBefore,
  text,
  twinsOf,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, play, scene, scissors, showGesture, tap } from './common';

const KEY = 'decouper-en-sous-problemes';
/** The ribbon: five rows of six blocks under the pitch. */
const RB = ribbon({ n: 27, x0: 30, y0: 392, bw: 142, bh: 44, gap: 8, perRow: 6, rowGap: 60 });
const ribbonOf = (n) => ribbon({ n, x0: 30, y0: 392, bw: 142, bh: 44, gap: 8, perRow: 6, rowGap: 60 });
/** The cards' places: a row under the pitch. */
const CARD = { w: 168, h: 96, y: 420 };
const cardAt = (i, n) => [480 + (i - (n - 1) / 2) * 184, CARD.y + CARD.h / 2];
/** A plane that holds a run's lines in the scene's upper band (another ground than the pitch). */
function fitPlane(run, box = [170, 90, 790, 340]) {
  const pts = run.moves.flatMap((m) => [m.a, m.b]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((box[2] - box[0]) / Math.max(1, x1 - x0), (box[3] - box[1]) / Math.max(1, y1 - y0), 60);
  return { k, x: (box[0] + box[2]) / 2 - (k * (x0 + x1)) / 2, y: (box[1] + box[3]) / 2 + (k * (y0 + y1)) / 2 };
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.city;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: '<rect width="960" height="712" fill="#f6f7fa"/>' });
    const { sh } = sc;
    const st = {
      ground: 'pitch', // 'pitch' | 'long' | 'other'
      plane: pitchPlane(),
      run: null, // what is painted now
      robot: { ...START, pen: false },
      list: CITY, // the ribbon on screen (null: none)
      seams: [],
      aim: null, // the seam the scissors aim at
      cutLive: false,
      lit: null, // the piece tapped: { from, to }
      cards: null, // [{ id, name, blocks, n, gone, calls }]
      selected: null,
      main: null, // the names of the main programme
      people: ['Mme Ferrand'],
      caption: '',
    };
    sh.view.rbState = () => ({
      seams: [...st.seams],
      cards: st.cards ? st.cards.filter((c) => !c.gone).map((c) => c.name) : null,
      main: st.main,
      painted: st.run ? Math.round(st.run.segs.reduce((s, g) => s + g.len, 0) * 1000) / 1000 : 0,
      ribbon: st.list ? st.list.length : 0,
    });

    const paint = () => {
      let things = '';
      if (st.ground === 'pitch') things += pitchSvg();
      else if (st.ground === 'long') things += pitchSvg(LONG.L);
      else things += '<rect x="150" y="70" width="660" height="290" rx="12" fill="#eef0e6"/>';
      if (st.run) things += paintSvg(st.plane, st.run);
      if (st.robot) things += robotSvg(st.plane, st.robot, st.ground === 'other' ? 0.9 : 1);
      if (st.caption) things += text(480, 372, st.caption, 'rb-caption');
      // the ribbon
      if (st.list) {
        const rb = ribbonOf(st.list.length);
        const pieces = piecesOf(st.list, st.seams);
        st.list.forEach((b, i) => {
          const [x, y] = rb.boxes[i];
          const p = pieces.find((q) => i + 1 >= q.from && i + 1 <= q.to);
          const lit = st.lit && i + 1 >= st.lit.from && i + 1 <= st.lit.to;
          things += `<g data-rb-block="${i}" class="rb-rblock${lit ? ' is-lit' : ''}${p && pieces.length > 1 && pieces.indexOf(p) % 2 ? ' is-odd' : ''}">${blockSvg(b, x, y, { font: 13, w: 142 }).svg}<text x="${x + 6}" y="${y - 3}" class="rb-num">${i + 1}</text></g>`;
        });
        for (const s of rb.seams) {
          const cutHere = st.seams.includes(s.k);
          const aimed = st.aim === s.k;
          if (cutHere || aimed)
            things += `<line x1="${s.at[0]}" y1="${s.at[1] - 28}" x2="${s.at[0]}" y2="${s.at[1] + 28}" class="rb-seam${cutHere ? ' is-cut' : ''}${aimed ? ' is-aim' : ''}"/>`;
          if (st.cutLive)
            things += `<circle cx="${s.at[0]}" cy="${s.at[1]}" r="9" class="rb-seamdot" data-rb-seam="${s.k}"/>`;
        }
        if (st.aim !== null) {
          const s = rb.seams.find((q) => q.k === st.aim);
          if (s)
            things += `<text x="${s.at[0]}" y="${s.at[1] - 30}" text-anchor="middle" class="rb-scissors">✂</text>`;
        }
      }
      // the cards
      let pieces = '';
      if (st.cards) {
        const live = st.cards.filter((c) => !c.gone);
        live.forEach((c, i) => {
          const [cx, cy] = cardAt(i, live.length);
          const svg = cardSvg(c, cx, cy, st.selected === c.id);
          if (c.fixed) things += svg;
          else pieces += `<g data-rb-piece="${c.id}">${svg}</g>`;
        });
      }
      if (st.main) {
        things += text(480, 556, 'Programme principal', 'rb-caption rb-caption--small');
        st.main.forEach((name, i) => {
          things += blockSvg({ op: 'call', name, args: [] }, 80 + i * 164, 570, { font: 14, w: 156 }).svg;
        });
      }
      things += zeroSvg(84, 356, 0.7);
      st.people.forEach((p, i) => {
        things += who(p, 880 - i * 70, 356, 0.62);
      });
      sc.set('things', things);
      sc.set('pieces', pieces);
    };
    const cardSvg = (c, cx, cy, sel) =>
      `<g class="rb-card${sel ? ' is-sel' : ''}${c.calls > 1 ? ' is-twins' : ''}" data-rb-card="${c.id}"><rect x="${cx - CARD.w / 2}" y="${cy - CARD.h / 2}" width="${CARD.w}" height="${CARD.h}" rx="12"/>${text(cx, cy - 10, c.name, 'rb-cardname')}${text(cx, cy + 16, `${c.n} blocs`, 'rb-caption rb-caption--small')}${c.calls > 1 ? text(cx, cy + 36, `appelée ${c.calls} fois`, 'rb-caption rb-caption--small') : ''}</g>`;

    /** The robot paints `list` from `start` on the current ground, then `done`. */
    const run = (list, start, done) => {
      const full = runOf(list, start);
      st.robot = { ...start };
      play(
        ctx,
        full,
        (part) => {
          st.run = part;
          if (part.at) st.robot = { ...part.at };
          paint();
        },
        () => {
          st.run = full;
          st.robot = { ...full.end };
          paint();
          done?.();
        },
        70,
      );
    };
    const goButton = (label, id, q, fn) => {
      const b = ctx.button(label, id, 'k2-btn--go');
      sh.setDock(questionCard(q), b);
      b.onclick = () => {
        b.disabled = true;
        sh.setDock();
        fn();
      };
    };
    const questionCard = (q, small = '') =>
      ctx.el(`<div class="rb-q k2-q"><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`);

    // the gestures of the place: scissors on the ribbon, a block tapped, a card carried or tapped
    let onBlock = null;
    tap(ctx, sc, 'block', (i) => onBlock?.(Number(i)));
    let onCard = null; // a card TAPPED (the long pitch: a card opened, nothing carried)
    tap(ctx, sc, 'card', (id) => onCard?.(id));
    scissors(ctx, sc, {
      live: () => st.cutLive,
      ribbon: () => RB,
      aim: (k) => {
        if (st.aim === k) return;
        st.aim = k;
        paint();
      },
      cut: (k) => {
        clearVerdict(ctx);
        st.seams = st.seams.includes(k) ? st.seams.filter((x) => x !== k) : [...st.seams, k].sort((a, b) => a - b);
        st.lit = null;
        ctx.sfx.tap?.();
        paint();
      },
    });
    let cardMode = null; // { piece(id), targets(id), drop(id, slot), click(id) }
    carry(ctx, sc, {
      radius: 110,
      piece: (id) => cardMode?.piece(id) ?? null,
      targets: (id) => cardMode?.targets(id) ?? [],
      drop: (id, slot) => cardMode?.drop(id, slot) ?? false,
      click: (id) => cardMode?.click?.(id),
    });
    const liveCards = () => st.cards.filter((c) => !c.gone);
    const cardCentre = (id) => {
      const live = liveCards();
      return cardAt(
        live.findIndex((c) => c.id === id),
        live.length,
      );
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCut, done: k > 0 },
          { text: T.goalTwins, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE: the pitch painted, then the ribbon cut ──
    const live1 = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.run);
        ctx.afterVoice(() => {
          goButton(T.runBtn, 'ci-run', T.run, () =>
            run(CITY, START, () => {
              ctx.say(T.ask);
              ctx.afterVoice(cutting, 300);
            }),
          );
        }, 200);
      }, 300);
      const cutting = () => {
        goals(0);
        st.cutLive = true;
        st.run = null;
        st.robot = { ...START };
        paint();
        showGesture(ctx, sh, T.cutQ, T.cutHow);
        const ready = ctx.button(T.cutBtn, 'ci-cut-ok', 'k2-btn--go');
        sh.setDock(questionCard(T.cutQ, T.cutHow), ready);
        onBlock = (i) => {
          if (!st.cutLive) return;
          clearVerdict(ctx);
          const p = piecesOf(CITY, st.seams).find((q) => i + 1 >= q.from && i + 1 <= q.to);
          st.lit = { from: p.from, to: p.to };
          const r = pieceRun(CITY, p, START);
          st.run = r;
          st.robot = { ...r.end };
          paint();
          ctx.say(r.painted > 1e-9 ? T.piece(p, r.painted) : T.pieceRoll(p));
        };
        let first = true;
        ready.onclick = () => {
          const v = judgeCut(st.seams);
          if (v.ok) {
            st.cutLive = false;
            onBlock = null;
            sh.setDock();
            if (first) ctx.learn.ok(KEY, 'apply');
            ctx.evidence(first, KEY, 'cut', st.seams.join(','));
            ctx.sfx.good();
            ctx.say(T.cutOk, 'good');
            goals(1);
            ctx.afterVoice(() => live2(next), 700);
            return;
          }
          first = false;
          ctx.sfx.bad();
          if (!st.seams.length) ctx.say(T.noCut, 'bad');
          else if (v.two) {
            ctx.learn.miss('coupe-reguliere', {});
            st.lit = { from: v.two.from, to: v.two.to };
            paint();
            ctx.say(T.two(v.two), 'bad');
          } else ctx.say(T.split(JOB_NAMES[v.split] ?? 'un travail'), 'bad');
        };
      };
    };

    // ── VIVRE, goal 2: the pieces as cards; the twin zones stacked; the main programme ──
    const live2 = (next) => {
      const seams = GOOD_SEAMS[0];
      st.cards = piecesOf(CITY, seams).map((p, i) => ({
        id: `c${i}`,
        name: cardName(p),
        blocks: p.blocks,
        n: p.blocks.length,
        calls: 1,
        job: JOBS[p.from - 1],
      }));
      st.list = null;
      st.seams = [];
      st.lit = null;
      st.run = null;
      paint();
      ctx.say(T.stackQ);
      showGesture(ctx, sh, T.stackQ, T.stackHow);
      let first = true;
      const stackOn = (a, b) => {
        const A = st.cards.find((c) => c.id === a);
        const B = st.cards.find((c) => c.id === b);
        st.selected = null;
        if (!A || !B || A === B) return false;
        if (sameList(A.blocks, B.blocks)) {
          A.gone = true;
          B.calls += A.calls;
          ctx.sfx.good();
          if (first) ctx.learn.ok(KEY, 'apply');
          cardMode = null;
          paint();
          ctx.say(T.stackOk, 'good');
          goals(2);
          ctx.afterVoice(mainProgramme, 700);
          return true;
        }
        first = false;
        ctx.sfx.bad();
        const ways = [A.job, B.job].sort().join('') === 'BD';
        if (!ways) ctx.learn.miss('meme-dessin', {});
        ctx.say(ways ? T.wayNo : T.twinNo(A.name, B.name), 'bad');
        paint();
        return false;
      };
      cardMode = {
        piece: (id) => {
          const c = st.cards.find((x) => x.id === id && !x.gone);
          if (!c) return null;
          return { at: cardCentre(id), svg: (x, y) => cardSvg(c, x, y, true) };
        },
        targets: (id) =>
          liveCards()
            .filter((c) => c.id !== id)
            .map((c) => ({ c: cardCentre(c.id), id: c.id })),
        drop: (id, slot) => stackOn(id, slot.id),
        click: (id) => {
          clearVerdict(ctx);
          if (st.selected && st.selected !== id) {
            stackOn(st.selected, id);
            return;
          }
          st.selected = st.selected === id ? null : id;
          paint();
        },
      };
      const mainProgramme = () => {
        const order = piecesOf(CITY, seams).map((p) => cardName(p));
        st.main = order;
        paint();
        ctx.say(T.main);
        ctx.afterVoice(
          () =>
            goButton(T.mainBtn, 'ci-main', T.main, () => {
              run(CITY, START, () => {
                ctx.say(T.mainDone, 'good');
                ctx.afterVoice(next, 900);
              });
            }),
          200,
        );
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ci-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'ci-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 600);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: three ribbons of the club; the count of different pieces typed, then the robot ranges them ──
    const predict = (next) => {
      st.main = null;
      st.cards = null;
      st.ground = 'other';
      let k = 0;
      ctx.say(T.predict);
      const deal = () => {
        const c = PREDICT1[k % PREDICT1.length];
        st.list = c.list;
        st.seams = [];
        st.cards = null;
        st.run = null;
        const full = runOf(c.list, c.start);
        st.plane = fitPlane(full);
        st.robot = { ...c.start };
        st.caption = c.name;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(c),
            small: T.predictSmall,
            id: `ci-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, c.distinct],
            judge: (v) => {
              rangeThem(c);
              if (v === c.distinct) return true;
              const dealt = k;
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    if (dealt !== k) return;
                    k += 1;
                    deal();
                  }, 2200),
                60,
              );
              if (v === c.parts.length) ctx.learn.miss('meme-dessin', {});
              return { say: T.predNo(v), next: true };
            },
          },
          () => {
            ctx.later(() => {
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(why, 900);
            }, 1600);
          },
        );
      };
      /** The robot paints the ribbon, then its pieces are ranged as cards (twins on one card). */
      const rangeThem = (c) => {
        st.seams = c.seams;
        paint();
        run(c.list, c.start, () => {
          const tw = twinsOf(piecesOf(c.list, c.seams));
          st.list = null;
          st.cards = tw.cards.map((blocks, i) => ({
            id: `p${i}`,
            name: `morceau ${String.fromCharCode(65 + i)}`,
            blocks,
            n: blocks.length,
            calls: tw.calls.filter((x) => x === i).length,
            fixed: true,
          }));
          paint();
        });
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'ci-why', list: S.why, key: KEY, form: 'explain' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(next, 600);
        });
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the 34 m pitch — only the ways change ──
    const reverse = (next) => {
      st.caption = '';
      st.list = null;
      st.ground = 'long';
      st.plane = pitchPlane(LONG.L);
      st.run = null;
      st.robot = { ...START };
      st.cards = piecesOf(CITY, GOOD_SEAMS[0])
        .filter((p, i) => i < 4)
        .map((p, i) => ({
          id: `r${i}`,
          name: cardName(p),
          blocks: p.blocks,
          n: p.blocks.length,
          calls: i === 0 ? 2 : 1,
          job: JOBS[p.from - 1],
          fixed: true,
        }));
      cardMode = null;
      st.main = ['zone', 'vers le centre', 'ligne du centre', 'vers la zone', 'zone'];
      paint();
      ctx.say(T.reverse);
      const fixed = new Set();
      const open = () => {
        showGesture(ctx, sh, T.reverseQ, T.reverseHow);
        onCard = (id) => {
          const c = st.cards.find((x) => x.id === id);
          if (!c || fixed.has(c.job)) return;
          clearVerdict(ctx);
          if (c.job === 'A') ctx.say(T.openZone);
          else if (c.job === 'C') ctx.say(T.openLine);
          else way(c);
        };
      };
      let first = true;
      const way = (c) => {
        onCard = null;
        st.selected = c.id;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.wayQ(c.name),
            small: T.waySmall,
            unit: 'm',
            id: `ci-way-${c.job}`,
            key: KEY,
            form: 'reverse',
            ev: [KEY, LONG.way],
            judge: (v) => {
              if (Math.abs(v - LONG.way) < 1e-9) return true;
              first = false;
              return { say: T.wayNo2(v) };
            },
          },
          () => {
            fixed.add(c.job);
            st.selected = null;
            c.name = `${c.name} ✓`;
            paint();
            if (fixed.size < 2) {
              ctx.say(T.wayOk, 'good');
              ctx.afterVoice(open, 400);
              return;
            }
            goButton(T.reverseBtn, 'ci-long', T.reverseBtn, () =>
              run(cityLong(), START, () => {
                if (first) ctx.learn.ok(KEY, 'reverse');
                ctx.say(T.reverseOk, 'good');
                ctx.afterVoice(next, 900);
              }),
            );
          },
        );
      };
      ctx.afterVoice(open, 300);
    };

    // ── VARIER: Romane's zone (same lines, other blocks), Victor's zone (the numbers swapped) ──
    const trap = (next) => {
      st.ground = 'pitch';
      st.plane = pitchPlane();
      st.main = null;
      st.people = ['Romane', 'Victor'];
      st.run = runOf(ROMANE, ROMANE_START);
      st.robot = { ...st.run.end };
      st.cards = [
        { id: 'zone', name: 'zone', blocks: CITY.slice(0, 7), n: 7, calls: 2, fixed: true },
        { id: 'romane', name: 'zone de Romane', blocks: ROMANE, n: 7, calls: 1 },
      ];
      paint();
      ctx.say(T.romane);
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.romaneQ, T.romaneHow);
        const refuse = () => {
          st.selected = null;
          ctx.sfx.bad();
          ctx.say(T.romaneNo, 'bad');
          paint();
          cardMode = null;
          onCard = null;
          ctx.afterVoice(victor, 900);
          return false;
        };
        // the zone is not carried: tapped after Romane's card (tap then tap)
        onCard = (id) => id === 'zone' && st.selected === 'romane' && refuse();
        cardMode = {
          piece: (id) =>
            id === 'romane' ? { at: cardCentre('romane'), svg: (x, y) => cardSvg(st.cards[1], x, y, true) } : null,
          targets: () => [{ c: cardCentre('zone'), id: 'zone' }],
          drop: refuse,
          click: (id) => {
            if (id !== 'romane') return;
            st.selected = 'romane';
            paint();
          },
        };
      }, 300);
      const victor = () => {
        st.cards = null;
        st.run = null;
        paint();
        ctx.say(T.victor);
        ctx.afterVoice(
          () =>
            goButton(T.victorBtn, 'ci-victor', T.victor, () =>
              run(VICTOR, START, () => {
                ctx.say(T.victorDone);
                ctx.afterVoice(next, 900);
              }),
            ),
          200,
        );
      };
    };

    // ── L'ERREUR: Léon's ribbon cut every six blocks ──
    const mistake = (next) => {
      st.people = ['Léon'];
      st.list = CITY;
      st.seams = LEON_SEAMS;
      st.run = null;
      st.robot = { ...START };
      st.cards = null;
      paint();
      ctx.say(T.leon);
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.leon, T.leonHow);
        onBlock = (i) => {
          const p = piecesOf(CITY, LEON_SEAMS).find((q) => i + 1 >= q.from && i + 1 <= q.to);
          st.lit = { from: p.from, to: p.to };
          const r = pieceRun(CITY, p, START);
          st.run = r;
          st.robot = { ...stateBefore(CITY, p.from, START) };
          paint();
          if (p.from !== S.leon.piece[0]) {
            ctx.say(r.painted > 1e-9 ? T.piece(p, r.painted) : T.pieceRoll(p));
            return;
          }
          onBlock = null;
          st.robot = { ...r.end };
          paint();
          ctx.say(T.leonPiece);
          ctx.afterVoice(
            () =>
              askChoice(ctx, sh, { q: T.leonQ, id: 'ci-leon', list: S.leonList, key: KEY, form: 'decide' }, () => {
                ctx.say(T.leonOk, 'good');
                ctx.afterVoice(next, 700);
              }),
            300,
          );
        };
      }, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.lit = null;
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, dire, predict, reverse, trap, mistake, ecrire]).start();
  },
};
