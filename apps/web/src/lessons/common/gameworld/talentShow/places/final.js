/**
 * « La soirée des talents » — place D, « Le grand final » (P4: prove a property of consecutive integers). The seats of
 * a row are numbered one after another; three neighbours add their numbers and Inès announces a multiple of 3 and the
 * middle seat. VIVRE: the seats n, n + 1, n + 2 carry an envelope and 0, 1, 2 cards; he MOVES cards from seat to seat
 * until the three piles are the same (one card each): 3 × (n + 1), he types the 3. DIRE (one letter, reduce, the form
 * that shows the property), PRÉVOIR (real rows: the sum typed before Inès; a new row after a miss), the seat named from
 * the MIDDLE (n − 1, n, n + 1: he lays the +1 card on the red −1 card, they cancel: 3n), two neighbours (2n + 1, odd),
 * ÉCRIRE (a brevet copy), the window `entiers`.
 */
import {
  LOOK,
  SEATS,
  cardSvg,
  envelopeSvg,
  personSvg,
  samePiles,
  seatCardAt,
  seatEnvAt,
  seatSvg,
  theatreSvg,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene, showGesture } from './common';

export default {
  enter(ctx) {
    const T = ctx.story.talk.final;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: theatreSvg() });
    const { sh } = sc;
    const st = {
      seats: S.seated.cards.map((c) => ({ env: 1, cards: c, owed: 0 })),
      labels: ['n', 'n + 1', 'n + 2'],
      mode: '', // 'share' | 'cancel': what answers the hand
      formula: 'n + (n + 1) + (n + 2)',
      onChange: null,
    };
    // what the walk reads (apps/web/e2e/talent-show.mjs)
    sh.view.tsState = () => ({ mode: st.mode, seats: st.seats.map((s) => (s ? { ...s } : null)) });

    const paint = () => {
      let things = '';
      st.seats.forEach((s, i) => {
        if (s) things += seatSvg(i);
      });
      things += personSvg(905, 700, { name: 'Inès', ...LOOK.Inès, s: 0.66 });
      things += zeroSvg(56, 706, 0.94);
      sc.set('things', things);
      let pieces = '';
      st.seats.forEach((s, i) => {
        if (!s) return;
        if (s.env) pieces += envelopeSvg(...seatEnvAt(i), { letter: 'n' });
        if (s.owed) pieces += cardSvg(...seatCardAt(i, 0), { label: '−1', cls: 'is-red', id: '' });
        for (let k = 0; k < s.cards; k++) {
          const live = st.mode === 'share' || (st.mode === 'cancel' && s.cards && i === 2);
          pieces += cardSvg(...seatCardAt(i, k + s.owed), {
            label: st.mode === 'cancel' || st.labels[0] === 'n - 1' ? '+1' : '1',
            id: live ? `card-${i}-${k}` : '',
            cls: live ? 'ts-lift' : '',
          });
        }
      });
      sc.set('pieces', pieces);
      st.seats.forEach((s, i) => sc.plate(`seat${i}`, s ? `$${st.labels[i]}$` : '', SEATS[i][0], 222, 'ts-seatno'));
      sc.plate('formula', st.formula ? `$${st.formula}$` : '', 480, 26, 'ts-formula');
    };

    // ── the carry: a card from one seat onto another (share); the +1 card onto the red −1 card (cancel) ──
    carry(ctx, sc, {
      radius: 120,
      piece: (id) => {
        if (!id.startsWith('card') || !st.mode) return null;
        const [, s, k] = id.split('-').map(Number);
        const seat = st.seats[s];
        if (!seat || k >= seat.cards) return null;
        return {
          at: seatCardAt(s, k + seat.owed),
          svg: (x, y) => cardSvg(x, y, { label: st.mode === 'cancel' ? '+1' : '1' }),
        };
      },
      targets: (id) => {
        const s = Number(id.split('-')[1]);
        if (st.mode === 'cancel') return [{ c: seatCardAt(0, 0), v: 0 }];
        return st.seats.map((seat, t) => ({ c: SEATS[t], v: t })).filter((x) => x.v !== s && st.seats[x.v]);
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        const s = Number(id.split('-')[1]);
        st.seats[s].cards -= 1;
        if (st.mode === 'cancel') st.seats[slot.v].owed -= 1;
        else st.seats[slot.v].cards += 1;
        paint();
        ctx.later(() => st.onChange?.(), 300);
        return true;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalShare, done: k > 0 },
          { text: T.goalRead, done: k > 1 },
        ],
        'Le grand final',
      );

    // ── VIVRE: three equal piles, then « 3 times n + 1 » ──
    const share = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        st.mode = 'share';
        paint();
        ctx.say(T.share);
        showGesture(ctx, sh, T.shareQ, T.shareHow);
        st.onChange = () => {
          if (!samePiles(st.seats.map((s) => s.cards))) return;
          st.onChange = null;
          st.mode = '';
          goals(1);
          paint();
          ctx.say(T.shareOk, 'good');
          ctx.afterVoice(() => {
            askNumber(
              ctx,
              sh,
              {
                q: T.timesQ,
                small: T.timesSmall,
                id: 'fi-times',
                key: 'entiers',
                form: 'choose',
                ev: ['entiers', 3],
                judge: (v) => (v === 3 ? true : { say: T.timesNo(v), family: 'sign' }),
              },
              () => {
                goals(2);
                st.formula = 'n + (n + 1) + (n + 2) = 3(n + 1)';
                paint();
                ctx.say(T.read, 'good');
                ctx.afterVoice(next, 800);
              },
            );
          }, 300);
        };
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'fi-dire', list: S.dire, key: 'entiers', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: real rows; the sum typed before Inès says it ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const { a } = S.predict[k % S.predict.length];
        st.seats = [0, 1, 2].map(() => ({ env: 0, cards: 0, owed: 0 }));
        st.labels = [a, a + 1, a + 2].map(String);
        st.formula = `${a} + ${a + 1} + ${a + 2}`;
        paint();
        const right = 3 * (a + 1);
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(a),
            small: T.predictSmall,
            id: `fi-pred-${k}`,
            key: 'entiers',
            form: 'predict',
            ev: ['entiers', right],
            judge: (v) => {
              if (v === right) return true;
              ctx.later(() =>
                ctx.afterVoice(() => {
                  k += 1;
                  deal();
                }, 1200),
              );
              return { say: T.predMiss(v), next: true, family: v === 3 * a + 1 ? 'sign' : null };
            },
          },
          () => {
            st.formula = `${a} + ${a + 1} + ${a + 2} = 3 \\times ${a + 1} = ${right}`;
            paint();
            ctx.say(T.predOk(right), 'good');
            ctx.afterVoice(next, 900);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── the seat named from the middle: the +1 card cancels the red −1 card ──
    const middle = (next) => {
      const [m0, , m2] = S.seated.middle;
      st.seats = S.seated.middle.map((c) => ({ env: 1, cards: Math.max(c, 0), owed: Math.max(-c, 0) }));
      st.labels = ['n - 1', 'n', 'n + 1'];
      st.formula = '(n - 1) + n + (n + 1)';
      st.mode = 'cancel';
      paint();
      ctx.say(T.middle);
      showGesture(ctx, sh, T.middleQ, T.middleHow);
      st.onChange = () => {
        if (st.seats[0].owed || st.seats[2].cards) return;
        st.onChange = null;
        st.mode = '';
        paint();
        ctx.sfx.whoosh?.();
        askChoice(
          ctx,
          sh,
          { q: T.middleSumQ, id: 'fi-middle', list: S.middleSum, key: 'entiers', form: 'vary' },
          () => {
            st.formula = `(n ${m0 < 0 ? '-' : '+'} 1) + n + (n + ${m2}) = 3n`;
            paint();
            ctx.say(T.middleOk, 'good');
            ctx.afterVoice(next, 800);
          },
        );
      };
    };

    // ── two neighbours only: 2n + 1, odd ──
    const pair = (next) => {
      st.seats = [{ env: 1, cards: 0, owed: 0 }, { env: 1, cards: 1, owed: 0 }, null];
      st.labels = ['n', 'n + 1', ''];
      st.formula = 'n + (n + 1)';
      paint();
      ctx.say(T.pair);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.pairQ, id: 'fi-pair', list: S.pair, key: 'entiers', form: 'decide' }, () => {
          st.formula = 'n + (n + 1) = 2n + 1';
          paint();
          ctx.say(T.pairOk, 'good');
          ctx.afterVoice(next, 800);
        });
      }, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('entiers', 'write');
        ctx.windowOf('entiers', () => ctx.finish());
      });
    };

    paint();
    beats([share, dire, predict, middle, pair, ecrire]).start();
  },
};
