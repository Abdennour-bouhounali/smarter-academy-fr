/**
 * PLACE B — « LA FAÇADE LUMINEUSE » (docs/reports/DESIGN_2D_FONCTION_AFFINE.md). The unknown: THE LINE of a trip —
 * two points are enough — and, as a beat of the same place (the reading of a line just built is not a stage:
 * GAME_WORLD.md §0, owner 2026-12-08), the SIGNS of a and b read on it. The panoramic lift runs on the outside wall,
 * from the car park UNDER the ground (level −4) to the top; beside it the tower's LED façade is a square grid, one
 * column per second, one row per level, the same size.
 * Beats: VIVRE — before a trip leaves he plants TWO LIGHTS on the façade (a click on a square's corner, or a drag:
 * each snaps to a whole second and a whole level), the light wire stretches through them to the shaft, « Démarrer »:
 * the cabin rides and a dot falls each second, on his wire or off it (a missed trip deals another one); BUILD THE PROOF
 * — the wire's first STEP (+1 s across, +a levels up) is copied and laid again and again along the wire (the original
 * stays): the same step everywhere, so the points line up; DIRE (« droite », « ordonnée à l’origine »: the light on the
 * shaft); Clara's wire from the tower's foot, that he repairs by dragging her light up the shaft; the window « La
 * droite »; then THE SIGNS — a wire is shown without its formula, he sets the lift's two controls (▲ / ▼, a start above
 * or under the ground), the cabin runs from HIS settings beside the wire; the TRAP (a trip that ENDS under the ground);
 * ÉCRIRE; the window « Les signes ».
 */
import { dropSnap } from '../../kit2d/snap';
import { FRAMES, H, W, clipLine, dotSvg, lastSecond, lineSvg, nowSvg, personSvg, stepSvg } from '../tower';
import { affineTex, askChoice, askGo, beats, clearVerdict, dragOn, num, question, towerScene } from './common';

const F = FRAMES.facade;
/** The line through two lights → [a, b], or null when they share a second. PURE. */
export function wireOf([p, q]) {
  if (!p || !q || p[0] === q[0]) return null;
  const a = (q[1] - p[1]) / (q[0] - p[0]);
  return [a, p[1] - a * p[0]];
}
/** The lattice node nearest to a point of the scene, inside the frame → [x, y] (whole). PURE. */
export const nodeAt = (X, Y, Fr = F) => [
  Math.max(0, Math.min(Fr.xMax, Math.round(Fr.xAt(X)))),
  Math.max(Fr.yMin, Math.min(Fr.yMax, Math.round(Fr.yAt(Y)))),
];
/** The cabin his two controls make of a line y = ax + b: the sense he chose, the start he chose. PURE. */
export const settingOf = (a, b, up, above) => [(up ? 1 : -1) * Math.abs(a), (above ? 1 : -1) * Math.abs(b)];
/** The slots of the step copies along y = ax + b: the seconds 1 … n. PURE. */
export const stepSlots = (a, b, n = 4) => Array.from({ length: n }, (_, k) => ({ x: k + 1, y: a * (k + 1) + b }));

export default {
  enter(ctx) {
    const T = ctx.story.talk.facade;
    const S = ctx.place.set;
    const decor = `<rect width="${W}" height="${H}" fill="#f3f8fd"/><rect y="${F.oy}" width="${W}" height="${H - F.oy}" fill="#e4e7ee"/>
      <path d="M0 ${F.oy}H${W}" stroke="#b9c3d6" stroke-width="2"/>
      <g opacity=".9"><rect x="20" y="${F.oy + 22}" width="150" height="${H - F.oy - 34}" rx="8" fill="#f1f3f7" stroke="#c3cbdb" stroke-width="2"/>
      <text x="95" y="${F.oy + 62}" text-anchor="middle" font-size="30" font-weight="900" fill="#3b6cf6">P</text>
      <text x="95" y="${F.oy + 92}" class="pt-name" text-anchor="middle">parking</text><text x="95" y="${F.oy + 112}" class="pt-name" text-anchor="middle">sous le sol</text></g>
      <text x="${F.px(F.xMax) + 12}" y="${F.oy - 8}" class="pt-name">sol</text>
      ${personSvg(60, F.oy, { name: 'Mme Lambert', shirt: '#5b6fb8', badge: 'TOUR', hair: '#6b5a4e' })}
      <g data-pt-extra></g>`;
    const tw = towerScene(ctx, F, { id: ctx.place.id, decor, label: 'panoramique', level: S.trips[0][1] });
    const { sh, $ } = tw;
    const st = {
      trip: S.trips[0], // [a, b] of the trip to prepare (its plate shows the formula)
      lights: [],
      drag: -1,
      live: false, // the lights answer
      only0: false, // Clara's repair: only the light at 0 s moves, up and down the shaft
      dots: [],
      shown: null, // the signs: the wire shown, [a, b]
      steps: null, // the step copies: { a, b, laid: [x…], carry }
      hint: true,
    };
    this.update = (dt) => tw.update(dt);
    const wire = () => wireOf(st.lights);

    const paint = () => {
      let line = '';
      if (st.shown) line += lineSvg(F, st.shown[0], st.shown[1], 'shown');
      const wv = wire();
      if (wv && !st.shown) line += lineSvg(F, wv[0], wv[1], 'rod');
      tw.set('line', line);
      let m = st.dots.map(([x, y, cls]) => dotSvg(F, x, y, cls)).join('');
      if (st.steps) {
        const { a, b, laid } = st.steps;
        m += stepSvg(F, 0, b, a, { cls: 'orig' });
        stepSlots(a, b).forEach((s) => {
          m += laid.includes(s.x)
            ? stepSvg(F, s.x, s.y, a, { cls: 'copy', label: false })
            : `<path d="M${F.px(s.x)} ${F.py(s.y)}H${F.px(s.x + 1)}V${F.py(s.y + a)}" class="pt-stair__slot" data-pt-slot="${s.x}"/>`;
        });
        if (st.steps.carry)
          m += `<g transform="translate(${st.steps.carry[0] - F.px(0.5)} ${st.steps.carry[1] - F.py(b + a / 2)})" data-pt-carry>${stepSvg(F, 0, b, a, { cls: 'carry', label: false })}</g>`;
      }
      tw.set('marks', m);
      let front = '';
      st.lights.forEach(([x, y], k) => {
        front += `<g class="pt-light${st.live || (st.only0 && x === 0) ? ' is-live' : ''}" data-pt-light="${k}"><circle cx="${F.px(x)}" cy="${F.py(y)}" r="17" class="pt-light__halo"/><circle cx="${F.px(x)}" cy="${F.py(y)}" r="10" class="pt-light__core"/>
          ${st.steps ? '' : `<text x="${F.px(x) + 15}" y="${F.py(y) - 13}" class="pt-label">(${x} ; ${num(y)})</text>`}</g>`;
      });
      if (st.live && st.hint && st.lights.length === 0)
        front += `<g class="pt-hint" data-pt-hint><circle cx="${F.px(4)}" cy="${F.py(6)}" r="15" fill="none" stroke="#3b6cf6" stroke-width="3" stroke-dasharray="5 5"/><text x="${F.px(4) + 22}" y="${F.py(6) + 5}" class="pt-label">clique un croisement</text></g>`;
      tw.set('front', front);
    };
    const tripPlate = (trip = st.trip) =>
      tw.plate(
        'trip',
        trip ? `Trajet : $h(x) = ${affineTex(trip[0], trip[1])}$` : '',
        F.px(7),
        F.py(F.yMax) - 44,
        'pt-plate--door',
      );

    // ── the lights: a click on a crossing plants one; a planted light is dragged; each snaps to the lattice ──
    let onLights = () => {};
    let onLay = () => {};
    const laySlot = (at) => {
      const { a, b, laid } = st.steps;
      const free = stepSlots(a, b).filter((s) => !laid.includes(s.x));
      if (!free.length) return false;
      let pickX = free[0].x;
      if (at) {
        const r = dropSnap(
          at,
          free.map((s) => ({ c: [F.px(s.x + 0.5), F.py(s.y + a / 2)] })),
          { radius: 130 },
        );
        if (r.verdict === 'miss') {
          ctx.sfx.bad();
          ctx.say(T.stepMiss, 'bad');
          return false;
        }
        pickX = free[r.slot].x;
      }
      laid.push(pickX);
      clearVerdict(ctx);
      ctx.sfx.tap();
      paint();
      onLay();
      return true;
    };
    dragOn(ctx, sh, {
      start: ([X, Y]) => {
        if (st.steps && !st.steps.done) {
          const { a, b } = st.steps;
          const inOrig =
            X >= F.px(0) - 16 &&
            X <= F.px(1) + 26 &&
            Y <= Math.max(F.py(b), F.py(b + a)) + 20 &&
            Y >= Math.min(F.py(b), F.py(b + a)) - 20;
          if (!inOrig) return false;
          ctx.touch?.();
          st.steps.carry = [X, Y];
          paint();
          return true;
        }
        if (!st.live && !st.only0) return false;
        if (X < F.ox - 20 || X > F.px(F.xMax) + 20 || Y < F.py(F.yMax) - 20 || Y > F.py(F.yMin) + 20) return false;
        let k = st.lights.findIndex(([x, y]) => Math.hypot(F.px(x) - X, F.py(y) - Y) <= 24);
        if (st.only0) {
          if (k < 0 || st.lights[k][0] !== 0) return false;
        } else if (k < 0) {
          if (st.lights.length >= 2) return false;
          st.lights.push(nodeAt(X, Y));
          k = st.lights.length - 1;
          ctx.sfx.tap();
        }
        ctx.touch?.();
        st.hint = false;
        st.drag = k;
        st.dots = [];
        paint();
        return true;
      },
      move: ([X, Y]) => {
        if (st.steps?.carry) {
          st.steps.carry = [X, Y];
          paint();
          return;
        }
        if (st.drag < 0) return;
        const n = nodeAt(X, Y);
        if (st.only0) n[0] = 0;
        const cur = st.lights[st.drag];
        if (cur[0] === n[0] && cur[1] === n[1]) return;
        st.lights[st.drag] = n;
        paint();
      },
      end: (p, moved) => {
        if (st.steps?.carry) {
          st.steps.carry = null;
          paint();
          laySlot(moved ? p : null);
          return;
        }
        if (st.drag < 0) return;
        st.drag = -1;
        paint();
        onLights();
      },
    });
    // test handles (`e2e/panoramic-tower.mjs`) — never in the page's markup
    sh.view.ptLights = (list) => {
      ctx.touch?.();
      st.lights = list.map((p) => [...p]);
      st.dots = [];
      paint();
      onLights();
    };
    sh.view.ptStep = () => {
      ctx.touch?.();
      return laySlot(null);
    };
    sh.view.ptState = () => ({
      trip: st.trip,
      lights: st.lights,
      live: st.live,
      shown: st.shown,
      steps: st.steps ? st.steps.laid.length : null,
      riding: tw.riding(),
    });

    /** The cabin rides y = ax + b; a dot each second, `ok` when it falls on `ref` ([a, b]) → `done(allOn)`. */
    const ride = ([a, b], ref, done) => {
      st.dots = [];
      let all = true;
      const last = lastSecond(F, a, b, 10);
      tw.cabin(b);
      tw.run({
        a,
        b,
        from: 0,
        to: last,
        onSecond: (s, y) => {
          const on = ref && Math.abs(ref[0] * s + ref[1] - y) < 1e-9;
          if (!on) all = false;
          st.dots.push([s, y, on ? 'ok' : 'no']);
          ctx.sfx.tap();
          paint();
        },
        done: () => done(all),
      });
    };
    const goals = (list) => sh.goals(list, 'Les demandes de Mme Lambert');

    // ── VIVRE: two lights, the wire, « Démarrer » — twice, the second time with a light at 0 s ──
    const vivre = (next) => {
      let got = 0;
      let k = 0;
      ctx.say(T.hello);
      const one = () => {
        st.trip = S.trips[k % S.trips.length];
        if (k > 0) clearVerdict(ctx); // a new trip is dealt: the verdict on the last one leaves
        st.lights = [];
        st.dots = [];
        st.live = true;
        tw.cabin(st.trip[1]);
        tripPlate();
        paint();
        goals([T.goal1, T.goal2].map((text, i) => ({ text, done: i < got })));
        const start = askGo(
          ctx,
          sh,
          { q: got === 0 ? T.vivreQ : T.vivreQ0, small: T.vivreHow, label: 'Démarrer ▸', id: 'fa-start' },
          () => {
            const wv = wire();
            start.disabled = true;
            st.live = false;
            paint();
            ride(st.trip, wv, (all) => {
              const zero = st.lights.some(([x]) => x === 0);
              if (all && (got === 0 || zero)) {
                got += 1;
                ctx.sfx.good();
                ctx.learn.ok('droite', got === 1 ? 'predict' : 'choose');
                goals([T.goal1, T.goal2].map((text, i) => ({ text, done: i < got })));
                if (got === 2) {
                  ctx.say(T.vivreDone, 'good');
                  ctx.afterVoice(next, 900);
                  return;
                }
                ctx.say(T.thanks1, 'good');
              } else if (all) ctx.say(T.needZero, '');
              else {
                const off = st.lights.find(([x, y]) => st.trip[0] * x + st.trip[1] !== y);
                ctx.sfx.bad();
                if (off && off[0] === 0 && off[1] === 0) ctx.learn.miss('origin', {});
                ctx.say(off ? T.lightOff(off[0], num(off[1])) : T.wireOff, 'bad');
              }
              k += 1;
              ctx.afterVoice(one, 1100);
            });
          },
        );
        start.disabled = true;
        onLights = () => {
          const wv = wire();
          if (st.lights.length === 2 && !wv) {
            ctx.say(T.sameSecond, 'bad');
            st.lights.pop();
            paint();
          }
          start.disabled = !wire();
          if (wire() && got === 0 && k === 0) ctx.say(T.wired);
        };
      };
      one();
    };

    // ── BUILD THE PROOF: the wire's first step, copied and laid again and again along it ──
    const build = (next) => {
      onLights = () => {};
      st.live = false;
      const [a, b] = st.trip;
      st.lights = [
        [0, b],
        [1, a + b],
      ];
      st.dots = [];
      st.steps = { a, b, laid: [], carry: null };
      goals(null);
      tw.cabin(b);
      paint();
      ctx.say(T.build);
      const show = () =>
        sh.setDock(
          question(ctx, T.buildQ, T.buildHow),
          ctx.el(`<p class="pt-sum" data-pt-sum>${st.steps.laid.length} / 4</p>`),
        );
      show();
      onLay = () => {
        show();
        if (st.steps.laid.length < 4) return;
        onLay = () => {};
        st.steps.done = true;
        ctx.say(T.built(a), 'good');
        ctx.afterVoice(next, 900);
      };
    };

    // ── DIRE: why two lights are enough; the words ──
    const dire = (next) => {
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 'fa-dire', list: S.dire, key: 'droite', form: 'explain' }, () => {
        const [, b] = st.trip;
        tw.plate('origin', `ordonnée à l’origine : $${b}$`, F.ox + 14, F.py(b) + 12, 'pt-plate--note');
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 900);
      });
    };

    // ── Clara's wire from the tower's foot (family `origin`): named, then repaired by dragging her light up the shaft ──
    const clara = (next) => {
      tw.plate('origin', '');
      st.steps = null;
      st.trip = S.clara.trip;
      const [a, b] = st.trip;
      st.lights = S.clara.lights.map((p) => [...p]);
      st.dots = [];
      tw.cabin(b);
      tripPlate();
      $('[data-pt-extra]').innerHTML = personSvg(880, F.oy, { name: 'Clara', shirt: '#e58a5b', hair: '#2f2a33' });
      paint();
      ctx.say(T.clara);
      askChoice(ctx, sh, { q: T.claraQ, id: 'fa-clara', list: S.clara.reasons, key: 'droite', form: 'decide' }, () => {
        st.only0 = true;
        paint();
        ctx.say(T.claraFix);
        sh.setDock(question(ctx, T.claraFixQ, T.claraFixHow));
        onLights = () => {
          const zero = st.lights.find(([x]) => x === 0);
          if (zero[1] !== b) {
            ctx.sfx.bad();
            ctx.say(T.claraMiss(num(zero[1])), 'bad');
            return;
          }
          onLights = () => {};
          clearVerdict(ctx);
          st.only0 = false;
          paint();
          sh.setDock();
          ride([a, b], wire(), () => {
            ctx.sfx.good();
            ctx.say(T.claraOk, 'good');
            ctx.afterVoice(() => ctx.windowOf('droite', next), 900);
          });
        };
      });
    };

    // ── THE SIGNS: a wire shown without its formula; he sets the lift's two controls; the cabin runs from them ──
    const board = (onGo) => {
      const node = ctx.el(`<div class="pt-board" data-pt-board>
        <div class="pt-board__row"><span>Le levier</span><div class="pt-switch" data-pt-switch="a"><button data-pt-opt="up">▲ monte</button><button data-pt-opt="down">▼ descend</button></div></div>
        <div class="pt-board__row"><span>Le départ</span><div class="pt-switch" data-pt-switch="b"><button data-pt-opt="above">au-dessus du sol</button><button data-pt-opt="under">sous le sol</button></div></div>
      </div>`);
      const pick = { a: null, b: null };
      const go = ctx.button('Démarrer ▸', 'fa-signs-go', 'k2-btn--go');
      go.disabled = true;
      node.querySelectorAll('[data-pt-switch]').forEach((sw) => {
        sw.querySelectorAll('button').forEach((bt) => {
          bt.onclick = () => {
            if (go.dataset.ran) return;
            ctx.sfx.tap();
            pick[sw.dataset.ptSwitch] = bt.dataset.ptOpt;
            sw.querySelectorAll('button').forEach((x) => x.classList.toggle('is-on', x === bt));
            go.disabled = !(pick.a && pick.b);
          };
        });
      });
      go.onclick = () => {
        go.disabled = true;
        go.dataset.ran = '1';
        onGo(pick.a === 'up', pick.b === 'above');
      };
      return [node, go];
    };
    const signs = (next) => {
      $('[data-pt-extra]').innerHTML = '';
      st.lights = [];
      st.trip = null;
      tripPlate(null);
      const pool = ctx.shuffle(S.signs);
      let k = 0;
      let got = 0;
      ctx.say(T.signs);
      const one = () => {
        const [a, b] = pool[k % pool.length];
        if (k > 0) clearVerdict(ctx);
        st.shown = [a, b];
        st.dots = [];
        tw.st.who = false;
        tw.cabin(0, null);
        paint();
        goals(
          [{ text: T.signsGoal(S.signsNeed), done: got >= S.signsNeed }],
          `Les trajets lus : ${got} / ${S.signsNeed}`,
        );
        sh.setDock(
          question(ctx, T.signsQ, T.signsHow),
          ...board((up, above) => {
            const mine = settingOf(a, b, up, above);
            tw.st.who = true;
            ride(mine, [a, b], (all) => {
              ctx.evidence(k === 0, 'signes', 1, all ? 1 : 0);
              if (all) {
                got += 1;
                ctx.sfx.good();
                if (k === 0) ctx.learn.ok('signes', 'read');
                if (got >= S.signsNeed) {
                  goals([{ text: T.signsGoal(S.signsNeed), done: true }], `Les trajets lus : ${got} / ${S.signsNeed}`);
                  ctx.say(T.signsDone, 'good');
                  ctx.afterVoice(next, 900);
                  return;
                }
                ctx.say(T.signOk, 'good');
              } else {
                ctx.sfx.bad();
                const startWrong = above !== b > 0;
                const senseWrong = up !== a > 0;
                if (startWrong && !senseWrong && above === a > 0) ctx.learn.miss('slopeb', {});
                ctx.say(startWrong && senseWrong ? T.signBoth : startWrong ? T.signStart : T.signSense, 'bad');
              }
              k += 1;
              ctx.afterVoice(one, 1100);
            });
          }),
        );
      };
      one();
    };
    const direSigns = (next) => {
      ctx.say(T.direB);
      askChoice(ctx, sh, { q: T.direBQ, id: 'fa-direb', list: S.direB, key: 'signes', form: 'explain' }, () => {
        ctx.say(T.namedSigns, 'good');
        ctx.afterVoice(next, 900);
      });
    };
    // the TRAP: a trip that ENDS under the ground — b is where it STARTS
    const trap = (next) => {
      const [a, b] = S.trap;
      st.shown = [a, b];
      st.dots = [];
      goals(null);
      paint();
      const end = clipLine(F, a, b).at(-1);
      tw.set('marks', nowSvg(F, end[0], end[1], `(${end[0]} ; ${num(end[1])})`));
      tw.st.who = true;
      tw.cabin(end[1]);
      ctx.say(T.trap);
      sh.setDock(
        question(ctx, T.trapQ),
        sh.reasons(S.trapReasons, 'fa-trap', (first) => {
          if (first) ctx.learn.ok('signes', 'decide');
          ctx.say(T.trapOk, 'good');
          ctx.afterVoice(next, 900);
        }),
      );
    };
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) {
          ctx.learn.ok('droite', 'write');
          ctx.learn.ok('signes', 'write');
        }
        ctx.windowOf('signes', () => ctx.finish());
      });
    };

    beats([vivre, build, dire, clara, signs, direSigns, trap, ecrire]).start();
  },
};
