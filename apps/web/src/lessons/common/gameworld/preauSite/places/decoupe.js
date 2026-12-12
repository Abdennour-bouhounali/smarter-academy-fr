/**
 * « Le chantier du préau » — place 2, « L’établi » (P2: solve a right triangle). Under the tarpaulin: a side panel
 * drawn at 2 px a cm (the outlines of its three pieces, dashed), its BUILD SHEET (five slots: three lengths, two angles,
 * two filled by M. Garnier), the saw's rule and its miter dial on the bench. He taps the slot to find, picks the
 * relation (those whose parts are not all known yet are greyed with their reason; one with the roles exchanged is cut at
 * once and seen wrong), types the length or the angle — the saw cuts HIS value, to the cm or the degree — and carries
 * the plank into its outline. The second angle: the two acute corners of the offcut torn off and laid side by side in
 * the right angle at B. VIVRE: the 3 m chevron, the console. DIRE, PRÉVOIR (by eye first; a new piece after a miss),
 * VARIER (the angle for a montant of 95 cm; the rounded montant reused under the loupe; Malo's cosine), ÉCRIRE.
 */
import {
  PARTS,
  PLANK_AT,
  RULE,
  SLOT_NAME,
  ballSvg,
  cornerSpot,
  decDecor,
  dialSvg,
  isAngle,
  lerpPt,
  offcutOf,
  panelAt,
  panelSvg,
  plankSvg,
  relationsFor,
  round,
  ruleSvg,
  sheetSvg,
  sideSpot,
  solveTri,
  txtN,
  wedge,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askNumber,
  askPick,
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

const LENGTHS = ['AB', 'BC', 'AC'];
const FEM = { AB: true };
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const notYet = (p) => `${cap(SLOT_NAME[p])} n’est pas encore ${FEM[p] ? 'connue' : 'connu'}.`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.decoupe;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: decDecor() });
    const { sh } = sc;
    const st = {
      t: null, // the true triangle (cm, degrees)
      f: null, // its layout
      vals: {}, // the sheet: what is known (rounded as cut)
      laid: {}, // the pieces on the panel: HIS lengths, and the chevron's angle
      live: [], // the slots he may tap
      lit: null, // the slot being found
      saw: false, // the rule shown
      stop: null,
      dial: null,
      plank: null, // { p, v } a cut plank on the bench
      corners: null, // { A: placed?, C: placed? } the offcut's corners
      loupe: null, // the gap seen at B, in cm (negative: an overlap)
      ball: null,
      eye: null, // the chevron turned by eye (degrees)
      formula: '',
      speaker: 'M. Garnier',
      onSlot: null,
      onCorner: null,
      onPlank: null,
    };
    sh.view.psState = () => ({
      vals: st.vals,
      laid: st.laid,
      live: st.live,
      lit: st.lit,
      plank: st.plank,
      corners: st.corners,
      eye: st.eye,
      loupe: st.loupe,
    });

    const setPanel = (data, { show = true } = {}) => {
      st.t = solveTri(data);
      st.f = panelAt(st.t, 2);
      st.vals = show ? { ...data } : {};
      st.laid = Object.fromEntries(LENGTHS.filter((p) => data[p] !== undefined).map((p) => [p, data[p]]));
      st.live = [];
      st.lit = null;
      st.plank = null;
      st.corners = null;
      st.loupe = null;
      st.ball = null;
      st.eye = null;
      st.dial = null;
      st.stop = null;
      st.saw = false;
      st.formula = '';
    };

    const paint = () => {
      const { f } = st;
      let things = '';
      if (f) {
        const laid = { ...st.laid };
        if (st.eye !== null) {
          laid.AC = st.t.AC;
          laid.angle = st.eye;
        }
        things += panelSvg(f, laid);
        if (st.corners) {
          // the offcut on the bench, its corners torn off when carried; at B, the corners laid side by side
          const o = offcutOf(st.t);
          things += `<polygon class="ps-offcut" points="${[o.A, o.B, o.C].map((p) => p.join(',')).join(' ')}"/>`;
          if (st.corners.A) things += wedge(f.B, 46, 90, 90 + st.t.A, 'ps-wedge is-a');
          if (st.corners.C)
            things += wedge(
              f.B,
              46,
              90 + (st.corners.A ? st.t.A : 0),
              90 + (st.corners.A ? st.t.A : 0) + st.t.C,
              'ps-wedge is-c',
            );
        }
        if (st.loupe !== null) {
          things += `<g class="ps-loupe" data-ps-loupe="${st.loupe}"><circle cx="${f.B[0]}" cy="${f.B[1]}" r="44"/><line x1="${f.B[0] - 70}" y1="${f.B[1] + 70}" x2="${f.B[0] - 32}" y2="${f.B[1] + 32}"/></g>`;
        }
        if (st.ball !== null) things += ballSvg(lerpPt(f.C, f.A, st.ball));
      }
      things += sheetSvg(st.vals, st.live, st.lit);
      if (st.saw) things += ruleSvg(st.stop);
      if (st.dial !== null || st.saw) things += dialSvg(st.dial);
      things += who(st.speaker, 880, 705, 0.45) + zeroSvg(935, 705, 0.6);
      sc.set('things', things);
      let pieces = '';
      if (st.plank) pieces += plankSvg('plank', st.plank.v, PLANK_AT, true);
      if (st.corners) {
        const o = offcutOf(st.t);
        if (!st.corners.A)
          pieces += `<g data-ps-piece="corner-A">${wedge(o.A, 40, 0, st.t.A, 'ps-wedge is-a is-live')}</g>`;
        if (!st.corners.C)
          pieces += `<g data-ps-piece="corner-C">${wedge(o.C, 40, 270 - st.t.C, 270, 'ps-wedge is-c is-live')}</g>`;
      }
      if (st.eye !== null && f) {
        const e = [
          f.A[0] + st.t.AC * 2 * Math.cos((st.eye * Math.PI) / 180),
          f.A[1] - st.t.AC * 2 * Math.sin((st.eye * Math.PI) / 180),
        ];
        pieces += `<g class="ps-handle" data-ps-handle="chev" transform="translate(${round(e[0], 1)} ${round(e[1], 1)})"><circle r="24" class="ps-hit"/><circle r="11"/></g>`;
      }
      sc.set('pieces', pieces);
      for (const c of ['A', 'B', 'C']) {
        const at = f ? cornerSpot(f, c) : null;
        sc.plate(`pt-${c}`, at ? `$${c}$` : '', at?.[0], at?.[1], 'ps-letter');
      }
      for (const p of LENGTHS) {
        // the montant's value inside the triangle: outside, it would sit on the build sheet
        const at = f ? (p === 'BC' ? [sideSpot(f, p).m[0] - 52, sideSpot(f, p).m[1]] : sideSpot(f, p).at) : null;
        const v = st.vals[p];
        sc.plate(
          `v-${p}`,
          at && v !== undefined ? `$${txtN(v).replace(',', '{,}')}$ cm` : '',
          at?.[0],
          at?.[1],
          'ps-value',
        );
      }
      const aAt = f ? [f.A[0] + 74, f.A[1] - 16] : null;
      sc.plate('v-A', aAt && st.vals.A !== undefined ? `$${st.vals.A}^\\circ$` : '', aAt?.[0], aAt?.[1], 'ps-value');
      const cAt = f ? [f.C[0] - 22, f.C[1] + 62] : null;
      sc.plate('v-C', cAt && st.vals.C !== undefined ? `$${st.vals.C}^\\circ$` : '', cAt?.[0], cAt?.[1], 'ps-value');
      sc.plate('formula', st.formula, 340, 40, 'ps-formula');
    };

    const rollBall = (done) => {
      st.ball = 0;
      ctx.sfx.whoosh?.();
      glideValue(
        ctx,
        0,
        1,
        (v) => {
          st.ball = v;
          paint();
        },
        () => {
          ctx.sfx.bonus?.();
          done?.();
        },
        { n: 16, ms: 45 },
      );
    };

    // ── the hand: a slot tapped, a plank or a corner carried, the chevron's end turned ──
    tap(ctx, sc, 'slot', (p) => {
      if (!st.onSlot || !st.live.includes(p)) return;
      ctx.touch?.();
      clearVerdict(ctx);
      st.onSlot(p);
    });
    carry(ctx, sc, {
      radius: 120,
      piece: (id) => {
        // held by its middle: what is dropped on an outline is the plank's middle, under the hand
        if (id === 'plank' && st.plank)
          return {
            at: [PLANK_AT[0] + st.plank.v, PLANK_AT[1]],
            svg: (x, y) => plankSvg('drag', st.plank.v, [x - st.plank.v, y], false),
          };
        if (id.startsWith('corner-') && st.corners) {
          const c = id.slice(7);
          const o = offcutOf(st.t);
          const at = c === 'A' ? o.A : o.C;
          return {
            at,
            svg: (x, y) =>
              c === 'A'
                ? wedge([x, y], 40, 0, st.t.A, 'ps-wedge is-a')
                : wedge([x, y], 40, 270 - st.t.C, 270, 'ps-wedge is-c'),
          };
        }
        return null;
      },
      targets: (id) => {
        if (id === 'plank') return [{ c: sideSpot(st.f, st.plank.p).m }];
        return [{ c: st.f.B }];
      },
      drop: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'plank') return st.onPlank?.() ?? false;
        return st.onCorner?.(id.slice(7)) ?? false;
      },
      click: (id) => {
        ctx.touch?.();
        if (id === 'plank') st.onPlank?.();
        else st.onCorner?.(id.slice(7));
      },
    });
    slide(ctx, sc, {
      live: (id) => id === 'chev' && st.eye !== null && st.eyeLive,
      zone: (at) =>
        st.eye !== null && st.eyeLive && at[0] > st.f.A[0] + 60 && at[0] < 670 && at[1] > 80 && at[1] < 450
          ? 'chev'
          : null,
      move: (id, at) => {
        const a = (Math.atan2(st.f.A[1] - at[1], at[0] - st.f.A[0]) * 180) / Math.PI;
        st.eye = Math.max(5, Math.min(60, Math.round(a)));
        paint();
      },
    });

    /** The piece p cut at HIS value v (lengths: laid on the panel; angles: the chevron at HIS angle). */
    const layHis = (p, v) => {
      if (isAngle(p)) {
        st.dial = v;
        st.laid = { ...st.laid, AC: st.t.AC, angle: p === 'A' ? v : 90 - v };
      } else {
        st.stop = Math.min(v, RULE.max);
        st.laid = { ...st.laid, [p]: v };
      }
      paint();
    };
    const offSay = (p, v) => {
      if (isAngle(p)) return T.angleNo(v);
      const real = st.t[p];
      return T[`${v > real ? 'over' : 'under'}${p}`](v);
    };

    /**
     * One measure found: the relation picked (greyed ones say what is missing; the roles exchanged are cut and seen),
     * the value typed, the saw cuts HIS value, the plank carried. → then().
     */
    const findOne = (p, then) => {
      const rel = relationsFor(p, st.vals);
      const right = Math.round(st.t[p]);
      const list = [
        ...rel.valid.map((x) => ({ id: x.id, label: `$${x.tex}$` })),
        ...rel.off.slice(0, 2).map((x) => ({ id: x.id, label: `$${x.tex}$`, off: notYet(x.missing) })),
        ...(rel.wrong ? [{ id: 'wrong', label: `$${rel.wrong.tex}$` }] : []),
      ];
      askPick(ctx, sh, {
        q: T.pickQ,
        id: `de-rel-${p}`,
        list,
        pick: (id) => {
          if (id === 'wrong') {
            const v = rel.wrong.value === null ? null : Math.round(rel.wrong.value);
            ctx.sfx.bad();
            ctx.learn.miss(rel.wrong.family, {});
            if (v !== null) layHis(p, v);
            ctx.say(v !== null ? offSay(p, v) : notYet(p), 'bad');
            return false;
          }
          st.formula = `$${rel.valid.find((x) => x.id === id).tex}$`;
          st.laid = Object.fromEntries(
            Object.entries(st.laid).filter(([k]) => LENGTHS.includes(k) && st.vals[k] !== undefined),
          );
          paint();
          ctx.afterVoice(() => saw(p, right, then), 200);
          return true;
        },
      });
    };
    /** The saw set to HIS value (rounded as the saw does), judged on the panel. */
    const saw = (p, right, then) => {
      const ang = isAngle(p);
      st.saw = true;
      paint();
      askNumber(
        ctx,
        sh,
        {
          q: ang ? T.angleCutQ : T.cutQ,
          small: ang ? T.angleSmall : T.cutSmall,
          id: `de-cut-${p}`,
          unit: ang ? '°' : 'cm',
          go: 'Scier 🪚',
          key: KEY,
          form: 'choose',
          ev: [KEY, right],
          judge: (v0) => {
            const v = Math.round(v0);
            const told = tooFine(v0, 1) ? `${ang ? T.sawDeg(v) : T.sawCm(v)} ` : '';
            if (v <= 0 || (ang && v >= 90) || v > RULE.max) return { say: `${told}${offSay(p, v)}` };
            layHis(p, v);
            if (v === right) {
              if (told) ctx.later(() => ctx.say(told.trim()), 10);
              return true;
            }
            return { say: `${told}${offSay(p, v)}` };
          },
        },
        () => {
          if (ang) {
            st.vals = { ...st.vals, [p]: right };
            st.dial = right;
            st.laid = { ...st.laid, angle: p === 'A' ? right : 90 - right };
            paint();
            ctx.say(T.laid, 'good');
            ctx.afterVoice(then, 600);
            return;
          }
          // the plank lies on the bench: carried into its outline
          st.plank = { p, v: right };
          delete st.laid[p];
          st.saw = false;
          st.stop = null;
          paint();
          showGesture(ctx, sh, T.carryQ, T.carryHow);
          st.onPlank = () => {
            st.onPlank = null;
            st.laid = { ...st.laid, [p]: right };
            st.vals = { ...st.vals, [p]: right };
            st.plank = null;
            ctx.sfx.good();
            paint();
            ctx.say(T.laid, 'good');
            ctx.afterVoice(then, 500);
            return true;
          };
        },
      );
    };
    /** The second angle: the offcut's two corners laid side by side in B, then typed. */
    const corners = (p, then) => {
      const other = p === 'A' ? 'C' : 'A';
      st.corners = { A: false, C: false };
      st.saw = false;
      paint();
      showGesture(ctx, sh, T.cornersQ, T.cornersHow);
      st.onCorner = (c) => {
        if (st.corners[c]) return false;
        st.corners[c] = true;
        ctx.sfx.tap?.();
        paint();
        if (!st.corners.A || !st.corners.C) return true;
        st.onCorner = null;
        st.formula = '$\\widehat{A} + \\widehat{C} = 90^\\circ$';
        ctx.sfx.good();
        paint();
        ctx.say(T.corners, 'good');
        const right = 90 - st.vals[other];
        ctx.afterVoice(
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.angleCutQ,
                small: T.angleSmall,
                id: `de-corner-${p}`,
                unit: '°',
                key: KEY,
                form: 'choose',
                judge: (v) => {
                  if (v === right) return true;
                  st.dial = v;
                  paint();
                  return { say: T.angleNo(v), family: 'complement' };
                },
              },
              () => {
                st.vals = { ...st.vals, [p]: right };
                st.dial = right;
                st.corners = null;
                paint();
                then();
              },
            ),
          400,
        );
        return true;
      };
    };

    /** A whole piece: every empty slot, one at a time, in HIS order. → then(). */
    const piece = (then) => {
      const round1 = () => {
        const empty = PARTS.filter((p) => st.vals[p] === undefined);
        if (!empty.length) {
          st.live = [];
          st.lit = null;
          st.formula = '';
          paint();
          ctx.say(T.whole, 'good');
          rollBall(() => ctx.afterVoice(then, 700));
          return;
        }
        st.live = empty;
        st.lit = null;
        st.saw = false;
        st.dial = null;
        paint();
        showGesture(ctx, sh, T.slotQ, T.slotHow);
        st.onSlot = (p) => {
          const other = p === 'A' ? 'C' : p === 'C' ? 'A' : null;
          if (other && st.vals[other] === undefined && relationsFor(p, st.vals).valid.length === 0) {
            ctx.sfx.bad();
            ctx.say(T.needA, 'bad');
            return;
          }
          st.onSlot = null;
          st.live = [];
          st.lit = p;
          paint();
          if (other && st.vals[other] !== undefined) corners(p, round1);
          else findOne(p, round1);
        };
      };
      round1();
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalChevron, done: k > 0 },
          { text: T.goalConsole, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE: the 3 m chevron, then the console ──
    const live = (next) => {
      sh.goals(null);
      setPanel(S.g1);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.sheet);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.g1);
          ctx.afterVoice(
            () =>
              piece(() => {
                goals(1);
                st.speaker = 'Tom';
                setPanel(S.g2);
                paint();
                ctx.say(T.g2);
                ctx.afterVoice(() => {
                  ctx.say(T.rounding);
                  ctx.afterVoice(
                    () =>
                      piece(() => {
                        goals(2);
                        next();
                      }),
                    200,
                  );
                }, 300);
              }),
            300,
          );
        }, 300);
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.speaker = 'M. Garnier';
      setPanel({ ...S.g1, BC: 93, AB: 285, C: 72 });
      st.laid = { AB: 285, BC: 93, AC: 300 };
      st.formula = '$18^\\circ + 72^\\circ = 90^\\circ$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'de-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = '';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'de-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: the measure announced before the saw; the first by eye; a new piece after a miss ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        setPanel(c.data);
        st.lit = c.ask;
        paint();
        const ask = () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predQ,
              small: T.predSmall,
              id: `de-pred-${k}`,
              unit: isAngle(c.ask) ? '°' : 'cm',
              key: KEY,
              form: 'predict',
              ev: [KEY, c.right],
              judge: (v0) => {
                const v = Math.round(v0);
                st.eye = null;
                if (v > 0 && v <= RULE.max && !(isAngle(c.ask) && v >= 90)) layHis(c.ask, v);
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
              st.vals = { ...st.vals, [c.ask]: c.right };
              paint();
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 900);
            },
          );
        if (k === 0) {
          // by eye first: the chevron turned about A until it looks right
          st.eye = 40;
          st.eyeLive = true;
          paint();
          const ok = ctx.button('C’est mon estimation ✓', 'de-eye-ok', 'k2-btn--go');
          ok.onclick = () => {
            ctx.touch?.();
            st.eyeLive = false;
            ask();
          };
          sh.setDock(
            ctx.el(`<div class="ps-q k2-q"><p>${ctx.tex(T.eyeQ)}</p><small>${ctx.tex(T.eyeHow)}</small></div>`),
            ok,
          );
        } else ask();
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the angle for a montant of 95 cm ──
    const reverse = (next) => {
      st.speaker = 'Inès';
      setPanel({ AC: S.reverse.AC, BC: S.reverse.BC });
      st.vals = { AC: S.reverse.AC, BC: S.reverse.BC };
      st.lit = 'A';
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.angleSmall,
              id: 'de-reverse',
              unit: '°',
              key: KEY,
              form: 'reverse',
              judge: (v0) => {
                const v = Math.round(v0);
                if (v > 0 && v < 90) layHis('A', v);
                return v === S.reverse.right ? true : { say: T.reverseNo(v) };
              },
            },
            () => {
              st.vals = { ...st.vals, A: S.reverse.right };
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — the rounded montant reused, seen under the loupe ──
    const trap = (next) => {
      st.speaker = 'M. Garnier';
      setPanel({ AC: S.trap.AC, A: S.trap.A });
      st.lit = 'BC';
      st.saw = true;
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.trapBCQ,
              small: T.cutSmall,
              id: 'de-trap-bc',
              unit: 'cm',
              key: KEY,
              form: 'decide',
              judge: (v0) => {
                const v = Math.round(v0);
                if (v > 0 && v <= RULE.max) layHis('BC', v);
                return v === S.trap.BC ? true : { say: offSay('BC', v) };
              },
            },
            () => {
              st.vals = { ...st.vals, BC: S.trap.BC };
              st.laid = { ...st.laid, BC: S.trap.BC, AB: S.trap.malo };
              st.speaker = 'Malo';
              st.saw = false;
              st.formula = `$AB^2 = 190^2 - 154^2$`;
              paint();
              ctx.say(T.maloTrav);
              ctx.afterVoice(() => {
                st.loupe = S.trap.AB - S.trap.malo;
                paint();
                ctx.say(T.loupe);
                ctx.afterVoice(
                  () =>
                    askNumber(
                      ctx,
                      sh,
                      {
                        q: T.trapABQ,
                        small: T.cutSmall,
                        id: 'de-trap-ab',
                        unit: 'cm',
                        key: KEY,
                        form: 'decide',
                        ev: [KEY, S.trap.AB],
                        judge: (v0) => {
                          const v = Math.round(v0);
                          if (v > 0 && v <= RULE.max) {
                            st.laid = { ...st.laid, AB: v };
                            st.loupe = S.trap.AB - v;
                            paint();
                          }
                          return v === S.trap.AB
                            ? true
                            : { say: T.trapABNo(v), family: v === S.trap.malo ? 'arrondi' : undefined };
                        },
                      },
                      () => {
                        st.loupe = null;
                        st.formula = '$AB = 190 \\times \\cos 54^\\circ$';
                        paint();
                        ctx.say(T.trapOk, 'good');
                        ctx.afterVoice(next, 900);
                      },
                    ),
                  300,
                );
              }, 300);
            },
          ),
        300,
      );
    };

    // ── VARIER: Malo's cosine for the montant ──
    const malo = (next) => {
      setPanel({ AC: S.malo.AC, A: S.malo.A });
      st.laid = { ...st.laid, BC: S.malo.wrong };
      st.formula = '$BC = 300 \\times \\cos 18^\\circ$';
      paint();
      ctx.say(T.malo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.maloQ, id: 'de-malo', list: S.maloList, key: KEY, form: 'decide' }, () => {
            st.laid = { ...st.laid, BC: 93 };
            st.formula = '$BC = 300 \\times \\sin 18^\\circ$';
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
    beats([live, dire, predict, reverse, trap, malo, ecrire]).start();
  },
};
