/**
 * PLACE C — « LA DÉCOUPE » (docs/reports/PILOT_2D_RACINE_DESIGN.md; simplified 2026-12-08 on the owner's word « even
 * 45 is not good, simplify the stage »). ONE unknown: ROUNDING to the precision an order asks. The objects: the club's
 * cable cutter — a reel of cable running along a RULER graduated at the order's precision (whole metres, tenths,
 * hundredths: it zooms by itself to what the slip says), the BLADE on its rail — the order slips and the club's
 * calculator, which shows the cable's length (« 6,7082… m », met at the hauban). No dial, no exact value, no label:
 * nothing can be cut at √45. The verdict is the world's fact: the piece is too short or too long for the order, never
 * the right graduation; a truncated cut is « trop court pour l'ancrage » (family `cut`). Beside it (A9): the ruler IS
 * the number line, the amber mark of the measure at its place.
 * Five beats: vivre (one cable, three slips: au mètre, au dixième, au centième), dire (how he chose: the digit that
 * follows), prévoir (7,2111… to the tenth: an estimate, then his number — the blade cuts at HIS number), varier (a piece
 * cut at 6,7: which orders?; 6,7823… — cut or round?; Inès's cut at the tenth for a slip of the hundredth), écrire.
 * Every length is a whole number of 10⁻ᵖ (`root.js`).
 */
import { fr } from '../../kit2d/num';
import { flooredOf, roundedOf } from '../../tunable/root/root';
import { AMBER, BLUE, H, INK, RED, W, askChoice, askNumber, beats, dec, question, typeset } from './common';
import { inesSvg, zeroSvg } from './people';

/** The precision of a ruler, as a slip says it. */
export const PRECISION_NAMES = ['au mètre', 'au dixième', 'au centième'];
const RX = 150; // the ruler's left end
const STEP = 66; // px between two graduations: always ten intervals
const RY = 452;

/** The ruler's window at precision p for √r: its first graduation, in 10⁻ᵖ (ten intervals). PURE. */
export function windowOf(r, p) {
  const v = flooredOf(r, 0);
  if (p === 0) return Math.max(0, v - 5);
  if (p === 1) return v * 10;
  return flooredOf(r, 1) * 10;
}
/** What a cut at k (in 10⁻ᵖ, p = the order's precision) is for the order { r, want }: 'ok' | 'cut' (truncated: too
 * short for the anchor) | 'short' | 'long' — the world's fact, never the graduation to choose. PURE. */
export function verdictOf(order, k) {
  const right = roundedOf(order.r, order.want);
  if (k === right) return 'ok';
  if (k === flooredOf(order.r, order.want)) return 'cut';
  return k < right ? 'short' : 'long';
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.decoupe;
    const SET = ctx.place.set;
    const sh = ctx.shell({
      id: ctx.place.id,
      ground: '#f4efe4',
      w: W,
      h: H,
      art: `<rect width="${W}" height="${H}" fill="#f7f2e8"/><rect y="520" width="${W}" height="${H - 520}" fill="#ece3d2"/>
        <rect x="40" y="104" width="880" height="10" rx="4" fill="#e6dac3"/><g transform="translate(120 70)"><circle r="30" fill="#f1e7d4" stroke="#dccfb5" stroke-width="3"/><circle r="12" fill="#e6dac3"/></g><g transform="translate(200 70)"><circle r="30" fill="#f1e7d4" stroke="#dccfb5" stroke-width="3"/><circle r="12" fill="#e6dac3"/></g><g transform="translate(280 70)"><circle r="30" fill="#f1e7d4" stroke="#dccfb5" stroke-width="3"/><circle r="12" fill="#e6dac3"/></g><g transform="translate(700 70)"><circle r="30" fill="#f1e7d4" stroke="#dccfb5" stroke-width="3"/><circle r="12" fill="#e6dac3"/></g><g transform="translate(780 70)"><circle r="30" fill="#f1e7d4" stroke="#dccfb5" stroke-width="3"/><circle r="12" fill="#e6dac3"/></g><g transform="translate(860 70)"><circle r="30" fill="#f1e7d4" stroke="#dccfb5" stroke-width="3"/><circle r="12" fill="#e6dac3"/></g>
        <rect x="20" y="300" width="900" height="200" rx="16" fill="#efe7d8" stroke="#d9cdb6" stroke-width="2"/>
        <g data-ss-slip></g><g data-ss-calc></g><g data-ss-machine></g><g data-ss-tray></g>
        ${inesSvg(820, 690, 'Inès')}${zeroSvg(900, 690, 0.85)}`,
    });
    ctx.stage.appendChild(sh.view);
    const $ = (s) => sh.svg.querySelector(s);
    const st = {
      order: null,
      p: 0, // the ruler's precision: the order's
      k: null, // the blade's graduation (10⁻ᵖ)
      bladeOn: true,
      measure: true,
      pieces: [], // [{ text, ok }]
      drag: null,
      hint: true,
    };
    const lo = () => windowOf(st.order.r, st.p);
    const xOf = (k) => RX + (k - lo()) * STEP;

    const paintSlip = () => {
      const o = st.order;
      $('[data-ss-slip]').innerHTML = o
        ? `<g transform="translate(40 140) rotate(-2)" data-ss-order><rect width="330" height="120" rx="6" fill="#fff" stroke="#d6dcef" stroke-width="2"/><rect width="330" height="30" rx="6" fill="#e8eeff"/>
          <text x="14" y="21" class="ss-note-h">🧾 Bon de commande${o.from ? ` · ${o.from}` : ''}</text>
          <foreignObject x="10" y="36" width="312" height="80"><div xmlns="http://www.w3.org/1999/xhtml" class="ss-slip">${ctx.tex(o.text)}</div></foreignObject></g>`
        : '';
      $('[data-ss-calc]').innerHTML = o
        ? `<g transform="translate(440 150)" data-ss-calc><rect width="290" height="96" rx="16" fill="#eef2fb" stroke="${BLUE}" stroke-width="2.5"/><rect x="14" y="14" width="262" height="52" rx="8" fill="#cfe8d8"/>
          <text x="262" y="50" text-anchor="end" class="ss-lcd">${o.calc} m</text><text x="145" y="86" text-anchor="middle" class="ss-small">la calculatrice : le câble</text></g>`
        : '';
    };
    const paintMachine = () => {
      const o = st.order;
      if (!o) {
        $('[data-ss-machine]').innerHTML = '';
        return;
      }
      const P = st.p;
      const L = lo();
      const ticks = [];
      for (let k = 0; k <= 10; k += 1) {
        const x = RX + k * STEP;
        ticks.push(
          `<path d="M${x} ${RY}v${k % 5 === 0 ? 26 : 16}" stroke="${INK}" stroke-width="2"/><text x="${x}" y="${RY + 46}" text-anchor="middle" class="ss-grad">${dec(L + k, P)}</text>`,
        );
        if (k < 10 && P < 2)
          for (let j = 1; j < 10; j += 1)
            ticks.push(`<path d="M${x + (j * STEP) / 10} ${RY}v7" stroke="#8f9bb6" stroke-width="1"/>`);
      }
      const v = Math.sqrt(o.r) * 10 ** P;
      const mx = RX + (v - L) * STEP;
      const k = st.k ?? L + 5;
      const bx = xOf(k);
      $('[data-ss-machine]').innerHTML = `<g class="ss-ruler${st.zoom ? ' is-zoom' : ''}">
          <rect x="${RX - 20}" y="${RY}" width="${10 * STEP + 40}" height="54" rx="6" fill="#fff8e6" stroke="#d9c592"/>${ticks.join('')}
          <text x="${RX + 10 * STEP + 26}" y="${RY + 20}" class="ss-small">m</text>
          <text x="${RX + 10 * STEP + 20}" y="${RY + 76}" text-anchor="end" class="ss-small" data-ss-grad="${P}">règle graduée ${PRECISION_NAMES[P]}</text></g>
        <g transform="translate(36 360)"><circle r="44" fill="#fff" stroke="${INK}" stroke-width="3"/><circle r="30" fill="none" stroke="${BLUE}" stroke-width="10" stroke-dasharray="4 3"/><circle r="8" fill="${INK}"/></g>
        <path d="M70 372 L${RX + 10 * STEP + 10} 372" class="ss-wire"/>
        ${st.measure && mx >= RX - 4 && mx <= RX + 10 * STEP + 4 ? `<g data-ss-measure><path d="M${mx} ${RY - 4}l-9 -14h18z" fill="${AMBER}" stroke="${INK}" stroke-width="1.5"/><text x="${mx}" y="${RY - 22}" text-anchor="middle" class="ss-small ss-small--amber">la mesure</text></g>` : ''}
        <path d="M${RX - 20} 318H${RX + 10 * STEP + 20}" stroke="#9aa7c7" stroke-width="6" stroke-linecap="round"/>
        ${
          st.bladeOn
            ? `<g class="ss-blade${st.drag ? ' is-drag' : ''}" data-ss-blade="${k}" transform="translate(${bx} 0)">
            <rect x="-26" y="300" width="52" height="36" rx="8"/><path d="M-8 336 L0 392 L8 336z" fill="#dfe6f5" stroke="${INK}" stroke-width="2"/>
            <path d="M0 392V${RY}" stroke="${RED}" stroke-width="2" stroke-dasharray="4 3"/>
            <text x="0" y="296" text-anchor="middle" class="ss-blade__v">${dec(k, P)} m</text></g>`
            : ''
        }
        ${
          st.hint && st.bladeOn
            ? `<g class="ss-hint"><path d="M${bx + 34} 318h70" stroke="${BLUE}" stroke-width="3" stroke-dasharray="6 6"/><text x="${bx + 110}" y="324" class="ss-tag">glisse la lame</text></g>`
            : ''
        }`;
    };
    const paintTray = () => {
      const items = st.pieces.slice(-3).map((pc, i) => {
        const y = 560 + i * 44;
        return `<g data-ss-piece="${pc.ok ? 'ok' : 'no'}"><path d="M60 ${y}h${pc.w}" class="ss-wire${pc.ok ? '' : ' ss-wire--no'}"/><text x="${70 + pc.w}" y="${y + 6}" class="ss-tag">${pc.text}</text><text x="40" y="${y + 7}" class="ss-stamp ss-stamp--${pc.ok ? 'ok' : 'no'}">${pc.ok ? '✓' : '✗'}</text></g>`;
      });
      $('[data-ss-tray]').innerHTML =
        `<text x="40" y="540" class="ss-small">le bac des morceaux</text>${items.join('')}`;
    };
    const paint = () => {
      paintSlip();
      paintMachine();
      paintTray();
      typeset(sh.svg);
    };

    // ───────────────────────── the gesture: the blade ─────────────────────────
    /** The ruler takes the order's precision: it zooms to whole metres, tenths or hundredths. */
    const setPrecision = (p) => {
      if (p === st.p) return;
      st.p = p;
      st.k = null;
      st.zoom = true;
      paint();
      ctx.later(() => {
        st.zoom = false;
        paintMachine();
      }, 400);
    };
    ctx.on(sh.svg, 'pointerdown', (e) => {
      if (!st.order) return;
      const [x, y] = sh.toSvg(e);
      if (st.bladeOn && y > 290 && y < 400 && Math.abs(x - xOf(st.k ?? lo() + 5)) < 40) {
        st.drag = 'blade';
        st.hint = false;
        sh.svg.setPointerCapture?.(e.pointerId);
        e.preventDefault();
      }
    });
    ctx.on(sh.svg, 'pointermove', (e) => {
      if (!st.drag) return;
      const [x] = sh.toSvg(e);
      const k = Math.max(lo(), Math.min(lo() + 10, lo() + Math.round((x - RX) / STEP)));
      if (k !== st.k) {
        st.k = k;
        ctx.sfx.tap();
        paintMachine();
        typeset(sh.svg);
      }
    });
    const up = () => {
      if (!st.drag) return;
      st.drag = null;
      paintMachine();
    };
    ctx.on(sh.svg, 'pointerup', up);
    ctx.on(sh.svg, 'pointercancel', up);

    // a test's handle (`e2e/science-stand.mjs`): the blade slid to a graduation
    sh.view.ssBlade = (k) => {
      if (!st.bladeOn) return;
      ctx.touch?.(); // the walk's hand: his gesture
      st.k = Math.max(lo(), Math.min(lo() + 10, k));
      paintMachine();
      typeset(sh.svg);
    };
    sh.view.ssOrder = () => (st.order ? { r: st.order.r, want: st.order.want, p: st.p, lo: lo() } : null);

    /** One order: the ruler at its precision, he slides the blade and cuts. → done(first) */
    const pieceOf = (P, k, ok) => ({ w: Math.min(360, (k / 10 ** P) * 50), text: `${dec(k, P)} m`, ok });
    const cutOrder = (order, { key = null, form = null } = {}, done) => {
      st.order = order;
      st.k = null;
      st.bladeOn = true;
      st.measure = true;
      st.p = order.want;
      paint();
      let tries = 0;
      const act = ctx.button('✂️ Couper ici', 'de-cut', 'k2-btn--go');
      sh.setDock(question(ctx, T.orderQ, T.orderHow), act);
      act.onclick = () => {
        const P = st.p;
        const k = st.k ?? lo() + 5;
        tries += 1;
        const v = verdictOf(order, k);
        if (tries === 1) ctx.evidence(true, 'precision', roundedOf(order.r, P), k);
        st.pieces.push(pieceOf(P, k, v === 'ok'));
        paint();
        if (v === 'ok') {
          ctx.sfx.good();
          act.disabled = true;
          st.bladeOn = false;
          paint();
          if (tries === 1 && key && form) ctx.learn.ok(key, form);
          done(tries === 1);
          return;
        }
        ctx.sfx.bad();
        if (v === 'cut') {
          ctx.say(T.cutTrunc(dec(k, P)), 'bad');
          ctx.learn.miss('cut', { r: order.r });
        } else ctx.say((v === 'short' ? T.cutShort : T.cutLong)(dec(k, P)), 'bad');
      };
    };

    // ── VIVRE: three slips ──
    const vivre = (next) => {
      const G1 = SET.orders.map((o) => ({ text: o.goal, done: false }));
      sh.goals(G1, 'Les bons du club');
      ctx.say(T.hello);
      let i = 0;
      const one = () => {
        if (i >= SET.orders.length) {
          ctx.sfx.great();
          ctx.say(T.thanks, 'good');
          ctx.afterVoice(next, 500);
          return;
        }
        const o = SET.orders[i];
        cutOrder(o, {}, () => {
          G1[i].done = true;
          sh.goals(G1, 'Les bons du club');
          ctx.say(o.thanks, 'good');
          i += 1;
          ctx.afterVoice(one, 500);
        });
        if (i > 0) ctx.say(o.say);
      };
      one();
    };
    // ── DIRE ──
    const dire = (next) => {
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'de-dire', list: SET.dire, key: 'precision', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 600);
      });
    };
    // ── PRÉVOIR: √52 to the tenth ──
    const prevoir = (next) => {
      sh.goals(null);
      st.order = SET.predict;
      st.p = 0;
      st.bladeOn = false;
      st.measure = true;
      paint();
      ctx.say(T.predict);
      sh.setDock(
        question(ctx, T.predictQ),
        sh.estimate(T.estimate, T.estimateChoices, 'de-est', () => {
          setPrecision(1);
          ctx.say(T.estimated);
          const cutAt = (val) => {
            const k = Math.round(val * 10);
            if (k < lo() || k > lo() + 10) return false;
            st.bladeOn = true;
            st.k = k;
            st.pieces.push(pieceOf(1, k, verdictOf(SET.predict, k) === 'ok'));
            paint();
            return true;
          };
          askNumber(
            ctx,
            sh,
            {
              q: T.cutQ,
              label: 'Ta coupe, au dixième',
              unit: 'm',
              id: 'de-pre',
              right: (v) => Math.round(v * 100) === roundedOf(SET.predict.r, 1) * 10,
              wrong: (v) => {
                const shown = Math.round(v * 100) % 10 === 0 && cutAt(v);
                if (Math.round(v * 100) % 10 !== 0) return { say: T.notTenth(fr(v)) };
                if (Math.round(v * 10) === flooredOf(SET.predict.r, 1))
                  return { say: T.cutTrunc(fr(v)), family: 'cut', nums: { r: 52 } };
                if (!shown) return { say: T.offRuler(fr(v)) };
                return { say: (Math.round(v * 10) < roundedOf(SET.predict.r, 1) ? T.cutShort : T.cutLong)(fr(v)) };
              },
              key: 'precision',
              form: 'predict',
              ev: ['precision', roundedOf(SET.predict.r, 1), 10],
            },
            (v) => {
              cutAt(v);
              ctx.say(T.cutOk, 'good');
              ctx.afterVoice(() => {
                ctx.say(T.why);
                askChoice(
                  ctx,
                  sh,
                  { q: T.whyQ, id: 'de-why', list: SET.why, key: 'precision', form: 'explain' },
                  () => {
                    ctx.say(T.whyOk, 'good');
                    ctx.afterVoice(next, 500);
                  },
                );
              }, 400);
            },
          );
        }),
      );
    };
    // ── VARIER 1: the reverse — a piece cut at 6,7 m to the tenth ──
    const reverse = (next) => {
      st.order = { ...SET.orders[0], text: T.revSlip, from: 'un morceau' };
      st.p = 1;
      st.measure = false;
      st.bladeOn = true;
      st.k = 67;
      st.pieces.push({ w: 335, text: '6,7 m', ok: true });
      paint();
      ctx.say(T.reverse);
      askChoice(ctx, sh, { q: T.reverseQ, id: 'de-rev', list: SET.reverse, key: 'precision', form: 'reverse' }, () => {
        ctx.say(T.reverseOk, 'good');
        ctx.afterVoice(next, 500);
      });
    };
    // ── VARIER 2: the trap — √46 = 6,78… to the tenth ──
    const trap = (next) => {
      ctx.say(T.trap);
      cutOrder(SET.trap, { key: 'precision', form: 'decide' }, () => {
        ctx.say(T.trapOk, 'good');
        ctx.afterVoice(next, 500);
      });
    };
    // ── VARIER 3: Inès's cut ──
    const ines = (next) => {
      st.order = SET.ines;
      st.p = 1; // her ruler was left at the tenth
      st.bladeOn = true;
      st.measure = true;
      st.k = 67;
      st.pieces.push({ w: 335, text: '6,7 m (Inès)', ok: false });
      paint();
      ctx.say(T.ines);
      askChoice(ctx, sh, { q: T.inesQ, id: 'de-ines', list: SET.inesWhy, key: 'precision', form: 'read' }, () => {
        ctx.say(T.inesFix);
        cutOrder(SET.ines, {}, () => {
          ctx.say(T.inesOk, 'good');
          ctx.afterVoice(next, 500);
        });
      });
    };
    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, SET.copy, (first) => {
        if (first) ctx.learn.ok('precision', 'write');
        ctx.windowOf('precision', () => ctx.finish());
      });
    };

    beats([vivre, dire, prevoir, reverse, trap, ines, ecrire]).start();
  },
};
