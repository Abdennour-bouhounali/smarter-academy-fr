/**
 * « Une semaine à la neige » — place A, « La location » (P1: the ANTECEDENT BY AN EQUATION). Camille's till prices a
 * rental f(x) = 7x + 4. VIVRE: the till runs forwards once (3 days → 25 €); then a receipt of 46 € comes back without its
 * days: he lays COPIES of tiles (− 4, ÷ 7, + 4, × 7) in the two slots of the RETURN track — each slot under the step it
 * undoes — and sends the receipt back; HIS days are priced by the till (« 2,57 days cost 22 € »), until the receipt
 * comes back whole (6 days → 46 €). DIRE (the antecedent is the solution of 7x + 4 = 46), the equation solved line by
 * line (TYPED), PRÉVOIR (other receipts: his days typed, the till prices them, a new receipt dealt), a FALSE receipt of
 * 30 € (no whole number of days), VARIER (Hugo's 46 ÷ 7: the insurance forgotten), ÉCRIRE (a brevet copy), the window
 * `remonter`.
 */
import {
  priceOf,
  runBack,
  shopSvg,
  slotAt,
  ticketSvg,
  tileSvg,
  tillSvg,
  trayAt,
  about,
  personSvg,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, chain, clearVerdict, scene } from './common';

const near = (a, b) => Math.abs(a - b) < 1e-9;

export default {
  enter(ctx) {
    const T = ctx.story.talk.location;
    const S = ctx.place.set;
    const F = S.fn;
    const f = (x) => priceOf(F, x);
    const sc = scene(ctx, { id: ctx.place.id, art: shopSvg() });
    const { sh } = sc;
    const st = {
      fwd: { x: null, mid: null, out: null, lit: -1 },
      back: { amount: null, slots: [null, null], mid: null, out: null, lit: 0, ok: null },
      tray: false,
      ticket: null, // the receipt on the counter
      people: 'camille',
      runs: 0,
    };
    // what the walk reads (apps/web/e2e/snow-week.mjs)
    sh.view.swState = () => ({
      fwd: { ...st.fwd },
      back: { ...st.back, slots: st.back.slots.map((t) => t?.id ?? null) },
      tray: st.tray,
      ticket: st.ticket,
    });

    const paint = () => {
      let things = tillSvg(F, st.fwd, st.back);
      things += zeroSvg(66, 606, 1);
      if (st.people === 'camille')
        things += personSvg(898, 610, { name: 'Camille', shirt: '#e0405e', hair: '#2a2320', s: 0.78 });
      if (st.people === 'hugo')
        things += personSvg(898, 610, { name: 'Hugo', shirt: '#5aa7d8', hair: '#6b4426', s: 0.78 });
      if (st.ticket !== null) things += ticketSvg(790, 536, st.ticket);
      sc.set('things', things);
      sc.set('pieces', st.tray ? S.tiles.map((t, i) => tileSvg(...trayAt(i), t, { id: t.id })).join('') : '');
    };
    sc.plate('formula', '$f(x) = 7x + 4$', 600, 104, 'sw-plate--sign');
    const sheet = (html) => sc.plate('sheet', html, 430, 662, 'sw-plate--sheet');

    // ── the carry: a COPY of a tile laid in a slot of the return track ──
    const tileOf = (id) => S.tiles.find((t) => t.id === id);
    const lay = (i, t) => {
      st.back.slots[i] = t;
      st.back.mid = null;
      st.back.out = null;
      st.back.ok = null;
      st.back.lit = 0;
      ctx.sfx.tap?.();
      paint();
    };
    carry(ctx, sc, {
      radius: 70,
      copy: () => true,
      piece: (id) => {
        const i = S.tiles.findIndex((t) => t.id === id);
        if (!st.tray || i < 0) return null;
        return { at: trayAt(i), svg: (x, y) => tileSvg(x, y, S.tiles[i]) };
      },
      targets: () => [0, 1].map((i) => ({ c: slotAt(i), i })),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        lay(slot.i, tileOf(id));
        return true;
      },
      click: (id) => {
        if (!st.tray) return;
        const i = st.back.slots.findIndex((t) => !t);
        lay(i < 0 ? 0 : i, tileOf(id));
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalDemo, done: k > 0 },
          { text: T.goalBack, done: k > 1 },
          { text: T.goalSolve, done: k > 2 },
        ],
        'La caisse',
      );

    /** The till run forwards with x days: each step lights in turn. */
    const forward = (x, done, ms = 650) => {
      st.fwd = { x: null, mid: null, out: null, lit: -1 };
      chain(
        ctx,
        [
          () => Object.assign(st.fwd, { x, lit: 0 }),
          () => Object.assign(st.fwd, { mid: x * F.a, lit: 1 }),
          () => Object.assign(st.fwd, { lit: 2 }),
          () => Object.assign(st.fwd, { out: f(x), lit: 3 }),
        ].map((s) => () => {
          s();
          ctx.sfx.tap?.();
          paint();
        }),
        ms,
        done,
      );
    };

    // ── VIVRE 1: the till prices 3 days ──
    const demo = (next) => {
      goals(0);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(
        () =>
          forward(S.demo, () => {
            st.ticket = f(S.demo);
            paint();
            ctx.say(T.demo, 'good');
            ctx.afterVoice(next, 500);
          }),
        300,
      );
    };

    // ── VIVRE 2: the receipt of 46 € sent back through the till ──
    const back = (next) => {
      goals(1);
      st.ticket = S.receipt;
      st.fwd = { x: null, mid: null, out: null, lit: -1 };
      st.back.amount = S.receipt;
      paint();
      ctx.say(T.receipt);
      ctx.afterVoice(() => {
        st.tray = true;
        paint();
        const card = ctx.el(
          `<div class="sw-q k2-q" data-sw-q><p>${ctx.tex(T.backQ)}</p><small>${ctx.tex(T.backHow)}</small></div>`,
        );
        const go = ctx.button(T.back, 'lo-back', 'k2-btn--go');
        sh.setDock(card, go);
        let busy = false;
        go.onclick = () => {
          if (busy) return;
          ctx.touch?.();
          clearVerdict(ctx);
          const [a, b] = st.back.slots;
          if (!a || !b) {
            ctx.sfx.bad();
            ctx.say(T.backEmpty, 'bad');
            return;
          }
          busy = true;
          st.runs += 1;
          const first = st.runs === 1;
          const mid = runBack(S.receipt, [a, { op: 'plus', n: 0 }]);
          const out = runBack(S.receipt, [a, b]);
          chain(
            ctx,
            [() => Object.assign(st.back, { lit: 1, mid }), () => Object.assign(st.back, { lit: 2, out })].map(
              (s) => () => {
                s();
                ctx.sfx.tap?.();
                paint();
              },
            ),
            650,
            () => {
              const x = (S.receipt - F.b) / F.a;
              if (first) ctx.evidence(true, 'remonter', x, out);
              if (near(out, x)) {
                st.back.ok = true;
                st.back.lit = 0;
                st.tray = false;
                paint();
                if (first) ctx.learn.ok('remonter', 'choose');
                ctx.sfx.good();
                forward(out, () => {
                  ctx.say(T.backOk, 'good');
                  ctx.afterVoice(next, 700);
                });
                return;
              }
              busy = false;
              st.back.ok = false;
              paint();
              ctx.sfx.bad();
              const ids = `${a.id}${b.id}`;
              if (ids === 'd7m4') ctx.learn.miss('order', {});
              else if (['p4', 't7'].includes(a.id) && ['p4', 't7'].includes(b.id)) ctx.learn.miss('image', {});
              ctx.say(T.backRun(about(out), about(f(out))), 'bad');
            },
          );
        };
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'lo-dire', list: S.dire, key: 'remonter', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── the equation, solved line by line (typed) ──
    const x0 = (S.receipt - F.b) / F.a;
    const solve = (next) => {
      goals(2);
      sheet(`$7x + 4 = ${S.receipt}$`);
      askNumber(
        ctx,
        sh,
        {
          q: T.solve1Q,
          small: T.solveSmall,
          id: 'lo-solve-1',
          before: '$7x =$',
          ev: ['remonter', S.receipt - F.b],
          judge: (v) => {
            if (near(v, S.receipt - F.b)) return true;
            if (near(v, S.receipt + F.b)) return { say: T.solveNo(about(v)), family: 'fee' };
            return { say: T.solveNo(about(v)) };
          },
        },
        () => {
          sheet(`$7x + 4 = ${S.receipt}$ &nbsp;⟹&nbsp; $7x = ${S.receipt - F.b}$`);
          ctx.later(
            () =>
              askNumber(
                ctx,
                sh,
                {
                  q: T.solve2Q,
                  small: T.solveSmall,
                  id: 'lo-solve-2',
                  before: '$x =$',
                  key: 'remonter',
                  form: 'choose',
                  judge: (v) => {
                    if (near(v, x0)) return true;
                    if (near(v, (S.receipt - F.b) * F.a)) return { say: T.solveNo(about(v)), family: 'order' };
                    return { say: T.solveNo(about(v)) };
                  },
                },
                () => {
                  sheet(`$7x + 4 = ${S.receipt}$ &nbsp;⟹&nbsp; $7x = ${S.receipt - F.b}$ &nbsp;⟹&nbsp; $x = ${x0}$`);
                  goals(3);
                  ctx.say(T.solveOk, 'good');
                  ctx.afterVoice(next, 700);
                },
              ),
            400,
          );
        },
      );
    };

    // ── PRÉVOIR: other receipts; HIS days priced by the till; a new receipt dealt after a miss ──
    const predict = (next) => {
      sh.goals(null);
      sheet('');
      st.back = { amount: null, slots: [null, null], mid: null, out: null, lit: 0, ok: null };
      let k = 0;
      const ask = () => {
        const p = S.predict[k % S.predict.length];
        const x = (p - F.b) / F.a;
        st.ticket = p;
        st.fwd = { x: null, mid: null, out: null, lit: -1 };
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(p),
            small: T.predictSmall,
            id: `lo-pred-${k}`,
            unit: 'jours',
            key: 'remonter',
            form: 'predict',
            ev: ['remonter', x],
            judge: (v) => {
              if (near(v, x)) return true;
              st.fwd = { x: v, mid: v * F.a, out: f(v), lit: 3 };
              paint();
              const fam = near(v, p / F.a) ? 'fee' : near(v, f(p)) ? 'image' : null;
              if (fam) ctx.learn.miss(fam, {});
              ctx.afterVoice(() => {
                k += 1;
                ask();
              }, 1200);
              return { say: T.predMiss(about(v), about(f(v))), next: true };
            },
          },
          () => {
            forward(x, () => {
              ctx.say(T.predOk(x, p), 'good');
              ctx.afterVoice(next, 800);
            });
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(ask, 300);
    };

    // ── a false receipt: no whole number of days ──
    const fake = (next) => {
      st.ticket = S.fake;
      st.fwd = { x: null, mid: null, out: null, lit: -1 };
      paint();
      sheet(`$7x + 4 = ${S.fake}$ &nbsp;⟹&nbsp; $7x = ${S.fake - F.b}$`);
      ctx.say(T.fake);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.fakeQ, id: 'lo-fake', list: S.fakeWhy, key: 'remonter', form: 'decide' }, () => {
          ctx.say(T.fakeOk, 'good');
          ctx.afterVoice(next, 800);
        });
      }, 300);
    };

    // ── VARIER: Hugo divides by 7 at once ──
    const hugo = (next) => {
      st.people = 'hugo';
      st.ticket = S.hugo.price;
      paint();
      sheet(`Hugo : $${S.hugo.price} \\div 7 \\approx 6{,}6$, donc ${S.hugo.says} jours`);
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'lo-hugo', list: S.hugoWhy, key: 'remonter', form: 'decide' }, () => {
          ctx.say(T.hugoOk, 'good');
          ctx.afterVoice(() => {
            sheet('');
            st.people = 'camille';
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
        if (first) ctx.learn.ok('remonter', 'write');
        ctx.windowOf('remonter', () => ctx.finish());
      });
    };

    paint();
    beats([demo, back, dire, solve, predict, fake, hugo, ecrire]).start();
  },
};
