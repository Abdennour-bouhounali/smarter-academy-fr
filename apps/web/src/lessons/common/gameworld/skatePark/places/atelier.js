/**
 * « L’ouverture du skatepark » — place 2, « L’atelier des modules » (P2: the solutions of x² = a, a > 0, are √a and
 * −√a; √a is exact, a decimal only approaches it). The workshop's floor seen from above.
 * VIVRE: (1) a plate of 8 m × 2 m he SAWS (the saw slid along its rail, or a metre of the rail clicked) and whose right
 * piece he CARRIES into the dashed outline of a square deck — 4 m on 4 m, x² = 16, the tape pulled along its side;
 * (2) two plates of 1 m² he saws along a DIAGONAL each (a stroke from a corner to the opposite one, or a click), four
 * right triangles he carries into the tilted outline (a click turns one a quarter turn) — a square of 2 m² whose side
 * the tape stops between 1,41 and 1,42: √2; (3) the plan of the small bowl, the side of that square planted in O and
 * swung to the floor on each side: √2 and −√2, under the wall at 2 m. DIRE, PRÉVOIR (between which whole numbers a
 * deck's side falls — the tape runs; a new deck after a miss), VARIER (the reverse: a side of 2,5 m, its lattice
 * counted; Hugo's doubled side and four plates; Malik's x = 8), ÉCRIRE, the window.
 */
import {
  DECK,
  DIAMOND,
  SAW,
  SEATS,
  ZOOM,
  atelierDecor,
  countedSquareSvg,
  cutAt,
  deckSvg,
  diagonalOf,
  diamondSvg,
  halvesOf,
  loupeSvg,
  planSvg,
  plateSvg,
  px2,
  py2,
  round,
  stickAngle,
  tapeSvg,
  texN,
  triPoints,
  triSvg,
  turnCorner,
  txtN,
  who,
  zeroSvg,
  zoomLattice,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  askPair,
  beats,
  carry,
  clearVerdict,
  scene,
  showGesture,
  slide,
} from './common';

const same = (a, b) => Math.abs(a - b) < 1e-9;
const centroid = (pts) => [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
/** Goal 2: the tape along the diamond's upper-left side, from its left vertex to its top. */
const SIDE = { from: DIAMOND[3], to: DIAMOND[0] };
const SIDE_PX = Math.hypot(SIDE.to[0] - SIDE.from[0], SIDE.to[1] - SIDE.from[1]);
const SIDE_U = [(SIDE.to[0] - SIDE.from[0]) / SIDE_PX, (SIDE.to[1] - SIDE.from[1]) / SIDE_PX];
/** The predictions' ruler: 100 px a metre, 0 at x = 80, at y = 664; the deck stands on it. */
const RULER = { k: 100, x: 80, y: 664, len: 6 };
/** Hugo's square (2 m at 140 px a metre) and its four cells; the stack of plates of 1 m². */
const HUGO = { k: 140, x: 150, y: 190 };
const CELLS = [0, 1, 2, 3].map((i) => [
  HUGO.x + (i % 2) * HUGO.k + HUGO.k / 2,
  HUGO.y + Math.floor(i / 2) * HUGO.k + HUGO.k / 2,
]);
const STACK = [640, 260];

export default {
  enter(ctx) {
    const T = ctx.story.talk.atelier;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: atelierDecor() });
    const { sh } = sc;
    const st = {
      view: 'deck', // deck | zoom | plan | predict | reverse | double | malik
      saw: SAW.rest,
      sawLive: false,
      cut: null, // the deck's cut, in metres
      at: 'home', // where the deck's right piece lies
      carry: false,
      tape: null, // the tape's reading (m), null: in its case
      tapeLive: false,
      plates: [null, null], // goal 2: each plate's diagonal once sawn
      stroke: null, // the saw's stroke being drawn
      cutLive: false,
      tris: [], // [{ id, box: [x, y], corner, seat }]
      fit: false,
      loupe: false,
      stick: null,
      stickLive: false,
      marks: [],
      deal: null, // { a, l, u, run } a deck predicted
      laid: 0,
      layLive: false,
      formula: '',
      onSaw: null,
      onTape: null,
      onStick: null,
      onCut: null,
      onRight: null,
      onSeat: null,
      onTurn: null,
      onLay: null,
    };
    // what the walk reads (apps/web/e2e/skate-park.mjs)
    sh.view.spState = () => ({
      view: st.view,
      cut: st.cut,
      at: st.at,
      tape: st.tape,
      plates: [...st.plates],
      tris: st.tris.map((t) => ({ id: t.id, corner: t.corner, seat: t.seat })),
      marks: [...st.marks],
      stick: st.stick,
      stickLive: st.stickLive,
      laid: st.laid,
      deal: st.deal,
    });

    const people = () => {
      if (st.view === 'deck') return who('Mme Ferrand', 820, 700, 0.5) + zeroSvg(900, 700, 0.66);
      if (st.view === 'zoom') return who('Hugo', 900, 690, 0.5);
      if (st.view === 'plan') return who('Inès', 820, 640, 0.6) + zeroSvg(900, 640, 0.8);
      if (st.view === 'double') return who('Hugo', 860, 690, 0.6);
      if (st.view === 'malik') return who('Malik', 820, 640, 0.6) + zeroSvg(900, 640, 0.8);
      return zeroSvg(900, 700, 0.66);
    };
    const triOf = (t, opts = {}) => triSvg(t.box[0], t.box[1], t.corner, opts);
    const paint = () => {
      let things = '';
      let pieces = '';
      if (st.view === 'deck') {
        things = deckSvg({ cut: st.cut, at: st.carry ? null : st.at, saw: st.saw, live: st.sawLive, tape: null });
        if (st.carry && st.cut !== null)
          pieces = plateSvg(DECK.x + st.cut * DECK.k + 6, DECK.y, (DECK.len - st.cut) * DECK.k, DECK.wid * DECK.k, {
            piece: 'right',
            label: `${DECK.len - st.cut} m sur 2 m`,
          });
        if (st.tape !== null)
          things += tapeSvg(DECK.x, DECK.y - 22, DECK.x + st.tape * DECK.k, DECK.y - 22, st.tape, 2, true);
      }
      if (st.view === 'zoom') {
        things = zoomLattice() + diamondSvg();
        things += `<text class="sp-caption" x="${ZOOM.c[0]}" y="${DIAMOND[2][1] + 34}" text-anchor="middle">le contour du plateau de 2 m²</text>`;
        st.plates.forEach((diag, i) => {
          const [x, y] = ZOOM.plates[i];
          if (diag === null)
            things += plateSvg(x, y, ZOOM.k, ZOOM.k, { label: '1 m²', cls: st.cutLive ? 'is-live' : '' });
        });
        for (const t of st.tris) {
          if (t.seat || !st.fit) things += triOf(t, { cls: t.seat ? 'is-seated' : '' });
          else pieces += triOf(t, { piece: t.id });
        }
        if (st.stroke) {
          const [[ax, ay], [bx2, by2]] = st.stroke;
          things += `<line class="sp-sawline sp-sawline--cut" x1="${ax}" y1="${ay}" x2="${bx2}" y2="${by2}"/>`;
        }
        if (st.tape !== null) {
          const len = st.tape * ZOOM.k;
          things += tapeSvg(
            SIDE.from[0],
            SIDE.from[1],
            SIDE.from[0] + SIDE_U[0] * len,
            SIDE.from[1] + SIDE_U[1] * len,
            st.tape,
            2,
          );
        }
        if (st.loupe) things += loupeSvg(820, 190, Math.SQRT2);
      }
      if (st.view === 'plan') things = planSvg({ stick: st.stick, marks: st.marks, line2: true });
      if (st.view === 'predict' && st.deal) {
        const { a, l, u, run } = st.deal;
        const s = Math.sqrt(a) * RULER.k;
        things = `<rect x="${RULER.x}" y="${RULER.y - 24 - s}" width="${s}" height="${s}" class="sp-plate__rect"/><text class="sp-plate__label" x="${RULER.x + s / 2}" y="${RULER.y - 24 - s / 2 + 8}" text-anchor="middle">${txtN(a)} m²</text>`;
        things += `<line class="sp-axis" x1="${RULER.x}" y1="${RULER.y}" x2="${RULER.x + RULER.len * RULER.k}" y2="${RULER.y}"/>`;
        for (let m = 0; m <= RULER.len; m += 1)
          things += `<line class="sp-tick" x1="${RULER.x + m * RULER.k}" y1="${RULER.y - 8}" x2="${RULER.x + m * RULER.k}" y2="${RULER.y + 8}"/><text class="sp-num" x="${RULER.x + m * RULER.k}" y="${RULER.y + 32}" text-anchor="middle">${m}</text>`;
        if (l !== null)
          for (const m of [l, u])
            things += `<line class="sp-mark" x1="${RULER.x + m * RULER.k}" y1="${RULER.y - 30}" x2="${RULER.x + m * RULER.k}" y2="${RULER.y + 10}" data-sp-mark="${m}"/>`;
        if (run) things += tapeSvg(RULER.x, RULER.y - 12, RULER.x + s, RULER.y - 12, Math.sqrt(a), 2);
      }
      if (st.view === 'reverse') things = countedSquareSvg(260, 170, S.reverse, 160);
      if (st.view === 'double') {
        things = `<rect class="sp-outline" x="${HUGO.x}" y="${HUGO.y}" width="${2 * HUGO.k}" height="${2 * HUGO.k}"/><text class="sp-caption" x="${HUGO.x + HUGO.k}" y="${HUGO.y - 14}" text-anchor="middle">le carré de Hugo : 2 m de côté</text>`;
        for (let i = 0; i < st.laid; i += 1)
          things += plateSvg(CELLS[i][0] - HUGO.k / 2 + 3, CELLS[i][1] - HUGO.k / 2 + 3, HUGO.k - 6, HUGO.k - 6, {
            label: '1 m²',
            cls: 'is-laid',
          });
        things += `<text class="sp-count-line" x="${HUGO.x + HUGO.k}" y="${HUGO.y + 2 * HUGO.k + 42}" text-anchor="middle" data-sp-laid="${st.laid}">${st.laid} plaque${st.laid > 1 ? 's' : ''} de 1 m²</text>`;
        pieces = plateSvg(STACK[0] - HUGO.k / 2, STACK[1] - HUGO.k / 2, HUGO.k, HUGO.k, {
          piece: st.layLive ? 'unit' : '',
          label: '1 m²',
          cls: st.layLive ? 'is-live' : '',
        });
        things += `<text class="sp-caption" x="${STACK[0]}" y="${STACK[1] + HUGO.k / 2 + 28}" text-anchor="middle">les plaques</text>`;
      }
      if (st.view === 'malik') things = countedSquareSvg(160, 150, 4, 100, { label: false });
      sc.set('things', things + people());
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'sp-formula');
    };

    // ── the hand: the saw, the tape, a plate's diagonal, the stick ──
    const nearSide = ([x, y]) => {
      const t = (x - SIDE.from[0]) * SIDE_U[0] + (y - SIDE.from[1]) * SIDE_U[1];
      const d = Math.abs((x - SIDE.from[0]) * SIDE_U[1] - (y - SIDE.from[1]) * SIDE_U[0]);
      return d < 40 && t > -20 && t < SIDE_PX + 40 ? t : null;
    };
    const plateUnder = ([x, y]) =>
      ZOOM.plates.findIndex(
        ([px, py], i) =>
          st.plates[i] === null && x > px - 10 && x < px + ZOOM.k + 10 && y > py - 10 && y < py + ZOOM.k + 10,
      );
    slide(ctx, sc, {
      live: (id) =>
        (id === 'saw' && st.sawLive) ||
        (id === 'tape' && st.tapeLive) ||
        (id === 'cut' && st.cutLive) ||
        (id === 'stick' && st.stickLive),
      zone: (at) => {
        if (st.sawLive && Math.abs(at[1] - SAW.y) < 34 && at[0] > DECK.x - 20 && at[0] < SAW.rest + 40) return 'saw';
        if (
          st.tapeLive &&
          st.view === 'deck' &&
          Math.abs(at[1] - (DECK.y - 22)) < 36 &&
          at[0] > DECK.x &&
          at[0] < DECK.x + 4.6 * DECK.k
        )
          return 'tape';
        if (st.tapeLive && st.view === 'zoom' && nearSide(at) !== null) return 'tape';
        if (st.cutLive && plateUnder(at) >= 0) return 'cut';
        if (st.stickLive && at[0] > px2(-1.7) && at[0] < px2(1.7) && at[1] > py2(2.9) && at[1] < py2(-0.4))
          return 'stick';
        return null;
      },
      move: (id, at, start) => {
        if (id === 'saw') st.saw = Math.max(DECK.x, Math.min(SAW.rest, at[0]));
        if (id === 'tape' && st.view === 'deck')
          st.tape = round(Math.max(0.2, Math.min(4.6, (at[0] - DECK.x) / DECK.k)), 2);
        if (id === 'tape' && st.view === 'zoom')
          st.tape = round(Math.max(0.1, Math.min(SIDE_PX + 30, nearSide(at) ?? 0)) / ZOOM.k, 2);
        if (id === 'cut') st.stroke = [start, at];
        if (id === 'stick') st.stick = stickAngle(at);
        paint();
      },
      end: (id, at, start) => {
        clearVerdict(ctx);
        if (id === 'saw') st.onSaw?.(cutAt(st.saw));
        if (id === 'tape') st.onTape?.(st.tape);
        if (id === 'cut') {
          st.stroke = null;
          const i = plateUnder(start);
          const click = Math.hypot(at[0] - start[0], at[1] - start[1]) < 6;
          st.onCut?.(i, click ? 'tlbr' : i >= 0 ? diagonalOf(start, at, ZOOM.plates[i]) : null);
        }
        if (id === 'stick') st.onStick?.(st.stick);
        paint();
      },
    });

    // ── the carry: the deck's right piece, the four triangles, the plates of 1 m² ──
    const homeOf = () => [DECK.x + st.cut * DECK.k + 6 + ((DECK.len - st.cut) * DECK.k) / 2, DECK.y + DECK.k];
    const slotOf = () => [DECK.x + ((DECK.len - st.cut) * DECK.k) / 2, DECK.y + 3 * DECK.k];
    const seatAt = (seat) => centroid(triPoints(seat.box[0], seat.box[1], seat.corner));
    carry(ctx, sc, {
      radius: 110,
      copy: (id) => id === 'unit',
      piece: (id) => {
        if (id === 'right' && st.carry) {
          const w = (DECK.len - st.cut) * DECK.k;
          return {
            at: homeOf(),
            svg: (x, y) =>
              plateSvg(x - w / 2, y - DECK.k, w, DECK.wid * DECK.k, { label: `${DECK.len - st.cut} m sur 2 m` }),
          };
        }
        const t = st.tris.find((u) => u.id === id && !u.seat);
        if (t && st.fit) {
          const c = centroid(triPoints(t.box[0], t.box[1], t.corner));
          return { at: c, svg: (x, y) => triSvg(t.box[0] + x - c[0], t.box[1] + y - c[1], t.corner) };
        }
        if (id === 'unit' && st.layLive)
          return {
            at: STACK,
            svg: (x, y) => plateSvg(x - HUGO.k / 2, y - HUGO.k / 2, HUGO.k, HUGO.k, { label: '1 m²' }),
          };
        return null;
      },
      targets: (id) => {
        if (id === 'right')
          return [
            { c: slotOf(), where: 'square' },
            { c: homeOf(), where: 'home' },
          ];
        if (id === 'unit') return CELLS.slice(st.laid, st.laid + 1).map((c) => ({ c }));
        return SEATS.filter((s) => !st.tris.some((t) => t.seat === s.id)).map((s) => ({ c: seatAt(s), seat: s }));
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'right') return st.onRight?.(slot.where) ?? false;
        if (id === 'unit') return st.onLay?.() ?? false;
        return st.onSeat?.(id, slot.seat) ?? false;
      },
      miss: (id) => {
        if (id !== 'right' && id !== 'unit') ctx.say(T.fitHow);
      },
      click: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'right') st.onRight?.('square');
        else if (id === 'unit') st.onLay?.();
        else st.onTurn?.(id);
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalDeck, done: k > 0 },
          { text: T.goalTwo, done: k > 1 },
          { text: T.goalPlan, done: k > 2 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: le plateau du départ — saw the plate, carry its piece, measure the side ──
    const live1 = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.deck);
        const saw = () => {
          st.cut = null;
          st.at = 'home';
          st.carry = false;
          st.saw = SAW.rest;
          st.sawLive = true;
          st.formula = '';
          paint();
          showGesture(ctx, sh, T.sawQ, T.sawHow);
          st.onSaw = (m) => {
            if (m === null) {
              ctx.say(T.sawHow, 'bad');
              return;
            }
            st.sawLive = false;
            st.onSaw = null;
            st.cut = m;
            st.saw = DECK.x + m * DECK.k;
            st.carry = true;
            ctx.sfx.whoosh?.();
            paint();
            showGesture(ctx, sh, T.carryQ, T.carryHow);
          };
        };
        st.onRight = (where) => {
          if (where === 'home') {
            ctx.sfx.bad();
            ctx.say(T.endToEnd, 'bad');
            return false;
          }
          st.carry = false;
          st.at = 'square';
          paint();
          if (st.cut !== DECK.side) {
            ctx.sfx.bad();
            ctx.learn.miss('moitie', {});
            ctx.say(T.notSquare(DECK.len - st.cut, st.cut), 'bad');
            ctx.afterVoice(() => {
              ctx.say(T.newPlate);
              ctx.afterVoice(saw, 300);
            }, 900);
            return true;
          }
          ctx.sfx.good();
          st.onRight = null;
          ctx.say(T.squareOk, 'good');
          ctx.afterVoice(() => {
            st.tape = 0.3;
            st.tapeLive = true;
            paint();
            showGesture(ctx, sh, T.tapeQ, T.tapeHow);
            st.onTape = (m) => {
              if (Math.abs(m - DECK.side) > 0.12) {
                ctx.say(T.tapeHow, 'bad');
                return;
              }
              st.tape = DECK.side;
              st.tapeLive = false;
              st.onTape = null;
              st.formula = '$x^2 = 16$';
              ctx.sfx.good();
              paint();
              ctx.say(T.deckLine, 'good');
              ctx.afterVoice(() => {
                goals(1);
                next();
              }, 900);
            };
          }, 600);
          return true;
        };
        saw();
      }, 300);
    };

    // ── VIVRE 2: two plates of 1 m² → a square of 2 m²; its side under the loupe ──
    const live2 = (next) => {
      st.view = 'zoom';
      st.tape = null;
      st.formula = '';
      paint();
      ctx.say(T.two);
      ctx.afterVoice(() => {
        ctx.say(T.sideBySide);
        ctx.afterVoice(() => {
          st.cutLive = true;
          paint();
          showGesture(ctx, sh, T.cutQ, T.cutHow);
          st.onCut = (i, diag) => {
            if (i < 0) return;
            if (!diag) {
              ctx.sfx.bad();
              ctx.say(T.cutNo, 'bad');
              return;
            }
            st.plates[i] = diag;
            const [x, y] = ZOOM.plates[i];
            for (const corner of halvesOf(diag))
              st.tris.push({ id: `t${i}${corner}`, box: [x, y], corner, seat: null });
            ctx.sfx.whoosh?.();
            paint();
            if (st.plates.every((p) => p !== null)) {
              st.cutLive = false;
              st.onCut = null;
              st.fit = true;
              paint();
              showGesture(ctx, sh, T.fitQ, T.fitHow);
            }
          };
        }, 300);
      }, 300);
      st.onTurn = (id) => {
        const t = st.tris.find((u) => u.id === id);
        if (!t || t.seat) return;
        t.corner = turnCorner(t.corner);
        ctx.sfx.tap?.();
        paint();
      };
      st.onSeat = (id, seat) => {
        const t = st.tris.find((u) => u.id === id);
        if (!t) return false;
        if (t.corner !== seat.corner) {
          ctx.sfx.bad();
          ctx.say(T.fitNo, 'bad');
          return false;
        }
        t.seat = seat.id;
        t.box = seat.box;
        ctx.sfx.good();
        paint();
        if (st.tris.length === 4 && st.tris.every((u) => u.seat)) {
          st.fit = false;
          st.onSeat = null;
          st.onTurn = null;
          paint();
          ctx.say(T.fitOk, 'good');
          ctx.afterVoice(() => {
            st.tape = 0.2;
            st.tapeLive = true;
            paint();
            showGesture(ctx, sh, T.tape2Q, T.tapeHow);
            st.onTape = (m) => {
              if (Math.abs(m - Math.SQRT2) > 0.1) {
                ctx.say(T.tapeHow, 'bad');
                return;
              }
              st.tape = round(Math.SQRT2, 4);
              st.tapeLive = false;
              st.onTape = null;
              st.loupe = true;
              st.formula = '$x^2 = 2$';
              ctx.sfx.good();
              paint();
              ctx.say(T.loupe);
              ctx.afterVoice(() => {
                ctx.say(T.named, 'good');
                ctx.afterVoice(() => {
                  goals(2);
                  next();
                }, 900);
              }, 400);
            };
          }, 600);
        }
        return true;
      };
    };

    // ── VIVRE 3: the plan of the small bowl — the side swung to √2 and −√2 ──
    const live3 = (next) => {
      st.view = 'plan';
      st.tape = null;
      st.loupe = false;
      st.stick = 90;
      st.marks = [];
      st.formula = '';
      paint();
      ctx.say(T.plan);
      ctx.afterVoice(() => {
        st.stickLive = true;
        paint();
        showGesture(ctx, sh, T.stickQ, T.stickHow);
        st.onStick = (deg) => {
          if (deg !== 0 && deg !== 180) return;
          const s = round(deg === 0 ? Math.SQRT2 : -Math.SQRT2);
          if (st.marks.some((m) => same(m, s))) {
            ctx.say(T.stickAgain, 'bad');
            return;
          }
          st.marks.push(s);
          ctx.sfx.good();
          st.formula = `$${deg === 0 ? '' : '-'}\\sqrt{2}$`;
          paint();
          if (st.marks.length < 2) {
            ctx.say(deg === 0 ? T.stickRight : T.stickLeft, 'good');
            return;
          }
          st.stickLive = false;
          st.onStick = null;
          st.stick = null;
          st.formula = '$x = \\sqrt{2} \\text{ ou } x = -\\sqrt{2}$';
          paint();
          ctx.say(deg === 0 ? T.stickRight : T.stickLeft, 'good');
          ctx.afterVoice(() => {
            ctx.say(T.stickBoth, 'good');
            goals(3);
            ctx.afterVoice(next, 900);
          }, 300);
        };
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.formula = '$x^2 = 2$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'at-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'at-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          500,
        );
      });
    };

    // ── PRÉVOIR: between which whole numbers a deck's side falls; the tape runs; a new deck after a miss ──
    const predict = (next) => {
      st.view = 'predict';
      st.marks = [];
      let k = 0;
      const deal = () => {
        const a = S.predict[k % S.predict.length];
        st.deal = { a, l: null, u: null, run: false };
        st.formula = `$x^2 = ${texN(a)}$`;
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ(a), choices: T.estimate, id: `at-est-${k}` }, () =>
          askPair(
            ctx,
            sh,
            {
              q: T.predictQ(a),
              small: T.predictSmall,
              id: `at-pred-${k}`,
              labels: ['entre', 'et'],
              unit: 'm',
              key: KEY,
              form: 'predict',
              judge: (p, q2) => {
                const l = Math.min(p, q2);
                const u = Math.max(p, q2);
                st.deal = { a, l, u, run: true };
                ctx.sfx.whoosh?.();
                paint();
                let verdict = true;
                if (l * l > a) verdict = { say: T.predLow(l, a), next: true, family: 'moitie' };
                else if (u * u < a) verdict = { say: T.predHigh(u, a), next: true, family: 'moitie' };
                else if (u - l !== 1) verdict = { say: T.predWide(l, u), next: true, family: 'approche' };
                if (verdict !== true)
                  ctx.later(
                    () =>
                      ctx.afterVoice(() => {
                        k += 1;
                        deal();
                      }, 1400),
                    600,
                  );
                return verdict;
              },
            },
            () => {
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(
                () =>
                  askChoice(
                    ctx,
                    sh,
                    { q: T.exactQ(a), id: `at-exact-${k}`, list: S.exactList(a), key: KEY, form: 'predict' },
                    () => {
                      ctx.say(T.exactOk, 'good');
                      ctx.afterVoice(next, 700);
                    },
                  ),
                400,
              );
            },
          ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — a side of 2,5 m, its area counted ──
    const reverse = (next) => {
      st.view = 'reverse';
      st.deal = null;
      st.formula = `$x = ${texN(S.reverse)}$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'at-reverse',
              unit: 'm²',
              key: KEY,
              form: 'reverse',
              judge: (v) =>
                same(v, round(S.reverse * S.reverse)) ? true : { say: T.reverseNo(v), family: 'double-cote' },
            },
            () => {
              st.formula = `$${texN(S.reverse)}^2 = ${texN(round(S.reverse * S.reverse))}$`;
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: Hugo doubles the side — four plates fill his square ──
    const double = (next) => {
      st.view = 'double';
      st.laid = 0;
      st.formula = '';
      paint();
      ctx.say(T.double);
      ctx.afterVoice(() => {
        st.layLive = true;
        paint();
        showGesture(ctx, sh, T.layQ, T.layHow);
        st.onLay = () => {
          if (st.laid >= 4) return false;
          st.laid += 1;
          ctx.sfx.tap?.();
          if (st.laid === 4) {
            st.layLive = false;
            st.onLay = null;
            st.formula = `$${S.double}^2 = 4$`;
            paint();
            ctx.say(T.laid, 'good');
            ctx.afterVoice(
              () =>
                askChoice(
                  ctx,
                  sh,
                  { q: T.doubleQ, id: 'at-double', list: S.doubleList, key: KEY, form: 'decide' },
                  () => {
                    ctx.say(T.doubleOk, 'good');
                    ctx.afterVoice(next, 800);
                  },
                ),
              300,
            );
            return true;
          }
          paint();
          return true;
        };
      }, 300);
    };

    // ── VARIER: Malik's x = 8 ──
    const malik = (next) => {
      st.view = 'malik';
      st.formula = `$x^2 = ${S.malik}$`;
      paint();
      ctx.say(T.malik);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.malikQ, id: 'at-malik', list: S.malikList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.malikOk, 'good');
            ctx.afterVoice(
              () =>
                askPair(
                  ctx,
                  sh,
                  {
                    q: T.bothQ,
                    small: T.bothSmall,
                    id: 'at-both',
                    labels: ['x =', 'ou x ='],
                    judge: (a, b) => {
                      if (same(a, b)) return { say: T.bothSame, family: 'oubli-negatif' };
                      for (const v of [a, b]) if (!same(v * v, S.malik)) return { say: T.bothNo(v), family: 'moitie' };
                      return true;
                    },
                  },
                  () => {
                    st.formula = `$x = 4 \\text{ ou } x = -4$`;
                    paint();
                    ctx.say(T.bothOk, 'good');
                    ctx.afterVoice(next, 800);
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
    beats([live1, live2, live3, dire, predict, reverse, double, malik, ecrire]).start();
  },
};
