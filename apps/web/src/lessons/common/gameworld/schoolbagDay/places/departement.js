/**
 * « La pesée des cartables » — place C, « Le Département » (P3: the count and the frequency of a group). Mme Perrin's
 * office: the weighing of the collège du Lac on a magnet board, 25 bags. VIVRE 1: a FRAME takes whole bars — he SLIDES
 * its two handles onto bounds (a click on the rail moves the nearest), presses « Compter », then TYPES the count of
 * the group (« au moins 5 kg », « moins de 4 kg », between two bounds). VIVRE 2: 11 heavy bags, is it a lot? The 25
 * magnets become a square, 11 blue; he CARRIES copies of it onto a plateau of 100 cells — four copies fill it: 44 blue
 * cells, typed; then the division that gives the same share, typed on the calculator (HIS division is computed and
 * shown, whatever it is). The collège de la Plaine has 40 bags: its third copy sticks out — only the division is left.
 * DIRE (« au moins 5 » starts at the class that opens at 5; 44 % and not 11 %), PRÉVOIR (another group: its share by
 * eye on a gauge, then its count and its frequency typed; another group after a miss), VARIER (76 % of 25 bags: how
 * many; a bound inside a class cannot be read; Hugo gives the count as the frequency), ÉCRIRE (a brevet copy), the
 * window `groupe`.
 */
import { fr, typed } from '../../kit2d/num';
import {
  BLOCK,
  BOARD,
  M,
  PLATEAU,
  RAIL_Y,
  barsSvg,
  blockCentre,
  boardOf,
  boundAt,
  copySpot,
  countIn,
  divisionOf,
  frameSvg,
  frameVerdict,
  gaugeSvg,
  magnetsSvg,
  officeSvg,
  percentOf,
  plateauSvg,
  sumOf,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene, showGesture, slide } from './common';

const G = boardOf(BOARD.departement);
/** A share as it is written: $\\dfrac{11}{25} = 0{,}44 = 44\\,\\%$. */
const shareTex = (n, total) =>
  `$\\dfrac{${n}}{${total}} = ${fr(n / total, 3).replace(',', '{,}')} = ${fr(percentOf(n, total))}\\,\\%$`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.departement;
    const S = ctx.place.set;
    const A = S.axis;
    const TOTAL = sumOf(S.counts);
    const sc = scene(ctx, { id: ctx.place.id, art: officeSvg() });
    const { sh } = sc;
    const st = {
      view: 'board', // the magnet board, or 'share': a block of magnets and the plateau of 100 cells
      fa: 3, // the frame takes [fa ; fb[
      fb: 6,
      frame: false,
      frameLive: false,
      half: null, // the x where the right handle tries a bound inside a class
      block: null, // { n, per, blue, name }: the magnets he copies
      copies: 0,
      copyLive: false,
      tint: 0, // cells of the plateau already blue (a share given in percent)
      gauge: null, // { his, real }: a share by eye
      hugo: false,
      formula: '',
      onFull: null,
    };
    // what the walk reads (apps/web/e2e/schoolbag-day.mjs)
    sh.view.sbState = () => ({
      view: st.view,
      frame: [st.fa, st.fb],
      frameLive: st.frameLive,
      copies: st.copies,
      copyLive: st.copyLive,
      gauge: st.gauge?.his ?? null,
    });

    const paint = () => {
      let things = '';
      let pieces = '';
      if (st.view === 'board') {
        const inFrame = (i) => st.frame && A.start + i >= st.fa && A.start + i < st.fb;
        things += G.svg;
        // under the axis, on the left: the frame's rail and numbers own the space above the board
        things += `<text x="${G.px(0)}" y="${G.gy + 46}" class="sb-caption">le collège du Lac\u00a0: ${TOTAL} cartables</text>`;
        things += barsSvg(
          G,
          A,
          S.counts.map((n, i) => Array.from({ length: n }, () => ({ cls: inFrame(i) ? 'is-blue' : '' }))),
          'is-magnet',
        );
        if (st.frame) things += frameSvg(G, A, st.fa, st.fb, { live: st.frameLive, half: st.half });
        if (st.gauge) things += gaugeSvg(st.gauge.his, st.gauge.real);
      } else {
        const b = st.block;
        things += plateauSvg(st.copies, b?.n ?? 0, b?.per ?? 5, b?.blue ?? 0, st.tint);
        if (b) {
          things += `<text x="${BLOCK.x - 4}" y="${BLOCK.y - 18}" class="sb-caption">${b.name}\u00a0: ${b.n} cartables</text>`;
          pieces += magnetsSvg(BLOCK.x, BLOCK.y, b.n, b.per, b.blue, {
            piece: st.copyLive ? 'block' : '',
            cls: st.copyLive ? 'is-live' : '',
          });
        }
      }
      if (st.hugo) things += who('Hugo', 300, 700, 0.78);
      things += who('Mme Perrin', 92, 700, 0.85) + zeroSvg(205, 704, 0.95);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 44, 'sb-formula'); // a fraction is tall: lower than the other places' line
    };

    // ── the frame's two handles on the rail: each stops on a bound, the left one before the right one ──
    slide(ctx, sc, {
      live: (id) => st.frameLive && (id === 'a' || id === 'b'),
      zone: ([x, y]) =>
        st.frameLive && Math.abs(y - RAIL_Y) < 30
          ? Math.abs(x - G.px(st.fa)) <= Math.abs(x - G.px(st.fb))
            ? 'a'
            : 'b'
          : null,
      move: (id, at) => {
        const v = boundAt(G, A, at[0]);
        const [a, b] = id === 'a' ? [Math.min(v, st.fb - 1), st.fb] : [st.fa, Math.max(v, st.fa + 1)];
        if (a === st.fa && b === st.fb) return;
        st.fa = a;
        st.fb = b;
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        paint();
      },
    });
    // ── a COPY of the block carried onto the plateau (the block itself stays) ──
    const addCopy = () => {
      if (!st.copyLive) return false;
      ctx.touch?.();
      clearVerdict(ctx);
      st.copies += 1;
      ctx.sfx.tap?.();
      if (st.copies * st.block.n >= 100) st.copyLive = false;
      paint();
      if (!st.copyLive) ctx.later(() => st.onFull?.(), 500);
      return true;
    };
    carry(ctx, sc, {
      radius: 240,
      copy: () => true,
      piece: (id) => {
        if (id !== 'block' || !st.copyLive) return null;
        const b = st.block;
        const [cx, cy] = blockCentre(BLOCK.x, BLOCK.y, b.n, b.per);
        return {
          at: [cx, cy],
          svg: (x, y) => magnetsSvg(x - cx + BLOCK.x, y - cy + BLOCK.y, b.n, b.per, b.blue, { cls: 'is-lifted' }),
        };
      },
      targets: () => {
        const b = st.block;
        const [col, row] = copySpot(st.copies, b.n, b.per);
        return [
          { c: blockCentre(PLATEAU.x + col * M, PLATEAU.y + row * M, b.n, b.per) },
          { c: [PLATEAU.x + 5 * M, PLATEAU.y + 5 * M] },
        ];
      },
      drop: () => addCopy(),
      click: () => addCopy(),
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFrame, done: k > 0 },
          { text: T.goalShare, done: k > 1 },
        ],
        ctx.place.name,
      );

    /**
     * THE CALCULATOR: a division he TYPES, two numbers. Whatever he types is computed and shown; `n ÷ total` goes on,
     * another one says what is wrong with it (never the right division).
     */
    const askDivision = ({ q, n, total, id }, done) => {
      showGesture(ctx, sh, q, T.divHow);
      const box = ctx.el(
        `<div class="sb-calc" data-sb-calc="${id}"><div class="sb-calc__row"><input inputmode="decimal" autocomplete="off" maxlength="4" data-sb-calc-a/><span>÷</span><input inputmode="decimal" autocomplete="off" maxlength="4" data-sb-calc-b/></div><output data-sb-calc-out></output></div>`,
      );
      const [a, b] = box.querySelectorAll('input');
      const out = box.querySelector('output');
      const go = ctx.button(T.divBtn, id, 'k2-btn--go');
      sh.dock.append(box, go);
      ctx.later(() => a.focus(), 60);
      [a, b].forEach((input) =>
        ctx.on(input, 'input', () => {
          input.value = input.value.replace(/[^\d,.]/g, '');
        }),
      );
      let tries = 0;
      const check = () => {
        if (go.disabled) return;
        ctx.touch?.();
        clearVerdict(ctx);
        const [x, y] = [typed(a.value), typed(b.value)];
        const verdict = divisionOf(x, y, n, total);
        if (verdict === 'empty') {
          ctx.sfx.bad();
          ctx.say(T.divEmpty, 'bad');
          return;
        }
        tries += 1;
        out.innerHTML = ctx.tex(`$${fr(x)} \\div ${fr(y)} = ${fr(x / y, 3).replace(',', '{,}')}$`);
        box.classList.toggle('is-ok', verdict === 'ok');
        box.classList.toggle('is-no', verdict !== 'ok');
        if (verdict !== 'ok') {
          ctx.sfx.bad();
          ctx.say(verdict === 'over' ? T.divOver : verdict === 'hundred' ? T.div100 : T.divNo, 'bad');
          ctx.learn.miss('total', {});
          return;
        }
        go.disabled = true;
        a.disabled = true;
        b.disabled = true;
        ctx.sfx.good();
        done(tries === 1);
      };
      go.onclick = check;
      [a, b].forEach((input) => ctx.on(input, 'keydown', (e) => e.key === 'Enter' && check()));
    };

    // ── VIVRE 1: three groups framed, each count typed ──
    const live = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      const group = (k) => {
        if (k >= S.groups.length) {
          goals(1);
          next();
          return;
        }
        const g = S.groups[k];
        st.frameLive = true;
        paint();
        showGesture(ctx, sh, T.frameQ(g.say), T.frameHow);
        const go = ctx.button(T.frameBtn, `de-frame-${k}`, 'k2-btn--go');
        sh.dock.appendChild(go);
        go.onclick = () => {
          ctx.touch?.();
          clearVerdict(ctx);
          const v = frameVerdict({ a: st.fa, b: st.fb }, g);
          if (v) {
            ctx.sfx.bad();
            ctx.say(v.kind === 'out' ? T.out(v.m, g.say) : T.inside(v.m), 'bad');
            ctx.learn.miss('mauvais-groupe', {});
            return;
          }
          ctx.sfx.tap?.();
          st.frameLive = false;
          paint();
          const right = countIn(A, S.counts, g.a, g.b);
          askNumber(
            ctx,
            sh,
            {
              q: T.countQ,
              small: T.countSmall,
              id: `de-count-${k}`,
              key: 'groupe',
              form: 'read',
              ev: k === 0 ? ['groupe', right] : null,
              judge: (n) => (n === right ? true : { say: T.countNo, family: 'mauvais-groupe' }),
            },
            () => {
              ctx.say(T.groupOk(right), 'good');
              ctx.later(() => group(k + 1), 1400);
            },
          );
        };
      };
      ctx.afterVoice(() => {
        goals(0);
        st.frame = true;
        ctx.say(T.frame);
        group(0);
      }, 300);
    };

    // ── VIVRE 2: 11 of 25 is 44 of 100; the division that says it; a collège of 40 bags ──
    const share = (next) => {
      const g = S.groups[0];
      const n = countIn(A, S.counts, g.a, g.b);
      const lac = { n: TOTAL, per: 5, blue: n, name: 'le collège du Lac' };
      const plaine = { n: S.plaine.total, per: 10, blue: S.plaine.group, name: 'le collège de la Plaine' };
      const pct = () =>
        askNumber(
          ctx,
          sh,
          {
            q: T.pctQ,
            small: T.pctSmall,
            unit: '%',
            id: 'de-pct',
            key: 'groupe',
            form: 'read',
            judge: (v) => {
              if (v === percentOf(plaine.blue, plaine.n)) return true;
              if (v === percentOf(plaine.blue, plaine.n) / 10) return { say: T.pct7, family: 'total' };
              if (v === plaine.blue) return { say: T.pct28, family: 'effectif-frequence' };
              return { say: T.pctNo(fr(v)), family: 'total' };
            },
          },
          () => {
            goals(2);
            st.formula = shareTex(plaine.blue, plaine.n);
            paint();
            ctx.say(T.pctOk, 'good');
            ctx.afterVoice(next, 800);
          },
        );
      const other = () => {
        st.block = plaine;
        st.copies = 0;
        st.formula = '';
        paint();
        ctx.say(T.plaine);
        ctx.afterVoice(() => {
          st.copyLive = true;
          paint();
          showGesture(ctx, sh, T.plaineQ, T.copyHow);
          st.onFull = () => {
            st.onFull = null;
            ctx.say(T.over);
            ctx.afterVoice(
              () =>
                askDivision({ q: T.divQ, n: plaine.blue, total: plaine.n, id: 'de-div2' }, () => {
                  ctx.say(T.div2Ok, 'good');
                  ctx.afterVoice(pct, 700);
                }),
              300,
            );
          };
        }, 300);
      };
      st.view = 'share';
      st.frame = false;
      st.block = lac;
      st.copies = 0;
      paint();
      ctx.say(T.much);
      ctx.afterVoice(() => {
        st.copyLive = true;
        paint();
        showGesture(ctx, sh, T.copyQ, T.copyHow);
        st.onFull = () => {
          st.onFull = null;
          askNumber(
            ctx,
            sh,
            {
              q: T.cellsQ,
              small: T.cellsSmall,
              id: 'de-cells',
              key: 'groupe',
              form: 'read',
              judge: (v) =>
                v === st.copies * n
                  ? true
                  : v === n
                    ? { say: T.cellsBags, family: 'effectif-frequence' }
                    : { say: T.cellsNo(fr(v)), family: 'total' },
            },
            () => {
              st.formula = `$\\dfrac{${n}}{${TOTAL}} = \\dfrac{${st.copies * n}}{100} = ${st.copies * n}\\,\\%$`;
              paint();
              ctx.say(T.cellsOk, 'good');
              ctx.afterVoice(() => {
                ctx.say(T.divide);
                askDivision({ q: T.divQ, n, total: TOTAL, id: 'de-div' }, () => {
                  ctx.say(T.divOk, 'good');
                  ctx.afterVoice(other, 800);
                });
              }, 700);
            },
          );
        };
      }, 300);
    };

    // ── DIRE: where « au moins 5 » starts; why 44 % and not 11 % ──
    const dire = (next) => {
      const g = S.groups[0];
      sh.goals(null);
      Object.assign(st, { view: 'board', frame: true, frameLive: false, fa: g.a, fb: g.b, block: null });
      st.formula = shareTex(countIn(A, S.counts, g.a, g.b), TOTAL);
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'de-dire1', list: S.dire1, key: 'groupe', form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'de-dire2', list: S.dire2, key: 'groupe', form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          500,
        );
      });
    };

    // ── PRÉVOIR: another group — its share by eye, then its count and its frequency typed ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const g = S.predict[k % S.predict.length];
        const n = countIn(A, S.counts, g.a, g.b);
        const right = percentOf(n, TOTAL);
        st.frame = false;
        st.formula = '';
        st.gauge = { his: 50, real: null };
        paint();
        /** The prediction is RUN: the frame glides onto the group, the gauge fills to its true share. */
        const run = () => {
          Object.assign(st, { frame: true, fa: g.a, fb: g.b });
          st.gauge.real = right;
          paint();
        };
        const again = () =>
          ctx.later(() =>
            ctx.afterVoice(() => {
              k += 1;
              deal();
            }, 2000),
          );
        const count = () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.pCountQ(g.say),
              small: T.pCountSmall,
              id: `de-pcount-${k}`,
              judge: (v) => {
                if (v === n) return true;
                run();
                again();
                return { say: T.pCountNo(fr(v)), next: true, family: 'mauvais-groupe' };
              },
            },
            () =>
              askNumber(
                ctx,
                sh,
                {
                  q: T.pShareQ,
                  small: T.pShareSmall,
                  unit: '%',
                  id: `de-pshare-${k}`,
                  key: 'groupe',
                  form: 'predict',
                  ev: ['groupe', right],
                  judge: (v) => {
                    run();
                    if (v === right) return true;
                    again();
                    const bags = (v * TOTAL) / 100;
                    return {
                      say: Number.isInteger(bags) ? T.pShareWhole(fr(v), fr(bags)) : T.pSharePart(fr(v), fr(bags)),
                      next: true,
                      family: v === n ? 'effectif-frequence' : 'total',
                    };
                  },
                },
                () => {
                  ctx.say(T.predOk, 'good');
                  ctx.afterVoice(
                    () =>
                      askChoice(
                        ctx,
                        sh,
                        { q: T.whyQ, id: 'de-why', list: S.predWhy, key: 'groupe', form: 'explain' },
                        () => {
                          st.gauge = null;
                          paint();
                          next();
                        },
                      ),
                    900,
                  );
                },
              ),
          );
        // by eye first: nothing is judged, his mark stays on the gauge
        showGesture(ctx, sh, T.gaugeQ(g.say), T.gaugeHow);
        const range = ctx.el(
          `<input type="range" class="sb-range" min="0" max="100" step="5" value="50" data-sb-range aria-label="part du collège, en pourcentage"/>`,
        );
        const go = ctx.button(T.gaugeBtn, `de-gauge-${k}`, 'k2-btn--go');
        sh.dock.append(range, go);
        ctx.on(range, 'input', () => {
          st.gauge.his = Number(range.value);
          paint();
        });
        go.onclick = () => {
          ctx.sfx.tap?.();
          count();
        };
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: 76 % of 25 bags — how many bags ──
    const reverse = (next) => {
      const R = S.reverse;
      const right = (R.percent * R.total) / 100;
      Object.assign(st, { view: 'share', frame: false, block: null, copies: 0, tint: R.percent, formula: '' });
      paint();
      ctx.say(T.reverse);
      askNumber(
        ctx,
        sh,
        {
          q: T.reverseQ,
          small: T.reverseSmall,
          id: 'de-reverse',
          key: 'groupe',
          form: 'reverse',
          judge: (v) =>
            v === right
              ? true
              : v === R.percent
                ? { say: T.reverseCells, family: 'effectif-frequence' }
                : { say: T.reverseNo(fr(v), fr((v * 100) / R.total)), family: 'total' },
        },
        () => {
          st.block = { n: R.total, per: 5, blue: right, name: 'le collège du Pont' };
          paint();
          ctx.say(T.reverseOk, 'good');
          ctx.afterVoice(next, 800);
        },
      );
    };

    // ── VARIER: a bound inside a class — the handle refuses it, the group cannot be read ──
    const trap = (next) => {
      Object.assign(st, { view: 'board', frame: true, frameLive: false, fa: A.start, fb: 5, block: null, tint: 0 });
      paint();
      const tryHalf = (n) => {
        st.half = G.px(5.5);
        paint();
        ctx.later(() => {
          st.half = null;
          paint();
          if (n > 1) ctx.later(() => tryHalf(n - 1), 500);
        }, 700);
      };
      tryHalf(2);
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.trapQ, id: 'de-trap', list: S.trap, key: 'groupe', form: 'decide' }, () => {
          ctx.say(T.trapOk, 'good');
          ctx.afterVoice(next, 800);
        });
      }, 400);
    };

    // ── VARIER: Hugo gives the count as the frequency ──
    const hugo = (next) => {
      const g = S.groups[0];
      Object.assign(st, { hugo: true, frame: true, fa: g.a, fb: g.b });
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'de-hugo', list: S.hugoWhy, key: 'groupe', form: 'decide' }, () => {
          ctx.say(T.hugoOk, 'good');
          ctx.afterVoice(() => {
            st.hugo = false;
            paint();
            next();
          }, 800);
        });
      }, 400);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('groupe', 'write');
        ctx.windowOf('groupe', () => ctx.finish());
      });
    };

    paint();
    beats([live, share, dire, predict, reverse, trap, hugo, ecrire]).start();
  },
};
