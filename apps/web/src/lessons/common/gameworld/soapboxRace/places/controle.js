/**
 * « La course de caisses à savon » — place 2, « Le contrôle » (P2: compare the two RATIOS to prove a parallel). The
 * control tent at the top of the côte: the inspection bench on the left (3,6 px/cm), the sheet « Fiche de contrôle »
 * pinned top right with its two stamps, the test ramp along the bottom (24 m, 36 px a metre, the bales at 1,5 m).
 * VIVRE: the chalk gauge laid on a plank cuts its rear half in n equal parts (n typed, or the dial slid) — on the
 * Banane the front wheel falls on mark 7 of 11 on BOTH planks; on the Requin, never on the blue one; a stamp carried on
 * the sheet, « Lâcher »: the cart rolls straight or curves into the bales. Then the quotients typed (the Fusée, the
 * Hérisson). DIRE, PRÉVOIR (two quotients typed, the cart released; a new cart after a miss), VARIER (the Grillon's
 * loose wheel, its distance typed; the Tortue's rounded « 0,68 et 0,68 »; Tiago's differences), ÉCRIRE, the window.
 */
import {
  RAMP,
  cartFrom,
  cartSvg,
  gaugeAt,
  intoBales,
  plankPx,
  rampSvg,
  round,
  tentDecor,
  texN,
  turnOf,
  who,
  zeroSvg,
  driftAt,
} from '../field';
import { askChoice, askEstimate, askNumber, beats, carry, clearVerdict, scene, showGesture, slide } from './common';

const V = { ox: 320, oy: 250, k: 3.6 };
const SHEET = { x: 640, y: 70, w: 290, h: 160 };
const STAMPS = { bon: [705, 290], regler: [875, 290] };
const GAUGE_HOME = [780, 372];
const DIAL = { x0: 650, x1: 930, y: 470 };
const dialX = (n) => round(DIAL.x0 + ((DIAL.x1 - DIAL.x0) * (n - 2)) / 10, 1);
const fr = (v, d = 4) => String(round(v, d)).replace('.', ',');
/** Is HIS quotient the exact one, written to the decimals he chose (two at least)? PURE. */
export const quotientFits = (v, a, b) => {
  const q = a / b;
  if (Math.abs(v - q) < 1e-9) return true;
  const d = (String(v).split('.')[1] ?? '').length;
  return d >= 2 && Math.abs(v - q) <= 0.5 * 10 ** -d + 1e-12;
};

export default {
  enter(ctx) {
    const T = ctx.story.talk.controle;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: tentDecor() });
    const { sh } = sc;
    const st = {
      name: '',
      c: null, // the cart on the bench (field.cartFrom)
      gauge: null, // { plank, n } | null
      gaugeLive: false,
      stamp: null,
      stampsLive: false,
      written: '',
      shown: 0, // metres rolled on the ramp
      ghost: null,
      formula: '',
      who: ['Mme Carvalho', 560],
      seen: {},
    };
    sh.view.ksState = () => ({
      name: st.name,
      gauge: st.gauge && { ...st.gauge },
      gaugeLive: st.gaugeLive,
      stamp: st.stamp,
      stampsLive: st.stampsLive,
      shown: st.shown,
    });

    const lengths = (c) => [
      ['red', c.tM, `${fr(-c.tM)} cm`],
      ['red', c.OB, `${fr(c.OB)} cm`],
      ['blue', c.tN, `${fr(-c.tN)} cm`],
      ['blue', c.OC, `${fr(c.OC)} cm`],
    ];
    const gaugeSvg = () => {
      if (!st.gauge) return '';
      const { plank, n } = st.gauge;
      const c = st.c;
      const end = plank === 'red' ? c.OB : c.OC;
      const front = plank === 'red' ? -c.tM : -c.tN;
      const u = plank === 'red' ? c.uR : c.uB;
      const nrm = [-u[1], u[0]];
      let s = '';
      for (let i = -n; i <= n; i += 1) {
        const t = (end * i) / n;
        if (t < -front - end / n) continue;
        const p = plankPx(V, c, plank, t);
        const L = i === 0 || i === n ? 16 : 11;
        s += `<line class="ks-mark" x1="${round(p[0] - nrm[0] * L)}" y1="${round(p[1] - nrm[1] * L)}" x2="${round(p[0] + nrm[0] * L)}" y2="${round(p[1] + nrm[1] * L)}"/>`;
        if (i < 0 && Math.abs(i) % 1 === 0 && n <= 12 && -i <= 12)
          s += `<text class="ks-mark__n" x="${round(p[0] + nrm[0] * 24)}" y="${round(p[1] + nrm[1] * 24 + 5)}" text-anchor="middle">${-i}</text>`;
      }
      const g = gaugeAt(front, end, n);
      const w = plankPx(V, c, plank, -front);
      s += `<circle class="ks-land ${g.on ? 'is-on' : 'is-off'}" cx="${w[0]}" cy="${w[1]}" r="17"/>`;
      return `<g class="ks-gauge">${s}</g>`;
    };
    const stampSvg = (id, [x, y], cls = '') =>
      `<g class="ks-stamp ks-stamp--${id} ${cls}" data-ks-piece="stamp-${id}"><rect x="${x - 82}" y="${y - 24}" width="164" height="48" rx="10"/><text x="${x}" y="${y + 6}" text-anchor="middle">${id === 'bon' ? 'BON POUR LA COURSE' : 'À RÉGLER'}</text></g>`;
    const paint = () => {
      let things = '';
      let pieces = '';
      if (st.c) {
        things += cartSvg(st.c, V, {
          front: 10,
          axles: st.shown > 0,
          labels: lengths(st.c),
        });
        things += gaugeSvg();
      }
      things += `<g transform="translate(40 500)"><line x1="0" y1="0" x2="${20 * V.k}" y2="0" stroke="#16203d" stroke-width="3"/><text class="ks-tick" x="${10 * V.k}" y="-6" text-anchor="middle">20 cm</text></g>`;
      // the sheet and what is written on it
      things += `<g class="ks-sheet" data-ks-sheet><rect x="${SHEET.x}" y="${SHEET.y}" width="${SHEET.w}" height="${SHEET.h}" rx="8"/><text class="ks-sheet__t" x="${SHEET.x + 14}" y="${SHEET.y + 28}">Fiche de contrôle · ${st.name}</text>${st.written ? `<text class="ks-sheet__w" x="${SHEET.x + 14}" y="${SHEET.y + 62}">${st.written}</text>` : ''}${st.stamp ? `<g class="ks-stamp ks-stamp--${st.stamp} is-on" transform="rotate(-6 ${SHEET.x + 145} ${SHEET.y + 112})">${stampSvg(st.stamp, [SHEET.x + 145, SHEET.y + 112]).replace(/data-ks-piece="[^"]*"/, '')}</g>` : ''}</g>`;
      if (st.stampsLive) for (const id of ['bon', 'regler']) pieces += stampSvg(id, STAMPS[id]);
      // the gauge on the bench, the dial of its parts
      if (st.gaugeLive) {
        if (!st.gauge)
          pieces += `<g class="ks-gaugebox" data-ks-piece="gauge"><rect x="${GAUGE_HOME[0] - 90}" y="${GAUGE_HOME[1] - 26}" width="180" height="52" rx="12"/><text x="${GAUGE_HOME[0]}" y="${GAUGE_HOME[1] + 7}" text-anchor="middle">jauge de craie</text></g>`;
        const n = st.gauge?.n ?? 2;
        things += `<g class="ks-dial"><line x1="${DIAL.x0}" y1="${DIAL.y}" x2="${DIAL.x1}" y2="${DIAL.y}"/>${Array.from({ length: 11 }, (_, i) => `<text class="ks-tick" x="${dialX(i + 2)}" y="${DIAL.y + 30}" text-anchor="middle">${i + 2}</text>`).join('')}<circle class="ks-dial__knob" cx="${dialX(n)}" cy="${DIAL.y}" r="20" data-ks-handle="dial"/><text class="ks-caption ks-caption--small" x="${DIAL.x0}" y="${DIAL.y - 28}">parts : ${n}</text></g>`;
      }
      things += rampSvg({ c: st.ramp, shown: st.shown, ghost: st.ghost, side: st.side ?? 1 });
      const [name, x] = st.who;
      things += who(name, x, 510, 0.6) + zeroSvg(600, 530, 0.62);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula.replace(/\$ \$/g, '$\u2003\u2003$'), 480, 30, 'ks-formula');
    };
    const setCart = (name, L) => {
      st.name = name;
      st.c = cartFrom(L);
      st.ramp = null;
      st.shown = 0;
      st.stamp = null;
      st.gauge = null;
      st.written = '';
      st.seen = {};
    };

    // ── the gauge and the stamps: carried; the dial: slid; a number of parts: typed ──
    let onStamp = null;
    let onParts = null;
    const setParts = (n) => {
      if (!st.gauge) return;
      st.gauge.n = n;
      paint();
      onParts?.();
    };
    carry(ctx, sc, {
      radius: 110,
      piece: (id) => {
        if (id === 'gauge' && st.gaugeLive && !st.gauge)
          return {
            at: GAUGE_HOME,
            svg: (x, y) =>
              `<g class="ks-gaugebox is-held"><rect x="${x - 90}" y="${y - 26}" width="180" height="52" rx="12"/><text x="${x}" y="${y + 7}" text-anchor="middle">jauge de craie</text></g>`,
          };
        if (id.startsWith('stamp-') && st.stampsLive) {
          const k = id.slice(6);
          return { at: STAMPS[k], svg: (x, y) => stampSvg(k, [x, y], 'is-held') };
        }
        return null;
      },
      targets: (id) =>
        id === 'gauge'
          ? ['red', 'blue'].map((plank) => ({
              c: plankPx(V, st.c, plank, (plank === 'red' ? st.c.OB : st.c.OC) / 2),
              plank,
            }))
          : [{ c: [SHEET.x + SHEET.w / 2, SHEET.y + SHEET.h / 2] }],
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'gauge') {
          st.gauge = { plank: slot.plank, n: 2 };
          ctx.sfx.tap?.();
          paint();
          onParts?.();
          return true;
        }
        st.stamp = id.slice(6);
        ctx.sfx.tap?.();
        paint();
        onStamp?.();
        return true;
      },
      click: (id) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id === 'gauge') {
          st.gauge = { plank: st.gauge?.plank === 'red' ? 'blue' : 'red', n: 2 };
          paint();
          onParts?.();
          return;
        }
        if (id.startsWith('stamp-')) {
          st.stamp = id.slice(6);
          paint();
          onStamp?.();
        }
      },
    });
    tapPlank();
    function tapPlank() {
      // a tap on a plank moves the gauge laid on the bench to that plank
      ctx.on(sh.svg, 'click', (e) => {
        const g = e.target.closest?.('[data-ks-plank]');
        if (!g || !st.gauge || !st.gaugeLive) return;
        ctx.touch?.();
        st.gauge = { plank: g.dataset.ksPlank, n: st.gauge.n };
        paint();
        onParts?.();
      });
    }
    slide(ctx, sc, {
      live: (id) => id === 'dial' && st.gaugeLive && Boolean(st.gauge),
      zone: (at) =>
        st.gaugeLive && st.gauge && at[0] > DIAL.x0 - 24 && at[0] < DIAL.x1 + 24 && Math.abs(at[1] - DIAL.y) < 30
          ? 'dial'
          : null,
      move: (id, at) => {
        const n = Math.max(2, Math.min(12, Math.round(2 + ((at[0] - DIAL.x0) / (DIAL.x1 - DIAL.x0)) * 10)));
        if (n !== st.gauge.n) {
          ctx.sfx.tap?.();
          setParts(n);
        }
      },
    });
    /** The dock: the question, the field of the parts (typed), and what else the beat needs. */
    const partsDock = (q, small, ...more) => {
      const f = ctx.field(T.gaugeField, '', 'co-parts');
      showGesture(ctx, sh, q, small);
      sh.dock.append(f.node, ...more);
      const take = () => {
        const v = f.value();
        if (v === null || !Number.isInteger(v) || v < 2 || v > 12) return;
        setParts(v);
      };
      ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && take());
      ctx.on(f.input, 'change', take);
      return f;
    };
    /** Release the cart on the ramp: it rolls its 24 m (or into the bales), then `done(turn)`. */
    const release = (done) => {
      const t = turnOf(st.c);
      st.ramp = st.c;
      st.side = t.P && t.P[0] > 0 ? 1 : -1;
      st.shown = 0;
      ctx.sfx.whoosh?.();
      for (let i = 1; i <= 24; i += 1)
        ctx.later(() => {
          st.shown = (RAMP.m * i) / 24;
          paint();
          if (i === 24) {
            if (intoBales(st.c)) ctx.sfx.bad();
            done(t);
          }
        }, i * 60);
    };
    /** Stamp, then « Lâcher »: the stamp must say what the cart does. → then() once it does. */
    const stampAndRelease = (then, { afterBad } = {}) => {
      st.stampsLive = true;
      paint();
      showGesture(ctx, sh, T.stampQ, T.stampHow);
      const go = ctx.button(T.releaseBtn, 'co-release', 'k2-btn--go');
      go.disabled = !st.stamp;
      sh.dock.append(go);
      let first = true;
      onStamp = () => {
        go.disabled = false;
      };
      go.onclick = () => {
        ctx.touch?.();
        clearVerdict(ctx);
        go.disabled = true;
        st.stampsLive = false;
        paint();
        release((t) => {
          const straight = t.straight;
          ctx.say(straight ? T.straight : T.bales(driftAt(st.c, RAMP.m)), straight ? 'good' : '');
          ctx.afterVoice(() => {
            const ok = (st.stamp === 'bon') === straight;
            if (ok) {
              if (first) ctx.learn.ok(KEY, 'live');
              ctx.sfx.good();
              ctx.say(T.stampOk, 'good');
              onStamp = null;
              ctx.afterVoice(then, 600);
              return;
            }
            first = false;
            ctx.sfx.bad();
            ctx.learn.miss(straight ? 'difference' : 'presque', {});
            ctx.say(st.stamp === 'bon' ? T.stampBon : T.stampRegler, 'bad');
            afterBad?.();
            st.ghost = st.c;
            st.stampsLive = true;
            paint();
            ctx.afterVoice(() => {
              go.disabled = false;
            }, 300);
          }, 300);
        });
      };
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalBanane, done: k > 0 },
          { text: T.goalQuotients, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: the Banane and the Requin — the chalk gauge, the stamp, the ramp ──
    const live1 = (next) => {
      const B = S.banane;
      setCart('la Banane', B);
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.carvalho);
        st.gaugeLive = true;
        paint();
        partsDock(T.gaugeQ, T.gaugeHow);
        let blueAsked = false;
        onParts = () => {
          const { plank, n } = st.gauge;
          const c = st.c;
          const g = gaugeAt(plank === 'red' ? -c.tM : -c.tN, plank === 'red' ? c.OB : c.OC, n);
          if (g.on) st.seen[plank] = n;
          if (st.seen.red && st.seen.red === st.seen.blue) {
            onParts = null;
            st.formula = `$\\dfrac{${B.OM}}{${B.OB}} = \\dfrac{${B.mark}}{${B.n}}$ $\\dfrac{${B.ON}}{${B.OC}} = \\dfrac{${B.mark}}{${B.n}}$`;
            paint();
            ctx.say(T.bananeBoth, 'good');
            ctx.afterVoice(() => {
              st.gaugeLive = false;
              paint();
              stampAndRelease(requin);
            }, 500);
            return;
          }
          if (st.seen.red && !blueAsked && plank === 'red') {
            blueAsked = true;
            ctx.say(T.bananeBlue);
            return;
          }
          ctx.say(g.on ? T.gaugeOn(n, g.mark) : T.gaugeOff(n, g.at));
        };
      }, 300);
      const requin = () => {
        const R = S.requin;
        st.ghost = null;
        setCart('le Requin', R);
        st.gaugeLive = true;
        paint();
        ctx.say(T.requin);
        ctx.afterVoice(() => {
          st.formula = `$\\dfrac{${R.OM}}{${R.OB}} = \\dfrac{${R.mark}}{${R.n}}$ $\\dfrac{${R.ON}}{${R.OC}}$ ?`;
          paint();
          partsDock(T.gaugeQ, T.gaugeHow);
          onParts = () => {
            const { plank, n } = st.gauge;
            const c = st.c;
            const g = gaugeAt(plank === 'red' ? -c.tM : -c.tN, plank === 'red' ? c.OB : c.OC, n);
            ctx.say(g.on ? T.gaugeOn(n, g.mark) : T.gaugeOff(n, g.at));
          };
          // the stamps are there at once: he may judge the Requin whenever he wants
          const go = () => {
            onParts = null;
            st.gaugeLive = false;
            stampAndRelease(
              () => {
                ctx.say(T.requinAside);
                ctx.afterVoice(() => {
                  goals(1);
                  next();
                }, 500);
              },
              { afterBad: () => ctx.later(() => ctx.say(T.requinBlue, 'bad'), 50) },
            );
          };
          const b = ctx.button('J’ai assez mesuré ▸', 'co-enough', 'k2-btn--go');
          sh.dock.append(b);
          b.onclick = () => {
            ctx.touch?.();
            go();
          };
        }, 300);
      };
    };

    /** A quotient typed: judged on HIS division, his value kept. → done(v). */
    const quotient = (a, b, id, done, { ev = true } = {}) =>
      askNumber(
        ctx,
        sh,
        {
          q: T.quotQ(a, b),
          small: T.quotSmall,
          id,
          key: KEY,
          form: 'calc',
          ev: ev ? [KEY, round(a / b, 6)] : null,
          judge: (v) =>
            quotientFits(v, a, b)
              ? true
              : { say: T.quotNo(a, b, v), ...(quotientFits(v, b, a) ? { family: 'inverse' } : {}) },
        },
        (v) => done(v),
      );

    // ── VIVRE 2: the quotients — the Fusée, the Hérisson ──
    const live2 = (next) => {
      const cartQuotients = (name, L, say, then) => {
        st.ghost = null;
        setCart(name, L);
        st.formula = '';
        paint();
        ctx.say(say);
        ctx.afterVoice(
          () =>
            quotient(L.OM, L.OB, `co-q-${name}-1`, (x) =>
              quotient(L.ON, L.OC, `co-q-${name}-2`, (y) => {
                const sameQ = Math.abs(L.OM * L.OC - L.OB * L.ON) < 1e-9;
                st.formula = `$\\dfrac{${texN(L.OM)}}{${L.OB}} ${sameQ ? '=' : '\\neq'} \\dfrac{${texN(L.ON)}}{${L.OC}}$`;
                paint();
                ctx.say(sameQ ? T.quotSame : T.quotDiff(x, y));
                ctx.afterVoice(() => stampAndRelease(then), 400);
              }),
            ),
          300,
        );
      };
      ctx.say(T.quotients);
      ctx.afterVoice(
        () =>
          cartQuotients('la Fusée', S.fusee, T.fusee, () =>
            cartQuotients('le Hérisson', S.herisson, T.herisson, () => {
              goals(2);
              ctx.say(T.rule1);
              ctx.afterVoice(() => {
                ctx.say(T.rule2);
                ctx.afterVoice(next, 600);
              }, 400);
            }),
          ),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      askChoice(ctx, sh, { q: T.dire1Q, id: 'co-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.dire2Q, id: 'co-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
              ctx.say(T.named2, 'good');
              ctx.afterVoice(next, 700);
            }),
          500,
        );
      });
    };

    // ── PRÉVOIR: by eye, then two quotients typed, then the cart released; a new cart after a miss ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const p = S.predict[k % S.predict.length];
        st.ghost = null;
        setCart(`la caisse ${k + 1}`, p);
        st.formula = `$\\dfrac{${texN(p.OM)}}{${p.OB}}$ et $\\dfrac{${texN(p.ON)}}{${p.OC}}$`;
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `co-est-${k}` }, (pick) =>
          quotient(
            p.OM,
            p.OB,
            `co-pq-${k}-1`,
            () =>
              quotient(
                p.ON,
                p.OC,
                `co-pq-${k}-2`,
                () => {
                  sh.setDock();
                  release((t) => {
                    const right = (pick === 'oui') === t.straight;
                    ctx.evidence(true, KEY, t.straight ? 1 : 0, pick === 'oui' ? 1 : 0);
                    if (right) {
                      ctx.sfx.good();
                      ctx.say(T.predOk, 'good');
                      ctx.afterVoice(why, 700);
                      return;
                    }
                    ctx.learn.miss('presque', {});
                    ctx.say(T.predNo, 'bad');
                    ctx.afterVoice(() => {
                      k += 1;
                      deal();
                    }, 1400);
                  });
                },
                { ev: false },
              ),
            { ev: false },
          ),
        );
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'co-why', list: S.why, key: KEY, form: 'predict' }, () => {
          ctx.say(T.whyOk, 'good');
          ctx.afterVoice(next, 700);
        });
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — the Grillon's loose wheel ──
    const grillon = (next) => {
      const G = S.grillon;
      st.ghost = null;
      setCart('le Grillon', { ...G, ON: 20 });
      st.formula = `$\\dfrac{${texN(G.OM)}}{${G.OB}} = \\dfrac{ON}{${G.OC}}$`;
      paint();
      ctx.say(T.grillon);
      const right = round((G.OM * G.OC) / G.OB, 6);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.grillonQ,
              small: T.grillonSmall,
              id: 'co-grillon',
              unit: 'cm',
              key: KEY,
              form: 'reverse',
              ev: [KEY, right],
              judge: (v) => {
                if (v <= 0 || v >= 100) return { say: 'Il faut une distance de 0 à 100 cm.' };
                st.c = cartFrom({ ...G, ON: v });
                paint();
                release(() => {});
                if (Math.abs(v - right) < 1e-9) return true;
                if (Math.abs(v - G.inverse) < 0.01) return { say: T.grillonInverse, family: 'inverse' };
                if (Math.abs(v - G.difference) < 1e-9) return { say: T.grillonDiff, family: 'difference' };
                return { say: T.grillonNo(v) };
              },
            },
            () =>
              ctx.later(() => {
                st.formula = `$ON = \\dfrac{${texN(G.OM)} \\times ${G.OC}}{${G.OB}} = ${texN(right)}$`;
                paint();
                ctx.say(T.grillonOk, 'good');
                ctx.afterVoice(next, 700);
              }, 1600),
          ),
        300,
      );
    };

    // ── VARIER: the trap — the Tortue's « 0,68 et 0,68 » ──
    const tortue = (next) => {
      const Tt = S.tortue;
      st.ghost = null;
      setCart('la Tortue', Tt);
      st.written = '0,68 et 0,68 : BON';
      st.formula = `$\\dfrac{${texN(Tt.OM)}}{${Tt.OB}} \\approx 0{,}68$ $\\dfrac{${texN(Tt.ON)}}{${Tt.OC}} \\approx 0{,}68$`;
      paint();
      ctx.say(T.tortue);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.tortueQ, id: 'co-tortue', list: S.tortueList, key: KEY, form: 'trap' }, () => {
            sh.setDock();
            release(() => {
              ctx.say(T.tortueRun);
              ctx.afterVoice(() => {
                ctx.say(T.tortueCard);
                const cross = (a, b, id, done) =>
                  askNumber(
                    ctx,
                    sh,
                    {
                      q: T.crossQ(a, b),
                      small: T.crossSmall,
                      id,
                      key: KEY,
                      form: 'calc',
                      judge: (v) => (Math.abs(v - a * b) < 1e-6 ? true : { say: T.crossNo(v), family: 'arrondi' }),
                    },
                    done,
                  );
                ctx.afterVoice(
                  () =>
                    cross(Tt.OM, Tt.OC, 'co-cross-1', () =>
                      cross(Tt.OB, Tt.ON, 'co-cross-2', () => {
                        st.formula = `$${texN(Tt.OM)} \\times ${Tt.OC} = ${texN(Tt.OM * Tt.OC)}$ $${Tt.OB} \\times ${texN(Tt.ON)} = ${texN(Tt.OB * Tt.ON)}$`;
                        paint();
                        ctx.say(T.crossOk, 'good');
                        ctx.afterVoice(next, 700);
                      }),
                    ),
                  300,
                );
              }, 300);
            });
          }),
        300,
      );
    };

    // ── VARIER: Tiago's differences on the Banane ──
    const tiago = (next) => {
      const B = S.banane;
      st.ghost = null;
      setCart('la Banane', B);
      st.written = `${B.OB} − ${B.OM} = ${B.OB - B.OM} ; ${B.OC} − ${B.ON} = ${B.OC - B.ON} : À RÉGLER`;
      st.who = ['Tiago', 560];
      st.formula = `$${B.OB} - ${B.OM} = ${B.OB - B.OM}$ $${B.OC} - ${B.ON} = ${B.OC - B.ON}$`;
      paint();
      ctx.say(T.tiago);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.tiagoQ, id: 'co-tiago', list: S.tiagoList, key: KEY, form: 'trap' }, () => {
            ctx.say(T.tiagoOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, grillon, tortue, tiago, ecrire]).start();
  },
};
