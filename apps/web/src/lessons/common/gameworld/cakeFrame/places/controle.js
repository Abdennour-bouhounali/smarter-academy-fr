/**
 * « Le cadre extensible » — place C, « Le contrôle » (P4: CHECK a development by a value). Léo, the apprentice,
 * developed the order (x + 3)(x − 2) as x² + x − 6. VIVRE: he drags the corner of the measuring frame — magnetic, x
 * from 4 to 12 — to the value of HIS choice; the frame is (x + 3) by (x − 2) squares at that x. He TYPES the squares
 * of the frame (counted by its sides), then the value of Léo's formula at the same x: they agree. A second order,
 * (x + 5)(x − 1), Léo wrote x² + 4x + 5: the same test, they DISAGREE, and he says who is wrong (a choice). DIRE (one
 * value that disagrees proves an error), VARIER (Hugo tests x² + 6 at x = 0 and calls it right — one value that
 * agrees proves nothing), ÉCRIRE (a brevet copy), the window `controle`.
 */
import {
  GRID,
  LOOK,
  X_VALUES,
  bakerySvg,
  gridSvg,
  handleAt,
  handleSvg,
  personSvg,
  polyAt,
  polyTex,
  sumTex,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, carry, clearVerdict, scene } from './common';

export default {
  enter(ctx) {
    const T = ctx.story.talk.controle;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: bakerySvg() });
    const { sh } = sc;
    const st = {
      c: S.cases[0], // { p, q, leo: { a2, a1, a0 } }
      v: S.start, // the value the frame shows
      set: false, // he has moved the handle
      handle: false, // the handle answers the hand
      onSet: null,
    };
    // what the walk reads (apps/web/e2e/cake-frame.mjs)
    sh.view.ckState = () => ({ v: st.v, set: st.set, handle: st.handle, p: st.c.p, q: st.c.q });

    const leoTex = (c) => `(${sumTex(c.p)})(${sumTex(c.q)}) = ${polyTex(c.leo)}`;
    const paint = () => {
      let things = `<rect x="${GRID.x0 - 60}" y="${GRID.y0 - 60}" width="440" height="420" rx="18" class="ck-worktop"/>`;
      things += gridSvg(st.v, st.c.p, st.c.q);
      things += personSvg(640, 664, { name: 'Léo', ...LOOK['Léo'], s: 0.8 });
      things += personSvg(800, 664, { name: 'Mme Petit', ...LOOK['Mme Petit'], s: 0.8 });
      things += zeroSvg(70, 690, 0.95);
      sc.set('things', things);
      sc.set('pieces', st.handle ? handleSvg(...handleAt(st.v, st.c.p, st.c.q), 'handle') : '');
      sc.plate('leo', `$${leoTex(st.c)}$`, 760, 120, 'ck-leo');
    };

    // ── the carry: the frame's corner, magnetic on the values of x ──
    carry(ctx, sc, {
      radius: 60,
      piece: (id) =>
        id === 'handle' && st.handle ? { at: handleAt(st.v, st.c.p, st.c.q), svg: (x, y) => handleSvg(x, y) } : null,
      targets: () => X_VALUES.map((v) => ({ c: handleAt(v, st.c.p, st.c.q), v })),
      drop: (_, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        ctx.sfx.tap?.();
        st.v = slot.v;
        st.set = true;
        paint();
        return true;
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFirst, done: k > 0 },
          { text: T.goalSecond, done: k > 1 },
        ],
        'Le contrôle',
      );
    const ask = (q, how) =>
      ctx.el(`<div class="ck-q k2-q" data-ck-q><p>${ctx.tex(q)}</p><small>${ctx.tex(how)}</small></div>`);

    /** One test: the handle set, the frame's squares typed, then Léo's formula at the same x → `done(agree)`. */
    const test = (c, tag, done) => {
      st.c = c;
      st.v = S.start;
      st.set = false;
      st.handle = true;
      paint();
      const go = ctx.button(T.setBtn, `${tag}-set`, 'k2-btn--go');
      sh.setDock(ask(T.setQ, T.setHow), go);
      go.onclick = () => {
        if (go.disabled) return;
        ctx.touch?.();
        if (!st.set) {
          ctx.sfx.bad();
          ctx.say(T.notSet, 'bad');
          return;
        }
        go.disabled = true;
        st.handle = false;
        paint();
        const v = st.v;
        const area = (v + c.p) * (v + c.q);
        const form = polyAt(c.leo, v);
        askNumber(
          ctx,
          sh,
          {
            q: T.areaQ(v + c.p, v + c.q),
            small: T.areaSmall,
            id: `${tag}-area`,
            judge: (n) =>
              n === area ? true : { say: T.areaNo(n), family: n === v + c.p + (v + c.q) ? 'cross' : null },
          },
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.formQ(v, polyTex(c.leo)),
                small: T.formSmall,
                id: `${tag}-form`,
                ev: ['controle', form],
                judge: (n) => (n === form ? true : { say: T.formNo(n), family: n === area ? 'test' : null }),
              },
              () => done(area === form, area, form, v),
            ),
        );
      };
    };

    // ── VIVRE 1: Léo's first development — the test agrees ──
    const first = (next) => {
      sh.goals(null);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.set);
        test(S.cases[0], 'co-1', (_, area, __, v) => {
          goals(1);
          ctx.say(T.agree(v, area), 'good');
          ctx.afterVoice(next, 800);
        });
      }, 300);
    };

    // ── VIVRE 2: his second — the test disagrees: who is wrong ──
    const second = (next) => {
      ctx.say(T.second);
      ctx.afterVoice(() => {
        test(S.cases[1], 'co-2', (_, area, form) => {
          ctx.say(T.disagree(area, form));
          ctx.afterVoice(() => {
            askChoice(
              ctx,
              sh,
              { q: T.verdictQ, id: 'co-verdict', list: S.verdict, key: 'controle', form: 'decide' },
              () => {
                goals(2);
                ctx.say(T.verdictOk, 'good');
                ctx.afterVoice(next, 800);
              },
            );
          }, 300);
        });
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'co-dire', list: S.dire, key: 'controle', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── VARIER: Hugo tests x² + 6 at x = 0 ──
    const hugo = (next) => {
      // the frame shows Hugo's own test: (x + 2)(x + 3) at x = 0, a frame of 2 by 3
      st.c = S.hugo;
      st.v = 0;
      st.handle = false;
      paint();
      sc.set('front', personSvg(720, 664, { name: 'Hugo', ...LOOK.Hugo, s: 0.78 }));
      ctx.say(T.hugo);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.hugoQ, id: 'co-hugo', list: S.hugoWhy, key: 'controle', form: 'decide' }, () => {
          // the same frame at x = 10: 12 by 13 squares, 156 — the formula says 106
          st.v = 10;
          ctx.sfx.tap?.();
          paint();
          ctx.say(T.hugoOk, 'good');
          ctx.afterVoice(() => {
            sc.set('front', '');
            next();
          }, 800);
        });
      }, 400);
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('controle', 'write');
        ctx.windowOf('controle', () => ctx.finish());
      });
    };

    paint();
    beats([first, second, dire, hugo, ecrire]).start();
  },
};
