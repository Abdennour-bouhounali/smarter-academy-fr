/**
 * « La soirée des talents » — place A, « Les coulisses » (P1: translate a programme of calculation). A spectator's
 * secret number is sealed in an envelope: x. VIVRE: Inès's trick followed with the pieces — he PUTS cards from the pack
 * on the tray (add 5); he COPIES what « the result » is onto the free place (the whole tray: 2(x + 5); the envelope
 * alone is told as HIS table, 2x + 5); he gives the cards back to the pack (take 10); he gives one of the two equal
 * trays to Inès's hat (divide by 2): the envelope is left alone. After each step he chooses what the table shows.
 * DIRE (each step on the whole result), PRÉVOIR (other tricks: their expression chosen), VARIER (Tom's programme with
 * a number, typed), ÉCRIRE (a brevet copy), the window `machine`.
 */
import {
  DECK,
  HAT,
  LOOK,
  cardSvg,
  deckSvg,
  envAt,
  envelopeSvg,
  fanAt,
  fanSvg,
  hatSvg,
  personSvg,
  slotSvg,
  theatreSvg,
  trayCentre,
  trayGhostSvg,
  traySvg,
  traysOf,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene, showGesture } from './common';

/** What the table shows after each step, written on the formula line. */
const SHOWN = ['x', 'x + 5', '2(x + 5) = 2x + 10', '2x', 'x'];

export default {
  enter(ctx) {
    const T = ctx.story.talk.coulisses;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: theatreSvg() });
    const { sh } = sc;
    const st = {
      trays: [{ env: 1, cards: 0 }, null],
      phase: '', // 'add' | 'times' | 'take' | 'split': what answers the hand
      lock: false, // a told mistake is being undone
      shown: 0, // the formula line: SHOWN[shown]
      opened: false, // the envelope opened at the end: the secret number
      onChange: null,
    };
    // what the walk reads (apps/web/e2e/talent-show.mjs)
    sh.view.tsState = () => ({
      phase: st.phase,
      trays: st.trays.map((t) => (t ? { ...t } : null)),
      table: traysOf(st.trays.filter(Boolean)),
    });

    const paint = () => {
      let things = `<rect x="80" y="430" width="640" height="16" rx="6" fill="#dcc8ad"/>
        <path d="M120 446v150M680 446v150" stroke="#cdb594" stroke-width="10"/>`;
      things += deckSvg(false) + hatSvg();
      things += personSvg(900, 690, { name: 'Inès', ...LOOK.Inès, s: 0.72 });
      things += zeroSvg(56, 704, 1);
      if (st.opened) things += envelopeSvg(...envAt(0), { letter: '7', cls: 'is-open' });
      sc.set('things', things);
      let pieces = '';
      if (st.phase === 'add') pieces += deckSvg(true);
      st.trays.forEach((t, i) => {
        if (!t) {
          if (i === 1 && st.phase === 'times') pieces += slotSvg(1);
          return;
        }
        if (st.opened && i === 0) return;
        const live =
          st.lock || !st.phase
            ? ''
            : st.phase === 'times' && i === 0
              ? 'tray env'
              : st.phase === 'take' || (st.phase === 'add' && i === 0)
                ? 'pile'
                : st.phase === 'split'
                  ? 'tray'
                  : '';
        pieces += traySvg(i, { ...t, live });
      });
      sc.set('pieces', pieces);
      sc.plate('formula', `$${SHOWN[st.shown]}$`, 480, 26, 'ts-formula');
    };

    // ── the carry: a card from the pack, the tray or its envelope copied, a fan given back, a tray to the hat ──
    carry(ctx, sc, {
      radius: 140,
      copy: (id) => id === 'deck' || (st.phase === 'times' && (id === 'tray-0' || id === 'env-0')),
      piece: (id) => {
        if (st.lock) return null;
        if (id === 'deck' && st.phase === 'add') return { at: DECK, svg: (x, y) => cardSvg(x, y) };
        const i = Number(id.split('-')[1]);
        const t = st.trays[i];
        if (!t) return null;
        if (id.startsWith('env') && st.phase === 'times') return { at: envAt(i), svg: (x, y) => envelopeSvg(x, y) };
        if (id.startsWith('tray') && (st.phase === 'times' || st.phase === 'split'))
          return { at: trayCentre(i), svg: (x, y) => trayGhostSvg(x, y) };
        if (id.startsWith('pile') && t.cards && (st.phase === 'take' || st.phase === 'add'))
          return { at: fanAt(i), svg: (x, y) => fanSvg(x, y, t.cards) };
        return null;
      },
      targets: (id) => {
        if (id === 'deck') return [{ c: trayCentre(0) }];
        if (id.startsWith('pile')) return [{ c: DECK }];
        if (st.phase === 'split') return [{ c: HAT }];
        return [{ c: trayCentre(1) }];
      },
      drop: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        if (id === 'deck') {
          if (st.trays[0].cards >= 9) return false;
          st.trays[0].cards += 1;
        } else if (id.startsWith('pile')) st.trays[Number(id.split('-')[1])].cards = 0;
        else if (id === 'tray-0' && st.phase === 'times') st.trays[1] = { ...st.trays[0] };
        else if (id === 'env-0') st.trays[1] = { env: 1, cards: 0 };
        else if (st.phase === 'split') st.trays[Number(id.split('-')[1])] = null;
        paint();
        ctx.later(() => st.onChange?.(id), 300);
        return true;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalAdd, done: k > 0 },
          { text: T.goalRead, done: k > 1 },
        ],
        'Les coulisses',
      );

    /** What the table shows now, chosen; then the formula line moves on. */
    const read = (k, next) =>
      askChoice(ctx, sh, { q: T.exprQ, id: `co-step-${k}`, list: S.steps[k], key: 'machine', form: 'choose' }, () => {
        st.shown = k + 1;
        paint();
        ctx.say(T.stepOk, 'good');
        ctx.afterVoice(next, 400);
      });

    // ── VIVRE: the programme followed with the pieces, each step written ──
    const add = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.trick);
        ctx.afterVoice(() => {
          goals(0);
          st.phase = 'add';
          paint();
          ctx.say(T.add);
          const go = ctx.button(T.doneBtn, 'co-add-done', 'k2-btn--go');
          sh.setDock(
            ctx.el(
              `<div class="ts-q k2-q" data-ts-q><p>${ctx.tex(T.addQ)}</p><small>${ctx.tex(T.addHow)}</small></div>`,
            ),
            go,
          );
          let tries = 0;
          go.onclick = () => {
            if (go.disabled) return;
            ctx.touch?.();
            tries += 1;
            const n = st.trays[0].cards;
            if (n !== S.trick.add) {
              ctx.sfx.bad();
              ctx.learn.miss('sign', {});
              ctx.say(T.addNo(n), 'bad');
              return;
            }
            go.disabled = true;
            st.phase = '';
            paint();
            ctx.sfx.good();
            ctx.evidence(true, 'machine', S.trick.add, n);
            if (tries === 1) ctx.learn.ok('machine', 'choose');
            read(0, next);
          };
        }, 300);
      }, 300);
    };

    const times = (next) => {
      st.phase = 'times';
      paint();
      ctx.say(T.times);
      showGesture(ctx, sh, T.timesQ, T.timesHow);
      st.onChange = (id) => {
        if (id === 'env-0') {
          // HIS table, told by what it shows; then the copy leaves and he tries again
          st.lock = true;
          paint();
          ctx.sfx.bad();
          ctx.learn.miss('bracket', {});
          ctx.say(T.timesEnv, 'bad');
          ctx.afterVoice(() => {
            st.trays[1] = null;
            st.lock = false;
            paint();
          }, 600);
          return;
        }
        st.onChange = null;
        st.phase = '';
        paint();
        read(1, next);
      };
    };

    const take = (next) => {
      st.phase = 'take';
      paint();
      ctx.say(T.take);
      showGesture(ctx, sh, T.takeQ, T.takeHow);
      st.onChange = () => {
        if (st.trays.some((t) => t && t.cards)) return;
        st.onChange = null;
        st.phase = '';
        paint();
        read(2, next);
      };
    };

    const split = (next) => {
      st.phase = 'split';
      paint();
      ctx.say(T.split);
      showGesture(ctx, sh, T.splitQ, T.splitHow);
      st.onChange = () => {
        st.onChange = null;
        st.phase = '';
        // the tray left on the table slides to the first place
        st.trays = [st.trays.find(Boolean), null];
        paint();
        read(3, () => {
          goals(2);
          st.opened = true;
          paint();
          ctx.sfx.whoosh?.();
          ctx.say(T.open, 'good');
          ctx.afterVoice(next, 700);
        });
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'co-dire', list: S.dire, key: 'machine', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: other tricks, read only: each one's expression chosen ──
    const predict = (next) => {
      ctx.say(T.predict);
      const one = (k) => {
        if (k >= S.predict.length) return next();
        const c = S.predict[k];
        askChoice(ctx, sh, { q: c.ask, id: `co-pred-${k}`, list: c.list, key: 'machine', form: 'predict' }, () => {
          ctx.say(T.predOk, 'good');
          ctx.afterVoice(() => one(k + 1), 500);
        });
      };
      ctx.afterVoice(() => one(0), 300);
    };

    // ── VARIER: Tom's programme with a number ──
    const tryIt = (next) => {
      const { add: a, times: m, at } = S.tryIt;
      const right = (at + a) * m;
      sc.set('front', personSvg(700, 690, { name: 'Tom', ...LOOK.Tom, s: 0.72 }));
      ctx.say(T.tryIt);
      ctx.afterVoice(() => {
        askNumber(
          ctx,
          sh,
          {
            q: T.tryQ,
            small: T.trySmall,
            id: 'co-try',
            key: 'machine',
            form: 'vary',
            ev: ['machine', right],
            judge: (v) => (v === right ? true : { say: T.tryNo(v), family: v === at + a * m ? 'bracket' : 'order' }),
          },
          () => {
            ctx.say(T.tryOk, 'good');
            ctx.afterVoice(() => {
              sc.set('front', '');
              next();
            }, 800);
          },
        );
      }, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('machine', 'write');
        ctx.windowOf('machine', () => ctx.finish());
      });
    };

    paint();
    beats([add, times, take, split, dire, predict, tryIt, ecrire]).start();
  },
};
