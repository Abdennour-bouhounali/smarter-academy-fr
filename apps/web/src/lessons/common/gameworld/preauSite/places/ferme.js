/**
 * « Le chantier du préau » — place 3, « La ferme » (P3: two right triangles side by side). In the yard, the préau's
 * truss laid flat: a traverse [AB], a central montant [SH], a grand pan [AS] and a steeper petit pan [SB] — two right
 * triangles ASH and SHB sharing [SH]. He taps the triangle he works in (SHB has one datum), cuts the montant at HIS
 * value in ASH, CARRIES it — its label — into SHB, where it turns green, then cuts the petit pan. Then the school's
 * clock seen from P: a laser turned about P to the bottom M and the top N, the 12 m carried into the triangles, FM, FN,
 * the ribbon MN at HIS height. DIRE, PRÉVOIR (a new truss after a miss), VARIER (the chevron for a ridge at 110 cm; a
 * truss whose SHB has two data; Malo's 260 cm in SHB), ÉCRIRE.
 */
import {
  FACADE,
  ballSvg,
  facadeSvg,
  facadeY,
  fermeDecor,
  laserAngle,
  lerpPt,
  round,
  truss,
  trussAt,
  trussSvg,
  txtN,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askNumber,
  beats,
  carry,
  clearVerdict,
  glideValue,
  scene,
  showGesture,
  slide,
  tap,
  tooFine,
} from './common';

const centroid = (pts) => [
  pts.reduce((s, p) => s + p[0], 0) / pts.length,
  pts.reduce((s, p) => s + p[1], 0) / pts.length,
];
const cm = (v) => `$${txtN(v).replace(',', '{,}')}$ cm`;
const deg = (v) => `$${txtN(v).replace(',', '{,}')}^\\circ$`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.ferme;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: fermeDecor() });
    const { sh } = sc;
    const st = {
      mode: 'truss', // 'truss' | 'facade'
      t: null,
      f: null,
      shown: {}, // the values written on the truss: { AS, A, B, SB, HB, AH, SH }
      lit: null,
      hits: false,
      montant: 'real', // 'real' | a number (HIS) | null (not cut yet)
      pan: 'real',
      grand: 'real',
      tag: null, // the montant's label: { at: 'ASH' | 'SHB', live }
      ball: null,
      laser: null, // the laser's angle about P
      laserLive: false,
      magnets: [],
      tris: [],
      ribbon: null,
      pf: null, // the 12 m label: 'home' | 'in'
      marks: {}, // HIS heights on the wall
      formula: '',
      his: '',
      speaker: 'M. Garnier',
      onTri: null,
      onTag: null,
      onLaser: null,
      onPf: null,
    };
    sh.view.psState = () => ({
      mode: st.mode,
      hits: Boolean(st.hits),
      lit: st.lit,
      montant: st.montant,
      pan: st.pan,
      tag: st.tag,
      laser: st.laser,
      laserLive: st.laserLive,
      tris: st.tris.map((x) => x[0]),
      ribbon: st.ribbon,
      pf: st.pf,
    });

    const setTruss = (data, shown) => {
      st.mode = 'truss';
      st.t = truss(data);
      st.f = trussAt(st.t);
      st.shown = shown;
      st.lit = null;
      st.hits = false;
      st.montant = 'real';
      st.pan = 'real';
      st.grand = 'real';
      st.tag = null;
      st.ball = null;
      st.formula = '';
      st.his = '';
    };

    const paint = () => {
      let things = '';
      const plates = {};
      if (st.mode === 'truss' && st.f) {
        const { f } = st;
        things += trussSvg(f, { lit: st.lit, montant: st.montant, pan: st.pan, grand: st.grand, hits: st.hits });
        if (st.ball !== null) things += ballSvg(st.ball);
        plates.A = [f.A[0] - 18, f.A[1] + 18];
        plates.H = [f.H[0], f.H[1] + 26];
        plates.B = [f.B[0] + 18, f.B[1] + 18];
        plates.S = [f.S[0], f.S[1] - 30];
      } else if (st.mode === 'facade') {
        const c = S.clock;
        things += facadeSvg({ m: c.FM, n: c.FN }, { beam: st.laser, tris: st.tris, ribbon: st.ribbon });
        for (const [k, h] of Object.entries(st.marks))
          things += `<line class="ps-hismark" x1="${FACADE.Fx - 30}" x2="${FACADE.Fx + 30}" y1="${round(facadeY(h), 1)}" y2="${round(facadeY(h), 1)}" data-ps-mark="${k}"/>`;
        plates.P = [FACADE.P[0] - 6, FACADE.P[1] + 26];
        plates.F = [FACADE.Fx - 18, FACADE.P[1] + 26];
        plates.M = [FACADE.Fx - 26, facadeY(c.FM)];
        plates.N = [FACADE.Fx - 26, facadeY(c.FN)];
      }
      things += who(st.speaker, 40, 705, 0.45) + zeroSvg(100, 705, 0.6);
      sc.set('things', things);
      let pieces = '';
      if (st.tag?.live) {
        const at = tagHome();
        pieces += `<g class="ps-tag is-known" data-ps-piece="montant" transform="translate(${round(at[0], 1)} ${round(at[1], 1)})"><rect x="-46" y="-18" width="92" height="36" rx="9"/><text y="7" text-anchor="middle">SH</text></g>`;
      }
      if (st.pf === 'home')
        pieces += `<g class="ps-tag is-known" data-ps-piece="pf" transform="translate(400 690)"><rect x="-46" y="-18" width="92" height="36" rx="9"/><text y="7" text-anchor="middle">12 m</text></g>`;
      sc.set('pieces', pieces);
      for (const k of ['A', 'H', 'B', 'S', 'P', 'F', 'M', 'N'])
        sc.plate(`pt-${k}`, plates[k] ? `$${k}$` : '', plates[k]?.[0], plates[k]?.[1], 'ps-letter');
      // the values on the truss
      const V = st.mode === 'truss' && st.f ? st.shown : {};
      const f = st.f;
      const spot = {
        AS: f && [(f.A[0] + f.S[0]) / 2 - 34, (f.A[1] + f.S[1]) / 2 - 24],
        SB: f && [(f.S[0] + f.B[0]) / 2 + 40, (f.S[1] + f.B[1]) / 2 - 20],
        SH: f && [f.H[0] + (st.tag?.at === 'SHB' ? 46 : -46), (f.H[1] + f.S[1]) / 2],
        AH: f && [(f.A[0] + f.H[0]) / 2, f.A[1] + 30],
        HB: f && [(f.H[0] + f.B[0]) / 2, f.A[1] + 30],
        A: f && [f.A[0] + 76, f.A[1] - 18],
        B: f && [f.B[0] - 70, f.B[1] - 18],
      };
      for (const k of Object.keys(spot)) {
        const v = V[k];
        const html = v === undefined ? '' : v === '?' ? '$?$' : k === 'A' || k === 'B' ? deg(v) : cm(v);
        sc.plate(
          `v-${k}`,
          html,
          spot[k]?.[0],
          spot[k]?.[1],
          `ps-value ${v === '?' ? 'is-asked' : ''} ${k === 'SH' && st.tag?.at === 'SHB' ? 'is-carried' : ''}`,
        );
      }
      if (st.mode === 'facade') {
        sc.plate('v-PF', st.pf === 'in' ? '$12$ m' : '', 400, FACADE.P[1] + 26, 'ps-value');
        sc.plate('v-a', st.laser !== null ? deg(st.laser) : '', FACADE.P[0] + 120, FACADE.P[1] - 22, 'ps-value');
      } else {
        sc.plate('v-PF', '');
        sc.plate('v-a', '');
      }
      sc.plate('his', st.his, 760, 110, 'ps-value is-his');
      sc.plate('formula', st.formula, 480, 40, 'ps-formula');
    };
    const tagHome = () => {
      const { f } = st;
      return st.tag.at === 'SHB'
        ? [f.H[0] + 60, (f.H[1] + f.S[1]) / 2 + 40]
        : [f.H[0] - 70, (f.H[1] + f.S[1]) / 2 + 40];
    };

    const roll = (from, to, done) => {
      ctx.sfx.whoosh?.();
      glideValue(
        ctx,
        0,
        1,
        (v) => {
          st.ball = lerpPt(from, to, v);
          paint();
        },
        () => {
          ctx.sfx.bonus?.();
          done?.();
        },
        { n: 16, ms: 45 },
      );
    };

    // ── the hand: a triangle tapped, the montant's label and the 12 m carried, the laser turned ──
    tap(ctx, sc, 'tri', (id) => {
      if (!st.onTri) return;
      ctx.touch?.();
      clearVerdict(ctx);
      st.onTri(id);
    });
    carry(ctx, sc, {
      radius: 140,
      piece: (id) => {
        if (id === 'montant' && st.tag?.live)
          return {
            at: tagHome(),
            svg: (x, y) =>
              `<g class="ps-tag is-known" transform="translate(${round(x, 1)} ${round(y, 1)})"><rect x="-46" y="-18" width="92" height="36" rx="9"/><text y="7" text-anchor="middle">SH</text></g>`,
          };
        if (id === 'pf' && st.pf === 'home')
          return {
            at: [400, 690],
            svg: (x, y) =>
              `<g class="ps-tag is-known" transform="translate(${round(x, 1)} ${round(y, 1)})"><rect x="-46" y="-18" width="92" height="36" rx="9"/><text y="7" text-anchor="middle">12 m</text></g>`,
          };
        return null;
      },
      targets: (id) => {
        if (id === 'pf') return [{ c: [430, 560], tri: 'facade' }];
        const { f } = st;
        return [
          { c: centroid([f.A, f.S, f.H]), tri: 'ASH' },
          { c: centroid([f.S, f.H, f.B]), tri: 'SHB' },
        ];
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'pf') return st.onPf?.() ?? false;
        return st.onTag?.(slot.tri) ?? false;
      },
      click: (id) => {
        ctx.touch?.();
        if (id === 'pf') st.onPf?.();
        else st.onTag?.('SHB');
      },
    });
    slide(ctx, sc, {
      live: (id) => id === 'laser' && st.laserLive,
      zone: (at) =>
        st.laserLive && at[0] > FACADE.P[0] + 80 && at[0] < FACADE.Fx + 40 && at[1] < FACADE.P[1] && at[1] > 80
          ? 'laser'
          : null,
      move: (id, at) => {
        const a = laserAngle(at, st.magnets);
        if (a === st.laser) return;
        st.laser = a;
        paint();
      },
      end: () => {
        if (!st.laserLive) return;
        ctx.sfx.tap?.();
        st.onLaser?.(st.laser);
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalPans, done: k > 0 },
          { text: T.goalClock, done: k > 1 },
        ],
        ctx.place.name,
      );

    /** A length cut at HIS value on the truss, → then(). */
    const cutLen = (o, then) =>
      askNumber(
        ctx,
        sh,
        {
          q: o.q,
          small: T.cmSmall,
          id: o.id,
          unit: o.unit ?? 'cm',
          key: KEY,
          form: o.form ?? 'choose',
          ev: o.ev,
          judge: (v) => {
            if (tooFine(v, 1)) return { say: T.cmSmall };
            if (v > 0 && v < 400) o.paint(v);
            if (v === o.right) return true;
            return { say: v < o.right ? o.short(v) : o.long(v), family: o.family?.(v) };
          },
        },
        then,
      );

    // ── VIVRE 1: the first truss ──
    const live1 = (next) => {
      sh.goals(null);
      const g = S.g1;
      setTruss({ AS: g.AS, A: g.A, B: g.B }, { AS: g.AS, A: g.A, B: g.B, SB: '?' });
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.words);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.g1);
          ctx.afterVoice(() => {
            st.hits = true;
            paint();
            showGesture(ctx, sh, T.triQ, T.triHow);
            st.onTri = (id) => {
              if (id === 'SHB') {
                st.lit = 'SHB';
                ctx.sfx.bad();
                ctx.learn.miss('autre-triangle', {});
                paint();
                ctx.say(T.oneDatum, 'bad');
                return;
              }
              st.onTri = null;
              st.hits = false;
              st.lit = 'ASH';
              st.montant = null;
              st.shown = { ...st.shown, SH: '?' };
              ctx.sfx.good();
              paint();
              ctx.say(T.twoData, 'good');
              ctx.afterVoice(() => shStep(next), 300);
            };
          }, 300);
        }, 300);
      }, 300);
    };
    const shStep = (next) => {
      const g = S.g1;
      cutLen(
        {
          q: T.shQ,
          id: 'fe-sh',
          right: g.SH,
          ev: [KEY, g.SH],
          paint: (v) => {
            st.montant = v;
            paint();
          },
          short: T.shGap,
          long: T.shOver,
        },
        () => {
          st.montant = 'real';
          st.shown = { ...st.shown, SH: g.SH };
          st.formula = '$SH = 260 \\times \\sin 30^\\circ$';
          // the label lies in ASH; it is taken in hand only once the sentence is said (a drop before would do nothing)
          st.tag = { at: 'ASH', live: false };
          paint();
          ctx.say(T.shOk, 'good');
          ctx.afterVoice(() => {
            st.tag = { at: 'ASH', live: true };
            paint();
            showGesture(ctx, sh, T.carryQ, T.carryHow);
            st.onTag = (tri) => {
              if (tri !== 'SHB') {
                ctx.sfx.bad();
                ctx.say(T.carryNo, 'bad');
                return false;
              }
              st.onTag = null;
              st.tag = { at: 'SHB', live: false };
              st.lit = 'SHB';
              st.pan = null;
              ctx.sfx.good();
              paint();
              ctx.say(T.carried, 'good');
              ctx.afterVoice(
                () =>
                  cutLen(
                    {
                      q: T.sbQ,
                      id: 'fe-sb',
                      right: g.SB,
                      paint: (v) => {
                        st.pan = v;
                        paint();
                      },
                      short: T.panShort,
                      long: T.panLong,
                    },
                    () => {
                      st.pan = 'real';
                      st.lit = null;
                      st.shown = { ...st.shown, SB: g.SB };
                      st.formula = '$SB = 130 \\div \\sin 40^\\circ$';
                      paint();
                      ctx.say(T.trussOk, 'good');
                      roll(st.f.S, st.f.B, () => {
                        st.ball = null;
                        goals(1);
                        ctx.afterVoice(next, 600);
                      });
                    },
                  ),
                300,
              );
              return true;
            };
          }, 300);
        },
      );
    };

    // ── VIVRE 2: the school's clock, seen from P ──
    const live2 = (next) => {
      const c = S.clock;
      st.mode = 'facade';
      st.speaker = 'Tom';
      st.laser = 15;
      st.tris = [];
      st.marks = {};
      st.ribbon = null;
      st.pf = null;
      st.formula = '';
      st.his = '';
      paint();
      ctx.say(T.clock);
      ctx.afterVoice(() => {
        ctx.say(T.clockTom);
        ctx.afterVoice(
          () =>
            aim(c.m, T.laserMQ, T.laserM, 'PFM', c.FM, () =>
              aim(c.n, T.laserNQ, T.laserN, 'PFN', c.FN, () => twelve(next)),
            ),
          300,
        );
      }, 300);
    };
    /** The laser turned about P to the angle a (a magnet): then the triangle PF… is drawn. */
    const aim = (a, q, again, tri, h, then) => {
      st.laserLive = true;
      st.magnets = [a];
      paint();
      showGesture(ctx, sh, q, T.laserHow);
      st.onLaser = (v) => {
        if (v !== a) {
          ctx.say(again);
          return;
        }
        st.onLaser = null;
        st.laserLive = false;
        st.tris = [...st.tris, [tri, h]];
        ctx.sfx.good();
        paint();
        then();
      };
    };
    const twelve = (next) => {
      const c = S.clock;
      st.pf = 'home';
      paint();
      showGesture(ctx, sh, T.pfQ, T.pfHow);
      st.onPf = () => {
        st.onPf = null;
        st.pf = 'in';
        ctx.sfx.good();
        paint();
        ctx.say(T.pfIn, 'good');
        const mark = (q, id, right, k, then) =>
          askNumber(
            ctx,
            sh,
            {
              q,
              small: T.mSmall,
              id,
              unit: 'm',
              key: KEY,
              form: 'choose',
              ev: [KEY, right],
              judge: (v) => {
                if (tooFine(v, 0.1)) return { say: T.tenthNo, family: 'arrondi' };
                if (v > 0 && v < 11) {
                  st.marks = { ...st.marks, [k]: v };
                  paint();
                }
                return v === right ? true : { say: T.markNo(v) };
              },
            },
            then,
          );
        ctx.afterVoice(
          () =>
            mark(T.fmQ, 'fe-fm', c.FM, 'M', () => {
              st.formula = '$FM = 12 \\times \\tan 28^\\circ$';
              paint();
              mark(T.fnQ, 'fe-fn', c.FN, 'N', () => {
                st.formula = '$FN = 12 \\times \\tan 33^\\circ$';
                paint();
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.mnQ,
                    small: T.mSmall,
                    id: 'fe-mn',
                    unit: 'm',
                    key: KEY,
                    form: 'choose',
                    judge: (v) => {
                      if (tooFine(v, 0.1)) return { say: T.tenthNo, family: 'arrondi' };
                      if (v > 0 && v < 8) {
                        st.ribbon = v;
                        paint();
                      }
                      return v === c.MN ? true : { say: T.ribbonNo(v) };
                    },
                  },
                  () => {
                    st.formula = '$MN = FN - FM$';
                    paint();
                    ctx.say(T.clockOk, 'good');
                    goals(2);
                    ctx.afterVoice(next, 900);
                  },
                );
              });
            }),
          300,
        );
        return true;
      };
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.speaker = 'M. Garnier';
      const g = S.g1;
      setTruss({ AS: g.AS, A: g.A, B: g.B }, { AS: g.AS, A: g.A, B: g.B, SH: g.SH, SB: g.SB });
      st.lit = 'ASH';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'fe-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.lit = 'SHB';
          st.tag = { at: 'SHB', live: false };
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'fe-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the measure announced before the truss is assembled; a new truss after a miss ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const shown = { ...c.data, [c.ask]: '?' };
        setTruss(c.data, shown);
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predQ,
            small: T.predSmall,
            id: `fe-pred-${k}`,
            unit: c.ask === 'B' ? '°' : 'cm',
            key: KEY,
            form: 'predict',
            ev: [KEY, c.right],
            judge: (v) => {
              st.his = `$\\text{ton annonce : } ${txtN(v).replace(',', '{,}')}$`;
              st.shown = { ...st.shown, SH: c.SH };
              st.tag = { at: 'SHB', live: false };
              if (c.ask === 'SB' && v > 0 && v < 400) st.pan = v;
              paint();
              if (v === c.right) return true;
              ctx.later(
                () =>
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 1400),
                600,
              );
              return { say: T.predNo(v), next: true };
            },
          },
          () => {
            st.shown = { ...st.shown, [c.ask]: c.right };
            st.pan = 'real';
            paint();
            ctx.say(T.predOk, 'good');
            ctx.afterVoice(next, 900);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the chevron for a ridge at 110 cm ──
    const reverse = (next) => {
      st.speaker = 'Inès';
      const r = S.reverse;
      setTruss({ SH: r.SH, A: r.A, B: 45 }, { SH: r.SH, A: r.A, AS: '?' });
      st.grand = null;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          cutLen(
            {
              q: T.reverseQ,
              id: 'fe-reverse',
              right: r.right,
              form: 'reverse',
              paint: (v) => {
                st.grand = { len: v, ang: r.A };
                paint();
              },
              short: T.reverseNo,
              long: T.reverseNo,
              family: (v) => (Math.round(r.SH * Math.sin((r.A * Math.PI) / 180)) === v ? 'operation' : undefined),
            },
            () => {
              st.grand = 'real';
              st.shown = { ...st.shown, AS: r.right };
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — SHB has two data of its own ──
    const trap = (next) => {
      st.speaker = 'M. Garnier';
      const r = S.trap;
      setTruss({ AS: r.AS, A: r.A, SB: r.SB, HB: r.HB }, { AS: r.AS, A: r.A, SB: r.SB, HB: r.HB, B: '?' });
      st.tag = { at: 'ASH', live: true };
      paint();
      ctx.say(T.trap);
      st.onTag = () => {
        ctx.say(T.trapCarry);
        return false;
      };
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.trapQ,
              small: T.finalSmall,
              id: 'fe-trap',
              unit: '°',
              key: KEY,
              form: 'decide',
              ev: [KEY, r.right],
              judge: (v) =>
                v === r.right ? true : { say: T.angleNo(v), family: v === r.A ? 'autre-triangle' : undefined },
            },
            () => {
              st.onTag = null;
              st.tag = null;
              st.shown = { ...st.shown, B: r.right, SH: r.SH };
              paint();
              ctx.say(T.trapOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: Malo's 260 cm in SHB ──
    const malo = (next) => {
      st.speaker = 'Malo';
      const g = S.g1;
      setTruss({ AS: g.AS, A: g.A, B: g.B }, { AS: g.AS, A: g.A, B: g.B, SB: S.malo.wrong });
      st.pan = S.malo.wrong;
      st.formula = '$\\cos 40^\\circ = \\dfrac{260}{SB}$';
      paint();
      ctx.say(T.malo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.maloQ, id: 'fe-malo', list: S.maloList, key: KEY, form: 'decide' }, () => {
            st.pan = 'real';
            st.shown = { ...st.shown, SB: g.SB, SH: g.SH };
            st.formula = '$SB = 130 \\div \\sin 40^\\circ$';
            paint();
            ctx.say(T.maloOk, 'good');
            ctx.afterVoice(next, 900);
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
    beats([live1, live2, dire, predict, reverse, trap, malo, ecrire]).start();
  },
};
