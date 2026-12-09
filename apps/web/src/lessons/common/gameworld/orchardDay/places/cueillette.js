/**
 * « La journée au verger » — place A, « La cueillette » (P1: the RANGE). Five pickers' stacks of crates grow beside a
 * crate axis. VIVRE: Mme Roux's RIBBON — he hooks its two clips on stack tops and measures; the band between the two
 * levels must hold EVERY stack (a stack outside is ringed red: HIS ribbon, his length, never the right one) until it
 * runs from 4 to 11: 7 crates. DIRE (the range is the greatest value minus the least), the children's TABLE (its cells
 * marked by a tap, the range typed — read on the values, never on the counts), PRÉVOIR (tomorrow's stacks, one extreme
 * under a tarp: its height typed from the other extreme and the range; his stack drawn by the ribbon, a new row dealt
 * after a miss), VARIER (Hugo's « 11 »), ÉCRIRE (a brevet copy), the window `etendue`.
 */
import {
  CLIP_HOME,
  axisSvg,
  clipSvg,
  nameSvg,
  outside,
  orchardSvg,
  personSvg,
  ribbonSvg,
  stackSvg,
  tableSvg,
  tarpSvg,
  yOf,
  zeroSvg,
  LOOK,
} from '../field';
import { askChoice, askNumber, beats, carry, chain, clearVerdict, scene, taps } from './common';

const X = (i) => 230 + i * 120;
const BAND = [180, 770];

export default {
  enter(ctx) {
    const T = ctx.story.talk.cueillette;
    const S = ctx.place.set;
    const names = S.pickers.map((p) => p.name);
    const values = S.pickers.map((p) => p.n);
    const sc = scene(ctx, { id: ctx.place.id, art: orchardSvg() });
    const { sh } = sc;
    const st = {
      mode: 'morning', // 'morning' | 'table' | 'predict'
      shown: values.map(() => 0), // the stacks' heights while they grow
      clips: [null, null], // the stack each clip is hooked on
      clipping: false,
      ribbon: null, // { lo, hi, out: [i…] }
      marks: [],
      pred: null, // { series, hide, open, his }
      hugo: false,
    };
    // what the walk reads (apps/web/e2e/orchard-day.mjs)
    sh.view.ovState = () => ({
      mode: st.mode,
      clips: [...st.clips],
      ribbon: st.ribbon && { lo: st.ribbon.lo, hi: st.ribbon.hi, out: st.ribbon.out.length },
      marks: [...st.marks],
      pred: st.pred && { hide: st.pred.hide, open: st.pred.open, his: st.pred.his },
    });

    const clipAt = (j) => {
      const i = st.clips[j];
      return i === null ? CLIP_HOME[j] : [X(i), yOf(values[i]) + 8];
    };
    const paint = () => {
      let things = '';
      if (st.mode === 'table') things += tableSvg(S.table, st.marks);
      else {
        things += axisSvg(130, 13);
        const series = st.mode === 'predict' ? st.pred.series : st.shown;
        series.forEach((n, i) => {
          const hidden = st.mode === 'predict' && i === st.pred.hide && !st.pred.open;
          if (!hidden)
            things += stackSvg(X(i), n, {
              id: String(i),
              out: Boolean(st.ribbon?.out.includes(i)),
              label: st.mode === 'predict' || n === values[i],
            });
          if (st.mode === 'morning') things += nameSvg(X(i), names[i]);
        });
        if (st.mode === 'predict' && !st.pred.open) things += tarpSvg(X(st.pred.hide));
        if (st.ribbon) things += ribbonSvg(...BAND, st.ribbon.lo, st.ribbon.hi, { cls: st.ribbon.cls ?? '' });
      }
      if (st.hugo) things += personSvg(820, 600, { name: 'Hugo', ...LOOK.Hugo, s: 0.78 });
      things += zeroSvg(905, 600, 0.9);
      sc.set('things', things);
      sc.set('pieces', st.clipping ? [0, 1].map((j) => clipSvg(...clipAt(j), `k${j}`)).join('') : '');
    };

    // ── the carry: a clip hooked on a stack's top ──
    carry(ctx, sc, {
      radius: 70,
      piece: (id) => {
        const j = Number(id.slice(1));
        if (!st.clipping) return null;
        return { at: clipAt(j), svg: (x, y) => clipSvg(x, y) };
      },
      targets: () => values.map((n, i) => ({ c: [X(i), yOf(n) + 8], i })),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        st.clips[Number(id.slice(1))] = slot.i;
        st.ribbon = null;
        ctx.sfx.tap?.();
        paint();
        return true;
      },
    });
    // a tap on a cell of the table marks it (or unmarks it)
    taps(ctx, sc, 'cell', (id) => {
      if (st.mode !== 'table') return;
      ctx.touch?.();
      st.marks = st.marks.includes(id) ? st.marks.filter((m) => m !== id) : [...st.marks, id];
      ctx.sfx.tap?.();
      paint();
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalRibbon, done: k > 0 },
          { text: T.goalTable, done: k > 1 },
        ],
        'Le verger',
      );

    // ── VIVRE 1: the stacks grow, crate by crate ──
    const grow = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      chain(
        ctx,
        Array.from({ length: Math.max(...values) }, () => () => {
          st.shown = st.shown.map((n, i) => Math.min(n + 1, values[i]));
          ctx.sfx.tap?.();
          paint();
        }),
        260,
        () => ctx.afterVoice(next, 400),
      );
    };

    // ── VIVRE 2: the ribbon across the stacks ──
    const ribbon = (next) => {
      goals(0);
      ctx.say(T.ribbon);
      ctx.afterVoice(() => {
        st.clipping = true;
        paint();
        const card = ctx.el(
          `<div class="ov-q k2-q" data-ov-q><p>${ctx.tex(T.ribbonQ)}</p><small>${ctx.tex(T.ribbonHow)}</small></div>`,
        );
        const go = ctx.button(T.measureBtn, 'cu-measure', 'k2-btn--go');
        sh.setDock(card, go);
        let tries = 0;
        go.onclick = () => {
          if (go.disabled) return;
          ctx.touch?.();
          clearVerdict(ctx);
          if (st.clips.includes(null)) {
            ctx.sfx.bad();
            ctx.say(T.ribbonEmpty, 'bad');
            return;
          }
          tries += 1;
          const [a, b] = st.clips.map((i) => values[i]);
          const lo = Math.min(a, b);
          const hi = Math.max(a, b);
          const out = outside(values, lo, hi);
          st.ribbon = { lo, hi, out };
          if (tries === 1) ctx.evidence(true, 'etendue', 7, hi - lo);
          paint();
          if (!out.length) {
            go.disabled = true;
            st.clipping = false;
            st.ribbon.cls = 'is-ok';
            paint();
            ctx.sfx.good();
            if (tries === 1) ctx.learn.ok('etendue', 'choose');
            ctx.say(T.ribbonOk, 'good');
            ctx.afterVoice(next, 700);
            return;
          }
          ctx.sfx.bad();
          if (lo === Math.min(...values) && hi !== Math.max(...values)) ctx.learn.miss('max', {});
          ctx.say(T.ribbonOut(hi - lo, lo, hi, out.length), 'bad');
        };
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'cu-dire', list: S.dire, key: 'etendue', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── the children's table: the range read on the values ──
    const table = (next) => {
      goals(1);
      st.mode = 'table';
      st.ribbon = null;
      paint();
      ctx.say(T.table);
      const { values: v, counts: c } = S.table;
      const right = Math.max(...v) - Math.min(...v);
      ctx.afterVoice(() => {
        askNumber(
          ctx,
          sh,
          {
            q: T.tableQ,
            small: T.tableHow,
            id: 'cu-table',
            unit: 'paniers',
            ev: ['etendue', right],
            judge: (x) => {
              if (x === right) return true;
              if (x === Math.max(...c) - Math.min(...c)) return { say: T.tableNo(x), family: 'count' };
              if (x === Math.max(...v)) return { say: T.tableNo(x), family: 'max' };
              return { say: T.tableNo(x) };
            },
          },
          () => {
            goals(2);
            ctx.say(T.tableOk, 'good');
            ctx.afterVoice(next, 700);
          },
        );
      }, 300);
    };

    // ── PRÉVOIR: tomorrow's stacks, one extreme under a tarp ──
    const predict = (next) => {
      sh.goals(null);
      let k = 0;
      const ask = () => {
        const p = S.predict[k % S.predict.length];
        const hidden = p.series[p.hide];
        const others = p.series.filter((_, i) => i !== p.hide);
        const hidesMax = hidden === Math.max(...p.series);
        const shown = hidesMax ? Math.min(...others) : Math.max(...others);
        st.mode = 'predict';
        st.pred = { series: p.series, hide: p.hide, open: false, his: null };
        st.ribbon = null;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: hidesMax ? T.predictMinQ(shown, p.range) : T.predictMaxQ(shown, p.range),
            small: T.predictSmall,
            id: `cu-pred-${k}`,
            unit: 'cagettes',
            key: 'etendue',
            form: 'predict',
            ev: ['etendue', hidden],
            judge: (v) => {
              if (v === hidden) return true;
              st.pred.his = v;
              st.ribbon = { lo: shown, hi: v, out: [], cls: 'is-his' };
              paint();
              ctx.afterVoice(() => {
                k += 1;
                ask();
              }, 1200);
              return { say: T.predMiss(v, Math.abs(v - shown)), next: true };
            },
          },
          () => {
            st.pred.open = true;
            st.ribbon = { lo: shown, hi: hidden, out: [], cls: 'is-ok' };
            ctx.sfx.tap?.();
            paint();
            ctx.say(T.predOk(hidden), 'good');
            ctx.afterVoice(next, 800);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(ask, 300);
    };

    // ── VARIER: Hugo's « 11 » ──
    const hugo = (next) => {
      st.mode = 'morning';
      st.pred = null;
      st.ribbon = null;
      st.hugo = true;
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'cu-hugo', list: S.hugoWhy, key: 'etendue', form: 'decide' }, () => {
          ctx.say(T.hugoOk, 'good');
          ctx.afterVoice(() => {
            st.hugo = false;
            paint();
            next();
          }, 800);
        });
      }, 400);
    };

    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('etendue', 'write');
        ctx.windowOf('etendue', () => ctx.finish());
      });
    };

    paint();
    beats([grow, ribbon, dire, table, predict, hugo, ecrire]).start();
  },
};
