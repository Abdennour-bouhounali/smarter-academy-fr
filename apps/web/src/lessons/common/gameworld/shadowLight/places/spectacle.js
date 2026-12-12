/**
 * « Ombres et lumière » — place 3, « Le spectacle » (P3: the ratio read on two lengths; the link with Thalès).
 * The small hall: the shadow theatre from the side — the lamp O, a rail along its axis, the drap; the floor is a
 * ruler (2,2 px a cm for the dragon, 2,1 for the cat). Then Nour's pinhole box (8 px a cm).
 * VIVRE: the dragon slid on the rail until its shadow measures 98 cm, the tapes laid from the lamp, the ratio typed
 * (98 ÷ 28 and 3,85 ÷ 1,1); the cat's ratio typed, then the cat placed for it; the pinhole box opened, its ratio
 * typed with its sign (−0,25), the image's height. DIRE, PRÉVOIR (a puppet and its shadow, or a box, dealt; the ratio
 * typed; HIS ratio drawn beside the shadow; a new case after a miss), VARIER (a shadow from a ratio; the tilted
 * puppet — no Thalès; Hugo measured from the drap), ÉCRIRE, the window.
 * Every shadow is CAST from its ray (`field.js › castOnDrap`), never from the rule.
 */
import {
  TH,
  barsSvg,
  castOnDrap,
  drapSvg,
  dropShadow,
  hallDecor,
  label,
  lampSvg,
  pinholeSvg,
  puppetSvg,
  round,
  snapTo,
  tapeSvg,
  texN,
  thx,
  thy,
  txtN,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askNumber, beats, clearVerdict, go, scene, showGesture, slide } from './common';

const same = (a, b) => Math.abs(a - b) < 1e-6;
const m = (cm) => txtN(cm / 100);

export default {
  enter(ctx) {
    const T = ctx.story.talk.spectacle;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: hallDecor() });
    const { sh } = sc;
    const st = {
      view: 'stage', // 'stage' | 'box' | 'bars'
      k: 2.2,
      drap: S.dragon.drap,
      d: 200,
      h: S.dragon.h,
      name: 'dragon',
      live: false,
      tapes: [], // [[cm, words]]
      tilt: 0,
      box: null,
      bars: null,
      who: ['Mme Lefort', 560],
      formula: '',
    };
    sh.view.olState = () => ({ view: st.view, d: st.d, live: st.live, k: st.k, drap: st.drap });
    const shadowOf = () => castOnDrap(st.drap, st.d + st.tilt, st.h);
    const paint = () => {
      let things = '';
      if (st.view === 'stage') {
        things += lampSvg(st.k, st.drap) + drapSvg(st.k, st.drap);
        things += dropShadow(st.k, st.drap, st.d, st.h, { tilt: st.tilt });
        things += puppetSvg(st.k, st.d, st.h, { live: st.live, name: st.name, tilt: st.tilt });
        const s = shadowOf();
        things += label(
          thx(st.k, st.drap) - 12,
          Math.max(thy(st.k, s) - 10, 80),
          `ombre : ${txtN(round(s, 2))} cm`,
          'end',
          'ol-read',
        );
        things += label(
          thx(st.k, st.d) + 14,
          thy(st.k, st.h) - 4,
          `${txtN(st.h)} cm`,
          'start',
          'ol-caption ol-caption--small',
        );
        st.tapes.forEach(([cm, words], i) => {
          things += tapeSvg(st.k, cm, 556 + i * 34, words);
        });
      }
      if (st.view === 'box') things += pinholeSvg(st.box);
      if (st.view === 'bars') things += barsSvg(st.bars);
      const [name, px] = st.who;
      things += who(name, px, 706, 0.6) + zeroSvg(150, 706, 0.8);
      sc.set('things', things);
      sc.plate('formula', st.formula, 480, 22, 'ol-formula');
    };

    // ── the puppet on its rail: slid ──
    slide(ctx, sc, {
      live: (id) => id === 'puppet' && st.live,
      zone: (at) =>
        st.live &&
        st.view === 'stage' &&
        at[1] > 120 &&
        at[1] < 560 &&
        at[0] > TH.ox + 30 &&
        at[0] < thx(st.k, st.drap) - 20
          ? 'puppet'
          : null,
      move: (id, at) => {
        const d = snapTo((at[0] - TH.ox) / st.k, 5, 60, st.drap - 40);
        if (d === st.d) return;
        st.d = d;
        paint();
      },
      end: () => {
        clearVerdict(ctx);
        ctx.sfx.tap?.();
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalDragon, done: k > 0 },
          { text: T.goalCat, done: k > 1 },
          { text: T.goalBox, done: k > 2 },
        ],
        ctx.place.name,
      );
    /** The puppet slid until its shadow is `target`; → then(). */
    const placeIt = (target, { q, how, big, small }, then) => {
      st.live = true;
      paint();
      let tries = 0;
      const b = go(ctx, sh, T.placeBtn, `sp-place-${st.name}`, () => {
        clearVerdict(ctx);
        tries += 1;
        const s = round(shadowOf(), 6);
        if (tries === 1) ctx.evidence(true, KEY, round((st.drap * st.h) / target, 6), st.d);
        if (same(s, target)) {
          b.disabled = true;
          st.live = false;
          ctx.sfx.good();
          paint();
          then();
          return;
        }
        ctx.sfx.bad();
        ctx.say(s > target ? big(round(s, 2)) : small(round(s, 2)), 'bad');
      });
      showGesture(ctx, sh, q, how);
      sh.dock.append(b);
    };

    // ── VIVRE 1: the dragon ──
    const live1 = (next) => {
      const D = S.dragon;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.dragon);
        st.formula = `$\\text{dragon : } ${D.h} \\text{ cm} \\qquad \\text{ombre voulue : } ${D.shadow} \\text{ cm}$`;
        paint();
        ctx.afterVoice(
          () =>
            placeIt(D.shadow, { q: T.dragonQ, how: T.dragonHow, big: T.shadowBig, small: T.shadowSmall }, () => {
              st.tapes = [
                [st.d, `${m(st.d)} m`],
                [st.drap, `${m(st.drap)} m`],
              ];
              paint();
              ctx.say(T.dragonOk, 'good');
              ctx.afterVoice(
                () =>
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.ratioQ,
                      small: T.ratioSmall,
                      id: 'sp-ratio',
                      label: T.ratioField,
                      key: KEY,
                      form: 'calc',
                      ev: [KEY, round(D.shadow / D.h, 6)],
                      judge: (v) => {
                        if (same(v, round(D.shadow / D.h, 6))) return true;
                        if (v > 0 && v < 1) return { say: T.ratioInverse, family: 'inverse' };
                        if (same(v, round((D.drap - D.d) / D.d, 6)))
                          return { say: T.ratioGap, family: 'depuis-centre' };
                        return { say: T.ratioNo(v) };
                      },
                    },
                    () => {
                      st.formula = `$${D.shadow} \\div ${D.h} = ${texN(D.shadow / D.h)} \\qquad ${texN(D.drap / 100)} \\div ${texN(D.d / 100)} = ${texN(D.drap / D.d)}$`;
                      paint();
                      ctx.say(T.ratioOk, 'good');
                      ctx.afterVoice(() => {
                        goals(1);
                        next();
                      }, 700);
                    },
                  ),
                400,
              );
            }),
          300,
        );
      }, 300);
    };

    // ── VIVRE 2: the cat — its ratio typed, then the cat placed for it ──
    const live2 = (next) => {
      const C = S.cat;
      st.k = 2.1;
      st.drap = C.drap;
      st.d = 200;
      st.h = C.h;
      st.name = 'chat';
      st.tapes = [[C.drap, `${m(C.drap)} m`]];
      st.formula = `$\\text{chat : } ${C.h} \\text{ cm} \\qquad \\text{ombre voulue : } ${texN(C.shadow)} \\text{ cm}$`;
      paint();
      ctx.say(T.cat);
      const k = round(C.shadow / C.h, 6);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.catKQ,
              small: T.ratioSmall,
              id: 'sp-cat-k',
              label: T.ratioField,
              key: KEY,
              form: 'calc',
              judge: (v) =>
                same(v, k) ? true : v > 0 && v < 1 ? { say: T.ratioInverse, family: 'inverse' } : { say: T.catKNo(v) },
            },
            () => {
              st.formula = `$k = ${texN(C.shadow)} \\div ${C.h} = ${texN(k)}$`;
              paint();
              ctx.afterVoice(
                () =>
                  placeIt(C.shadow, { q: T.catPlaceQ, how: T.catHow, big: T.catBig, small: T.catSmall }, () => {
                    st.tapes = [
                      [st.d, `${m(st.d)} m`],
                      [st.drap, `${m(st.drap)} m`],
                    ];
                    st.formula = `$${texN(C.drap / 100)} \\div ${texN(k)} = ${texN(C.drap / 100 / k)} \\text{ m}$`;
                    paint();
                    ctx.say(T.catOk, 'good');
                    ctx.afterVoice(() => {
                      goals(2);
                      next();
                    }, 700);
                  }),
                300,
              );
            },
          ),
        300,
      );
    };

    // ── VIVRE 3: the pinhole box — the sign from the side ──
    const live3 = (next) => {
      const P = S.pinhole;
      st.view = 'box';
      st.box = { ...P, open: false };
      st.who = ['Nour', 820];
      st.formula = '';
      paint();
      ctx.say(T.box);
      ctx.afterVoice(() => {
        const b = go(ctx, sh, T.boxBtn, 'sp-box-open', () => {
          b.disabled = true;
          st.box.open = true;
          ctx.sfx.whoosh?.();
          paint();
          ctx.say(T.boxSeen);
          const k = round(-P.screen / P.d, 6);
          const img = round(Math.abs(castOnDrap(-P.screen, P.d, P.candle)), 6);
          ctx.afterVoice(
            () =>
              askNumber(
                ctx,
                sh,
                {
                  q: T.boxKQ,
                  small: T.ratioSmall,
                  id: 'sp-box-k',
                  label: T.ratioField,
                  key: KEY,
                  form: 'calc',
                  judge: (v) => {
                    if (same(v, k)) return true;
                    if (same(v, -k)) return { say: T.boxPositive, family: 'meme-cote' };
                    if (Math.abs(v) > 1) return { say: T.boxInverse, family: 'inverse' };
                    return { say: T.boxKNo(v) };
                  },
                },
                () => {
                  st.formula = `$k = -\\tfrac{${texN(P.screen)}}{${P.d}} = ${texN(k)}$`;
                  paint();
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.boxHQ,
                      small: T.boxHSmall,
                      id: 'sp-box-h',
                      unit: 'cm',
                      key: KEY,
                      form: 'calc',
                      judge: (v) => (same(v, img) ? true : { say: T.boxHNo(v) }),
                    },
                    () => {
                      st.formula = `$${texN(-k)} \\times ${P.candle} = ${texN(img)} \\text{ cm}$`;
                      paint();
                      ctx.say(T.boxOk, 'good');
                      ctx.afterVoice(() => {
                        goals(3);
                        next();
                      }, 700);
                    },
                  );
                },
              ),
            300,
          );
        });
        sh.setDock(b);
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.view = 'stage';
      st.k = 2.2;
      st.drap = S.dragon.drap;
      st.d = S.dragon.d;
      st.h = S.dragon.h;
      st.name = 'dragon';
      st.tapes = [
        [S.dragon.d, `${m(S.dragon.d)} m`],
        [S.dragon.drap, `${m(S.dragon.drap)} m`],
      ];
      st.who = ['Mme Lefort', 560];
      st.formula = '';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'sp-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: a puppet and its shadow, or a box, dealt; the ratio typed; HIS ratio drawn ──
    const predict = (next) => {
      let n = 0;
      const deal = () => {
        const c = S.predict[n % S.predict.length];
        const right = c.kind === 'drap' ? round(c.s / c.h, 6) : round(-c.screen / c.d, 6);
        if (c.kind === 'drap') {
          st.view = 'bars';
          st.bars = { h: c.h, s: c.s };
        } else {
          st.view = 'box';
          st.box = { d: c.d, screen: c.screen, candle: S.pinhole.candle, open: true };
        }
        st.formula = '';
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `sp-est-${n}` }, () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(c),
              small: T.predictSmall,
              id: `sp-pred-${n}`,
              label: T.ratioField,
              key: KEY,
              form: 'predict',
              ev: [KEY, right],
              judge: (v) => {
                if (c.kind === 'drap') st.bars = { h: c.h, s: c.s, his: round(Math.abs(v) * c.h, 3) };
                ctx.sfx.whoosh?.();
                paint();
                if (same(v, right)) return true;
                ctx.later(
                  () =>
                    ctx.afterVoice(() => {
                      n += 1;
                      deal();
                    }, 1400),
                  300,
                );
                return {
                  say: T.predNo(v),
                  next: true,
                  family: same(v, -right)
                    ? 'meme-cote'
                    : Math.abs(v) < 1 !== Math.abs(right) < 1
                      ? 'inverse'
                      : undefined,
                };
              },
            },
            () => {
              st.formula =
                c.kind === 'drap'
                  ? `$${texN(c.s)} \\div ${c.h} = ${texN(right)}$`
                  : `$k = -\\tfrac{${texN(c.screen)}}{${c.d}} = ${texN(right)}$`;
              paint();
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — a shadow from a ratio ──
    const reverse = (next) => {
      const R = S.reverse;
      const s = round(R.k * R.h, 6);
      st.view = 'bars';
      st.bars = { h: R.h, s: 0 };
      st.formula = `$k = ${texN(R.k)}$`;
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
              id: 'sp-reverse',
              unit: 'cm',
              key: KEY,
              form: 'reverse',
              judge: (v) => (same(v, s) ? true : { say: T.reverseNo(v), family: v < R.h ? 'inverse' : undefined }),
            },
            () => {
              st.bars = { h: R.h, s };
              st.formula = `$${texN(R.k)} \\times ${R.h} = ${texN(s)} \\text{ cm}$`;
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — the tilted puppet ──
    const trap = (next) => {
      st.view = 'stage';
      st.tapes = [];
      st.tilt = -24;
      st.who = ['Basile', 560];
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'sp-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
            ctx.say(T.trapOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };

    // ── VARIER: Hugo measured from the drap ──
    const hugo = (next) => {
      const Hg = S.hugo;
      st.tilt = 0;
      st.d = Hg.d;
      st.drap = Hg.drap;
      st.tapes = [[Hg.d, `${m(Hg.d)} m`]];
      st.who = ['Hugo', 560];
      st.formula = `$${texN((Hg.drap - Hg.d) / 100)} \\div ${texN(Hg.d / 100)} = ${texN((Hg.drap - Hg.d) / Hg.d)}$`;
      paint();
      ctx.say(T.hugo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.hugoQ, id: 'sp-hugo', list: S.hugoList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.hugoOk, 'good');
            st.tapes = [
              [Hg.d, `${m(Hg.d)} m`],
              [Hg.drap, `${m(Hg.drap)} m`],
            ];
            paint();
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.fixQ,
                    small: T.fixSmall,
                    id: 'sp-fix',
                    label: T.ratioField,
                    key: KEY,
                    form: 'decide',
                    judge: (v) =>
                      same(v, round(Hg.drap / Hg.d, 6)) ? true : { say: T.fixNo(v), family: 'depuis-centre' },
                  },
                  () => {
                    st.formula = `$${texN(Hg.drap / 100)} \\div ${texN(Hg.d / 100)} = ${texN(Hg.drap / Hg.d)}$`;
                    paint();
                    ctx.say(T.fixOk, 'good');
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
    beats([live1, live2, live3, dire, predict, reverse, trap, hugo, ecrire]).start();
  },
};
