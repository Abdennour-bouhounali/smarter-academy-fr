/**
 * « Le festival de la BD » — place A, « Le bon de retour » (P1: the OPPOSITE of an expression). The van leaves on
 * Mme Garnier's table a delivery that is not hers: A = 3x + 5 (three cartons of x albums, five loose albums). VIVRE:
 * he fills the RETURN NOTE with COPIES from the tray (a blue piece, a red piece, of each kind; a tap on the note takes
 * one off) and sends it: each piece of the note meets a piece of the table — a red and a blue of the same kind leave
 * together. The table must end EMPTY; otherwise what stays is HIS (« il resterait 10 albums ») and he mends his note.
 * DIRE (the opposite: every sign changed), ÉCRIRE −A without brackets (a choice), PRÉVOIR (other deliveries, some with
 * albums owed: he picks the note before it is sent — a miss leaves HIS leftover on the table, a new delivery comes),
 * VARIER (Hugo's −3x + 5), ÉCRIRE (a brevet copy), the window `oppose`.
 */
import {
  LOOK,
  NOTE,
  SOURCES,
  cancelled,
  exprOf,
  exprText,
  noteSvg,
  oppositeOf,
  personSvg,
  pieceSvg,
  pileSvg,
  piecesOf,
  sourceSvg,
  tableSvg,
  tentSvg,
  traySvg,
  zeroSvg,
} from '../field';
import { askChoice, beats, carry, chain, clearVerdict, pickOne, scene, taps } from './common';

export default {
  enter(ctx) {
    const T = ctx.story.talk.retour;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: tentSvg() });
    const { sh } = sc;
    const st = {
      table: [], // the pieces on the table
      note: [], // the pieces of the note
      noting: false, // the tray and the note are out
      sent: false,
    };
    // what the walk reads (apps/web/e2e/bd-festival.mjs)
    sh.view.bdState = () => ({
      table: exprOf(st.table),
      note: exprOf(st.note),
      notes: st.note.length,
      noting: st.noting,
    });

    const paint = () => {
      let things = personSvg(400, 466, { name: 'Mme Garnier', ...LOOK['Mme Garnier'], s: 0.8 });
      things += tableSvg();
      things += pileSvg(st.table);
      if (st.noting) things += traySvg() + noteSvg(st.note);
      things += zeroSvg(85, 650);
      sc.set('things', things);
      sc.set(
        'pieces',
        st.noting
          ? Object.keys(SOURCES)
              .map((k) => sourceSvg(k))
              .join('')
          : '',
      );
    };

    // ── the carry: a COPY of a tray's piece laid on the note ──
    carry(ctx, sc, {
      radius: 170,
      copy: () => true,
      piece: (id) => {
        if (!st.noting || st.sent || !SOURCES[id]) return null;
        return { at: SOURCES[id].at, svg: (x, y) => pieceSvg(SOURCES[id], x, y) };
      },
      targets: () => [{ c: [NOTE.x + NOTE.w / 2, NOTE.y + NOTE.h / 2] }],
      drop: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        const p = SOURCES[id];
        if (st.note.filter((q) => q.t === p.t).length >= (p.t === 'x' ? 10 : 16)) {
          ctx.say(T.noteFull, 'bad');
          return false;
        }
        st.note.push({ t: p.t, s: p.s });
        ctx.sfx.tap?.();
        paint();
        return true;
      },
    });
    // a tap on a piece of the note takes it off
    taps(ctx, sc, 'pc', (id) => {
      if (!st.noting || st.sent || !id?.startsWith('n')) return;
      ctx.touch?.();
      st.note.splice(Number(id.slice(1)), 1);
      ctx.sfx.tap?.();
      paint();
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalNote, done: k > 0 },
          { text: T.goalWrite, done: k > 1 },
        ],
        'Le bon de retour',
      );

    /** The van's pieces land on the table one by one. */
    const deliver = (e, done) => {
      st.table = [];
      paint();
      chain(
        ctx,
        piecesOf(e.a, e.b).map((p) => () => {
          st.table.push(p);
          ctx.sfx.tap?.();
          paint();
        }),
        180,
        done,
      );
    };
    /** The note meets the table: the pairs leave together, what stays is drawn. → the pieces left. */
    const send = (note) => {
      st.table = cancelled([...st.table, ...note]);
      paint();
      return st.table;
    };

    // ── VIVRE: the wrong delivery and its return note ──
    const live = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      deliver(S.delivery, () =>
        ctx.afterVoice(() => {
          goals(0);
          st.noting = true;
          paint();
          ctx.say(T.note);
          const card = ctx.el(
            `<div class="bd-q k2-q" data-bd-q><p>${ctx.tex(T.noteQ)}</p><small>${ctx.tex(T.noteHow)}</small></div>`,
          );
          const go = ctx.button(T.sendBtn, 're-send', 'k2-btn--go');
          sh.setDock(card, go);
          let tries = 0;
          go.onclick = () => {
            if (go.disabled) return;
            ctx.touch?.();
            clearVerdict(ctx);
            if (!st.note.length) {
              ctx.sfx.bad();
              ctx.say(T.noteEmpty, 'bad');
              return;
            }
            tries += 1;
            const his = exprOf(st.note);
            if (tries === 1) ctx.evidence(true, 'oppose', -S.delivery.b, his.b);
            const left = send(st.note);
            if (!left.length) {
              go.disabled = true;
              st.sent = true;
              ctx.sfx.good();
              if (tries === 1) ctx.learn.ok('oppose', 'choose');
              ctx.say(T.noteOk, 'good');
              ctx.afterVoice(next, 800);
              return;
            }
            ctx.sfx.bad();
            if (his.a === -S.delivery.a && his.b === S.delivery.b) ctx.learn.miss('first', {});
            ctx.say(T.leftover(exprText(exprOf(left))), 'bad');
            // the delivery comes back on the table: he mends his note
            ctx.later(() => {
              st.table = piecesOf(S.delivery.a, S.delivery.b);
              paint();
            }, 2600);
          };
        }, 300),
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 're-dire', list: S.dire, key: 'oppose', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── ÉCRIRE −A without brackets ──
    const write = (next) => {
      goals(1);
      ctx.say(T.write);
      askChoice(ctx, sh, { q: T.writeQ, id: 're-write', list: S.write, key: 'oppose', form: 'write' }, () => {
        goals(2);
        ctx.say(T.writeOk, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: other deliveries; the note chosen BEFORE it is sent ──
    const predict = (next) => {
      sh.goals(null);
      st.noting = false;
      let k = 0;
      const ask = () => {
        const e = S.predict[k % S.predict.length];
        const o = oppositeOf(e);
        deliver(e, () => {
          const options = [
            { text: exprText(o), right: true, e: o },
            { text: exprText({ a: o.a, b: e.b }), e: { a: o.a, b: e.b }, family: 'first' },
            { text: exprText({ a: e.a, b: o.b }), e: { a: e.a, b: o.b }, family: 'last' },
          ];
          pickOne(
            ctx,
            sh,
            { q: T.predictQ(exprText(e)), small: T.predictSmall, id: `re-pred-${k}`, options },
            (pick) => {
              if (k === 0) ctx.evidence(true, 'oppose', o.b, pick.e.b);
              const left = send(piecesOf(pick.e.a, pick.e.b));
              if (pick.right) {
                ctx.sfx.good();
                if (k === 0) ctx.learn.ok('oppose', 'predict');
                ctx.say(T.predOk, 'good');
                ctx.afterVoice(next, 800);
                return;
              }
              ctx.sfx.bad();
              ctx.learn.miss(pick.family, {});
              ctx.say(T.predMiss(exprText(exprOf(left))), 'bad');
              ctx.afterVoice(() => {
                k += 1;
                ask();
              }, 1400);
            },
          );
        });
      };
      ctx.say(T.predict);
      ctx.afterVoice(ask, 300);
    };

    // ── VARIER: Hugo's −3x + 5 ──
    const hugo = (next) => {
      st.table = piecesOf(S.delivery.a, S.delivery.b);
      paint();
      sc.set('front', personSvg(780, 650, { name: 'Hugo', ...LOOK.Hugo, s: 0.78 }));
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 're-hugo', list: S.hugoWhy, key: 'oppose', form: 'decide' }, () => {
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
        if (first) ctx.learn.ok('oppose', 'write');
        ctx.windowOf('oppose', () => ctx.finish());
      });
    };

    paint();
    beats([live, dire, write, predict, hugo, ecrire]).start();
  },
};
