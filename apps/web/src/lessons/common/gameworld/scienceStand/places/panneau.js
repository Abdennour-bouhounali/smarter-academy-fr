/**
 * PLACE A — « LE PANNEAU CARRÉ » (docs/reports/PILOT_2D_RACINE_DESIGN.md, the council's verdict of 2026-12-08). The
 * unknown: the SIDE of a square of known area. The scene is an ORTHONORMAL LATTICE OF METRES (0 to 6,5 m on both axes,
 * 80 px per metre on both): the poster's fabric is its own hatched square from the origin (28 m², its side never
 * written); his FRAME is a square from the same corner, whose far corner he drags along the diagonal. The squares
 * themselves carry the numbers: his frame of 5 m reads « 5 × 5 = 25 m² », of 6 m « 6 × 6 = 36 m² » (owner: « numbers
 * like 25, 36 »). No live decimal area, no ghost squares: the world's verdict is the overlap — the fabric overflows the
 * frame (too small) or the frame shows around it (too big).
 * Beats: prévoir FIRST (two whole numbers typed, « entre … et … m », before any drag; a wrong pair deals a new fabric of
 * {28, 30, 32, 34, 41} m², the right pair is never said; `half` and `perimeter` catch 14 and 7); vivre (he drags HIS
 * frame by whole metres until the two whole squares around the fabric are seen, then types 5 < √28 < 6 and says why);
 * dire (the words « racine carrée », √28); the LOUPE (the band from 5 to 6 m around the fabric's corner, the SAME factor
 * on both axes, 500 px per metre: he drags by tenths, sees the fabric's edge fall between 5,2 and 5,3, types it, then
 * reads the calculator's 5,291…); varier (Hugo's frame of 5,5 m → its area 30,25 m²; a RECTANGULAR panel of 28 m²
 * — no exact-value question here, owner 2026-12-08: « the exact result of square 28? which is impossible »); écrire (the brevet copy). Typed answers are checked by squaring HIS numbers.
 * Every length is a whole number of tenths (`c10`); a frame within one pixel of the fabric's edge reads « presque ».
 */
import { fr } from '../../kit2d/num';
import { AMBER, BLUE, H, INK, W, askChoice, askNumber, beats, dec, question, rootSvg, typeset } from './common';
import { inesSvg, zeroSvg } from './people';

const U = 80; // px per metre, across AND up (orthonormal)
const GX = 56;
const GY = 630;
const XMAX = 6.5;
// the loupe: the band from 5 to 6 m around the fabric's corner, 500 px per metre on BOTH axes (×6,25)
const L = 500;
const L0 = 4.97; // its first value, on both axes
const LS = 530; // its size in px (1,06 m)
const LX = 410;
const LY = 64;
/** The fabrics a new prediction is dealt from (each between two whole squares: 41 between 36 and 49). */
export const FABRICS = [28, 30, 32, 34, 41];

/**
 * The pure part: where the frame of side c10 (tenths) stands with a fabric of `area` m², seen at `px` pixels per
 * metre — 'fits' | 'over' (the fabric overflows: the frame is too small) | 'short' (too big) | 'almost' (the two
 * edges less than one pixel apart: no false verdict).
 */
export function fitOf(c10, area, px = U) {
  if (c10 * c10 === Math.round(area * 100)) return 'fits';
  const d = c10 / 10 - Math.sqrt(area);
  if (Math.abs(d) * px < 1) return 'almost';
  return d < 0 ? 'over' : 'short';
}
/** The frame's side (tenths) the corner at (x, y) of the LATTICE asks for: along the diagonal, whole metres 1 to 6. */
export const sideAt = (x, y) => Math.max(1, Math.min(6, Math.round((x - GX + (GY - y)) / 2 / U))) * 10;
/** The same in the LOUPE: tenths from 5 to 6 m. */
export const loupeAt = (x, y) => Math.max(50, Math.min(60, Math.round((L0 + (x - LX + (LY + LS - y)) / 2 / L) * 10)));
/** A pair typed for the side of `area` m² (whole numbers `scale` 1, tenths `scale` 10): what is wrong with IT. PURE. */
export function pairOf(x, y, area, scale = 1) {
  const a = Math.round(area * scale * scale);
  if (x * x >= a) return 'low';
  if (y * y <= a) return 'high';
  if (y !== x + 1) return 'wide';
  return 'ok';
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.panneau;
    const S = ctx.place.set;
    const G = ctx.graph.graph({
      gx: GX,
      gy: GY,
      unit: U,
      xMax: XMAX,
      yMax: XMAX,
      step: 1,
      xLabel: 'm',
      yLabel: 'm',
      id: '-pa',
    });
    const sh = ctx.shell({
      id: ctx.place.id,
      ground: '#f4efe4',
      w: W,
      h: H,
      art: `<rect width="${W}" height="${H}" fill="#f7f2e8"/><rect x="600" y="600" width="${W - 600}" height="${H - 600}" fill="#ece3d2"/>
        <g data-ss-people>${inesSvg(700, 690, 'Inès')}${zeroSvg(880, 690)}</g>
        <defs><pattern id="ss-fab" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#fde9b8"/><path d="M0 0v14" stroke="#f6cf73" stroke-width="5"/></pattern>
        <clipPath id="ss-loupe-clip"><rect x="${LX}" y="${LY}" width="${LS}" height="${LS}" rx="18"/></clipPath></defs>
        <g data-ss-graph>${G.svg}</g><g data-ss-frame></g><g data-ss-dyn></g><g data-ss-loupe></g><g data-ss-note></g>`,
    });
    ctx.stage.appendChild(sh.view);
    const $ = (s) => sh.svg.querySelector(s);
    const st = {
      c10: 30,
      fabric: S.fabrics[0],
      shape: 'square',
      frame: false, // his frame is drawn (from the drag beat on)
      ask: false, // the frame's area is asked, not written (the reverse)
      loupe: false,
      drag: false,
      live: false,
      hint: true,
    };
    let onRelease = () => {};
    const px = () => (st.loupe ? L : U);
    const verdictText = (fit) => ({ fits: T.vFits, almost: T.vAlmost, over: T.vOver, short: T.vShort })[fit];

    // ── the loupe: the band from 4,97 to 6,03 m, ×6,25, the same factor across and up ──
    const lx = (v) => LX + (v - L0) * L;
    const ly = (v) => LY + LS - (v - L0) * L;
    const loupeSvg = () => {
      const c = st.c10 / 10;
      const sF = Math.sqrt(st.fabric);
      let g = `<rect x="${LX - 8}" y="${LY - 8}" width="${LS + 16}" height="${LS + 16}" rx="24" fill="#dbe4ff" stroke="${BLUE}" stroke-width="3"/><g clip-path="url(#ss-loupe-clip)"><rect x="${LX}" y="${LY}" width="${LS}" height="${LS}" fill="#fff"/>`;
      for (let k = 50; k <= 60; k += 1) {
        const v = k / 10;
        const strong = k % 10 === 0;
        const col = strong ? '#9fb3e8' : '#dbe3f6';
        g += `<line x1="${lx(v)}" y1="${LY}" x2="${lx(v)}" y2="${LY + LS}" stroke="${col}" stroke-width="${strong ? 2 : 1}"/><line x1="${LX}" y1="${ly(v)}" x2="${LX + LS}" y2="${ly(v)}" stroke="${col}" stroke-width="${strong ? 2 : 1}"/>`;
      }
      // the fabric's corner: everything under and left of (√A ; √A), hatched; its two edges dashed
      g += `<rect x="${LX}" y="${ly(sF)}" width="${lx(sF) - LX}" height="${LY + LS - ly(sF)}" fill="url(#ss-fab)" fill-opacity=".75"/>
        <path d="M${lx(sF)} ${LY + LS}V${ly(sF)}H${LX}" fill="none" stroke="${AMBER}" stroke-width="3" stroke-dasharray="9 6" data-ss-loupe-edge/>`;
      // his frame's corner: two battens, ×6,25 thick too
      g += `<path d="M${lx(c)} ${LY + LS + 20}V${ly(c)}H${LX - 20}" fill="none" stroke="${BLUE}" stroke-width="14" stroke-linejoin="round"/>
        <g class="ss-handle${st.live ? ' is-live' : ''}" data-ss-handle><circle cx="${lx(c)}" cy="${ly(c)}" r="17"/></g>`;
      for (
        let k = 50;
        k <= 59;
        k += 1 // 6 is the right column's
      )
        g += `<text x="${lx(k / 10)}" y="${LY + 26}" class="ss-tag ss-tag--small" text-anchor="middle">${dec(k, 1, true)}</text>`;
      for (let k = 51; k <= 60; k += 1)
        g += `<text x="${LX + LS - 8}" y="${ly(k / 10) + 6}" class="ss-tag ss-tag--small" text-anchor="end">${dec(k, 1, true)}</text>`;
      g += `</g><text x="${LX + LS + 8}" y="${LY - 18}" class="ss-tag" text-anchor="end">🔍 loupe × 6,25 · c = ${dec(st.c10, 1)} m</text>`;
      return g;
    };

    const paint = () => {
      const c = st.c10 / 10;
      const s = c * U;
      const fab = st.fabric;
      const fs = fab ? Math.sqrt(fab) * U : 0;
      const fit = fab && st.frame ? fitOf(st.c10, fab, px()) : null;
      const rect = st.shape === 'rect';
      const rw = rect ? 5.6 * U : s;
      const rh = rect ? 5 * U : s;
      const top = GY - rh;
      let f = '';
      if (st.frame || rect)
        f += `<rect x="${GX}" y="${top}" width="${rw}" height="${rh}" fill="${BLUE}" fill-opacity=".1"/>`;
      // the fabric over it, hatched, half transparent: the overlap IS the verdict
      if (fab && !rect)
        f += `<rect x="${GX}" y="${GY - fs}" width="${fs}" height="${fs}" fill="url(#ss-fab)" fill-opacity=".75" stroke="${AMBER}" stroke-width="2.5" stroke-dasharray="7 5" data-ss-fabric="${fit ?? 'alone'}"/>
          <text x="${GX + 10}" y="${GY - fs - 12}" class="ss-tag ss-tag--amber">toile : ${fr(fab)} m²</text>`;
      if (st.frame || rect) {
        f += `<g class="ss-battens"><rect x="${GX - 5}" y="${top - 5}" width="${rw + 10}" height="10" rx="4"/><rect x="${GX - 5}" y="${GY - 5}" width="${rw + 10}" height="10" rx="4"/>
          <rect x="${GX - 5}" y="${top - 5}" width="10" height="${rh + 10}" rx="4"/><rect x="${GX + rw - 5}" y="${top - 5}" width="10" height="${rh + 10}" rx="4"/></g>`;
        if (rect)
          f += `<text x="${GX + rw / 2}" y="${top - 16}" class="ss-tag" text-anchor="middle">5,6 m</text><text x="${GX + rw + 16}" y="${GY - rh / 2 + 6}" class="ss-tag">5 m</text><text x="${GX + rw / 2}" y="${GY - rh / 2 + 10}" class="ss-tag ss-tag--big" text-anchor="middle">28 m²</text>`;
        else {
          // his square says its own tiles, BIG: « 5 × 5 = 25 m² » (a side of tenths: « 5,5 × 5,5 = 30,25 m² »)
          const side = dec(st.c10, 1, true);
          const area = st.ask ? '?' : dec(st.c10 * st.c10, 2, true);
          const label = `${side} × ${side} = ${area} m²`;
          // no live decimal area (the council): a square of whole metres says its tiles; Hugo's 5,5 m is asked, then said
          const show = st.c10 % 10 === 0 || st.rev;
          if (show)
            f +=
              c >= 3
                ? `<text x="${GX + s / 2}" y="${GY - s / 2 + 12}" class="ss-tag ss-tag--huge" text-anchor="middle" data-ss-area>${label}</text>`
                : `<text x="${GX + s + 14}" y="${GY - s - 10}" class="ss-tag ss-tag--big" data-ss-area>${label}</text>`;
        }
      }
      $('[data-ss-frame]').innerHTML = f;
      const dyn = [];
      if (st.frame && !rect && !st.loupe) {
        dyn.push(
          `<g class="ss-handle${st.live ? ' is-live' : ''}" data-ss-handle><circle cx="${GX + s}" cy="${GY - s}" r="17"/><path d="M${GX + s - 6} ${GY - s - 6}l12 12M${GX + s + 6} ${GY - s - 6}l-12 12" stroke="#fff" stroke-width="3"/></g>`,
        );
        if (st.hint && st.live)
          dyn.push(
            `<g class="ss-hint" data-ss-hint><path d="M${GX + s + 18} ${GY - s - 18}l40 -40" stroke="${BLUE}" stroke-width="3" stroke-dasharray="6 6" marker-end="url(#k2-arrow-pa)"/><text x="${GX + s + 62}" y="${GY - s - 62}" class="ss-tag">tire le coin</text></g>`,
          );
      }
      if (fit && !st.ask)
        dyn.push(
          `<g class="ss-readout" transform="translate(40 34)" data-ss-toast><rect width="352" height="52" rx="14" fill="#fff" stroke="#d6dcef" stroke-width="2"/>
            <text x="18" y="34" class="ss-read ss-read--${fit === 'almost' ? 'over' : fit}" data-ss-verdict="${fit}">${verdictText(fit)}</text></g>`,
        );
      $('[data-ss-dyn]').innerHTML = dyn.join('');
      $('[data-ss-loupe]').innerHTML = st.loupe ? loupeSvg() : '';
      $('[data-ss-people]').style.display = st.loupe ? 'none' : '';
      typeset(sh.svg);
    };

    // ── the gesture: the frame's corner, dragged (or ← → by a step: a metre on the lattice, a tenth in the loupe) ──
    const set = (c10, sound = true) => {
      const was = st.c10;
      st.c10 = c10;
      if (sound && was !== c10) ctx.sfx.tap();
      paint();
    };
    const release = () => {
      paint();
      onRelease(st.c10);
    };
    ctx.on(sh.svg, 'pointerdown', (e) => {
      if (!st.live) return;
      const [x, y] = sh.toSvg(e);
      const c = st.c10 / 10;
      const [hx, hy] = st.loupe ? [lx(c), ly(c)] : [GX + c * U, GY - c * U];
      if (Math.hypot(x - hx, y - hy) > 40) return;
      st.drag = true;
      st.hint = false;
      sh.svg.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    });
    ctx.on(sh.svg, 'pointermove', (e) => {
      if (!st.drag) return;
      const [x, y] = sh.toSvg(e);
      const c10 = st.loupe ? loupeAt(x, y) : sideAt(x, y);
      if (c10 !== st.c10) set(c10);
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
        st.hint = false;
        const [lo, hi, d] = st.loupe ? [50, 60, 1] : [10, 60, 10];
        set(Math.max(lo, Math.min(hi, st.c10 + (e.key === 'ArrowRight' ? d : -d))));
      }
    };
    this.keyUp = (e) => {
      if (st.live && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) release();
    };
    // a test's handle (`e2e/science-stand.mjs`): the corner set to `c10` and let go — never in the page's markup
    sh.view.ssFrame = (c10) => {
      if (!st.live) return;
      ctx.touch?.(); // the walk's hand on the frame: his drag, so a sentence it cuts is cut by him
      set(c10, false);
      release();
    };
    sh.view.ssState = () => ({ c10: st.c10, fabric: st.fabric, loupe: st.loupe, live: st.live });
    const goals = (done) =>
      sh.goals(
        [T.goalPredict, T.goalWhole, T.goalTenth].map((text, k) => ({ text, done: k < done })),
        'Les toiles d’Inès',
      );

    /** Two numbers typed, « entre … et … m », checked by squaring HIS numbers; 14 and 7 name their families. */
    const twoFields = (o, done) => {
      const a = ctx.field(o.la, 'm', `${o.id}-a`);
      const b = ctx.field(o.lb, 'm', `${o.id}-b`);
      const go = ctx.button('Valider ✓', `${o.id}-ok`, 'k2-btn--go');
      const row = ctx.el('<div class="ss-pair"></div>');
      row.append(a.node, b.node);
      sh.setDock(question(ctx, o.q(), o.small), row, go);
      a.focus();
      let tries = 0;
      const check = () => {
        const va = a.value();
        const vb = b.value();
        if (va === null || vb === null) {
          ctx.sfx.bad();
          ctx.say(T.both, 'bad');
          return;
        }
        tries += 1;
        const area = o.area();
        const x = Math.round(va * o.scale);
        const y = Math.round(vb * o.scale);
        if (tries === 1) ctx.evidence(true, 'cote', Math.floor(Math.sqrt(area) * o.scale), x);
        const verdict = pairOf(x, y, area, o.scale);
        [a, b].forEach((f) => f.node.classList.toggle('is-no', verdict !== 'ok'));
        if (verdict === 'ok') {
          go.disabled = true;
          a.lock(true);
          b.lock(true);
          ctx.sfx.good();
          if (tries === 1) ctx.learn.ok('cote', o.form ?? 'predict');
          done(x, y);
          return;
        }
        ctx.sfx.bad();
        const sq = (v) => fr((v * v) / o.scale ** 2, 4);
        const w = (v) => fr(v / o.scale, 2);
        // the families: 14 is the half of 28, 7 its quarter (the side of a TOUR of 28 m)
        const slip = o.scale === 1 ? [va, vb].find((v) => v === area / 2 || v === area / 4) : undefined;
        let msg;
        if (slip === area / 2) {
          msg = T.predHalf(fr(slip), fr(area), fr(slip * slip));
          ctx.learn.miss('half', { area });
        } else if (slip === area / 4) {
          msg = T.predQuarter(fr(slip), fr(area), fr(slip * slip));
          ctx.learn.miss('perimeter', { a: area });
        } else if (verdict === 'low') msg = T.lowTooBig(w(x), sq(x), fr(area));
        else if (verdict === 'high') msg = T.highTooSmall(w(y), sq(y), fr(area));
        else msg = T.notNext(w(x), w(y));
        // a new fabric may be dealt (the prediction): said in the SAME sentence, after what was wrong with his pair
        const more = o.onWrong?.();
        ctx.say(more ? `${msg} ${more}` : msg, 'bad');
        if (more) {
          const p = sh.view.querySelector('[data-ss-q] p');
          if (p) p.innerHTML = ctx.tex(o.q());
        }
      };
      go.onclick = check;
      ctx.on(b.input, 'keydown', (e) => e.key === 'Enter' && check());
    };

    // ── PRÉVOIR FIRST: two whole numbers, before any drag; a wrong pair deals a new fabric ──
    const prevoir = (next) => {
      paint();
      ctx.say(T.hello);
      goals(0);
      twoFields(
        {
          q: () => T.predictQ(fr(st.fabric)),
          small: T.predictSmall,
          la: 'entre',
          lb: 'et',
          id: 'pa-int',
          area: () => st.fabric,
          scale: 1,
          onWrong: () => {
            const others = FABRICS.filter((a) => a !== st.fabric);
            st.fabric = others[Math.floor(ctx.rand() * others.length)];
            paint();
            return T.newFabric(fr(st.fabric));
          },
        },
        () => {
          const was = st.fabric;
          st.fabric = S.fabrics[0];
          paint();
          ctx.say(was === st.fabric ? T.predicted : T.predictedBack, 'good');
          ctx.afterVoice(next, 400);
        },
      );
    };

    // ── VIVRE: his frame, dragged by whole metres, until the two whole squares around the fabric are seen ──
    const vivre = (next) => {
      st.frame = true;
      st.live = true;
      goals(1);
      paint();
      ctx.say(T.drag);
      sh.setDock(question(ctx, T.dragQ, T.howto));
      const seen = new Set();
      const A = st.fabric;
      const low = Math.floor(Math.sqrt(A)) * 10;
      onRelease = (c10) => {
        seen.add(c10);
        if (seen.has(low) && seen.has(low + 10)) {
          st.live = false;
          onRelease = () => {};
          paint();
          ctx.sfx.good();
          goals(2);
          ctx.say(T.dragDone, 'good');
          ctx.afterVoice(() => {
            twoFields(
              { q: () => T.wholeQ, la: 'entre', lb: 'et', id: 'pa-whole', area: () => A, scale: 1, form: 'read' },
              () => {
                ctx.say(T.why);
                askChoice(ctx, sh, { q: T.whyQ, id: 'pa-why', list: S.why, key: 'cote', form: 'explain' }, () => {
                  ctx.say(T.whyOk, 'good');
                  ctx.afterVoice(next, 500);
                });
              },
            );
          }, 300);
          return;
        }
        ctx.say(fitOf(c10, A, U) === 'over' ? T.over : T.short);
      };
    };

    // ── DIRE: what the side is; then its name ──
    const dire = (next) => {
      ctx.say(T.dire);
      askChoice(
        ctx,
        sh,
        { q: T.direQ, id: 'pa-dire', list: S.dire, key: 'cote', form: 'explain', nums: () => ({ a: 28, area: 28 }) },
        () => {
          ctx.say(T.named, 'good');
          ctx.afterVoice(next, 600);
        },
      );
    };

    // the club's calculator, beside the lattice: √28 as it shows it (four decimals, cut)
    const calc = (on) => {
      $('[data-ss-note]').innerHTML = on
        ? `<g transform="translate(640 250)" data-ss-calc><rect width="250" height="150" rx="18" fill="#2b3550" stroke="${INK}" stroke-width="3"/><rect x="16" y="16" width="218" height="54" rx="8" fill="#cfe8d8"/>
          <text x="220" y="54" text-anchor="end" class="ss-lcd">${rootSvg(28)} = ${S.calc}</text>
          ${[0, 1, 2, 3].map((k) => `<rect x="${22 + k * 54}" y="86" width="44" height="22" rx="6" fill="#4a5677"/><rect x="${22 + k * 54}" y="116" width="44" height="22" rx="6" fill="#4a5677"/>`).join('')}</g>`
        : '';
    };

    // ── THE LOUPE: the band from 5 to 6 m, by tenths; then the two tenths typed; then the calculator ──
    const loupe = (next) => {
      st.loupe = true;
      st.c10 = 50;
      st.live = true;
      paint();
      ctx.say(T.loupe);
      sh.setDock(question(ctx, T.loupeQ, T.howtoB));
      const seen = new Set();
      onRelease = (c10) => {
        seen.add(c10);
        if (seen.has(52) && seen.has(53)) {
          st.live = false;
          onRelease = () => {};
          paint();
          ctx.sfx.great();
          ctx.say(T.loupeDone, 'good');
          ctx.afterVoice(() => {
            twoFields(
              {
                q: () => T.tenthQ,
                small: T.tenthSmall,
                la: 'entre',
                lb: 'et',
                id: 'pa-dec',
                area: () => 28,
                scale: 10,
                form: 'read',
              },
              () => {
                st.loupe = false;
                st.c10 = 53;
                paint();
                calc(true);
                goals(3);
                ctx.say(T.calc);
                ctx.afterVoice(() => {
                  calc(false);
                  next();
                }, 1200);
              },
            );
          }, 300);
          return;
        }
        const fit = fitOf(c10, st.fabric, L);
        ctx.say(fit === 'over' ? T.overTenth : fit === 'short' ? T.shortTenth : T.vAlmost);
      };
    };

    // ── VARIER: Hugo's frame (the reverse), the trap ──
    const reverse = (next) => {
      st.fabric = null;
      st.c10 = 55;
      st.ask = true;
      st.rev = true;
      paint();
      ctx.say(T.reverse);
      askNumber(
        ctx,
        sh,
        {
          q: T.reverseQ,
          label: 'Aire du cadre de Hugo',
          unit: 'm²',
          id: 'pa-rev',
          right: (v) => v === 30.25,
          wrong: (v) =>
            v === 11
              ? { say: T.rev11, family: 'half', nums: { side: 5.5 } }
              : v === 22
                ? { say: T.rev22, family: 'perimeter', nums: { a: 22 } }
                : v === 25
                  ? { say: T.rev25 }
                  : { say: T.revOther(fr(v)) },
          key: 'cote',
          form: 'reverse',
          ev: ['cote', 30.25, 100],
        },
        () => {
          st.ask = false;
          paint();
          ctx.say(T.revOk, 'good');
          ctx.afterVoice(next, 500);
        },
      );
    };
    const trap = (next) => {
      st.shape = 'rect';
      st.rev = false;
      st.fabric = null;
      paint();
      ctx.say(T.trap);
      askChoice(ctx, sh, { q: T.trapQ, id: 'pa-trap', list: S.trap, key: 'cote', form: 'decide' }, () => {
        ctx.say(T.trapOk, 'good');
        ctx.afterVoice(() => {
          st.shape = 'square';
          next();
        }, 500);
      });
    };
    // ── ÉCRIRE: the brevet copy opens by itself, then the window ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('cote', 'write');
        ctx.windowOf('cote', () => ctx.finish());
      });
    };

    paint();
    beats([prevoir, vivre, dire, loupe, reverse, trap, ecrire]).start();
  },
};
