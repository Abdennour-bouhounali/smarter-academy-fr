/**
 * « La fête foraine » — place 2, « Le camion-grue » (P2, image-figure: the image of a whole figure — where it lands AND
 * how it is turned). VIVRE 1: he turns the jib by its tip; the carousel's crate turns WITH it, each corner on its own
 * circle, its door side too, and settles on its chalk outline at 90° ↻. VIVRE 2: the plywood template of the cotton
 * candy stand, carried, turned with its ⟳ handle (15° snaps), flipped if he wants (⤒), laid where the stand will land;
 * « Tourner la grue » runs the real stand onto it, or not (HIS template stays: slid, flipped, the other sens, another
 * angle, another place — told by HIS numbers); then three chalk crosses, the images of three corners, are enough.
 * VIVRE 3: the booth turned 60° ↻, off the grid's nodes (the template's magnet). DIRE, PRÉVOIR (a stand dealt; a miss:
 * a new one), VARIER (the angle read back from the churros' pallet, the nacelle that hangs straight, Jules's template
 * turned about its own corner), ÉCRIRE. Design: docs/reports/DESIGN_2D_ROTATION.md « Place 2 ».
 */
import {
  ARROW,
  PARK,
  angleOf,
  arcSvg,
  craneSvg,
  crossSvg,
  dist,
  grueDecor,
  inPark,
  label,
  node,
  norm180,
  parkM,
  parkPx,
  polar,
  reading,
  rot,
  rotPoly,
  signed,
  templateOf,
  templateVerdict,
  who,
  zeroSvg,
} from '../field';
import { askAngle, askChoice, askEstimate, beats, clearVerdict, dock, glideValue, handle, scene } from './common';

const pts = (poly) => poly.map((p) => parkPx(p).join(',')).join(' ');
const centroid = (poly) => [
  poly.reduce((s, p) => s + p[0], 0) / poly.length,
  poly.reduce((s, p) => s + p[1], 0) / poly.length,
];
export default {
  enter(ctx) {
    const T = ctx.story.talk.grue;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: grueDecor() });
    const { sh } = sc;
    const st = {
      phase: 'intro',
      jib: 40, // the jib's angle
      jibLive: false,
      load: null, // { poly (on its pallet), t (its turn now), names }
      pallet: null, // a footprint drawn dashed (where a stand stood / stands)
      outline: null, // the chalk outline waiting
      traces: [], // corners' arcs: { r, a0, d }
      tpl: null, // { poly, pin, pose { p, a, f }, live, cls, name }
      jules: null, // Jules's template (a polygon)
      sel: false, // the template touched: the next node tapped takes its pin
      crosses: [], // { p, his }
      chalk: false,
      ghost: null, // a polygon drawn as HIS (the reverse: his angle)
      people: [],
      photo: false,
      ring: null, // { a, to } the turret's ring reads the jib from `a`
      formula: '',
    };
    sh.view.ffState = () => ({
      phase: st.phase,
      jib: st.jib,
      tpl: st.tpl ? { p: st.tpl.pose.p, a: st.tpl.pose.a, f: st.tpl.pose.f, at: tplPoly() } : null,
      load: st.load ? rotPoly(st.load.poly, st.load.t) : null,
      crosses: st.crosses.map((c) => c.p),
      chalk: st.chalk,
    });
    const tplPoly = () => (st.tpl ? templateOf(st.tpl.poly, st.tpl.pin, st.tpl.pose) : null);

    const paint = () => {
      let things = '';
      if (st.pallet) things += `<polygon points="${pts(st.pallet)}" class="ff-pallet"/>`;
      if (st.outline) things += `<polygon points="${pts(st.outline)}" class="ff-outline"/>`;
      st.traces.forEach((t) => {
        things += arcSvg(PARK.x, PARK.y, t.r * PARK.k, t.a0, t.d, 'ff-trace', false);
      });
      const jibO = { live: st.jibLive, len: Math.max(3, st.jibLen ?? 6) };
      things += craneSvg(st.jib, { ...jibO, part: 'truck' });
      if (st.ring) {
        const [ox, oy] = parkPx([0, 0]);
        things += arcSvg(ox, oy, 42, st.ring.a, st.jib - st.ring.a, 'ff-ring-arc');
      }
      if (st.jules)
        things += `<polygon points="${pts(st.jules)}" class="ff-tpl is-jules"/>${label(...parkPx(centroid(st.jules)), 'Jules', 'ff-caption ff-caption--halo')}`;
      if (st.load) {
        const P = rotPoly(st.load.poly, st.load.t);
        things += `<polygon points="${pts(P)}" class="ff-stand" data-ff-stand/><line x1="${parkPx(P[0])[0]}" y1="${parkPx(P[0])[1]}" x2="${parkPx(P[1])[0]}" y2="${parkPx(P[1])[1]}" class="ff-stand-counter"/>`;
        if (st.load.names)
          P.forEach((p, i) => (things += label(parkPx(p)[0], parkPx(p)[1] - 10, st.load.names[i], 'ff-corner')));
      }
      if (st.ghost) things += `<polygon points="${pts(st.ghost)}" class="ff-tpl is-his"/>`;
      things += craneSvg(st.jib, { ...jibO, part: 'jib' });
      st.crosses.forEach((c) => {
        things += crossSvg(c.p, c.his ? 'ff-chalk is-his' : 'ff-chalk');
      });
      if (st.photo) things += photoSvg();
      things += zeroSvg(50, 708, 0.72);
      st.people.forEach((p, i) => {
        things += who(p, 120 + i * 62, 708, 0.6);
      });
      sc.set('things', things);
      let pieces = '';
      if (st.tpl) {
        const P = tplPoly();
        const live = st.tpl.live;
        pieces += `<polygon points="${pts(P)}" class="ff-tpl is-his${st.sel ? ' is-sel' : ''}" data-ff-handle="tpl"/><line x1="${parkPx(P[0])[0]}" y1="${parkPx(P[0])[1]}" x2="${parkPx(P[1])[0]}" y2="${parkPx(P[1])[1]}" class="ff-tpl-counter"/>`;
        const [px, py] = parkPx(st.tpl.pose.p);
        pieces += `<circle cx="${px}" cy="${py}" r="6" class="ff-pin"/>`;
        if (live) {
          const [hx, hy] = parkPx(centroid(P));
          pieces += `<g class="ff-handle is-live" data-ff-handle="spin" transform="translate(${hx} ${hy})"><circle r="26" class="ff-hit"/><circle r="17" class="ff-grip"/><text y="7" text-anchor="middle" class="ff-spin-t">⟳</text></g>`;
        }
      }
      if (st.sel || st.chalk) pieces += nodesSvg();
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 30, 'ff-formula');
      if (st.ring) {
        const { alpha, sens } = reading(st.jib - st.ring.a);
        sc.plate(
          'ring',
          alpha ? `$${alpha}^\\circ$ ${ARROW[sens]}` : '$0^\\circ$',
          PARK.x - 70,
          PARK.y - 56,
          'ff-ring-read',
        );
      } else sc.plate('ring', '', 0, 0);
    };
    const nodesSvg = () => {
      let s = '<g class="ff-nodes">';
      for (let x = Math.ceil(PARK.x0); x <= PARK.x1; x += 1)
        for (let y = Math.ceil(PARK.y0); y <= PARK.y1; y += 1) {
          const [px, py] = parkPx([x, y]);
          s += `<circle cx="${px}" cy="${py}" r="13" class="ff-node" data-ff-node="${x},${y}"/>`;
        }
      return `${s}</g>`;
    };
    /** Maëlle's photo (the trap): the little wheel's nacelle at the bottom, then at the top — and the true image. */
    const photoSvg = () => {
      const c = [790, 200];
      const r = 92;
      let s = `<g class="ff-photo"><rect x="${c[0] - 150}" y="${c[1] - 150}" width="300" height="310" rx="14" class="ff-photo-card"/><circle cx="${c[0]}" cy="${c[1]}" r="${r}" class="ff-rim"/>`;
      const box = (x, y, cls, flip) =>
        `<g transform="translate(${x} ${y})${flip ? ' rotate(180)' : ''}" class="${cls}"><line x1="0" y1="0" x2="0" y2="8"/><rect x="-18" y="8" width="36" height="18" rx="5"/><path d="M-20 8h40" class="ff-roof"/></g>`;
      s += box(c[0], c[1] + r, 'ff-nacelle is-green');
      s += box(c[0], c[1] - r, 'ff-nacelle is-green');
      s += box(c[0] + 56, c[1] - r, 'ff-ghost-n', true);
      s += label(c[0] + 56, c[1] - r - 34, 'image', 'ff-caption ff-caption--halo');
      return `${s}<circle cx="${c[0]}" cy="${c[1]}" r="7" class="ff-hub"/></g>`;
    };

    // ── the hand: the jib, the template (carried, turned), a node tapped ──
    const jibH = { base: 0, min: -360, max: 360, onMove: null, onEnd: null };
    let drag = null;
    const magnet = { at: null };
    const snapPin = (p) => {
      if (magnet.at && dist(p, magnet.at) < 0.7) return magnet.at;
      const n = node(p);
      return [
        Math.max(Math.ceil(PARK.x0), Math.min(PARK.x1, n[0])),
        Math.max(Math.ceil(PARK.y0), Math.min(Math.floor(PARK.y1), n[1])),
      ];
    };
    handle(ctx, sc, {
      live: (id) => (id === 'jib' && st.jibLive) || ((id === 'tpl' || id === 'spin') && Boolean(st.tpl?.live)),
      // the jib's tip, also where a piece of the load lies over the handle's edge
      zone: (at) => {
        if (!st.jibLive) return null;
        const [tx, ty] = parkPx(polar(Math.max(3, st.jibLen ?? 6), st.jib));
        return Math.hypot(at[0] - tx, at[1] - ty) < 34 ? 'jib' : null;
      },
      move: (id, at) => {
        const m = parkM(at);
        if (id === 'jib') {
          const a = Math.round(angleOf(m) / 5) * 5;
          let d = norm180(a - jibH.base);
          d = Math.max(jibH.min, Math.min(jibH.max, d));
          const jib = jibH.base + d;
          if (jib === st.jib) return;
          if (Math.round(jib) % 15 === 0) ctx.sfx.tap?.();
          st.jib = jib;
          jibH.onMove?.(d);
          paint();
          return;
        }
        const pose = st.tpl.pose;
        if (id === 'tpl') {
          if (!drag) drag = { p0: pose.p, m0: m };
          const p = [drag.p0[0] + m[0] - drag.m0[0], drag.p0[1] + m[1] - drag.m0[1]];
          if (!inPark(p)) return;
          pose.p = p;
          st.sel = false;
          paint();
          return;
        }
        // ⟳: the template turns about its pin, 15° a snap
        const flat = templateOf(st.tpl.poly, st.tpl.pin, { ...pose, a: 0 });
        const a0 = angleOf(centroid(flat), pose.p);
        const a = norm180(Math.round((angleOf(m, pose.p) - a0) / 15) * 15);
        if (a === pose.a) return;
        ctx.sfx.tap?.();
        pose.a = a;
        paint();
      },
      end: (id, _at, moved) => {
        if (id === 'jib') {
          jibH.onEnd?.(norm180(st.jib - jibH.base));
          return;
        }
        if (id === 'tpl') {
          drag = null;
          clearVerdict(ctx);
          if (!moved) {
            st.sel = !st.sel;
            ctx.sfx.tap?.();
            paint();
            return;
          }
          st.tpl.pose.p = snapPin(st.tpl.pose.p);
          ctx.sfx.tap?.();
          paint();
          return;
        }
        clearVerdict(ctx);
      },
      tap: (_at, target) => {
        const n = target?.closest?.('[data-ff-node]')?.dataset.ffNode;
        if (!n) return;
        const p = n.split(',').map(Number);
        if (st.sel && st.tpl?.live) {
          st.tpl.pose.p = snapPin(p);
          st.sel = false;
          ctx.sfx.tap?.();
          clearVerdict(ctx);
          paint();
          return;
        }
        if (st.chalk) st.onChalk?.(p);
      },
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCrate, done: k > 0 },
          { text: T.goalStand, done: k > 1 },
          { text: T.goalBooth, done: k > 2 },
        ],
        ctx.place.name,
      );

    /** The jib turns the load from its pallet by `d` (signed), its corners leaving their arcs; then `done`. */
    const swing = (d, done, { from = 0, arcs = true } = {}) => {
      const poly = st.load.poly;
      const base = st.jib - from;
      ctx.sfx.whoosh?.();
      glideValue(
        ctx,
        from,
        d,
        (t) => {
          st.load.t = t;
          st.jib = base + t;
          if (arcs) st.traces = poly.map((p) => ({ r: dist(p), a0: angleOf(p), d: t }));
          paint();
        },
        () => {
          st.load.t = d;
          st.jib = base + d;
          paint();
          done?.();
        },
        { n: Math.max(8, Math.round(Math.abs(d - from) / 6)), ms: 36 },
      );
    };
    const pointJib = (poly) => {
      const c = centroid(poly);
      st.jib = Math.round(angleOf(c));
      st.jibLen = dist(c);
    };

    /**
     * ONE TEMPLATE CASE: the stand `poly` on its pallet, its template (pin `pin`) beside the truck at `park`, the turn;
     * he lays the template, runs the crane; `ok()` when the stand covers it; `miss(v, back)` otherwise.
     */
    const templateCase = (c, { q, how, ok, miss, extra = [] }) => {
      st.load = { poly: c.poly, t: 0 };
      st.pallet = c.poly;
      st.traces = [];
      st.tpl = { poly: c.poly, pin: c.pin, pose: { p: c.park, a: 0, f: false }, live: true };
      st.sel = false;
      const turn = { alpha: c.alpha, sens: c.sens };
      const d = signed(c.alpha, c.sens);
      magnet.at = rot(c.poly[c.pin], d);
      pointJib(c.poly);
      st.ring = null;
      const flip = ctx.button(T.flipBtn, 'grue-flip');
      flip.onclick = () => {
        if (!st.tpl?.live) return;
        ctx.touch?.();
        ctx.sfx.tap?.();
        clearVerdict(ctx);
        st.tpl.pose.f = !st.tpl.pose.f;
        paint();
      };
      const run = ctx.button(T.runBtn, 'grue-run', 'k2-btn--go');
      let busy = false;
      run.onclick = () => {
        if (busy) return;
        busy = true;
        ctx.touch?.();
        clearVerdict(ctx);
        st.tpl.live = false;
        st.sel = false;
        run.disabled = true;
        const v = templateVerdict(c.poly, c.pin, turn, st.tpl.pose);
        swing(d, () => {
          if (v === 'ok') {
            ctx.sfx.good();
            ok();
            return;
          }
          ctx.sfx.bad();
          const back = (then) =>
            swing(
              0,
              () => {
                st.traces = [];
                busy = false;
                st.tpl.live = true;
                run.disabled = false;
                paint();
                then?.();
              },
              { from: d, arcs: false },
            );
          miss(v, back);
        });
      };
      dock(ctx, sh, q, how, ...extra, flip, run);
      paint();
    };
    const sayMiss = (v, c) => {
      if (v.why === 'flip') ctx.say(T.noFlip, 'bad');
      else if (v.why === 'slid') {
        ctx.say(T.noSlid, 'bad');
        ctx.learn.miss('glisse', {});
      } else if (v.why === 'sens') {
        ctx.say(T.noSens({ sens: v.a > 0 ? 'ccw' : 'cw' }), 'bad');
        ctx.learn.miss('sens', {});
      } else if (v.why === 'place') {
        ctx.say(T.noPlace(Math.abs(v.a), v.d, v.d0), 'bad');
        ctx.learn.miss('centre', {});
      } else ctx.say(T.noAngle(Math.abs(v.a), c.alpha), 'bad');
    };

    // ── VIVRE 1: la caisse du carrousel ──
    const live1 = (next) => {
      st.phase = 'crate';
      const C = S.crate;
      st.load = { poly: C.poly, t: 0, names: ['A', 'B', 'C', 'D', 'E'] };
      st.pallet = C.poly;
      st.outline = rotPoly(C.poly, signed(C.alpha, C.sens));
      pointJib(C.poly);
      st.people = ['M. Ferrand'];
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        ctx.say(T.words);
        ctx.afterVoice(() => {
          goals(0);
          ctx.say(T.crate);
          jibH.base = st.jib;
          jibH.min = -90;
          jibH.max = 0;
          st.jibLive = true;
          st.ring = { a: st.jib };
          paint();
          dock(ctx, sh, T.jibQ, T.jibHow);
          jibH.onMove = (d) => {
            st.load.t = d;
            st.traces = C.poly.map((p) => ({ r: dist(p), a0: angleOf(p), d }));
          };
          jibH.onEnd = (d) => {
            if (d > -90) return;
            st.jibLive = false;
            jibH.onMove = null;
            jibH.onEnd = null;
            ctx.sfx.good();
            st.formula = '$90^\\circ$ ↻';
            st.outline = null;
            sh.setDock();
            paint();
            ctx.say(T.crateOk, 'good');
            ctx.afterVoice(() => {
              ctx.say(T.crateDoor);
              ctx.afterVoice(() => {
                goals(1);
                next();
              }, 600);
            }, 400);
          };
        }, 300);
      }, 300);
    };

    // ── VIVRE 2: le stand de barbe à papa — the template; then three chalk crosses ──
    const live2 = (next) => {
      st.phase = 'stand';
      st.ring = null;
      st.traces = [];
      st.load = null;
      st.pallet = null;
      st.formula = '';
      paint();
      const c = S.stand;
      ctx.say(T.stand);
      ctx.afterVoice(() => {
        ctx.say(T.stand2);
        templateCase(c, {
          q: T.tplQ,
          how: T.tplHow,
          ok: () => {
            st.formula = `$90^\\circ$ ↺`;
            sh.setDock();
            paint();
            ctx.say(T.standOk, 'good');
            ctx.afterVoice(() => chalk(next), 900);
          },
          miss: (v, back) => {
            sayMiss(v, c);
            ctx.afterVoice(() => back(), 1200);
          },
        });
      }, 300);
    };
    const chalk = (next) => {
      st.phase = 'chalk';
      const c = S.stand;
      const image = rotPoly(c.poly, signed(c.alpha, c.sens));
      st.load = { poly: c.poly, t: 0, names: ['1', '2', '3', '4'] };
      st.traces = [];
      st.tpl = null;
      st.people = ['Sofiane', 'Maëlle'];
      pointJib(c.poly);
      paint();
      ctx.say(T.chalk);
      ctx.afterVoice(() => {
        st.chalk = true;
        paint();
        dock(ctx, sh, T.chalkQ, T.chalkHow);
        st.onChalk = (p) => {
          clearVerdict(ctx);
          if (st.crosses.some((x) => !x.his && x.p[0] === p[0] && x.p[1] === p[1])) return;
          st.crosses = st.crosses.filter((x) => !x.his);
          const hit = image.some((q) => dist(q, p) < 0.01);
          if (!hit) {
            ctx.sfx.bad();
            st.crosses.push({ p, his: true });
            paint();
            const r = dist(p);
            const near = c.poly.some((q) => Math.abs(dist(q) - r) < 0.01);
            ctx.say(near ? T.chalkTurn : T.chalkFar(Math.round(r * 10) / 10), 'bad');
            if (near) ctx.learn.miss('sens', {});
            return;
          }
          ctx.sfx.tap?.();
          st.crosses.push({ p });
          paint();
          if (st.crosses.length < 3) return;
          st.chalk = false;
          st.onChalk = null;
          sh.setDock();
          // the world joins them, and the fourth corner falls on the template's
          st.outline = image;
          st.formula = "$A \\mapsto A' \\quad B \\mapsto B' \\quad C \\mapsto C'$";
          paint();
          ctx.sfx.good();
          ctx.say(T.chalkDone, 'good');
          ctx.afterVoice(() => {
            goals(2);
            booth(next);
          }, 900);
        };
      }, 300);
    };
    // ── VIVRE 3: la guérite, 60° ↻ (off the nodes) ──
    const booth = (next) => {
      st.phase = 'booth';
      st.crosses = [];
      st.outline = null;
      st.people = [];
      st.formula = '';
      const c = S.booth;
      paint();
      ctx.say(T.booth);
      ctx.afterVoice(() => {
        templateCase(c, {
          q: T.tplQ,
          how: T.boothHow,
          ok: () => {
            st.formula = '$60^\\circ$ ↻';
            sh.setDock();
            paint();
            ctx.say(T.boothOk, 'good');
            ctx.afterVoice(() => {
              goals(3);
              next();
            }, 900);
          },
          miss: (v, back) => {
            sayMiss(v, c);
            ctx.afterVoice(() => back(), 1200);
          },
        });
      }, 300);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      st.formula = "$A \\mapsto A' \\quad B \\mapsto B'$";
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 'gr-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.formula = "$\\big((AB), (A'B')\\big) = \\alpha$";
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 'gr-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: a stand dealt, by eye then the template; a miss: a new stand ──
    const predict = (next) => {
      st.phase = 'predict';
      let k = 0;
      let first = true;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.tpl = null;
        st.traces = [];
        st.load = { poly: c.poly, t: 0 };
        st.pallet = c.poly;
        st.formula = c.alpha === 180 ? '$180^\\circ$' : `$${c.alpha}^\\circ$ ${ARROW[c.sens]}`;
        pointJib(c.poly);
        paint();
        askEstimate(
          ctx,
          sh,
          {
            q: T.estimateQ(c),
            choices: [
              ['haut', T.estUp],
              ['bas', T.estDown],
              ['gauche', T.estLeft],
              ['droite', T.estRight],
            ],
            id: `gr-est-${k}`,
          },
          () => {
            if (c.alpha === 180) ctx.say(T.halfTurn);
            templateCase(c, {
              q: T.predictQ(c),
              how: T.tplHow,
              ok: () => {
                if (first) ctx.learn.ok(KEY, 'predict');
                sh.setDock();
                ctx.say(T.predOk, 'good');
                ctx.afterVoice(() => {
                  askChoice(ctx, sh, { q: T.whyQ, id: 'gr-why', list: S.whyList, key: KEY, form: 'explain' }, () => {
                    ctx.say(T.whyOk, 'good');
                    ctx.afterVoice(next, 700);
                  });
                }, 900);
              },
              miss: (v) => {
                first = false;
                sayMiss(v, c);
                sh.setDock();
                ctx.afterVoice(() => {
                  ctx.say(T.next);
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 300);
                }, 1600);
              },
            });
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the angle read back from the churros' pallet ──
    const reverse = (next) => {
      st.phase = 'reverse';
      const c = S.churros;
      const d = signed(c.alpha, c.sens);
      st.tpl = null;
      st.traces = [];
      st.pallet = c.poly;
      st.load = { poly: c.poly, t: d };
      pointJib(c.poly);
      st.jibLive = true;
      jibH.base = st.jib;
      jibH.min = -180;
      jibH.max = 180;
      jibH.onMove = null;
      jibH.onEnd = null;
      st.ring = { a: st.jib };
      st.formula = '';
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askAngle(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'gr-reverse',
              noSens: T.pickSens,
              unit: '°',
              key: KEY,
              form: 'reverse',
              judge: (v, sens) => {
                if ((v === 90 && sens === 'cw') || (v === 270 && sens === 'ccw')) return true;
                st.ghost = rotPoly(c.poly, signed(v, sens));
                paint();
                return { say: T.reverseNo({ v, sens }), family: v === 90 || v === 270 ? 'sens' : undefined };
              },
            },
            () => {
              st.ghost = null;
              st.jibLive = false;
              st.ring = null;
              st.formula = '$90^\\circ$ ↻ $\\;=\\;$ $270^\\circ$ ↺';
              paint();
              ctx.say(T.reverseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — the nacelle hangs straight ──
    const trap = (next) => {
      st.phase = 'trap';
      st.load = null;
      st.pallet = null;
      st.photo = true;
      st.people = ['Maëlle'];
      st.formula = '';
      paint();
      ctx.say(T.trap);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.trapQ, id: 'gr-trap', list: S.trapList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.trapOk, 'good');
            ctx.afterVoice(next, 900);
          }),
        300,
      );
    };

    // ── VARIER: Jules's template, turned about its own corner; then his own ──
    const jules = (next) => {
      st.phase = 'jules';
      st.photo = false;
      st.people = ['Jules'];
      const c = { ...S.stand };
      st.load = { poly: c.poly, t: 0 };
      st.pallet = c.poly;
      st.jules = rotPoly(c.poly, 90, c.poly[c.pin]);
      pointJib(c.poly);
      st.formula = '$90^\\circ$ ↺';
      paint();
      ctx.say(T.jules);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.julesQ, id: 'gr-jules', list: S.julesList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.julesOk, 'good');
            ctx.afterVoice(() => {
              st.jules = null;
              templateCase(c, {
                q: T.tplQ,
                how: T.tplHow,
                ok: () => {
                  sh.setDock();
                  st.people = [];
                  paint();
                  ctx.say(T.julesDone, 'good');
                  ctx.afterVoice(next, 900);
                },
                miss: (v, back) => {
                  sayMiss(v, c);
                  ctx.afterVoice(() => back(), 1200);
                },
              });
            }, 400);
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.phase = 'copy';
      st.tpl = null;
      sh.setDock();
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, reverse, trap, jules, ecrire]).start();
  },
};
