/**
 * PLACE A — « LE TAXI BLEU » (docs/reports/DESIGN_2D_MODELISER_AVEC_UNE_FONCTION.md). The unknown: the FORMULA of a
 * tariff — what is paid ONCE (the number alone) and what is paid AT EACH km (the number that multiplies x).
 * BUILD THE PROOF (owner, 2026-12-08: « i very like these kind of ideas »): the taxi's plate carries two PIECES, each as
 * long as its price on the ruler of euros below it — « prise en charge » (5 €) and « 1 km » (2 €). After each ride he
 * composes the trip's ticket: he drags a COPY of a piece onto the ruler (the originals STAY on the plate), where the
 * copies lie end to end from 0 — one fee, one km piece per km. The ticket IS f(x) = 2x + 5 laid out: a second fee
 * springs back (« une seule fois »), the ruler's end reads the price. Magnetic (kit2d/snap.js): a copy let go anywhere
 * near the ruler glides to the end of the row; a click on a plate piece lays its copy; a click on a laid one removes it.
 * Zéro is a PASSENGER, seated at his standing size in the taxi's cutaway; no graph here.
 * Beats: vivre (two errands, their tickets composed), dire (why 13 € and not 8 €; x and f(x); the formula typed),
 * prévoir (an estimate, f(9) typed, the taxi rides and the meter composes its own ticket; a miss deals a new distance),
 * varier (the reverse: 15 € in his pocket; the trap: the airport flat rate; Jade's 7x), one launch (the night tariff,
 * evidence `formule`), écrire (the brevet copy), the window.
 */
import { dropSnap, glide } from '../../kit2d/snap';
import { zeroSeated, person } from '../art';
import {
  BLUE,
  H,
  INK,
  THIN,
  W,
  acted,
  askChoice,
  askEstimate,
  askNumbers,
  beats,
  num,
  question,
  typeset,
  verdict,
} from './common';

/** px per euro on the ruler — and the length of a piece: 1 € of price is 32 px of piece. */
export const EU = 32;
export const RAIL_X = 64;
export const RAIL_Y = 318;
export const RAIL_MAX = 26;
const PIECE_H = 50;
const PLATE = { x: 64, y: 30 };
/** The plate's two originals: [x, y] of their top-left corner. */
const SRC = { fee: [PLATE.x + 22, PLATE.y + 50], km: [PLATE.x + 22, PLATE.y + 116] };

/** A ticket's price: its pieces ('fee' | 'km') on the tariff { a, b }. PURE. */
export const ticketOf = (pieces, f) => pieces.reduce((s, p) => s + (p === 'fee' ? f.b : f.a), 0);
/**
 * What is wrong with a ticket for `km` kilometres → 'ok' | 'empty' | 'noFee' | 'km' (the count of km pieces). PURE.
 * A second fee never reaches the ruler (`canLay`).
 */
export function ticketVerdict(pieces, km) {
  if (!pieces.length) return 'empty';
  const kms = pieces.filter((p) => p === 'km').length;
  if (kms !== km) return 'km';
  if (!pieces.includes('fee')) return 'noFee';
  return 'ok';
}
/** May a copy of `piece` join the ticket? → 'ok' | 'fee' (the fee is paid once) | 'full' (the ruler ends). PURE. */
export function canLay(pieces, piece, f) {
  if (piece === 'fee' && pieces.includes('fee')) return 'fee';
  if (ticketOf([...pieces, piece], f) > RAIL_MAX) return 'full';
  return 'ok';
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.taxi;
    const S = ctx.place.set;
    const F = S.tariff;
    const wOf = (p) => (p === 'fee' ? F.b : F.a) * EU;
    const pieceSvg = (p, x, y, extra = '') =>
      `<g class="pr-piece pr-piece--${p}" ${extra}><rect x="${x}" y="${y}" width="${wOf(p)}" height="${PIECE_H}" rx="9"/>
        <text x="${x + wOf(p) / 2}" y="${y + 31}" text-anchor="middle">${p === 'fee' ? `prise en charge · ${F.b} €` : `${F.a} €`}</text></g>`;
    // the ruler of euros
    let ruler = `<rect x="${RAIL_X - 14}" y="${RAIL_Y - PIECE_H - 16}" width="${RAIL_MAX * EU + 28}" height="${PIECE_H + 62}" rx="14" class="pr-rail"/>
      <line x1="${RAIL_X}" y1="${RAIL_Y}" x2="${RAIL_X + RAIL_MAX * EU}" y2="${RAIL_Y}" stroke="${INK}" stroke-width="3"/>`;
    for (let e = 0; e <= RAIL_MAX; e += 1)
      ruler += `<line x1="${RAIL_X + e * EU}" y1="${RAIL_Y}" x2="${RAIL_X + e * EU}" y2="${RAIL_Y + (e % 5 ? 8 : 14)}" stroke="${INK}" stroke-width="${e % 5 ? 1.5 : 3}"/>${
        e % 5 === 0
          ? `<text x="${RAIL_X + e * EU}" y="${RAIL_Y + 34}" text-anchor="middle" class="pr-tag pr-tag--small">${e} €</text>`
          : ''
      }`;
    const sh = ctx.shell({
      id: ctx.place.id,
      ground: '#eef3fb',
      w: W,
      h: H,
      art: `<rect width="${W}" height="${H}" fill="#eef6fd"/>
        <g class="pr-street" data-pr-street>${[0, 1, 2, 3, 4, 5, 6, 7]
          .map(
            (k) =>
              `<g transform="translate(${k * 260} 0)"><rect x="20" y="${430 - (k % 3) * 22}" width="150" height="${170 + (k % 3) * 22}" rx="6" fill="#dde8f6"/><rect x="44" y="${470 - (k % 3) * 22}" width="26" height="30" rx="3" fill="#f4f8fd"/><rect x="100" y="${470 - (k % 3) * 22}" width="26" height="30" rx="3" fill="#f4f8fd"/><rect x="190" y="520" width="8" height="80" fill="#c9d6ea"/><circle cx="194" cy="508" r="26" fill="#cfe9d6"/></g>`,
          )
          .join('')}</g>
        <rect y="600" width="${W}" height="${H - 600}" fill="#dfe5ef"/><path d="M0 664h${W}" stroke="#fff" stroke-width="5" stroke-dasharray="36 28" class="pr-roadline" data-pr-roadline/>
        <g data-pr-plate><rect x="${PLATE.x}" y="${PLATE.y}" width="520" height="184" rx="16" fill="#fff" stroke="${THIN}" stroke-width="2.5"/>
          <text x="${PLATE.x + 22}" y="${PLATE.y + 32}" class="pr-tag">🚕 TAXI BLEU · le tarif</text>
          <text x="${PLATE.x + 22 + F.b * EU + 16}" y="${PLATE.y + 82}" class="pr-tag pr-tag--small">une seule fois, en montant</text>
          <text x="${PLATE.x + 22 + F.a * EU + 16}" y="${PLATE.y + 148}" class="pr-tag pr-tag--small">à chaque kilomètre</text></g>
        <g data-pr-rail>${ruler}</g>
        <g data-pr-car transform="translate(60 640)">
          <path d="M0 -18q-6 -52 30 -62l60 -12q46 -84 120 -84h150q66 0 104 84q70 8 70 50v24z" fill="${BLUE}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M108 -98q38 -62 98 -62h62v62zM286 -160h72q52 0 82 62h-154z" fill="#f4faff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
          <rect x="250" y="-196" width="66" height="26" rx="6" fill="#fff8d6" stroke="${INK}" stroke-width="2.5"/><text x="283" y="-177" text-anchor="middle" font-size="17" font-weight="900" fill="${INK}">TAXI</text>
          <g class="pr-wheel" data-pr-wheel><circle cx="110" cy="-16" r="34" fill="${INK}"/><circle cx="110" cy="-16" r="13" fill="#cfd6e6"/><path d="M110 -46v60M80 -16h60" stroke="#8d99b5" stroke-width="4"/></g>
          <g class="pr-wheel" data-pr-wheel><circle cx="420" cy="-16" r="34" fill="${INK}"/><circle cx="420" cy="-16" r="13" fill="#cfd6e6"/><path d="M420 -46v60M390 -16h60" stroke="#8d99b5" stroke-width="4"/></g>
        </g>
        <g clip-path="url(#pr-cab)"><g transform="translate(60 640)">${person(392, -34, { shirt: '#5b6b8c', hair: '#2b2118', s: 0.8 })}</g>${zeroSeated(250, 562, 0.9)}</g>
        <defs><clipPath id="pr-cab"><path transform="translate(60 640)" d="M108 -98q38 -62 98 -62h62v62zM286 -160h72q52 0 82 62h-154z"/></clipPath></defs>
        <g data-pr-meter></g><g data-pr-book></g><g data-pr-laid></g><g data-pr-src>${pieceSvg('fee', ...SRC.fee, 'data-pr-piece="fee"')}${pieceSvg('km', ...SRC.km, 'data-pr-piece="km"')}</g><g data-pr-fly></g><g data-pr-note></g>`,
    });
    ctx.stage.appendChild(sh.view);
    const $ = (s) => sh.svg.querySelector(s);
    const st = {
      km: 0, // the meter's kilometres
      pieces: [], // the ticket he composes
      live: false, // he may lay and remove pieces
      rows: [], // his notebook: [km, price]
      tariff: 'day',
      poster: false,
      jade: false,
      hint: true,
    };
    let fly = null; // the copy in his hand: { piece, x, y, moved, from }

    const paint = () => {
      // the ticket: the copies end to end from 0, the price at its end
      let x = RAIL_X;
      let laid = '';
      st.pieces.forEach((p, i) => {
        laid += pieceSvg(p, x, RAIL_Y - PIECE_H - 2, `data-pr-laid-piece="${i}"`);
        x += wOf(p);
      });
      if (st.pieces.length)
        laid += `<g data-pr-total><path d="M${x} ${RAIL_Y - PIECE_H - 10}V${RAIL_Y + 14}" stroke="${INK}" stroke-width="2.5" stroke-dasharray="5 4"/>
          <text x="${Math.min(x + 10, W - 80)}" y="${RAIL_Y - PIECE_H - 24}" class="pr-tag pr-tag--big">${num(ticketOf(st.pieces, F))} €</text></g>`;
      else if (st.live && st.hint)
        laid += `<g class="pr-hint" data-pr-hint><path d="M${SRC.fee[0] + 80} ${SRC.fee[1] + PIECE_H + 6}C${SRC.fee[0] + 80} ${RAIL_Y - 120} ${RAIL_X + 80} ${RAIL_Y - 130} ${RAIL_X + 80} ${RAIL_Y - PIECE_H - 14}" fill="none" stroke="${BLUE}" stroke-width="3" stroke-dasharray="7 7"/>
          <path d="M${RAIL_X + 72} ${RAIL_Y - PIECE_H - 24}l8 12l8 -12" fill="none" stroke="${BLUE}" stroke-width="3"/></g>`;
      $('[data-pr-laid]').innerHTML = laid;
      sh.svg.classList.toggle('is-live', st.live);
      // the meter on the dashboard: x, the kilometres of this ride
      $('[data-pr-meter]').innerHTML =
        `<g transform="translate(612 392)"><rect width="250" height="96" rx="16" fill="#fffdf6" stroke="${INK}" stroke-width="3"/>
        <text x="20" y="30" class="pr-tag pr-tag--small">COMPTEUR${st.tariff === 'night' ? ' · nuit' : ''}</text>
        <text x="125" y="72" text-anchor="middle" class="pr-lcd" data-pr-km data-tex="${st.named ? `$x = ${st.km}$ km` : `${st.km} km`}">${st.km} km</text></g>`;
      // his notebook: each ride's row
      $('[data-pr-book]').innerHTML = st.rows.length
        ? `<g transform="translate(612 500)"><rect width="250" height="${34 + st.rows.length * 30}" rx="10" fill="#fff" stroke="${THIN}" stroke-width="2"/>
          <text x="16" y="24" class="pr-tag pr-tag--small">📒 mon carnet</text>${st.rows
            .map(
              ([k, p], i) =>
                `<text x="20" y="${52 + i * 30}" class="pr-note" data-pr-row="${k}">${k} km → ${num(p)} €</text>`,
            )
            .join('')}</g>`
        : '';
      $('[data-pr-note]').innerHTML =
        (st.poster
          ? `<g transform="translate(612 250)" data-pr-poster><rect width="300" height="120" rx="12" fill="#fff8d6" stroke="${INK}" stroke-width="2.5"/><text x="150" y="40" text-anchor="middle" class="pr-tag">✈️ FORFAIT AÉROPORT</text><text x="150" y="78" text-anchor="middle" class="pr-tag pr-tag--big">35 €</text><text x="150" y="104" text-anchor="middle" class="pr-tag pr-tag--small">quelle que soit la distance</text></g>`
          : '') +
        (st.jade
          ? `<g transform="translate(612 250)" data-pr-jade><rect width="300" height="120" rx="10" fill="#fff" stroke="${THIN}" stroke-width="2"/><text x="18" y="32" class="pr-tag pr-tag--small">📒 le carnet de Jade</text><text x="150" y="84" text-anchor="middle" class="pr-note pr-note--big" data-tex="$f(x) = 7x$">f(x) = 7x</text></g>`
          : '');
      typeset(sh.svg);
    };
    const flyPaint = () => {
      $('[data-pr-fly]').innerHTML = fly
        ? pieceSvg(fly.piece, fly.x - wOf(fly.piece) / 2, fly.y - PIECE_H / 2, 'class="pr-piece is-fly"')
        : '';
      if (fly) $('[data-pr-fly] g').classList.add('pr-piece', `pr-piece--${fly.piece}`, 'is-fly');
    };

    // ── the gesture: a COPY of a plate piece, dragged to the ruler (magnetic); the originals stay ──
    /** Where the next copy would lie: the centre of the free end of the row. */
    const slotOf = (piece) => {
      const end = RAIL_X + ticketOf(st.pieces, F) * EU;
      return [end + wOf(piece) / 2, RAIL_Y - PIECE_H / 2 - 2];
    };
    const lay = (piece, from) => {
      const can = canLay(st.pieces, piece, F);
      const back = () => {
        const home = [SRC[piece][0] + wOf(piece) / 2, SRC[piece][1] + PIECE_H / 2];
        fly = { piece, x: from[0], y: from[1] };
        glide(
          ctx.later,
          from,
          home,
          ([x, y]) => {
            if (!fly) return;
            fly.x = x;
            fly.y = y;
            flyPaint();
          },
          () => {
            fly = null;
            flyPaint();
          },
        );
      };
      if (can !== 'ok') {
        ctx.sfx.bad();
        verdict(ctx, can === 'fee' ? T.feeTwice : T.railFull);
        if (can === 'fee') ctx.learn.miss('allx', {});
        back();
        return false;
      }
      const to = slotOf(piece);
      fly = { piece, x: from[0], y: from[1] };
      glide(
        ctx.later,
        from,
        to,
        ([x, y]) => {
          if (!fly) return;
          fly.x = x;
          fly.y = y;
          flyPaint();
        },
        () => {
          fly = null;
          flyPaint();
          st.pieces.push(piece);
          st.hint = false;
          ctx.sfx.tap();
          paint();
        },
        { steps: 6, ms: 22 },
      );
      return true;
    };
    ctx.on(sh.svg, 'pointerdown', (e) => {
      if (!st.live || fly) return;
      const laid = e.target.closest?.('[data-pr-laid-piece]');
      if (laid) {
        acted(ctx);
        st.pieces.splice(Number(laid.getAttribute('data-pr-laid-piece')), 1);
        ctx.sfx.tap();
        paint();
        return;
      }
      const src = e.target.closest?.('[data-pr-piece]');
      if (!src) return;
      acted(ctx);
      const [x, y] = sh.toSvg(e);
      fly = { piece: src.getAttribute('data-pr-piece'), x, y, x0: x, y0: y, held: true };
      sh.svg.setPointerCapture?.(e.pointerId);
      flyPaint();
      e.preventDefault();
    });
    ctx.on(sh.svg, 'pointermove', (e) => {
      if (!fly?.held) return;
      [fly.x, fly.y] = sh.toSvg(e);
      flyPaint();
    });
    const up = () => {
      if (!fly?.held) return;
      const { piece, x, y, x0, y0 } = fly;
      fly = null;
      flyPaint();
      // a click with no drag lays the copy (a mouse-only student); a drag is caught anywhere near the ruler
      const click = Math.hypot(x - x0, y - y0) < 8;
      const band = { c: [x, RAIL_Y - PIECE_H / 2] };
      if (click || dropSnap([x, y], [band], { radius: 130 }).verdict === 'ok') lay(piece, [x, y]);
      else {
        ctx.sfx.bad();
        verdict(ctx, T.pieceMiss);
      }
    };
    ctx.on(sh.svg, 'pointerup', up);
    ctx.on(sh.svg, 'pointercancel', up);
    // a test's handles (`e2e/party-road.mjs`): the ticket laid at once — never in the page's markup
    sh.view.prLay = (list) => {
      if (!st.live) return;
      ctx.touch?.();
      acted(ctx);
      st.pieces = [...list];
      st.hint = false;
      paint();
    };
    sh.view.prState = () => ({
      km: st.km,
      ask: st.ask ?? null,
      pieces: [...st.pieces],
      live: st.live,
      price: ticketOf(st.pieces, F),
    });

    // ── the ride: the driver drives, the street slides, the meter counts the kilometres ──
    const ride = (km, then) => {
      st.live = false;
      st.pieces = [];
      st.km = 0;
      paint();
      sh.svg.classList.add('is-riding');
      let k = 0;
      const tick = () => {
        k += 1;
        st.km = k;
        ctx.sfx.tap();
        paint();
        if (k < km) ctx.later(tick, 380);
        else
          ctx.later(() => {
            sh.svg.classList.remove('is-riding');
            then();
          }, 380);
      };
      ctx.later(tick, 380);
    };
    /** The meter composes its own ticket, piece by piece (the prediction's run, the reverse's). */
    const autoTicket = (km, then) => {
      st.pieces = [];
      const list = ['fee', ...Array(km).fill('km')];
      const one = () => {
        st.pieces.push(list[st.pieces.length]);
        ctx.sfx.tap();
        paint();
        if (st.pieces.length < list.length) ctx.later(one, 130);
        else ctx.later(then, 300);
      };
      one();
    };
    const goals = (done) =>
      sh.goals(
        [T.goalA, T.goalB].map((text, k) => ({ text, done: k < done })),
        'Les courses de Léa',
      );

    // ── VIVRE: two errands; after each ride he composes its ticket ──
    const errand = (k) => (next) => {
      const E = S.errands[k];
      goals(k);
      ctx.say(k === 0 ? T.hello : E.say);
      const start = () => {
        if (k === 0) ctx.say(E.say);
        ctx.afterVoice(
          () =>
            ride(E.km, () => {
              st.live = true;
              paint();
              const go = ctx.button('Donner le ticket ✓', `tx-ticket-${k}`, 'k2-btn--go');
              sh.setDock(question(ctx, T.buildQ(E.km), T.buildHow), go);
              go.onclick = () => {
                const v = ticketVerdict(st.pieces, E.km);
                if (v === 'ok') {
                  st.live = false;
                  go.disabled = true;
                  st.rows.push([E.km, ticketOf(st.pieces, F)]);
                  paint();
                  ctx.sfx.good();
                  goals(k + 1);
                  ctx.say(E.thanks, 'good');
                  ctx.afterVoice(next, 500);
                  return;
                }
                ctx.sfx.bad();
                const kms = st.pieces.filter((p) => p === 'km').length;
                verdict(
                  ctx,
                  v === 'empty' ? T.empty : v === 'noFee' ? T.noFee(num(ticketOf(st.pieces, F))) : T.kmWrong(kms, E.km),
                  'bad',
                );
              };
            }),
          300,
        );
      };
      if (k === 0) ctx.afterVoice(start, 300);
      else start();
    };

    // ── DIRE: why 13 € and not 8 €; then the words x and f(x); then the formula, typed ──
    const formula = (o, done) =>
      askNumbers(
        ctx,
        sh,
        {
          q: o.q,
          small: T.formulaSmall,
          id: o.id,
          fields: [
            { id: `${o.id}-a`, before: `$${o.name}(x) =$`, unit: '$\\times\\; x$' },
            { id: `${o.id}-b`, before: '$+$', unit: '' },
          ],
          right: ([a, b]) => a === o.f.a && b === o.f.b,
          wrong: ([a, b]) =>
            a === o.f.b && b === o.f.a
              ? { say: T.fSwap(num(a), num(b)), family: 'swap' }
              : b === 0
                ? { say: T.fAllx(num(a)), family: 'allx' }
                : { say: T.fOther(num(a), num(b)) },
          key: 'formule',
          form: o.form,
          ev: o.ev,
        },
        done,
      );
    const dire = (next) => {
      goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'tx-why', list: S.why, key: 'formule', form: 'explain' }, () => {
        st.named = true;
        paint();
        ctx.say(T.named, 'good');
        ctx.afterVoice(() => {
          formula({ q: T.formulaQ, id: 'tx-f', name: 'f', f: F, form: 'write' }, () => {
            ctx.say(T.formulaOk, 'good');
            ctx.afterVoice(next, 500);
          });
        }, 300);
      });
    };

    // ── PRÉVOIR: an estimate by eye, then f(9) typed; the taxi rides, the meter composes ITS ticket ──
    const prevoir = (next) => {
      let km = S.predict[0];
      st.pieces = [];
      st.km = 0;
      paint();
      ctx.say(T.estimate);
      askEstimate(ctx, sh, T.estimate, T.estimateChoices, 'tx-est', () => {
        ctx.say(T.estimated);
        const round = () => {
          st.ask = km;
          const A = askNumbers(
            ctx,
            sh,
            {
              q: T.predictQ(km),
              id: 'tx-pred',
              fields: [{ id: 'tx-pred', label: 'Ma monnaie', unit: '€' }],
              // the prediction is RUN, whatever he typed: the world shows its own ticket, then judges
              right: () => true,
            },
            ([v]) => {
              const ok = v === F.a * km + F.b;
              A.fields[0].node.classList.toggle('is-no', !ok);
              A.fields[0].node.classList.toggle('is-ok', ok);
              ride(km, () =>
                autoTicket(km, () => {
                  if (ok) {
                    st.rows.push([km, F.a * km + F.b]);
                    paint();
                    ctx.learn.ok('formule', 'predict');
                    ctx.say(T.predOk, 'good');
                    ctx.afterVoice(next, 500);
                    return;
                  }
                  ctx.sfx.bad();
                  const was = km;
                  const others = S.predict.filter((d) => d !== km);
                  km = others[Math.floor(ctx.rand() * others.length)];
                  verdict(ctx, T.predMiss(num(v), was, km));
                  ctx.afterVoice(round, 900);
                }),
              );
            },
          );
        };
        round();
      });
    };

    // ── VARIER 1, the reverse: 15 € in his pocket — how far? The meter composes the ticket of HIS distance ──
    const reverse = (next) => {
      st.pieces = [];
      st.km = 0;
      paint();
      ctx.say(T.reverse);
      const far = (S.budget - F.b) / F.a;
      askNumbers(
        ctx,
        sh,
        {
          q: T.reverseQ,
          id: 'tx-rev',
          fields: [{ id: 'tx-rev', label: 'Distance', unit: 'km' }],
          right: ([v]) => v === far,
          wrong: ([v]) => {
            if (!Number.isInteger(v) || v > 10 || v < 0) return { say: T.revFar(num(v)) };
            st.km = v;
            autoTicket(v, () => {});
            const t = F.a * v + F.b;
            return { say: t > S.budget ? T.revOver(num(v), num(t)) : T.revUnder(num(v), num(t)) };
          },
          key: 'formule',
          form: 'reverse',
        },
        () => {
          st.km = far;
          autoTicket(far, () => {});
          ctx.say(T.revOk, 'good');
          ctx.afterVoice(next, 600);
        },
      );
    };
    // ── VARIER 2, the trap: a flat rate looks like a tariff and does not depend on x ──
    const trap = (next) => {
      st.pieces = [];
      st.km = 0;
      st.poster = true;
      paint();
      ctx.say(T.trap);
      askChoice(ctx, sh, { q: T.trapQ, id: 'tx-trap', list: S.trap, key: 'formule', form: 'decide' }, () => {
        ctx.say(T.trapOk, 'good');
        ctx.afterVoice(() => {
          st.poster = false;
          next();
        }, 500);
      });
    };
    // ── VARIER 3, a teammate's mistake: Jade's 7x ──
    const jade = (next) => {
      st.jade = true;
      paint();
      ctx.say(T.jade);
      askChoice(ctx, sh, { q: T.jadeQ, id: 'tx-jade', list: S.jade, key: 'formule', form: 'explain' }, () => {
        ctx.say(T.jadeOk, 'good');
        ctx.afterVoice(() => {
          st.jade = false;
          next();
        }, 500);
      });
    };
    // ── one launch: the night tariff, from the driver's words only (the first try is the evidence) ──
    const night = (next) => {
      st.tariff = 'night';
      paint();
      ctx.say(T.night);
      const N = S.night;
      formula(
        {
          q: T.nightQ,
          id: 'tx-night',
          name: 'n',
          f: N,
          form: 'write',
          ev: ([a, b]) => ['formule', N.a * 100 + N.b, Math.round(a * 100 + b)],
        },
        () => {
          ctx.say(T.nightOk, 'good');
          ctx.afterVoice(next, 500);
        },
      );
    };
    // ── ÉCRIRE: the brevet copy opens by itself, then the window ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('formule', 'write');
        ctx.windowOf('formule', () => ctx.finish());
      });
    };

    paint();
    beats([errand(0), errand(1), dire, prevoir, reverse, trap, jade, night, ecrire]).start();
  },
};
