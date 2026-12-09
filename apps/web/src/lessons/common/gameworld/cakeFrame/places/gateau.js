/**
 * « Le cadre extensible » — place A, « Le gâteau » (P2 then P1: the identity (a + b)(c + d) PROVED by two simple
 * distributivities, then its four products). Mme Petit's frame holds a sheet cake (x + 3) by (x + 2) for two tables.
 * VIVRE: he carries the knife onto a JOINT of the frame — either one: the cake is two strips, and he picks how they are
 * written (HIS cut: x(x + 2) + 3(x + 2), or x(x + 3) + 2(x + 3) — a simple distributivity); then the knife on the
 * other joint: four pieces. He carries the four label cards onto the pieces (x², 3x, 2x, 6): a card on the wrong piece
 * is told by the piece's own sides and glides back. Then the cake is read: x² + 5x + 6, the 5 and the 6 TYPED. DIRE
 * (each term of the first times each term of the second), PRÉVOIR (other frames: the number of x typed before the
 * knife passes — a miss is told by HIS number, a new frame comes), VARIER (Hugo's x² + 6), ÉCRIRE (a brevet copy), the
 * windows `preuve` then `quatre-produits`.
 */
import {
  CAKE,
  CARD_HOME,
  KNIFE_HOME,
  LOOK,
  U,
  XU,
  bakerySvg,
  cakeParts,
  cakeSvg,
  cardSvg,
  frameSvg,
  jointAt,
  knifeSvg,
  personSvg,
  pieceText,
  productOf,
  sumTex,
  worktopSvg,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene } from './common';

const ALL4 = ['TL', 'TR', 'BL', 'BR'];

export default {
  enter(ctx) {
    const T = ctx.story.talk.gateau;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: bakerySvg() });
    const { sh } = sc;
    const st = {
      p: S.cake.p,
      q: S.cake.q,
      cut: {}, // { v, h }: the joints he has cut
      first: null, // 'v' | 'h': his first cut
      knife: false, // the knife lies on the worktop
      cards: null, // [{ id, text, on: piece id | null }]
      labels: {}, // piece id → the card laid on it
      onCut: null,
      onCards: null,
    };
    // what the walk reads (apps/web/e2e/cake-frame.mjs)
    sh.view.ckState = () => ({
      cut: { ...st.cut },
      first: st.first,
      labels: { ...st.labels },
      cards: st.cards?.map((c) => ({ id: c.id, text: c.text, on: c.on })) ?? null,
      knife: st.knife,
      p: st.p,
      q: st.q,
    });

    const paint = () => {
      const w = XU + st.p * U;
      const h = XU + st.q * U;
      let things = worktopSvg(CAKE.x0 - 70, CAKE.y0 - 70, w + 110, h + 110);
      things += frameSvg(st.p, st.q);
      things += cakeSvg(st.p, st.q, { cut: st.cut, labels: st.labels });
      things += personSvg(600, 664, { name: 'Mme Petit', ...LOOK['Mme Petit'], s: 0.8 });
      things += zeroSvg(70, 690, 0.95);
      sc.set('things', things);
      let pieces = st.knife ? knifeSvg(...KNIFE_HOME, 'knife') : '';
      if (st.cards)
        st.cards.forEach((c, i) => {
          if (!c.on) pieces += cardSvg(...CARD_HOME(i), c.text, c.id);
        });
      sc.set('pieces', pieces);
    };

    // ── the carry: the knife onto a joint; a label card onto a piece ──
    carry(ctx, sc, {
      radius: 120,
      piece: (id) => {
        if (id === 'knife') return st.knife ? { at: KNIFE_HOME, svg: (x, y) => knifeSvg(x, y) } : null;
        const k = st.cards?.findIndex((c) => c.id === id && !c.on) ?? -1;
        if (k < 0) return null;
        return { at: CARD_HOME(k), svg: (x, y) => cardSvg(x, y, st.cards[k].text) };
      },
      targets: (id) => {
        if (id === 'knife') return ['v', 'h'].filter((j) => !st.cut[j]).map((j) => ({ c: jointAt(st.p, st.q, j), j }));
        return cakeParts(st.p, st.q, st.cut)
          .filter((part) => ALL4.includes(part.id) && !st.labels[part.id])
          .map((part) => ({ c: part.c, piece: part.id }));
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'knife') {
          st.cut[slot.j] = true;
          st.first ??= slot.j;
          ctx.sfx.tap?.();
          st.knife = false;
          paint();
          ctx.later(() => st.onCut?.(slot.j), 350);
          return true;
        }
        const card = st.cards.find((c) => c.id === id);
        if (pieceText(st.p, st.q, slot.piece) !== card.text) {
          const sides = {
            TL: ['x', 'x'],
            TR: ['x', String(st.p)],
            BL: [String(st.q), 'x'],
            BR: [String(st.q), String(st.p)],
          }[slot.piece];
          ctx.sfx.bad();
          ctx.learn.miss('cross', {});
          ctx.say(T.cardNo(card.text, sides[0], sides[1]), 'bad');
          return false;
        }
        card.on = slot.piece;
        st.labels[slot.piece] = card.text;
        ctx.sfx.tap?.();
        paint();
        if (st.cards.every((c) => c.on)) ctx.later(() => st.onCards?.(), 400);
        return true;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCut, done: k > 0 },
          { text: T.goalCards, done: k > 1 },
          { text: T.goalRead, done: k > 2 },
        ],
        'Le gâteau',
      );
    const ask = (q, how) =>
      ctx.el(`<div class="ck-q k2-q" data-ck-q><p>${ctx.tex(q)}</p><small>${ctx.tex(how)}</small></div>`);

    // ── VIVRE 1: one cut — two strips, written by HIS cut (a simple distributivity) ──
    const cut1 = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        st.knife = true;
        paint();
        ctx.say(T.cut);
        sh.setDock(ask(T.cutQ, T.cutHow));
        st.onCut = (j) => {
          st.onCut = null;
          const list = j === 'v' ? S.stripsV : S.stripsH;
          ctx.say(T.strips);
          ctx.afterVoice(() => {
            askChoice(ctx, sh, { q: T.stripsQ, id: 'ga-strips', list, key: 'preuve', form: 'explain' }, () => {
              ctx.say(T.stripsOk(list[0].text), 'good');
              ctx.afterVoice(next, 700);
            });
          }, 300);
        };
      }, 300);
    };

    // ── VIVRE 2: the other cut — four pieces; the four cards laid ──
    const cut2 = (next) => {
      ctx.say(T.cut2);
      st.knife = true;
      paint();
      sh.setDock(ask(T.cut2Q, T.cutHow));
      st.onCut = () => {
        st.onCut = null;
        goals(1);
        st.cards = ctx
          .shuffle([...ALL4])
          .map((id, i) => ({ id: `card${i}`, text: pieceText(st.p, st.q, id), on: null }));
        paint();
        ctx.say(T.cards);
        sh.setDock(ask(T.cardsQ, T.cardsHow));
        st.onCards = () => {
          st.onCards = null;
          goals(2);
          ctx.say(T.cardsOk, 'good');
          ctx.afterVoice(next, 600);
        };
      };
    };

    // ── the cake read: x² + 5x + 6 ──
    const read = (next) => {
      const e = productOf(st.p, st.q);
      ctx.say(T.read);
      askNumber(
        ctx,
        sh,
        {
          q: T.a1Q,
          small: T.a1Small,
          id: 'ga-a1',
          ev: ['quatre-produits', e.a1],
          judge: (v) =>
            v === e.a1
              ? true
              : {
                  say: T.a1No(v),
                  family: v === e.a0 ? 'product' : v === st.p || v === st.q ? 'cross' : null,
                },
        },
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.a0Q,
              small: T.a0Small,
              id: 'ga-a0',
              judge: (v) => (v === e.a0 ? true : { say: T.a0No(v), family: v === e.a1 ? 'product' : null }),
            },
            (_, first) => {
              if (first) ctx.learn.ok('quatre-produits', 'choose');
              goals(3);
              ctx.say(T.readOk, 'good');
              ctx.afterVoice(next, 700);
            },
          ),
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'ga-dire', list: S.dire, key: 'quatre-produits', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: other frames; the number of x typed before the knife passes ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.p = c.p;
        st.q = c.q;
        st.cut = {};
        st.labels = {};
        st.cards = null;
        paint();
        const e = productOf(c.p, c.q);
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(`(${sumTex(c.p)})(${sumTex(c.q)})`),
            small: T.predictSmall,
            id: `ga-pred-${k}`,
            key: 'quatre-produits',
            form: 'predict',
            ev: ['quatre-produits', e.a1],
            judge: (v) => {
              if (v === e.a1) return true;
              // the next frame waits for the end of HIS miss, said by the kit right after this verdict
              ctx.later(() =>
                ctx.afterVoice(() => {
                  k += 1;
                  deal();
                }, 1200),
              );
              return { say: T.predMiss(v), next: true, family: v === e.a0 ? 'product' : 'cross' };
            },
          },
          () => {
            st.cut = { v: true, h: true };
            for (const id of ALL4) st.labels[id] = pieceText(c.p, c.q, id);
            ctx.sfx.tap?.();
            paint();
            ctx.say(T.predOk(e.a1), 'good');
            ctx.afterVoice(next, 900);
          },
        );
      };
      sh.goals(null);
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: Hugo's x² + 6 ──
    const hugo = (next) => {
      st.p = S.cake.p;
      st.q = S.cake.q;
      st.cut = { v: true, h: true };
      st.labels = { TL: 'x²', BR: String(st.p * st.q) };
      paint();
      sc.set('front', personSvg(720, 664, { name: 'Hugo', ...LOOK.Hugo, s: 0.78 }));
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(
          ctx,
          sh,
          { q: T.hugoQ, id: 'ga-hugo', list: S.hugoWhy, key: 'quatre-produits', form: 'decide' },
          () => {
            st.labels = Object.fromEntries(ALL4.map((id) => [id, pieceText(st.p, st.q, id)]));
            paint();
            ctx.say(T.hugoOk, 'good');
            ctx.afterVoice(() => {
              sc.set('front', '');
              next();
            }, 800);
          },
        );
      }, 400);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('quatre-produits', 'write');
        ctx.windowOf('preuve', () => ctx.windowOf('quatre-produits', () => ctx.finish()));
      });
    };

    paint();
    beats([cut1, cut2, read, dire, predict, hugo, ecrire]).start();
  },
};
