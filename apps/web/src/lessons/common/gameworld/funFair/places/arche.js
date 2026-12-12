/**
 * « La fête foraine » — place 3, « L’arche lumineuse » (P3, conservation: a measure of an image — a length, an angle,
 * an area — found from the original without measuring the image). The sun sign lies on its tarpaulin: six identical
 * rays, each the image of the previous one by the rotation of 60° about the disc's centre; ray 1 alone is measured, the
 * others are under their film. VIVRE 1: he lays M. Diallo's four tags on ray 3 — the ghost of ray 1 turns 120° onto it,
 * a tag on the homologous part sticks, on another part it stays where HE dropped it —, then peels the film. VIVRE 2:
 * the order form (the strip around one ray, around six, the plexiglas), a wrong total laid as strips or sheets. VIVRE 3:
 * two rods of 2,9 m from the centre to two neighbouring tips, a third one closes the triangle exactly: the garland is
 * 2,9 m. DIRE, PRÉVOIR (other suns of the catalogue; a miss: a new one), VARIER (the 9-ray sun read back, the snack
 * bar's hand-made sun, Jules's 60°), ÉCRIRE. Design: docs/reports/DESIGN_2D_ROTATION.md « Place 3 ».
 */
import {
  SUN,
  archeDecor,
  arcSvg,
  axisOf,
  ghostSvg,
  label,
  polar,
  rayMeasures,
  rayOf,
  sunPx,
  sunSvg,
  txtN,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askEstimate, askNumber, beats, carry, clearVerdict, dock, same, scene } from './common';

/** Ray 1's measures, written on it and on M. Diallo's four tags. */
const M1 = rayMeasures();
const MEAS = {
  side: `${txtN(M1.side)} m`,
  base: `${txtN(M1.base)} m`,
  tip: `≈ ${Math.round(M1.tipAngle)}°`,
  inside: `${txtN(M1.area)} m²`,
};
/** The four tags of ray 1: their part, their text. */
const TAGS = ['side', 'base', 'tip', 'inside'].map((id) => ({ id, part: id, text: MEAS[id] }));
const TAG_HOME = (i) => [885, 130 + i * 74];
const pts = (poly) => poly.map((p) => sunPx(p).join(',')).join(' ');
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** The parts of ray k, each a point where a tag lands (metres): its tip, the middle of its base, of its sides, its inside. */
function partsOf(k, o = {}) {
  const [L, Tp, R] = rayOf(k, o);
  const c = [(L[0] + Tp[0] + R[0]) / 3, (L[1] + Tp[1] + R[1]) / 3];
  return [
    { part: 'tip', at: Tp },
    { part: 'base', at: mid(L, R) },
    { part: 'side', at: mid(L, Tp) },
    { part: 'side', at: mid(Tp, R) },
    { part: 'inside', at: c },
  ];
}
/** A tag: large in the hand, small once it sticks on its part (four on one ray never cover one another). */
const tagSvg = (x, y, text, cls = '') =>
  /is-ok/.test(cls)
    ? `<g class="ff-tagp ${cls}" transform="translate(${x} ${y})"><rect x="-38" y="-14" width="76" height="28" rx="8"/><text y="6" text-anchor="middle">${text}</text></g>`
    : `<g class="ff-tagp ${cls}" transform="translate(${x} ${y})"><rect x="-50" y="-20" width="100" height="40" rx="10"/><text y="7" text-anchor="middle">${text}</text></g>`;
/** Where a tag stuck on `part` of ray k sits (the scene): the tip's beyond the tip, a side's outside its side. */
function okAt(k, part) {
  const [L, Tp, R] = rayOf(k);
  if (part === 'tip') return sunPx(polar(SUN.tip + 0.25, axisOf(k)));
  if (part === 'base') return sunPx(mid(L, R));
  if (part === 'side') {
    const m = mid(L, Tp);
    const u = [Tp[0] - L[0], Tp[1] - L[1]];
    const n = Math.hypot(u[0], u[1]);
    return sunPx([m[0] - (0.5 * u[1]) / n, m[1] + (0.5 * u[0]) / n]);
  }
  return sunPx([(L[0] + Tp[0] + R[0]) / 3, (L[1] + Tp[1] + R[1]) / 3]);
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.arche;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: archeDecor() });
    const { sh } = sc;
    const st = {
      phase: 'intro',
      n: S.n,
      rays: null, // { k: ray } a sun of other rays (the catalogue, the snack bar)
      film: [2, 3, 4, 5, 6],
      lit: [],
      odd: null,
      ghost: null, // degrees: ray 1's ghost turned
      measures: true, // ray 1's measures written on it
      tags: {}, // id → { at: [x, y] scene, state: 'home' | 'ok' | 'his', text }
      tagTo: 3, // the ray the tags go to
      sel: null,
      rods: [], // [a (metres), b (metres), cls]
      pile: 0, // rods left on the pile
      strips: [], // rays outlined as HIS strip
      sheets: [], // rays filled as HIS sheets
      people: ['M. Diallo'],
      formula: '',
    };
    sh.view.ffState = () => ({
      phase: st.phase,
      tags: Object.fromEntries(Object.entries(st.tags).map(([k, v]) => [k, v.state])),
      film: st.film.slice(),
      rods: st.rods.length,
      pile: st.pile,
      n: st.n,
    });

    const paint = () => {
      let things = sunSvg({ n: st.n, film: st.film, lit: st.lit, rays: st.rays, odd: st.odd });
      st.strips.forEach((k) => {
        things += `<polygon points="${pts(st.rays?.[k] ?? rayOf(k, { n: st.n }))}" class="ff-strip is-his"/>`;
      });
      st.sheets.forEach((k) => {
        things += `<polygon points="${pts(st.rays?.[k] ?? rayOf(k, { n: st.n }))}" class="ff-sheet is-his"/>`;
      });
      if (st.ghost !== null) {
        things += ghostSvg(st.ghost);
        const [cx, cy] = sunPx([0, 0]);
        things += arcSvg(cx, cy, 60, axisOf(1), st.ghost, 'ff-ring-arc');
      }
      if (st.measures && st.n === 6 && !st.rays) {
        const P = partsOf(1);
        things += label(...sunPx(P[0].at).map((v, i) => v + (i ? 26 : 22)), MEAS.tip, 'ff-measure');
        things += label(...sunPx(P[1].at).map((v, i) => v + (i ? -8 : -34)), MEAS.base, 'ff-measure');
        things += label(...sunPx(P[3].at).map((v, i) => v + (i ? 26 : 14)), MEAS.side, 'ff-measure');
        things += label(...sunPx(P[4].at).map((v, i) => v + (i ? 6 : 0)), MEAS.inside, 'ff-measure ff-measure--small');
      }
      st.rods.forEach(([a, b, cls]) => {
        const [p, q] = [sunPx(a), sunPx(b)];
        things += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="ff-rod ${cls ?? ''}"/>`;
      });
      things += zeroSvg(50, 708, 0.72);
      st.people.forEach((p, i) => {
        things += who(p, 880 - i * 66, 708, 0.6);
      });
      sc.set('things', things);
      // the parts of the ray the tags go to (a tap after a tag: its own hit target)
      let pieces = '';
      if (st.tagTo && Object.values(st.tags).some((t) => t.state !== 'ok'))
        partsOf(st.tagTo).forEach((p, i) => {
          const [x, y] = sunPx(p.at);
          pieces += `<circle cx="${x}" cy="${y}" r="20" class="ff-part" data-ff-part="${p.part}:${i}"/>`;
        });
      Object.entries(st.tags).forEach(([id, t]) => {
        pieces += `<g data-ff-piece="${id}">${tagSvg(t.at[0], t.at[1], t.text, `${t.state === 'ok' ? 'is-ok' : ''}${t.state === 'his' ? ' is-his' : ''}${st.sel === id ? ' is-sel' : ''}`)}</g>`;
      });
      for (let i = 0; i < st.pile; i += 1)
        pieces += `<g data-ff-piece="rod"><line x1="${40 + i * 30}" y1="220" x2="${40 + i * 30}" y2="510" class="ff-rod is-pile"/><rect x="${26 + i * 30}" y="214" width="28" height="302" class="ff-hit"/></g>`;
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 30, 'ff-formula');
    };

    // ── the carry: a tag onto a part of a ray, a rod onto the sign ──
    const tagState = { onDrop: null };
    const rodState = { slots: [], onDrop: null };
    carry(ctx, sc, {
      radius: 48,
      piece: (id) => {
        if (id === 'rod') {
          if (!st.pile || !rodState.onDrop) return null;
          const x = 40 + (st.pile - 1) * 30;
          return {
            at: [x, 365],
            svg: (px, py) => `<line x1="${px}" y1="${py - 145}" x2="${px}" y2="${py + 145}" class="ff-rod is-his"/>`,
          };
        }
        const t = st.tags[id];
        if (!t || t.state === 'ok' || !tagState.onDrop) return null;
        return { at: t.at, svg: (x, y) => tagSvg(x, y, t.text, 'is-lifted') };
      },
      targets: (id) =>
        id === 'rod'
          ? rodState.slots
          : partsOf(st.tagTo).map((p) => ({ c: sunPx(p.at), part: p.part, at: sunPx(p.at) })),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'rod') return rodState.onDrop(slot);
        st.sel = null;
        return tagState.onDrop(id, slot);
      },
      click: (id) => {
        if (id === 'rod') {
          if (rodState.onDrop && rodState.slots.length) rodState.onDrop(rodState.slots[0]);
          return;
        }
        if (!tagState.onDrop || st.tags[id]?.state === 'ok') return;
        ctx.sfx.tap?.();
        st.sel = st.sel === id ? null : id;
        paint();
      },
    });
    // the tap path: a tag touched, then a part of the ray; a ray's film peeled
    const peel = { on: null };
    ctx.on(sh.svg, 'click', (e) => {
      const part = e.target.closest?.('[data-ff-part]')?.dataset.ffPart;
      if (part && st.sel && tagState.onDrop) {
        const [name, i] = part.split(':');
        const p = partsOf(st.tagTo)[Number(i)];
        const id = st.sel;
        st.sel = null;
        clearVerdict(ctx);
        tagState.onDrop(id, { part: name, at: sunPx(p.at) });
        return;
      }
      const ray = e.target.closest?.('[data-ff-ray]')?.dataset.ffRay;
      if (peel.on && (ray || part)) peel.on(Number(ray ?? st.tagTo));
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTags, done: k > 0 },
          { text: T.goalOrder, done: k > 1 },
          { text: T.goalGarland, done: k > 2 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: les mesures d'un rayon ──
    const live1 = (next) => {
      st.phase = 'tags';
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.words);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.diallo);
          TAGS.forEach((t, i) => {
            st.tags[t.id] = { at: TAG_HOME(i), state: 'home', text: t.text, part: t.part };
          });
          st.tagTo = 3;
          paint();
          dock(ctx, sh, T.tagQ, T.tagHow);
          tagState.onDrop = (id, slot) => {
            const t = st.tags[id];
            st.ghost = 120;
            if (slot.part === t.part) {
              ctx.sfx.good();
              t.state = 'ok';
              t.at = okAt(st.tagTo, t.part);
              paint();
              ctx.say(T.tagOk, 'good');
              if (Object.values(st.tags).every((x) => x.state === 'ok')) {
                tagState.onDrop = null;
                ctx.afterVoice(() => {
                  dock(ctx, sh, T.peelQ);
                  peel.on = (k) => {
                    if (k !== 3) return;
                    peel.on = null;
                    ctx.sfx.whoosh?.();
                    st.film = st.film.filter((x) => x !== 3);
                    st.lit = [3];
                    st.formula = '$A_3B_3 = A_1B_1$';
                    sh.setDock();
                    paint();
                    ctx.say(T.peeled, 'good');
                    ctx.afterVoice(() => {
                      goals(1);
                      next();
                    }, 900);
                  };
                }, 600);
              }
              return true;
            }
            ctx.sfx.bad();
            t.state = 'his';
            t.at = slot.at;
            paint();
            ctx.say(T.tagNo, 'bad');
            return true;
          };
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: la commande ──
    const live2 = (next) => {
      st.phase = 'order';
      st.tags = {};
      st.ghost = null;
      st.lit = [];
      st.formula = '';
      paint();
      ctx.say(T.order);
      const strip = 4.8;
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.stripQ,
              small: T.unitSmall,
              id: 'ar-strip',
              unit: 'm',
              key: KEY,
              form: 'choose',
              ev: [KEY, strip],
              judge: (v) => (same(v, strip) ? true : { say: T.stripNo(v) }),
            },
            () => {
              st.formula = '$1{,}5 + 1{,}5 + 1{,}8 = 4{,}8$ m';
              paint();
              ctx.say(T.stripOk, 'good');
              ctx.afterVoice(
                () =>
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.stripAllQ,
                      small: T.unitSmall,
                      id: 'ar-strip6',
                      unit: 'm',
                      key: KEY,
                      form: 'choose',
                      ev: [KEY, 28.8],
                      judge: (v) => {
                        const k = Math.round((v / strip) * 1e6) / 1e6;
                        st.strips = Number.isInteger(k) ? Array.from({ length: Math.min(6, k) }, (_, i) => i + 1) : [];
                        paint();
                        return same(v, 28.8) ? true : { say: T.stripAllNo(v, k) };
                      },
                    },
                    () => {
                      st.strips = [];
                      st.formula = '$6 \\times 4{,}8 = 28{,}8$ m';
                      paint();
                      ctx.say(T.stripAllOk, 'good');
                      ctx.afterVoice(
                        () =>
                          askNumber(
                            ctx,
                            sh,
                            {
                              q: T.plexiQ,
                              small: T.unitSmall,
                              id: 'ar-plexi',
                              unit: 'm²',
                              key: KEY,
                              form: 'choose',
                              ev: [KEY, 6.48],
                              judge: (v) => {
                                const k = Math.round((v / 1.08) * 1e6) / 1e6;
                                st.sheets = Number.isInteger(k)
                                  ? Array.from({ length: Math.min(6, k) }, (_, i) => i + 1)
                                  : [];
                                paint();
                                return same(v, 6.48) ? true : { say: T.plexiNo(v, k) };
                              },
                            },
                            () => {
                              st.sheets = [];
                              st.formula = '$6 \\times 1{,}08 = 6{,}48$ m²';
                              sh.setDock();
                              paint();
                              ctx.say(T.plexiOk, 'good');
                              ctx.afterVoice(() => {
                                goals(2);
                                next();
                              }, 900);
                            },
                          ),
                        400,
                      );
                    },
                  ),
                400,
              );
            },
          ),
        300,
      );
    };

    // ── VIVRE 3: la guirlande des pointes — two rods, a third one closes the triangle ──
    const live3 = (next) => {
      st.phase = 'garland';
      st.formula = '';
      st.film = [];
      st.measures = true;
      st.people = ['Maëlle', 'M. Diallo'];
      paint();
      const T1 = polar(SUN.tip, axisOf(1));
      const T2 = polar(SUN.tip, axisOf(2));
      ctx.say(T.garland);
      ctx.afterVoice(() => {
        st.pile = 3;
        const want = [
          { c: sunPx(mid([0, 0], T1)), rod: [[0, 0], T1] },
          { c: sunPx(mid([0, 0], T2)), rod: [[0, 0], T2] },
        ];
        rodState.slots = want.slice();
        paint();
        dock(ctx, sh, T.rodsQ, T.rodsHow);
        rodState.onDrop = (slot) => {
          ctx.sfx.tap?.();
          st.rods.push([...slot.rod, 'is-ok']);
          st.pile -= 1;
          rodState.slots = rodState.slots.filter((s) => s !== slot);
          paint();
          if (st.rods.length === 2) {
            st.ghost = null;
            st.formula = '$\\widehat{T_1OT_2} = 60^\\circ$';
            paint();
            ctx.say(T.rodsOn);
            rodState.slots = [{ c: sunPx(mid(T1, T2)), rod: [T1, T2] }];
            // the third rod may already lie there when the sentence ends: then no question comes back
            ctx.afterVoice(() => st.rods.length === 2 && dock(ctx, sh, T.thirdQ, T.rodsHow), 300);
          } else if (st.rods.length === 3) {
            rodState.onDrop = null;
            rodState.slots = [];
            sh.setDock();
            ctx.sfx.good();
            st.formula = '$OT_1 = OT_2 = T_1T_2$';
            paint();
            ctx.say(T.closed, 'good');
            ctx.afterVoice(() => garlandAsk(), 600);
          }
          return true;
        };
      }, 300);
      const garlandAsk = () =>
        askNumber(
          ctx,
          sh,
          {
            q: T.garlandQ,
            small: T.unitSmall,
            id: 'ar-garland',
            unit: 'm',
            key: KEY,
            form: 'choose',
            ev: [KEY, 2.9],
            judge: (v) => {
              const u = [(T2[0] - T1[0]) / SUN.tip, (T2[1] - T1[1]) / SUN.tip];
              st.rods = st.rods.filter((r) => r[2] !== 'is-his');
              if (v > 0 && v < 10) st.rods.push([T1, [T1[0] + u[0] * v, T1[1] + u[1] * v], 'is-his']);
              paint();
              return same(v, 2.9) ? true : { say: T.garlandNo(v, v > 2.9) };
            },
          },
          () => {
            st.rods = st.rods.filter((r) => r[2] !== 'is-his');
            paint();
            ctx.say(T.garlandOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.allQ,
                    small: T.unitSmall,
                    id: 'ar-garland6',
                    unit: 'm',
                    key: KEY,
                    form: 'choose',
                    ev: [KEY, 17.4],
                    judge: (v) => (same(v, 17.4) ? true : { say: T.allNo(v) }),
                  },
                  () => {
                    st.formula = '$6 \\times 2{,}9 = 17{,}4$ m';
                    sh.setDock();
                    paint();
                    ctx.say(T.allOk, 'good');
                    ctx.afterVoice(() => {
                      goals(3);
                      next();
                    }, 900);
                  },
                ),
              400,
            );
          },
        );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      st.rods = [];
      st.pile = 0;
      st.people = ['M. Diallo'];
      st.formula = "$A'B' = AB$";
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'ar-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = '$360^\\circ \\div 6 = 60^\\circ$';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ar-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    /** A sun of the catalogue: n rays of half-base `half` and height `h` (metres). */
    const raysOf = (n, half, h) =>
      Object.fromEntries(
        Array.from({ length: n }, (_, i) => [i + 1, rayOf(i + 1, { n, mid: SUN.mid, half, tip: SUN.mid + h })]),
      );

    // ── PRÉVOIR: a sun of the catalogue; by eye, then the angle, the strip, the plexiglas; a miss: a new sun ──
    const predict = (next) => {
      st.phase = 'predict';
      st.measures = false;
      let k = 0;
      let first = true;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.n = c.n;
        st.rays = raysOf(c.n, c.base / 2, c.height);
        st.film = [];
        st.strips = [];
        st.sheets = [];
        st.formula = `${c.n} rayons : côtés $${String(c.side).replace('.', '{,}')}$ m, base $${String(c.base).replace('.', '{,}')}$ m, aire $${String(c.area).replace('.', '{,}')}$ m²`;
        paint();
        const miss = (say) => {
          first = false;
          ctx.say(say, 'bad');
          sh.setDock();
          ctx.afterVoice(() => {
            ctx.say(T.next);
            ctx.afterVoice(() => {
              k += 1;
              deal();
            }, 300);
          }, 1600);
          return { next: true };
        };
        const angle = 360 / c.n;
        const strip = Math.round(c.n * (2 * c.side + c.base) * 1e6) / 1e6;
        const plexi = Math.round(c.n * c.area * 1e6) / 1e6;
        askEstimate(
          ctx,
          sh,
          {
            q: T.estimateQ(c),
            choices: [
              ['plus', T.estMore],
              ['moins', T.estLess],
            ],
            id: `ar-est-${k}`,
          },
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.angleQ(c),
                small: T.unitSmall,
                id: `ar-pa-${k}`,
                unit: '°',
                key: KEY,
                form: 'predict',
                ev: [KEY, angle],
                judge: (v) => (same(v, angle) ? true : miss(T.predAngleNo(v, c.n))),
              },
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.stripNQ(c),
                    small: T.unitSmall,
                    id: `ar-ps-${k}`,
                    unit: 'm',
                    judge: (v) => {
                      if (same(v, strip)) return true;
                      const per = 2 * c.side + c.base;
                      const r = Math.round((v / per) * 1e6) / 1e6;
                      st.strips = Number.isInteger(r) ? Array.from({ length: Math.min(c.n, r) }, (_, i) => i + 1) : [];
                      paint();
                      return miss(T.predStripNo(v));
                    },
                  },
                  () => {
                    st.strips = Array.from({ length: c.n }, (_, i) => i + 1);
                    paint();
                    askNumber(
                      ctx,
                      sh,
                      {
                        q: T.plexiNQ(c),
                        small: T.unitSmall,
                        id: `ar-pp-${k}`,
                        unit: 'm²',
                        judge: (v) => {
                          if (same(v, plexi)) return true;
                          const r = Math.round((v / c.area) * 1e6) / 1e6;
                          st.sheets = Number.isInteger(r)
                            ? Array.from({ length: Math.min(c.n, r) }, (_, i) => i + 1)
                            : [];
                          paint();
                          return miss(T.predPlexiNo(v));
                        },
                      },
                      () => {
                        if (first) ctx.learn.ok(KEY, 'predict');
                        st.strips = [];
                        st.sheets = Array.from({ length: c.n }, (_, i) => i + 1);
                        paint();
                        ctx.say(T.predOk, 'good');
                        ctx.afterVoice(() => {
                          st.sheets = [];
                          paint();
                          askChoice(
                            ctx,
                            sh,
                            { q: T.whyQ, id: 'ar-why', list: S.whyList, key: KEY, form: 'explain' },
                            () => {
                              ctx.say(T.whyOk, 'good');
                              ctx.afterVoice(next, 700);
                            },
                          );
                        }, 900);
                      },
                    );
                  },
                ),
            ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the 9-ray sun read back ──
    const reverse = (next) => {
      st.phase = 'reverse';
      const R0 = S.reverse;
      st.n = R0.n;
      st.rays = raysOf(R0.n, 0.5, 0.7);
      st.strips = [];
      st.sheets = [];
      st.formula = '$3{,}15$ m²';
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.revAreaQ,
              small: T.unitSmall,
              id: 'ar-rev-area',
              unit: 'm²',
              key: KEY,
              form: 'reverse',
              ev: [KEY, 0.35],
              judge: (v) => (same(v, 0.35) ? true : { say: T.revAreaNo(v) }),
            },
            () =>
              askNumber(
                ctx,
                sh,
                {
                  q: T.revAngleQ,
                  small: T.unitSmall,
                  id: 'ar-rev-angle',
                  unit: '°',
                  judge: (v) => (same(v, 40) ? true : { say: T.revAngleNo(v) }),
                },
                () => {
                  st.formula = '$3{,}15 \\div 9 = 0{,}35$ m² $\\quad 360^\\circ \\div 9 = 40^\\circ$';
                  sh.setDock();
                  paint();
                  ctx.say(T.revOk, 'good');
                  ctx.afterVoice(next, 900);
                },
              ),
          ),
        300,
      );
    };

    // ── VARIER: the trap — the snack bar's hand-made sun ──
    const trap = (next) => {
      st.phase = 'trap';
      const B = S.buvette;
      st.n = 6;
      const h4 = Math.sqrt(B.side ** 2 - SUN.half ** 2);
      st.rays = { ...raysOf(6, SUN.half, SUN.tip - SUN.mid), [B.odd]: rayOf(B.odd, { tip: SUN.mid + h4 }) };
      st.odd = B.odd;
      st.people = ['Sofiane'];
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'ar-trap', list: S.trapList, key: KEY, form: 'decide' }, () => {
            st.ghost = 180;
            paint();
            ctx.say(T.trapOk, 'good');
            ctx.afterVoice(next, 900);
          }),
        300,
      );
    };

    // ── VARIER: Jules's 60° on ray 2; then the right tag ──
    const jules = (next) => {
      st.phase = 'jules';
      st.n = 6;
      st.rays = null;
      st.odd = null;
      st.ghost = null;
      st.measures = true;
      st.film = [3, 4, 5, 6];
      st.people = ['Jules'];
      st.tagTo = 2;
      const tip2 = sunPx(polar(SUN.tip, axisOf(2)));
      st.tags = { jules: { at: [tip2[0] + 40, tip2[1] - 40], state: 'his', text: 'Jules : 60°' } };
      st.formula = '';
      paint();
      ctx.say(T.jules);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.julesQ, id: 'ar-jules', list: S.julesList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.julesOk, 'good');
            ctx.afterVoice(() => {
              st.tags = { tip: { at: TAG_HOME(0), state: 'home', text: MEAS.tip, part: 'tip' } };
              st.ghost = 60;
              paint();
              dock(ctx, sh, T.julesTagQ, T.tagHow);
              tagState.onDrop = (id, slot) => {
                const t = st.tags[id];
                if (slot.part !== 'tip') {
                  ctx.sfx.bad();
                  t.state = 'his';
                  t.at = slot.at;
                  paint();
                  ctx.say(T.tagNo, 'bad');
                  return true;
                }
                ctx.sfx.good();
                t.state = 'ok';
                t.at = okAt(st.tagTo, t.part);
                tagState.onDrop = null;
                st.people = [];
                sh.setDock();
                paint();
                ctx.say(T.julesDone, 'good');
                ctx.afterVoice(next, 900);
                return true;
              };
            }, 400);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.phase = 'copy';
      st.tags = {};
      st.ghost = null;
      st.tagTo = null;
      sh.setDock();
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, live3, dire, predict, reverse, trap, jules, ecrire]).start();
  },
};
