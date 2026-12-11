/**
 * « La pesée des cartables » — place B, « Les Tilleuls » (P2: drawing an histogram from raw values). A library: Aya
 * wrote the masses of her class on a STRIP of paper, lightest first. VIVRE: he CUTS the strip where the class changes
 * (a click between two squares) and CARRIES each piece onto its class of the poster — a piece stood up IS a bar; a
 * piece that holds two classes goes back whole. Then a raw sheet nobody sorted: class after class, he TAPS the masses
 * of the lit class (« Classe suivante ▶ » refuses while one is left) and TYPES the number of bags in his bars. DIRE
 * (the bars laid end to end: every mass in one bar and one only), PRÉVOIR (a sheet of eight bags: the height of ONE
 * bar announced — the dashed lid he drags or types — before the masses are sorted; another sheet after a miss),
 * VARIER (Hugo's bars count 14 squares for 11 bags; a late bag heavier than the poster's last bound: he pulls the
 * poster's edge to open a class; a torn bar found from the total), ÉCRIRE (a brevet copy), the window `tracer`.
 */
import { fr } from '../../kit2d/num';
import {
  BOARD,
  bandSvg,
  barsSvg,
  boardOf,
  cdiSvg,
  cellSvg,
  classOf,
  colAt,
  colSlots,
  countsOf,
  doubleCount,
  edgeAt,
  edgeSvg,
  kg,
  kg1,
  lidAt,
  lidSvg,
  litSvg,
  loOf,
  misfit,
  pieceSvg,
  sheetSvg,
  strangerOf,
  stripAt,
  stripSvg,
  sumOf,
  tornSvg,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, linkLid, scene, showGesture, slide, tap } from './common';

/** The poster as Aya drew it, and once its right edge is pulled by one class. */
const NARROW = boardOf(BOARD.tilleuls);
const WIDE = boardOf({ ...BOARD.tilleuls, xMax: BOARD.tilleuls.xMax + 1 });
/** Where the late bag's token waits, and where the two bands of cells lie. */
const LATE_HOME = [300, 270];
const BAND_Y = [250, 294];
/** A class as it is written: $[4\,;5[$. */
const cl = (lo) => `$[${lo}\\,;${lo + 1}[$`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.tilleuls;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: cdiSvg() });
    const { sh } = sc;
    const st = {
      wide: false, // the poster has one more class
      cols: [], // each class's cells from the bottom: { t, mine }
      caption: 'l’affiche de la 3e A',
      strip: true, // the strip is on the table
      from: 0, // the strip's first square still uncut
      cut: null, // the loose piece is the squares from `from` to before `cut`
      live: false, // the strip answers the hand
      sheet: null, // { masses, per, title, gone, ticked, live }
      lit: null, // the class lit (its index)
      lid: null, // { lo, h, live }
      bands: [], // bars laid end to end: { parts, total, name, mine }
      torn: null, // the class whose bar is torn
      late: false, // the late bag's token waits
      edge: false, // the poster's edge answers the hand
      fresh: '',
      people: ['Aya'],
      formula: T.rule,
      onLid: null,
      onStrip: null,
      onLate: null,
    };
    const G = () => (st.wide ? WIDE : NARROW);
    const A = () => (st.wide ? { ...S.axis, count: S.axis.count + 1 } : S.axis);
    const empty = () => Array.from({ length: A().count }, () => []);
    st.cols = empty();
    const counts = () => st.cols.map((c) => c.length);
    // what the walk reads (apps/web/e2e/schoolbag-day.mjs)
    sh.view.sbState = () => ({
      from: st.from,
      cut: st.cut,
      counts: counts(),
      lit: st.lit,
      gone: st.sheet ? [...st.sheet.gone] : [],
      lid: st.lid ? { lo: st.lid.lo, h: st.lid.h } : null,
      wide: st.wide,
      late: st.late,
    });

    const paint = () => {
      const g = G();
      const a = A();
      let things = g.svg;
      things += `<text x="${g.px(g.xMax)}" y="${g.gy - g.h - 14}" text-anchor="end" class="sb-caption">${st.caption}</text>`;
      if (st.lit !== null) things += litSvg(g, loOf(a, st.lit));
      things += barsSvg(
        g,
        a,
        st.cols.map((col, i) =>
          col.map((c, j) => ({
            label: c.t === undefined ? '' : kg1(c.t),
            cls: `is-paper${c.mine ? ' is-mine' : ''}${st.fresh === `${i}-${j}` ? ' is-new' : ''}`,
          })),
        ),
      );
      if (st.torn !== null) things += tornSvg(g, loOf(a, st.torn));
      if (st.lid) things += lidSvg(g, st.lid.lo, st.lid.h, st.lid.live ? 'is-live' : '');
      if (st.sheet) things += sheetSvg(st.sheet.masses, st.sheet);
      st.bands.forEach((b, k) => {
        things += bandSvg(BAND_Y[k], b.parts, b);
      });
      const spots = { Aya: [82, 700], Nolan: [330, 700], Hugo: [430, 700] };
      things += st.people.map((n) => who(n, ...spots[n], 0.8)).join('');
      things += zeroSvg(205, 704, 0.95);
      sc.set('things', things);
      let pieces = '';
      if (st.strip) pieces += stripSvg(S.strip, st.from, st.cut, { live: st.live });
      if (st.late) pieces += cellSvg(...LATE_HOME, g.unit, { label: kg1(S.late), cls: 'is-token', piece: 'late' });
      if (st.edge) pieces += edgeSvg(...edgeAt(NARROW));
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 26, 'sb-formula');
    };
    /** Cells that reach a bar one after the other (a piece that stands up, labels that leave a sheet). */
    const stack = (list, done = () => {}) => {
      let k = 0;
      const one = () => {
        if (k >= list.length) {
          st.fresh = '';
          done();
          return;
        }
        const [i, cell] = list[k];
        k += 1;
        st.cols[i].push(cell);
        st.fresh = `${i}-${st.cols[i].length - 1}`;
        paint();
        ctx.sfx.tap?.();
        ctx.later(one, 150);
      };
      one();
    };

    // ── the strip: a cut between two squares; the loose piece carried onto its class ──
    const loose = () => S.strip.slice(st.from, st.cut ?? st.from);
    /** The rest of the strip is ONE class: it is the last piece, no cut is needed. */
    const lastPiece = () => {
      const rest = S.strip.slice(st.from);
      if (rest.length && strangerOf(S.axis, rest) === null) st.cut = S.strip.length;
    };
    const place = (i) => {
      const piece = loose();
      if (!piece.length) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      const stranger = strangerOf(S.axis, piece);
      const k = classOf(S.axis, piece[0]);
      if (stranger !== null || i !== k) {
        const m = stranger ?? piece[0];
        const pile = stranger !== null && stranger === 10 * loOf(S.axis, k + 1);
        ctx.sfx.bad();
        ctx.say(pile ? T.pile(kg(m)) : T.foreign(kg(m)), 'bad');
        ctx.learn.miss(pile ? 'droite' : stranger !== null ? 'deux-fois' : undefined, {});
        if (stranger !== null)
          // a piece that holds two classes goes back to the strip, whole
          ctx.later(() => {
            st.cut = null;
            paint();
          }, 320);
        return false;
      }
      st.from = st.cut;
      st.cut = null;
      lastPiece();
      paint();
      stack(
        piece.map((t) => [k, { t }]),
        () => {
          if (st.from >= S.strip.length) st.onStrip?.();
        },
      );
      return true;
    };
    tap(ctx, sc, 'gap', (k) => {
      if (!st.live) return;
      ctx.touch?.();
      clearVerdict(ctx);
      ctx.sfx.tap?.();
      st.cut = Number(k);
      paint();
    });
    // ── a raw sheet: a label tapped joins the lit class, or says why not; a label ticked on a prediction's sheet ──
    tap(ctx, sc, 'label', (v) => {
      const i = Number(v);
      const sheet = st.sheet;
      if (!sheet?.live) return;
      ctx.touch?.();
      if (sheet.ticks) {
        sheet.ticked = sheet.ticked.includes(i) ? sheet.ticked.filter((x) => x !== i) : [...sheet.ticked, i];
        ctx.sfx.tap?.();
        paint();
        return;
      }
      if (st.lit === null) return;
      clearVerdict(ctx);
      const t = sheet.masses[i];
      const lo = loOf(S.axis, st.lit);
      const why = misfit(S.axis, t, st.lit);
      if (why) {
        ctx.sfx.bad();
        ctx.say(
          why === 'pile' ? T.rawPile(kg(t), lo + 1) : why === 'low' ? T.rawLow(kg(t), lo) : T.rawHigh(kg(t), lo + 1),
          'bad',
        );
        ctx.learn.miss(why === 'pile' ? 'droite' : undefined, {});
        return;
      }
      sheet.gone = [...sheet.gone, i];
      stack([[st.lit, { t }]]);
    });
    carry(ctx, sc, {
      radius: 130,
      piece: (id) => {
        if (id === 'cut' && st.live && loose().length) {
          const piece = loose();
          const [x0] = stripAt(st.from);
          const [x1, y] = stripAt(st.cut - 1);
          return { at: [(x0 + x1) / 2, y - 16], svg: (x, yy) => pieceSvg(x, yy, piece) };
        }
        if (id === 'late' && st.late)
          return {
            at: LATE_HOME,
            svg: (x, y) => cellSvg(x, y, NARROW.unit, { label: kg1(S.late), cls: 'is-token is-lifted' }),
          };
        if (id === 'edge' && st.edge) return { at: edgeAt(NARROW), svg: (x, y) => edgeSvg(x, y) };
        return null;
      },
      targets: (id) => (id === 'edge' ? [{ c: edgeAt(WIDE) }] : colSlots(G(), A())),
      drop: (id, slot) => (id === 'cut' ? place(slot.col) : id === 'late' ? st.onLate?.(slot.col) : pull()),
      click: (id) => {
        if (id === 'cut') place(classOf(S.axis, loose()[0]));
        if (id === 'edge') pull();
      },
    });
    /** The poster's edge pulled: one more class. */
    const pull = () => {
      ctx.touch?.();
      clearVerdict(ctx);
      ctx.sfx.whoosh?.();
      st.wide = true;
      st.edge = false;
      st.cols.push([]);
      paint();
      return true;
    };
    slide(ctx, sc, {
      live: (id) => id === 'lid' && Boolean(st.lid?.live),
      zone: (at) => (st.lid?.live && colAt(G(), A(), at) === st.lid.lo - S.axis.start ? 'lid' : null),
      move: (id, at) => {
        const h = lidAt(G(), at[1]);
        if (h === st.lid.h) return;
        st.lid.h = h;
        paint();
        st.onLid?.(h);
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCut, done: k > 0 },
          { text: T.goalSort, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** Nolan's sheet sorted: its bars, each cell with its mass. */
    const nolanCols = () => {
      const cols = Array.from({ length: S.axis.count }, () => []);
      S.sheet.forEach((t) => cols[classOf(S.axis, t)].push({ t }));
      return cols;
    };

    // ── VIVRE 1: the strip cut where the class changes; each piece stands up as a bar ──
    const live = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.cut);
        ctx.afterVoice(() => {
          // Aya's own cut, shown: her piece lifts, then stands up on the poster
          ctx.say(T.shown);
          st.cut = S.shown;
          paint();
          ctx.later(() => {
            const piece = loose();
            st.from = st.cut;
            st.cut = null;
            paint();
            stack(
              piece.map((t) => [classOf(S.axis, t), { t }]),
              () =>
                ctx.afterVoice(() => {
                  st.live = true;
                  paint();
                  showGesture(ctx, sh, T.cutQ, T.cutHow);
                  st.onStrip = () => {
                    st.onStrip = null;
                    st.live = false;
                    st.strip = false;
                    goals(1);
                    paint();
                    sh.setDock();
                    ctx.say(T.cutOk, 'good');
                    ctx.afterVoice(next, 800);
                  };
                }, 300),
            );
          }, 1100);
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: a raw sheet sorted class after class, then the number of bags in his bars ──
    const raw = (next) => {
      st.caption = 'l’affiche de Nolan';
      st.cols = empty();
      st.people = ['Aya', 'Nolan'];
      st.sheet = { masses: S.sheet, per: 6, title: 'la feuille de Nolan', gone: [], ticked: [], live: false };
      paint();
      ctx.say(T.rawShown);
      // Aya peels the first label off: the lightest class is hers
      const first = S.sheet.findIndex((t) => classOf(S.axis, t) === 0);
      ctx.later(() => {
        st.lit = 0;
        st.sheet.gone = [first];
        stack([[0, { t: S.sheet[first] }]]);
      }, 1500);
      const klass = (k) => {
        st.lit = k;
        st.sheet.live = true;
        paint();
        showGesture(ctx, sh, T.rawQ(cl(loOf(S.axis, k))), T.rawHow);
        const go = ctx.button(T.nextBtn, 'ti-next', 'k2-btn--go');
        sh.dock.appendChild(go);
        go.onclick = () => {
          ctx.touch?.();
          clearVerdict(ctx);
          const left = S.sheet.some((t, i) => !st.sheet.gone.includes(i) && classOf(S.axis, t) === k);
          if (left) {
            ctx.sfx.bad();
            ctx.say(T.rawLeft, 'bad');
            ctx.learn.miss('oubli', {});
            return;
          }
          ctx.sfx.tap?.();
          if (k + 1 < S.axis.count) klass(k + 1);
          else sum();
        };
      };
      const sum = () => {
        st.lit = null;
        st.sheet.live = false;
        paint();
        const right = S.sheet.length;
        askNumber(
          ctx,
          sh,
          {
            q: T.sumQ,
            small: T.sumSmall,
            id: 'ti-sum',
            key: 'tracer',
            form: 'read',
            ev: ['tracer', right],
            judge: (v) =>
              v === right
                ? true
                : v > right
                  ? { say: T.sumHigh(fr(v)), family: 'deux-fois' }
                  : { say: T.sumLow(fr(v)), family: 'oubli' },
          },
          () => {
            goals(2);
            st.formula = `$${counts().join(' + ')} = ${right}$`;
            paint();
            ctx.say(T.sumOk, 'good');
            ctx.afterVoice(next, 800);
          },
        );
      };
      ctx.afterVoice(() => {
        ctx.say(T.raw);
        klass(1);
      }, 2200);
    };

    // ── DIRE: the bars laid end to end are as long as the sheet ──
    const dire = (next) => {
      sh.goals(null);
      st.bands = [{ parts: counts(), name: 'tes barres' }];
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'ti-dire', list: S.dire, key: 'tracer', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: a sheet of eight bags; the height of ONE bar announced before the masses are sorted ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const i = c.lo - S.axis.start;
        const mine = c.masses.map((t, n) => [t, n]).filter(([t]) => classOf(S.axis, t) === i);
        const right = mine.length;
        st.caption = 'des cartables de 6e';
        st.people = ['Aya'];
        st.bands = [];
        st.formula = T.rule;
        st.cols = empty();
        st.sheet = {
          masses: c.masses,
          per: 4,
          title: 'huit cartables de 6e',
          gone: [],
          ticked: [],
          live: true,
          ticks: true,
        };
        st.lit = i;
        st.lid = { lo: c.lo, h: 0, live: true };
        paint();
        const asked = askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(cl(c.lo)),
            small: T.lidHow,
            id: `ti-pred-${k}`,
            key: 'tracer',
            form: 'predict',
            ev: ['tracer', right],
            judge: (v) => {
              // HIS lid stays where he set it; the masses of the class leave the sheet and say what the bar is
              st.lid.live = false;
              st.onLid = null;
              if (Number.isInteger(v) && v >= 0 && v <= NARROW.yMax) st.lid.h = v;
              st.sheet.live = false;
              st.sheet.gone = mine.map(([, n]) => n);
              stack(mine.map(([t]) => [i, { t }]));
              if (v === right) return true;
              ctx.later(() =>
                ctx.afterVoice(() => {
                  k += 1;
                  deal();
                }, 1800),
              );
              return {
                say: v > right ? T.predBig(fr(v)) : T.predSmall(fr(v)),
                next: true,
                family: v > right ? 'deux-fois' : 'oubli',
              };
            },
          },
          () => {
            ctx.say(T.predOk, 'good');
            ctx.afterVoice(
              () =>
                askChoice(ctx, sh, { q: T.whyQ, id: 'ti-why', list: S.predWhy, key: 'tracer', form: 'explain' }, () => {
                  st.lid = null;
                  st.lit = null;
                  paint();
                  next();
                }),
              900,
            );
          },
        );
        st.onLid = linkLid(ctx, asked, () => st.lid, NARROW.yMax, paint);
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: Hugo counted Nolan's sheet too — his band is three squares too long ──
    const hugo = (next) => {
      st.caption = 'l’affiche de Nolan';
      st.people = ['Aya', 'Nolan', 'Hugo'];
      st.cols = nolanCols();
      st.sheet = {
        masses: S.sheet,
        per: 6,
        title: 'la feuille de Nolan',
        gone: S.sheet.map((_, i) => i),
        ticked: [],
        live: false,
      };
      st.bands = [
        { parts: countsOf(S.axis, S.sheet), name: 'tes barres' },
        { parts: doubleCount(S.axis, S.sheet), name: 'les barres de Hugo' },
      ];
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'ti-hugo', list: S.hugoWhy, key: 'tracer', form: 'decide' }, () => {
          ctx.say(T.hugoOk, 'good');
          ctx.afterVoice(next, 800);
        });
      }, 400);
    };

    // ── VARIER: a late bag, heavier than the poster's last bound — he opens a class ──
    const late = (next) => {
      st.people = ['Aya', 'Nolan'];
      st.sheet = null;
      st.bands = [];
      st.late = true;
      st.edge = true;
      st.formula = '';
      paint();
      ctx.say(T.late);
      showGesture(ctx, sh, T.lateQ, T.lateHow);
      const skip = ctx.button(T.skipBtn, 'ti-skip');
      sh.dock.appendChild(skip);
      skip.onclick = () => {
        ctx.touch?.();
        ctx.sfx.bad();
        ctx.say(T.skipNo, 'bad');
        ctx.learn.miss('oubli', {});
      };
      st.onLate = (i) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (classOf(A(), S.late) !== i) {
          ctx.sfx.bad();
          ctx.say(T.lateNo, 'bad');
          ctx.learn.miss('droite', {});
          return false;
        }
        st.late = false;
        st.onLate = null;
        st.cols[i].push({ t: S.late });
        st.fresh = `${i}-0`;
        paint();
        sh.setDock();
        ctx.sfx.good();
        ctx.learn.ok('tracer', 'decide');
        ctx.say(T.lateOk, 'good');
        ctx.afterVoice(next, 800);
        return true;
      };
    };

    // ── VARIER: a torn bar, found from the number of bags ──
    const torn = (next) => {
      const H = S.torn.heights;
      const hole = H.indexOf(null);
      const right = S.torn.total - sumOf(H.filter((h) => h !== null));
      const show = (v) => {
        const mine = v === null ? 0 : Math.min(v, 12);
        st.cols = H.map((h, i) =>
          Array.from({ length: h ?? Math.min(mine, NARROW.yMax) }, () => ({ mine: i === hole })),
        );
        st.bands = [
          { parts: H.map((h) => h ?? mine), total: S.torn.total, mine: hole, name: `${S.torn.total} cartables` },
        ];
        st.torn = v === null ? hole : null;
        paint();
      };
      st.wide = false;
      st.fresh = '';
      st.people = ['Aya'];
      st.caption = 'l’affiche de la 3e E';
      show(null);
      ctx.say(T.torn);
      askNumber(
        ctx,
        sh,
        {
          q: T.tornQ,
          small: T.tornSmall,
          id: 'ti-torn',
          key: 'tracer',
          form: 'reverse',
          judge: (v) => {
            if (Number.isInteger(v) && v >= 0) show(v);
            if (v === right) return true;
            return v > right
              ? { say: T.tornBig(fr(v)), family: 'deux-fois' }
              : { say: T.tornLow(fr(v)), family: 'oubli' };
          },
        },
        () => {
          ctx.say(T.tornOk, 'good');
          ctx.afterVoice(next, 800);
        },
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('tracer', 'write');
        ctx.windowOf('tracer', () => ctx.finish());
      });
    };

    paint();
    beats([live, raw, dire, predict, hugo, late, torn, ecrire]).start();
  },
};
