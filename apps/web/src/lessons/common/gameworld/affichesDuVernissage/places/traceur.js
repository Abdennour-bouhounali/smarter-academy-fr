/**
 * PLACE C — « LE GRAND TRACEUR » (docs/reports/DESIGN_2D_POURCENTAGE_D_EVOLUTION.md). The unknown: the SINGLE
 * multiplier of two evolutions in a row, and the percentage read in it against 1. The objects: the print shop's table,
 * whose ruler counts in percent of the STARTING photo (50 cm = 100 %); three rows on it — the photo, the poster after
 * the first zoom card, the poster after the second —; a job sheet with two slots and the deck of zoom cards. Gestures:
 * COPIES of the cards are dragged into the slots (the deck stays), « Lancer le traceur »; then BUILD THE PROOF WITH
 * COPIES (owner, 2026-12-08): a copy of the red band the second zoom removed is dragged onto the green band the first
 * one added — it sticks out by 2 cm: +20 % then −20 % is NOT a return. Beats: vivre (Nour's job, the two bands
 * compared, 48 cm; the pair that does come back: +25 %, −20 %), dire (why; × 0,96 in one go; « −4 % », the
 * « pourcentage d’évolution »), prévoir (the single multiplier TYPED, the plotter runs the chain and HIS single zoom
 * beside it — a wrong one stays, a new job is dealt; then its percentage, with its direction), varier (the STARTING
 * value — a beat, not a place: a frame of 60 cm at +25 % → 48 cm, in five bands of 12 cm; the cards swapped; Théo's
 * sheet « +15 % puis −10 % : +5 % »), écrire. Two windows follow: « suite », then « taux ». Every verdict is counted in
 * whole ten-thousandths (`../maths.js`).
 */
import { fr } from '../../kit2d/num';
import { zeroSvg, person } from '../art';
import { DECK, backToStart, chainOf, dec, decTex, hundredthsOf, printOf, tenThousandthsOf } from '../maths';
import {
  AMBER,
  BLUE,
  GREEN,
  H,
  INK,
  RED,
  THIN,
  W,
  askChoice,
  askNumber,
  beats,
  dragOn,
  percentRuler,
  photoSvg,
  question,
  typeset,
} from './common';

export const X0 = 50;
export const PX = 4; // px per percent of the starting photo
export const MAX = 190;
export const ROWS = [150, 250, 350];
const RH = 66;
const RULER = 436;
export const xOf = (p) => X0 + p * PX;
/** The job sheet's two slots and the deck's cards (centres). */
export const SLOTS = [
  [115, 612],
  [255, 612],
];
export const cardX = (k) => 386 + k * 62;
const CARD_Y = 612;
/** The frame's view (the starting value): 8 px for 1 cm. */
const CM = 8;
const tex = (v, p = 4) => fr(v, p).replace(',', '{,}');
const signed = (t) => `${t < 0 ? '−' : '+'}${String(Math.abs(t)).replace('.', ',')} %`;

const card = (cx, cy, t, attrs = '') =>
  `<g ${attrs}><rect x="${cx - 27}" y="${cy - 40}" width="54" height="80" rx="9" fill="${t < 0 ? '#fde8ec' : '#e4f5ea'}" stroke="${t < 0 ? RED : GREEN}" stroke-width="3"/>
    <text x="${cx}" y="${cy - 8}" text-anchor="middle" class="av-tag av-tag--small">zoom</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="av-tag ${t < 0 ? 'av-tag--red' : 'av-tag--green'}">${signed(t)}</text></g>`;

const plotter = () => `<g opacity=".95">
    <rect x="30" y="26" width="790" height="84" rx="16" fill="#e9eef8" stroke="${THIN}" stroke-width="2.5"/>
    <rect x="52" y="72" width="746" height="18" rx="9" fill="#c9d3e8"/>
    <rect x="610" y="40" width="150" height="26" rx="8" fill="#fff" stroke="${THIN}" stroke-width="2"/>
    <text x="60" y="58" class="av-small">le grand traceur de l’imprimerie</text>
    <rect x="30" y="122" width="790" height="366" rx="12" fill="#fbfcff" stroke="${THIN}" stroke-width="2"/></g>`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.traceur;
    const S = ctx.place.set;
    const sh = ctx.shell({
      id: ctx.place.id,
      ground: '#eef2f9',
      w: W,
      h: H,
      art: `<rect width="${W}" height="${H}" fill="#f5f4fb"/><rect y="496" width="${W}" height="${H - 496}" fill="#ebe9f6"/>
        <g data-av-decor></g><g data-av-main></g><g data-av-ghost></g>`,
    });
    ctx.stage.appendChild(sh.view);
    const $ = (s) => sh.svg.querySelector(s);
    const st = {
      mode: 'table', // 'table' | 'frame'
      slots: [null, null],
      ran: false,
      cards: false, // may he move the cards?
      overlay: null, // null | 'ask' | 'done'
      mine: null, // HIS single zoom, in percent of the photo
      hint: true,
      title: 'Bon de tirage',
      note: '', // a line written at the foot of the sheet (Théo's)
      // the frame's view
      photoCm: null,
      fits: false,
    };
    const people = () =>
      `${person(890, 300, { name: 'Bastien', shirt: '#4c6fd8', hair: '#5a3a22', apron: '#2f3f6b' })}${zeroSvg(890, 690)}`;
    const sheet = () => {
      let g = `<rect x="40" y="506" width="296" height="192" rx="12" fill="#fffdf6" stroke="#e6d9b8" stroke-width="2.5"/>
        <text x="58" y="534" class="av-small">${st.title}</text>${st.mode === 'frame' ? '' : '<text x="185" y="618" text-anchor="middle" class="av-small">puis</text>'}`;
      SLOTS.forEach(([cx, cy], i) => {
        if (st.mode === 'frame' && i === 1) return;
        g += `<rect x="${cx - 36}" y="${cy - 48}" width="72" height="96" rx="12" fill="#fff" stroke="${BLUE}" stroke-width="2.5" stroke-dasharray="7 6" data-av-slot="${i}"/>`;
        g +=
          st.slots[i] === null
            ? `<text x="${cx}" y="${cy + 6}" text-anchor="middle" class="av-small">carte ${i + 1}</text>`
            : card(cx, cy, st.slots[i], `data-av-in="${i}" data-av-t="${st.slots[i]}"`);
      });
      if (st.note) g += `<text x="58" y="686" class="av-tag" data-av-note>${st.note}</text>`;
      return g;
    };
    const deck = () =>
      !st.cards
        ? ''
        : `<text x="${cardX(0) - 27}" y="548" class="av-small">les cartes de zoom : glisse une COPIE sur le bon</text>
      ${DECK.map((t, k) => card(cardX(k), CARD_Y, t, `data-av-card="${t}"`)).join('')}`;

    const paintTable = () => {
      const [a, b] = st.slots;
      const photo = S.photo;
      let g = `<line x1="${xOf(100)}" y1="${ROWS[0] - 16}" x2="${xOf(100)}" y2="${RULER}" stroke="${INK}" stroke-width="2" stroke-dasharray="3 6" opacity=".55"/>`;
      // the photo: it stays, its ten bands of 5 cm drawn on it
      g += `<text x="${X0}" y="${ROWS[0] - 8}" class="av-tag">la photo : ${photo} cm, en dix bandes de ${fr(photo / 10)} cm</text>
        ${photoSvg(X0, ROWS[0], 400, RH)}<rect x="${X0}" y="${ROWS[0]}" width="400" height="${RH}" fill="none" stroke="${BLUE}" stroke-width="3"/>`;
      for (let k = 1; k < 10; k += 1)
        g += `<line x1="${X0 + k * 40}" y1="${ROWS[0]}" x2="${X0 + k * 40}" y2="${ROWS[0] + RH}" stroke="${BLUE}" stroke-width="1" stroke-dasharray="4 5"/>`;
      const row = (i, from, to, label) => {
        const y = ROWS[i];
        const shownTo = Math.min(to, MAX);
        const shownFrom = Math.min(from, MAX);
        let r = `<text x="${X0}" y="${y - 8}" class="av-tag">${label}</text>`;
        r += `${photoSvg(X0, y, shownTo * PX, RH, '#e9eefb')}<rect x="${X0}" y="${y}" width="${shownTo * PX}" height="${RH}" fill="none" stroke="${BLUE}" stroke-width="3" data-av-row="${i}" data-av-to="${to}"/>`;
        if (to > from)
          r += `<rect x="${xOf(shownFrom)}" y="${y}" width="${(shownTo - shownFrom) * PX}" height="${RH}" fill="${GREEN}" fill-opacity=".3" stroke="${GREEN}" stroke-width="3" data-av-added="${i}"/>`;
        else if (to < from)
          r += `<rect x="${xOf(shownTo)}" y="${y}" width="${(shownFrom - shownTo) * PX}" height="${RH}" fill="${RED}" fill-opacity=".14" stroke="${RED}" stroke-width="3" stroke-dasharray="7 5" data-av-removed="${i}"/>`;
        // ITS ten bands: a tenth of the poster as it comes in
        for (let k = 1; k < 10; k += 1)
          if ((from * k) / 10 < MAX)
            r += `<line x1="${xOf((from * k) / 10)}" y1="${y + RH - 12}" x2="${xOf((from * k) / 10)}" y2="${y + RH}" stroke="${INK}" stroke-width="1.5" opacity=".6"/>`;
        return r;
      };
      if (st.ran && a !== null && b !== null) {
        const p1 = 100 + a;
        const p2 = chainOf(a, b) / 100;
        g += row(1, 100, p1, `après la carte 1 (${signed(a)})`);
        g += row(2, p1, p2, `après la carte 2 (${signed(b)})`);
        const end = Math.min(p2, MAX);
        g += `<line x1="${xOf(end)}" y1="${ROWS[2]}" x2="${xOf(end)}" y2="${RULER + 14}" stroke="${BLUE}" stroke-width="3" stroke-dasharray="6 5" data-av-end="${p2}"/>`;
        if (st.overlay === 'done') {
          // a COPY of the removed band, laid on the added one from its start: it sticks out
          const w = Math.abs(p2 - p1);
          const gain = Math.abs(a);
          g += `<rect x="${xOf(100)}" y="${ROWS[1] + 10}" width="${w * PX}" height="${RH - 20}" fill="${RED}" fill-opacity=".3" stroke="${RED}" stroke-width="3" data-av-overlay/>`;
          if (w > gain)
            g += `<path d="M${xOf(100 + gain)} ${ROWS[1] - 4}v-8h${(w - gain) * PX}v8" fill="none" stroke="${RED}" stroke-width="2.5"/>
              <text x="${xOf(100 + w) + 10}" y="${ROWS[1] + RH / 2 + 6}" class="av-tag av-tag--red" data-av-out>elle dépasse</text>`;
        } else if (st.overlay === 'ask' && st.hint)
          g += `<g class="av-hint" data-av-hint><path d="M${xOf((p1 + p2) / 2)} ${ROWS[2] + 8}Q${xOf(p1 + 14)} ${ROWS[1] + RH + 20} ${xOf(100 + a / 2)} ${ROWS[1] + RH - 8}" fill="none" stroke="${RED}" stroke-width="3.5" stroke-dasharray="7 7" marker-end="url(#k2-arrow-tr)"/></g>`;
      } else {
        g += `<rect x="${X0}" y="${ROWS[1]}" width="${MAX * PX}" height="${RH}" rx="6" fill="none" stroke="${THIN}" stroke-width="2" stroke-dasharray="8 7"/>
          <rect x="${X0}" y="${ROWS[2]}" width="${MAX * PX}" height="${RH}" rx="6" fill="none" stroke="${THIN}" stroke-width="2" stroke-dasharray="8 7"/>
          <text x="${X0 + 16}" y="${ROWS[1] + RH / 2 + 6}" class="av-small">après la carte 1</text>
          <text x="${X0 + 16}" y="${ROWS[2] + RH / 2 + 6}" class="av-small">après la carte 2</text>`;
      }
      if (st.mine !== null) {
        const m = Math.max(0, Math.min(st.mine, MAX));
        g += `<rect x="${X0}" y="${ROWS[2] + RH + 3}" width="${m * PX}" height="12" rx="4" fill="${AMBER}" stroke="#b97a0a" stroke-width="2" data-av-mine="${st.mine}"/>
          <text x="${xOf(m) + 8}" y="${ROWS[2] + RH + 15}" class="av-tag av-tag--small" data-av-edge="mine">ton zoom unique</text>`;
      }
      g += percentRuler({ x0: X0, y: RULER, px: PX, max: MAX, cm: (p) => `${fr((photo * p) / 100)} cm`, title: '' });
      $('[data-av-decor]').innerHTML = `${plotter()}${people()}`;
      $('[data-av-main]').innerHTML =
        `<defs><marker id="k2-arrow-tr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${RED}"/></marker></defs>${g}${sheet()}${deck()}`;
    };

    const paintFrame = () => {
      const F = S.frame;
      const xc = (cm) => X0 + cm * CM;
      let g = `<text x="${X0}" y="${ROWS[0] - 8}" class="av-tag">ta photo${st.photoCm === null ? '' : ` : ${fr(st.photoCm, 1)} cm`}</text>
        <rect x="${X0}" y="${ROWS[0]}" width="${90 * CM}" height="${RH}" rx="6" fill="none" stroke="${THIN}" stroke-width="2" stroke-dasharray="8 7"/>
        <text x="${X0}" y="${ROWS[2] - 60}" class="av-tag">le cadre : ${F.width} cm · le traceur : ${signed(F.t)}</text>
        <rect x="${X0 - 7}" y="${ROWS[2] - 47}" width="${F.width * CM + 14}" height="${RH + 44}" rx="4" fill="#fff8e6" stroke="#c9962b" stroke-width="7" data-av-frame/>`;
      if (st.photoCm !== null) {
        const out = printOf(st.photoCm, F.t, F.width);
        const pw = Math.min(st.photoCm, 90) * CM;
        const ow = Math.min(out.cm, 90) * CM;
        g += `${photoSvg(X0, ROWS[0], pw, RH)}<rect x="${X0}" y="${ROWS[0]}" width="${pw}" height="${RH}" fill="none" stroke="${BLUE}" stroke-width="3" data-av-photo-cm="${st.photoCm}"/>`;
        g += `${photoSvg(X0, ROWS[2] - 25, ow, RH, '#e9eefb')}<rect x="${X0}" y="${ROWS[2] - 25}" width="${ow}" height="${RH}" fill="none" stroke="${out.verdict === 'fits' ? GREEN : RED}" stroke-width="3" data-av-out="${out.verdict}"/>`;
        if (st.fits)
          for (let k = 0; k < 5; k += 1)
            g += `<rect x="${xc(k * 12)}" y="${ROWS[2] - 25}" width="${12 * CM}" height="${RH}" fill="${k < 4 ? BLUE : GREEN}" fill-opacity="${k < 4 ? 0.08 : 0.3}" stroke="${k < 4 ? BLUE : GREEN}" stroke-width="2"/>
              <text x="${xc(k * 12 + 6)}" y="${ROWS[2] + 14}" text-anchor="middle" class="av-tag av-tag--small">12 cm</text>`;
      }
      // a ruler of centimetres, the same 8 px for 1 cm under both rows
      g += `<line x1="${X0}" y1="${RULER}" x2="${xc(90)}" y2="${RULER}" stroke="${INK}" stroke-width="2.5"/>`;
      for (let c = 0; c <= 90; c += 5)
        g += `<line x1="${xc(c)}" y1="${RULER}" x2="${xc(c)}" y2="${RULER + (c % 10 ? 7 : 12)}" stroke="${INK}" stroke-width="${c % 10 ? 1 : 2}"/>${c % 10 ? '' : `<text x="${xc(c)}" y="${RULER + 30}" text-anchor="middle" class="av-tick">${c} cm</text>`}`;
      $('[data-av-decor]').innerHTML = `${plotter()}${people()}`;
      $('[data-av-main]').innerHTML = `${g}${sheet()}`;
    };
    const paint = () => {
      if (st.mode === 'frame') paintFrame();
      else paintTable();
      typeset(sh.svg);
    };

    // ── the gestures: a COPY of a card into a slot (a click too); a copy of the red band onto the green one ──
    const slotAt = (x, y) => (y > 520 && x < 340 ? (x < 185 ? 0 : 1) : -1);
    let changed = () => {};
    let overlaid = () => {};
    dragOn(ctx, sh, {
      live: () => st.mode === 'table' && (st.cards || st.overlay === 'ask'),
      pick: (x, y) => {
        if (st.overlay === 'ask') {
          if (y >= ROWS[2] - 16 && y <= ROWS[2] + RH + 16) return { kind: 'red' };
          return null;
        }
        if (y < 556 || y > 668) return null;
        const i = slotAt(x, y);
        if (i >= 0) return st.slots[i] === null ? null : { kind: 'slot', i };
        const k = Math.round((x - cardX(0)) / 62);
        return k >= 0 && k < DECK.length && Math.abs(x - cardX(k)) <= 31 ? { kind: 'card', t: DECK[k] } : null;
      },
      ghost: (p, x, y) => {
        if (!p) $('[data-av-ghost]').innerHTML = '';
        else if (p.kind === 'red') {
          const w = Math.abs(chainOf(st.slots[0], st.slots[1]) / 100 - (100 + st.slots[0])) * PX;
          $('[data-av-ghost]').innerHTML =
            `<rect x="${x - w / 2}" y="${y - 23}" width="${w}" height="46" fill="${RED}" fill-opacity=".3" stroke="${RED}" stroke-width="3" pointer-events="none"/>`;
        } else
          $('[data-av-ghost]').innerHTML =
            `<g opacity=".85" pointer-events="none">${card(x, y, p.kind === 'card' ? p.t : st.slots[p.i])}</g>`;
      },
      drop: (p, x, y, moved) => {
        if (p.kind === 'red') {
          if (!moved || (y >= ROWS[1] - 50 && y <= ROWS[1] + RH + 30)) {
            st.overlay = 'done';
            st.hint = false;
            ctx.sfx.tap();
            paint();
            overlaid();
          } else {
            paint();
            ctx.say(T.overlayMiss, 'bad');
          }
          return;
        }
        const to = slotAt(x, y);
        if (p.kind === 'card') {
          const i = moved ? to : st.slots.indexOf(null);
          if (i < 0) {
            paint();
            return;
          }
          st.slots[i] = p.t;
        } else if (moved && to >= 0 && to !== p.i) [st.slots[to], st.slots[p.i]] = [st.slots[p.i], st.slots[to]];
        else if (!moved || to < 0) st.slots[p.i] = null;
        st.ran = false;
        st.mine = null;
        st.overlay = null;
        ctx.sfx.tap();
        paint();
        changed();
      },
    });
    sh.view.avState = () => ({
      mode: st.mode,
      slots: [...st.slots],
      ran: st.ran,
      cards: st.cards,
      overlay: st.overlay,
      mine: st.mine,
      photoCm: st.photoCm,
    });
    const goals = (done) =>
      sh.goals(
        [T.goalCards, T.goalRun, T.goalCompare].map((text, k) => ({ text, done: k < done })),
        'Le bon de Nour',
      );
    const set = (slots, o = {}) =>
      Object.assign(st, {
        mode: 'table',
        slots: [...slots],
        ran: false,
        cards: false,
        overlay: null,
        mine: null,
        title: 'Bon de tirage',
        note: '',
        ...o,
      });

    // ── VIVRE 1: Nour's job (+20 % then −20 %), run; the two bands compared with a copy; the width read ──
    const vivre1 = (next) => {
      set([null, null], { title: 'Bon de Nour', note: '+20 %, puis −20 %' });
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.job1);
        st.cards = true;
        goals(0);
        const go = ctx.button(T.launch, 'tr-launch', 'k2-btn--go');
        sh.setDock(question(ctx, T.job1Q, T.how), go);
        changed = () => goals(st.slots.every((s) => s !== null) ? 1 : 0);
        go.onclick = () => {
          if (st.slots.includes(null)) {
            ctx.sfx.bad();
            ctx.say(T.slots, 'bad');
            return;
          }
          if (st.slots[0] !== S.job1[0] || st.slots[1] !== S.job1[1]) {
            ctx.sfx.bad();
            ctx.say(T.job1Wrong, 'bad');
            return;
          }
          st.cards = false;
          st.ran = true;
          changed = () => {};
          go.disabled = true;
          goals(2);
          ctx.sfx.good();
          paint();
          ctx.say(T.ran1);
          ctx.afterVoice(() => {
            st.overlay = 'ask';
            st.hint = true;
            paint();
            sh.setDock(question(ctx, T.overlayQ, T.overlayHow));
            overlaid = () => {
              overlaid = () => {};
              goals(3);
              ctx.say(T.overlayDone, 'good');
              const right = (S.photo * chainOf(...S.job1)) / 10000;
              ctx.afterVoice(
                () =>
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.endQ,
                      label: 'L’affiche',
                      unit: 'cm',
                      id: 'tr-end',
                      right: (v) => v === right,
                      wrong: (v) => (v === S.photo ? { say: T.end50, family: 'undo' } : { say: T.endOther(fr(v, 2)) }),
                      key: 'suite',
                      form: 'read',
                      ev: ['taux', right, 1],
                    },
                    () => {
                      ctx.say(T.ended, 'good');
                      ctx.afterVoice(next, 500);
                    },
                  ),
                400,
              );
            };
          }, 400);
        };
      }, 400);
    };

    // ── VIVRE 2: the pair of cards that DOES come back to the start (+25 %, −20 %) ──
    const vivre2 = (next) => {
      set([null, null], { title: 'Bon de Bastien', note: 'retour pile à 100 %', cards: true });
      sh.goals(null);
      paint();
      ctx.say(T.job2);
      const go = ctx.button(T.launch, 'tr-launch2', 'k2-btn--go');
      sh.setDock(question(ctx, T.job2Q, T.how), go);
      changed = () => {};
      let tries = 0;
      go.onclick = () => {
        if (st.slots.includes(null)) {
          ctx.sfx.bad();
          ctx.say(T.slots, 'bad');
          return;
        }
        tries += 1;
        st.ran = true;
        paint();
        const [a, b] = st.slots;
        if (!backToStart(a, b)) {
          ctx.sfx.bad();
          ctx.say(T.job2Miss(dec(chainOf(a, b), 2)), 'bad');
          if (a + b === 0) ctx.learn.miss('undo', {});
          return;
        }
        st.cards = false;
        go.disabled = true;
        ctx.sfx.good();
        if (tries === 1) ctx.learn.ok('suite', 'choose');
        ctx.say(T.job2Ok, 'good');
        ctx.afterVoice(next, 600);
      };
    };

    // ── DIRE: why; the single multiplier; the percentage read in it ──
    const dire = (next) => {
      set(S.job1, { title: 'Bon de Nour', ran: true, overlay: 'done' });
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'tr-dire', list: S.dire, key: 'suite', form: 'explain' }, () => {
        ctx.say(T.direOk, 'good');
        ctx.afterVoice(next, 500);
      });
    };
    const one = (next) => {
      const right = chainOf(...S.job1);
      askNumber(
        ctx,
        sh,
        {
          q: T.oneQ,
          small: T.oneSmall,
          label: 'En une fois',
          before: '$\\times$',
          id: 'tr-one',
          right: (v) => tenThousandthsOf(v) === right,
          wrong: (v) => {
            if (v === 1) return { say: T.one1, family: 'add' };
            st.mine = v * 100;
            paint();
            return { say: T.oneRun(tex(v), fr(S.photo * v, 2)) };
          },
          key: 'suite',
          form: 'choose',
          ev: ['taux', right, 10000],
        },
        () => {
          st.mine = right / 100;
          paint();
          ctx.say(T.oneOk, 'good');
          ctx.afterVoice(next, 500);
        },
      );
    };
    const pct = (next) => {
      const keep = chainOf(...S.job1) / 100;
      askNumber(
        ctx,
        sh,
        {
          q: T.pctQ,
          label: 'Une baisse de',
          unit: '%',
          id: 'tr-pct',
          right: (v) => v === 100 - keep,
          wrong: (v) =>
            v === keep ? { say: T.pct96, family: 'read' } : v > 100 ? { say: T.pctBig } : { say: T.pctOther(fr(v, 2)) },
          key: 'taux',
          form: 'read',
          ev: ['taux', 100 - keep, 1],
        },
        () => {
          ctx.say(T.named, 'good');
          ctx.afterVoice(next, 600);
        },
      );
    };

    // ── PRÉVOIR: the single multiplier typed BEFORE the plotter; the chain and HIS zoom run side by side ──
    let job = S.predict[0];
    const prevoir = (next) => {
      const deal = (j) => {
        job = j;
        set(j, { title: 'Bon de Bastien' });
        paint();
      };
      deal(job);
      ctx.say(T.predict);
      sh.setDock(
        question(ctx, T.predictQ(...job)),
        sh.estimate(T.estimate, T.estimateChoices, 'tr-est', () => {
          ctx.say(T.estimated);
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(...job),
              label: 'En une fois',
              before: '$\\times$',
              id: 'tr-pred',
              right: (v) => {
                const ok = tenThousandthsOf(v) === chainOf(...job);
                if (ok) {
                  st.ran = true;
                  st.mine = chainOf(...job) / 100;
                  paint();
                }
                return ok;
              },
              wrong: (v) => {
                const was = job;
                st.ran = true;
                st.mine = v * 100;
                paint();
                const add = hundredthsOf(v) === 100 + was[0] + was[1];
                const told = add ? T.predAdd(tex(v)) : T.predRun(fr(v * 100, 2), dec(chainOf(...was), 2));
                const others = S.predict.filter((j) => j !== was);
                const j = others[Math.floor(ctx.rand() * others.length)];
                job = j;
                ctx.later(() => deal(j), 2600);
                return { say: `${told} ${T.newJob(...j)}`, family: add ? 'add' : null, reset: T.predictQ(...j) };
              },
              key: 'suite',
              form: 'predict',
              ev: ['taux', chainOf(...job), 10000],
            },
            () => {
              ctx.say(T.predictOk, 'good');
              ctx.afterVoice(next, 500);
            },
          );
        }),
      );
    };
    /** The percentage of the job he has just predicted: its DIRECTION picked, its value typed. */
    const pct2 = (next) => {
      const c = chainOf(...job);
      const rate = Math.abs(c - 10000) / 100;
      const upRight = c > 10000;
      let dir = null;
      const box = ctx.el('<div class="av-pick" data-av-dir></div>');
      const bUp = ctx.button(T.up, 'tr-up', 'av-toggle');
      const bDown = ctx.button(T.down, 'tr-down', 'av-toggle');
      box.append(bUp, bDown);
      const a = askNumber(
        ctx,
        sh,
        {
          q: T.pct2Q(decTex(c, 4)),
          small: T.pct2Pick,
          label: 'de',
          unit: '%',
          id: 'tr-pct2',
          above: box,
          right: (v) => dir === (upRight ? 'up' : 'down') && v === rate,
          wrong: (v) => {
            if (dir === 'up' && !upRight) return { say: T.pct2Up, family: 'sign' };
            if (dir === 'down' && upRight) return { say: T.pct2Down, family: 'sign' };
            if (v === c / 100) return { say: T.pct2Rest(fr(v, 2)), family: 'read' };
            const his = dir === 'up' ? 100 + v : 100 - v;
            return { say: T.pct2Other(dir === 'up' ? 'Une augmentation' : 'Une diminution', fr(v, 2), tex(his / 100)) };
          },
          key: 'taux',
          form: 'choose',
          ev: ['taux', rate, 1],
        },
        () => {
          ctx.say(T.pct2Ok, 'good');
          ctx.afterVoice(next, 500);
        },
      );
      a.button.disabled = true;
      const pick = (d) => {
        dir = d;
        bUp.classList.toggle('is-on', d === 'up');
        bDown.classList.toggle('is-on', d === 'down');
        a.button.disabled = false;
        a.field.focus();
      };
      bUp.onclick = () => pick('up');
      bDown.onclick = () => pick('down');
    };

    // ── VARIER: the STARTING value (a frame to fill), the cards swapped, Théo's sheet ──
    const reverse = (next) => {
      const F = S.frame;
      set([F.t, null], { mode: 'frame', title: 'Réglage du traceur', note: `photo × ${dec(100 + F.t, 2)} = affiche` });
      st.photoCm = null;
      st.fits = false;
      paint();
      ctx.say(T.reverse);
      askNumber(
        ctx,
        sh,
        {
          q: T.reverseQ,
          label: 'La photo',
          unit: 'cm',
          id: 'tr-rev',
          right: (v) => {
            st.photoCm = v;
            const ok = printOf(v, F.t, F.width).verdict === 'fits';
            st.fits = ok;
            paint();
            return ok;
          },
          wrong: (v) => {
            const out = printOf(v, F.t, F.width);
            if (v * 100 === F.width * (100 - F.t)) return { say: T.rev45, family: 'backpct' };
            const args = [fr(v, 1), fr(out.cm, 3)];
            return out.verdict === 'short'
              ? { say: T.revShort(...args) }
              : { say: T.revLong(...args), family: v * 100 === F.width * (100 + F.t) ? 'backmul' : null };
          },
          key: 'suite',
          form: 'reverse',
          ev: ['taux', (F.width * 100) / (100 + F.t), 10],
        },
        () => {
          ctx.say(T.reverseOk, 'good');
          ctx.afterVoice(next, 600);
        },
      );
    };
    const trap = (next) => {
      set(S.swap, { title: 'Bon de Nour, à l’envers' });
      paint();
      ctx.say(T.trap);
      askChoice(ctx, sh, { q: T.trapQ, id: 'tr-trap', list: S.trapList, key: 'suite', form: 'decide' }, () => {
        st.ran = true;
        paint();
        ctx.say(T.trapOk, 'good');
        ctx.afterVoice(next, 500);
      });
    };
    const theo = (next) => {
      const { a, b } = S.theo;
      set([a, b], { title: 'Bon de Théo', note: `en une fois : ${signed(a + b)}` });
      paint();
      ctx.say(T.theo);
      askChoice(ctx, sh, { q: T.theoQ, id: 'tr-theo', list: S.theoList, key: 'suite', form: 'explain' }, () => {
        ctx.say(T.theoFix);
        const right = chainOf(a, b);
        askNumber(
          ctx,
          sh,
          {
            q: T.theoFixQ,
            small: T.theoSmall,
            label: 'En une fois',
            before: '$\\times$',
            id: 'tr-theo-fix',
            right: (v) => tenThousandthsOf(v) === right,
            wrong: (v) => {
              st.ran = true;
              st.mine = v * 100;
              paint();
              return hundredthsOf(v) === 100 + a + b ? { say: T.theo105, family: 'add' } : { say: T.theoOther(tex(v)) };
            },
            key: 'suite',
            form: 'write',
          },
          () => {
            st.ran = true;
            st.mine = right / 100;
            st.note = `en une fois : × ${dec(right, 4)}`;
            paint();
            ctx.say(T.theoOk, 'good');
            ctx.afterVoice(next, 500);
          },
        );
      });
    };

    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('suite', 'write');
        ctx.windowOf('suite', () => ctx.windowOf('taux', () => ctx.finish()));
      });
    };

    paint();
    beats([vivre1, vivre2, dire, one, pct, prevoir, pct2, reverse, trap, theo, ecrire]).start();
  },
};
