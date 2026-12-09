/**
 * « Le club fusée » — place C, « Le balcon du gymnase » (P3: ALL the ANTECEDENTS read; P4: a reading said with its
 * units). Inès waits on the gym's balcony, at 8 m of the same grid; the balcony's level line crosses it. VIVRE: he takes
 * flags from the bucket and plants one on the time axis at each moment the rocket is at her level — a flag under a
 * moment where it is elsewhere is told by ITS height and comes back; « Photos prises » with one flag only is told
 * (« does the line still touch the curve? »). DIRE (the antecedents of 8), VARIER (the gutter at 9 m: once; the antenna
 * at 10 m: never; the club's window at 5 m: his flags again), the CLUB'S REPORT (each reading as a sentence with its
 * units: the second window), ÉCRIRE, the windows `antecedents` then `sens`.
 */
import {
  FLOOR,
  bucketSvg,
  fieldSvg,
  flagSvg,
  gridOf,
  gridSvg,
  heightAt,
  landAt,
  levelSvg,
  mastSvg,
  personSvg,
  rocketSvg,
  traceSvg,
  zeroSvg,
} from '../field';
import { askChoice, beats, carry, clearVerdict, fly, scene } from './common';

const BUCKET = [252, 666];

export default {
  enter(ctx) {
    const T = ctx.story.talk.balcon;
    const S = ctx.place.set;
    const F = S.flight;
    const G = gridOf('ba');
    const h = (t) => heightAt(F, t);
    const times = (y) => Array.from({ length: landAt(F) + 1 }, (_, t) => t).filter((t) => h(t) === y);
    const art = `${fieldSvg(G, { balcony: S.balcony, ines: true })}${gridSvg(G)}${mastSvg(G)}`;
    const sc = scene(ctx, { id: ctx.place.id, art });
    const { sh } = sc;
    const st = {
      trace: null,
      rocket: 0,
      t: 0,
      level: null, // the level line's height
      label: '',
      flags: [], // HIS flags: times on the axis
      planting: false, // the bucket gives flags
      onPlant: null,
      top: false, // the summit ringed (the gutter's single point)
    };
    sh.view.rcState = () => ({ level: st.level, flags: st.flags.slice(), planting: st.planting, trace: st.trace });

    const paint = () => {
      let things = zeroSvg(92, FLOOR, 0.95);
      things += personSvg(222, FLOOR, { name: 'Maya', shirt: '#f08a3a', hair: '#2a2320', s: 0.82 });
      if (st.trace !== null) things += traceSvg(G, F, st.trace);
      if (st.level !== null) things += levelSvg(G, st.level, { label: st.label });
      if (st.top)
        things += `<circle cx="${G.px(F.top)}" cy="${G.py(h(F.top))}" r="12" class="rc-ring-mark" data-rc-top/>`;
      things += st.flags
        .map((t) => flagSvg(G.px(t), FLOOR, { cls: 'is-planted' }).replace('<g ', `<g data-rc-flag="${t}" `))
        .join('');
      things += rocketSvg(G, st.rocket, { chute: st.t > F.top });
      sc.set('things', things);
      sc.set(
        'pieces',
        st.planting ? `${bucketSvg(...BUCKET)}${flagSvg(BUCKET[0], BUCKET[1] - 26, { id: 'new' })}` : '',
      );
    };

    const ticks = Array.from({ length: G.xMax + 1 }, (_, t) => ({ c: [G.px(t), FLOOR], t }));
    carry(ctx, sc, {
      radius: 24,
      piece: (id) =>
        id === 'new' && st.planting
          ? { at: [BUCKET[0], BUCKET[1] - 26], svg: (x, y) => flagSvg(x, y, { id: 'drag' }) }
          : null,
      targets: () => ticks,
      copy: () => true,
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (st.flags.includes(slot.t)) return false;
        if (h(slot.t) !== st.level) {
          ctx.sfx.bad();
          ctx.say(T.flagNot(slot.t, h(slot.t)), 'bad');
          return false;
        }
        st.flags.push(slot.t);
        st.flags.sort((a, b) => a - b);
        ctx.sfx.good();
        ctx.say(st.level === S.balcony ? T.flagOk(slot.t) : T.flagWin(slot.t), 'good');
        paint();
        st.onPlant?.();
        return true;
      },
      click: () => ctx.say(T.flagsHow),
    });

    /** The console of a planting: the question, its how-to, the « done » button. */
    const plantDock = (q, how, label, id, onDone) => {
      const card = ctx.el(`<div class="rc-q k2-q" data-rc-q><p>${ctx.tex(q)}</p><small>${ctx.tex(how)}</small></div>`);
      const go = ctx.button(label, id, 'k2-btn--go');
      sh.setDock(card, go);
      go.onclick = () => {
        ctx.touch?.();
        onDone(go);
      };
    };

    /** He plants flags at the level y; « done » is judged on ALL the antecedents; → `then(first)`. */
    const plant = (y, q, how, label, id, then) => {
      st.level = y;
      st.flags = [];
      st.planting = true;
      paint();
      const want = times(y);
      let tries = 0;
      plantDock(q, how, label, id, (go) => {
        tries += 1;
        clearVerdict(ctx);
        if (tries === 1) ctx.evidence(true, 'antecedents', want.length, st.flags.length);
        const all = want.every((t) => st.flags.includes(t));
        if (!all) {
          ctx.sfx.bad();
          if (st.flags.length) {
            ctx.learn.miss('oneant', {});
            ctx.say(T.doneMissing(st.flags.length), 'bad');
          } else ctx.say(T.doneNone, 'bad');
          return;
        }
        go.disabled = true;
        st.planting = false;
        paint();
        ctx.sfx.great?.();
        if (tries === 1) ctx.learn.ok('antecedents', 'read');
        then(tries === 1);
      });
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFlags, done: k > 0 },
          { text: T.goalWindow, done: k > 1 },
          { text: T.goalReport, done: k > 2 },
        ],
        'Les photos',
      );

    // ── VIVRE: the third launch, then the flags at Inès's level ──
    const vivre = (next) => {
      goals(0);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        st.trace = 0;
        fly(
          ctx,
          F,
          (t, y) => {
            st.trace = t;
            st.t = t;
            st.rocket = y;
            paint();
          },
          () => {
            st.label = `${S.balcony} m — le balcon d’Inès`;
            plant(S.balcony, T.flagsQ, T.flagsHow, T.done, 'ba-done', () => {
              goals(1);
              ctx.say(T.flagsAll, 'good');
              ctx.afterVoice(next, 700);
            });
          },
          { ms: 3600 },
        );
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'ba-dire', list: S.dire, key: 'antecedents', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── VARIER: the gutter (once), the antenna (never) ──
    const gutter = (next) => {
      st.flags = [];
      st.level = S.gutter;
      st.label = `${S.gutter} m — la gouttière`;
      paint();
      ctx.say(T.gutter);
      ctx.afterVoice(() => {
        askChoice(
          ctx,
          sh,
          { q: T.gutterQ, id: 'ba-gutter', list: S.gutterQ, key: 'antecedents', form: 'predict' },
          () => {
            st.top = true;
            paint();
            ctx.say(T.gutterOk, 'good');
            ctx.afterVoice(next, 800);
          },
        );
      }, 300);
    };
    const antenna = (next) => {
      st.top = false;
      st.level = S.antenna;
      st.label = `${S.antenna} m — l’antenne`;
      paint();
      ctx.say(T.antenna);
      ctx.afterVoice(() => {
        askChoice(
          ctx,
          sh,
          { q: T.antennaQ, id: 'ba-antenna', list: S.antennaQ, key: 'antecedents', form: 'predict' },
          () => {
            ctx.say(T.antennaOk, 'good');
            ctx.afterVoice(next, 800);
          },
        );
      }, 300);
    };

    // ── VARIER: the club's window at 5 m — his flags again ──
    const clubWindow = (next) => {
      st.label = `${S.window} m — la fenêtre du club`;
      ctx.say(T.window);
      ctx.afterVoice(() => {
        plant(S.window, T.goalWindow, T.windowHow, T.doneWindow, 'ba-window', () => {
          goals(2);
          ctx.say(T.windowAll, 'good');
          ctx.afterVoice(next, 700);
        });
      }, 300);
    };

    // ── DIRE AVEC LES UNITÉS: the club's report ──
    const report = (next) => {
      st.level = null;
      paint();
      ctx.say(T.report);
      let k = 0;
      const ask = () => {
        const R = S.report[k];
        sc.plate('fact', R.fact, 168, 300, 'rc-plate--sign');
        askChoice(
          ctx,
          sh,
          { q: T.reportQ(R.fact), id: `ba-report-${k}`, list: R.choices, key: 'sens', form: 'explain' },
          () => {
            ctx.say(T.reportOk, 'good');
            k += 1;
            if (k < S.report.length) ctx.afterVoice(ask, 700);
            else
              ctx.afterVoice(() => {
                sc.plate('fact', '');
                goals(3);
                next();
              }, 700);
          },
        );
      };
      ctx.afterVoice(ask, 300);
    };

    const ecrire = () => {
      sh.goals(null);
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('antecedents', 'write');
        ctx.windowOf('antecedents', () => ctx.windowOf('sens', () => ctx.finish()));
      });
    };

    paint();
    beats([vivre, dire, gutter, antenna, clubWindow, report, ecrire]).start();
  },
};
