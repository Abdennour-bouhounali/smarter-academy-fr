/**
 * « Le totem au trempé » — place 4, « L'affiche du totem » (P4: draw a section in cavalier perspective). The poster of
 * the totem's foot hangs on the wall: the pavé ABCDEFGH (AB = 14, AD = 10 on the receding edge drawn HALVED at 45°,
 * AE = 8), the edges from D dashed. He slides M along [AD] and N along [AE] (a point slid past D is told where it would
 * be in true length), presses « Parallèle à [AB] »: the section MNN'M' is drawn; he touches the sides on a hidden face
 * to dash them; then MN typed, the face ADHE drawn in true size beside. Beats: the trace placed, dashed, measured; DIRE
 * ×2; PRÉVOIR (N at E, then M at D and N at E: the poster draws them); VARIER (M found from MN = 10; Marius's ruler on
 * the drawn [MN]; Victor's 8 DRAWN cm); ÉCRIRE; the window.
 */
import {
  INK,
  PAINT,
  POSTER,
  SECTION_SIDES,
  VERTS,
  amOf,
  anOf,
  drawnLength,
  faceSvg,
  handleSvg,
  label,
  poster,
  posterSection,
  posterSvg,
  round,
  texN,
  totemDecor,
  txtN,
  who,
  zeroSvg,
} from '../field';
import {
  action,
  askChoice,
  askEstimate,
  askNumber,
  beats,
  clearVerdict,
  same,
  scene,
  showGesture,
  slide,
} from './common';

export default {
  enter(ctx) {
    const T = ctx.story.talk.totem;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: totemDecor() });
    const { sh } = sc;
    const st = {
      phase: 'intro',
      am: 2,
      an: 2,
      past: 0,
      live: { m: false, n: false },
      drawn: false, // the section is drawn
      dash: new Set(),
      dashing: false,
      face: false,
      mn: '',
      his: null, // a point of Victor's, drawn on the poster
      ruler: false,
      formula: '',
    };
    sh.view.dyState = () => ({
      phase: st.phase,
      am: st.am,
      an: st.an,
      m: st.live.m,
      n: st.live.n,
      drawn: st.drawn,
      dash: [...st.dash].sort(),
      dashing: st.dashing,
    });

    const sectionSvg = () => {
      if (!st.drawn) return '';
      const X = posterSection(st.am, st.an);
      const P = { M: poster(X.M), N: poster(X.N), M2: poster(X.M2), N2: poster(X.N2) };
      let out = `<polygon points="${[P.M, P.M2, P.N2, P.N].map((p) => p.join(',')).join(' ')}" fill="${PAINT.bac}" opacity="0.18"/>`;
      const ends = { MM2: ['M', 'M2'], NN2: ['N', 'N2'], M2N2: ['M2', 'N2'], MN: ['M', 'N'] };
      for (const sd of SECTION_SIDES) {
        const [a, b] = ends[sd.id].map((k) => P[k]);
        out += `<g data-dy-side="${sd.id}" class="dy-side${st.dashing ? ' is-live' : ''}"><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="dy-hit-line"/>
          <line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${PAINT.bac}" class="dy-ring${st.dash.has(sd.id) ? ' is-hidden' : ''}"/></g>`;
      }
      out +=
        label(P.M2[0] + 14, P.M2[1] + 6, 'M’', 'dy-letter', 'start') +
        label(P.N2[0] + 14, P.N2[1] + 4, 'N’', 'dy-letter', 'start');
      return out;
    };
    const paint = () => {
      let things = posterSvg() + sectionSvg();
      const M = poster([0, st.am, 0]);
      const N = poster([0, 0, st.an]);
      things +=
        label(M[0] - 4, M[1] - 16, 'M', 'dy-letter', 'end') + label(N[0] - 16, N[1] + 6, 'N', 'dy-letter', 'end');
      things += `<circle cx="${M[0]}" cy="${M[1]}" r="5" fill="${INK}"/><circle cx="${N[0]}" cy="${N[1]}" r="5" fill="${INK}"/>`;
      if (st.live.m) things += handleSvg('m', M[0], M[1], true, 'xy');
      if (st.live.n) things += handleSvg('n', N[0], N[1], true, 'y');
      if (st.his)
        things += `<circle cx="${st.his[0]}" cy="${st.his[1]}" r="8" class="dy-his-point"/>${label(st.his[0] + 12, st.his[1] - 10, 'M de Victor', 'dy-caption is-his', 'start')}`;
      if (st.ruler) {
        const [a, b] = [poster([0, st.am, 0]), poster([0, 0, st.an])];
        things += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="dy-ruler-bar"/>${label(round((a[0] + b[0]) / 2 - 14, 1), round((a[1] + b[1]) / 2, 1), `environ ${txtN(drawnLength([0, st.am, 0], [0, 0, st.an]), 1)} cm`, 'dy-tape', 'end')}`;
      }
      if (st.face) things += faceSvg(st.am, st.an, { mn: st.mn, show: true });
      things += who('Mme Vasseur', 700, 700, 0.6) + who('Marius', 800, 700, 0.56) + who('Victor', 890, 700, 0.56);
      things += zeroSvg(620, 700, 0.78);
      sc.set('things', things);
      sc.plate('formula', st.formula, 480, 32, 'dy-formula');
    };

    let onSlid = null;
    slide(ctx, sc, {
      live: (id) => st.live[id],
      move: (id, at) => {
        if (id === 'm') {
          const { am, past } = amOf(at[0], at[1]);
          st.past = past;
          if (same(am, st.am)) return;
          st.am = am;
        } else {
          const an = anOf(at[1]);
          if (same(an, st.an)) return;
          st.an = an;
        }
        ctx.sfx.tap?.();
        clearVerdict(ctx);
        if (st.drawn && !st.dashing) st.drawn = st.phase === 'reverse';
        paint();
      },
      end: (id) => {
        if (id === 'm' && st.past > 0.25) {
          ctx.say(T.past(round(st.past + POSTER.AD / 2, 1)), 'bad');
          ctx.learn.miss('fuyante-vraie', {});
        }
        st.past = 0;
        onSlid?.(id);
      },
    });

    // ── the sides of the section, touched to dash them ──
    ctx.on(sh.svg, 'click', (e) => {
      const g = e.target.closest?.('[data-dy-side]');
      if (!g || !st.dashing) return;
      ctx.touch?.();
      clearVerdict(ctx);
      const id = g.dataset.dySide;
      if (st.dash.has(id)) st.dash.delete(id);
      else st.dash.add(id);
      ctx.sfx.tap?.();
      paint();
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalDraw, done: k > 0 },
          { text: T.goalWidth, done: k > 1 },
        ],
        ctx.place.name,
      );

    const placeMN = (next) => {
      st.live = { m: true, n: true };
      paint();
      const go = () =>
        action(ctx, sh, { q: T.parQ, small: T.mnHow, label: T.parBtn, id: 'to-par' }, () => {
          if (!same(st.am, S.am) || !same(st.an, S.an)) {
            ctx.sfx.bad();
            ctx.say(T.mNo(st.am, st.an), 'bad');
            go();
            return;
          }
          st.live = { m: false, n: false };
          st.drawn = true;
          ctx.sfx.good();
          st.formula = '$(MM’) \\parallel (AB) \\qquad (NN’) \\parallel (AB)$';
          paint();
          ctx.say(T.drawn, 'good');
          ctx.afterVoice(next, 300);
        });
      showGesture(ctx, sh, T.mnQ, T.mnHow);
      onSlid = () => {
        onSlid = null;
        go();
      };
    };
    const dashing = (next) => {
      st.dashing = true;
      paint();
      const go = () =>
        action(ctx, sh, { q: T.dashQ, small: T.dashHow, label: T.dashBtn, id: 'to-dash' }, () => {
          const seenDashed = SECTION_SIDES.find((sd) => !sd.hidden && st.dash.has(sd.id));
          if (seenDashed) {
            ctx.sfx.bad();
            ctx.say(T.dashSeen(seenDashed.name, seenDashed.face), 'bad');
            go();
            return;
          }
          if (SECTION_SIDES.some((sd) => sd.hidden && !st.dash.has(sd.id))) {
            ctx.sfx.bad();
            ctx.say(T.dashMissing, 'bad');
            ctx.learn.miss('pointilles', {});
            go();
            return;
          }
          st.dashing = false;
          ctx.sfx.good();
          ctx.learn.ok(KEY, 'choose');
          paint();
          ctx.say(T.dashOk, 'good');
          ctx.afterVoice(next, 400);
        });
      go();
    };

    const live1 = (next) => {
      st.phase = 'draw';
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.ask1);
        ctx.afterVoice(() => {
          ctx.say(T.ask2);
          st.formula = '$AM = 8 \\text{ cm} \\qquad AN = 6 \\text{ cm}$';
          paint();
          ctx.afterVoice(
            () =>
              placeMN(() =>
                dashing(() => {
                  goals(1);
                  next();
                }),
              ),
            200,
          );
        }, 200);
      }, 300);
    };

    const live2 = (next) => {
      st.phase = 'width';
      st.face = true;
      paint();
      ctx.say(T.width);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.mnTypeQ,
              small: T.mnSmall,
              id: 'to-mn',
              unit: 'cm',
              key: KEY,
              form: 'read',
              ev: [KEY, 10],
              judge: (v) => {
                st.mn = `MN = ${txtN(v)} cm`;
                paint();
                if (same(v, 10)) return true;
                if (same(v, 14)) return { say: T.mnSum };
                return { say: T.mnNo(v) };
              },
            },
            () => {
              st.mn = 'MN = 10 cm';
              st.formula = '$MN^2 = 8^2 + 6^2 = 100 \\qquad MN = 10$';
              paint();
              ctx.say(T.mnOk, 'good');
              ctx.afterVoice(() => {
                goals(2);
                next();
              }, 800);
            },
          ),
        300,
      );
    };

    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      askChoice(ctx, sh, { q: T.dire1Q, id: 'to-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'to-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          400,
        );
      });
    };

    const predict = (next) => {
      st.phase = 'predict';
      st.face = false;
      st.mn = '';
      let k = 0;
      const one = () => {
        const c = S.predict[k];
        if (!c) {
          next();
          return;
        }
        st.drawn = false;
        st.dash = new Set();
        st.am = c.am;
        st.an = c.an;
        st.formula = `$AM = ${texN(c.am)} \\qquad AN = ${texN(c.an)}$`;
        paint();
        const cards = ctx.shuffle(c.cards.map((x, i) => [`c${i}`, x.text, Boolean(x.right)]));
        askEstimate(
          ctx,
          sh,
          { q: c.ask, choices: cards.map(([id, text]) => [id, text]), id: `to-pred-${k}` },
          (pick) => {
            if (cards.find((x) => x[0] === pick)?.[2]) ctx.learn.ok(KEY, 'predict');
            st.drawn = true;
            st.dash = new Set(['MM2', 'MN']);
            const mn = posterSection(c.am, c.an).mn;
            st.formula = `$MN = \\sqrt{${texN(c.am)}^2 + ${texN(c.an)}^2} \\approx ${texN(mn, 1)}$`;
            paint();
            ctx.say(c.id === 'ne' ? T.predNe : T.predDe, 'good');
            ctx.afterVoice(() => {
              k += 1;
              one();
            }, 900);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(one, 300);
    };

    const reverse = (next) => {
      st.phase = 'reverse';
      st.am = 2;
      st.an = 6;
      st.drawn = true;
      st.dash = new Set(['MM2', 'MN']);
      st.face = true;
      st.mn = '';
      st.formula = '$14 \\text{ cm} \\times 10 \\text{ cm} \\qquad AN = 6$';
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        st.live = { m: true, n: false };
        paint();
        showGesture(ctx, sh, T.reverseQ, T.mnHow);
        let first = true;
        onSlid = () => {
          const mn = posterSection(st.am, 6).mn;
          st.mn = `MN = ${txtN(mn, 1)} cm`;
          paint();
          if (!same(st.am, 8)) {
            first = false;
            ctx.say(T.revNo(st.am, round(mn, 1)), 'bad');
            return;
          }
          onSlid = null;
          st.live = { m: false, n: false };
          if (first) ctx.learn.ok(KEY, 'reverse');
          ctx.evidence(first, KEY, 8, st.am);
          ctx.sfx.good();
          st.formula = '$\\sqrt{8^2 + 6^2} = 10$';
          paint();
          ctx.say(T.revOk, 'good');
          ctx.afterVoice(next, 800);
        };
      }, 200);
    };

    const trap = (next) => {
      st.phase = 'trap';
      sh.setDock();
      st.am = 8;
      st.an = 6;
      st.face = false;
      st.formula = '$MN = 10 \\text{ cm}$';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'to-trap', list: S.trapList, key: KEY, form: 'decide' }, () => {
            st.ruler = true;
            paint();
            ctx.say(T.trapRuler, 'good');
            ctx.afterVoice(() => {
              st.ruler = false;
              paint();
              ctx.say(T.trapOk, 'good');
              ctx.afterVoice(next, 700);
            }, 300);
          }),
        300,
      );
    };

    const victor = (next) => {
      st.phase = 'victor';
      sh.setDock();
      st.drawn = false;
      // 8 DRAWN cm along [AD]: past D
      const A = poster(VERTS.A);
      const D = poster(VERTS.D);
      const l = Math.hypot(D[0] - A[0], D[1] - A[1]);
      st.his = [
        round(A[0] + ((D[0] - A[0]) / l) * 8 * POSTER.s, 2),
        round(A[1] + ((D[1] - A[1]) / l) * 8 * POSTER.s, 2),
      ];
      st.formula = '$AM = 8 \\text{ cm}$';
      paint();
      ctx.say(T.victor);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.victorQ, id: 'to-victor', list: S.victor, key: KEY, form: 'decide' }, () => {
            st.his = null;
            st.formula = '$8 \\times 0{,}5 = 4 \\text{ cm dessinés}$';
            paint();
            ctx.say(T.victorOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };

    const ecrire = () => {
      st.phase = 'copy';
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, trap, victor, ecrire]).start();
  },
};
