/**
 * « La soirée des talents » — place C, « Le défi de Léa » (P3: refute a general claim with a counter-example). Léa
 * says her trick always works: « pour tout nombre x, x² + 10 et 7x donnent le même résultat ». VIVRE: he FEEDS number
 * cards into the hopper of her two machines — 2 (14 and 14), 5 (35 and 35), then a number of his own: a number where
 * they agree is told by its values (« cela ne prouve rien »), ONE number where they differ refutes her. DIRE (one
 * counter-example is enough), the proof question (two examples prove nothing), VARIER (Tom's 2x and x + 7, refuted
 * with a card of his choice; Nina's 2(x + 3) and 2x + 6, which no card separates: develop), ÉCRIRE (a brevet copy),
 * the window `contre-exemple`.
 */
import {
  HOPPER,
  LOOK,
  STRIP,
  cardSvg,
  hopperSvg,
  machineSvg,
  personSvg,
  polyTex,
  screenAt,
  theatreSvg,
  valueAt,
  zeroSvg,
} from '../field';
import { askChoice, beats, carry, clearVerdict, scene, showGesture } from './common';

const minus = (v) => String(v).replace('-', '−');

export default {
  enter(ctx) {
    const T = ctx.story.talk.defi;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: theatreSvg() });
    const { sh } = sc;
    const st = {
      claim: S.lea, // the two machines' expressions { a, b }
      live: [], // the card values that answer the hand
      fed: null, // the number in the machines now
      who: 'Léa',
      names: null, // the machines' labels when they are not the reduced expressions
      onFed: null,
    };
    // what the walk reads (apps/web/e2e/talent-show.mjs)
    sh.view.tsState = () => ({ live: [...st.live], fed: st.fed, who: st.who });

    const paint = () => {
      const res = st.fed === null ? null : [valueAt(st.claim.a, st.fed), valueAt(st.claim.b, st.fed)];
      const lit = res ? (res[0] === res[1] ? 'is-same' : 'is-diff') : '';
      let things = hopperSvg() + machineSvg(0, lit) + machineSvg(1, lit);
      things += personSvg(905, 690, { name: st.who, ...LOOK[st.who], s: 0.72 });
      things += zeroSvg(56, 704, 1);
      sc.set('things', things);
      let pieces = '';
      for (const c of STRIP)
        pieces += cardSvg(...c.at, {
          label: String(c.v),
          id: st.live.includes(c.v) ? `num-${c.v}` : '',
          cls: `is-num${st.live.includes(c.v) ? ' ts-lift' : ' is-off'}`,
        });
      if (st.fed !== null) pieces += cardSvg(HOPPER[0], HOPPER[1] - 8, { label: String(st.fed), cls: 'is-num' });
      sc.set('pieces', pieces);
      const [na, nb] = st.names ?? [polyTex(st.claim.a), polyTex(st.claim.b)];
      sc.plate('ma', `$${na}$`, 250, 212, 'ts-machinename');
      sc.plate('mb', `$${nb}$`, 710, 212, 'ts-machinename');
      sc.plate('ra', res ? `$${minus(res[0])}$` : '', ...screenAt(0), 'ts-result');
      sc.plate('rb', res ? `$${minus(res[1])}$` : '', ...screenAt(1), 'ts-result');
      sc.plate('formula', `$${na} \\overset{?}{=} ${nb}$`, 480, 26, 'ts-formula');
    };

    // ── the carry: a number card into the hopper ──
    carry(ctx, sc, {
      radius: 130,
      piece: (id) => {
        const v = Number(id.slice(4));
        if (!id.startsWith('num') || !st.live.includes(v)) return null;
        return {
          at: STRIP[v].at,
          svg: (x, y) => cardSvg(x, y, { label: String(v), cls: 'is-num' }),
        };
      },
      targets: () => [{ c: HOPPER }],
      drop: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        st.fed = Number(id.slice(4));
        paint();
        ctx.later(() => st.onFed?.(st.fed), 450);
        return true;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalShow, done: k > 0 },
          { text: T.goalFind, done: k > 1 },
        ],
        'Le défi de Léa',
      );

    /** A card of his choice until the two machines differ: `done(v)`; an agreeing card is told by its values. */
    const hunt = (key, done) => {
      st.live = STRIP.map((c) => c.v);
      paint();
      let tries = 0;
      st.onFed = (v) => {
        tries += 1;
        const a = valueAt(st.claim.a, v);
        const b = valueAt(st.claim.b, v);
        if (a === b) {
          ctx.sfx.bad();
          ctx.learn.miss('example', {});
          ctx.say(T.agree(v, minus(a)), 'bad');
          return;
        }
        st.onFed = null;
        st.live = [];
        paint();
        ctx.sfx.good();
        if (tries === 1) ctx.learn.ok(key, 'choose');
        done(v, a, b);
      };
    };

    // ── VIVRE: Léa's numbers, then his own counter-example ──
    const live = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        const [two, five] = S.lea.shown;
        st.live = [two];
        paint();
        ctx.say(T.show);
        showGesture(ctx, sh, T.showQ, T.showHow);
        st.onFed = () => {
          st.live = [five];
          paint();
          ctx.say(T.five);
          showGesture(ctx, sh, T.fiveQ, T.showHow);
          st.onFed = () => {
            goals(1);
            ctx.say(T.find);
            showGesture(ctx, sh, T.findQ, T.findHow);
            hunt('contre-exemple', (v, a, b) => {
              ctx.evidence(true, 'contre-exemple', 'differ', a === b ? 'same' : 'differ');
              goals(2);
              ctx.say(T.found, 'good');
              ctx.afterVoice(next, 700);
            });
          };
        };
      }, 300);
    };

    // ── DIRE, then: had Léa proved her trick? ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'de-dire', list: S.dire, key: 'contre-exemple', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(
          () =>
            askChoice(
              ctx,
              sh,
              { q: T.proofQ, id: 'de-proof', list: S.proof, key: 'contre-exemple', form: 'decide' },
              () => {
                ctx.say(T.proofOk, 'good');
                ctx.afterVoice(next, 700);
              },
            ),
          400,
        );
      });
    };

    // ── VARIER: Tom's claim, refuted with a card of his choice ──
    const tom = (next) => {
      Object.assign(st, { claim: S.tom, fed: null, who: 'Tom' });
      paint();
      ctx.say(T.tom);
      ctx.afterVoice(() => {
        showGesture(ctx, sh, T.tomQ, T.tomHow);
        hunt('contre-exemple', () => {
          ctx.say(T.tomOk, 'good');
          ctx.afterVoice(next, 700);
        });
      }, 300);
    };

    // ── VARIER: Nina's claim, which no card separates ──
    const nina = (next) => {
      Object.assign(st, {
        claim: { a: { a1: 2, a0: 6 }, b: { a1: 2, a0: 6 } },
        names: ['2(x + 3)', '2x + 6'],
        fed: null,
        who: 'Nina',
        live: [],
      });
      paint();
      ctx.say(T.nina);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.ninaQ, id: 'de-nina', list: S.nina, key: 'contre-exemple', form: 'vary' }, () => {
          ctx.say(T.ninaOk, 'good');
          ctx.afterVoice(next, 800);
        });
      }, 300);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('contre-exemple', 'write');
        ctx.windowOf('contre-exemple', () => ctx.finish());
      });
    };

    paint();
    beats([live, dire, tom, nina, ecrire]).start();
  },
};
