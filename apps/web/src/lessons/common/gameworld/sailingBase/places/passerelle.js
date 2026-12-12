/**
 * « La base nautique » — place 2, « La passerelle du port » (P2: the angle asked decides the roles of the sides, so the
 * quotient). The harbour in its true shape (50 px a metre): the hinge Q on the quay, the wall and its tide scale, the
 * pontoon's deck, the gangway QP; the sides coloured by their role for the angle asked (opposite, adjacent, hypotenuse).
 * He builds a FRACTION — a name tapped, two measure tags carried (a length nobody knows is « ? » and never stays) — and
 * poses it: a GHOST gangway is drawn at the angle it gives, from the asked corner; it lands on the hinge, or on the deck,
 * or the world says where it ends. VIVRE: three gangways at P (with the pontoon), then the same at Q (with the wall,
 * after his own P fraction replayed there), DIRE, PRÉVOIR (the key by eye, then the angle typed and its complement),
 * VARIER (the reverse 26,4°, three lengths, Tom's sine), ÉCRIRE, the window.
 */
import {
  ARC,
  FRAC_AT,
  calc,
  displayTex,
  fracCentre,
  fracLayout,
  fracSvg,
  ghostOf,
  angleOfPort,
  portDecor,
  portPoints,
  portSvg,
  round,
  sidesOf,
  tagSvg,
  texN,
  txtN,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askNumber, beats, clearVerdict, fraction, scene, showGesture, tap } from './common';

const AT = FRAC_AT.port;
const TAG_AT = { QP: [300, 640], QH: [440, 640], HP: [580, 640] };
const TAG_CAP = { QP: 'passerelle QP', QH: 'échelle QH', HP: 'ruban HP' };
const ANGLE_TEX = { P: '\\widehat{QPH}', Q: '\\widehat{PQH}' };

/** Where a ghost gangway ends, as the world says it (`T`: the place's sentences). → the sentence. PURE. */
export function ghostSay(T, c, corner, a) {
  const len = c.known.includes('QP') ? c.qp : null;
  const { end } = ghostOf({ corner, a, qh: c.qh, hp: c.hp, len });
  if (corner === 'P') {
    if (len === null) return T.wallP(end[1], c.qh);
    return end[1] > c.qh ? T.highP(end[1], c.qh) : T.lowP(Math.round((c.qh - end[1]) * 100));
  }
  if (len === null) return T.deckQ(end[0], c.hp);
  const depth = len * Math.cos((a * Math.PI) / 180);
  return depth > c.qh ? T.deepQ(depth, c.qh) : T.shortQ(depth);
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.passerelle;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: portDecor() });
    const { sh } = sc;
    const st = {
      c: S.cases[0],
      asked: 'P',
      ghost: null,
      dial: null,
      name: null,
      names: false,
      result: '',
      formula: '',
      tom: false,
      onName: null,
    };
    const F = { tags: [], num: null, den: null, live: false, unit: 'm' };
    // what the walk reads (apps/web/e2e/sailing-base.mjs)
    sh.view.bnState = () => ({
      asked: st.asked,
      name: st.name,
      num: F.num,
      den: F.den,
      ghost: st.ghost && { a: round(st.ghost.a, 4), lands: st.ghost.lands },
      known: st.c.known,
      live: F.live,
      names: st.names,
    });

    const paint = () => {
      const c = st.c;
      const deck = portPoints(c.qh, c.hp).H[1];
      let things = portSvg({
        qh: c.qh,
        hp: c.hp,
        asked: st.asked,
        ghost: st.ghost,
        dial: st.dial,
        hidden: Boolean(c.hidden),
        who: who('Mme Kerbrat', 76, 290) + zeroSvg(900, deck, 0.8) + (st.tom ? who('Tom', 820, deck) : ''),
      });
      things += fracSvg({
        at: AT,
        name: st.name,
        num: fr.value('num'),
        den: fr.value('den'),
        names: st.names,
        slots: F.live,
        result: st.result,
      });
      sc.set('things', things);
      sc.set(
        'pieces',
        F.tags
          .map((t) =>
            tagSvg(t.id, t.at[0], t.at[1], TAG_CAP[t.id], t.value, {
              live: F.live,
              used: F.num === t.id || F.den === t.id,
            }),
          )
          .join(''),
      );
      const lab = fracLayout(AT).label;
      sc.plate('name', st.name ? `$\\${st.name} ${ANGLE_TEX[st.asked ?? 'P']} =$` : '', lab[0], lab[1], 'bn-fraclabel');
      sc.plate('formula', st.formula, 480, 34, 'bn-formula');
    };
    const fr = fraction(ctx, sc, F, {
      attr: 'fslot',
      centre: (s) => fracCentre(AT, s),
      paint,
      unknown: () => {
        ctx.sfx.bad();
        ctx.learn.miss('ligne', {});
        ctx.say(T.unknown, 'bad');
      },
      change: () => {
        st.ghost = null;
        st.result = '';
        paint();
      },
    });
    tap(ctx, sc, 'name', (n) => {
      if (!st.names) return;
      ctx.touch?.();
      clearVerdict(ctx);
      ctx.sfx.tap?.();
      st.name = n;
      st.ghost = null;
      st.result = '';
      paint();
      st.onName?.(n);
    });

    const setCase = (c, asked) => {
      st.c = c;
      st.asked = asked;
      st.ghost = null;
      st.dial = null;
      st.name = null;
      st.result = '';
      F.tags = ['QP', 'QH', 'HP'].map((id) => ({
        id,
        value: c.known.includes(id) ? round({ QP: c.qp, QH: c.qh, HP: c.hp }[id], 4) : null,
        at: TAG_AT[id],
      }));
      fr.clear();
    };

    /** His fraction posed at the asked corner: the ghost drawn; → true when it lands. */
    const pose = (okSay) => {
      if (!st.name || !fr.full()) {
        ctx.sfx.bad();
        ctx.say(T.full, 'bad');
        return false;
      }
      const c = st.c;
      const [n, d] = [fr.value('num'), fr.value('den')];
      const r = calc(ARC[st.name], n / d);
      if (r.err) {
        st.result = 'Erreur';
        paint();
        ctx.sfx.bad();
        ctx.learn.miss('renverse', {});
        ctx.say(T.error, 'bad');
        return false;
      }
      const len = c.known.includes('QP') ? c.qp : null;
      const g = ghostOf({ corner: st.asked, a: r.v, qh: c.qh, hp: c.hp, len });
      st.ghost = { corner: st.asked, a: r.v, len, lands: g.lands };
      st.result = `${st.name}⁻¹ : ${txtN(r.v, 1)}°`;
      st.formula = `$${ANGLE_TEX[st.asked]} = \\${st.name}^{-1}\\left(\\dfrac{${texN(n)}}{${texN(d)}}\\right) = ${displayTex(r.v)}$`;
      ctx.sfx.whoosh?.();
      if (g.lands) {
        if (st.asked === 'Q') st.dial = r.v;
        F.live = false;
        st.names = false;
        paint();
        ctx.sfx.good();
        ctx.say(okSay, 'good');
        return true;
      }
      paint();
      ctx.sfx.bad();
      const other = st.asked === 'P' ? 'Q' : 'P';
      const [sn, sd] = sidesOf(st.name, other);
      if (F.num === sn && F.den === sd) ctx.learn.miss('role', {});
      ctx.say(ghostSay(T, c, st.asked, r.v), 'bad');
      return false;
    };

    /** The fraction built (names, tags) then posed with the console's button, until a ghost lands → then(). */
    const build = (okSay, then, q = T.buildQ) => {
      F.live = true;
      st.names = true;
      const go = ctx.button(T.poseBtn, 'pa-pose', 'k2-btn--go');
      sh.setDock(
        ctx.el(`<div class="bn-q k2-q" data-bn-q><p>${ctx.tex(q)}</p><small>${ctx.tex(T.buildHow)}</small></div>`),
        go,
      );
      go.onclick = () => {
        if (go.disabled) return;
        ctx.touch?.();
        clearVerdict(ctx);
        if (pose(okSay)) {
          go.disabled = true;
          ctx.afterVoice(then, 900);
        }
      };
      paint();
    };

    const goals = (n) =>
      sh.goals(
        [
          { text: T.goalPonton, done: n > 0 },
          { text: T.goalMur, done: n > 1 },
        ],
        ctx.place.name,
      );
    const intro = [T.matin, T.midi, T.caseB];

    // ── VIVRE 1: three gangways, the angle with the pontoon ──
    const live1 = (next) => {
      sh.goals(null);
      setCase(S.cases[0], 'P');
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.words);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.kerbrat);
          let i = 0;
          const one = () => {
            if (i >= S.cases.length) {
              goals(1);
              next();
              return;
            }
            setCase(S.cases[i], 'P');
            st.formula = '';
            paint();
            ctx.say(intro[i]);
            ctx.afterVoice(
              () =>
                build(T.okDeck[i], () => {
                  i += 1;
                  one();
                }),
              200,
            );
          };
          ctx.afterVoice(one, 300);
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: the angle with the wall — his morning fraction replayed at Q, then the three again ──
    const live2 = (next) => {
      ctx.say(T.mur);
      ctx.afterVoice(() => {
        const c = S.cases[0];
        setCase(c, 'Q');
        st.name = 'sin';
        F.num = 'QH';
        F.den = 'QP';
        st.formula = '';
        paint();
        ctx.say(T.murColors);
        ctx.afterVoice(() => {
          const go = ctx.button(T.poseBtn, 'pa-relay', 'k2-btn--go');
          sh.setDock(ctx.el(`<div class="bn-q k2-q" data-bn-q><p>${ctx.tex(T.relayQ)}</p></div>`), go);
          go.onclick = () => {
            if (go.disabled) return;
            go.disabled = true;
            ctx.touch?.();
            const a = calc('asin', c.qh / c.qp).v;
            st.ghost = { corner: 'Q', a, len: c.qp, lands: false };
            st.result = `sin⁻¹ : ${txtN(a, 1)}°`;
            paint();
            ctx.sfx.bad();
            ctx.say(T.roleMiss, 'bad');
            let i = 0;
            const one = () => {
              if (i >= S.cases.length) {
                goals(2);
                next();
                return;
              }
              setCase(S.cases[i], 'Q');
              st.formula = '';
              paint();
              if (i > 0) ctx.say(intro[i]);
              build(T.okWall[i], () => {
                i += 1;
                one();
              });
            };
            ctx.afterVoice(one, 1200);
          };
        }, 300);
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      setCase(S.cases[0], 'P');
      st.formula = '$\\sin \\widehat{QPH} = \\dfrac{QH}{QP} \\qquad \\cos \\widehat{PQH} = \\dfrac{QH}{QP}$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'pa-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.asked = 'Q';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'pa-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the key by eye, the angle typed (HIS ghost first), then the other angle ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const i = k % S.predict.length;
        const c = S.predict[i];
        setCase(c, c.corner);
        st.formula = '';
        paint();
        const exact = angleOfPort(c.corner, c.qh, c.hp);
        const right = Math.round(exact);
        const len = c.known.includes('QP') ? c.qp : null;
        const ghostAt = (a) => {
          const g = ghostOf({ corner: c.corner, a, qh: c.qh, hp: c.hp, len });
          st.ghost = { corner: c.corner, a, len, lands: g.lands };
          paint();
        };
        ctx.say(T.caseIntro[i]);
        ctx.afterVoice(
          () =>
            askChoice(
              ctx,
              sh,
              { q: T.lineQ, id: `pa-line-${k}`, list: S.lineLists[i], key: KEY, form: 'predict' },
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.angleQ,
                    small: T.angleSmall,
                    id: `pa-pred-${k}`,
                    unit: '°',
                    key: KEY,
                    form: 'predict',
                    ev: [KEY, right],
                    judge: (v) => {
                      ghostAt(v);
                      ctx.later(() => {
                        ghostAt(exact);
                        st.formula = `$${ANGLE_TEX[c.corner]} = \\${c.line}^{-1}(\\ldots) = ${displayTex(exact)}$`;
                        paint();
                      }, 1200);
                      if (v === right) {
                        ctx.later(() => ctx.afterVoice(other, 600), 1400);
                        return true;
                      }
                      ctx.later(
                        () =>
                          ctx.afterVoice(() => {
                            k += 1;
                            deal();
                          }, 1600),
                        1400,
                      );
                      return { say: T.predNo(v), next: true };
                    },
                  },
                  () => ctx.say(T.predOk, 'good'),
                ),
            ),
          200,
        );
        const other = () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.otherQ(c.corner),
              small: T.angleSmall,
              id: `pa-other-${k}`,
              unit: '°',
              key: KEY,
              form: 'reverse',
              judge: (v) => (v === Math.round(90 - exact) ? true : { say: T.otherNo(right, v) }),
            },
            () => {
              ctx.say(T.otherOk, 'good');
              ctx.afterVoice(next, 800);
            },
          );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the dial of gangway D ──
    const reverse = (next) => {
      const { qp, a } = S.reverse;
      const c = {
        qp,
        qh: qp * Math.sin((a * Math.PI) / 180),
        hp: qp * Math.cos((a * Math.PI) / 180),
        known: ['QP'],
      };
      setCase(c, 'P');
      F.tags = [];
      st.formula = `$\\widehat{QPH} = ${texN(a)}^\\circ$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'pa-reverse',
              unit: '°',
              key: KEY,
              form: 'reverse',
              judge: (v) => (Math.abs(v - (90 - a)) < 1e-9 ? true : { say: T.reverseNo(v) }),
            },
            () => {
              st.dial = 90 - a;
              st.asked = 'Q';
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — three lengths ──
    const three = (next) => {
      setCase(S.three, 'P');
      st.formula = '';
      paint();
      ctx.say(T.three);
      ctx.afterVoice(() => build(T.threeOk, next), 300);
    };

    // ── VARIER: Tom's sine at the wall ──
    const tom = (next) => {
      const c = S.cases[0];
      setCase(c, 'Q');
      st.tom = true;
      st.name = 'sin';
      F.num = 'QH';
      F.den = 'QP';
      st.formula = '';
      paint();
      ctx.say(T.tom);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.tomQ, id: 'pa-tom', list: S.tomList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.tomOk, 'good');
            ctx.afterVoice(() => {
              st.names = true;
              showGesture(ctx, sh, T.tomFixQ, T.buildHow);
              paint();
              st.onName = () => {
                if (pose(T.tomFixed)) {
                  st.onName = null;
                  st.tom = false;
                  ctx.afterVoice(next, 900);
                }
              };
            }, 400);
          }),
        300,
      );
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
    beats([live1, live2, dire, predict, reverse, three, tom, ecrire]).start();
  },
};
