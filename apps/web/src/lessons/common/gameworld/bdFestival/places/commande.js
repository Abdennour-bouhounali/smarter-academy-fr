/**
 * « Le festival de la BD » — place B, « La commande de l'école » (P2: brackets after a MINUS, then reduce). Mme
 * Garnier's stock is 7x + 4. The school takes its order in a BAG written « −(2x + 3) »: the bag LEAVES the stand.
 * VIVRE: he drags the bag onto the table; its pieces pour out as they were packed (ringed), and he TAPS each one to
 * turn it over — what leaves is taken away, so every piece of the bag changes sign. « Ranger la table »: a blue and a
 * red of the same kind leave together. A piece left unturned is told by HIS count (« tu as retourné 2 pièces sur 5 »),
 * never by the answer. Then the table is read: the cartons left, the albums left, both TYPED (5x + 1). DIRE (a minus
 * before a bracket changes every sign), PRÉVOIR (other orders, some packed with albums owed: the albums left typed
 * before the bag is poured — a miss is told by HIS number, a new order comes), VARIER (Hugo's 5x − 7), ÉCRIRE (a brevet
 * copy), the window `parenthese`.
 */
import {
  BAG_HOME,
  LOOK,
  TABLE,
  bagSvg,
  cancelled,
  exprOf,
  personSvg,
  pileSvg,
  piecesOf,
  tableSvg,
  tentSvg,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, chain, clearVerdict, scene, taps } from './common';

/** « −(2x + 3) » written on a bag. */
const bagLabel = ({ a, b }) => `−(${a === 1 ? '' : a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)})`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.commande;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: tentSvg() });
    const { sh } = sc;
    const st = {
      table: [], // the pieces on the table: { t, s, g: 'bag', in: the sign it was packed with }
      bag: null, // the bag's expression while it waits; null once poured
      flipping: false,
    };
    // what the walk reads (apps/web/e2e/bd-festival.mjs)
    sh.view.bdState = () => ({
      table: exprOf(st.table),
      bag: st.bag,
      flipping: st.flipping,
      bagPieces: st.table.map((p, i) => (p.g === 'bag' ? i : -1)).filter((i) => i >= 0),
      turned: st.table.filter((p) => p.g === 'bag' && p.s !== p.in).length,
    });

    const paint = () => {
      let things = personSvg(400, 466, { name: 'Mme Garnier', ...LOOK['Mme Garnier'], s: 0.8 });
      things += tableSvg();
      things += pileSvg(
        st.table.map((p) => ({ ...p, cls: `${p.cls ?? ''} ${p.g === 'bag' && p.s !== p.in ? 'is-turned' : ''}` })),
        { ids: st.flipping },
      );
      things += zeroSvg(85, 650);
      sc.set('things', things);
      sc.set('pieces', st.bag ? bagSvg(...BAG_HOME, piecesOf(st.bag.a, st.bag.b), bagLabel(st.bag), 'bag') : '');
    };

    /** The stock appears on the table. */
    const stock = (e) => {
      st.table = piecesOf(e.a, e.b);
      paint();
    };
    /** The bag is poured: its pieces land among the stock, packed as they were (cartons with cartons). */
    const pour = (bag) => {
      const out = piecesOf(bag.a, bag.b, { g: 'bag' }).map((p) => ({ ...p, in: p.s }));
      st.table = [
        ...st.table.filter((p) => p.t === 'x'),
        ...out.filter((p) => p.t === 'x'),
        ...st.table.filter((p) => p.t === '1'),
        ...out.filter((p) => p.t === '1'),
      ];
      st.bag = null;
      paint();
    };
    /** The pairs leave the table, one kind after the other. */
    const tidy = (done) => {
      const after = cancelled(st.table);
      chain(
        ctx,
        [
          () => {
            st.table = st.table.map((p) => ({ ...p, cls: 'is-leaving' }));
            ctx.sfx.tap?.();
            paint();
          },
          () => {
            st.table = after;
            ctx.sfx.tap?.();
            paint();
          },
        ],
        700,
        done,
      );
    };

    // ── the carry: the school's bag onto the table ──
    carry(ctx, sc, {
      radius: 220,
      piece: (id) =>
        id === 'bag' && st.bag
          ? { at: BAG_HOME, svg: (x, y) => bagSvg(x, y, piecesOf(st.bag.a, st.bag.b), bagLabel(st.bag)) }
          : null,
      targets: () => [{ c: [(TABLE.x0 + TABLE.x1) / 2, TABLE.top + 30] }],
      drop: () => {
        ctx.touch?.();
        ctx.sfx.tap?.();
        pour(S.order);
        st.flipping = true;
        paint();
        ctx.say(T.poured);
        return true;
      },
    });
    // a tap on a piece of the bag turns it over (a tap on the stock does nothing: it stays)
    taps(ctx, sc, 'pc', (id) => {
      if (!st.flipping) return;
      const p = st.table[Number(id)];
      if (!p) return;
      ctx.touch?.();
      clearVerdict(ctx);
      if (p.g !== 'bag') {
        ctx.say(T.notBag, 'bad');
        return;
      }
      p.s = -p.s;
      ctx.sfx.tap?.();
      paint();
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalBag, done: k > 0 },
          { text: T.goalRead, done: k > 1 },
        ],
        'La commande',
      );

    // ── VIVRE: the bag leaves the stand ──
    const live = (next) => {
      sh.goals(null);
      stock(S.stock);
      st.bag = S.order;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        const card = ctx.el(
          `<div class="bd-q k2-q" data-bd-q><p>${ctx.tex(T.bagQ)}</p><small>${ctx.tex(T.bagHow)}</small></div>`,
        );
        const go = ctx.button(T.tidyBtn, 'co-tidy', 'k2-btn--go');
        sh.setDock(card, go);
        let tries = 0;
        go.onclick = () => {
          if (go.disabled) return;
          ctx.touch?.();
          clearVerdict(ctx);
          if (st.bag) {
            ctx.sfx.bad();
            ctx.say(T.bagFirst, 'bad');
            return;
          }
          tries += 1;
          const bag = st.table.filter((p) => p.g === 'bag');
          const turned = bag.filter((p) => p.s !== p.in).length;
          if (tries === 1) ctx.evidence(true, 'parenthese', bag.length, turned);
          if (turned < bag.length) {
            ctx.sfx.bad();
            const first = bag.filter((p) => p.t === 'x').every((p) => p.s !== p.in);
            if (first && turned > 0) ctx.learn.miss('first', {});
            else if (!turned) ctx.learn.miss('keep', {});
            ctx.say(T.notAll(turned, bag.length), 'bad');
            return;
          }
          go.disabled = true;
          st.flipping = false;
          if (tries === 1) ctx.learn.ok('parenthese', 'choose');
          ctx.say(T.turnedOk);
          tidy(() => ctx.afterVoice(next, 500));
        };
      }, 300);
    };

    // ── the table read: the cartons left, then the albums left ──
    const read = (next) => {
      goals(1);
      const e = exprOf(st.table);
      askNumber(
        ctx,
        sh,
        {
          q: T.cartonsQ,
          small: T.cartonsSmall,
          id: 'co-cartons',
          unit: 'cartons',
          ev: ['parenthese', e.a],
          judge: (v) => (v === e.a ? true : { say: T.countNo(v), family: v === S.stock.a + S.order.a ? 'keep' : null }),
        },
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.albumsQ,
              small: T.albumsSmall,
              id: 'co-albums',
              unit: 'albums',
              judge: (v) =>
                v === e.b ? true : { say: T.countNo(v), family: v === S.stock.b + S.order.b ? 'keep' : null },
            },
            () => {
              goals(2);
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
      askChoice(ctx, sh, { q: T.direQ, id: 'co-dire', list: S.dire, key: 'parenthese', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: other orders; the albums left announced before the bag is poured ──
    const predict = (next) => {
      let k = 0;
      const ask = () => {
        const c = S.predict[k % S.predict.length];
        stock(c.stock);
        st.bag = c.order;
        paint();
        const right = c.stock.b - c.order.b;
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(bagLabel(c.order)),
            small: T.predictSmall,
            id: `co-pred-${k}`,
            unit: 'albums',
            key: 'parenthese',
            form: 'predict',
            ev: ['parenthese', right],
            judge: (v) => {
              if (v === right) return true;
              // the next case waits for the end of HIS miss, said by the kit right after this verdict
              ctx.later(() =>
                ctx.afterVoice(() => {
                  k += 1;
                  ask();
                }, 1200),
              );
              const fam = v === c.stock.b + c.order.b ? 'keep' : null;
              return { say: T.predMiss(v), next: true, family: fam };
            },
          },
          () => {
            const bag = st.bag;
            pour(bag);
            st.table = st.table.map((p) => (p.g === 'bag' ? { ...p, s: -p.s } : p));
            paint();
            tidy(() => {
              ctx.say(T.predOk(right), 'good');
              ctx.afterVoice(next, 800);
            });
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(ask, 300);
    };

    // ── VARIER: Hugo's 5x − 7 ──
    const hugo = (next) => {
      st.table = [];
      st.bag = null;
      paint();
      sc.set('front', personSvg(780, 650, { name: 'Hugo', ...LOOK.Hugo, s: 0.78 }));
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'co-hugo', list: S.hugoWhy, key: 'parenthese', form: 'decide' }, () => {
          ctx.say(T.hugoOk, 'good');
          ctx.afterVoice(() => {
            sc.set('front', '');
            next();
          }, 800);
        });
      }, 400);
    };

    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('parenthese', 'write');
        ctx.windowOf('parenthese', () => ctx.finish());
      });
    };

    paint();
    beats([live, read, dire, predict, hugo, ecrire]).start();
  },
};
