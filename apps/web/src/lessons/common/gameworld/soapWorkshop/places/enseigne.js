/**
 * « La savonnerie » — place 3, « L’enseigne » (P4: the nature of the image — angles, parallel sides, right angles and
 * the kind of the figure kept; the lengths × |k|).
 * The office: the sign-maker's drawing software fills the scene — a centre O, a figure, « Appliquer » draws its image,
 * and a panel of property tags. VIVRE: the logo's rhombus at k = −2,4, applied, then the tags that say true carried onto
 * the image (each checked by the software's measure: a tag that says untrue glides back, the measure told), and the
 * image's side typed; the sign's right trapezoid at k = 1,5, its tags; Gabin's sign stretched in width only — an angle
 * changes. DIRE, PRÉVOIR (a figure and a ratio dealt, the nature of the image chosen BEFORE « Appliquer », a new figure
 * after a miss), VARIER (Arthur's 96°, then the angle typed), ÉCRIRE, the window. Every measure is taken on the drawn
 * image (`field.js › angleAt`, `sideOf`, `areaOf`).
 */
import { shuffle } from '../../kit2d/num';
import {
  SCR,
  angleAt,
  angleMark,
  areaOf,
  centreOf,
  centreSvg,
  planPx,
  raysSvg,
  rectPts,
  round,
  scalePoly,
  screenBtn,
  screenDecor,
  shapeSvg,
  sideOf,
  tagSvg,
  texN,
  txtN,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askNumber, beats, carry, clearVerdict, same, scene, showGesture, tap } from './common';

const rad = (a) => (a * Math.PI) / 180;
/** A parallelogram from its corner (x, y): a base, a slanted side of length `l` at `a` degrees. */
const parallelogram = (x, y, base, l, a) => {
  const [dx, dy] = [round(l * Math.cos(rad(a))), round(l * Math.sin(rad(a)))];
  return [
    [x, y],
    [round(x + base), y],
    [round(x + base + dx), round(y + dy)],
    [round(x + dx), round(y + dy)],
  ];
};
/** The panel's tags: where each waits (px), the chips laid on the image. */
const TAG_X = SCR.panel + 10;
const tagY = (i) => 130 + i * 56;

export default {
  enter(ctx) {
    const T = ctx.story.talk.enseigne;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: screenDecor() });
    const { sh } = sc;
    const R = S.rhombus;
    const LOGO = parallelogram(-6, 1.6, R.side, R.side, R.angle);
    const TZ = S.trapeze;
    const PANEL = [
      [1, 4.5],
      [1 + TZ.big, 4.5],
      [1 + TZ.small, 4.5 + TZ.h],
      [1, 4.5 + TZ.h],
    ];
    const st = {
      view: 'logo',
      plan: { ox: 300, oy: 200, s: 20 },
      fig: LOGO,
      k: R.k,
      applied: false,
      btn: null, // the software's button that answers his hand: 'apply', 'stretch'
      tags: [], // the tags waiting in the panel: { id, text, right, why }
      chips: [], // the tags laid on the image (their text)
      chipAt: [50, 290, 1], // x, y, columns: the logo's chips in a column on the left, clear of its image
      marks: [], // [figure, corner] the protractor readings shown: 'fig' or 'img'
      areas: false,
      stretched: null,
      his: '', // HIS chip (Arthur's 96°)
      who: ['Mme Perrin', 880],
      formula: '',
    };
    sh.view.svState = () => ({
      view: st.view,
      applied: st.applied,
      btn: st.btn,
      tags: st.tags.map((t) => t.id),
      chips: st.chips.length,
      stretched: Boolean(st.stretched),
      // the image's centre (px of the scene): where a tag is laid
      at: st.applied ? planPx(st.plan)(centreOf(img())) : null,
    });
    const img = () => scalePoly(st.fig, st.k);

    const paint = () => {
      const pl = st.plan;
      const P = planPx(pl);
      let things = '';
      let pieces = '';
      if (st.view === 'stretch') {
        things += shapeSvg(pl, st.fig) + angleMark(pl, st.fig, 0);
        if (st.stretched) {
          const pl2 = { ...pl, ox: pl.ox + 300 };
          things +=
            shapeSvg(pl2, st.stretched, { cls: 'sv-shape is-image' }) +
            angleMark(pl2, st.stretched, 0, { cls: 'sv-read is-no' });
        }
      } else {
        things += centreSvg(pl);
        if (st.applied) things += raysSvg(pl, st.fig, img());
        things += shapeSvg(pl, st.fig);
        if (st.applied) things += shapeSvg(pl, img(), { cls: 'sv-shape is-image' });
        for (const [which, i] of st.marks) things += angleMark(pl, which === 'img' ? img() : st.fig, i);
        if (st.areas) {
          // each area written beside its shape, on its right, at its middle's height
          const beside = (pts) => [Math.max(...pts.map((q) => P(q)[0])) + 14, P(centreOf(pts))[1] + 6];
          const [x1, y1] = beside(st.fig);
          const [x2, y2] = beside(img());
          things += `<text class="sv-read" x="${x1}" y="${y1}" text-anchor="start">${txtN(areaOf(st.fig))} cm²</text>`;
          things += `<text class="sv-read" x="${x2}" y="${y2}" text-anchor="start">${txtN(areaOf(img()))} cm²</text>`;
        }
        if (st.sides) {
          const [x, y] = P(centreOf([st.fig[0], st.fig[1]]));
          things += `<text class="sv-read" x="${x}" y="${y + 24}" text-anchor="middle">${txtN(sideOf(st.fig, 0))} cm</text>`;
          if (st.sides === 2) {
            const [x2, y2] = P(centreOf([img()[0], img()[1]]));
            things += `<text class="sv-read" x="${x2}" y="${y2 - 12}" text-anchor="middle">${txtN(sideOf(img(), 0))} cm</text>`;
          }
        }
        if (st.his && st.applied) {
          const [x, y] = P(centreOf(img()));
          things += `<text class="sv-read is-his" x="${x}" y="${y + 6}" text-anchor="middle">${st.his}</text>`;
        }
      }
      st.chips.forEach((t, i) => {
        const [x0, y0, cols] = st.chipAt;
        things += tagSvg(x0 + (i % cols) * 220, y0 + Math.floor(i / cols) * 50, t, { cls: 'is-laid' });
      });
      st.tags.forEach((t, i) => {
        pieces += tagSvg(TAG_X, tagY(i), t.text, { id: t.id });
      });
      if (st.btn === 'apply' || st.btnShown === 'apply')
        things += screenBtn(
          SCR.panel - 170,
          SCR.y + SCR.h - 58,
          st.btnWord ?? 'Appliquer ▶',
          'apply',
          st.btn === 'apply',
        );
      if (st.btn === 'stretch') things += screenBtn(SCR.panel - 170, SCR.y + SCR.h - 58, 'Étirer ↔', 'stretch', true);
      things += `<text class="sv-caption sv-caption--small" x="${SCR.x + 20}" y="${SCR.y + SCR.h - 30}" text-anchor="start">${st.view === 'stretch' ? '' : `rapport k = ${txtN(st.k)}`}</text>`;
      const [name, px] = st.who;
      things += who(name, px, 704, 0.72) + zeroSvg(770, 704, 0.85);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 26, 'sv-formula');
    };

    // ── the software's buttons, tapped ──
    tap(
      ctx,
      sc,
      'apply',
      () => st.onApply?.(),
      () => st.btn === 'apply',
    );
    tap(
      ctx,
      sc,
      'stretch',
      () => st.onStretch?.(),
      () => st.btn === 'stretch',
    );

    // ── the carry: a tag of the panel onto the image ──
    let onTag = () => false;
    carry(ctx, sc, {
      piece: (id) => {
        const i = st.tags.findIndex((t) => t.id === id);
        if (i < 0 || !st.applied) return null;
        const t = st.tags[i];
        return { at: [TAG_X + 105, tagY(i) + 23], svg: (x, y) => tagSvg(x - 105, y - 23, t.text) };
      },
      targets: () => (st.applied && st.tags.length ? [{ c: planPx(st.plan)(centreOf(img())) }] : []),
      drop: (id) => onTag(id),
      miss: () => clearVerdict(ctx),
      radius: 170,
    });
    /** The tags laid until every true one is on the image → `done()`. */
    const tagsGame = (list, measure, done) => {
      st.tags = shuffle(list, ctx.rand);
      let firstMiss = false;
      onTag = (id) => {
        const t = st.tags.find((x) => x.id === id);
        if (!t) return false;
        if (!t.right) {
          ctx.sfx.bad();
          if (!firstMiss) ctx.learn.miss(t.family ?? 'angle-k', {});
          firstMiss = true;
          measure(t.id);
          paint();
          ctx.say(t.why, 'bad');
          return false;
        }
        clearVerdict(ctx);
        st.tags = st.tags.filter((x) => x.id !== id);
        st.chips.push(t.text);
        measure(t.id);
        ctx.sfx.tap?.();
        paint();
        if (!st.tags.some((x) => x.right)) {
          st.tags = [];
          paint();
          if (!firstMiss) ctx.learn.ok(KEY, 'explain');
          ctx.later(done, 300);
        }
        return true;
      };
      paint();
      showGesture(ctx, sh, T.tagsQ, T.tagsHow);
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalLogo, done: k > 0 },
          { text: T.goalPanel, done: k > 1 },
          { text: T.goalStretch, done: k > 2 },
        ],
        ctx.place.name,
      );

    /** « Appliquer » waits for his tap → `then()`. */
    const apply = (then) => {
      st.btn = 'apply';
      paint();
      showGesture(ctx, sh, T.applyQ, T.applyHow);
      st.onApply = () => {
        st.btn = null;
        st.btnShown = 'apply';
        st.applied = true;
        ctx.sfx.whoosh?.();
        paint();
        then();
      };
    };

    // ── VIVRE 1: the logo, k = −2,4; its tags; the image's side typed ──
    const logo = (next) => {
      st.marks = [
        ['fig', 0],
        ['fig', 1],
      ];
      st.sides = 1;
      st.formula = `$\\text{losange} : ${texN(R.side)} \\text{ cm} \\qquad k = ${texN(R.k)}$`;
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.logo);
        ctx.afterVoice(
          () =>
            apply(() =>
              tagsGame(
                S.logoTags,
                (id) => {
                  if (id === 'angles' || id === 'anglesK') st.marks = [...st.marks, ['img', 0], ['img', 1]];
                },
                () =>
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.sideQ,
                      small: T.sideSmall,
                      id: 'en-side',
                      unit: 'cm',
                      key: KEY,
                      form: 'calc',
                      ev: [KEY, sideOf(img(), 0)],
                      judge: (v) => {
                        if (same(v, sideOf(img(), 0))) return true;
                        if (same(v, -sideOf(img(), 0))) return { say: T.sideNeg, family: 'k-negatif-aire' };
                        return { say: T.sideNo(v) };
                      },
                    },
                    () => {
                      st.sides = 2;
                      st.formula = `$${texN(-R.k)} \\times ${texN(R.side)} = ${texN(sideOf(img(), 0))} \\text{ cm}$`;
                      paint();
                      ctx.say(T.sideOk, 'good');
                      ctx.afterVoice(() => {
                        ctx.say(T.logoDone);
                        ctx.afterVoice(() => {
                          goals(1);
                          next();
                        }, 600);
                      }, 400);
                    },
                  ),
              ),
            ),
          300,
        );
      }, 300);
    };

    // ── VIVRE 2: the sign's right trapezoid, k = 1,5; its tags ──
    const panel = (next) => {
      st.view = 'panel';
      st.plan = { ox: 60, oy: 455, s: 32 };
      st.fig = PANEL;
      st.k = TZ.k;
      st.applied = false;
      st.btnShown = null;
      st.chips = [];
      st.chipAt = [380, 240, 1];
      st.marks = [
        ['fig', 0],
        ['fig', 3],
      ];
      st.sides = 0;
      st.areas = false;
      st.who = ['Gabin', 880];
      st.formula = `$\\text{trapèze} : ${texN(areaOf(PANEL))} \\text{ cm}^2 \\qquad k = ${texN(TZ.k)}$`;
      paint();
      ctx.say(T.panel);
      ctx.afterVoice(
        () =>
          apply(() => {
            st.areas = true;
            // (the image's bottom corner lies just over the figure's top one: its mark would sit on theirs)
            st.marks = [...st.marks, ['img', 3]];
            tagsGame(
              S.panelTags,
              () => {},
              () => {
                st.formula = `$${texN(areaOf(img()))} = ${texN(TZ.k * TZ.k)} \\times ${texN(areaOf(PANEL))}$`;
                paint();
                ctx.say(T.panelDone, 'good');
                ctx.afterVoice(() => {
                  goals(2);
                  next();
                }, 700);
              },
            );
          }),
        300,
      );
    };

    // ── VIVRE 3: Gabin's sign stretched in width only; the trap ──
    const stretch = (next) => {
      const Z = S.stretch;
      st.view = 'stretch';
      st.plan = { ox: 120, oy: 360, s: 40 };
      st.fig = parallelogram(0, 0, Z.side, Z.slant, Z.angle);
      st.chips = [];
      st.stretched = null;
      st.areas = false;
      st.applied = false;
      st.btnShown = null;
      st.formula = '';
      st.btn = 'stretch';
      paint();
      sh.setDock(); // the last step's card must not stay while the voice speaks
      ctx.say(T.stretch);
      st.onStretch = () => {
        st.btn = null;
        st.stretched = st.fig.map(([x, y]) => [round(x * Z.sx), y]);
        st.formula = `$${txtN(angleAt(st.fig, 0), 0)}^\\circ \\longrightarrow ${txtN(angleAt(st.stretched, 0), 0)}^\\circ$`;
        ctx.sfx.whoosh?.();
        paint();
        ctx.say(T.stretchSeen);
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.trapQ, id: 'en-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
              ctx.say(T.trapOk, 'good');
              ctx.afterVoice(() => {
                goals(3);
                next();
              }, 700);
            }),
          300,
        );
      };
      // (a quick hand may have stretched it already: the question it opened stays in the console)
      ctx.afterVoice(() => st.btn === 'stretch' && showGesture(ctx, sh, T.stretchQ, T.stretchHow), 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'en-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: a figure and a ratio dealt; its image's nature chosen BEFORE « Appliquer » ──
    const KINDS = {
      rectangle: [
        ['rectangle', 'un rectangle'],
        ['parallelogramme', 'un parallélogramme sans angle droit'],
        ['carre', 'un carré'],
      ],
      isocele: [
        ['isocele', 'un triangle isocèle'],
        ['quelconque', 'un triangle sans côtés égaux'],
        ['equilateral', 'un triangle équilatéral'],
      ],
      parallelogramme: [
        ['parallelogramme', 'un parallélogramme'],
        ['rectangle', 'un rectangle'],
        ['losange', 'un losange'],
      ],
    };
    const figureOf = (c) =>
      c.kind === 'rectangle'
        ? rectPts(1, 1, c.a, c.b)
        : c.kind === 'isocele'
          ? [
              [4.5, -1.5],
              [round(4.5 + c.base), -1.5],
              [round(4.5 + c.base / 2), round(-1.5 + c.h)],
            ]
          : parallelogram(1, 1, c.a, c.b, c.angle);
    const predict = (next) => {
      let n = 0;
      st.view = 'predict';
      st.plan = { ox: 300, oy: 330, s: 38 };
      st.chips = [];
      st.stretched = null;
      st.who = ['Mme Perrin', 880];
      const deal = () => {
        const c = S.predict[n % S.predict.length];
        st.fig = figureOf(c);
        st.k = c.k;
        st.applied = false;
        st.btnShown = null;
        st.marks = st.fig.map((p, i) => ['fig', i]).slice(0, c.kind === 'isocele' ? 3 : 2);
        st.formula = `$k = ${texN(c.k)}$`;
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ, choices: KINDS[c.kind], id: `en-est-${n}` }, (pick) =>
          apply(() => {
            st.marks = [...st.marks, ...st.marks.map(([, i]) => ['img', i])];
            paint();
            if (pick === c.kind) {
              if (n === 0) ctx.learn.ok(KEY, 'predict');
              ctx.sfx.good();
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 800);
              return;
            }
            ctx.sfx.bad();
            ctx.say(T.predNo, 'bad');
            ctx.afterVoice(() => {
              n += 1;
              deal();
            }, 1400);
          }),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: Arthur's « 64° × 1,5 = 96° », then the angle typed ──
    const arthur = (next) => {
      const A = S.arthur;
      st.view = 'arthur';
      st.plan = { ox: 200, oy: 500, s: 20 };
      st.fig = parallelogram(-2, 7, R.side, R.side, A.angle);
      st.k = A.k;
      st.applied = true;
      st.btnShown = null;
      st.chips = [];
      st.marks = [['fig', 0]];
      st.his = `${txtN(round(A.angle * A.k), 0)}° ?`;
      st.who = ['Arthur', 880];
      st.formula = `$${A.angle}^\\circ \\times ${texN(A.k)} = ${txtN(round(A.angle * A.k), 0)}^\\circ$`;
      paint();
      ctx.say(T.arthur);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.arthurQ, id: 'en-arthur', list: S.arthurList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.arthurOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.fixQ,
                    small: T.fixSmall,
                    label: T.fixField,
                    id: 'en-fix',
                    unit: '°',
                    key: KEY,
                    form: 'calc',
                    ev: [KEY, angleAt(img(), 0)],
                    judge: (v) => {
                      if (same(v, angleAt(img(), 0))) return true;
                      return { say: T.fixNo(v), family: same(v, A.angle * A.k) ? 'angle-k' : undefined };
                    },
                  },
                  () => {
                    st.his = '';
                    st.marks = [
                      ['fig', 0],
                      ['img', 0],
                    ];
                    st.formula = `$\\widehat{A'} = \\widehat{A} = ${A.angle}^\\circ$`;
                    paint();
                    ctx.say(T.fixOk, 'good');
                    ctx.afterVoice(next, 800);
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
    beats([logo, panel, stretch, dire, predict, arthur, ecrire]).start();
  },
};
