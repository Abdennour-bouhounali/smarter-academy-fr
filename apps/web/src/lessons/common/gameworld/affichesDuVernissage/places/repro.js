/**
 * PLACE A — « LA SALLE DE REPRO » (docs/reports/DESIGN_2D_POURCENTAGE_D_EVOLUTION.md). The unknown: the MULTIPLIER of
 * an increase, 1 + t/100. The objects: Nour's photo on the cutting mat, cut into ten bands of 10 %, the mat's ruler
 * graduated in PERCENT OF THE PHOTO (its cm under it), the copier's lower tray. The gesture — BUILD THE PROOF WITH
 * COPIES (owner, 2026-12-08): he drags a COPY of the whole photo onto the tray (the original stays), then copies of
 * its bands at the end of it: « the whole photo plus 20 % of itself » IS 120 %, IS × 1,2. The copier then stretches the
 * photo over that template. Beside it (A9): the photo and the copy lie on ONE ruler; later « le mur des tirages », an
 * ORTHONORMAL graph (cm across, cm up, 6 px per cm both ways, 0–80), each print's photo laid along the x-axis and its
 * copy stood along the y-axis: three points on one line through the origin, above the diagonal « copie = photo ».
 * Beats: vivre (two orders built), dire (× 1,2; « coefficient multiplicateur »), the wall (x ↦ 1,2x), prévoir (the
 * multiplier TYPED, the copier prints at HIS multiplier — a wrong one stays on the mat, a new order is dealt), varier
 * (the reverse: 50 cm → 63 cm; the trap « 20 cm de plus » on two photos; Jade's slip « +5 % : × 1,5 »), écrire.
 * Every verdict is counted in whole hundredths (`../maths.js`).
 */
import { fr } from '../../kit2d/num';
import { zeroSvg, person } from '../art';
import { coefOf, dec, decTex, gabaritOf, gabaritVerdict, hundredthsOf } from '../maths';
import {
  BLUE,
  GREEN,
  H,
  INK,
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

export const X0 = 60;
export const PX = 4.5; // px per percent of the photo
export const MAX = 190;
const PY = 120; // the photo's row
const RY = 262; // the ruler
const TY = 330; // the tray's row
const RH = 130;
const FULL = 100 * PX;
const BAND = 10 * PX;
/** The x of a percentage of the photo on the mat: the photo and its copy share this ONE ruler (A9). */
export const xOf = (p) => X0 + p * PX;

/** The wall's graph: cm across, cm up, the same 6 px for 1 cm (GAME_WORLD.md §0 A19), 0 to 80 cm both ways. */
export const WALL = { gx: 110, gy: 610, unit: 6, xMax: 80, yMax: 80, step: 10 };

const copier = () => `<g opacity=".95">
    <rect x="40" y="520" width="380" height="170" rx="18" fill="#e9eef8" stroke="${THIN}" stroke-width="2.5"/>
    <rect x="62" y="540" width="250" height="26" rx="8" fill="#fff" stroke="${THIN}" stroke-width="2"/>
    <rect x="62" y="590" width="336" height="14" rx="7" fill="#c9d3e8"/>
    <rect x="330" y="536" width="68" height="34" rx="8" fill="#dff3e6" stroke="${THIN}" stroke-width="2"/>
    <circle cx="86" cy="646" r="12" fill="#fff" stroke="${THIN}" stroke-width="2"/><circle cx="122" cy="646" r="12" fill="#fff" stroke="${THIN}" stroke-width="2"/>
    <text x="230" y="654" text-anchor="middle" class="av-small">le copieur du collège</text></g>`;

export default {
  enter(ctx) {
    const T = ctx.story.talk.repro;
    const S = ctx.place.set;
    const G = ctx.graph.graph({ ...WALL, xLabel: 'photo (cm)', yLabel: 'copie (cm)', id: '-re' });
    const sh = ctx.shell({
      id: ctx.place.id,
      ground: '#eef2f9',
      w: W,
      h: H,
      art: `<rect width="${W}" height="${H}" fill="#f3f6fc"/><rect y="500" width="${W}" height="${H - 500}" fill="#e7ecf6"/>
        <g data-av-decor></g><g data-av-main></g><g data-av-ghost></g>`,
    });
    ctx.stage.appendChild(sh.view);
    const $ = (s) => sh.svg.querySelector(s);
    const st = {
      view: 'mat',
      photo: S.orders[0].photo,
      t: S.orders[0].t,
      whole: false,
      bands: 0,
      printed: false,
      runK: null, // the copy printed at HIS multiplier (hundredths), in the typed beats
      slip: null, // a slip pinned on the mat (the order, Jade's)
      trap: false,
      live: false,
      hint: true,
      wall: [], // the prints pinned: [x, y]
      wallAsk: null, // the photo whose copy is asked
      wallLine: false,
    };
    const people = (nour = 'Nour') =>
      `${person(740, 690, { name: nour, shirt: '#19a3a8', hair: '#2b2233', long: true })}${zeroSvg(880, 690)}`;
    const slipSvg = (lines, title = 'Commande') =>
      `<g transform="translate(450 512)" data-av-slip><rect width="200" height="${44 + lines.length * 28}" rx="10" fill="#fffdf6" stroke="#e6d9b8" stroke-width="2.5"/>
        <text x="16" y="28" class="av-small">${title}</text>
        ${lines.map((l, k) => `<text x="16" y="${58 + k * 28}" class="av-tag">${l}</text>`).join('')}</g>`;

    const paintMat = () => {
      const cm = (p) => `${fr((st.photo * p) / 100)} cm`;
      let g = '';
      // the 100 % line, through both rows: the photo's own width
      g += `<line x1="${xOf(100)}" y1="${PY - 14}" x2="${xOf(100)}" y2="${TY + RH + 10}" stroke="${INK}" stroke-width="2" stroke-dasharray="3 6" opacity=".55"/>`;
      if (st.trap) {
        const [a, b] = S.trap.photos;
        const pa = 100 + (S.trap.plus * 100) / a;
        const pb = 100 + (S.trap.plus * 100) / b;
        const row = (y, photo, p, id) =>
          `${photoSvg(X0, y, FULL, RH)}<rect x="${X0}" y="${y}" width="${FULL}" height="${RH}" fill="none" stroke="${BLUE}" stroke-width="2.5"/>
          <rect x="${xOf(100)}" y="${y}" width="${(p - 100) * PX}" height="${RH}" fill="${GREEN}" fill-opacity=".25" stroke="${GREEN}" stroke-width="2.5"/>
          <text x="${xOf(100) + ((p - 100) * PX) / 2}" y="${y + RH / 2 + 6}" text-anchor="middle" class="av-tag av-tag--green">+ ${S.trap.plus} cm</text>
          <text x="${X0 + 10}" y="${y + 24}" class="av-tag">photo de ${photo} cm</text>
          <text x="${xOf(p) + 10}" y="${y + RH - 12}" class="av-tag av-tag--big" data-av-edge="${id}">${fr(p)} %</text>`;
        g += row(PY, a, pa, 'a') + row(TY, b, pb, 'b');
        g += percentRuler({ x0: X0, y: RY, px: PX, max: MAX, title: '% de chaque photo' });
      } else {
        // the ORIGINAL: it stays, its ten bands drawn on it
        g += `<g data-av-photo>${photoSvg(X0, PY, FULL, RH)}<rect x="${X0}" y="${PY}" width="${FULL}" height="${RH}" fill="none" stroke="${BLUE}" stroke-width="3"/>`;
        for (let k = 0; k < 10; k += 1)
          g += `<rect x="${X0 + k * BAND}" y="${PY}" width="${BAND}" height="${RH}" fill="transparent" stroke="${BLUE}" stroke-width="1" stroke-dasharray="4 5" data-av-band="${k}"/>`;
        g += `</g><text x="${X0}" y="${PY - 12}" class="av-tag">la photo : ${st.photo} cm · dix bandes de ${fr(st.photo / 10)} cm</text>`;
        g += percentRuler({ x0: X0, y: RY, px: PX, max: MAX, cm });
        // the tray
        g += `<rect x="${X0}" y="${TY}" width="${MAX * PX}" height="${RH}" rx="6" fill="#fff" fill-opacity=".7" stroke="${THIN}" stroke-width="2" stroke-dasharray="8 7" data-av-tray/>`;
        if (st.runK !== null) {
          const shown = Math.min(st.runK, MAX);
          if (shown > 0)
            g += `${photoSvg(X0, TY, shown * PX, RH, '#e3f0dd')}<rect x="${X0}" y="${TY}" width="${shown * PX}" height="${RH}" fill="none" stroke="${GREEN}" stroke-width="3" data-av-copy="${st.runK}"/>`;
          g += `<text x="${X0 + 8}" y="${TY + RH + 28}" class="av-tag av-tag--big" data-av-edge="run">ta copie : ${dec(st.runK, 0)} % de la photo</text>`;
        } else if (st.whole) {
          const p = gabaritOf(true, st.bands);
          if (st.printed)
            g += `<g class="av-print">${photoSvg(X0, TY, p * PX, RH, '#e3f0dd')}</g><rect x="${X0}" y="${TY}" width="${p * PX}" height="${RH}" fill="none" stroke="${GREEN}" stroke-width="3" data-av-copy="${p}"/>`;
          else {
            g += `<g opacity=".8">${photoSvg(X0, TY, FULL, RH)}</g><rect x="${X0}" y="${TY}" width="${FULL}" height="${RH}" fill="none" stroke="${BLUE}" stroke-width="2.5" data-av-whole/>
              <text x="${X0 + FULL / 2}" y="${TY + RH / 2 + 8}" text-anchor="middle" class="av-tag av-tag--big">100 %</text>`;
            for (let k = 0; k < st.bands; k += 1)
              g += `<g data-av-added="${k}"><rect x="${xOf(100) + k * BAND}" y="${TY}" width="${BAND}" height="${RH}" fill="${GREEN}" fill-opacity=".28" stroke="${GREEN}" stroke-width="2.5"/>
                <text x="${xOf(100) + k * BAND + BAND / 2}" y="${TY + RH / 2 + 6}" text-anchor="middle" class="av-tag av-tag--small av-tag--green">+10</text></g>`;
          }
          g += `<line x1="${xOf(p)}" y1="${RY}" x2="${xOf(p)}" y2="${TY + RH}" stroke="${GREEN}" stroke-width="2.5" stroke-dasharray="6 5"/>
            <text x="${X0 + 8}" y="${TY + RH + 28}" class="av-tag av-tag--big" data-av-edge="${p}">${st.printed ? 'la copie' : 'le gabarit'} : ${p} % de la photo</text>`;
        } else
          g += `<text x="${X0 + 16}" y="${TY + RH / 2 + 6}" class="av-small">le plateau : ici, le gabarit de la copie</text>`;
        // the hint of the first gesture, once (A5)
        if (st.live && st.hint && !st.whole)
          g += `<g class="av-hint" data-av-hint><path d="M${X0 + FULL / 2} ${PY + RH - 20}V${TY + 36}" stroke="${BLUE}" stroke-width="3.5" stroke-dasharray="7 7" marker-end="url(#k2-arrow-re)"/></g>`;
        else if (st.live && st.hint && st.whole && st.bands === 0)
          g += `<g class="av-hint" data-av-hint><path d="M${X0 + FULL - BAND / 2} ${PY + RH - 20}Q${xOf(108)} ${RY + 30} ${xOf(105)} ${TY + 30}" fill="none" stroke="${BLUE}" stroke-width="3.5" stroke-dasharray="7 7" marker-end="url(#k2-arrow-re)"/></g>`;
      }
      $('[data-av-decor]').innerHTML = `${copier()}${st.slip ? slipSvg(st.slip.lines, st.slip.title) : ''}${people()}`;
      $('[data-av-main]').innerHTML =
        `<defs><marker id="k2-arrow-re" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${BLUE}"/></marker></defs>${g}`;
    };

    const paintWall = () => {
      // the wall: a pale board behind the frame, so nothing of the room crosses the graph
      let g = `<rect x="36" y="96" width="588" height="604" rx="14" fill="#fbfcff" stroke="${THIN}" stroke-width="2"/><g data-av-graph>${G.svg}</g>`;
      // the diagonal « copie = photo »: where a copy of the same width would be
      g += `<line x1="${G.px(0)}" y1="${G.py(0)}" x2="${G.px(80)}" y2="${G.py(80)}" stroke="${THIN}" stroke-width="2.5" stroke-dasharray="8 7"/>
        <text x="${G.px(66)}" y="${G.py(71)}" class="av-small" style="font-size:17px" transform="rotate(-45 ${G.px(66)} ${G.py(71)})" text-anchor="middle">copie = photo</text>`;
      if (st.wallLine) g += ctx.graph.lineToAxis(G, [0, 0], [50, 60]) + ctx.graph.originMark(G, {});
      st.wall.forEach(([x, y], k) => {
        const last = k === st.wall.length - 1 && !st.wallLine && st.wallAsk === null;
        // the photo lies along the x-axis, its copy stands along the y-axis, on the graph's own scale (A9)
        g += `<line x1="${G.px(0)}" y1="${G.gy + 5 + k * 0}" x2="${G.px(x)}" y2="${G.gy + 5}" stroke="${BLUE}" stroke-width="6" stroke-linecap="round" opacity="${last ? 1 : 0.35}"/>
          <line x1="${G.gx - 5}" y1="${G.py(0)}" x2="${G.gx - 5}" y2="${G.py(y)}" stroke="${GREEN}" stroke-width="6" stroke-linecap="round" opacity="${last ? 1 : 0.35}"/>`;
        g += last
          ? ctx.graph.nowPoint(G, x, y)
          : `<circle cx="${G.px(x)}" cy="${G.py(y)}" r="7" fill="${BLUE}" data-av-pt="${x},${y}"/>`;
      });
      if (st.wallAsk !== null) {
        const x = st.wallAsk;
        g += `<line x1="${G.px(0)}" y1="${G.gy + 5}" x2="${G.px(x)}" y2="${G.gy + 5}" stroke="${BLUE}" stroke-width="6" stroke-linecap="round"/>
          <line x1="${G.px(x)}" y1="${G.gy}" x2="${G.px(x)}" y2="${G.py(80)}" class="k2-guide"/>
          <text x="${G.px(x) + 8}" y="${G.py(74)}" class="av-tag av-tag--big" data-av-wall-ask>?</text>`;
      }
      // the prints' list, pinned beside the wall
      const rows = S.wall.photos.map((x) => {
        const done = st.wall.find((p) => p[0] === x);
        return `photo ${x} cm → copie ${done ? `${done[1]} cm` : '… cm'}`;
      });
      g += `<g transform="translate(640 150)"><rect width="290" height="${52 + rows.length * 34}" rx="12" fill="#fffdf6" stroke="#e6d9b8" stroke-width="2.5"/>
        <text x="18" y="32" class="av-small">Les tirages à +20 %</text>
        ${rows.map((l, k) => `<text x="18" y="${66 + k * 34}" class="av-tag">${l}</text>`).join('')}</g>`;
      $('[data-av-decor]').innerHTML = people();
      $('[data-av-main]').innerHTML = g;
    };
    const paint = () => {
      if (st.view === 'wall') paintWall();
      else paintMat();
      typeset(sh.svg);
    };

    // ── the gesture: a COPY of the photo, then copies of its bands, dragged onto the tray; a click does it too ──
    const inPhoto = (x, y) => x >= X0 && x <= X0 + FULL && y >= PY && y <= PY + RH;
    const onTray = (y) => y > RY + 20;
    let changed = () => {};
    dragOn(ctx, sh, {
      live: () => st.live && st.view === 'mat' && !st.trap && st.runK === null && !st.printed,
      pick: (x, y) => {
        if (inPhoto(x, y)) return st.whole ? { kind: 'band' } : { kind: 'whole' };
        if (st.whole && y >= TY && y <= TY + RH && x >= xOf(100) && x <= xOf(100) + st.bands * BAND)
          return { kind: 'added' };
        return null;
      },
      ghost: (p, x, y) => {
        const w = p?.kind === 'whole' ? FULL : BAND;
        $('[data-av-ghost]').innerHTML = p
          ? `<rect x="${x - w / 2}" y="${y - RH / 2}" width="${w}" height="${RH}" fill="${p.kind === 'whole' ? BLUE : GREEN}" fill-opacity=".25" stroke="${p.kind === 'whole' ? BLUE : GREEN}" stroke-width="3" stroke-dasharray="7 5" pointer-events="none"/>`
          : '';
      },
      drop: (p, x, y, moved) => {
        st.hint = st.hint && p.kind === 'whole';
        if (p.kind === 'whole' && (!moved || onTray(y))) st.whole = true;
        else if (p.kind === 'band' && (!moved || onTray(y)) && st.bands < 9) st.bands += 1;
        else if (p.kind === 'added' && (!moved || y < TY - 10 || y > TY + RH + 10) && st.bands > 0) st.bands -= 1;
        else {
          paint();
          return;
        }
        ctx.sfx.tap();
        paint();
        changed(p.kind);
      },
    });
    sh.view.avState = () => ({
      view: st.view,
      whole: st.whole,
      bands: st.bands,
      printed: st.printed,
      runK: st.runK,
      live: st.live,
      photo: st.photo,
      t: st.t,
      wall: st.wall.length,
    });
    const goals = (done) =>
      sh.goals(
        [T.goalWhole, T.goalBands, T.goalPrint].map((text, k) => ({ text, done: k < done })),
        'La commande de Nour',
      );

    /** One order built on the mat: the template, « Lancer la copie », Nour's verdict on HIS template. */
    const build = (order, done) => {
      Object.assign(st, { photo: order.photo, t: order.t, whole: false, bands: 0, printed: false, runK: null });
      st.slip = { title: 'Commande de Nour', lines: [`photo : ${order.photo} cm`, `${order.t} % plus large`] };
      st.live = true;
      goals(0);
      paint();
      const go = ctx.button(T.launch, 're-launch', 'k2-btn--go');
      sh.setDock(question(ctx, T.orderQ(order.t), T.howWhole), go);
      changed = (kind) => {
        goals(st.whole ? (st.bands ? 2 : 1) : 0);
        if (kind === 'whole') {
          ctx.say(T.whole);
          const s = sh.view.querySelector('[data-av-q] small');
          if (s) s.innerHTML = ctx.tex(T.howBand);
        }
      };
      go.onclick = () => {
        const verdict = gabaritVerdict(st.whole, st.bands, order.t);
        if (verdict === 'empty') {
          ctx.sfx.bad();
          ctx.say(T.empty, 'bad');
          return;
        }
        if (verdict === 'bands') {
          ctx.sfx.bad();
          ctx.say(T.wrongBands(st.bands * 10, order.t), 'bad');
          return;
        }
        st.live = false;
        st.printed = true;
        changed = () => {};
        go.disabled = true;
        goals(3);
        ctx.sfx.good();
        paint();
        ctx.say(T.printed, 'good');
        ctx.afterVoice(done, 500);
      };
    };

    // ── VIVRE 1: the first order built, then its width read ──
    const vivre1 = (next) => {
      ctx.say(T.hello);
      paint();
      ctx.afterVoice(() => {
        ctx.say(T.order1);
        build(S.orders[0], () => {
          const o = S.orders[0];
          const right = (o.photo * coefOf(o.t)) / 100;
          askNumber(
            ctx,
            sh,
            {
              q: T.cmQ(o.photo),
              label: 'La copie',
              unit: 'cm',
              id: 're-cm',
              right: (v) => v === right,
              wrong: (v) =>
                v === o.photo + o.t
                  ? { say: T.cmAdd(fr(v), o.t), family: 'points' }
                  : v === right - o.photo
                    ? { say: T.cmPart(fr(v)), family: 'part' }
                    : { say: T.cmOther(fr(v)) },
              key: 'hausse',
              form: 'read',
              ev: ['hausse', right, 1],
            },
            () => {
              ctx.say(T.thanks1, 'good');
              ctx.afterVoice(next, 500);
            },
          );
        });
      }, 400);
    };

    // ── DIRE: by which number; then the words « coefficient multiplicateur » ──
    const dire = (next) => {
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 're-dire', list: S.dire, key: 'hausse', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 600);
      });
    };

    /** What is wrong with a typed multiplier `v` for an increase of t %: told by HIS value. */
    const coefWrong = (v, t) => {
      const c = hundredthsOf(v);
      const s = fr(v, 4).replace(',', '{,}');
      if (c !== null && c === t) return { say: T.coefPart(s), family: 'part' };
      if (v >= 3) return { say: T.coefBig(s), family: 'points' };
      if (v < 1) return { say: T.coefDown(s), family: 'sign' };
      if (v === 1) return { say: T.runSame };
      return { say: T.coefGain(s, fr((v - 1) * 100, 2), t), family: 'rank' };
    };

    // ── VIVRE 2: another photo, another order; its multiplier typed ──
    const vivre2 = (next) => {
      ctx.say(T.order2);
      const o = S.orders[1];
      build(o, () => {
        askNumber(
          ctx,
          sh,
          {
            q: T.coefQ(o.t),
            label: 'Le coefficient',
            before: '$\\times$',
            id: 're-coef',
            right: (v) => hundredthsOf(v) === coefOf(o.t),
            wrong: (v) => coefWrong(v, o.t),
            key: 'hausse',
            form: 'choose',
            ev: ['hausse', coefOf(o.t), 100],
          },
          () => {
            ctx.say(T.coefOk2, 'good');
            ctx.afterVoice(next, 500);
          },
        );
      });
    };

    // ── THE WALL: three prints at +20 %, three points, one line through the origin (x ↦ 1,2x) ──
    const wall = (next) => {
      const { t, photos } = S.wall;
      st.view = 'wall';
      st.wall = [[photos[0], (photos[0] * coefOf(t)) / 100]];
      st.wallAsk = null;
      sh.goals(null);
      paint();
      ctx.say(T.wall);
      const rest = photos.slice(1);
      const one = (k) => {
        if (k >= rest.length) {
          st.wallAsk = null;
          st.wallLine = true;
          paint();
          ctx.say(T.lineSay);
          askChoice(ctx, sh, { q: T.lineQ, id: 're-line', list: S.line, key: 'hausse', form: 'explain' }, () => {
            ctx.say(T.lineOk, 'good');
            ctx.afterVoice(next, 600);
          });
          return;
        }
        const x = rest[k];
        const right = (x * coefOf(t)) / 100;
        st.wallAsk = x;
        paint();
        askNumber(
          ctx,
          sh,
          {
            q: T.wallQ(x),
            label: 'La copie',
            unit: 'cm',
            id: `re-wall${k + 1}`,
            right: (v) => v === right,
            wrong: (v) =>
              v === x + 20 || v === x + 10
                ? { say: T.wallAdd(fr(v), x, v - x), family: 'points' }
                : { say: T.wallOther(fr(v), x) },
            key: 'hausse',
            form: 'predict',
            ev: ['hausse', right, 1],
          },
          () => {
            st.wall.push([x, right]);
            st.wallAsk = null;
            paint();
            if (k + 1 < rest.length) ctx.say(T.wallNext, 'good');
            ctx.afterVoice(() => one(k + 1), 300);
          },
        );
      };
      ctx.afterVoice(() => one(0), 300);
    };

    /** The copier prints at HIS multiplier (hundredths): the copy stays on the mat; what Nour says of it. */
    const runAt = (c, t) => {
      st.runK = Math.max(0, Math.round(c));
      paint();
      if (c > MAX) return T.runBig;
      if (c === 100) return T.runSame;
      if (c < 100) return T.runShrink(fr(c, 2));
      return T.runGain(fr(c - 100, 2), t);
    };

    // ── PRÉVOIR: an estimate, then the multiplier typed; the copier prints with HIS setting; a new order is dealt ──
    const prevoir = (next) => {
      st.view = 'mat';
      let order = S.predict[0];
      const deal = (o) => {
        order = o;
        Object.assign(st, { photo: o.photo, t: o.t, whole: false, bands: 0, printed: false, runK: null });
        st.slip = { title: 'Commande de Nour', lines: [`photo : ${o.photo} cm`, `+${o.t} %`] };
        paint();
      };
      deal(order);
      ctx.say(T.predict);
      const lim = (order.photo * 110) / 100;
      sh.setDock(
        question(ctx, T.predictQ(order.photo, order.t)),
        sh.estimate(T.estimate(fr(lim)), T.estimateChoices, 're-est', () => {
          ctx.say(T.estimated);
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(order.photo, order.t),
              label: 'Le coefficient',
              before: '$\\times$',
              id: 're-pred',
              right: (v) => {
                const ok = hundredthsOf(v) === coefOf(order.t);
                if (ok) runAt(coefOf(order.t), order.t);
                return ok;
              },
              wrong: (v) => {
                const told = runAt(v * 100, order.t);
                const was = order;
                const others = S.predict.filter((o) => o !== was);
                const o = others[Math.floor(ctx.rand() * others.length)];
                // his copy stays on the mat while Nour speaks of it; the new order is dealt in the SAME sentence
                ctx.later(() => deal(o), 2600);
                order = o;
                return {
                  say: `${told} ${T.newOrder(o.photo, o.t)}`,
                  family: hundredthsOf(v) === was.t ? 'part' : 'rank',
                  reset: T.predictQ(o.photo, o.t),
                };
              },
              key: 'hausse',
              form: 'predict',
              ev: ['hausse', coefOf(order.t), 100],
            },
            () => {
              ctx.say(T.predictOk, 'good');
              ctx.afterVoice(next, 500);
            },
          );
        }),
      );
    };

    // ── VARIER: the reverse (which order gives 63 cm?), the trap (« 20 cm de plus »), Jade's slip ──
    const reverse = (next) => {
      const R = S.reverse;
      Object.assign(st, { photo: R.photo, t: 0, whole: false, bands: 0, printed: false, runK: null });
      st.slip = { title: 'Commande de Nour', lines: [`photo : ${R.photo} cm`, `copie : ${R.copy} cm`] };
      paint();
      ctx.say(T.reverse);
      const right = ((R.copy - R.photo) * 100) / R.photo;
      askNumber(
        ctx,
        sh,
        {
          q: T.reverseQ,
          label: 'Agrandir de',
          unit: '%',
          id: 're-rev',
          right: (v) => {
            if (v === right) st.runK = 100 + right;
            if (v === right) paint();
            return v === right;
          },
          wrong: (v) => {
            if (v === R.copy - R.photo) return { say: T.revCm, family: 'points' };
            st.runK = Math.round(100 + v);
            paint();
            return { say: T.revRun(v, fr((R.photo * (100 + v)) / 100, 2)) };
          },
          key: 'hausse',
          form: 'reverse',
          ev: ['hausse', right, 1],
        },
        () => {
          ctx.say(T.reverseOk, 'good');
          ctx.afterVoice(next, 500);
        },
      );
    };
    const trap = (next) => {
      st.trap = true;
      st.slip = { title: 'Le frère de Nour', lines: ['« 20 cm de plus »', 'sur chaque photo'] };
      paint();
      ctx.say(T.trap);
      askChoice(ctx, sh, { q: T.trapQ, id: 're-trap', list: S.trapList, key: 'hausse', form: 'decide' }, () => {
        ctx.say(T.trapOk, 'good');
        ctx.afterVoice(() => {
          st.trap = false;
          next();
        }, 500);
      });
    };
    const jade = (next) => {
      const J = S.jade;
      Object.assign(st, { photo: 50, t: J.t, whole: false, bands: 0, printed: false, runK: J.wrote });
      st.slip = { title: 'Le bon de Jade', lines: [`+${J.t} %`, `× ${dec(J.wrote, 2)}`] };
      paint();
      ctx.say(T.jade);
      askChoice(ctx, sh, { q: T.jadeQ, id: 're-jade', list: S.jadeList, key: 'hausse', form: 'explain' }, () => {
        ctx.say(T.jadeFix);
        askNumber(
          ctx,
          sh,
          {
            q: T.jadeFixQ,
            label: 'Le coefficient',
            before: '$\\times$',
            id: 're-jade-fix',
            right: (v) => hundredthsOf(v) === coefOf(J.t),
            wrong: (v) => {
              st.runK = Math.max(0, Math.round(v * 100));
              paint();
              return coefWrong(v, J.t);
            },
            key: 'hausse',
            form: 'write',
          },
          () => {
            st.runK = coefOf(J.t);
            st.slip = { title: 'Le bon de Jade', lines: [`+${J.t} %`, `× ${dec(coefOf(J.t), 2)}`] };
            paint();
            ctx.say(T.jadeOk, 'good');
            ctx.afterVoice(next, 500);
          },
        );
      });
    };

    // ── ÉCRIRE: the brevet copy opens by itself, then the window ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('hausse', 'write');
        ctx.windowOf('hausse', () => ctx.finish());
      });
    };

    paint();
    beats([vivre1, dire, vivre2, wall, prevoir, reverse, trap, jade, ecrire]).start();
  },
};

/** The tex of a multiplier in hundredths, for a label (« 1{,}2 »). */
export const coefTex = (c100) => decTex(c100, 2);
