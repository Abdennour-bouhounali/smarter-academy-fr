/**
 * PLACE C — « LE TICKET PERDU » (docs/reports/DESIGN_2D_NOTION_DE_FONCTION.md). The unknown: THE WORDS — the image, and
 * AN antecedent (a number may have several).
 * The objects: a ticket lost on the pavement at closing time; the customers still waiting, each with the number of wraps
 * he ordered on a card; the order screen; the two word tags « l’image » and « un antécédent »; Noé's squares machine
 * and its four number cards. The gestures: he carries the lost ticket onto a customer — the till computes THAT
 * customer's price and writes it on the screen: his ticket (a thank-you) or not (the ticket comes back to the pavement,
 * the customer's g(x) stays written by him) —; he lays the word tags on the two numbers of g(5) = 23; he feeds Noé's
 * cards into the squares machine until he has found EVERY card that gives 9.
 * Beats: VIVRE (two lost tickets returned), the words laid, DIRE (« 5 est un antécédent de 23 »), PRÉVOIR (a ticket's
 * price: he types an antecedent, the till computes HIS number; a miss stays on the screen, another customer comes),
 * VARIER (the trap: k(x) = x², two antecedents of 9), ÉCRIRE, the window.
 */
import { FLOOR, chipSvg, personSvg, squareSvg, tagSvg, ticketSvg, truckSvg } from '../truck';
import { askChoice, askNumber, beats, carry, clearVerdict, scene, showGesture } from './common';

const g = (x) => 4 * x + 3;
/** The customers of a bench: their x across the pavement. PURE. */
export const benchXs = (n) => Array.from({ length: n }, (_, i) => Math.round(470 + (i * 440) / Math.max(1, n - 1)));
/** The squares machine: the cards that give `target`. PURE. */
export const squareRoots = (cards, target) => cards.filter((c) => c * c === target);

const LOST_AT = [250, 600];
const WORDS = { tags: { image: [560, 330], ant: [780, 330] }, on: { ant: [640, 168], image: [808, 168] } };
const MACHINE = { mouth: [700, 330] };
const CARD_AT = (i) => [500 + i * 120, 560];
const SHIRTS = ['#e58a5b', '#5aa7d8', '#7cc28a', '#c58ad8', '#e2b04a', '#6fc2c2', '#f08a8a'];
const minus = (n) => String(n).replace('-', '−');

export default {
  enter(ctx) {
    const T = ctx.story.talk.ticket;
    const S = ctx.place.set;
    const art = `${squareSvg({ night: true })}${truckSvg({ x0: 20, x1: 380, top: 150, wx0: 120, wx1: 360, counter: 410 })}
      <g data-ft-screen-big><rect x="470" y="78" width="470" height="180" rx="16" fill="#f7fbff" stroke="#3b6cf6" stroke-width="4"/>
      <text x="705" y="108" text-anchor="middle" class="ft-small">écran des commandes</text></g>
      <rect x="430" y="${FLOOR - 58}" width="520" height="18" rx="6" fill="#e3dccb" stroke="#cdbf9b" stroke-width="2"/>`;
    const sc = scene(ctx, { id: ctx.place.id, art });
    const { sh } = sc;
    const st = {
      bench: [], // the waiting customers: their numbers of wraps
      lost: null, // the price on the lost ticket (null: none on the pavement)
      line: null, // the screen's line: { x, y, mark } — g(x) = y
      tags: null, // { image: hole index or null, ant: hole index or null }
      machine: null, // the squares machine: { tried: {card: value}, found: [cards] }
      onTicket: null,
      onTag: null,
      onCard: null,
    };
    const xs = () => benchXs(st.bench.length);
    sh.view.ftState = () => ({
      bench: st.bench.slice(),
      lost: st.lost,
      line: st.line && { ...st.line },
      tags: st.tags && { ...st.tags },
      found: st.machine?.found.slice() ?? null,
      carrying: Boolean(st.onTicket),
      tagging: Boolean(st.onTag),
      feeding: Boolean(st.onCard),
    });
    const paint = () => {
      let things = personSvg(240, 424, { name: '', shirt: '#f08a8a', hair: '#5a3522', apron: true, s: 0.86 });
      things += `<rect x="108" y="410" width="264" height="16" rx="5" fill="#e9d6bb" stroke="#d3bb98" stroke-width="2"/><text x="240" y="282" text-anchor="middle" class="ft-name">Léa</text>`;
      st.bench.forEach((x, i) => {
        const cx = xs()[i];
        things += personSvg(cx, FLOOR, { key: `c${x}`, shirt: SHIRTS[i % SHIRTS.length], s: 0.88 });
        things += `<g transform="translate(${cx} ${FLOOR - 96})" data-ft-bench="${x}"><rect x="-44" y="-22" width="88" height="44" rx="8" fill="#fff" stroke="#3b6cf6" stroke-width="2.5"/><text y="8" text-anchor="middle" class="ft-card">${x} wraps</text></g>`;
      });
      if (st.line) {
        [
          [640, st.line.x],
          [808, st.line.y],
        ].forEach(([x, v], i) => {
          things += `<rect x="${x - 46}" y="136" width="92" height="64" rx="12" fill="#fff" stroke="${st.line.mark === 'no' && i === 1 ? '#e0405e' : '#3b6cf6'}" stroke-width="3" data-ft-line="${i}" data-ft-line-value="${v ?? ''}"/>`;
          if (v !== null && v !== undefined)
            things += `<text x="${x}" y="180" text-anchor="middle" class="ft-hole${st.line.mark === 'no' && i === 1 ? ' is-no' : ''}">${v}</text>`;
        });
      }
      if (st.machine) {
        things += `<g transform="translate(${MACHINE.mouth[0]} ${MACHINE.mouth[1]})" data-ft-squares>
          <rect x="-120" y="-56" width="240" height="140" rx="20" fill="#fff" stroke="#3b6cf6" stroke-width="3.5"/>
          <rect x="-30" y="-56" width="60" height="16" rx="6" fill="#16203d"/>
          <circle cx="-80" cy="60" r="10" fill="#f2b84b"/><circle cx="80" cy="60" r="10" fill="#19a3a8"/></g>`;
        things += personSvg(430, FLOOR, { name: 'Noé', shirt: '#7cc28a', hair: '#5a3522', s: 0.66 });
      }
      sc.set('things', things);
      let pieces = '';
      if (st.lost !== null) pieces += ticketSvg(LOST_AT[0], LOST_AT[1], ['ticket', `${st.lost} €`], { id: 'lost' });
      if (st.tags)
        for (const [k, label] of [
          ['image', 'l’image'],
          ['ant', 'un antécédent'],
        ]) {
          const on = st.tags[k];
          const at =
            on === null
              ? WORDS.tags[k]
              : [
                  [640, 168],
                  [808, 168],
                ][on].map((v, j) => (j ? v + 64 : v));
          pieces += tagSvg(at[0], at[1], label, { id: `w-${k}`, cls: on === null ? '' : 'is-set' });
        }
      if (st.machine)
        S.squares.cards.forEach((c, i) => {
          const done = c in st.machine.tried;
          const [x, y] = CARD_AT(i);
          pieces += chipSvg(x, y, minus(c), {
            id: `card${i}`,
            cls: done ? (st.machine.found.includes(c) ? 'is-ok' : 'is-tried') : '',
          });
          if (done)
            pieces += `<text x="${x}" y="${y - 34}" text-anchor="middle" class="ft-small">→ ${st.machine.tried[c]}</text>`;
        });
      sc.set('pieces', pieces);
      if (st.line || st.tags) {
        sc.plate('l0', '$g\\Big($', 572, 168, 'ft-plate--screen');
        sc.plate('l1', '$\\Big)\\;=$', 724, 168, 'ft-plate--screen');
      } else {
        sc.plate('l0', '');
        sc.plate('l1', '');
      }
    };

    carry(ctx, sc, {
      piece: (id) => {
        if (id === 'lost' && st.lost !== null && st.onTicket)
          return { at: LOST_AT, svg: (x, y) => ticketSvg(x, y, ['ticket', `${st.lost} €`], { cls: 'is-held' }) };
        if (/^w-/.test(id) && st.onTag) {
          const k = id.slice(2);
          const label = k === 'image' ? 'l’image' : 'un antécédent';
          const at =
            st.tags[k] === null
              ? WORDS.tags[k]
              : [
                  [640, 232],
                  [808, 232],
                ][st.tags[k]];
          return { at, svg: (x, y) => tagSvg(x, y, label, { cls: 'is-held' }) };
        }
        if (/^card\d$/.test(id) && st.onCard) {
          const i = Number(id.slice(4));
          return { at: CARD_AT(i), svg: (x, y) => chipSvg(x, y, minus(S.squares.cards[i]), { cls: 'is-held' }) };
        }
        return null;
      },
      copy: (id) => /^card/.test(id),
      targets: (id) => {
        if (id === 'lost') return st.bench.map((x, i) => ({ c: [xs()[i], FLOOR - 96], x }));
        if (/^w-/.test(id))
          return [
            { c: [640, 190], i: 0 },
            { c: [808, 190], i: 1 },
          ];
        return [{ c: MACHINE.mouth }];
      },
      radius: 110,
      drop: (id, slot) => {
        ctx.touch?.();
        if (id === 'lost') return st.onTicket(slot.x);
        if (/^w-/.test(id)) return st.onTag(id.slice(2), slot.i);
        return st.onCard(S.squares.cards[Number(id.slice(4))]);
      },
      click: (id) => {
        ctx.touch?.();
        if (/^card/.test(id) && st.onCard) st.onCard(S.squares.cards[Number(id.slice(4))]);
      },
    });

    // ── VIVRE: a lost ticket carried to the customer who paid it ──
    const lost = (k, next) => {
      const L = S.lost[k];
      st.bench = L.bench.slice();
      st.lost = L.price;
      st.line = null;
      paint();
      sh.goals(
        S.lost.map((l, i) => ({ text: T.goal(l.price), done: i < k })),
        'Les tickets',
      );
      showGesture(ctx, sh, T.carryQ(L.price), T.carryHow);
      let first = true;
      st.onTicket = (x) => {
        const v = g(x);
        st.line = { x, y: v, mark: v === L.price ? 'ok' : 'no' };
        clearVerdict(ctx);
        if (first) ctx.evidence(true, 'mots', L.price, v);
        if (v !== L.price) {
          first = false;
          ctx.sfx.bad();
          paint();
          ctx.say(T.notHis(x, v, L.price), 'bad');
          return false;
        }
        if (first) ctx.learn.ok('mots', 'reverse');
        st.onTicket = null;
        st.lost = null;
        ctx.sfx.good();
        paint();
        ctx.say(T.his(x, L.price), 'good');
        ctx.afterVoice(next, 900);
        return true;
      };
    };
    const vivre = (next) => {
      ctx.say(T.hello);
      ctx.afterVoice(
        () =>
          lost(0, () => {
            ctx.say(T.second);
            ctx.afterVoice(() => lost(1, next), 300);
          }),
        300,
      );
    };

    // ── the words laid on g(5) = 23 ──
    const words = (next) => {
      const x = S.words.x;
      sh.goals([{ text: T.goalWords, done: false }], 'Les mots');
      st.bench = [];
      st.line = { x, y: g(x), mark: 'ok' };
      st.tags = { image: null, ant: null };
      paint();
      ctx.say(T.words);
      showGesture(ctx, sh, T.wordsQ, T.wordsHow);
      let first = true;
      st.onTag = (k, i) => {
        const right = (k === 'ant' && i === 0) || (k === 'image' && i === 1);
        if (!right) {
          if (first) ctx.learn.miss('words', {});
          first = false;
          ctx.sfx.bad();
          ctx.say(k === 'image' ? T.wordImageOn : T.wordAntOn, 'bad');
          return false;
        }
        st.tags[k] = i;
        ctx.sfx.tap();
        clearVerdict(ctx);
        paint();
        if (st.tags.image !== null && st.tags.ant !== null) {
          if (first) ctx.learn.ok('mots', 'explain');
          st.onTag = null;
          sh.goals([{ text: T.goalWords, done: true }], 'Les mots');
          ctx.sfx.good();
          ctx.say(T.wordsOk, 'good');
          ctx.afterVoice(next, 900);
        }
        return true;
      };
    };

    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'ti-dire', list: S.dire, key: 'mots', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 700);
      });
    };

    // ── PRÉVOIR: a ticket's price; he types an antecedent, the till computes HIS number ──
    const predict = (next) => {
      let k = 0;
      st.tags = null;
      const ask = () => {
        const p = S.predict[k % S.predict.length];
        st.bench = [];
        st.line = { x: null, y: null, mark: '' };
        st.lost = p;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.predictQ(p),
            small: T.predictSmall,
            id: `ti-pred-${k}`,
            unit: 'wraps',
            key: 'mots',
            form: 'predict',
            ev: ['mots', (p - 3) / 4],
            judge: (v) => {
              st.line = { x: v, y: g(v), mark: g(v) === p ? 'ok' : 'no' };
              paint();
              if (g(v) === p) return true;
              ctx.say(T.predMiss(v, g(v), p), 'bad');
              ctx.afterVoice(() => {
                k += 1;
                ask();
              }, 1400);
              return { next: true };
            },
          },
          (v) => {
            st.lost = null;
            paint();
            ctx.say(T.predOk(v, p), 'good');
            ctx.afterVoice(next, 800);
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(ask, 300);
    };

    // ── VARIER: the trap — Noé's squares machine, two cards give 9 ──
    const trap = (next) => {
      const Q = S.squares;
      const roots = squareRoots(Q.cards, Q.target);
      st.line = null;
      st.lost = null;
      st.machine = { tried: {}, found: [] };
      paint();
      sc.plate('k', '$k : x \\longmapsto x^2$', MACHINE.mouth[0], MACHINE.mouth[1] + 20, 'ft-plate--screen');
      ctx.say(T.trap);
      showGesture(ctx, sh, T.trapQ, T.trapHow);
      st.onCard = (c) => {
        if (c in st.machine.tried) return false;
        const v = c * c;
        st.machine.tried[c] = v;
        clearVerdict(ctx);
        if (v === Q.target) {
          st.machine.found.push(c);
          ctx.sfx.good();
          ctx.say(T.trapFound(minus(c)), 'good');
        } else {
          ctx.sfx.tap();
          ctx.say(T.trapNot(minus(c), v));
        }
        paint();
        if (roots.every((r) => st.machine.found.includes(r))) {
          st.onCard = null;
          ctx.afterVoice(() => {
            ctx.say(T.trapAll);
            askChoice(ctx, sh, { q: T.trapAsk, id: 'ti-trap', list: S.trap, key: 'mots', form: 'decide' }, () => {
              ctx.say(T.trapOk, 'good');
              ctx.afterVoice(next, 800);
            });
          }, 600);
        }
        return false; // the card glides back to its place, marked tried
      };
    };

    const ecrire = () => {
      sh.setDock();
      sc.plate('k', '');
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('mots', 'write');
        ctx.windowOf('mots', () => ctx.finish());
      });
    };

    paint();
    beats([vivre, words, dire, predict, trap, ecrire]).start();
  },
};
