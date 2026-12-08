/**
 * PLACE C — « QUEL TAXI POUR MES INVITÉS ? » (docs/reports/DESIGN_2D_MODELISER_AVEC_UNE_FONCTION.md). The unknown: the
 * COMPARISON — which of two tariffs is cheaper depends on x, and where they cost the same. On the town square, the red
 * taxi (4 € then 0,50 € a km: f(x) = 0,5x + 4) and the green one (1 € a km: g(x) = x) wait at km 0 of the avenue. He
 * DRAGS EACH GUEST INTO A TAXI (magnetic: onto the taxi or its tariff board; a click on a guest then on a taxi does
 * it too); the taxi drives to her kilometre, its meter counts, its point lands on the graph above it, the other taxi's
 * price at the same distance stays beside as a hollow point. Then he plants the « Même prix » sign on the avenue.
 * THE LAYOUT SHOWS THE IDEA (§0 A9): THE AVENUE IS THE GRAPH'S x-AXIS, on its scale (40 px a km): a taxi stopped at
 * 10 km is right under its point, the link vertical. THE GRAPH IS ORTHONORMAL AND SQUARE (§0 A19): 0–13 km across,
 * 0–13 € up, 40 px a unit on both — the tariffs were chosen for it (they meet at 8 km, 8 €; the old 2x + 5 against 3x
 * reached 45 € on 15 km).
 * Beats: vivre (four guests, each in the cheaper taxi — a dearer one, and she steps down), dire (what decides),
 * prévoir (the sign planted by eye, both taxis driven to HIS kilometre; then the equation), varier (the reverse: 7 €
 * for Tom, which goes further; the trap: a yellow taxi parallel to the red; Malik's « toujours »), one launch (two
 * other tariffs, no graph, evidence `comparer`), écrire (the brevet copy), the window.
 */
import { dropSnap, glide } from '../../kit2d/snap';
import { person, taxiSvg, zeroSvg } from '../art';
import {
  GREEN,
  H,
  INK,
  RED,
  THIN,
  W,
  YELLOW,
  askChoice,
  askNumbers,
  beats,
  num,
  question,
  tnum,
  typeset,
  verdict,
  acted,
} from './common';

/** px per km on the avenue AND per unit on both axes of the graph (orthonormal). */
export const U = 40;
export const GX = 96;
export const GY = 574;
export const MAX = 13;
const LANE = { red: 668, green: 706 };
const TAXI_LEN = 72;
const QUEUE = { x: 668, y: 566, gap: 62 };
const BOARD = { red: [650, 60], green: [650, 150] };

export const priceOf = (f, x) => f.a * x + f.b;
/** The cheaper taxi for x km → 'red' | 'green' | 'same'. PURE. */
export function cheaperOf(red, green, x) {
  const d = priceOf(red, x) - priceOf(green, x);
  return d < 0 ? 'red' : d > 0 ? 'green' : 'same';
}
/** Where two tariffs cost the same (null when they never do: parallel lines). PURE. */
export const meetOf = (f, g) => (f.a === g.a ? null : (g.b - f.b) / (f.a - g.a));
/** The avenue's point of a kilometre: the graph's own x (A9). PURE. */
export const avenueX = (km) => GX + km * U;
/** The whole kilometre (1 to 12) the pointer at px asks for. PURE. */
export const kmAt = (px) => Math.max(1, Math.min(12, Math.round((px - GX) / U)));

export default {
  enter(ctx) {
    const T = ctx.story.talk.invites;
    const S = ctx.place.set;
    const F = { red: S.red, green: S.green };
    const TINT = { red: RED, green: GREEN, yellow: YELLOW };
    const G = ctx.graph.graph({
      gx: GX,
      gy: GY,
      unit: U,
      xMax: MAX,
      yMax: MAX,
      step: 1,
      xLabel: 'distance (km)',
      yLabel: 'prix (€)',
      id: '-in',
    });
    const board = (c, [x, y], l1, l2) =>
      `<g transform="translate(${x} ${y})" data-pr-board="${c}" class="pr-board"><rect width="280" height="78" rx="14" fill="#fff" stroke="${TINT[c]}" stroke-width="3.5"/>
        <g transform="translate(12 62)">${taxiSvg(TINT[c], '', 62)}</g>
        <text x="88" y="32" class="pr-tag pr-tag--small">${l1}</text><text x="88" y="56" class="pr-tag pr-tag--small">${l2}</text></g>`;
    const sh = ctx.shell({
      id: ctx.place.id,
      ground: '#f1f2f6',
      w: W,
      h: H,
      art: `<rect width="${W}" height="${H}" fill="#f6f4ef"/>
        <rect x="0" y="626" width="${W}" height="${H - 626}" fill="#dfe3ea"/><path d="M0 668h${W}" stroke="#fff" stroke-width="3" stroke-dasharray="22 18"/>
        <g data-pr-stand><rect x="630" y="548" width="${W - 630 - 8}" height="66" rx="10" fill="#ebe6da"/>
          <text x="${630 + (W - 638) / 2 - 20}" y="602" text-anchor="middle" class="pr-tag pr-tag--tiny" fill="#8a8268">🚏 station de taxis · place de la ville</text></g>
        ${board('red', BOARD.red, 'TAXI ROUGE', '4 € puis 0,50 € par km')}${board('green', BOARD.green, 'TAXI VERT', '1 € par km, rien de plus')}
        <g data-pr-yellow-board></g>
        <g data-pr-graph>${G.svg}</g><g data-pr-paint></g><g data-pr-lines></g><g data-pr-points></g><g data-pr-taxis></g>
        <g data-pr-sign></g><g data-pr-queue></g>${zeroSvg(926, 566, 0.8)}<g data-pr-fly></g>`,
    });
    ctx.stage.appendChild(sh.view);
    const $ = (s) => sh.svg.querySelector(s);
    const st = {
      at: { red: 0, green: 0 }, // each taxi's kilometre on the avenue
      show: { red: null, green: null }, // the price each meter shows (null: « libre »)
      pts: new Map(), // km → the facts of the world: both prices at a distance a taxi drove
      now: null, // the last ride's point: [colour, km]
      guests: S.guests.map((g) => ({ ...g, done: false, riding: false })),
      pick: null, // a guest picked by a click (a mouse-only student): the next click on a taxi sends her
      live: false,
      lines: false,
      sign: null, // the « Même prix » sign's kilometre
      signLive: false,
      painted: false, // the avenue painted green before the sign, red after
      yellow: false,
      dim: false, // the launch: no graph
      busy: false,
      hint: true,
    };
    let fly = null;
    let onSign = () => {};
    const guestXY = (i) => [QUEUE.x + i * QUEUE.gap, QUEUE.y];
    const taxiXY = (c) => [avenueX(st.at[c]), LANE[c]];

    const paint = () => {
      // the two taxis on their lanes, each one's meter above it; the link from the taxi to its point is VERTICAL
      $('[data-pr-taxis]').innerHTML = ['red', 'green']
        .map((c) => {
          const [x, y] = taxiXY(c);
          const p = st.show[c];
          return `<g data-pr-taxi="${c}" transform="translate(${x - TAXI_LEN / 2} ${y})">${taxiSvg(TINT[c], '', TAXI_LEN)}</g>${
            p === null
              ? ''
              : `<line x1="${x}" y1="${y - 40}" x2="${x}" y2="${G.py(p)}" class="pr-link pr-link--${c}"/><g transform="translate(${x + TAXI_LEN / 2 + 4} ${y - 30})" data-pr-meter="${c}"><rect width="66" height="26" rx="8" fill="#fffdf6" stroke="${TINT[c]}" stroke-width="2.5"/><text x="33" y="19" text-anchor="middle" class="pr-tag pr-tag--small">${num(p)} €</text></g>`
          }`;
        })
        .join('');
      // the facts: at each distance driven, both prices — the chosen taxi's point solid, the other's hollow
      let pts = '';
      for (const [km, o] of st.pts)
        pts += ['red', 'green']
          .map(
            (c) =>
              `<circle cx="${G.px(km)}" cy="${G.py(priceOf(F[c], km))}" r="6" class="pr-pt pr-pt--${c}${o.solid.has(c) ? ' is-solid' : ''}" data-pr-pt="${c}-${km}"/>`,
          )
          .join('');
      if (st.now) {
        const [c, km] = st.now;
        const p = priceOf(F[c], km);
        pts += ctx.graph.nowPoint(G, km, p, { label: `(${num(km)} ; ${num(p)})` });
      }
      $('[data-pr-points]').innerHTML = pts;
      // each taxi's line, once every guest has left (two points make a line: it is carried to the axis)
      $('[data-pr-lines]').innerHTML =
        (st.lines
          ? ['red', 'green']
              .map(
                (c) =>
                  `<g class="pr-line pr-line--${c}" data-pr-line="${c}">${ctx.graph.lineToAxis(G, [0, F[c].b], [12, priceOf(F[c], 12)])}</g>`,
              )
              .join('') +
            `<text x="${G.px(12.2)}" y="${G.py(priceOf(F.red, 12.2)) + 22}" class="pr-tag pr-tag--small pr-ink--red">rouge</text><text x="${G.px(11.2)}" y="${G.py(12.4)}" class="pr-tag pr-tag--small pr-ink--green">vert</text>${ctx.graph.originMark(G, { y: F.red.b })}`
          : '') +
        (st.yellow
          ? `<g class="pr-line pr-line--yellow" data-pr-line="yellow">${ctx.graph.lineToAxis(G, [0, S.yellow.b], [12, priceOf(S.yellow, 12)])}</g><text x="${G.px(12.2)}" y="${G.py(priceOf(S.yellow, 12.2)) + 22}" class="pr-tag pr-tag--small pr-ink--yellow">jaune</text>`
          : '');
      $('[data-pr-yellow-board]').innerHTML = st.yellow
        ? board('yellow', [650, 240], 'TAXI JAUNE', '2 € puis 0,50 € par km')
        : '';
      // the avenue painted: green before his sign, red after (the cheaper taxi on each side)
      $('[data-pr-paint]').innerHTML =
        st.painted && st.sign !== null
          ? `<rect x="${GX}" y="${GY + 26}" width="${st.sign * U}" height="10" rx="4" fill="${GREEN}" data-pr-band="green"/><rect x="${avenueX(st.sign)}" y="${GY + 26}" width="${(MAX - st.sign) * U}" height="10" rx="4" fill="${RED}" data-pr-band="red"/>`
          : '';
      $('[data-pr-sign]').innerHTML =
        st.sign === null
          ? ''
          : `<g class="pr-handle pr-sign${st.signLive ? ' is-live' : ''}" data-pr-signpost transform="translate(${avenueX(st.sign)} ${GY})"><path d="M0 0v-44" stroke="${INK}" stroke-width="4"/><rect x="-52" y="-74" width="104" height="32" rx="8"/><text x="0" y="-52" text-anchor="middle" class="pr-tag pr-tag--small">Même prix</text><circle cx="0" cy="0" r="9"/></g>`;
      // the guests who wait, each with her distance on a bubble
      $('[data-pr-queue]').innerHTML = st.guests
        .map((g, i) => {
          if (g.done || g.riding) return '';
          const [x, y] = guestXY(i);
          return `<g data-pr-guest="${g.name}" class="pr-guest${st.live ? ' is-live' : ''}${st.pick === g.name ? ' is-pick' : ''}">
            <g transform="translate(${x - 28} ${y - 158})"><rect width="56" height="32" rx="10" fill="#fff" stroke="${THIN}" stroke-width="2"/><text x="28" y="22" text-anchor="middle" class="pr-tag pr-tag--small">${g.km} km</text></g>
            ${person(x, y, { name: g.name, shirt: g.shirt, hair: g.hair, s: 0.78 })}</g>`;
        })
        .join('');
      sh.svg.classList.toggle('is-dim', st.dim);
      typeset(sh.svg);
    };
    const flyPaint = () => {
      $('[data-pr-fly]').innerHTML = fly
        ? `<g class="pr-flying">${person(fly.x, fly.y + 60, { name: fly.g.name, shirt: fly.g.shirt, hair: fly.g.hair, s: 0.78 })}</g>`
        : '';
    };

    /** A taxi drives along the avenue to a kilometre, its meter counting; then `then()`. */
    const drive = (c, km, then = () => {}) => {
      const from = st.at[c];
      glide(
        ctx.later,
        from,
        km,
        (v) => {
          st.at[c] = v;
          st.show[c] = Math.round(priceOf(F[c], v) * 2) / 2;
          paint();
        },
        () => {
          st.at[c] = km;
          st.show[c] = priceOf(F[c], km);
          paint();
          then();
        },
        { steps: Math.max(6, Math.round(Math.abs(km - from) * 2.5)), ms: 34 },
      );
    };
    const home = (then = () => {}) => {
      let n = 2;
      const one = () => {
        n -= 1;
        if (!n) then();
      };
      for (const c of ['red', 'green']) {
        st.show[c] = null;
        glide(
          ctx.later,
          st.at[c],
          0,
          (v) => {
            st.at[c] = v;
            paint();
          },
          one,
          { steps: 8, ms: 24 },
        );
      }
    };
    let onSent = () => {};
    /** A guest gets into a taxi: it drives to her kilometre; the world shows both prices at that distance. */
    const send = (name, c) => {
      const g = st.guests.find((x) => x.name === name);
      if (!g || g.done || st.busy || !st.live) return;
      st.busy = true;
      st.pick = null;
      st.hint = false;
      g.riding = true;
      st.now = null;
      ctx.sfx.tap();
      paint();
      drive(c, g.km, () => {
        const fact = st.pts.get(g.km) ?? { solid: new Set() };
        fact.solid.add(c);
        st.pts.set(g.km, fact);
        st.now = [c, g.km];
        paint();
        onSent(g, c, () => {
          home(() => {
            st.busy = false;
            paint();
          });
        });
      });
    };
    const slots = () => [
      { c: taxiXY('red').map((v, k) => (k ? v - 20 : v)), taxi: 'red' },
      { c: taxiXY('green').map((v, k) => (k ? v - 20 : v)), taxi: 'green' },
      { c: [BOARD.red[0] + 140, BOARD.red[1] + 39], taxi: 'red' },
      { c: [BOARD.green[0] + 140, BOARD.green[1] + 39], taxi: 'green' },
    ];
    // ── the gestures: a guest dragged into a taxi; the sign dragged along the avenue ──
    ctx.on(sh.svg, 'pointerdown', (e) => {
      const [x, y] = sh.toSvg(e);
      if (st.signLive && st.sign !== null && Math.hypot(x - avenueX(st.sign), y - (GY - 30)) < 70) {
        acted(ctx);
        fly = { sign: true };
        sh.svg.setPointerCapture?.(e.pointerId);
        e.preventDefault();
        return;
      }
      if (!st.live || st.busy) return;
      const gEl = e.target.closest?.('[data-pr-guest]');
      if (gEl) {
        const g = st.guests.find((q) => q.name === gEl.getAttribute('data-pr-guest'));
        acted(ctx);
        fly = { g, x, y, x0: x, y0: y };
        g.riding = true;
        sh.svg.setPointerCapture?.(e.pointerId);
        paint();
        flyPaint();
        e.preventDefault();
        return;
      }
      // a click on a taxi or its board after a click on a guest (a mouse-only student)
      const t = e.target.closest?.('[data-pr-taxi], [data-pr-board]');
      const c = t?.getAttribute('data-pr-taxi') ?? t?.getAttribute('data-pr-board');
      if (st.pick && (c === 'red' || c === 'green')) send(st.pick, c);
    });
    ctx.on(sh.svg, 'pointermove', (e) => {
      if (!fly) return;
      const [x, y] = sh.toSvg(e);
      if (fly.sign) {
        const km = kmAt(x);
        if (km !== st.sign) {
          st.sign = km;
          st.painted = false;
          ctx.sfx.tap();
          paint();
        }
        return;
      }
      fly.x = x;
      fly.y = y;
      flyPaint();
    });
    const up = () => {
      if (!fly) return;
      if (fly.sign) {
        fly = null;
        onSign(st.sign);
        return;
      }
      const { g, x, y, x0, y0 } = fly;
      fly = null;
      flyPaint();
      g.riding = false;
      if (Math.hypot(x - x0, y - y0) < 8) {
        st.pick = st.pick === g.name ? null : g.name; // a click: she is picked; the next click on a taxi sends her
        ctx.sfx.tap();
        paint();
        return;
      }
      const all = slots();
      const hit = dropSnap([x, y], all, { radius: 150 });
      if (hit.verdict === 'ok') send(g.name, all[hit.slot].taxi);
      else {
        ctx.sfx.bad();
        verdict(ctx, T.guestMiss);
        paint();
      }
    };
    ctx.on(sh.svg, 'pointerup', up);
    ctx.on(sh.svg, 'pointercancel', up);
    this.key = (e) => {
      if (!st.signLive || e.target instanceof HTMLInputElement) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        acted(ctx);
        st.sign = Math.max(1, Math.min(12, st.sign + (e.key === 'ArrowRight' ? 1 : -1)));
        st.painted = false;
        paint();
      }
    };
    this.keyUp = (e) => {
      if (st.signLive && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) onSign(st.sign);
    };
    // a test's handles (`e2e/party-road.mjs`) — never in the page's markup
    sh.view.prSend = (name, c) => {
      ctx.touch?.();
      acted(ctx);
      send(name, c);
    };
    sh.view.prSign = (km) => {
      if (!st.signLive) return;
      ctx.touch?.();
      acted(ctx);
      st.sign = km;
      st.painted = false;
      paint();
      onSign(km);
    };
    sh.view.prState = () => ({
      busy: st.busy,
      live: st.live,
      left: st.guests.filter((g) => !g.done).map((g) => g.name),
      sign: st.sign,
      signLive: st.signLive,
      painted: st.painted,
      show: { ...st.show },
    });
    const goals = () =>
      sh.goals(
        st.guests.map((g) => ({ text: T.goal(g.name, g.km), done: g.done })),
        'Les invités de Léa',
      );

    // ── VIVRE: each guest in the cheaper taxi for her; a dearer one, and she steps down ──
    const vivre = (next) => {
      st.live = true;
      paint();
      goals();
      ctx.say(T.hello);
      sh.setDock(question(ctx, T.vivreQ, T.howto));
      onSent = (g, c, back) => {
        const best = cheaperOf(F.red, F.green, g.km);
        const p = priceOf(F[c], g.km);
        const other = priceOf(F[c === 'red' ? 'green' : 'red'], g.km);
        // the other taxi's price at her distance: a fact of the world, shown on its meter and as a hollow point
        st.show[c === 'red' ? 'green' : 'red'] = other;
        paint();
        if (best === c || best === 'same') {
          g.done = true;
          g.riding = false;
          ctx.sfx.good();
          goals();
          ctx.say(T.thanks(g.name, g.km, num(p)), 'good');
        } else {
          g.riding = false;
          ctx.sfx.bad();
          verdict(ctx, T.dear(g.name, num(p), num(other)), '');
        }
        ctx.later(() => {
          back();
          if (st.guests.every((q) => q.done)) {
            st.live = false;
            st.lines = true;
            st.now = null;
            onSent = () => {};
            paint();
            ctx.afterVoice(() => {
              ctx.say(T.allDone, 'good');
              ctx.afterVoice(next, 500);
            }, 300);
          }
        }, 1500);
      };
    };

    // ── DIRE: what decides the cheaper taxi ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.direQ, id: 'in-why', list: S.why, key: 'comparer', form: 'explain' }, () => {
        ctx.say(T.direOk, 'good');
        ctx.afterVoice(next, 500);
      });
    };

    // ── PRÉVOIR: the « Même prix » sign planted by eye; both taxis drive to HIS kilometre; then the equation ──
    const prevoir = (next) => {
      st.sign = 3;
      st.signLive = true;
      paint();
      ctx.say(T.sign);
      sh.setDock(question(ctx, T.signQ, T.signHow));
      let tries = 0;
      onSign = (km) => {
        if (st.busy) return;
        st.busy = true;
        tries += 1;
        st.now = null;
        let n = 2;
        const both = () => {
          n -= 1;
          if (n) return;
          st.busy = false;
          const pr = priceOf(F.red, km);
          const pg = priceOf(F.green, km);
          const fact = st.pts.get(km) ?? { solid: new Set() };
          fact.solid.add('red').add('green');
          st.pts.set(km, fact);
          if (pr !== pg) {
            paint();
            verdict(ctx, T.signMiss(km, num(pr), num(pg)), '');
            return;
          }
          onSign = () => {};
          st.signLive = false;
          st.painted = true;
          paint();
          ctx.sfx.great();
          if (tries === 1) ctx.learn.ok('comparer', 'predict');
          ctx.say(T.signOk, 'good');
          ctx.afterVoice(() => {
            askNumbers(
              ctx,
              sh,
              {
                q: T.eqQ,
                small: T.eqSmall,
                id: 'in-eq',
                fields: [
                  { id: 'in-eq-a', before: '$0{,}5x =$' },
                  { id: 'in-eq-b', before: 'donc $x =$' },
                ],
                right: ([a, b]) => a === 4 && b === 8,
                wrong: ([a, b]) => (a !== 4 ? { say: T.eqHalf(tnum(a)) } : { say: T.eqX(tnum(b)) }),
                key: 'comparer',
                form: 'write',
              },
              () => {
                ctx.say(T.eqOk, 'good');
                ctx.afterVoice(() => home(next), 500);
              },
            );
          }, 400);
        };
        drive('red', km, both);
        drive('green', km, both);
      };
    };

    // ── VARIER 1, the reverse: 7 € for Tom — which taxi goes further? Both drive to HIS kilometres ──
    const reverse = (next) => {
      st.sign = null;
      st.painted = false;
      paint();
      ctx.say(T.reverse);
      const far = { red: (S.budget - F.red.b) / F.red.a, green: (S.budget - F.green.b) / F.green.a };
      const show = ([a, b]) => {
        if (a >= 0 && a <= 12) drive('red', a);
        if (b >= 0 && b <= 12) drive('green', b);
      };
      askNumbers(
        ctx,
        sh,
        {
          q: T.reverseQ,
          id: 'in-rev',
          fields: [
            { id: 'in-rev-r', label: 'Taxi rouge', unit: 'km' },
            { id: 'in-rev-g', label: 'Taxi vert', unit: 'km' },
          ],
          right: ([a, b]) => a === far.red && b === far.green,
          wrong: ([a, b]) => {
            show([a, b]);
            return { say: T.revMiss(num(a), num(priceOf(F.red, a)), num(b), num(priceOf(F.green, b))) };
          },
          key: 'comparer',
          form: 'reverse',
        },
        (vs) => {
          show(vs);
          ctx.say(T.revOk, 'good');
          ctx.afterVoice(() => home(next), 600);
        },
      );
    };
    // ── VARIER 2, the trap: a yellow taxi parallel to the red — two tariffs do not always meet ──
    const trap = (next) => {
      st.yellow = true;
      st.now = null;
      paint();
      ctx.say(T.trap);
      askChoice(ctx, sh, { q: T.trapQ, id: 'in-trap', list: S.trap, key: 'comparer', form: 'decide' }, () => {
        ctx.say(T.trapOk, 'good');
        ctx.afterVoice(() => {
          st.yellow = false;
          paint();
          next();
        }, 500);
      });
    };
    // ── VARIER 3, a teammate's mistake: Malik's « toujours » ──
    const malik = (next) => {
      ctx.say(T.malik);
      askChoice(ctx, sh, { q: T.malikQ, id: 'in-malik', list: S.malik, key: 'comparer', form: 'explain' }, () => {
        ctx.say(T.malikOk, 'good');
        ctx.afterVoice(next, 500);
      });
    };
    // ── one launch: two other tariffs, no graph (the first try is the evidence) ──
    const launch = (next) => {
      const L = S.launch;
      const right = meetOf(L.f, L.g);
      st.dim = true;
      paint();
      ctx.say(T.launch);
      askNumbers(
        ctx,
        sh,
        {
          q: T.launchQ,
          id: 'in-launch',
          fields: [{ id: 'in-launch', before: '$x =$', unit: 'km' }],
          right: ([v]) => v === right,
          wrong: ([v]) => ({ say: T.launchMiss(num(v), num(priceOf(L.f, v)), num(priceOf(L.g, v))) }),
          key: 'comparer',
          form: 'write',
          ev: ([v]) => ['comparer', right, Math.round(v)],
        },
        () => {
          ctx.say(T.launchOk, 'good');
          ctx.afterVoice(next, 500);
        },
      );
    };
    // ── ÉCRIRE: the brevet copy opens by itself, then the window ──
    const ecrire = () => {
      st.dim = false;
      paint();
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('comparer', 'write');
        ctx.windowOf('comparer', () => ctx.finish());
      });
    };

    paint();
    beats([vivre, dire, prevoir, reverse, trap, malik, launch, ecrire]).start();
  },
};
