/**
 * « Le moulin à papier » — place 1, « La table de pliage » (P1: what remains when the pairs have gone, and on which
 * side). A sheet on a table at 0,4 px a millimetre (an A0 is 336 × 476 px), the dotted outline where it lay at the start
 * (it stays). He takes an edge and folds it over (÷ 2: a tile « 2 » drops UNDER the bar) or opens it (× 2: a tile ON
 * TOP); then he drags a top tile onto a bottom one: the pair fuses into a grey « 1 ». The formula line on top is written
 * by his gestures. VIVRE (Sami's fiche, his pairs, his count; Maëlle's pocket map), DIRE, PRÉVOIR (leaflets in three,
 * a road map, an accordion in five, a sheet back to its size), VARIER (the reverse, a 3 against a 2, Hugo's « = 0 »),
 * ÉCRIRE, the window.
 */
import {
  RACK,
  SHEET0,
  foldHandles,
  foldsOf,
  formatPx,
  ficheSvg,
  leafletPx,
  leafletSvg,
  outlineSvg,
  pliageDecor,
  rackSvg,
  sheetSvg,
  tileAt,
  tileHeld,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askCountSide,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  playSteps,
  pull,
  scene,
} from './common';

/** The leaflets' sheet before any fold (px): 3 and 5 panels; a sheet of base 2 is an A format. */
const LEAF0 = [324, 462];
/** A row of the rack holds 5 tiles: past them, the sheet is too small to fold again. */
const ROW = 5;

export default {
  enter(ctx) {
    const T = ctx.story.talk.pliage;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: pliageDecor() });
    const { sh } = sc;
    const st = {
      a: 2, // the fold's base
      start: 0, // folds already made (a pocket map)
      moves: [], // 'P' | 'D', in order
      pairedTop: [],
      pairedBottom: [],
      handles: false, // the fold handles answer
      tiles: false, // the tiles can be paired
      fiche: null, // { moves, title, done, blink }
      his: null, // HIS sheet: a net number of folds, drawn over
      outline: 0, // the dotted outline: a net number of folds (null: none)
      outlineLabel: '',
      ghost: null, // a second outline (the quarter of the reverse)
      people: ['Mme Garnier', 'Sami'],
      formula: '',
      title: 'surface multipliée par',
      onMove: null,
      onPair: null,
      bases: null, // { top, bottom }: tiles of other bases (the trap: a 3 on top, a 2 under)
      sheet: null, // a sheet drawn by the beat itself (the trap's leaflet)
    };
    const tops = () => st.bases?.top ?? st.moves.filter((m) => m === 'D').map(() => st.a);
    const bottoms = () => st.bases?.bottom ?? st.moves.filter((m) => m === 'P').map(() => st.a);
    const net = () => st.start + st.moves.filter((m) => m === 'P').length - st.moves.filter((m) => m === 'D').length;
    // what the walk reads (apps/web/e2e/paper-mill.mjs)
    sh.view.pmState = () => ({
      a: st.a,
      moves: st.moves.join(''),
      net: net(),
      top: tops().length,
      bottom: bottoms().length,
      pairs: st.pairedTop.length,
      handles: st.handles,
      tiles: st.tiles,
      his: st.his,
      fiche: st.fiche ? st.fiche.done : null,
    });

    /** The sheet at f net folds of its base (an A format for 2, a leaflet otherwise). */
    const sheetAt = (f, cls = '') => {
      if (st.a === 2) return sheetSvg(f, { cls, folds: f > 0 ? 1 : 0 });
      const [w, h] = leafletPx(st.a, f, LEAF0[0], LEAF0[1]);
      return leafletSvg(w, h, { cls, panels: f >= 0 ? st.a : 1 });
    };
    const outlineAt = (f, label = '') => {
      if (st.a === 2) return outlineSvg(f, SHEET0.x, SHEET0.y, label);
      const [w, h] = leafletPx(st.a, f, LEAF0[0], LEAF0[1]);
      return `<rect x="${SHEET0.x}" y="${SHEET0.y}" width="${w}" height="${h}" class="pm-outline"/>${label ? `<text x="${SHEET0.x}" y="${SHEET0.y - 10}" class="pm-caption">${label}</text>` : ''}`;
    };
    /** The formula line: the tiles written, the pairs crossed out. */
    const lineTex = () => {
      const row = (list, paired) =>
        list.length ? list.map((a, i) => (paired.includes(i) ? `\\cancel{${a}}` : `${a}`)).join(' \\times ') : '1';
      return `$\\text{${st.title} } \\dfrac{${row(tops(), st.pairedTop)}}{${row(bottoms(), st.pairedBottom)}}$`;
    };
    const paint = () => {
      let things = '';
      if (st.outline !== null) things += outlineAt(st.outline, st.outlineLabel);
      things += st.sheet ?? sheetAt(net());
      // the goal's outline lies OVER the sheet (dashed), its name inside it
      if (st.ghost !== null) {
        const [gw, gh] = formatPx(st.ghost.f);
        things += `${outlineAt(st.ghost.f)}<text x="${SHEET0.x + gw / 2}" y="${SHEET0.y + gh - 12}" text-anchor="middle" class="pm-caption">${st.ghost.label}</text>`;
      }
      if (st.his !== null) things += sheetAt(st.his, 'pm-sheet--his');
      if (st.fiche) things += ficheSvg(st.fiche.moves, st.fiche);
      // the free tiles that answer the hand are drawn in the pieces layer, not here
      const hide = st.tiles
        ? [...freeOf('top').map((i) => `top:${i}`), ...freeOf('bottom').map((i) => `bottom:${i}`)]
        : [];
      things += rackSvg({
        top: tops(),
        bottom: bottoms(),
        pairedTop: st.pairedTop,
        pairedBottom: st.pairedBottom,
        hide,
      });
      st.people.forEach((p, i) => (things += who(p, 700 + i * 80, 690, 0.62)));
      things += zeroSvg(905, 690, 0.66);
      sc.set('things', things);
      // the live tiles are carried pieces (the pieces layer); the handles too
      let pieces = '';
      if (st.tiles)
        ['top', 'bottom'].forEach((row) =>
          (row === 'top' ? tops() : bottoms()).forEach((a, i) => {
            const paired = (row === 'top' ? st.pairedTop : st.pairedBottom).includes(i);
            if (paired) return;
            const [x, y] = tileAt(row, i);
            pieces += `<g class="pm-tile is-live" data-pm-piece="t:${row}:${i}"><rect x="${x}" y="${y}" width="${RACK.w}" height="${RACK.h}" rx="8"/><text x="${x + RACK.w / 2}" y="${y + RACK.h / 2 + 9}" text-anchor="middle">${a}</text></g>`;
          }),
        );
      if (st.handles) {
        const f = net();
        const fold = bottoms().length < ROW && f < 7;
        const unfold = tops().length < ROW && f > 0;
        pieces += foldHandles(f, { fold, unfold, hint: st.moves.length === 0 && st.fiche?.done === 0 });
      }
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula || lineTex(), 480, 44, 'pm-formula');
    };

    // ── the fold: a handle pulled (or clicked) ──
    const doMove = (m) => {
      if (m === 'P' && bottoms().length >= ROW) return;
      if (m === 'D' && tops().length >= ROW) return;
      st.moves.push(m);
      ctx.sfx.page?.();
      paint();
      st.onMove?.(m);
    };
    pull(ctx, sc, 'fold', {
      live: () => st.handles,
      end: (id, last, start, moved) => {
        if (!st.handles) return;
        if (moved && Math.hypot(last[0] - start[0], last[1] - start[1]) < 30) return;
        clearVerdict(ctx);
        doMove(id);
      },
    });

    // ── the pairs: a free tile carried onto a free tile of the other row (a click pairs it with the first free one) ──
    const freeOf = (row) =>
      (row === 'top' ? tops() : bottoms())
        .map((_, i) => i)
        .filter((i) => !(row === 'top' ? st.pairedTop : st.pairedBottom).includes(i));
    const pairUp = (row, i, other, j) => {
      if (row === other) {
        ctx.sfx.bad();
        ctx.say(T.pairSame, 'bad');
        return false;
      }
      const [ti, bi] = row === 'top' ? [i, j] : [j, i];
      return st.onPair ? st.onPair(ti, bi) : false;
    };
    carry(ctx, sc, {
      radius: 60,
      piece: (id) => {
        if (!st.tiles || !id?.startsWith('t:')) return null;
        const [, row, i] = id.split(':');
        const [x, y] = tileAt(row, Number(i));
        const a = (row === 'top' ? tops() : bottoms())[Number(i)];
        return { at: [x + RACK.w / 2, y + RACK.h / 2], svg: (px, py) => tileHeld(a, px, py) };
      },
      targets: (id) => {
        const [, row, i] = id.split(':');
        const out = [];
        for (const r of ['top', 'bottom'])
          for (const j of freeOf(r)) {
            if (r === row && j === Number(i)) continue;
            const [x, y] = tileAt(r, j);
            out.push({ c: [x + RACK.w / 2, y + RACK.h / 2], row: r, i: j });
          }
        return out;
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        const [, row, i] = id.split(':');
        return pairUp(row, Number(i), slot.row, slot.i);
      },
      click: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        const [, row, i] = id.split(':');
        const other = row === 'top' ? 'bottom' : 'top';
        const j = freeOf(other)[0];
        if (j === undefined) {
          ctx.sfx.bad();
          ctx.say(T.pairSame, 'bad');
          return;
        }
        pairUp(row, Number(i), other, j);
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFiche, done: k > 0 },
          { text: T.goalPairs, done: k > 1 },
          { text: T.goalMap, done: k > 2 },
        ],
        ctx.place.name,
      );
    const reset = (o = {}) => {
      Object.assign(st, {
        a: 2,
        start: 0,
        moves: [],
        pairedTop: [],
        pairedBottom: [],
        handles: false,
        tiles: false,
        fiche: null,
        his: null,
        outline: 0,
        outlineLabel: '',
        ghost: null,
        formula: '',
        title: 'surface multipliée par',
        onMove: null,
        onPair: null,
        bases: null,
        sheet: null,
        ...o,
      });
      paint();
    };
    /** The pairs he makes, base a only (a 3 on a 2 is refused, `same`), until none can be made → then(). */
    const pairing = (then, { refuse = null } = {}) => {
      st.tiles = true;
      sh.setDock(
        ctx.el(`<div class="pm-q k2-q" data-pm-q><p>${ctx.tex(T.pairQ)}</p><small>${ctx.tex(T.pairHow)}</small></div>`),
      );
      paint();
      st.onPair = (ti, bi) => {
        if (refuse) return refuse(ti, bi);
        st.pairedTop.push(ti);
        st.pairedBottom.push(bi);
        ctx.sfx.good();
        ctx.say(T.pairOk, 'good');
        const left = Math.min(freeOf('top').length, freeOf('bottom').length);
        if (left === 0) st.tiles = false;
        paint();
        if (left === 0) ctx.afterVoice(then, 500);
        return true;
      };
    };
    /** The count and its side; HIS sheet is laid over the true one when it is off. */
    const counting = ({ q, id, judgeNo, ok }, then) => {
      const r = foldsOf(st.moves);
      askCountSide(
        ctx,
        sh,
        {
          q,
          small: T.countSmall,
          id,
          key: KEY,
          form: 'explain',
          ev: [KEY, r.rest],
          judge: (n, side) => {
            if (n === r.rest && side === r.side) {
              st.his = null;
              paint();
              return true;
            }
            st.his = st.start + (side === 'haut' ? -n : n);
            paint();
            return { say: judgeNo(n, side), family: side !== r.side ? 'cote' : undefined };
          },
        },
        () => {
          ctx.say(ok, 'good');
          ctx.afterVoice(then, 900);
        },
      );
    };

    // ── VIVRE 1: Sami's fiche ──
    const live1 = (next) => {
      sh.goals(null);
      reset({ outlineLabel: 'A0 : 1 m²' });
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        st.fiche = { moves: S.sami, title: 'Fiche de Sami', done: 0, blink: -1 };
        st.handles = true;
        ctx.say(T.fiche);
        const restart = ctx.button(T.restartBtn, 'pl-restart', 'k2-btn');
        restart.onclick = () => {
          ctx.touch?.();
          clearVerdict(ctx);
          st.moves = [];
          st.fiche.done = 0;
          st.fiche.blink = -1;
          paint();
        };
        sh.setDock(
          ctx.el(
            `<div class="pm-q k2-q" data-pm-q><p>${ctx.tex(T.foldQ)}</p><small>${ctx.tex(T.foldHow)}</small></div>`,
          ),
          restart,
        );
        paint();
        st.onMove = (m) => {
          const f = st.fiche;
          const ok = st.moves.every((x, i) => x === S.sami[i]);
          if (ok) {
            f.done = st.moves.length;
            f.blink = -1;
            paint();
            ctx.say(m === 'P' ? T.folded : T.unfolded, 'good');
            if (st.moves.length === S.sami.length) {
              st.handles = false;
              paint();
              ctx.afterVoice(() => {
                ctx.say(T.ficheDone, 'good');
                ctx.afterVoice(() => {
                  goals(1);
                  next();
                }, 600);
              }, 400);
            }
            return;
          }
          f.blink = Math.min(st.moves.length - 1, S.sami.length - 1);
          paint();
          ctx.say(T.notFiche, 'bad');
        };
      }, 300);
    };
    // ── VIVRE 2: the pairs and the count ──
    const live2 = (next) => {
      ctx.say(T.pairs);
      pairing(() =>
        counting({ q: T.countQ, id: 'pl-count', judgeNo: T.countNo, ok: T.samiOk }, () => {
          st.outlineLabel = '';
          ctx.say(T.garnierA3, 'good');
          ctx.afterVoice(() => {
            goals(2);
            next();
          }, 600);
        }),
      );
    };
    // ── VIVRE 3: Maëlle's pocket map (the world plays her fiche, he pairs and counts) ──
    const live3 = (next) => {
      reset({
        start: S.maelle.start,
        outline: S.maelle.start,
        outlineLabel: 'la carte pliée dans la poche',
        people: ['Maëlle', 'Sami'],
      });
      st.fiche = { moves: S.maelle.moves, title: 'Fiche de Maëlle', done: 0, blink: -1 };
      paint();
      ctx.say(T.maelle);
      ctx.afterVoice(
        () =>
          playSteps(
            ctx,
            S.maelle.moves.map((m) => () => {
              st.moves.push(m);
              st.fiche.done = st.moves.length;
              ctx.sfx.page?.();
              paint();
            }),
            () =>
              pairing(() =>
                counting({ q: T.countQ, id: 'pl-map', judgeNo: T.mapNo, ok: T.maelleOk }, () => {
                  goals(3);
                  next();
                }),
              ),
            700,
          ),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      reset({ moves: ['P', 'D'], pairedTop: [0], pairedBottom: [0], outlineLabel: 'A0 : 1 m²' });
      askChoice(ctx, sh, { q: T.dire1Q, id: 'pl-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          reset({ moves: S.sami, pairedTop: [0, 1], pairedBottom: [0, 1], outlineLabel: 'A0 : 1 m²' });
          askChoice(ctx, sh, { q: T.dire2Q, id: 'pl-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: by eye, then the count and its side; the moves are played; a new case after a miss ──
    const predict = (next) => {
      let k = 0;
      const said = [T.predict, T.case2, T.case3, T.case4];
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        reset({
          a: c.a,
          start: c.start,
          outline: c.start,
          outlineLabel: 'au départ',
          people: ['Mme Garnier', 'Maëlle'],
        });
        st.fiche = { moves: c.moves, title: 'La fiche', done: 0, blink: -1 };
        paint();
        ctx.say(said[k % said.length]);
        const r = foldsOf(c.moves);
        ctx.afterVoice(
          () =>
            askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `pl-est-${k}` }, () =>
              askCountSide(
                ctx,
                sh,
                {
                  q: T.predictQ,
                  small: T.predictSmall,
                  id: `pl-pred-${k}`,
                  key: KEY,
                  form: 'predict',
                  ev: [KEY, r.rest],
                  judge: (n, side) => {
                    const right = n === r.rest && side === r.side;
                    play(c, () => {
                      if (right) {
                        ctx.say(r.rest === 0 ? T.nothing : T.predOk, 'good');
                        ctx.afterVoice(next, 1200);
                        return;
                      }
                      ctx.afterVoice(() => {
                        k += 1;
                        deal();
                      }, 1600);
                    });
                    if (right) return true;
                    return { say: T.predNo(n, side), next: true, family: side !== r.side ? 'cote' : undefined };
                  },
                },
                () => {},
              ),
            ),
          300,
        );
      };
      /** The world plays the moves, then pairs them. */
      const play = (c, then) =>
        playSteps(
          ctx,
          [
            ...c.moves.map((m) => () => {
              st.moves.push(m);
              st.fiche.done = st.moves.length;
              ctx.sfx.page?.();
              paint();
            }),
            () => {
              const r = foldsOf(c.moves);
              st.pairedTop = Array.from({ length: r.pairs }, (_, i) => i);
              st.pairedBottom = Array.from({ length: r.pairs }, (_, i) => i);
              ctx.sfx.bonus?.();
              paint();
            },
          ],
          then,
          520,
        );
      deal();
    };

    // ── VARIER: the reverse — how many folds, with 3 unfolds, for a quarter ──
    const reverse = (next) => {
      reset({ outlineLabel: 'A0 : 1 m²', people: ['Hugo', 'Sami'], ghost: { f: 2, label: 'le quart' } });
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'pl-reverse',
              key: KEY,
              form: 'reverse',
              ev: [KEY, S.reverse.unfolds + 2],
              judge: (v) => {
                if (!Number.isInteger(v) || v < 0 || v > ROW + 3)
                  return { say: `Sa fiche tient au plus ${ROW + 3} plis : tape un nombre entier de plis.` };
                st.moves = [...Array(S.reverse.unfolds).fill('D'), ...Array(v).fill('P')];
                st.pairedTop = [];
                st.pairedBottom = [];
                paint();
                if (v - S.reverse.unfolds === 2) return true;
                return { say: T.reverseNo(v) };
              },
            },
            () => {
              const p = Math.min(S.reverse.unfolds, st.moves.length - S.reverse.unfolds);
              st.pairedTop = Array.from({ length: p }, (_, i) => i);
              st.pairedBottom = Array.from({ length: p }, (_, i) => i);
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — a 3 does not pair with a 2 ──
    // Maëlle's leaflet folded in three (108 × 300 px) is unfolded (× 3: 324 × 300), then folded in two (÷ 2: 324 × 150):
    // one and a half times the surface it had
    const trap = (next) => {
      const x = SHEET0.x;
      const y = SHEET0.y;
      reset({ a: 3, outline: null, people: ['Maëlle', 'Hugo'], moves: ['D', 'P'], bases: { top: [3], bottom: [2] } });
      st.title = 'surface multipliée par';
      st.sheet = `<rect x="${x}" y="${y}" width="108" height="300" class="pm-outline"/><text x="${x + 54}" y="${y + 322}" text-anchor="middle" class="pm-caption">au départ</text>${leafletSvg(324, 150, { x, y, panels: 3 })}`;
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        let tried = false;
        pairing(() => {}, {
          refuse: () => {
            if (tried) return false;
            tried = true;
            st.tiles = false;
            paint();
            ctx.sfx.bad();
            ctx.say(T.trapNo, 'bad');
            ctx.learn.miss('bases', {});
            ctx.afterVoice(() => {
              sc.set(
                'front',
                `<rect x="${x}" y="${y}" width="108" height="300" class="pm-outline pm-outline--lit"/><text x="${x + 340}" y="${y + 80}" class="pm-caption pm-caption--big">une fois et demie</text><text x="${x + 340}" y="${y + 108}" class="pm-caption pm-caption--big">la surface du départ</text>`,
              );
              ctx.say(T.trapShow, 'good');
              ctx.afterVoice(() => {
                sc.set('front', '');
                next();
              }, 1400);
            }, 300);
            return false;
          },
        });
        sh.setDock(
          ctx.el(
            `<div class="pm-q k2-q" data-pm-q><p>${ctx.tex(T.trapQ)}</p><small>${ctx.tex(T.trapHow)}</small></div>`,
          ),
        );
      }, 300);
    };

    // ── VARIER: Hugo's « = 0 » ──
    const hugo = (next) => {
      reset({
        moves: ['P', 'P', 'P', 'D', 'D', 'D'],
        pairedTop: [0, 1, 2],
        pairedBottom: [0, 1, 2],
        people: ['Hugo', 'Sami'],
        outlineLabel: 'A0 : 1 m²',
      });
      st.formula = '$\\dfrac{2 \\times 2 \\times 2}{2 \\times 2 \\times 2} = 0 \\;?$';
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.hugoQ, id: 'pl-hugo', list: S.hugoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.hugoOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.hugoValQ,
                    small: T.hugoValSmall,
                    id: 'pl-hugo-val',
                    key: KEY,
                    form: 'decide',
                    judge: (v) => (v === 1 ? true : { say: T.hugoValNo(v), family: v === 0 ? 'zero' : undefined }),
                  },
                  () => {
                    st.formula = '$\\dfrac{2 \\times 2 \\times 2}{2 \\times 2 \\times 2} = 1$';
                    paint();
                    ctx.afterVoice(next, 700);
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
    beats([live1, live2, live3, dire, predict, reverse, trap, hugo, ecrire]).start();
  },
};
