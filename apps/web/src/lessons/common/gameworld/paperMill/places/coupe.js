/**
 * « Le moulin à papier » — place 2, « Le coupe-bande » (P2: the value of a⁻ⁿ — a fraction 1/aⁿ, a decimal writing, a
 * POSITIVE length). A strip of 1 m lies ON its ruler (900 px a metre). Above it a comb of blades: he slides its handle
 * (2 to 12 parts, the count read big) and presses ✂ — the strip falls in equal parts. He carries a part to the loupe:
 * down there it fills the width again and its ruler changes unit; the part then takes the strip's place for the next
 * cut. The formula line on top is written by the cuts: 1/10, 1/(10 × 10)… VIVRE (bookmarks, labels, confettis; three
 * cuts in two), DIRE, PRÉVOIR (in ten four times, in two four times, in five twice, in ten once), VARIER (Sami's
 * 0,25 m, Hugo's two slices of 10 cm, Hugo's 3⁻² = −6), ÉCRIRE, the window.
 */
import {
  BAND,
  LENS,
  STRIP,
  combAt,
  coupeDecor,
  lensSvg,
  combSvg,
  pieceHeld,
  pow,
  round,
  rulerSvg,
  stripSvg,
  texN,
  txtN,
  who,
  zeroSvg,
} from '../field';
import {
  askBoth,
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  playSteps,
  pull,
  scene,
  showGesture,
  tap,
} from './common';

const same = (a, b) => Math.abs(a - b) < 1e-12;
/** A part of the strip drawn at its true length on a ruler of 1 m (an arrow past the end when it is longer). */
const partSvg = (y, len, cls = '', name = '') => {
  const w = Math.min(STRIP.w, STRIP.w * len);
  return `<g class="pm-strip ${cls}"><rect x="${STRIP.x}" y="${y}" width="${round(w, 3)}" height="${BAND.stripH}" rx="3"/>${
    len > 1
      ? `<path d="M${STRIP.x + STRIP.w - 40} ${y + BAND.stripH / 2} l34 0" class="pm-more" marker-end="url(#pm-arrow-red)"/>`
      : ''
  }${name ? `<text x="${STRIP.x + Math.max(w, 160) + 10}" y="${y + BAND.stripH / 2 + 7}" class="pm-caption">${name}</text>` : ''}</g>`;
};

export default {
  enter(ctx) {
    const T = ctx.story.talk.coupe;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: coupeDecor() });
    const { sh } = sc;
    const st = {
      L: 1, // the piece in the upper band (m)
      name: 'bande',
      parts: 1, // the upper piece cut in `parts`
      gone: -1, // the part carried away
      comb: 6, // the comb's count
      combLive: false,
      pressed: false,
      carry: false,
      loupe: null, // { L, name } the part under the loupe
      his: null, // HIS length, marked on the loupe's ruler
      custom: null, // a scene drawn by a beat (the reverse, the trap)
      formula: '',
      people: ['Mme Garnier'],
      onCut: null,
      onCarry: null,
    };
    // what the walk reads (apps/web/e2e/paper-mill.mjs)
    sh.view.pmState = () => ({
      L: st.L,
      parts: st.parts,
      comb: st.comb,
      combLive: st.combLive,
      carry: st.carry,
      loupe: st.loupe ? st.loupe.L : null,
      his: st.his,
    });

    const paint = () => {
      let things = `<rect x="${STRIP.x - 18}" y="${BAND.loupeY - 36}" width="${STRIP.w + 36}" height="186" rx="12" class="pm-loupetable"/><text x="${STRIP.x}" y="${BAND.loupeY - 14}" class="pm-caption">sous la loupe</text>`;
      if (st.custom) things += st.custom;
      else {
        if (st.parts <= 1) things += stripSvg(BAND.stripY, BAND.stripH, st.L, { name: st.name });
        things += rulerSvg(BAND.rulerY, st.L);
        if (st.loupe) {
          things += stripSvg(BAND.loupeY, BAND.loupeH, st.loupe.L, { name: st.loupe.name });
          things += rulerSvg(BAND.loupeRuler, st.loupe.L, { his: st.his });
        }
      }
      st.people.forEach((p, i) => (things += who(p, 70 + i * 90, 700, 0.55)));
      things += zeroSvg(70 + st.people.length * 90, 700, 0.6);
      sc.set('things', things);
      let pieces = '';
      if (!st.custom) {
        if (st.parts > 1)
          pieces += stripSvg(BAND.stripY, BAND.stripH, st.L, { parts: st.parts, live: st.carry, gone: st.gone });
        pieces += combSvg(BAND.combY - 20, st.comb, { live: st.combLive, pressed: st.pressed });
      }
      pieces += lensSvg(st.carry);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 40, 'pm-formula');
    };

    // ── the comb: its handle slid, then ✂ pressed ──
    pull(ctx, sc, 'comb', {
      live: () => st.combLive,
      move: (id, at) => {
        const n = combAt(at[0]);
        if (n === st.comb) return;
        st.comb = n;
        ctx.sfx.tap?.();
        paint();
      },
      end: () => {},
    });
    tap(ctx, sc, 'press', () => {
      if (!st.combLive) return;
      ctx.touch?.();
      clearVerdict(ctx);
      st.combLive = false;
      st.pressed = true;
      st.parts = st.comb;
      ctx.sfx.page?.();
      paint();
      ctx.later(() => {
        st.pressed = false;
        paint();
        st.onCut?.(st.parts);
      }, 260);
    });
    // ── a part carried to the loupe (or clicked) ──
    const toLoupe = (i) => {
      if (!st.carry) return false;
      st.carry = false;
      st.gone = i;
      ctx.sfx.whoosh?.();
      paint();
      st.onCarry?.(i);
      return true;
    };
    carry(ctx, sc, {
      radius: 120,
      piece: (id) => {
        if (!st.carry || !id?.startsWith('cut:')) return null;
        const i = Number(id.split(':')[1]);
        const pw = (STRIP.w - 4 * (st.parts - 1)) / st.parts;
        return {
          at: [STRIP.x + i * (pw + 4) + pw / 2, BAND.stripY + BAND.stripH / 2],
          svg: (x, y) => pieceHeld(Math.max(pw, 6), x, y),
        };
      },
      targets: () => [{ c: [LENS.x, LENS.y] }, { c: [480, BAND.loupeY + 30] }],
      drop: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        return toLoupe(Number(id.split(':')[1]));
      },
      click: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        toLoupe(Number(id.split(':')[1]));
      },
    });

    /**
     * One cut in `a`: the comb answers, ✂ cuts in HIS count (another count is played, then « Recoller » undoes it); a
     * part carried to the loupe → then(). `names`: [the part's name].
     */
    const cutStep = ({ a, q, other, name }, then) => {
      st.parts = 1;
      st.gone = -1;
      st.combLive = true;
      const dock = () => showGesture(ctx, sh, q, T.combHow);
      dock();
      paint();
      st.onCut = (n) => {
        if (n !== a) {
          ctx.say(other(n), 'bad');
          const undo = ctx.button(T.undoBtn, `co-undo`, 'k2-btn');
          undo.onclick = () => {
            ctx.touch?.();
            clearVerdict(ctx);
            st.parts = 1;
            st.combLive = true;
            paint();
            dock();
          };
          sh.setDock(ctx.el(`<div class="pm-q k2-q" data-pm-q><p>${ctx.tex(q)}</p></div>`), undo);
          return;
        }
        st.carry = true;
        showGesture(ctx, sh, T.carryQ, T.carryHow);
        paint();
        st.onCarry = () => {
          st.loupe = { L: round(st.L / a, 12), name };
          paint();
          then();
        };
      };
    };
    /** The part under the loupe takes the strip's place: the next cut works on it. */
    const promote = () => {
      st.L = st.loupe.L;
      st.name = st.loupe.name;
      st.loupe = null;
      st.parts = 1;
      st.gone = -1;
      st.his = null;
    };
    /** The length of the part under the loupe: a decimal and a fraction's denominator, each judged alone. */
    const lengthAsk = ({ id, q, len, decNo, denNo, ev }, done) =>
      askBoth(
        ctx,
        sh,
        {
          id,
          q,
          small: T.lenSmall,
          key: KEY,
          form: 'explain',
          fields: [
            {
              id: `${id}-dec`,
              label: 'en écriture décimale',
              unit: 'm',
              ev: ev ? [KEY, len] : null,
              judge: (v) => {
                if (same(v, len)) return true;
                st.his = v;
                paint();
                return { say: decNo(v), family: v <= 0 ? 'negatif' : undefined };
              },
            },
            {
              id: `${id}-den`,
              label: 'en fraction',
              before: '$1 \\div$',
              unit: 'm',
              judge: (v) =>
                same(v, round(1 / len, 9)) ? true : { say: denNo(v), family: v <= 0 ? 'negatif' : undefined },
            },
          ],
        },
        done,
      );
    const reset = (o = {}) => {
      Object.assign(st, {
        L: 1,
        name: 'bande',
        parts: 1,
        gone: -1,
        combLive: false,
        carry: false,
        loupe: null,
        his: null,
        custom: null,
        formula: '',
        onCut: null,
        onCarry: null,
        ...o,
      });
      paint();
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTen, done: k > 0 },
          { text: T.goalTwo, done: k > 1 },
        ],
        ctx.place.name,
      );
    const frac = (a, n) => `\\dfrac{1}{${Array(n).fill(a).join(' \\times ')}}`;

    // ── VIVRE 1: bookmarks, labels, confettis — three cuts in ten ──
    const live1 = (next) => {
      sh.goals(null);
      reset();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.ten);
        const names = ['marque-page', 'étiquette', 'confetti'];
        const said = [T.bookmark, T.label, T.confetti];
        const before = [null, T.labels, T.confettis];
        const step = (k) => {
          if (k > 0) {
            promote();
            ctx.say(before[k]);
          }
          cutStep({ a: S.ten.a, q: T.combQ, other: T.combOther, name: names[k] }, () => {
            st.formula = k === 0 ? `$1 \\div 10 = \\dfrac{1}{10}$ m` : `$${frac(10, k + 1)}$ m`;
            paint();
            ctx.say(said[k], 'good');
            ctx.afterVoice(() => (k + 1 < S.ten.cuts ? step(k + 1) : ask()), 500);
          });
        };
        const ask = () =>
          lengthAsk(
            { id: 'co-ten', q: T.lenQ, len: pow(S.ten.a, -S.ten.cuts), decNo: T.decNo, denNo: T.denNo, ev: true },
            () => {
              st.his = null;
              st.formula = `$${frac(10, 3)} = 0{,}001$ m`;
              paint();
              ctx.say(T.tenOk, 'good');
              ctx.afterVoice(() => {
                goals(1);
                next();
              }, 900);
            },
          );
        step(0);
      }, 300);
    };
    // ── VIVRE 2: three cuts in two ──
    const live2 = (next) => {
      reset({ people: ['Sami'] });
      ctx.say(T.two);
      const names = ['moitié', 'quart', 'huitième'];
      const step = (k) => {
        if (k > 0) promote();
        cutStep({ a: S.two.a, q: T.twoQ, other: T.combOtherTwo, name: names[k] }, () => {
          st.formula = `$${frac(2, k + 1)}$ m`;
          paint();
          ctx.later(() => (k + 1 < S.two.cuts ? step(k + 1) : named()), 500);
        });
      };
      const named = () => {
        st.formula = `$${frac(2, 3)} = 2^{-3}$ m`;
        paint();
        ctx.say(T.twoNamed, 'good');
        ctx.afterVoice(
          () =>
            lengthAsk(
              { id: 'co-two', q: T.twoLenQ, len: pow(S.two.a, -S.two.cuts), decNo: T.twoDecNo, denNo: T.twoDenNo },
              () => {
                st.his = null;
                paint();
                ctx.say(T.twoOk, 'good');
                ctx.afterVoice(() => {
                  goals(2);
                  next();
                }, 900);
              },
            ),
          300,
        );
      };
      step(0);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      reset({ L: 0.01, name: 'étiquette', people: ['Mme Garnier'] });
      st.loupe = { L: 0.001, name: 'confetti' };
      st.formula = '$10^{-3}$ m';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'co-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = `$10^{-3} = ${frac(10, 3)}$`;
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'co-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: by eye, then the decimal length; the cutter plays the cuts; a new case after a miss ──
    const predict = (next) => {
      let k = 0;
      const said = [T.predict, T.case2, T.case3, T.case4];
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const len = pow(c.a, -c.n);
        reset({ people: ['Mme Garnier', 'Sami'] });
        st.formula = `$${c.a}^{-${c.n}}$ m`;
        paint();
        ctx.say(said[k % said.length]);
        ctx.afterVoice(
          () =>
            askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `co-est-${k}` }, () =>
              askNumber(
                ctx,
                sh,
                {
                  q: T.predictQ,
                  small: T.predictSmall,
                  id: `co-pred-${k}`,
                  unit: 'm',
                  key: KEY,
                  form: 'predict',
                  ev: [KEY, len],
                  judge: (v) => {
                    const right = same(v, len);
                    play(c, () => {
                      st.his = right ? null : v;
                      st.formula = `$${c.a}^{-${c.n}} = ${frac(c.a, c.n)} = ${texN(len, 8)}$ m`;
                      ctx.sfx.bonus?.();
                      paint();
                      if (right) {
                        ctx.say(T.predOk, 'good');
                        ctx.afterVoice(next, 1200);
                        return;
                      }
                      ctx.afterVoice(() => {
                        k += 1;
                        deal();
                      }, 1800);
                    });
                    if (right) return true;
                    return { say: T.predNo(v), next: true, family: v <= 0 ? 'negatif' : undefined };
                  },
                },
                () => {},
              ),
            ),
          300,
        );
      };
      /** The cutter plays n cuts in a, each part to the loupe. */
      const play = (c, then) =>
        playSteps(
          ctx,
          Array.from({ length: c.n }, (_, i) => () => {
            if (i > 0) promote();
            st.comb = c.a;
            st.parts = c.a;
            st.gone = 0;
            st.loupe = { L: round(st.L / c.a, 12), name: '' };
            ctx.sfx.page?.();
            paint();
          }),
          then,
          600,
        );
      deal();
    };

    // ── VARIER: the reverse — Sami's 0,25 m written 2^k ──
    const reverse = (next) => {
      reset({ people: ['Sami'] });
      const draw = (v) => {
        st.custom = `${partSvg(BAND.stripY, S.reverse.len, '', 'la part de Sami')}${rulerSvg(BAND.rulerY, 1)}${
          v === null
            ? ''
            : `${partSvg(BAND.loupeY, pow(2, v), 'pm-strip--his', `ta part : ${txtN(pow(2, v))} m`)}${rulerSvg(BAND.loupeRuler, 1, { label: false })}`
        }`;
        paint();
      };
      draw(null);
      st.formula = '$0{,}25$ m $= 2^{k}$ m';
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
              id: 'co-reverse',
              key: KEY,
              form: 'reverse',
              ev: [KEY, -2],
              judge: (v) => {
                if (!Number.isInteger(v) || Math.abs(v) > 8) return { say: 'Tape un exposant entier, entre −8 et 8.' };
                draw(v);
                if (v === -2) return true;
                return { say: T.reverseNo(v), family: v === 2 ? 'negatif' : undefined };
              },
            },
            () => {
              st.formula = '$2^{-2} = \\dfrac{1}{2 \\times 2} = 0{,}25$ m';
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — two slices of 10 cm are subtracted, not divided ──
    const trap = (next) => {
      reset({ people: ['Hugo'] });
      const slices = (laid) =>
        `${partSvg(BAND.stripY, 1 - S.trap.slice * S.trap.times, '', laid ? 'la bande de Hugo' : '')}${[0, 1]
          .map(
            (i) =>
              `<g class="pm-strip pm-strip--cut"><rect x="${round(STRIP.x + STRIP.w * (0.8 + 0.1 * i) + 8 + i * 6, 3)}" y="${BAND.stripY + 90}" width="${round(STRIP.w * S.trap.slice - 8, 3)}" height="${BAND.stripH}" rx="3"/><text x="${round(STRIP.x + STRIP.w * (0.85 + 0.1 * i) + 8 + i * 6, 3)}" y="${BAND.stripY + 180}" text-anchor="middle" class="pm-caption">10 cm</text></g>`,
          )
          .join(
            '',
          )}${rulerSvg(BAND.loupeRuler, 1, { label: false, his: laid ? 1 - S.trap.slice * S.trap.times : null })}`;
      st.custom = slices(false);
      st.formula = '$1 - 0{,}1 - 0{,}1 \\;\\;\\text{ou}\\;\\; 10^{-2}\\;?$';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'co-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
            st.custom = slices(true);
            st.formula = '$1 - 0{,}1 - 0{,}1 = 0{,}8$ m';
            paint();
            ctx.say(T.trapShow, 'good');
            ctx.afterVoice(next, 1200);
          }),
        300,
      );
    };

    // ── VARIER: Hugo's 3⁻² = −6 ──
    const hugo = (next) => {
      reset({ people: ['Hugo', 'Sami'], L: 1, name: 'bande' });
      st.parts = 3;
      st.gone = 0;
      st.loupe = { L: round(1 / 3, 12), name: 'un tiers' };
      st.formula = '$3^{-2} = -6 \\;?$';
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.hugoQ, id: 'co-hugo', list: S.hugoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.hugoOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.hugoValQ,
                    small: T.hugoValSmall,
                    id: 'co-hugo-val',
                    key: KEY,
                    form: 'decide',
                    judge: (v) => (v === 9 ? true : { say: T.hugoValNo(v), family: v < 0 ? 'negatif' : undefined }),
                  },
                  () => {
                    st.formula = '$3^{-2} = \\dfrac{1}{3 \\times 3} = \\dfrac{1}{9}$';
                    paint();
                    ctx.afterVoice(next, 700);
                  },
                ),
              400,
            );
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
    beats([live1, live2, dire, predict, reverse, trap, hugo, ecrire]).start();
  },
};
