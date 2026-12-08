/**
 * PLACE B — « LA PISTE DE DANSE » (docs/reports/DESIGN_2D_MODELISER_AVEC_UNE_FONCTION.md): the programme's own example
 * of P1, a rectangle of FIXED PERIMETER. The unknown: a quantity tied to another by a CONSTRAINT — the length 5 − x,
 * then the area x(5 − x): a model that is NOT a line. Léa's lawn is seen as a plan; her garland of 10 m (one bulb per
 * metre) runs round the dance floor. He PULLS THE CORNER STAKE: the garland stays taut, so the stake slides along the
 * diagonal x + L = 5 — the width grows, the length shrinks, bulbs pass from one side to the other.
 * THE LAYOUT SHOWS THE IDEA (§0 A9): the floor's width lies along the hedge, which is the graph's x-axis on the same
 * scale (50 px a metre) — the stake is right under its point on the graph, the link vertical. THE GRAPH IS ORTHONORMAL
 * AND NEAR-SQUARE (§0 A19): 0–6 m across, 0–7 m² up, 50 px a unit on both — a garland of 10 m was chosen for it (the
 * largest floor is 6,25 m²); a 12 m one would climb to 9 m² on 6 m.
 * Beats: vivre (three wishes said by Léa and her friends), dire (the length, then the area: reasons dealt anew),
 * prévoir (an estimate, A(4) typed, the stake goes there; a miss deals a new width), varier (the reverse: exactly 4 m²
 * — TWO widths; the trap: wider is not always larger; Tom's 10 − x), one launch (a 20 m garland, evidence `formule`),
 * écrire (the brevet copy), the window.
 */
import { glide } from '../../kit2d/snap';
import { leaSvg, person, zeroSvg } from '../art';
import {
  BLUE,
  H,
  INK,
  THIN,
  W,
  askChoice,
  askEstimate,
  askNumbers,
  beats,
  num,
  question,
  tnum,
  typeset,
  verdict,
  acted,
} from './common';

/** px per metre on the lawn AND per unit on both axes of the graph (orthonormal). */
export const U = 50;
export const GX = 110;
export const GY = 394;
export const X_MAX = 6;
export const Y_MAX = 7;
/** The hedge: the lawn's top edge, the graph's x-axis carried down. */
export const LY = 446;
const HALF = 5; // half the garland: one width + one length

/** The floor's length for a width (half the garland minus the width). PURE. */
export const lengthOf = (x, half = HALF) => half - x;
export const areaOf = (x, half = HALF) => x * (half - x);
/** The stake's place on the lawn for a width x: under the graph's point of the same x. PURE. */
export const stakeAt = (x) => [GX + x * U, LY + lengthOf(x) * U];
/** The width (by half metres, 0,5 to 4,5) the pointer at (px, py) asks for: its foot on the taut diagonal. PURE. */
export const widthAt = (px, py) =>
  Math.max(0.5, Math.min(4.5, Math.round(((px - GX - (py - LY) + HALF * U) / (2 * U)) * 2) / 2));
/** Does a floor of width x meet a wish? → 'ok' | 'near' (the max: 2 or 3 m) | 'no'. PURE. */
export function wishMet(wish, x) {
  const a = areaOf(x);
  if (wish.kind === 'width') return x === wish.x ? 'ok' : 'no';
  if (wish.kind === 'atLeast') return a >= wish.area ? 'ok' : 'no';
  if (x === HALF / 2) return 'ok';
  return a === areaOf(Math.floor(HALF / 2)) ? 'near' : 'no';
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.piste;
    const S = ctx.place.set;
    const G = ctx.graph.graph({
      gx: GX,
      gy: GY,
      unit: U,
      xMax: X_MAX,
      yMax: Y_MAX,
      step: 1,
      xLabel: 'largeur (m)',
      yLabel: 'aire (m²)',
      id: '-pi',
    });
    const sh = ctx.shell({
      id: ctx.place.id,
      ground: '#eaf5e6',
      w: W,
      h: H,
      art: `<rect width="${W}" height="${H}" fill="#f3f8ee"/>
        <rect x="40" y="${LY}" width="${W - 80}" height="${H - LY - 6}" rx="10" fill="#dff0d6"/>
        <path d="M40 ${LY}h${W - 80}" stroke="#9cc89a" stroke-width="10" stroke-linecap="round"/>
        <text x="${GX + X_MAX * U + 24}" y="${LY - 12}" class="pr-tag pr-tag--small">la haie</text>
        <g data-pr-people>${leaSvg(650, 690)}${person(740, 690, { name: 'Malik', shirt: '#8e6bd8', hair: '#1c1c1c' })}${person(826, 690, { name: 'Chloé', shirt: '#19a3a8', hair: '#2b2118' })}${zeroSvg(908, 690)}</g>
        <g data-pr-graph>${G.svg}</g><g data-pr-curve></g><g data-pr-floor></g><g data-pr-dyn></g><g data-pr-book></g>`,
    });
    ctx.stage.appendChild(sh.view);
    const $ = (s) => sh.svg.querySelector(s);
    const st = {
      x: 2,
      live: false,
      drag: false,
      hint: true,
      seen: new Set(), // the widths he let go of: their points stay on the graph, their rows in the notebook
      len: false, // « 5 − x » is written on the length once he has said it
      area: false, // the curve is drawn once he has said the area's formula
      hide: null, // a width whose point and row are hidden while its area is asked
      quiet: false, // no notebook while a prediction is asked
    };
    let onRelease = () => {};

    const paint = () => {
      const { x } = st;
      const L = lengthOf(x);
      const a = areaOf(x);
      const [sx, sy] = stakeAt(x);
      // the floor, its garland and its bulbs (one per metre of the 10 m, counted from the hedge's corner)
      let f = `<rect x="${GX}" y="${LY}" width="${x * U}" height="${L * U}" fill="${BLUE}" fill-opacity=".13"/>
        <rect x="${GX}" y="${LY}" width="${x * U}" height="${L * U}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
      for (let k = 0; k < 2 * HALF; k += 1) {
        // the bulb at k metres along the garland: across the hedge, down the far side, back, up
        const d = k + 0.5;
        const [bx, by] =
          d <= x ? [d, 0] : d <= x + L ? [x, d - x] : d <= 2 * x + L ? [x - (d - x - L), L] : [0, L - (d - 2 * x - L)];
        f += `<circle cx="${GX + bx * U}" cy="${LY + by * U}" r="6" class="pr-bulb"/>`;
      }
      // the letters sit on what he handles: x on the width, the length (5 − x once he has said it)
      f += `<text x="${GX + (x * U) / 2}" y="${LY - 14}" text-anchor="middle" class="pr-tag" data-tex="${st.len ? `$x = ${tnum(x)}$ m` : `${num(x)} m`}" data-pr-width>${num(x)} m</text>
        <text x="${GX - 12}" y="${LY + (L * U) / 2 + 6}" text-anchor="end" class="pr-tag" data-tex="${st.len ? `$5 - x = ${tnum(L)}$ m` : `${num(L)} m`}" data-pr-length>${num(L)} m</text>`;
      if (!st.quiet)
        f +=
          x >= 1.5 && L >= 1
            ? `<text x="${GX + (x * U) / 2}" y="${LY + (L * U) / 2 + 8}" text-anchor="middle" class="pr-tag pr-tag--big" data-pr-area>${num(a)} m²</text>`
            : `<text x="${sx + 22}" y="${sy + 34}" class="pr-tag pr-tag--big" data-pr-area>${num(a)} m²</text>`;
      $('[data-pr-floor]').innerHTML = f;
      // the graph: the points he left, the point of now with its ring and guides, the vertical link to the stake
      let g = '';
      if (st.area) {
        let d = '';
        for (let v = 0; v <= HALF + 1e-9; v += 0.125) d += `${d ? 'L' : 'M'}${G.px(v)} ${G.py(areaOf(v))}`;
        g += `<path d="${d}" fill="none" stroke="${BLUE}" stroke-width="2.5" opacity=".5" data-pr-arch/>`;
      }
      for (const v of [...st.seen].sort((p, q) => p - q))
        if (v !== st.hide)
          g += `<circle cx="${G.px(v)}" cy="${G.py(areaOf(v))}" r="5.5" class="pr-dot" data-pr-dot="${v}"/>`;
      $('[data-pr-curve]').innerHTML = g;
      const dyn = [];
      if (!st.quiet) {
        dyn.push(
          `<line x1="${sx}" y1="${sy}" x2="${sx}" y2="${G.py(a)}" class="pr-link" data-pr-link/>`,
          ctx.graph.nowPoint(G, x, a, { label: `(${num(x)} ; ${num(a)})` }),
        );
      }
      dyn.push(
        `<g class="pr-handle${st.live ? ' is-live' : ''}" data-pr-stake><circle cx="${sx}" cy="${sy}" r="17"/><path d="M${sx - 7} ${sy + 7}l14 -14M${sx + 3} ${sy - 7}h4v4M${sx - 3} ${sy + 7}h-4v-4" stroke="${INK}" stroke-width="2.5" fill="none"/></g>`,
      );
      if (st.hint && st.live)
        dyn.push(
          `<g class="pr-hint" data-pr-hint><path d="M${sx + 20} ${sy - 20}l44 -44" stroke="${BLUE}" stroke-width="3" stroke-dasharray="6 6"/><text x="${sx + 70}" y="${sy - 66}" class="pr-tag pr-tag--small">tire le piquet</text></g>`,
        );
      $('[data-pr-dyn]').innerHTML = dyn.join('');
      // the notebook: a row per width he let go of (a table of values that builds itself)
      const rows = [...st.seen].filter((v) => v !== st.hide).sort((p, q) => p - q);
      $('[data-pr-book]').innerHTML =
        rows.length && !st.quiet
          ? `<g transform="translate(600 36)"><rect width="320" height="${70 + rows.length * 28}" rx="12" fill="#fff" stroke="${THIN}" stroke-width="2"/>
            <text x="18" y="28" class="pr-tag pr-tag--small">📒 mon carnet</text>
            <text x="60" y="54" text-anchor="middle" class="pr-tag pr-tag--small">largeur</text><text x="160" y="54" text-anchor="middle" class="pr-tag pr-tag--small">longueur</text><text x="260" y="54" text-anchor="middle" class="pr-tag pr-tag--small">aire</text>
            ${rows
              .map(
                (v, i) =>
                  `<g data-pr-row="${v}" class="${v === x ? 'is-now' : ''}"><text x="60" y="${82 + i * 28}" text-anchor="middle" class="pr-note">${num(v)} m</text><text x="160" y="${82 + i * 28}" text-anchor="middle" class="pr-note">${num(lengthOf(v))} m</text><text x="260" y="${82 + i * 28}" text-anchor="middle" class="pr-note">${num(areaOf(v))} m²</text></g>`,
              )
              .join('')}</g>`
          : '';
      typeset(sh.svg);
    };

    // ── the gesture: the corner stake, pulled along the taut garland (or ← → by half a metre) ──
    const set = (x, sound = true) => {
      const was = st.x;
      st.x = x;
      if (sound && was !== x) ctx.sfx.tap();
      paint();
    };
    const release = () => {
      st.seen.add(st.x);
      paint();
      onRelease(st.x);
    };
    ctx.on(sh.svg, 'pointerdown', (e) => {
      if (!st.live) return;
      const [px, py] = sh.toSvg(e);
      const [sx, sy] = stakeAt(st.x);
      if (Math.hypot(px - sx, py - sy) > 44) return;
      st.drag = true;
      acted(ctx);
      st.hint = false;
      sh.svg.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    });
    ctx.on(sh.svg, 'pointermove', (e) => {
      if (!st.drag) return;
      const x = widthAt(...sh.toSvg(e));
      if (x !== st.x) set(x);
    });
    const up = () => {
      if (!st.drag) return;
      st.drag = false;
      release();
    };
    ctx.on(sh.svg, 'pointerup', up);
    ctx.on(sh.svg, 'pointercancel', up);
    this.key = (e) => {
      if (!st.live || e.target instanceof HTMLInputElement) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        acted(ctx);
        st.hint = false;
        set(Math.max(0.5, Math.min(4.5, st.x + (e.key === 'ArrowRight' ? 0.5 : -0.5))));
      }
    };
    this.keyUp = (e) => {
      if (st.live && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) release();
    };
    // a test's handles (`e2e/party-road.mjs`): the stake set to a width and let go — never in the page's markup
    sh.view.prStake = (x) => {
      if (!st.live) return;
      ctx.touch?.();
      acted(ctx);
      st.hint = false;
      set(x, false);
      release();
    };
    sh.view.prState = () => ({
      x: st.x,
      ask: st.ask ?? null,
      live: st.live,
      area: areaOf(st.x),
      seen: [...st.seen],
    });
    const goals = (done) =>
      sh.goals(
        done === null ? null : [T.goal1, T.goal2, T.goal3].map((text, k) => ({ text, done: k < done })),
        'Les souhaits',
      );

    // ── VIVRE: three wishes, said by Léa and her friends; a met wish is a thank-you, an unmet one is asked again ──
    const wish = (k) => (next) => {
      const Wk = S.wishes[k];
      goals(k);
      st.live = true;
      paint();
      const ask = () => sh.setDock(question(ctx, Wk.say, T.howto));
      if (k === 0) {
        ctx.say(T.hello);
        ctx.afterVoice(() => ctx.say(Wk.say), 300);
      } else ctx.say(Wk.say);
      ask();
      onRelease = (x) => {
        const met = wishMet(Wk, x);
        if (met === 'ok') {
          onRelease = () => {};
          st.live = false;
          paint();
          ctx.sfx.good();
          goals(k + 1);
          ctx.say(Wk.thanks, 'good');
          ctx.afterVoice(next, 500);
          return;
        }
        const a = num(areaOf(x));
        verdict(
          ctx,
          met === 'near'
            ? T.between
            : Wk.kind === 'width'
              ? T.notWidth(num(x))
              : Wk.kind === 'atLeast'
                ? T.tooSmall(a)
                : T.notMax(a),
          '',
        );
      };
    };

    // ── DIRE: the length when the width is x, then the area — reasons dealt anew ──
    const dire = (next) => {
      goals(null);
      ctx.say(T.dire);
      askChoice(
        ctx,
        sh,
        { q: T.lenQ, id: 'pi-len', list: S.length, key: 'grandeur', form: 'explain', nums: () => ({ x: st.x }) },
        () => {
          st.len = true;
          paint();
          ctx.say(T.lenOk, 'good');
          ctx.afterVoice(() => {
            askChoice(ctx, sh, { q: T.areaQ, id: 'pi-area', list: S.area, key: 'grandeur', form: 'write' }, () => {
              st.area = true;
              paint();
              ctx.say(T.areaOk, 'good');
              ctx.afterVoice(next, 500);
            });
          }, 300);
        },
      );
    };

    // ── PRÉVOIR: an estimate by eye, then A(4) typed; the stake goes there by itself; a miss deals a new width ──
    const prevoir = (next) => {
      let x = S.predict[0];
      const hideFor = (v) => {
        st.quiet = true;
        st.hide = v;
        st.x = 2.5;
        paint();
      };
      hideFor(x);
      ctx.say(T.estimate);
      askEstimate(ctx, sh, T.estimate, T.estimateChoices, 'pi-est', () => {
        ctx.say(T.estimated);
        const round = () => {
          st.ask = x;
          hideFor(x);
          const A = askNumbers(
            ctx,
            sh,
            {
              q: T.predictQ(tnum(x)),
              id: 'pi-pred',
              fields: [{ id: 'pi-pred', before: `$A(${tnum(x)}) =$`, unit: 'm²' }],
              right: () => true, // the prediction is RUN whatever he typed: the stake shows the floor, then it is judged
            },
            ([v]) => {
              const ok = v === areaOf(x);
              A.fields[0].node.classList.toggle('is-no', !ok);
              A.fields[0].node.classList.toggle('is-ok', ok);
              st.quiet = false;
              st.hide = null;
              glide(
                ctx.later,
                st.x,
                x,
                (t) => {
                  st.x = Math.round(t * 2) / 2;
                  paint();
                },
                () => {
                  st.x = x;
                  st.seen.add(x);
                  paint();
                  if (ok) {
                    ctx.learn.ok('grandeur', 'predict');
                    ctx.say(T.predOk, 'good');
                    ctx.afterVoice(next, 500);
                    return;
                  }
                  ctx.sfx.bad();
                  const was = x;
                  const others = S.predict.filter((d) => d !== x);
                  x = others[Math.floor(ctx.rand() * others.length)];
                  verdict(ctx, T.predMiss(num(v), num(was), num(x)));
                  ctx.afterVoice(round, 900);
                },
              );
            },
          );
        };
        round();
      });
    };

    // ── VARIER 1, the reverse: exactly 4 m² — and there are TWO widths (a model that is not a line) ──
    const reverse = (next) => {
      st.quiet = false;
      st.hide = null;
      st.x = 2.5;
      st.live = true;
      paint();
      ctx.say(T.reverse);
      sh.setDock(question(ctx, T.reverseQ, T.howto));
      const found = new Set();
      onRelease = (x) => {
        if (areaOf(x) !== S.reverse) {
          verdict(ctx, T.revNot(num(areaOf(x))), '');
          return;
        }
        found.add(x);
        if (found.size < 2) {
          ctx.sfx.good();
          ctx.say(T.revOne, 'good');
          return;
        }
        onRelease = () => {};
        st.live = false;
        paint();
        ctx.sfx.great();
        ctx.learn.ok('grandeur', 'reverse');
        ctx.say(T.revOk, 'good');
        ctx.afterVoice(next, 600);
      };
    };
    // ── VARIER 2, the trap: wider is not always larger ──
    const trap = (next) => {
      ctx.say(T.trap);
      askChoice(ctx, sh, { q: T.trapQ, id: 'pi-trap', list: S.trap, key: 'grandeur', form: 'decide' }, () => {
        ctx.say(T.trapOk, 'good');
        ctx.afterVoice(next, 500);
      });
    };
    // ── VARIER 3, a teammate's mistake: Tom's 10 − x ──
    const tom = (next) => {
      ctx.say(T.tom);
      askChoice(ctx, sh, { q: T.tomQ, id: 'pi-tom', list: S.tom, key: 'grandeur', form: 'explain' }, () => {
        ctx.say(T.tomOk, 'good');
        ctx.afterVoice(next, 500);
      });
    };
    // ── one launch: another garland, no graph (the first try is the evidence) ──
    const launch = (next) => {
      const { garland, x } = S.launch;
      const right = x * (garland / 2 - x);
      st.quiet = true;
      paint();
      ctx.say(T.launch);
      askNumbers(
        ctx,
        sh,
        {
          q: T.launchQ,
          id: 'pi-launch',
          fields: [{ id: 'pi-launch', label: 'Aire de la piste', unit: 'm²' }],
          right: ([v]) => v === right,
          wrong: ([v]) =>
            v === x * (garland - x)
              ? { say: T.launchHalf(num(v)), family: 'half', nums: { garland, x } }
              : v === garland || v === garland / 2 || v === 2 * x
                ? { say: T.launchPerim, family: 'perim' }
                : { say: T.launchOther(num(v)) },
          key: 'grandeur',
          form: 'write',
          ev: ([v]) => ['formule', right, Math.round(v)],
        },
        () => {
          ctx.say(T.launchOk, 'good');
          ctx.afterVoice(next, 500);
        },
      );
    };
    // ── ÉCRIRE: the brevet copy opens by itself, then the window ──
    const ecrire = () => {
      st.quiet = false;
      paint();
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('grandeur', 'write');
        ctx.windowOf('grandeur', () => ctx.finish());
      });
    };

    st.seen.add(st.x);
    paint();
    beats([wish(0), wish(1), wish(2), dire, prevoir, reverse, trap, tom, launch, ecrire]).start();
  },
};
