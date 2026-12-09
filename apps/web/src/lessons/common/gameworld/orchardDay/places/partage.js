/**
 * « La journée au verger » — place B, « Le partage » (P2: the MEAN and the MEDIAN). At noon the crates go to the barn,
 * each picker the same number. VIVRE 1: he carries crates from stack to stack (the top crate of a stack onto another
 * stack; the morning's heights stay as dashed outlines) until every stack is level — 7; then the total is typed (35
 * shared in 5). DIRE (the mean). VIVRE 2: the photo — he leads the five pickers onto the bench, from the fewest crates
 * to the most (HIS line is judged by its first pair out of order, never by the right line); Lou, in the middle, holds 6.
 * DIRE (the median). PRÉVOIR 1: an afternoon team's mean, typed, then the world levels at HIS height and counts what
 * sticks out and what is missing (a new team after a miss). PRÉVOIR 2: Zéro joins the photo — six pickers standing on
 * a number line at their values; his median is a cut that leaves so many on each side. VARIER (Hugo's « 4 »), ÉCRIRE,
 * the window `centre`.
 */
import {
  CH,
  LOOK,
  axisSvg,
  barnSvg,
  benchSvg,
  crateSvg,
  cutSvg,
  fr,
  levelSvg,
  lineX,
  meanOf,
  medianOf,
  nameSvg,
  numberLineSvg,
  outlineSvg,
  personSvg,
  seatAt,
  stackSvg,
  sumOf,
  waitAt,
  yOf,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene } from './common';

const X = (i) => 220 + i * 120;
const XT = (i) => 260 + i * 130; // the afternoon team's four stacks
const MAX = 12;
const near = (a, b) => Math.abs(a - b) < 1e-9;

export default {
  enter(ctx) {
    const T = ctx.story.talk.partage;
    const S = ctx.place.set;
    const names = S.pickers.map((p) => p.name);
    const values = S.pickers.map((p) => p.n);
    const sc = scene(ctx, { id: ctx.place.id, art: barnSvg() });
    const { sh } = sc;
    const st = {
      mode: 'stacks', // 'stacks' | 'photo' | 'team' | 'line'
      heights: [...values],
      moving: false,
      level: null, // the mean's line once level
      seats: [null, null, null, null, null], // the picker on each seat
      seating: false,
      middle: false,
      team: null, // { names, series, his, ok }
      line: null, // { values, names, z, cut, ok }
      hugo: false,
      moves: 0,
    };
    sh.view.ovState = () => ({
      mode: st.mode,
      heights: [...st.heights],
      moves: st.moves,
      seats: [...st.seats],
      team: st.team && { his: st.team.his, ok: st.team.ok },
      line: st.line && { z: st.line.z, cut: st.line.cut, ok: st.line.ok },
    });

    const label = (x, n) => `<text x="${x}" y="${yOf(n) - 10}" text-anchor="middle" class="ov-value">${n}</text>`;
    const seatOf = (p) => st.seats.indexOf(p);
    const personAt = (p) => (seatOf(p) >= 0 ? [seatAt(seatOf(p))[0], 600] : waitAt(p));
    const picker = (p, x, y, extra = {}) =>
      personSvg(x, y, { name: names[p], ...LOOK[names[p]], s: 0.62, sign: values[p], key: `p${p}`, ...extra });

    const paint = () => {
      let things = '';
      let pieces = '';
      if (st.mode === 'stacks') {
        things += axisSvg(120, MAX);
        values.forEach((n, i) => {
          things += outlineSvg(X(i), n);
        });
        st.heights.forEach((h, i) => {
          things += stackSvg(X(i), st.moving ? h - 1 : h, { id: String(i), label: false });
          things += label(X(i), h);
          things += nameSvg(X(i), names[i]);
          if (st.moving && h > 0) pieces += crateSvg(X(i), yOf(h) + CH / 2, `t${i}`);
        });
        if (st.level !== null) things += levelSvg(160, 770, st.level, { cls: 'is-mean', label: `${st.level}` });
      }
      if (st.mode === 'photo') {
        things += benchSvg(5);
        values.forEach((_, p) => {
          const [x, y] = personAt(p);
          const mid = st.middle && seatOf(p) === 2;
          const g = `<g data-ov-piece="p${p}" class="ov-picker ${mid ? 'is-middle' : ''}">${picker(p, x, y)}</g>`;
          if (st.seating) pieces += g;
          else things += g;
        });
      }
      if (st.mode === 'team') {
        const { series, his, ok } = st.team;
        things += axisSvg(120, MAX);
        series.forEach((n, i) => {
          things += outlineSvg(XT(i), n);
          things += stackSvg(XT(i), ok ? his : n, { label: !ok });
          if (ok) things += label(XT(i), his);
          things += nameSvg(XT(i), st.team.names[i]);
        });
        if (his !== null) things += levelSvg(180, 700, his, { cls: ok ? 'is-mean' : 'is-his', label: fr(his) });
      }
      if (st.mode === 'line') {
        const { values: v, names: nm, cut, ok } = st.line;
        things += numberLineSvg();
        v.forEach((n, i) => {
          if (nm[i] === 'Zéro') things += zeroSvg(lineX(n), 548, 0.6);
          else things += personSvg(lineX(n), 548, { name: nm[i], ...LOOK[nm[i]], s: 0.55, sign: n });
        });
        if (cut !== null) things += cutSvg(cut, ok ? 'is-ok' : 'is-his');
      }
      if (st.hugo) things += personSvg(820, 600, { name: 'Hugo', ...LOOK.Hugo, s: 0.78 });
      if (st.mode !== 'line') things += zeroSvg(905, 600, 0.9);
      sc.set('things', things);
      sc.set('pieces', pieces);
    };

    let onMove = null; // called after each crate moved (VIVRE 1)
    // ── the carry: a crate from a stack's top onto another stack; a picker onto a seat of the bench ──
    carry(ctx, sc, {
      radius: 80,
      piece: (id) => {
        if (id[0] === 't') {
          const i = Number(id.slice(1));
          if (!st.moving || st.heights[i] < 1) return null;
          return { at: [X(i), yOf(st.heights[i]) + CH / 2], svg: (x, y) => crateSvg(x, y) };
        }
        const p = Number(id.slice(1));
        if (!st.seating) return null;
        return { at: personAt(p), svg: (x, y) => picker(p, x, y) };
      },
      targets: (id) =>
        id[0] === 't'
          ? st.heights.map((h, j) => ({ c: [X(j), yOf(h) - CH / 2], j })).filter((s) => s.j !== Number(id.slice(1)))
          : st.seats.map((_, s) => ({ c: [seatAt(s)[0], 600], s })),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id[0] === 't') {
          const i = Number(id.slice(1));
          if (st.heights[slot.j] >= MAX) return false;
          st.heights[i] -= 1;
          st.heights[slot.j] += 1;
          st.moves += 1;
          ctx.sfx.tap?.();
          paint();
          onMove?.();
          return true;
        }
        const p = Number(id.slice(1));
        const was = seatOf(p);
        const other = st.seats[slot.s];
        st.seats[slot.s] = p;
        if (was >= 0) st.seats[was] = other !== null && other !== p ? other : null;
        st.middle = false;
        ctx.sfx.tap?.();
        paint();
        return true;
      },
    });
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalLevel, done: k > 0 },
          { text: T.goalPhoto, done: k > 1 },
        ],
        'Le partage',
      );

    // ── VIVRE 1: level the stacks ──
    const level = (next) => {
      goals(0);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        st.moving = true;
        paint();
        sh.setDock(
          ctx.el(
            `<div class="ov-q k2-q" data-ov-q><p>${ctx.tex(T.levelQ)}</p><small>${ctx.tex(T.levelHow)}</small></div>`,
          ),
        );
        onMove = () => {
          if (!st.heights.every((h) => h === st.heights[0])) return;
          onMove = null;
          st.moving = false;
          st.level = st.heights[0];
          paint();
          ctx.sfx.good();
          ctx.say(T.levelOk, 'good');
          ctx.afterVoice(() => sum(next), 500);
        };
      }, 300);
    };
    const sum = (next) => {
      const total = sumOf(values);
      askNumber(
        ctx,
        sh,
        {
          q: T.sumQ,
          small: T.sumSmall,
          id: 'pa-sum',
          unit: 'cagettes',
          key: 'centre',
          form: 'choose',
          ev: ['centre', total],
          judge: (v) => (v === total ? true : { say: T.sumNo(v), family: v === values.length ? 'sum' : undefined }),
        },
        () => {
          sc.plate(
            'formula',
            `$\\frac{5 + 9 + 4 + 11 + 6}{5} = \\frac{${total}}{5} = ${meanOf(values)}$`,
            470,
            70,
            'ov-plate--sign',
          );
          ctx.say(T.sumOk, 'good');
          ctx.afterVoice(next, 700);
        },
      );
    };

    // ── DIRE: the mean ──
    const direMean = (next) => {
      sh.goals(null);
      ctx.say(T.direMean);
      askChoice(
        ctx,
        sh,
        { q: T.direMeanQ, id: 'pa-dire-mean', list: S.direMean, key: 'centre', form: 'explain' },
        () => {
          ctx.say(T.namedMean, 'good');
          ctx.afterVoice(next, 700);
        },
      );
    };

    // ── VIVRE 2: the photo, from the fewest crates to the most ──
    const photo = (next) => {
      goals(1);
      sc.plate('formula', '');
      st.mode = 'photo';
      st.level = null;
      paint();
      ctx.say(T.photo);
      ctx.afterVoice(() => {
        st.seating = true;
        paint();
        const card = ctx.el(
          `<div class="ov-q k2-q" data-ov-q><p>${ctx.tex(T.photoQ)}</p><small>${ctx.tex(T.photoHow)}</small></div>`,
        );
        const go = ctx.button(T.photoBtn, 'pa-photo', 'k2-btn--go');
        sh.setDock(card, go);
        let tries = 0;
        go.onclick = () => {
          if (go.disabled) return;
          ctx.touch?.();
          clearVerdict(ctx);
          if (st.seats.includes(null)) {
            ctx.sfx.bad();
            ctx.say(T.photoEmpty, 'bad');
            return;
          }
          tries += 1;
          const row = st.seats.map((p) => values[p]);
          if (tries === 1) ctx.evidence(true, 'centre', medianOf(values), row[2]);
          const bad = row.findIndex((v, s) => s < row.length - 1 && v > row[s + 1]);
          if (bad < 0) {
            go.disabled = true;
            st.seating = false;
            st.middle = true;
            paint();
            ctx.sfx.good();
            if (tries === 1) ctx.learn.ok('centre', 'predict');
            ctx.say(T.photoOk, 'good');
            ctx.afterVoice(next, 800);
            return;
          }
          ctx.sfx.bad();
          ctx.learn.miss('order', {});
          const [a, b] = [st.seats[bad], st.seats[bad + 1]];
          ctx.say(T.photoOrder(names[a], values[a], names[b], values[b]), 'bad');
        };
      }, 300);
    };

    // ── DIRE: the median ──
    const direMedian = (next) => {
      sh.goals(null);
      ctx.say(T.direMedian);
      askChoice(
        ctx,
        sh,
        { q: T.direMedianQ, id: 'pa-dire-median', list: S.direMedian, key: 'centre', form: 'explain' },
        () => {
          ctx.say(T.namedMedian, 'good');
          ctx.afterVoice(next, 700);
        },
      );
    };

    // ── PRÉVOIR 1: an afternoon team's mean, levelled at HIS height ──
    const predictMean = (next) => {
      let k = 0;
      const ask = () => {
        const p = S.predictMean[k % S.predictMean.length];
        const m = meanOf(p.series);
        st.mode = 'team';
        st.team = { names: p.names, series: p.series, his: null, ok: false };
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictMeanQ,
            small: T.predictMeanSmall,
            id: `pa-pred-mean-${k}`,
            unit: 'cagettes',
            key: 'centre',
            form: 'predict',
            ev: ['centre', m],
            judge: (v) => {
              if (near(v, m)) return true;
              st.team.his = v;
              paint();
              const over = sumOf(p.series.map((n) => Math.max(0, n - v)));
              const under = sumOf(p.series.map((n) => Math.max(0, v - n)));
              const fam = near(v, sumOf(p.series)) ? 'sum' : near(v, medianOf(p.series)) ? 'order' : undefined;
              if (fam) ctx.learn.miss(fam, {});
              ctx.afterVoice(() => {
                k += 1;
                ask();
              }, 1200);
              return { say: T.predMeanMiss(fr(v), fr(over), fr(under)), next: true };
            },
          },
          () => {
            st.team.his = m;
            st.team.ok = true;
            paint();
            ctx.say(T.predMeanOk(fr(m)), 'good');
            ctx.afterVoice(next, 800);
          },
        );
      };
      ctx.say(T.predictMean);
      ctx.afterVoice(ask, 300);
    };

    // ── PRÉVOIR 2: Zéro joins the photo — six on the number line ──
    const predictMedian = (next) => {
      let k = 0;
      const ask = () => {
        const z = S.predictMedian[k % S.predictMedian.length];
        const v6 = [...values, z];
        const nm = [...names, 'Zéro'];
        const med = medianOf(v6);
        st.mode = 'line';
        st.line = { values: v6, names: nm, z, cut: null, ok: false };
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictMedianQ(z),
            small: T.predictMedianSmall,
            id: `pa-pred-med-${k}`,
            unit: 'cagettes',
            key: 'centre',
            form: 'predict',
            ev: ['centre', med],
            judge: (v) => {
              if (near(v, med)) return true;
              st.line.cut = v;
              paint();
              const lo = v6.filter((n) => n < v).length;
              const hi = v6.filter((n) => n > v).length;
              const mids = [...v6].sort((a, b) => a - b).slice(2, 4);
              if (mids.some((n) => near(n, v))) ctx.learn.miss('even', {});
              ctx.afterVoice(() => {
                k += 1;
                ask();
              }, 1200);
              return { say: lo === hi ? T.predMedSplit(fr(v)) : T.predMedMiss(fr(v), lo, hi), next: true };
            },
          },
          () => {
            st.line.cut = med;
            st.line.ok = true;
            paint();
            ctx.say(T.predMedOk(fr(med)), 'good');
            ctx.afterVoice(next, 800);
          },
        );
      };
      ctx.say(T.predictMedian);
      ctx.afterVoice(ask, 300);
    };

    // ── VARIER: Hugo's « 4 » ──
    const hugo = (next) => {
      st.mode = 'stacks';
      st.heights = [...values];
      st.team = null;
      st.line = null;
      st.hugo = true;
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'pa-hugo', list: S.hugoWhy, key: 'centre', form: 'decide' }, () => {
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
        if (first) ctx.learn.ok('centre', 'write');
        ctx.windowOf('centre', () => ctx.finish());
      });
    };

    paint();
    beats([level, direMean, photo, direMedian, predictMean, predictMedian, hugo, ecrire]).start();
  },
};
