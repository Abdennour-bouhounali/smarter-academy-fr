/**
 * « Le club d'agility » — place 3, « L'escalier du chalet » (P3: which quotient links the angle, the known length and the
 * wanted one). The chalet's outside stairs seen from the side, exact at 1,8 px a cm: the handrail (the hypotenuse), the
 * run on the ground, the rise. The known side carries a yellow tag with its length, the wanted one a « ? ». He CARRIES the
 * folded tarp onto ONE side: it covers it; the two sides left say their role, and the plate whose quotient holds exactly
 * those two sides lights, its equality written on the top line.
 * VIVRE (the side too many, four stair sets; the angle at the top), DIRE, PRÉVOIR (the quotient chosen first: the world
 * lays the tarp on the side HIS quotient leaves out), VARIER (the reverse: which length to measure for the tangent; the
 * trap: a leaning post, no right angle; Noé's tangent with a side too many), ÉCRIRE.
 */
import {
  LEANING,
  METER,
  QUOT,
  TARP,
  arcSvg,
  chaletDecor,
  label,
  leftOut,
  meterSvg,
  quotientOf,
  roleOfSide,
  sideTargets,
  sidesOf,
  stairPts,
  stairsSvg,
  tarpSvg,
  txt,
  who,
  zeroSvg,
} from '../field';
import { askChoice, askRun, beats, carry, clearVerdict, scene, showGesture } from './common';

/** The letter each side's unknown takes in an equality. */
const SYMBOL = { AB: 'd', BC: 'h', AC: '\\ell' };
/** The words of a role on the scene. */
const ROLE_WORD = { hyp: 'hypoténuse', adj: 'côté adjacent', opp: 'côté opposé' };
const rolesAt = (at) => (at === 'A' ? { hyp: 'AC', adj: 'AB', opp: 'BC' } : { hyp: 'AC', adj: 'BC', opp: 'AB' });
const f1 = (x) => Math.round(x * 10) / 10;

export default {
  enter(ctx) {
    const T = ctx.story.talk.escalier;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: chaletDecor() });
    const { sh } = sc;
    const st = {
      c: null, // the stair set: { foot, at, known: [side, len], wanted }
      view: 'stairs', // 'stairs' | 'leaning'
      tarp: null, // the side under the tarp
      tarpState: '',
      tarpLive: false,
      meter: null, // the side the tape measure was laid on (the reverse)
      meterLive: false,
      lit: null,
      letters: false,
      formula: '',
      people: ['Mme Roche'],
      onDrop: null,
    };
    const roles = () => rolesAt(st.c?.at ?? 'A');
    const angleOf = (c) => (c.at === 'C' ? 90 - c.foot : c.foot);
    const pts = () => {
      const c = st.c;
      const run = c.run ?? sidesOf(c.foot, roleOfSide(rolesAt('A'), c.known[0]), c.known[1]).adj;
      return stairPts(c.foot, run);
    };
    sh.view.agState = () => ({
      view: st.view,
      tarp: st.tarp,
      tarpState: st.tarpState,
      lit: st.lit,
      meter: st.meter,
      known: st.c?.known[0] ?? null,
      wanted: st.c?.wanted ?? null,
      at: st.c?.at ?? null,
    });

    /** The equality a quotient writes for the case: the known length as its number, the others as letters. */
    const equality = (q, c = st.c) => {
      const R = rolesAt(c.at);
      const show = (role) => {
        const side = R[role];
        if (st.letters) return side;
        return side === c.known?.[0] ? txt(c.known[1]) : SYMBOL[side];
      };
      const [top, bottom] = QUOT[q];
      return `\\${q} ${st.letters ? '\\widehat{BAC}' : `${angleOf(c)}^\\circ`} = \\dfrac{${show(top)}}{${show(bottom)}}`;
    };

    const paint = () => {
      let things = '';
      if (st.view === 'leaning') {
        const { A, B, C } = LEANING;
        things += `<g data-ag-leaning><path class="ag-runline" d="M${A[0]} ${A[1]} L${B[0]} ${B[1]}"/><path class="ag-bank" d="M${B[0] - 40} ${B[1]} q60 -40 150 -30 v30z"/><line class="ag-postline ag-postline--lean" x1="${B[0]}" y1="${B[1]}" x2="${f1(C[0])}" y2="${f1(C[1])}"/><line class="ag-rail" x1="${A[0]}" y1="${A[1]}" x2="${f1(C[0])}" y2="${f1(C[1])}"/>${arcSvg(B, A, C, 40)}${label(B[0] - 4, B[1] - 50, '100°', 'ag-label--angle', 'end')}</g>`;
      } else if (st.c) {
        const P = pts();
        const c = st.c;
        const R = roles();
        const tags = {};
        if (c.known) tags[c.known[0]] = { kind: 'known', text: c.knownText ?? `${txt(c.known[1])} cm`, w: 96 };
        if (c.wanted) tags[c.wanted] = { kind: 'wanted', text: '?', w: 44 };
        const names = {};
        if (st.tarp && st.tarpState === 'ok')
          for (const s of ['AB', 'BC', 'AC']) if (s !== st.tarp) names[s] = ROLE_WORD[roleOfSide(R, s)];
        things += stairsSvg(P, { at: c.at, letters: st.letters, tags, names, tarp: st.tarp, live: st.tarpLive });
        // the angle's value beside its arc
        const V = c.at === 'A' ? P.A : P.C;
        things +=
          c.at === 'A'
            ? label(V[0] + 66, V[1] - 12, `${angleOf(c)}°`, 'ag-label--angle', 'start')
            : label(V[0] - 18, V[1] + 70, `${angleOf(c)}°`, 'ag-label--angle', 'end');
        if (st.meter) {
          const [a, b] = st.meter.split('');
          const m = [(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2];
          things += `<g class="ag-meter is-laid" transform="translate(${f1(m[0])} ${f1(m[1])})"><rect x="-22" y="-18" width="44" height="34" rx="9"/></g>`;
        }
      }
      things += who('Mme Roche', 52, 706, 0.5) + zeroSvg(920, 706, 0.66);
      for (const n of st.people) if (n !== 'Mme Roche') things += who(n, 160, 706, 0.5);
      sc.set('things', things);
      let pieces = '';
      if (st.tarpLive) pieces += tarpSvg(TARP, true);
      else if (!st.tarp && st.view === 'stairs') pieces += tarpSvg(TARP, false);
      if (st.meterLive) pieces += meterSvg(METER, true);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 34, 'ag-formula');
      for (const [q, x] of [
        ['cos', 640],
        ['sin', 740],
        ['tan', 840],
      ])
        sc.plate(`q-${q}`, st.view === 'stairs' ? `$\\${q}$` : '', x, 100, `ag-qplate ${st.lit === q ? 'is-lit' : ''}`);
    };

    carry(ctx, sc, {
      radius: 34,
      piece: (id) => {
        if (id === 'tarp' && st.tarpLive) return { at: TARP, svg: (x, y) => tarpSvg([x, y], true, false) };
        if (id === 'meter' && st.meterLive)
          return {
            at: METER,
            svg: (x, y) =>
              `<g class="ag-meter is-live" transform="translate(${x} ${y})"><rect x="-26" y="-22" width="52" height="40" rx="10"/><circle cx="0" cy="-2" r="9" class="ag-meter__eye"/></g>`,
          };
        return null;
      },
      targets: () => (st.view === 'stairs' && st.c ? sideTargets(pts()) : []),
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        return st.onDrop?.(id, slot.side) ?? false;
      },
      click: (id) => id === 'tarp' && showGesture(ctx, sh, T.tarpQ, T.tarpHow),
    });

    /** The tarp laid on a side of the case: right only on the side neither known nor wanted. → onRight(q). */
    const tarpOn = (side) => {
      const c = st.c;
      st.tarp = side;
      if (side === c.known[0] || side === c.wanted) {
        st.tarpState = 'no';
        st.lit = null;
        paint();
        ctx.sfx.bad();
        ctx.learn.miss('cote-de-trop', {});
        ctx.say(side === c.known[0] ? T.tarpKnown : T.tarpWanted, 'bad');
        return null;
      }
      const R = roles();
      const q = quotientOf(roleOfSide(R, c.known[0]), roleOfSide(R, c.wanted));
      st.tarpState = 'ok';
      st.lit = q;
      st.formula = `$${equality(q)}$`;
      ctx.sfx.good();
      paint();
      return q;
    };
    /** One stair set: the tarp laid until it is right → then(). */
    const tarpCase = (c, then, { say = null } = {}) => {
      st.c = c;
      st.tarp = null;
      st.tarpState = '';
      st.lit = null;
      st.formula = '';
      st.tarpLive = true;
      paint();
      if (say) ctx.say(say);
      showGesture(ctx, sh, T.tarpQ, T.tarpHow);
      st.onDrop = (id, side) => {
        if (id !== 'tarp') return false;
        const q = tarpOn(side);
        if (!q) return true;
        st.tarpLive = false;
        paint();
        then(q);
        return true;
      };
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCover, done: k > 0 },
          { text: T.goalTop, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the side too many, four stair sets ──
    const live1 = (next) => {
      sh.goals(null);
      st.c = S.cases[0];
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        let k = 0;
        const one = () =>
          tarpCase(
            S.cases[k],
            (q) => {
              ctx.say(T[`case${k}Ok`], 'good');
              if (k === 0) ctx.learn.ok(KEY, 'name');
              ctx.afterVoice(() => {
                k += 1;
                if (k < S.cases.length) one();
                else {
                  goals(1);
                  next();
                }
              }, 1000);
              return q;
            },
            { say: T[`case${k}`] },
          );
        one();
      }, 300);
    };

    // ── VIVRE 2: the angle at the top ──
    const live2 = (next) => {
      st.people = ['Mme Roche', 'Lina'];
      tarpCase(
        S.top,
        () => {
          ctx.say(T.topOk, 'good');
          goals(2);
          ctx.afterVoice(next, 1000);
        },
        { say: T.top },
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.onDrop = null;
      askChoice(ctx, sh, { q: T.dire1Q, id: 'es-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'es-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          400,
        );
      });
    };

    // ── PRÉVOIR: the quotient first; the world lays the tarp on the side it leaves out ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k];
        st.c = c;
        st.tarp = null;
        st.tarpState = '';
        st.lit = null;
        st.formula = '';
        st.people = ['Mme Roche', 'Rayan'];
        paint();
        askRun(
          ctx,
          sh,
          {
            q: T[`pred${k}Q`],
            small: T.predSmall,
            id: `es-pred-${k}`,
            list: [
              ['cos', '$\\cos$'],
              ['sin', '$\\sin$'],
              ['tan', '$\\tan$'],
            ],
          },
          (q) => {
            const R = roles();
            const side = R[leftOut(q)];
            const right = quotientOf(roleOfSide(R, c.known[0]), roleOfSide(R, c.wanted));
            if (k === 0)
              ctx.evidence(true, KEY, ['cos', 'sin', 'tan'].indexOf(right) + 1, ['cos', 'sin', 'tan'].indexOf(q) + 1);
            st.tarp = side;
            st.lit = q;
            st.tarpState = q === right ? 'ok' : 'no';
            st.formula = `$${equality(q)}$`;
            ctx.sfx.whoosh?.();
            paint();
            if (q === right) {
              if (k === 0) ctx.learn.ok(KEY, 'predict');
              ctx.sfx.good();
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(next, 1000);
              return;
            }
            ctx.sfx.bad();
            ctx.learn.miss('cote-de-trop', {});
            const eq = equality(q);
            ctx.say(side === c.known[0] ? T.predKnown(eq) : T.predWanted(eq), 'bad');
            ctx.afterVoice(() => {
              k += 1;
              if (k < S.predict.length) deal();
              else next();
            }, 1600);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — which length to measure for the tangent ──
    const reverse = (next) => {
      st.c = S.reverse;
      st.tarp = null;
      st.tarpState = '';
      st.lit = 'tan';
      st.formula = '';
      st.meterLive = true;
      paint();
      ctx.say(T.reverse);
      showGesture(ctx, sh, T.meterQ, T.meterHow);
      st.onDrop = (id, side) => {
        if (id !== 'meter') return false;
        if (side === 'AB') {
          st.meter = side;
          st.meterLive = false;
          st.c = { ...st.c, known: ['AB', S.reverse.run] };
          st.formula = `$${equality('tan')}$`;
          ctx.sfx.good();
          paint();
          ctx.learn.ok(KEY, 'reverse');
          ctx.say(T.meterOk, 'good');
          ctx.afterVoice(() => {
            st.meter = null;
            next();
          }, 1000);
          return true;
        }
        ctx.sfx.bad();
        ctx.learn.miss(side === 'AC' ? 'tangente-hyp' : 'cote-de-trop', {});
        ctx.say(side === 'AC' ? T.meterHyp : T.meterRise, 'bad');
        return false;
      };
    };

    // ── VARIER: the trap — no right angle ──
    const trap = (next) => {
      st.view = 'leaning';
      st.lit = null;
      st.formula = '';
      st.people = ['Mme Roche', 'Rayan'];
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'es-trap', list: S.trapList, key: KEY, form: 'trap' }, () => {
            ctx.say(T.trapOk, 'good');
            ctx.afterVoice(next, 900);
          }),
        300,
      );
    };

    // ── VARIER: Noé's tangent with a side too many ──
    const noe = (next) => {
      st.view = 'stairs';
      st.letters = true;
      st.c = S.noe;
      st.tarp = 'AC';
      st.tarpState = 'no';
      st.lit = 'tan';
      st.people = ['Mme Roche', 'Noé'];
      st.formula = '$\\tan \\widehat{BAC} = \\dfrac{BC}{AB}$';
      paint();
      ctx.say(T.noe);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.noeQ, id: 'es-noe', list: S.noeList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.noeOk, 'good');
            ctx.afterVoice(
              () =>
                tarpCase(S.noe, () => {
                  ctx.say(T.noeFixed, 'good');
                  ctx.afterVoice(next, 900);
                }),
              300,
            );
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.onDrop = null;
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, trap, noe, ecrire]).start();
  },
};
