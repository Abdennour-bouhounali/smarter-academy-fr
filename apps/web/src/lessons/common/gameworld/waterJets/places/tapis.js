/**
 * « La place aux jets d’eau » — place 1, « Le tapis de jets » (P1: a product is 0 if and only if one at least of its
 * factors is 0). The corner of the square where the little ones play: 6 rows × 8 columns of floor nozzles; the water
 * comes into the rows by their VALVES, the electricity into the columns by their SWITCHES; a nozzle sprays when its row
 * has water AND its column is on — the counter on Mme Rocher's post is r × c. VIVRE: twelve jets (two ways), the pause
 * (no jet with the fewest presses: one of the two numbers at 0 suffices). DIRE (the counter at 0; at 12). PRÉVOIR: the
 * lid on the switches — 5 rows open and the counter at 0: how many columns? (typed, the lid lifts); then 4; then 0 rows.
 * VARIER: Hugo's « 6 jets, so 6 rows » (he builds 6 jets with other rows), the general tap (three factors), the box's
 * cards with negative and decimal numbers. ÉCRIRE (a brevet copy), the window `produit-nul`.
 */
import { CARPET, carpetSvg, cornerSvg, countOf, kidSvg, personSvg, postSvg, tn, zeroSvg } from '../field';
import { askChoice, askNumber, beats, clearVerdict, dock, onPress, scene } from './common';

const all = (n, v) => Array.from({ length: n }, () => v);
const first = (n, k) => Array.from({ length: n }, (_, i) => i < k);
const on = (list) => list.filter(Boolean).length;

export default {
  enter(ctx) {
    const T = ctx.story.talk.tapis;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: cornerSvg(), ground: '#f6efe1' });
    const { sh } = sc;
    const st = {
      rows: all(CARPET.rows, false),
      cols: all(CARPET.cols, false),
      g: null, // the general tap: null (not shown), 1 open, 0 closed
      lid: false,
      mode: 'off', // what his press does: 'off' nothing, 'free' every valve and switch, 'tap' the general tap only
      presses: null, // the pause's count of presses (null: not counted)
      pairs: [], // his ways of making twelve, [rows, cols]
      hugo: false,
      card: '', // the box's card on the formula line (VARIER)
    };
    // what the walk reads (apps/web/e2e/water-jets.mjs)
    sh.view.wjState = () => ({
      r: on(st.rows),
      c: on(st.cols),
      g: st.g,
      n: countOf({ rows: st.rows, cols: st.cols, g: st.g ?? 1 }),
      lid: st.lid,
      mode: st.mode,
      presses: st.presses,
      pairs: st.pairs.map((p) => p.join('x')),
    });

    const paint = () => {
      const r = on(st.rows);
      const c = on(st.cols);
      const n = countOf({ rows: st.rows, cols: st.cols, g: st.g ?? 1 });
      let things = carpetSvg({ rows: st.rows, cols: st.cols, g: st.g, lid: st.lid, hot: st.mode !== 'off' });
      things += postSvg();
      things += personSvg(846, 700, 'Mme Rocher', { s: 0.78 });
      things += zeroSvg(60, 704, 0.95);
      if (st.hugo) things += personSvg(922, 704, 'Hugo', { s: 0.74 });
      things += kidSvg(250, 210, '#7fc4ef') + kidSvg(706, 222, '#f4a2b9');
      sc.set('things', things);
      // the counter on the post: rows × columns (× the general tap) = jets
      const cnt = st.lid
        ? `$${r} \\times c = ${n}$`
        : `$${r} \\times ${c}${st.g === null ? '' : ` \\times ${st.g}`} = ${n}$`;
      sc.plate('counter', cnt, 866, 141, 'wj-counter');
      sc.plate(
        'counter-words',
        st.g === null ? 'rangées × colonnes' : 'rangées × colonnes × robinet',
        866,
        192,
        'wj-words',
      );
      sc.plate(
        'pairs',
        st.pairs.length ? st.pairs.map(([a, b]) => `$${a} \\times ${b} = 12$`).join('<br>') : '',
        866,
        242,
        'wj-pairs',
      );
      sc.plate('presses', st.presses === null ? '' : `pressions : ${st.presses}`, 515, 680, 'wj-presses');
      const formula = st.card
        ? st.card
        : st.lid
          ? `$${r} \\times c = 0$`
          : `$${r} \\times ${c}${st.g === null ? '' : ` \\times ${st.g}`} = ${n}$`;
      sc.plate('formula', formula, 480, 26, 'wj-formula');
    };

    // ── the hand: a press on a valve, a switch, the general tap ──
    let tapWrong = null;
    const press = (kind, i) => {
      if (st.mode === 'off') return;
      clearVerdict(ctx);
      if (st.mode === 'tap' && kind !== 'tap') {
        ctx.sfx.bad();
        tapWrong?.();
        return;
      }
      ctx.sfx.tap?.();
      if (kind === 'valve') st.rows[i] = !st.rows[i];
      if (kind === 'switch') st.cols[i] = !st.cols[i];
      if (kind === 'tap') st.g = st.g ? 0 : 1;
      if (st.presses !== null) st.presses += 1;
      paint();
      onChange?.(kind);
    };
    let onChange = null;
    onPress(ctx, sh, {
      valve: (v) => press('valve', Number(v)),
      switch: (v) => press('switch', Number(v)),
      tap: () => press('tap', 0),
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTwelve, done: k > 0 },
          { text: T.goalPause, done: k > 1 },
          { text: T.goalLid, done: k > 2 },
        ],
        'Le tapis',
      );

    // ── VIVRE 1: twelve jets for the little ones, two ways ──
    const twelve = (next) => {
      sh.goals(null);
      st.mode = 'off';
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        st.mode = 'free';
        paint();
        ctx.say(T.twelve);
        const ready = ctx.button(T.readyBtn, 'ta-ready', 'k2-btn--go');
        dock(ctx, sh, T.twelveQ, T.twelveHow, ready);
        ready.onclick = () => {
          ctx.touch?.();
          clearVerdict(ctx);
          const r = on(st.rows);
          const c = on(st.cols);
          const n = r * c;
          if (n !== S.carpet.twelve) {
            ctx.sfx.bad();
            ctx.say(n > S.carpet.twelve ? T.tooMany(r, c, n) : T.tooFew(r, c, n), 'bad');
            return;
          }
          if (st.pairs.some(([a, b]) => a === r && b === c)) {
            ctx.sfx.bad();
            ctx.say(T.sameTwelve(r, c), 'bad');
            return;
          }
          ctx.sfx.good();
          st.pairs.push([r, c]);
          paint();
          if (st.pairs.length === 1) {
            ctx.say(T.twelveOk, 'good');
            ctx.afterVoice(() => ctx.say(T.ines), 300);
            return;
          }
          ready.disabled = true;
          st.mode = 'off';
          paint();
          goals(1);
          ctx.learn.ok('produit-nul', 'choose');
          ctx.say(T.twelveTwice, 'good');
          ctx.afterVoice(next, 700);
        };
      }, 300);
    };

    // ── VIVRE 2: the pause — no jet, with the fewest presses ──
    const pause = (next) => {
      const open = () => {
        st.rows = all(CARPET.rows, true);
        st.cols = all(CARPET.cols, true);
        st.presses = 0;
        st.mode = 'free';
        paint();
      };
      open();
      ctx.say(T.pause);
      const btn = ctx.button(T.pauseBtn, 'ta-pause', 'k2-btn--go');
      dock(ctx, sh, T.pauseQ, T.pauseHow, btn);
      btn.onclick = () => {
        ctx.touch?.();
        clearVerdict(ctx);
        const r = on(st.rows);
        const c = on(st.cols);
        const n = r * c;
        if (n) {
          ctx.sfx.bad();
          ctx.say(T.pauseLeft(r, c, n), 'bad');
          return;
        }
        if (st.presses > CARPET.rows) {
          ctx.sfx.bad();
          btn.disabled = true;
          st.mode = 'off';
          ctx.say(T.pauseMany(r, c, st.presses), 'bad');
          ctx.afterVoice(() => {
            btn.disabled = false;
            open();
          }, 900);
          return;
        }
        ctx.sfx.good();
        btn.disabled = true;
        st.mode = 'off';
        goals(2);
        ctx.learn.ok('produit-nul', 'explain');
        ctx.say(T.pauseOk, 'good');
        ctx.afterVoice(() => {
          st.presses = null;
          paint();
          next();
        }, 800);
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire1);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ta-dire1', list: S.dire1, key: 'produit-nul', form: 'explain' }, () => {
        ctx.say(T.dire1Ok, 'good');
        ctx.afterVoice(() => {
          // « Oui, 3 rangées » is refuted by the one of HIS two pairs whose rows are not 3
          const other = st.pairs.find(([a]) => a !== 3) ?? st.pairs[0];
          const list = [
            S.dire2[0],
            { text: 'Oui, 3 rangées', why: T.dire2Three(other[0]), family: 'pas-zero' },
            S.dire2[1],
          ];
          ctx.say(T.dire2);
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ta-dire2', list, key: 'produit-nul', form: 'explain' }, () => {
            ctx.say(T.dire2Ok, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the lid on the switches; rows seen, the counter at 0 ──
    const lid = (next) => {
      goals(2);
      const lift = (cols, then) => {
        st.lid = false;
        st.cols = cols;
        paint();
        then();
      };
      const typedCase = (rows, id, then) => {
        st.rows = first(CARPET.rows, rows);
        st.cols = all(CARPET.cols, false);
        st.lid = true;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.lidQ(rows),
            small: T.lidSmall,
            id,
            key: 'produit-nul',
            form: 'predict',
            ev: ['produit-nul', 0],
            judge: (v) => {
              if (v === 0) return true;
              ctx.later(() => ctx.afterVoice(() => lift(all(CARPET.cols, false), () => then(false)), 900));
              return { say: T.lidNo(rows, v), next: true, family: v === CARPET.cols ? 'deux-nuls' : null };
            },
          },
          () =>
            lift(all(CARPET.cols, false), () => {
              ctx.say(T.lidUp, 'good');
              ctx.afterVoice(() => then(true), 600);
            }),
        );
      };
      ctx.say(T.lid);
      ctx.afterVoice(() => {
        st.mode = 'off';
        typedCase(S.carpet.lid[0], 'ta-lid1', () => {
          ctx.say(T.whyQ);
          askChoice(ctx, sh, { q: T.whyQ, id: 'ta-why', list: S.why, key: 'produit-nul', form: 'explain' }, () => {
            ctx.say(T.whyOk, 'good');
            ctx.afterVoice(
              () =>
                typedCase(S.carpet.lid[1], 'ta-lid2', () => {
                  // no row open: the counter at 0 says nothing of the columns
                  st.rows = all(CARPET.rows, false);
                  st.cols = all(CARPET.cols, false);
                  st.lid = true;
                  paint();
                  askChoice(
                    ctx,
                    sh,
                    { q: T.lidZeroQ, id: 'ta-lid0', list: S.lidZero, key: 'produit-nul', form: 'vary' },
                    () =>
                      lift(
                        Array.from({ length: CARPET.cols }, (_, i) => i === 1 || i === 4 || i === 6),
                        () => {
                          goals(3);
                          ctx.say(T.lidZeroOk, 'good');
                          ctx.afterVoice(next, 800);
                        },
                      ),
                  );
                }),
              500,
            );
          });
        });
      }, 300);
    };

    // ── VARIER: Hugo's « 6 jets, so 6 rows » ──
    const hugo = (next) => {
      sh.goals(null);
      st.hugo = true;
      st.rows = all(CARPET.rows, false);
      st.cols = all(CARPET.cols, false);
      st.mode = 'off';
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        st.mode = 'free';
        paint();
        const btn = ctx.button(T.hugoBtn, 'ta-hugo', 'k2-btn--go');
        dock(ctx, sh, T.hugoQ, T.hugoHow, btn);
        btn.onclick = () => {
          ctx.touch?.();
          clearVerdict(ctx);
          const r = on(st.rows);
          const n = r * on(st.cols);
          if (n !== S.carpet.hugo) {
            ctx.sfx.bad();
            ctx.say(T.hugoNot(n), 'bad');
            return;
          }
          if (r === S.carpet.hugo) {
            ctx.sfx.bad();
            ctx.say(T.hugoSix, 'bad');
            return;
          }
          ctx.sfx.good();
          btn.disabled = true;
          st.mode = 'off';
          ctx.learn.ok('produit-nul', 'decide');
          ctx.say(T.hugoOk, 'good');
          ctx.afterVoice(() => {
            st.hugo = false;
            paint();
            next();
          }, 800);
        };
      }, 300);
    };

    // ── VARIER: three factors — the general tap, one gesture ──
    const tap = (next) => {
      st.rows = all(CARPET.rows, true);
      st.cols = all(CARPET.cols, true);
      st.g = 1;
      st.mode = 'off';
      paint();
      ctx.say(T.tap);
      ctx.afterVoice(() => {
        st.mode = 'tap';
        paint();
        dock(ctx, sh, T.tapQ, T.tapHow);
        tapWrong = () => ctx.say(T.tapNo, 'bad');
        onChange = (kind) => {
          if (kind !== 'tap' || st.g !== 0) return;
          onChange = null;
          tapWrong = null;
          st.mode = 'off';
          paint();
          ctx.sfx.good();
          ctx.say(T.tapOk, 'good');
          ctx.afterVoice(next, 800);
        };
      }, 300);
    };

    // ── VARIER: the box multiplies any numbers — three cards completed by typing ──
    const box = (next) => {
      st.g = null;
      st.rows = all(CARPET.rows, false);
      st.cols = all(CARPET.cols, false);
      paint();
      ctx.say(T.box);
      const B = BOX_CARDS;
      let k = 0;
      const card = () => {
        if (k >= B.length) {
          st.card = '';
          paint();
          next();
          return;
        }
        const c = B[k];
        st.card = `$${c.left} \\ \\square \\ ${c.right}$`;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: st.card,
            small: T.boxSmall,
            id: `ta-box${k}`,
            key: 'produit-nul',
            form: 'vary',
            judge: (v) => {
              const value = c.factors.reduce((p, x) => p * x, 1) * (c.hole ? v : 1);
              if (c.hole ? value === 0 : v === 0) return true;
              if (!c.hole) return { say: T.boxNo0(v) };
              const vv = v < 0 ? `(${tn(v)})` : tn(v);
              return { say: T.boxNo(c.expr(vv), v, value) };
            },
          },
          () => {
            st.card = `$${c.done}$`;
            paint();
            ctx.say(T.boxOk, 'good');
            k += 1;
            ctx.afterVoice(card, 800);
          },
        );
      };
      ctx.afterVoice(card, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.card = '';
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (firstTry) => {
        if (firstTry) ctx.learn.ok('produit-nul', 'write');
        ctx.windowOf('produit-nul', () => ctx.finish());
      });
    };

    paint();
    beats([twelve, pause, dire, lid, hugo, tap, box, ecrire]).start();
  },
};

/** The box's three cards (the story's BOX, written here as the box shows them): the hole and what it gives. */
const BOX_CARDS = [
  { left: '(-7) \\times 0 =', right: '', factors: [], hole: false, done: '(-7) \\times 0 = 0' },
  {
    left: '0{,}5 \\times',
    right: '= 0',
    factors: [0.5],
    hole: true,
    expr: (v) => `0{,}5 \\times ${v}`,
    done: '0{,}5 \\times 0 = 0',
  },
  {
    left: '(-3) \\times',
    right: '\\times 4 = 0',
    factors: [-3, 4],
    hole: true,
    expr: (v) => `(-3) \\times ${v} \\times 4`,
    done: '(-3) \\times 0 \\times 4 = 0',
  },
];
