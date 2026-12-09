/**
 * « La journée au verger » — place C, « Le concours » (P3: COMPARING two series). The Reinettes and the Golden picked
 * 40 crates each: the same mean, 8 (its line drawn across both), and the same median. VIVRE: he stretches each team's
 * ribbon by TAPPING its lowest stack then its highest (a ribbon that leaves a stack outside is HIS, ringed red, and
 * said); both ranges typed (4 and 8); the TROPHY of regularity dragged onto a team (a wrong team: its own ribbon said,
 * the cup glides back). DIRE (at equal mean, the smaller range is the more regular). PRÉVOIR: other pairs of teams of
 * equal mean — the cup given BEFORE the ribbons are drawn; after a miss only HIS team's ribbon is drawn and a new pair
 * is dealt. A question of POSITION (the Cerises and the Prunes: the same range, two means). VARIER (Hugo: « they are
 * equal »), ÉCRIRE (a brevet copy), the window `comparer`.
 */
import {
  LOOK,
  TROPHY_HOME,
  axisSvg,
  levelSvg,
  meanOf,
  orchardSvg,
  outside,
  personSvg,
  rangeOf,
  ribbonSvg,
  stackSvg,
  teamNameSvg,
  teamSpan,
  teamX,
  trophySvg,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene, taps } from './common';

const MAX = 14;

export default {
  enter(ctx) {
    const T = ctx.story.talk.concours;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: orchardSvg() });
    const { sh } = sc;
    const st = {
      series: { a: S.teams.a.series, b: S.teams.b.series },
      names: { a: S.teams.a.name, b: S.teams.b.name },
      picks: { a: [], b: [] },
      ribbons: { a: null, b: null }, // { lo, hi, out: [i…], cls }
      tapping: false,
      cup: null, // the team the cup stands on
      carrying: false,
      hugo: false,
    };
    sh.view.ovState = () => ({
      picks: { a: [...st.picks.a], b: [...st.picks.b] },
      ribbons: Object.fromEntries(
        ['a', 'b'].map((t) => [
          t,
          st.ribbons[t] && { lo: st.ribbons[t].lo, hi: st.ribbons[t].hi, out: st.ribbons[t].out.length },
        ]),
      ),
      cup: st.cup,
      series: { a: [...st.series.a], b: [...st.series.b] },
    });

    const cupAt = (team) => (team ? [(teamSpan(team)[0] + teamSpan(team)[1]) / 2, 130] : TROPHY_HOME);
    const paint = () => {
      let things = axisSvg(120, MAX);
      for (const t of ['a', 'b']) {
        const r = st.ribbons[t];
        st.series[t].forEach((n, i) => {
          things += stackSvg(teamX(t, i), n, {
            id: `${t}${i}`,
            out: Boolean(r?.out.includes(i)),
            pick: st.picks[t].includes(i),
          });
        });
        things += teamNameSvg(t, st.names[t]);
        if (r) things += ribbonSvg(...teamSpan(t), r.lo, r.hi, { cls: r.cls ?? '', id: t });
      }
      const m = meanOf(st.series.a);
      things += levelSvg(136, 840, m, { cls: 'is-mean', label: `${m}`, labelX: 145 });
      if (st.hugo) things += personSvg(905, 600, { name: 'Hugo', ...LOOK.Hugo, s: 0.78 });
      else things += zeroSvg(905, 600, 0.85);
      if (st.cup && !st.carrying) things += trophySvg(...cupAt(st.cup));
      sc.set('things', things);
      sc.set('pieces', st.carrying ? trophySvg(...cupAt(null), 'cup') : '');
    };

    /** A team's ribbon from two stacks; `cls` its look. */
    const ribbonOf = (t, i, j, cls = '') => {
      const s = st.series[t];
      const lo = Math.min(s[i], s[j]);
      const hi = Math.max(s[i], s[j]);
      return { lo, hi, out: outside(s, lo, hi), cls };
    };
    const full = (t) =>
      ribbonOf(t, st.series[t].indexOf(Math.min(...st.series[t])), st.series[t].indexOf(Math.max(...st.series[t])));

    // ── TAPS: a team's two extreme stacks ──
    let onRibbons = null;
    taps(ctx, sc, 'stack', (id) => {
      if (!st.tapping) return;
      const t = id[0];
      const i = Number(id.slice(1));
      ctx.touch?.();
      clearVerdict(ctx);
      if (st.picks[t].length >= 2) {
        st.picks[t] = [];
        st.ribbons[t] = null;
      }
      st.picks[t].push(i);
      ctx.sfx.tap?.();
      if (st.picks[t].length === 2) {
        const r = ribbonOf(t, ...st.picks[t]);
        st.ribbons[t] = r;
        if (r.out.length) {
          r.cls = 'is-his';
          ctx.sfx.bad();
          if (r.lo === Math.min(...st.series[t]) || r.hi === Math.max(...st.series[t])) ctx.learn.miss('max', {});
          ctx.say(T.ribbonsOut(st.names[t], r.out.length), 'bad');
        } else {
          r.cls = 'is-ok';
          ctx.sfx.good();
        }
      }
      paint();
      onRibbons?.();
    });

    // ── THE CARRY: the trophy onto a team ──
    let onCup = null;
    carry(ctx, sc, {
      radius: 160,
      piece: () => (st.carrying ? { at: cupAt(null), svg: (x, y) => trophySvg(x, y) } : null),
      targets: () => ['a', 'b'].map((t) => ({ c: [(teamSpan(t)[0] + teamSpan(t)[1]) / 2, 330], t })),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        return onCup ? onCup(slot.t) : false;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalRibbons, done: k > 0 },
          { text: T.goalTrophy, done: k > 1 },
        ],
        'Le concours',
      );

    // ── VIVRE 1: each team's ribbon ──
    const ribbons = (next) => {
      goals(0);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        st.tapping = true;
        sh.setDock(
          ctx.el(
            `<div class="ov-q k2-q" data-ov-q><p>${ctx.tex(T.ribbonsQ)}</p><small>${ctx.tex(T.ribbonsHow)}</small></div>`,
          ),
        );
        onRibbons = () => {
          if (!['a', 'b'].every((t) => st.ribbons[t] && !st.ribbons[t].out.length)) return;
          onRibbons = null;
          st.tapping = false;
          ctx.say(T.ribbonsOk, 'good');
          ctx.afterVoice(() => ranges(next), 400);
        };
      }, 300);
    };
    const ranges = (next) => {
      const ask = (t, q, id, done) => {
        const right = rangeOf(st.series[t]);
        askNumber(
          ctx,
          sh,
          {
            q,
            small: T.rangeSmall,
            id,
            unit: 'cagettes',
            ev: ['comparer', right],
            judge: (v) => {
              if (v === right) return true;
              if (v === Math.max(...st.series[t])) return { say: T.rangeNo(v), family: 'max' };
              return { say: T.rangeNo(v) };
            },
          },
          done,
        );
      };
      ask('a', T.rangeAQ, 'co-range-a', () =>
        ctx.later(() => ask('b', T.rangeBQ, 'co-range-b', () => trophy(next)), 400),
      );
    };

    // ── VIVRE 2: the trophy of regularity ──
    const regular = () => (rangeOf(st.series.a) < rangeOf(st.series.b) ? 'a' : 'b');
    const trophy = (next) => {
      goals(1);
      st.carrying = true;
      paint();
      sh.setDock(
        ctx.el(
          `<div class="ov-q k2-q" data-ov-q><p>${ctx.tex(T.trophyQ)}</p><small>${ctx.tex(T.trophyHow)}</small></div>`,
        ),
      );
      let tries = 0;
      onCup = (t) => {
        tries += 1;
        if (tries === 1) ctx.evidence(true, 'comparer', rangeOf(st.series[regular()]), rangeOf(st.series[t]));
        if (t !== regular()) {
          ctx.sfx.bad();
          ctx.learn.miss('wide', {});
          ctx.say(T.trophyNo(st.names[t], rangeOf(st.series[t])), 'bad');
          return false;
        }
        onCup = null;
        st.carrying = false;
        st.cup = t;
        paint();
        ctx.sfx.good();
        if (tries === 1) ctx.learn.ok('comparer', 'choose');
        goals(2);
        ctx.say(T.trophyOk, 'good');
        ctx.afterVoice(next, 800);
        return true;
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'co-dire', list: S.dire, key: 'comparer', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: the cup BEFORE the ribbons ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const p = S.predict[k % S.predict.length];
        st.series = { a: p.a, b: p.b };
        st.names = { a: 'Équipe 1', b: 'Équipe 2' };
        st.picks = { a: [], b: [] };
        st.ribbons = { a: null, b: null };
        st.cup = null;
        st.carrying = true;
        paint();
        sh.setDock(
          ctx.el(
            `<div class="ov-q k2-q" data-ov-q><p>${ctx.tex(T.predictQ)}</p><small>${ctx.tex(T.predictHow)}</small></div>`,
          ),
        );
        let first = true;
        onCup = (t) => {
          onCup = null;
          st.carrying = false;
          st.cup = t;
          const e = rangeOf(st.series[t]);
          const ok = t === regular();
          if (first) ctx.evidence(true, 'comparer', rangeOf(st.series[regular()]), e);
          first = false;
          if (ok) {
            st.ribbons = {
              a: { ...full('a'), cls: t === 'a' ? 'is-ok' : '' },
              b: { ...full('b'), cls: t === 'b' ? 'is-ok' : '' },
            };
            paint();
            ctx.sfx.good();
            ctx.learn.ok('comparer', 'predict');
            ctx.say(T.predOk(e), 'good');
            ctx.afterVoice(next, 900);
            return true;
          }
          st.ribbons[t] = { ...full(t), cls: 'is-his' };
          paint();
          ctx.sfx.bad();
          ctx.learn.miss('wide', {});
          ctx.say(T.predMiss(e), 'bad');
          ctx.afterVoice(() => {
            k += 1;
            deal();
          }, 1200);
          return true;
        };
      };
      sh.goals(null);
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── a question of POSITION: the same range, two means ──
    const position = (next) => {
      st.series = { a: S.teams.a.series, b: S.teams.b.series };
      st.names = { a: S.teams.a.name, b: S.teams.b.name };
      st.ribbons = { a: full('a'), b: full('b') };
      st.cup = 'a';
      paint();
      sc.plate(
        'sheet',
        'Cerises : moyenne $9$, étendue $3$ &nbsp;·&nbsp; Prunes : moyenne $6$, étendue $3$',
        480,
        70,
        'ov-plate--sheet',
      );
      ctx.say(T.position);
      ctx.afterVoice(() => {
        askChoice(
          ctx,
          sh,
          { q: T.positionQ, id: 'co-position', list: S.position, key: 'comparer', form: 'decide' },
          () => {
            ctx.say(T.positionOk, 'good');
            ctx.afterVoice(() => {
              sc.plate('sheet', '');
              next();
            }, 800);
          },
        );
      }, 300);
    };

    // ── VARIER: Hugo's « they are equal » ──
    const hugo = (next) => {
      st.hugo = true;
      st.cup = null;
      st.ribbons = { a: null, b: null };
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'co-hugo', list: S.hugoWhy, key: 'comparer', form: 'decide' }, () => {
          st.ribbons = { a: full('a'), b: full('b') };
          paint();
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
        if (first) ctx.learn.ok('comparer', 'write');
        ctx.windowOf('comparer', () => ctx.finish());
      });
    };

    paint();
    beats([ribbons, dire, predict, position, hugo, ecrire]).start();
  },
};
