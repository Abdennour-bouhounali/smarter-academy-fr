/**
 * PLACE B — « LA PAPETERIE » (docs/reports/DESIGN_2D_POURCENTAGE_D_EVOLUTION.md). The unknown: what REMAINS after a
 * decrease, the multiplier 1 − t/100. The objects: the price of an article laid on the stationer's counter as TEN
 * equal pieces (ten coins of 2 €, ten notes of 5 €) under a bar graduated in percent of the price, and the club's cash
 * box. The gesture: the pieces of the discount are dragged BACK into the cash box; what stays on the counter is what
 * the club pays — 7 pieces of the ten, 0,7 of the price. A piece taken always leaves the END of the row, so the row
 * left reads on the bar (A9: the pieces lie along the bar's own scale). Beats: vivre (two purchases paid), dire
 * (0,7 × 20), prévoir (the multiplier TYPED on the till, which prints the ticket at HIS multiplier — a wrong ticket
 * stays, a new article is dealt), varier (the reverse: 20 € paid 17 €; the trap « le 2e à −50 % »; Malik's ticket
 * « −20 % : × 0,2 »), écrire. Every verdict is counted in whole numbers (`../maths.js`).
 */
import { fr } from '../../kit2d/num';
import { zeroSvg, person } from '../art';
import { counterVerdict, dec, hundredthsOf } from '../maths';
import { BLUE, GREEN, H, INK, RED, THIN, W, askChoice, askNumber, beats, dragOn, question, typeset } from './common';

export const X0 = 190;
export const STEP = 62; // one piece = 10 % of the price
const PX = STEP / 10; // px per percent
const BAR = 262; // the bar's line
const ROW = 340; // the pieces' centre
/** The cash box of the club, bottom left: its catch is generous (the whole corner). */
export const BOX = { x: 40, y: 486, w: 330, h: 196 };
export const xOf = (p) => X0 + p * PX;
const tex = (v, p = 4) => fr(v, p).replace(',', '{,}');

const piece = (cx, cy, text, kind, attrs = '') =>
  kind === 'note'
    ? `<g ${attrs}><rect x="${cx - 27}" y="${cy - 19}" width="54" height="38" rx="6" fill="#d9f0df" stroke="${GREEN}" stroke-width="2.5"/>
        <text x="${cx}" y="${cy + 6}" text-anchor="middle" class="av-tag av-tag--small">${text}</text></g>`
    : `<g ${attrs}><circle cx="${cx}" cy="${cy}" r="26" fill="#fbe6a8" stroke="#d09a1d" stroke-width="3"/>
        <text x="${cx}" y="${cy + 6}" text-anchor="middle" class="av-tag av-tag--small">${text}</text></g>`;

const shop = (seller = '') => `<g opacity=".95">
    <rect x="60" y="40" width="620" height="16" rx="6" fill="#e6d9b8"/><rect x="60" y="118" width="620" height="16" rx="6" fill="#e6d9b8"/>
    ${[90, 150, 210, 300, 360, 450, 540, 600].map((x, k) => `<rect x="${x}" y="${k % 2 ? 66 : 60}" width="${k % 3 ? 40 : 52}" height="${k % 2 ? 52 : 58}" rx="5" fill="${['#dbe8fb', '#fde8ec', '#e4f5ea', '#fff3d1'][k % 4]}" stroke="${THIN}" stroke-width="2"/>`).join('')}
    </g>${seller}<g>
    <rect x="30" y="206" width="900" height="252" rx="18" fill="#f6ead3" stroke="#e0cfa6" stroke-width="3"/>
    <text x="908" y="444" text-anchor="end" class="av-small">le comptoir de la papeterie</text></g>`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.papeterie;
    const S = ctx.place.set;
    const sh = ctx.shell({
      id: ctx.place.id,
      ground: '#f3ede0',
      w: W,
      h: H,
      art: `<rect width="${W}" height="${H}" fill="#fbf7ee"/><rect y="470" width="${W}" height="${H - 470}" fill="#f1e9d8"/>
        <g data-av-decor></g><g data-av-main></g><g data-av-ghost></g>`,
    });
    ctx.stage.appendChild(sh.view);
    const $ = (s) => sh.svg.querySelector(s);
    const st = {
      mode: 'pieces', // 'pieces' | 'bar' (the till's ticket at a typed multiplier) | 'tubes' (the trap)
      item: S.orders[0],
      back: 0, // pieces gone back into the cash box
      paid: false,
      live: false,
      hint: true,
      runK: null, // the till's multiplier, in hundredths (may be a decimal)
      t: S.orders[0].t, // the discount on the label
      price: 0,
      label: '',
      slip: null,
    };
    const people = () =>
      `${person(690, 690, { name: 'Sacha', shirt: '#7a5ae0', hair: '#2b2233' })}${zeroSvg(870, 690)}`;
    const seller = () =>
      `${person(840, 262, { name: '', shirt: '#e58a3a', hair: '#8a8f9c', long: true, apron: '#fff3d1' })}<text x="840" y="100" text-anchor="middle" class="av-name">Mme Leroy</text>`;
    const slipSvg = (s) =>
      `<g transform="translate(400 500)" data-av-slip><rect width="230" height="${46 + s.lines.length * 28}" rx="10" fill="#fffdf6" stroke="#e6d9b8" stroke-width="2.5"/>
        <text x="16" y="28" class="av-small">${s.title}</text>
        ${s.lines.map((l, k) => `<text x="16" y="${58 + k * 28}" class="av-tag">${l}</text>`).join('')}</g>`;
    const boxSvg = (inside = '') =>
      `<g data-av-box><rect x="${BOX.x}" y="${BOX.y}" width="${BOX.w}" height="${BOX.h}" rx="16" fill="#e8eefc" stroke="${BLUE}" stroke-width="3"/>
        <rect x="${BOX.x}" y="${BOX.y}" width="${BOX.w}" height="40" rx="16" fill="#d5e0fb"/>
        <text x="${BOX.x + BOX.w / 2}" y="${BOX.y + 27}" text-anchor="middle" class="av-tag">la caisse du club</text>${inside}</g>`;
    const bar = (price, title = '% du prix') => {
      let g = `<line x1="${xOf(0)}" y1="${BAR}" x2="${xOf(100)}" y2="${BAR}" stroke="${INK}" stroke-width="2.5"/>
        <text x="${xOf(100)}" y="${BAR - 34}" text-anchor="end" class="av-small">${title}</text>`;
      for (let p = 0; p <= 100; p += 10) {
        g += `<line x1="${xOf(p)}" y1="${BAR - 10}" x2="${xOf(p)}" y2="${BAR + 6}" stroke="${INK}" stroke-width="${p % 100 === 0 ? 4 : 2}"/>
          <text x="${xOf(p)}" y="${BAR - 16}" text-anchor="middle" class="av-tick">${p} %</text>`;
        if (p % 20 === 0)
          g += `<text x="${xOf(p)}" y="${ROW + 70}" text-anchor="middle" class="av-tick av-tick--cm">${fr((price * p) / 100)} €</text>`;
      }
      return g;
    };

    const paint = () => {
      let g = '';
      let inBox = '';
      if (st.mode === 'tubes') {
        const { price, n } = S.trap;
        const gone = (price * S.trap.t) / 100;
        for (let r = 0; r < n; r += 1) {
          g += `<text x="${X0 - 20}" y="${290 + r * 76 + 6}" text-anchor="end" class="av-tag">tube ${r + 1}</text>`;
          for (let k = 0; k < price; k += 1) {
            const out = r === n - 1 && k >= price - gone;
            const cx = X0 + 31 + k * STEP;
            g += out
              ? `<circle cx="${cx}" cy="${290 + r * 76}" r="26" fill="none" stroke="${RED}" stroke-width="2.5" stroke-dasharray="6 5" data-av-gone/>`
              : piece(cx, 290 + r * 76, '1 €', 'coin', 'data-av-coin');
          }
        }
        for (let k = 0; k < gone; k += 1)
          inBox += piece(BOX.x + 44 + k * 58, BOX.y + 110, '1 €', 'coin', 'data-av-boxed');
      } else if (st.mode === 'bar') {
        g += bar(st.price);
        g += `<rect x="${xOf(0)}" y="${ROW - 34}" width="${100 * PX}" height="68" rx="8" fill="#fff" stroke="${THIN}" stroke-width="2.5" stroke-dasharray="8 7"/>
          <text x="${xOf(0)}" y="${BAR - 34}" class="av-tag">${st.label} : ${fr(st.price)} €</text>`;
        if (st.runK !== null) {
          const shown = Math.max(0, Math.min(st.runK, 120));
          const up = st.runK > 100;
          g += `<rect x="${xOf(0)}" y="${ROW - 34}" width="${shown * PX}" height="68" rx="8" fill="${up ? RED : GREEN}" fill-opacity=".25" stroke="${up ? RED : GREEN}" stroke-width="3" data-av-run="${st.runK}"/>
            <text x="${xOf(0) + 14}" y="${ROW + 8}" class="av-tag av-tag--big" data-av-edge="run">ton ticket : ${fr((st.price * st.runK) / 100, 2)} €</text>`;
        }
      } else {
        const { price, piece: val, kind } = st.item;
        const left = 10 - st.back;
        g += bar(price);
        g += `<text x="${xOf(0)}" y="${BAR - 34}" class="av-tag">${st.item.name} : ${price} €</text>`;
        for (let k = 0; k < 10; k += 1) {
          const cx = X0 + STEP / 2 + k * STEP;
          g +=
            k < left
              ? piece(cx, ROW, `${val} €`, kind, `data-av-piece="${k}"`)
              : `<rect x="${cx - 27}" y="${ROW - 27}" width="54" height="54" rx="12" fill="none" stroke="${RED}" stroke-width="2.5" stroke-dasharray="6 5" data-av-empty="${k}"/>`;
        }
        if (left > 0)
          g += `<path d="M${xOf(0) + 4} ${ROW + 40}v8H${xOf(left * 10) - 4}v-8" fill="none" stroke="${GREEN}" stroke-width="3"/>
            <text x="${xOf(left * 5)}" y="${ROW + 96}" text-anchor="middle" class="av-tag av-tag--green" data-av-edge="${left * 10}">${st.paid ? 'payé' : 'sur le comptoir'} : ${left * 10} % du prix</text>`;
        if (st.back > 0)
          g += `<text x="${xOf(100 - st.back * 5)}" y="${ROW - 40}" text-anchor="middle" class="av-tag av-tag--red">−${st.back * 10} %</text>`;
        for (let k = 0; k < st.back; k += 1)
          inBox += piece(
            BOX.x + 40 + (k % 5) * 62,
            BOX.y + 78 + Math.floor(k / 5) * 62,
            `${val} €`,
            kind,
            `data-av-boxed="${k}"`,
          );
        if (st.live && st.hint && st.back === 0)
          g += `<g class="av-hint" data-av-hint><path d="M${xOf(95)} ${ROW + 30}Q${xOf(60)} ${BOX.y - 10} ${BOX.x + BOX.w + 12} ${BOX.y + 60}" fill="none" stroke="${BLUE}" stroke-width="3.5" stroke-dasharray="7 7" marker-end="url(#k2-arrow-pa)"/></g>`;
      }
      $('[data-av-decor]').innerHTML = `${shop(seller())}${boxSvg(inBox)}${st.slip ? slipSvg(st.slip) : ''}${people()}`;
      $('[data-av-main]').innerHTML =
        `<defs><marker id="k2-arrow-pa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${BLUE}"/></marker></defs>${g}`;
      typeset(sh.svg);
    };

    // ── the gesture: a piece of the discount dragged back into the cash box; a click does it too ──
    const inBoxAt = (x, y) => x <= BOX.x + BOX.w + 40 && y >= BOX.y - 40;
    const onRow = (x, y) => y >= ROW - 44 && y <= ROW + 44 && x >= X0 - 10 && x <= xOf(100) + 10;
    let changed = () => {};
    dragOn(ctx, sh, {
      live: () => st.live && st.mode === 'pieces' && !st.paid,
      pick: (x, y) => {
        if (onRow(x, y) && x <= xOf((10 - st.back) * 10) + 6 && st.back < 10) return { kind: 'out' };
        if (inBoxAt(x, y) && st.back > 0) return { kind: 'in' };
        return null;
      },
      ghost: (p, x, y) => {
        $('[data-av-ghost]').innerHTML = p
          ? `<g opacity=".85" pointer-events="none">${piece(x, y, `${st.item.piece} €`, st.item.kind)}</g>`
          : '';
      },
      drop: (p, x, y, moved) => {
        if (p.kind === 'out' && (!moved || inBoxAt(x, y))) st.back += 1;
        else if (p.kind === 'in' && (!moved || !inBoxAt(x, y))) st.back -= 1;
        else {
          paint();
          return;
        }
        st.hint = false;
        ctx.sfx.tap();
        paint();
        changed();
      },
    });
    sh.view.avState = () => ({
      mode: st.mode,
      back: st.back,
      paid: st.paid,
      live: st.live,
      runK: st.runK,
      price: st.mode === 'pieces' ? st.item.price : st.price,
      t: st.t,
    });
    const goals = (done) =>
      sh.goals(
        [T.goalBack, T.goalPay].map((text, k) => ({ text, done: k < done })),
        'L’achat de Sacha',
      );

    /** One purchase on the counter: the discount goes back, « Payer », Mme Leroy's verdict on HIS counter; then the sum. */
    const buy = (item, thanks, next) => {
      Object.assign(st, { mode: 'pieces', item, back: 0, paid: false, live: true, runK: null, t: item.t });
      st.slip = { title: 'Étiquette', lines: [`${item.name}`, `${item.price} €`, `remise : −${item.t} %`] };
      goals(0);
      paint();
      const go = ctx.button(T.pay, 'pa-pay', 'k2-btn--go');
      sh.setDock(question(ctx, T.orderQ(item.name, item.t), T.how), go);
      // no tick while he lays coins: a tick at the right count would tell the right answer; both tick once he has paid
      changed = () => {};
      go.onclick = () => {
        const left = 10 - st.back;
        const verdict = counterVerdict(left, item.t);
        if (verdict !== 'ok') {
          ctx.sfx.bad();
          ctx.say(verdict === 'part' ? T.payPart(left) : T.payOther(st.back * 10, item.t), 'bad');
          if (verdict === 'part') ctx.learn.miss('part', {});
          return;
        }
        st.live = false;
        st.paid = true;
        changed = () => {};
        go.disabled = true;
        goals(2);
        ctx.sfx.good();
        paint();
        ctx.say(T.paid, 'good');
        const right = (item.price * (100 - item.t)) / 100;
        ctx.afterVoice(
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.payQ(item.price),
                label: 'Le club paie',
                unit: '€',
                id: `pa-sum${item.price}`,
                right: (v) => v === right,
                wrong: (v) =>
                  v === item.price - right
                    ? { say: T.payBack(fr(v)), family: 'part' }
                    : v === item.price - item.t && v > 0
                      ? { say: T.payPoints(fr(v), item.t), family: 'points' }
                      : { say: T.payOtherV(fr(v, 2)) },
                key: 'baisse',
                form: 'read',
                ev: ['baisse', right, 1],
              },
              () => {
                ctx.say(thanks, 'good');
                ctx.afterVoice(next, 500);
              },
            ),
          400,
        );
      };
    };

    const vivre1 = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.order1);
        buy(S.orders[0], T.thanks1, next);
      }, 400);
    };
    const vivre2 = (next) => {
      ctx.say(T.order2);
      buy(S.orders[1], T.thanks2, next);
    };

    // ── DIRE: one multiplication; then what the multiplier of a decrease says ──
    const dire = (next) => {
      Object.assign(st, { mode: 'pieces', item: S.orders[0], back: 3, paid: true, live: false });
      st.slip = { title: 'Étiquette', lines: ['la rame de papier', '20 €', 'remise : −30 %'] };
      sh.goals(null);
      paint();
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'pa-dire', list: S.dire, key: 'baisse', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 600);
      });
    };

    /** The till prints at HIS multiplier `v`: the ticket stays on the counter; what is said of it. */
    const ticketAt = (v, item) => {
      st.runK = Math.round(v * 10000) / 100;
      paint();
      const c = hundredthsOf(v);
      const pay = fr(item.price * v, 2);
      if (c !== null && c === item.t) return { say: T.tickPart(pay), family: 'part' };
      if (v > 1) return { say: T.tickUp(pay, item.price), family: 'sign' };
      if (v === 1) return { say: T.tickSame };
      return { say: T.tickOther(pay, fr(100 - v * 100, 2), item.t), family: 'rank' };
    };

    // ── PRÉVOIR: an estimate, then the multiplier typed on the till; a wrong ticket stays, a new article is dealt ──
    const prevoir = (next) => {
      let item = S.predict[0];
      const deal = (o) => {
        item = o;
        Object.assign(st, { mode: 'bar', price: o.price, label: o.name, runK: null, t: o.t });
        st.slip = { title: 'Étiquette', lines: [o.name, `${o.price} €`, `remise : −${o.t} %`] };
        paint();
      };
      deal(item);
      ctx.say(T.predict);
      const up = (s) => s.charAt(0).toUpperCase() + s.slice(1);
      sh.setDock(
        question(ctx, T.predictQ(up(item.name), item.price, item.t)),
        sh.estimate(T.estimate, T.estimateChoices, 'pa-est', () => {
          ctx.say(T.estimated);
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(up(item.name), item.price, item.t),
              label: 'Le coefficient',
              before: '$\\times$',
              id: 'pa-pred',
              right: (v) => {
                const ok = hundredthsOf(v) === 100 - item.t;
                if (ok) {
                  st.runK = 100 - item.t;
                  paint();
                }
                return ok;
              },
              wrong: (v) => {
                const was = item;
                const told = ticketAt(v, was);
                const others = S.predict.filter((o) => o !== was);
                const o = others[Math.floor(ctx.rand() * others.length)];
                item = o;
                ctx.later(() => deal(o), 2600);
                return {
                  say: `${told.say} ${T.newItem(up(o.name), o.price, o.t)}`,
                  family: told.family,
                  reset: T.predictQ(up(o.name), o.price, o.t),
                };
              },
              key: 'baisse',
              form: 'predict',
              ev: ['baisse', 100 - item.t, 100],
            },
            () => {
              ctx.say(T.predictOk, 'good');
              ctx.afterVoice(next, 500);
            },
          );
        }),
      );
    };

    // ── VARIER: the reverse (20 € paid 17 €), the trap (« le 2e à −50 % »), Malik's ticket ──
    const reverse = (next) => {
      const R = S.reverse;
      Object.assign(st, { mode: 'bar', price: R.price, label: 'le carnet', runK: null });
      st.slip = { title: 'Ticket de Sacha', lines: ['le carnet', `affiché : ${R.price} €`, `payé : ${R.paid} €`] };
      paint();
      ctx.say(T.reverse);
      const right = ((R.price - R.paid) * 100) / R.price;
      askNumber(
        ctx,
        sh,
        {
          q: T.reverseQ,
          label: 'Une baisse de',
          unit: '%',
          id: 'pa-rev',
          right: (v) => {
            if (v === right) {
              st.runK = 100 - right;
              paint();
            }
            return v === right;
          },
          wrong: (v) => {
            if (v === R.price - R.paid) return { say: T.rev3, family: 'points' };
            if (v === (R.paid * 100) / R.price) return { say: T.rev85, family: 'read' };
            if (v > 100) return { say: `Une remise de $${tex(v)}\\,\\%$ : elle retirerait plus que le prix entier.` };
            st.runK = 100 - v;
            paint();
            return { say: T.revRun(v, fr((R.price * (100 - v)) / 100, 2)) };
          },
          key: 'baisse',
          form: 'reverse',
          ev: ['baisse', right, 1],
        },
        () => {
          ctx.say(T.reverseOk, 'good');
          ctx.afterVoice(next, 500);
        },
      );
    };
    const trap = (next) => {
      st.mode = 'tubes';
      st.slip = { title: 'Affichette', lines: ['Colle : 10 € le tube', 'le 2e tube à −50 %'] };
      paint();
      ctx.say(T.trap);
      askChoice(ctx, sh, { q: T.trapQ, id: 'pa-trap', list: S.trapList, key: 'baisse', form: 'decide' }, () => {
        ctx.say(T.trapOk, 'good');
        ctx.afterVoice(next, 500);
      });
    };
    const malik = (next) => {
      const M = S.malik;
      Object.assign(st, { mode: 'bar', price: 50, label: 'un article', runK: M.t });
      st.slip = { title: 'Au dos du ticket de Malik', lines: [`−${M.t} %`, `× ${dec(M.t, 2)}`] };
      paint();
      ctx.say(T.malik);
      askChoice(ctx, sh, { q: T.malikQ, id: 'pa-malik', list: S.malikList, key: 'baisse', form: 'explain' }, () => {
        ctx.say(T.malikFix);
        askNumber(
          ctx,
          sh,
          {
            q: T.malikFixQ,
            label: 'Le coefficient',
            before: '$\\times$',
            id: 'pa-malik-fix',
            right: (v) => hundredthsOf(v) === 100 - M.t,
            wrong: (v) => {
              st.runK = Math.round(v * 10000) / 100;
              paint();
              if (hundredthsOf(v) === M.t) return { say: T.fixPart(tex(v)), family: 'part' };
              if (v > 1) return { say: T.fixUp(tex(v)), family: 'sign' };
              return { say: T.fixOther(tex(v), fr(100 - v * 100, 2)), family: 'rank' };
            },
            key: 'baisse',
            form: 'write',
          },
          () => {
            st.runK = 100 - M.t;
            st.slip = { title: 'Au dos du ticket de Malik', lines: [`−${M.t} %`, `× ${dec(100 - M.t, 2)}`] };
            paint();
            ctx.say(T.malikOk, 'good');
            ctx.afterVoice(next, 500);
          },
        );
      });
    };

    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('baisse', 'write');
        ctx.windowOf('baisse', () => ctx.finish());
      });
    };

    paint();
    beats([vivre1, vivre2, dire, prevoir, reverse, trap, malik, ecrire]).start();
  },
};
