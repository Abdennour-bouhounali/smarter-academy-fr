/**
 * « Une journée sur l’île » — place 2, « Le pont-garage » (P2, K.reste: a fraction of WHAT IS LEFT, and the part of
 * the WHOLE it is). The boat's car deck seen from above, to scale. Two chalk-line reels cut it: the reel on the left
 * edge cuts it in LANES (slid, or the number typed) — he clicks the lane of the cars, on an edge; the reel on the top
 * edge draws CROSS LINES in rows — across the WHOLE deck at first: their end on the cars' side is taken and slid onto
 * what is left (the gesture of the lesson); he clicks the rows of the campers, then lets them in. Lines left over the
 * cars put the campers ON the cars (a clash, drawn). The cross lines carried back over the cars cut the whole deck in
 * equal cells: the campers' part of the WHOLE is counted, then simplified.
 * VIVRE: 1/3 then 2/5 of what is left; then a deck of 560 m² (1/4, 2/5) with its areas typed. DIRE (of what are the
 * 2/5 taken; which calculation), PRÉVOIR (the free part announced before the deck loads itself; his outline stays),
 * VARIER (the fraction of what was left, read back; « a half then a half » is not full; Théo's 19/20), ÉCRIRE.
 */
import {
  DECKBOX,
  F,
  deckCells,
  deckShares,
  deckSvg,
  endGripSvg,
  eq,
  fx,
  harbourSvg,
  laneY,
  reelCount,
  reelsSvg,
  rowX,
  sub,
  who,
  zeroSvg,
} from '../field';
import {
  ask,
  askChoice,
  askEstimate,
  askFrac,
  askNumber,
  beats,
  clearVerdict,
  nextCase,
  scene,
  slide,
  tap,
} from './common';

export default {
  enter(ctx) {
    const T = ctx.story.talk.pont;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: harbourSvg(false) });
    const { sh } = sc;
    const st = {
      b: 2,
      car: -1,
      carN: 1,
      d: 0,
      from: 0,
      to: -1,
      sel: [], // the rows he chose for the campers
      loaded: false, // the campers are in
      over: true, // campers drawn on the cars' lanes when the lines run over them
      lit: [],
      mine: null, // his outline of the free part, from the bow
      laneLive: false,
      crossLive: false,
      gripLive: false,
      area: 0, // the deck's area in m² (0: not given)
      extra: '',
      onCell: null,
      fields: {},
    };
    // what the walk reads (apps/web/e2e/island-day.mjs)
    sh.view.iyState = () => ({
      place: 'pont',
      b: st.b,
      car: st.car,
      d: st.d,
      from: st.from,
      to: st.to,
      sel: [...st.sel],
      loaded: st.loaded,
      laneLive: st.laneLive,
      crossLive: st.crossLive,
      gripLive: st.gripLive,
      counts: (({ cars, campers, clash, free }) => ({ cars, campers, clash, free }))(deckCells(deckOf())),
    });

    /** What the deck draws: the campers only once they are in; his chosen rows ringed before. */
    function deckOf() {
      const lit = st.loaded
        ? st.lit
        : st.d && st.to >= st.from
          ? [...Array(st.b).keys()]
              .filter((l) => l >= st.from && l <= st.to && !(l >= st.car && l < st.car + st.carN && st.car >= 0))
              .flatMap((l) => st.sel.map((r) => [l, r]))
          : st.lit;
      return {
        b: st.b,
        car: st.car,
        carN: st.carN,
        d: st.d,
        from: st.from,
        to: st.to,
        rows: st.loaded ? st.sel : [],
        over: st.over,
        lit,
        mine: st.mine,
      };
    }
    const gripAt = () => {
      if (!st.gripLive || st.d < 2 || st.car < 0) return null;
      const top = st.car === 0;
      return [rowX(1, st.d) - 30, top ? laneY(st.from, st.b) : laneY(st.to + 1, st.b)];
    };
    const paint = () => {
      let things = deckSvg(deckOf());
      if (st.area)
        things += `<text x="${DECKBOX.x + DECKBOX.w}" y="${DECKBOX.y + DECKBOX.h + 46}" text-anchor="end" class="iy-area">${st.area} m²</text>`;
      things += who('Mme Morvan', 820, 700) + zeroSvg(130, 706, 0.9);
      if (st.extra) things += who(st.extra, 680, 700);
      sc.set('things', things);
      const g = gripAt();
      sc.set(
        'front',
        (st.laneLive || st.crossLive
          ? reelsSvg({ b: st.b, d: st.d, laneLive: st.laneLive, crossLive: st.crossLive })
          : '') + (g ? endGripSvg(g[0], g[1]) : ''),
      );
    };

    const setLanes = (b) => {
      if (b === st.b) return;
      st.b = Math.max(2, Math.min(DECKBOX.max * 2, b));
      st.car = -1;
      st.d = 0;
      st.sel = [];
      st.loaded = false;
      if (st.fields.lanes && st.fields.lanes.value() !== st.b) st.fields.lanes.input.value = String(st.b);
      paint();
    };
    const setRows = (d) => {
      if (d === st.d) return;
      st.d = Math.max(2, Math.min(12, d));
      st.sel = [];
      st.loaded = false;
      st.over = true;
      if (st.fields.rows && st.fields.rows.value() !== st.d) st.fields.rows.input.value = String(st.d);
      paint();
    };
    /** The cross lines' end on the cars' side, slid to the lane boundary under the hand. */
    const setEnd = (y) => {
      const k = Math.round((y - DECKBOX.y) / (DECKBOX.h / st.b));
      if (st.car === 0) st.from = Math.max(0, Math.min(st.to, k));
      else st.to = Math.max(st.from, Math.min(st.b - 1, k - 1));
      if (st.crossLive) st.loaded = false;
      paint();
    };
    slide(ctx, sc, {
      live: (id) => (id === 'lanes' ? st.laneLive : id === 'rows' ? st.crossLive : id === 'end' && st.gripLive),
      move: (id, at) => {
        clearVerdict(ctx);
        if (id === 'lanes') setLanes(reelCount(at[1], DECKBOX.y, DECKBOX.h));
        else if (id === 'rows') setRows(reelCount(at[0], DECKBOX.x, DECKBOX.w));
        else setEnd(at[1]);
      },
      end: () => st.onSlid?.(),
    });
    tap(ctx, sc, 'cell', (v) => {
      if (!st.onCell) return;
      const [lane, row] = v.split('-').map(Number);
      ctx.touch?.();
      clearVerdict(ctx);
      st.onCell(lane, row);
    });
    /** A typed count for a reel, in the console: the deck follows each digit. */
    const countField = (label, id, set) => {
      const f = ctx.field(label, '', id);
      ctx.on(f.input, 'input', () => {
        const v = f.value();
        if (v !== null && Number.isInteger(v) && v >= 2 && v <= 12) set(v);
      });
      return f;
    };

    /** CUT 1: the deck in lanes, then the cars' lane clicked on an edge; `share` [1, n]. → done(). */
    const cutLanes = (share, q, no, done) => {
      st.laneLive = true;
      st.fields.lanes = countField(T.lanesLabel, 'po-lanes', setLanes);
      sh.setDock(ask(ctx, q, T.lanesHow), st.fields.lanes.node);
      st.fields.lanes.focus();
      paint();
      st.onCell = (lane) => {
        if (st.b !== share[1]) {
          ctx.sfx.bad();
          ctx.say(no, 'bad');
          ctx.learn.miss('tout', {});
          return;
        }
        if (lane !== 0 && lane !== st.b - 1) {
          ctx.sfx.bad();
          ctx.say(T.edge, 'bad');
          return;
        }
        st.onCell = null;
        st.laneLive = false;
        st.fields.lanes.lock(true);
        st.car = lane;
        st.from = 0;
        st.to = st.b - 1;
        ctx.sfx.good();
        paint();
        done();
      };
    };
    /** CUT 2: what is left cut in rows, the rows of the campers clicked, then « let them in ». → done(). */
    const cutRest = (then, done) => {
      st.crossLive = true;
      st.gripLive = true;
      st.d = 0;
      st.from = 0;
      st.to = st.b - 1;
      st.fields.rows = countField(T.restLabel, 'po-rows', setRows);
      const go = ctx.button(T.loadBtn, 'po-load', 'k2-btn--go');
      sh.setDock(ask(ctx, T.restQ, T.restHow), st.fields.rows.node, go);
      st.fields.rows.focus();
      paint();
      st.onCell = (lane, row) => {
        if (!st.d || lane < st.from || lane > st.to || (lane >= st.car && lane < st.car + st.carN)) return;
        st.loaded = false;
        st.sel = st.sel.includes(row) ? st.sel.filter((r) => r !== row) : [...st.sel, row].sort((a, b) => a - b);
        ctx.sfx.tap?.();
        paint();
      };
      go.onclick = () => {
        if (!st.d || !st.sel.length) return;
        ctx.touch?.();
        clearVerdict(ctx);
        st.loaded = true;
        st.over = true;
        paint();
        const onCars = st.car >= st.from && st.car <= st.to;
        if (onCars) {
          ctx.sfx.bad();
          ctx.say(T.onCars, 'bad');
          ctx.learn.miss('tout', {});
          return;
        }
        if (!eq(F(st.sel.length, st.d), then)) {
          ctx.sfx.bad();
          ctx.say(T.campersNo, 'bad');
          return;
        }
        st.onCell = null;
        st.crossLive = false;
        st.gripLive = false;
        st.over = false;
        st.fields.rows.lock(true);
        go.disabled = true;
        ctx.sfx.good();
        ctx.say(T.fit, 'good');
        paint();
        done();
      };
    };
    const fresh = (b = 2) => {
      Object.assign(st, {
        b,
        car: -1,
        carN: 1,
        d: 0,
        from: 0,
        to: -1,
        sel: [],
        loaded: false,
        over: true,
        lit: [],
        mine: null,
      });
      paint();
    };
    /** The deck loaded by itself (PRÉVOIR, VARIER): cars `first` from the top edge, campers `then` of what is left. */
    const loadItself = (first, then) => {
      st.b = first[1];
      st.car = 0;
      st.carN = first[0];
      st.from = first[0];
      st.to = first[1] - 1;
      st.d = then[1];
      st.sel = [...Array(then[0]).keys()];
      st.loaded = true;
      st.over = false;
      paint();
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalLoad, done: k > 0 },
          { text: T.goalArea, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: 1/3 for the cars, 2/5 of what is left for the campers, then the part of the WHOLE ──
    const live1 = (next) => {
      sh.goals(null);
      fresh();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        const [first, then] = S.first;
        cutLanes(first, T.lanesQ, T.lanesNo, () => {
          ctx.say(T.carsIn, 'good');
          ctx.afterVoice(() =>
            cutRest(then, () =>
              ctx.afterVoice(() => {
                // the proof: the cross lines carried back over the cars cut the WHOLE deck in equal cells
                st.gripLive = true;
                sh.setDock(ask(ctx, T.proofQ, T.proofHow));
                paint();
                st.onSlid = () => {
                  if (!(st.car >= st.from && st.car <= st.to)) return;
                  st.onSlid = null;
                  st.gripLive = false;
                  paint();
                  const sh2 = deckShares(first, then);
                  askFrac(
                    ctx,
                    sh,
                    {
                      q: T.partQ,
                      small: T.fracSmall,
                      id: 'po-part',
                      key: KEY,
                      form: 'read',
                      judge: (v) => {
                        if (eq(v, sh2.campers))
                          return v[1] === sh2.campers[1] ? true : { simpler: true, say: T.simpler };
                        if (eq(v, [11, 15])) return { say: T.eleven, family: 'ajout' };
                        return { say: T.cellsNo };
                      },
                    },
                    () =>
                      askFrac(
                        ctx,
                        sh,
                        {
                          q: T.freeQ,
                          small: T.fracSmall,
                          id: 'po-free',
                          key: KEY,
                          form: 'read',
                          judge: (v) => {
                            if (eq(v, sh2.free)) return v[1] === sh2.free[1] ? true : { simpler: true, say: T.slide };
                            return { say: T.freeNo };
                          },
                        },
                        () => {
                          goals(1);
                          ctx.say(T.loaded, 'good');
                          ctx.afterVoice(next, 900);
                        },
                      ),
                  );
                };
              }, 300),
            ),
          );
        });
      }, 300);
    };

    /** An area typed: `right` m²; `near` [value, sentence, family] a known slip. */
    const area = (q, id, right, near, done) =>
      askNumber(
        ctx,
        sh,
        {
          q,
          small: T.areaSmall,
          id,
          unit: 'm²',
          key: KEY,
          form: 'apply',
          judge: (v) =>
            v === right ? true : near && v === near[0] ? { say: near[1], family: near[2] } : { say: T.areaNo },
        },
        done,
      );

    // ── VIVRE 2: a deck of 560 m², its areas ──
    const live2 = (next) => {
      sh.setDock();
      const { total, first, then } = S.area;
      fresh();
      st.area = total;
      paint();
      ctx.say(T.area);
      const sh2 = deckShares(first, then);
      const cars = (total * first[0]) / first[1];
      const left = total - cars;
      const campers = (left * then[0]) / then[1];
      ctx.afterVoice(() =>
        cutLanes(first, T.areaLanesQ, T.areaLanesNo, () =>
          area(T.carsQ, 'po-cars', cars, null, () =>
            area(T.leftQ, 'po-left', left, null, () => {
              ctx.say(T.areaRest);
              cutRest(then, () =>
                area(T.campQ, 'po-camp', campers, [(total * then[0]) / then[1], T.a224, 'tout'], () =>
                  area(T.stillQ, 'po-still', left - campers, null, () => {
                    st.from = 0;
                    st.to = st.b - 1;
                    paint();
                    askFrac(
                      ctx,
                      sh,
                      {
                        q: T.shareQ,
                        small: T.fracSmall,
                        id: 'po-share',
                        key: KEY,
                        form: 'apply',
                        judge: (v) =>
                          eq(v, sh2.campers)
                            ? v[1] === sh2.campers[1]
                              ? true
                              : { simpler: true, say: T.simpler }
                            : { say: T.cellsNo },
                      },
                      () => {
                        goals(2);
                        ctx.say(T.shareOk, 'good');
                        ctx.afterVoice(next, 900);
                      },
                    );
                  }),
                ),
              );
            }),
          ),
        ),
      );
    };

    // ── DIRE: of what are the 2/5 taken; which calculation ──
    const dire = (next) => {
      sh.goals(null);
      sh.setDock();
      st.area = 0;
      fresh();
      loadItself(...S.first);
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'po-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
          ctx.say(T.named1, 'good');
          ctx.afterVoice(() => {
            askChoice(ctx, sh, { q: T.dire2Q, id: 'po-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              sc.plate('formula', `$\\tfrac{2}{5} \\times \\tfrac{2}{3} = \\tfrac{4}{15}$`, 480, 30, 'iy-formula');
              ctx.say(T.named2, 'good');
              ctx.afterVoice(() => {
                sc.plate('formula', '');
                next();
              }, 900);
            });
          }, 500);
        });
      }, 300);
    };

    // ── PRÉVOIR: the free part announced; the deck loads itself; his outline stays ──
    const predict = (next) => {
      sh.setDock();
      let k = 0;
      const deal = () => {
        const [first, then] = S.predict[k % S.predict.length];
        const free = deckShares(first, then).free;
        fresh(first[1]);
        if (!k) ctx.say(T.predict);
        const id = `po-pred-${k}`;
        const again = () =>
          nextCase(ctx, q, T.nextBtn, id, () => {
            k += 1;
            deal();
          });
        let q = null;
        const announce = () => {
          q = askFrac(
            ctx,
            sh,
            {
              q: T.predQ,
              small: `$${fx(first)}$ puis $${fx(then)}$ de ce qui reste`,
              id,
              key: KEY,
              form: 'predict',
              onEdit: () => {
                st.mine = null;
                paint();
              },
              judge: (v) => {
                if (eq(v, free) && v[1] !== free[1]) return { simpler: true, say: T.simpler };
                st.mine = v;
                loadItself(first, then);
                if (eq(v, free)) {
                  ctx.later(() => ctx.afterVoice(next, 600), 900);
                  return true;
                }
                ctx.later(again, 900);
                return { say: v[0] * free[1] > free[0] * v[1] ? T.predMore : T.predLess, next: true, family: 'tout' };
              },
            },
            () => ctx.say(T.predOk, 'good'),
          );
        };
        if (k === 0)
          ctx.afterVoice(
            () =>
              askEstimate(
                ctx,
                sh,
                {
                  q: T.estQ,
                  choices: [
                    ['more', 'Plus'],
                    ['less', 'Moins'],
                  ],
                  id: 'po-est',
                },
                announce,
              ),
            300,
          );
        else announce();
      };
      deal();
    };

    // ── VARIER 1: the fraction of what was left, read back on the deck of 560 m² ──
    const reverse = (next) => {
      sh.setDock();
      const { total, first, then } = S.area;
      fresh();
      st.area = total;
      loadItself(first, then);
      ctx.say(T.reverse);
      const left = total - (total * first[0]) / first[1];
      const campers = (left * then[0]) / then[1];
      ctx.afterVoice(() => {
        sh.setDock(ask(ctx, T.revTapQ));
        st.onCell = (lane) => {
          if (lane < st.carN) {
            ctx.sfx.bad();
            ctx.say(T.revTapNo, 'bad');
            return;
          }
          st.onCell = null;
          st.lit = deckCells(deckOf())
            .cells.filter((c) => c.lane >= st.carN)
            .map((c) => [c.lane, c.row]);
          ctx.sfx.good();
          paint();
          sc.plate('formula', `$${left} \\text{ m}^2 \\qquad ${campers} \\text{ m}^2$`, 480, 30, 'iy-formula');
          askFrac(
            ctx,
            sh,
            {
              q: T.revQ,
              small: T.fracSmall,
              id: 'po-rev',
              key: KEY,
              form: 'reverse',
              judge: (v) =>
                eq(v, then) ? (v[1] === then[1] ? true : { simpler: true, say: T.simpler }) : { say: T.revNo },
            },
            () => {
              ctx.say(T.revOk, 'good');
              ctx.afterVoice(() => {
                sc.plate('formula', '');
                st.area = 0;
                next();
              }, 900);
            },
          );
        };
      }, 300);
    };

    // ── VARIER 2: a half, then a half of what is left: the deck is not full ──
    const trap = (next) => {
      sh.setDock();
      fresh();
      const [first, then] = S.trap;
      ctx.say(T.trap);
      ctx.afterVoice(() =>
        askEstimate(
          ctx,
          sh,
          {
            q: T.trapQ,
            choices: [
              ['full', 'Oui, plein'],
              ['not', 'Non'],
            ],
            id: 'po-trap',
          },
          (pick) => {
            ctx.say(T.trapCut);
            cutLanes(first, T.trapCut, T.lanesNo, () =>
              cutRest(then, () =>
                ctx.afterVoice(() => {
                  if (pick === 'full') {
                    ctx.learn.miss('ajout', {});
                    ctx.say(T.trapFull, 'bad');
                  } else ctx.learn.ok(KEY, 'decide');
                  ctx.afterVoice(() => {
                    ctx.say(T.trapOk, 'good');
                    ctx.afterVoice(next, 900);
                  }, 600);
                }, 300),
              ),
            );
          },
        ),
      );
    };

    // ── VARIER 3: Théo's 19/20 ──
    const theo = (next) => {
      sh.setDock();
      fresh();
      const [first, then] = S.theo;
      st.extra = 'Théo';
      paint();
      sc.plate('formula', `$${fx(first)} + ${fx(then)} = ${fx([19, 20])}$ ?`, 480, 30, 'iy-formula');
      ctx.say(T.theo);
      ctx.afterVoice(() =>
        askChoice(ctx, sh, { q: T.theoQ, id: 'po-theo', list: S.theoSays, key: KEY, form: 'decide' }, () => {
          ctx.say(T.theoCut);
          cutLanes(first, T.theoCut, T.lanesNo, () =>
            cutRest(then, () => {
              sc.plate(
                'formula',
                `$${fx(first)} + ${fx(then)} \\times ${fx(sub(F(1), first))} = ${fx(deckShares(first, then).used)}$`,
                480,
                30,
                'iy-formula',
              );
              ctx.afterVoice(() => {
                ctx.say(T.theoOk, 'good');
                ctx.afterVoice(() => {
                  st.extra = '';
                  sc.plate('formula', '');
                  next();
                }, 900);
              }, 300);
            }),
          );
        }),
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
    beats([live1, live2, dire, predict, reverse, trap, theo, ecrire]).start();
  },
};
