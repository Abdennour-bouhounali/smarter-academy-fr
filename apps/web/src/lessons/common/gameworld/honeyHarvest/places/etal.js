/**
 * « La récolte du rucher » — place 3, « L’étal » (P1: know when a number is prime). The fair's stall: a display where n
 * pots must stand in FULL rows; a handle on its side sets the number of rows (it snaps on 2, 3, 5, 7, 11, 13); the table
 * of tries keeps each one (rows, columns, pots left over); « la ligne du carré » marks where rows = columns, on the same
 * cells. VIVRE: 91 in full rows (7 × 13); 97 — 2, 3, 5, 7 leave pots, and 11 rows cross the line of the square: that
 * rectangle, lying down, was already tried. DIRE (why stop after 7 for 97), PRÉVOIR (how far to try for 127, typed; the
 * stall plays the tries; a new lot after a miss), VARIER (Sacha stopped after 7 for 221: 13 × 17), ÉCRIRE, the window.
 */
import {
  HANDLE_X,
  KNOB_REST,
  SHELF,
  displaySvg,
  handleSvg,
  isPrime,
  lastToTry,
  marketSvg,
  rowsOf,
  snapAt,
  snapY,
  triesSvg,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, clearVerdict, scene, showGesture, slide } from './common';

/** How long one try of the stall is shown when it plays alone. */
const STEP = 800;

export default {
  enter(ctx) {
    const T = ctx.story.talk.etal;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: marketSvg() });
    const { sh } = sc;
    const st = {
      n: S.lots.first,
      at: null, // the handle's snap (an index of SHELF), null: no rows set
      tries: [],
      mode: null, // 'try' | null
      formula: '',
      extra: '',
      onTry: null,
    };
    // what the walk reads (apps/web/e2e/honey-harvest.mjs)
    sh.view.hhState = () => ({
      n: st.n,
      rows: st.at === null ? null : SHELF[st.at],
      tries: st.tries.map((t) => [t.r, t.rest]),
      mode: st.mode,
    });

    const paint = () => {
      let things = displaySvg(st.n, st.at === null ? null : SHELF[st.at]);
      things += triesSvg(st.tries);
      things += `<text class="hh-caption" x="430" y="130" text-anchor="middle">${st.n} pots</text>`;
      things += who('Malo', 800, 704) + zeroSvg(880, 706, 0.82);
      if (st.extra) things += who(st.extra, 720, 704);
      sc.set('things', things);
      sc.set('pieces', handleSvg(st.at, st.mode === 'try'));
      sc.plate('formula', st.formula, 480, 66, 'hh-formula');
    };
    /** A try of r rows: recorded in the table (once), told, then handed to the beat. */
    const tryRows = (r) => {
      const t = rowsOf(st.n, r);
      st.tries = [...st.tries.filter((x) => x.r !== r), t].sort((a, b) => a.r - b.r);
      paint();
      return t;
    };
    slide(ctx, sc, {
      live: (id) => id === 'rows' && st.mode === 'try',
      zone: (at) =>
        st.mode === 'try' &&
        at[0] > HANDLE_X - 64 &&
        at[0] < HANDLE_X + 48 &&
        at[1] > snapY(5) - 34 &&
        at[1] < snapY(0) + 34
          ? 'rows'
          : null,
      move: (id, at) => {
        // the knob at rest, pressed and not moved up, sets no rows
        if (st.at === null && at[1] > KNOB_REST - 22) return;
        const i = snapAt(at[1]);
        if (i === st.at) return;
        st.at = i;
        ctx.sfx.tap?.();
        paint();
      },
      end: () => {
        if (st.at === null || st.mode !== 'try') return;
        clearVerdict(ctx);
        const t = tryRows(SHELF[st.at]);
        st.onTry?.(t);
      },
    });
    /** The verdict of a try that the beat does not take over. */
    const told = (t) => {
      if (t.rest) {
        ctx.sfx.bad();
        ctx.say(T.rest(t.r, t.rest), 'bad');
      } else {
        ctx.sfx.good();
        ctx.say(T.full(t.r, t.c), 'good');
      }
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFull, done: k > 0 },
          { text: T.goalHow, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** A lot on the stall, its rows not set; `tries`: the ones already in the table. */
    const bring = (n, tries = []) => {
      st.n = n;
      st.at = null;
      st.tries = tries;
      st.formula = '';
      paint();
    };
    /** A new lot on the stall, its rows set by his hand. */
    const lot = (n, q, onTry, tries = []) => {
      bring(n, tries);
      st.mode = 'try';
      st.onTry = onTry;
      paint();
      showGesture(ctx, sh, q, T.rowsHow);
    };
    const stop = () => {
      st.mode = null;
      st.onTry = null;
      sh.setDock();
      paint();
    };

    // ── VIVRE: 91 in full rows; then 97, up to the line of the square ──
    const live = (next) => {
      sh.goals(null);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        lot(S.lots.first, T.rowsQ(S.lots.first), (t) => {
          if (t.rest) return told(t);
          stop();
          st.formula = `$${st.n} = ${t.r} \\times ${t.c}$`;
          paint();
          told(t);
          goals(1);
          ctx.afterVoice(next, 900);
        });
      }, 300);
    };
    const far = (next) => {
      bring(S.lots.prime);
      ctx.say(T.prime);
      ctx.afterVoice(
        () =>
          lot(S.lots.prime, T.rowsQ(S.lots.prime), (t) => {
            const small = SHELF.filter((p) => p * p <= st.n);
            const tried = small.every((p) => st.tries.some((x) => x.r === p));
            if (t.r < 11) {
              told(t);
              // « range 97 pots » has no answer left there: the console asks for the next number of rows, whatever he
              // tried before
              if (tried) showGesture(ctx, sh, T.nextQ, T.rowsHow);
              return;
            }
            if (!tried) {
              ctx.sfx.bad();
              ctx.say(T.notYet, 'bad');
              return;
            }
            stop();
            st.formula = `$${t.r} \\times ${t.r} = ${t.r * t.r} > ${st.n}$`;
            paint();
            ctx.say(T.crossed, 'good');
            ctx.afterVoice(() => {
              goals(2);
              ctx.say(T.prime97, 'good');
              ctx.afterVoice(next, 800);
            }, 500);
          }),
        300,
      );
    };

    // ── DIRE: why stop after 7 for 97 ──
    const dire = (next) => {
      sh.goals(null);
      st.at = SHELF.indexOf(11);
      st.formula = `$11 \\times 11 = 121 > ${st.n}$`; // he may have ended on 13 rows: the question is about 11
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'ea-dire', list: S.why97, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: how far to try, typed; then the stall plays the tries ──
    const play = (n, last) => {
      const list = SHELF.filter((p) => p <= last);
      list.forEach((p, i) =>
        ctx.later(() => {
          st.at = SHELF.indexOf(p);
          tryRows(p);
          ctx.sfx.tap?.();
        }, i * STEP),
      );
      return list.length * STEP;
    };
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const right = lastToTry(c);
        bring(c);
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(c),
            small: T.predictSmall,
            id: `ea-pred-${k}`,
            key: KEY,
            form: 'predict',
            ev: [KEY, right],
            judge: (v) => {
              const ms = play(c, right);
              if (v === right) {
                ctx.later(() => {
                  st.formula = `$${right} \\times ${right} = ${right * right} \\leqslant ${c}$`;
                  paint();
                  ctx.afterVoice(next, 700);
                }, ms + 300);
                return true;
              }
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 900),
                ms + 400,
              );
              if (!SHELF.includes(v))
                return { say: T.predShelf(v), next: true, family: isPrime(v) ? undefined : 'compose' };
              if (v > right) return { say: T.predFar(v, c), next: true };
              return { say: T.predShort(v, c), next: true, family: 'arret-tot' };
            },
          },
          () => ctx.say(T.predOk, 'good'),
        );
      };
      bring(S.predict[0]);
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: Sacha stopped after 7 for 221 — then 13 rows ──
    const sacha = (next) => {
      st.extra = 'Sacha';
      bring(
        S.lots.sacha,
        [2, 3, 5, 7].map((r) => rowsOf(S.lots.sacha, r)),
      );
      ctx.say(T.sacha);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.sachaQ, id: 'ea-sacha', list: S.sacha, key: KEY, form: 'decide' }, () => {
          ctx.say(T.sachaOk, 'good');
          ctx.afterVoice(() => {
            const onTry = (t) => {
              if (t.rest || t.r < 11) return told(t);
              stop();
              st.formula = `$${st.n} = ${t.r} \\times ${t.c}$`;
              paint();
              ctx.sfx.good();
              ctx.say(T.full221, 'good');
              ctx.afterVoice(() => {
                st.extra = '';
                paint();
                next();
              }, 900);
            };
            lot(S.lots.sacha, T.set13Q, onTry, st.tries);
          }, 600);
        });
      }, 400);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live, far, dire, predict, sacha, ecrire]).start();
  },
};
