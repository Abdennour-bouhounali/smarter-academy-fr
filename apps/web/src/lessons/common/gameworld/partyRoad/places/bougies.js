/**
 * PLACE D — « LES BOUGIES DU JARDIN » (docs/reports/DESIGN_2D_MODELISER_AVEC_UNE_FONCTION.md). The unknown: the TOOL
 * — the table, the graph or the calculation: the one that gives an EXACT answer here. At nightfall Léa lights her
 * garden candles: 12 cm tall, 0,8 cm lost an hour — h(x) = 12 − 0,8x. He BRINGS A DURATION TO THE RULER OF HOURS from
 * one of three sources: a row of Léa's note (dragged, or clicked), the graph's reading point (dragged along the line:
 * its foot IS the ruler's flag), or his own calculation (typed on the phone). Then « Laisser brûler ▸ »: the candle
 * burns HIS duration. A duration read on the graph BETWEEN two gridlines is refused before anything burns, whatever it
 * was (« environ ? je veux l’heure exacte ») — so a refusal never tells whether his reading was right.
 * THE LAYOUT SHOWS THE IDEA (§0 A9): THE CANDLE STANDS ALONG THE y-AXIS, 1 cm of wax = 1 unit (30 px): its flame and
 * the point on the line are joined by a HORIZONTAL beam while it burns; the ruler of hours lies under the x-axis on
 * its scale (the flag is right under the point). THE GRAPH IS ORTHONORMAL AND NEAR-SQUARE (§0 A19): 0–16 h across,
 * 0–13 cm up, 30 px a unit on both — the candle was chosen for it (12 cm, 0,8 cm an hour: the line meets a corner of
 * the grid only at 0, 5, 10 and 15 h; an oven at 15 °C a minute could never sit on a square grid).
 * Beats: vivre (three questions of Léa: a row of the note, a corner of the grid, a value only the calculation gives),
 * dire (why the calculation), prévoir (an estimate, then HIS tool), varier (the reverse: the height after 8 h; the
 * trap: after 20 h the formula says −4 cm; Sam's 4 ÷ 0,8), one launch (2,4 cm, evidence `choisir`), écrire, the window.
 */
import { dropSnap, glide } from '../../kit2d/snap';
import { leaSvg, zeroSvg } from '../art';
import {
  BLUE,
  H,
  INK,
  THIN,
  W,
  YELLOW,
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

/** px per hour AND per centimetre (orthonormal): the candle's wax is drawn at the graph's own scale. */
export const U = 30;
export const GX = 150;
export const GY = 470;
export const X_MAX = 16;
export const Y_MAX = 13;
const CANDLE_X = GX - 76; // the candle's axis, left of the y-axis' numbers
const RULER_Y = GY + 58;
const NOTE = { x: 676, y: 56 };

/** The candle's height after x hours, in cm (never under 0: the candle is out). PURE. */
export const heightOf = (x, c = { h0: 12, loss: 0.8 }) => Math.max(0, Math.round((c.h0 - c.loss * x) * 100) / 100);
/** Is the line's point at x hours on a corner of the grid (both coordinates whole)? PURE. */
export const onCorner = (x, c) => Number.isInteger(x) && Number.isInteger(heightOf(x, c));
/** May a duration brought by `tool` be trusted as EXACT? The graph only on a corner of the grid. PURE. */
export const exactBy = (tool, x, c) => tool !== 'graph' || onCorner(x, c);
/** The whole hour (0 to 15) the pointer at px asks for. PURE. */
export const hourAt = (px) => Math.max(0, Math.min(15, Math.round((px - GX) / U)));

export default {
  enter(ctx) {
    const T = ctx.story.talk.bougies;
    const S = ctx.place.set;
    const C = S.candle;
    const hOf = (x) => heightOf(x, C);
    const end = C.h0 / C.loss; // 15 h: the candle is out
    const G = ctx.graph.graph({
      gx: GX,
      gy: GY,
      unit: U,
      xMax: X_MAX,
      yMax: Y_MAX,
      step: 1,
      xLabel: 'durée (h)',
      yLabel: 'hauteur (cm)',
      id: '-bo',
      labelEvery: 2,
    });
    // DURATIONS and CLOCK TIMES never look alike (owner, 2026-12-08: « 0 h » meant both the start and midnight): a
    // duration is « au départ », « après 2 h »; a time of the evening is « 18 h 00 », « minuit »
    const after = (x) => (x === 0 ? 'au départ' : `après ${x} h`);
    const clock = (hh) => (hh === 0 ? 'minuit' : `${hh} h 00`);
    // the ruler of hours: the clock under the x-axis, on its scale
    let ruler = `<rect x="${GX - 18}" y="${RULER_Y}" width="${end * U + 36}" height="46" rx="12" class="pr-rail"/>`;
    for (let x = 0; x <= end; x += 1)
      ruler += `<line x1="${G.px(x)}" y1="${RULER_Y}" x2="${G.px(x)}" y2="${RULER_Y + (x % 2 ? 7 : 12)}" stroke="${INK}" stroke-width="${x % 2 ? 1.2 : 2.2}"/>${
        x % 2 === 0
          ? `<text x="${G.px(x)}" y="${RULER_Y + 32}" text-anchor="middle" class="pr-tag pr-tag--tiny" data-pr-clock="${x}">${clock((S.lit + x) % 24)}</text>`
          : ''
      }`;
    const sh = ctx.shell({
      id: ctx.place.id,
      ground: '#efeaf8',
      w: W,
      h: H,
      art: `<rect width="${W}" height="${H}" fill="#f1edfa" data-pr-sky/>
        <circle cx="880" cy="92" r="30" fill="#fff8d6" opacity=".9"/><circle cx="868" cy="84" r="26" fill="#f1edfa" data-pr-moon/>
        <rect y="610" width="${W}" height="${H - 610}" fill="#e3ebdd"/>
        <g data-pr-people>${leaSvg(740, 684)}${zeroSvg(860, 684)}</g>
        <g data-pr-graph>${G.svg}<g class="pr-line pr-line--blue">${ctx.graph.lineToAxis(G, [0, C.h0], [end, 0])}</g></g>
        <g data-pr-ruler>${ruler}<text x="${GX - 26}" y="${RULER_Y + 20}" text-anchor="end" class="pr-tag pr-tag--tiny" data-pr-clock-label>🕰 l’heure de</text><text x="${GX - 26}" y="${RULER_Y + 38}" text-anchor="end" class="pr-tag pr-tag--tiny">la soirée</text></g>
        <g data-pr-candle></g><g data-pr-dyn></g><g data-pr-note></g><g data-pr-phone></g><g data-pr-fly></g>`,
    });
    ctx.stage.appendChild(sh.view);
    const $ = (s) => sh.svg.querySelector(s);
    const st = {
      t: 0, // the hours the candle has burnt (what the scene shows)
      read: 0, // the graph's reading point (hours)
      flag: null, // the duration on the ruler of hours
      tool: null, // where the flag came from: 'note' | 'graph' | 'calc'
      live: false, // the three tools answer
      burning: false,
      eq: null, // the height asked: the phone shows its equation
      tools: true, // the note and the graph are shown (the launch hides them)
      hint: true,
    };
    let fly = null;
    let onBurn = () => {};

    const paint = () => {
      const h = hOf(st.t);
      const top = G.py(h);
      // the candle: its wax drawn at the graph's own scale, standing on the x-axis' level
      $('[data-pr-candle]').innerHTML =
        `<rect x="${CANDLE_X - 30}" y="${G.py(C.h0) - 46}" width="60" height="${C.h0 * U + 56}" rx="14" fill="#fff" fill-opacity=".55" stroke="${THIN}" stroke-width="2.5"/>
        <path d="M${CANDLE_X - 30} ${GY + 10}h60" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        ${h > 0 ? `<rect x="${CANDLE_X - 15}" y="${top}" width="30" height="${GY - top}" rx="4" fill="#fde9b8" stroke="${INK}" stroke-width="2.5" data-pr-wax/>` : ''}
        ${
          h > 0
            ? `<g class="pr-flame${st.burning ? ' is-burning' : ''}" data-pr-flame transform="translate(${CANDLE_X} ${top})"><circle r="26" fill="#ffe08a" opacity=".35"/><path d="M0 -4q-9 -10 0 -26q9 16 0 26z" fill="#ff9d3c" stroke="${INK}" stroke-width="1.5"/></g>`
            : `<text x="${CANDLE_X}" y="${GY - 12}" text-anchor="middle" class="pr-tag pr-tag--tiny">éteinte</text>`
        }
        <text x="${CANDLE_X}" y="${G.py(C.h0) - 56}" text-anchor="middle" class="pr-tag pr-tag--small" data-pr-height>${num(h)} cm</text>`;
      const dyn = [];
      if (st.tools) {
        // the HORIZONTAL beam from the flame to the point of the hours burnt
        if (st.t > 0 || st.burning)
          dyn.push(
            `<line x1="${CANDLE_X + 15}" y1="${top}" x2="${G.px(Math.min(st.t, end))}" y2="${top}" class="pr-link" data-pr-beam/><circle cx="${G.px(Math.min(st.t, end))}" cy="${top}" r="7" class="pr-pt pr-pt--burn" data-pr-burn/>`,
          );
        // the graph's reading point: dragged along the line; « ≈ » between two gridlines
        if (st.live && !st.burning) {
          const rx = st.read;
          const ry = hOf(rx);
          const corner = onCorner(rx, C);
          dyn.push(
            ctx.graph.nowPoint(G, rx, ry, {
              label: corner ? `(${rx} ; ${num(ry)})` : `(${rx} ; ≈ ${num(Math.round(ry * 2) / 2)})`,
            }),
            `<g class="pr-handle is-live" data-pr-read><circle cx="${G.px(rx)}" cy="${G.py(ry)}" r="15"/></g>`,
          );
        }
      }
      // HIS flag on the ruler of hours
      if (st.flag !== null)
        dyn.push(
          `<g data-pr-flag="${st.flag}" transform="translate(${G.px(Math.min(st.flag, end))} ${RULER_Y})"><path d="M0 0v-${RULER_Y - GY}" stroke="${BLUE}" stroke-width="2" stroke-dasharray="4 4"/><path d="M0 46v26" stroke="${INK}" stroke-width="3"/><rect x="-46" y="70" width="92" height="30" rx="9" fill="${YELLOW}" stroke="${INK}" stroke-width="2.5"/>
          <text x="0" y="91" text-anchor="middle" class="pr-tag pr-tag--small" data-tex="$x = ${tnum(st.flag)}$ h">x = ${num(st.flag)} h</text></g>`,
        );
      $('[data-pr-dyn]').innerHTML = dyn.join('');
      // Léa's note from her last party: a table of values whose rows he takes
      $('[data-pr-note]').innerHTML = st.tools
        ? `<g transform="translate(${NOTE.x} ${NOTE.y})"><rect width="250" height="${52 + S.note.length * 40}" rx="12" fill="#fffdf2" stroke="${THIN}" stroke-width="2.5"/>
          <text x="16" y="30" class="pr-tag pr-tag--small">📝 la note de Léa</text>${S.note
            .map(
              (x, i) =>
                `<g class="pr-row${st.live ? ' is-live' : ''}${st.tool === 'note' && st.flag === x ? ' is-on' : ''}" data-pr-note-row="${x}"><rect x="12" y="${44 + i * 40}" width="226" height="34" rx="9"/><text x="125" y="${67 + i * 40}" text-anchor="middle" class="pr-note">${after(x)} → ${num(hOf(x))} cm</text></g>`,
            )
            .join('')}</g>`
        : '';
      // the phone: the equation of the height asked (his calculation is typed in the console)
      $('[data-pr-phone]').innerHTML =
        st.eq === null
          ? ''
          : `<g transform="translate(${NOTE.x + 20} ${NOTE.y + 250})" data-pr-phone-card class="pr-phone"><rect width="210" height="132" rx="20" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="14" y="16" width="182" height="100" rx="10" fill="#eef4ff"/>
          <text x="105" y="44" text-anchor="middle" class="pr-tag pr-tag--tiny">📱 le calcul</text>
          <text x="105" y="78" text-anchor="middle" class="pr-note" data-tex="$12 - 0{,}8x = ${tnum(st.eq)}$">12 − 0,8x = ${num(st.eq)}</text>
          <text x="105" y="104" text-anchor="middle" class="pr-tag pr-tag--tiny" data-tex="${st.tool === 'calc' && st.flag !== null ? `$x = ${tnum(st.flag)}$` : '$x = \\ldots$'}"></text></g>`;
      sh.svg.classList.toggle('is-night', st.t >= 6);
      typeset(sh.svg);
    };
    const flyPaint = () => {
      $('[data-pr-fly]').innerHTML =
        fly && fly.row !== undefined
          ? `<g class="pr-row is-fly"><rect x="${fly.x - 113}" y="${fly.y - 17}" width="226" height="34" rx="9"/><text x="${fly.x}" y="${fly.y + 6}" text-anchor="middle" class="pr-note">${after(fly.row)} → ${num(hOf(fly.row))} cm</text></g>`
          : '';
    };
    const setFlag = (x, tool) => {
      st.flag = x;
      st.tool = tool;
      st.hint = false;
      ctx.sfx.tap();
      paint();
    };

    // ── the gestures: a row of the note brought to the ruler; the graph's point dragged along the line ──
    ctx.on(sh.svg, 'pointerdown', (e) => {
      if (!st.live || st.burning || !st.tools) return;
      const [x, y] = sh.toSvg(e);
      const row = e.target.closest?.('[data-pr-note-row]');
      if (row) {
        acted(ctx);
        fly = { row: Number(row.getAttribute('data-pr-note-row')), x, y, x0: x, y0: y };
        sh.svg.setPointerCapture?.(e.pointerId);
        flyPaint();
        e.preventDefault();
        return;
      }
      if (Math.hypot(x - G.px(st.read), y - G.py(hOf(st.read))) < 40) {
        acted(ctx);
        fly = { read: true };
        sh.svg.setPointerCapture?.(e.pointerId);
        e.preventDefault();
      }
    });
    ctx.on(sh.svg, 'pointermove', (e) => {
      if (!fly) return;
      const [x, y] = sh.toSvg(e);
      if (fly.read) {
        const hr = hourAt(x);
        if (hr !== st.read) {
          st.read = hr;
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
      if (fly.read) {
        fly = null;
        setFlag(st.read, 'graph'); // the point's foot on the axis IS the ruler's flag (vertical link)
        return;
      }
      const { row, x, y, x0, y0 } = fly;
      fly = null;
      flyPaint();
      // a click takes the row (a mouse-only student); a drag is caught anywhere near the ruler of hours
      const click = Math.hypot(x - x0, y - y0) < 8;
      if (
        click ||
        dropSnap([x, y], [{ c: [Math.max(GX, Math.min(G.px(end), x)), RULER_Y + 23] }], { radius: 170 }).verdict ===
          'ok'
      )
        setFlag(row, 'note');
      else ctx.sfx.bad();
    };
    ctx.on(sh.svg, 'pointerup', up);
    ctx.on(sh.svg, 'pointercancel', up);
    this.key = (e) => {
      if (!st.live || st.burning || e.target instanceof HTMLInputElement) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        acted(ctx);
        st.read = Math.max(0, Math.min(15, st.read + (e.key === 'ArrowRight' ? 1 : -1)));
        paint();
      }
    };
    this.keyUp = (e) => {
      if (st.live && !st.burning && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) setFlag(st.read, 'graph');
    };

    /** The candle burns x hours under his eyes (the point slides down the line, the beam stays horizontal). */
    let burnRun = 0; // a later beat that resets the candle ends a burn still gliding
    const burn = (x, then) => {
      burnRun += 1;
      const run = burnRun;
      st.burning = true;
      st.t = 0;
      paint();
      glide(
        ctx.later,
        0,
        x,
        (v) => {
          if (run !== burnRun) return;
          st.t = v;
          paint();
        },
        () => {
          if (run !== burnRun) return;
          st.t = x;
          st.burning = false;
          paint();
          then();
        },
        { steps: Math.max(8, Math.round(x * 3)), ms: 40 },
      );
    };
    const tryBurn = () => {
      if (st.burning) return;
      if (st.flag === null) {
        ctx.sfx.bad();
        verdict(ctx, T.noFlag);
        return;
      }
      if (!exactBy(st.tool, st.flag, C)) {
        ctx.sfx.bad();
        verdict(ctx, T.approx(num(st.flag)));
        ctx.learn.miss('exact', {});
        return;
      }
      const { flag, tool } = st;
      burn(flag, () => onBurn(flag, tool));
    };
    /** The console of a question of Léa: the phone's field (his calculation), then « Laisser brûler ▸ ». */
    const toolDock = (q, id) => {
      const f = ctx.field('📱 Mon calcul', 'h', `${id}-calc`, { before: '$x =$' });
      const put = ctx.button('Poser sur la règle ↧', `${id}-put`);
      const go = ctx.button('Laisser brûler ▸', `${id}-burn`, 'k2-btn--go');
      const row = ctx.el('<div class="pr-calc"></div>');
      row.append(f.node, put);
      sh.setDock(question(ctx, q, T.howto), row, go);
      const place = () => {
        const v = f.value();
        if (v === null) {
          ctx.sfx.bad();
          verdict(ctx, 'Tape ton résultat : le clavier écrit dans la case.');
          return;
        }
        if (v < 0 || v > end) {
          ctx.sfx.bad();
          verdict(ctx, T.out(num(v)));
          return;
        }
        setFlag(v, 'calc');
      };
      put.onclick = place;
      ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && place());
      ctx.on(f.input, 'input', () => acted(ctx));
      go.onclick = tryBurn;
    };
    // a test's handles (`e2e/party-road.mjs`) — never in the page's markup
    sh.view.prTool = (tool, x) => {
      if (!st.live || st.burning) return;
      ctx.touch?.();
      acted(ctx);
      if (tool === 'graph') st.read = x;
      setFlag(x, tool);
    };
    sh.view.prState = () => ({
      t: st.t,
      flag: st.flag,
      tool: st.tool,
      live: st.live,
      burning: st.burning,
      read: st.read,
    });
    const goals = (done) =>
      sh.goals(
        done === null ? null : S.asks.map((h, k) => ({ text: T.goal(num(h)), done: k < done })),
        'Les questions de Léa',
      );
    /** One question « when will h cm be left? »: any EXACT tool; a met question is a thank-you, another is asked again. */
    const askHeight = (target, say, q, id, done) => {
      st.live = true;
      st.flag = null;
      st.tool = null;
      st.t = 0;
      st.read = 0; // the reading point starts at the candle's first hour: its place never tells an answer
      st.eq = target;
      paint();
      if (say) ctx.say(say);
      toolDock(q, id);
      let tries = 0;
      onBurn = (x, tool) => {
        tries += 1;
        if (hOf(x) === target && x <= end) {
          onBurn = () => {};
          st.live = false;
          paint();
          ctx.sfx.good();
          done(tool, tries === 1);
          return;
        }
        ctx.sfx.bad();
        verdict(ctx, T.miss(num(x), num(hOf(x)), num(target)));
      };
    };

    // ── VIVRE: three questions of Léa — the note, a corner of the grid, the calculation ──
    const vivre = (k) => (next) => {
      goals(k);
      const say = [T.ask1, T.ask2, T.ask3][k];
      const start = () =>
        askHeight(S.asks[k], say, say, `bo-ask${k}`, () => {
          goals(k + 1);
          ctx.say(T.thanks, 'good');
          ctx.afterVoice(next, 600);
        });
      if (k === 0) {
        paint();
        ctx.say(T.hello);
        ctx.afterVoice(start, 300);
      } else start();
    };
    // ── DIRE: why the calculation ──
    const dire = (next) => {
      goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'bo-why', list: S.why, key: 'choisir', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 600);
      });
    };
    // ── PRÉVOIR: an estimate by eye, then the tool of HIS choice; the candle burns HIS duration ──
    const prevoir = (next) => {
      st.flag = null;
      st.t = 0;
      st.eq = null;
      paint();
      ctx.say(T.estimate);
      askEstimate(ctx, sh, T.estimate, T.estimateChoices, 'bo-est', () => {
        ctx.say(T.estimated);
        askHeight(S.predict, '', T.predictQ, 'bo-pred', (tool, first) => {
          if (first) ctx.learn.ok('choisir', 'predict');
          ctx.say(T.predOk, 'good');
          ctx.afterVoice(next, 600);
        });
      });
    };
    // ── VARIER 1, the reverse: the height after 8 h (the direct question) ──
    const reverse = (next) => {
      st.live = false;
      st.flag = null;
      st.t = 0;
      st.eq = null;
      paint();
      ctx.say(T.reverse);
      const right = hOf(S.reverse);
      askNumbers(
        ctx,
        sh,
        {
          q: T.reverseQ,
          id: 'bo-rev',
          fields: [{ id: 'bo-rev', before: `$h(${S.reverse}) =$`, unit: 'cm' }],
          right: ([v]) => v === right,
          wrong: ([v]) =>
            v === C.loss * S.reverse
              ? { say: T.revLost, family: 'nosub' }
              : v === C.h0 - S.reverse
                ? { say: T.revOne }
                : { say: T.revOther(num(v)) },
          key: 'choisir',
          form: 'reverse',
        },
        () => {
          st.flag = S.reverse;
          st.tool = 'calc';
          burn(S.reverse, () => {});
          ctx.say(T.revOk, 'good');
          ctx.afterVoice(next, 600);
        },
      );
    };
    // ── VARIER 2, the trap: the formula used where the situation has stopped ──
    const trap = (next) => {
      st.flag = null;
      paint();
      ctx.say(T.trap);
      askChoice(ctx, sh, { q: T.trapQ, id: 'bo-trap', list: S.trap, key: 'choisir', form: 'decide' }, () => {
        burn(end, () => {});
        ctx.say(T.trapOk, 'good');
        ctx.afterVoice(next, 600);
      });
    };
    // ── VARIER 3, a teammate's mistake: Sam forgets the 12 cm of the start ──
    const sam = (next) => {
      ctx.say(T.sam);
      askChoice(ctx, sh, { q: T.samQ, id: 'bo-sam', list: S.sam, key: 'choisir', form: 'explain' }, () => {
        ctx.say(T.samOk, 'good');
        ctx.afterVoice(next, 600);
      });
    };
    // ── one launch: a value only the calculation gives, no note, no graph (the first try is the evidence) ──
    const launch = (next) => {
      burnRun += 1;
      st.burning = false;
      st.tools = false;
      st.flag = null;
      st.t = 0;
      st.eq = S.launch;
      sh.svg.classList.add('is-dim');
      paint();
      ctx.say(T.launch);
      const right = (C.h0 - S.launch) / C.loss;
      askNumbers(
        ctx,
        sh,
        {
          q: T.launchQ,
          id: 'bo-launch',
          fields: [{ id: 'bo-launch', before: '$x =$', unit: 'h' }],
          right: ([v]) => Math.abs(v - right) < 1e-9,
          wrong: ([v]) => (v > end ? { say: T.launchOut(num(v)) } : { say: T.launchMiss(num(v), num(hOf(v))) }),
          key: 'choisir',
          form: 'write',
          ev: ([v]) => ['choisir', Math.round(right), Math.round(v)],
        },
        () => {
          ctx.say(T.launchOk, 'good');
          ctx.afterVoice(next, 600);
        },
      );
    };
    // ── ÉCRIRE: the brevet copy opens by itself, then the window ──
    const ecrire = () => {
      st.tools = true;
      st.eq = null;
      sh.svg.classList.remove('is-dim');
      paint();
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('choisir', 'write');
        ctx.windowOf('choisir', () => ctx.finish());
      });
    };

    paint();
    beats([vivre(0), vivre(1), vivre(2), dire, prevoir, reverse, trap, sam, launch, ecrire]).start();
  },
};
