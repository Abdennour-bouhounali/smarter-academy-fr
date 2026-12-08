/**
 * PLACE A — « L’ASCENSEUR DE VERRE » (docs/reports/DESIGN_2D_FONCTION_AFFINE.md). The unknown: THE FORMULA — what
 * multiplies x, what is added once. The glass lift waits on the footbridge (level 3) and climbs 2 levels a second:
 * h(x) = 2x + 3. The height is PAINTED on the glass as it climbs — a gold block from the ground to the footbridge
 * (there before the clock starts), then one blue panel per second.
 * Beats: VIVRE — he HOLDS the lever, the cabin climbs while the clock counts, he lets go (it settles on a whole
 * second), a dot falls on the grid at the level of the cabin's floor; BUILD THE PROOF — he rebuilds the height at 4 s
 * ON the graph, at abscissa 4, with COPIES of the two pieces painted on the glass (the gold block once, the blue panel
 * again and again; the originals stay): 3 + 4 × 2 = 11; then the plate « h(x) = ☐x + ☐ » typed; DIRE; PRÉVOIR (by eye,
 * then his number: the cabin rides, HIS mark stays on the shaft); VARIER — the reverse (a level → its second: the cabin
 * goes to HIS second and stays), the TRAP (an old lift that accelerates: no panel fits every second), Clara's plate
 * 3x + 2; ÉCRIRE (the brevet copy), then the window « La fonction affine ».
 */
import { dropSnap } from '../../kit2d/snap';
import { BLUE, FRAMES, GOLD, H, INK, SHAFT, W, dotSvg, nowSvg, personSvg } from '../tower';
import { affineTex, askChoice, askNumber, beats, clearVerdict, dragOn, num, question, towerScene } from './common';

const F = FRAMES.verre;
/** The column he rebuilds at this abscissa. */
export const BUILD_X = 4;
/** What the lift's plate would say at x for the two numbers he typed. PURE. */
export const plateAt = (a, b, x) => a * x + b;
/** The slots of the column at 4 s for h(x) = ax + b: the start, then one per second → [{ kind, y0, y1 }]. PURE. */
export const slotsOf = (a, b, x) => [
  { kind: 'gold', y0: 0, y1: b },
  ...Array.from({ length: x }, (_, k) => ({ kind: 'blue', y0: b + a * k, y1: b + a * (k + 1) })),
];

const LEVER = { x: 164, y: 610, r: 30 };
const STRIP = { x: F.ox - SHAFT.strip - 4, w: SHAFT.strip };
const COL = { x: F.px(BUILD_X) - 15, w: 30 };

export default {
  enter(ctx) {
    const T = ctx.story.talk.verre;
    const S = ctx.place.set;
    const { a, b } = S.lift;
    const h = (x) => a * x + b;
    const decor = `<rect width="${W}" height="${H}" fill="#f4f7fc"/><rect y="${F.oy}" width="${W}" height="${H - F.oy}" fill="#e6eaf2"/>
      <path d="M0 ${F.oy}H${W}" stroke="#c3cbdb" stroke-width="2"/>
      <rect x="0" y="${F.py(b)}" width="${F.ox - SHAFT.left}" height="8" rx="3" fill="#d9e2f0" stroke="#b9c6da" stroke-width="1.5"/>
      <text x="92" y="${F.py(b) - 12}" class="pt-name">passerelle</text>
      ${personSvg(48, F.py(b), { name: 'Mme Lambert', shirt: '#5b6fb8', badge: 'TOUR', hair: '#6b5a4e' })}
      <g data-pt-extra></g>`;
    const tw = towerScene(ctx, F, { id: ctx.place.id, decor, label: 'ascenseur de verre', level: b });
    const { sh, $ } = tw;
    const st = {
      t: 0,
      holding: false,
      live: false, // the lever answers
      hint: true,
      stops: new Set(),
      mode: 'ride', // 'ride' | 'build' | 'plain'
      placed: [], // the slots filled, in order of the column
      carry: null,
      mark: null, // HIS predicted level, kept on the shaft
      old: false, // the old lift of the trap
    };
    const slots = slotsOf(a, b, BUILD_X);
    this.update = (dt) => {
      if (st.holding && st.t < S.maxT) {
        st.t = Math.min(S.maxT, st.t + dt / 0.55);
        tw.cabin(h(st.t));
        paint();
      }
      tw.update(dt);
    };

    const column = (t) => {
      // the height painted on the glass: the gold block, then a blue panel per second (the last one growing)
      let g = `<rect x="${STRIP.x}" y="${F.py(b)}" width="${STRIP.w}" height="${b * F.U}" fill="${GOLD}" stroke="${INK}" stroke-width="1.5" data-pt-orig="gold"/>`;
      for (let k = 0; k < Math.ceil(t - 1e-9); k += 1) {
        const top = Math.min(t, k + 1);
        g += `<rect x="${STRIP.x}" y="${F.py(h(top))}" width="${STRIP.w}" height="${(h(top) - h(k)) * F.U}" fill="#8fb0ff" stroke="${INK}" stroke-width="1.5" ${k === 0 ? 'data-pt-orig="blue"' : ''}/>`;
      }
      return g;
    };
    const paint = () => {
      if (st.old) return;
      let marks = '';
      [...st.stops].forEach((s) => {
        marks += dotSvg(F, s, h(s), s === Math.round(st.t) && !st.holding ? '' : 'ghost');
      });
      const whole = Math.abs(st.t - Math.round(st.t)) < 1e-6;
      if (st.mode !== 'build' && whole && st.t > 0 && !st.holding)
        marks += nowSvg(F, st.t, h(st.t), `(${st.t} ; ${h(st.t)})`);
      if (st.mark !== null && st.mark >= F.yMin && st.mark <= F.yMax)
        marks += `<g data-pt-mine="${st.mark}"><path d="M${F.ox - SHAFT.left - 66} ${F.py(st.mark)}h26" stroke="${st.markOk ? '#1e9e6a' : '#e0405e'}" stroke-width="4" stroke-linecap="round"/><text x="${F.ox - SHAFT.left - 40}" y="${F.py(st.mark) - 9}" class="pt-label" text-anchor="end">toi : ${num(st.mark)}</text></g>`;
      tw.set('marks', marks);
      let pieces = column(st.mode === 'build' ? 1 : st.t);
      if (st.mode === 'build') {
        // the column to rebuild ON the graph at 4 s: its outline, the copies laid so far
        pieces += `<rect x="${COL.x}" y="${F.py(h(BUILD_X))}" width="${COL.w}" height="${h(BUILD_X) * F.U}" fill="#f5f8ff" stroke="${BLUE}" stroke-width="2" stroke-dasharray="6 5" data-pt-outline/>`;
        slots.forEach((s, k) => {
          if (!st.placed.includes(k)) return;
          pieces += `<rect x="${COL.x}" y="${F.py(s.y1)}" width="${COL.w}" height="${(s.y1 - s.y0) * F.U}" fill="${s.kind === 'gold' ? GOLD : '#8fb0ff'}" stroke="${INK}" stroke-width="1.5" data-pt-copy="${k}"/>`;
        });
        if (st.carry)
          pieces += `<rect x="${st.carry.x - 15}" y="${st.carry.y - st.carry.hh / 2}" width="30" height="${st.carry.hh}" fill="${st.carry.kind === 'gold' ? GOLD : '#8fb0ff'}" fill-opacity=".8" stroke="${INK}" stroke-width="1.5" data-pt-carry/>`;
      }
      tw.set('pieces', pieces);
      let front = `<g class="pt-lever${st.live ? ' is-live' : ''}${st.holding ? ' is-down' : ''}" data-pt-lever><rect x="${LEVER.x - 50}" y="${LEVER.y - 42}" width="100" height="84" rx="12" fill="#fff8e6" stroke="#d9a520" stroke-width="3"/>
        <circle cx="${LEVER.x}" cy="${LEVER.y - 8}" r="${LEVER.r - 4}" class="pt-lever__knob"/><path d="M${LEVER.x - 12} ${LEVER.y}l12 -17l12 17z" fill="#fff"/>
        <text x="${LEVER.x}" y="${LEVER.y + 35}" class="pt-name" text-anchor="middle">Monter</text></g>`;
      if (st.live && st.hint)
        front += `<g class="pt-hint" data-pt-hint><text x="58" y="${LEVER.y - 4}" class="pt-label" text-anchor="middle">maintiens</text><text x="58" y="${LEVER.y + 14}" class="pt-label" text-anchor="middle">appuyé ▸</text></g>`;
      if (st.mode === 'build' && st.buildHint)
        front += `<g class="pt-hint" data-pt-hint><path d="M${F.ox + 6} ${F.py(1.5)}Q${F.px(2)} ${F.py(5)} ${COL.x - 8} ${F.py(1.5)}" fill="none" stroke="${BLUE}" stroke-width="3" stroke-dasharray="6 6" marker-end="url(#pt-arrow-${ctx.place.id})"/></g>`;
      tw.set('front', front);
    };

    // ── the stops' table in the console ──
    const table = () =>
      ctx.el(
        `<table class="pt-table" data-pt-table><tr><th>${ctx.tex('durée $x$ (s)')}</th><th>niveau</th></tr>${[
          ...st.stops,
        ]
          .sort((p, q) => p - q)
          .map((s) => `<tr><td>${s}</td><td>${h(s)}</td></tr>`)
          .join('')}</table>`,
      );

    // ── the lever: held, the cabin climbs; let go, it settles on a whole second ──
    let onStop = () => {};
    const press = () => {
      if (!st.live || st.holding || tw.riding()) return;
      ctx.touch?.();
      st.hint = false;
      st.mark = null;
      if (st.t >= S.maxT - 1e-6 || st.restart) st.t = 0;
      st.restart = false;
      st.holding = true;
      ctx.sfx.whoosh();
      tw.cabin(h(st.t));
      paint();
    };
    const release = () => {
      if (!st.holding) return;
      st.holding = false;
      const target = Math.max(1, Math.min(S.maxT, Math.round(st.t)));
      tw.run({
        a,
        b,
        from: st.t,
        to: target,
        onMove: (t) => {
          st.t = t;
          paint();
        },
        done: () => {
          st.t = target;
          st.stops.add(target);
          st.restart = true;
          ctx.sfx.bell();
          paint();
          onStop(target);
        },
      });
    };
    const inLever = ([x, y]) => Math.hypot(x - LEVER.x, y - (LEVER.y - 8)) <= LEVER.r + 12;
    const origAt = ([x, y]) => {
      if (st.mode !== 'build' || x < STRIP.x - 18 || x > STRIP.x + STRIP.w + 18) return null;
      if (y <= F.py(0) + 8 && y >= F.py(b)) return 'gold';
      if (y < F.py(b) && y >= F.py(b + a) - 8) return 'blue';
      return null;
    };
    /** A copy lands on the column: the start fits its place once, a panel the next second free; else it springs back. */
    const lay = (kind, at) => {
      const centres = slots.map((s) => ({ c: [F.px(BUILD_X), F.py((s.y0 + s.y1) / 2)], kind: s.kind }));
      const near = at === null ? { verdict: 'ok' } : dropSnap(at, centres, { radius: 150 });
      if (near.verdict === 'miss') {
        ctx.say(T.pieceMiss, 'bad');
        ctx.sfx.bad();
        return false;
      }
      const k = slots.findIndex((s, i) => s.kind === kind && !st.placed.includes(i));
      if (k < 0) {
        ctx.say(kind === 'gold' ? T.goldTwice : T.blueFull, 'bad');
        ctx.sfx.bad();
        return false;
      }
      st.placed.push(k);
      clearVerdict(ctx);
      st.buildHint = false;
      ctx.sfx.tap();
      paint();
      onLay();
      return true;
    };
    let onLay = () => {};
    dragOn(ctx, sh, {
      start: (p) => {
        if (inLever(p)) {
          press();
          return st.holding;
        }
        const kind = origAt(p);
        if (!kind) return false;
        ctx.touch?.();
        st.carry = { kind, x: p[0], y: p[1], hh: (kind === 'gold' ? b : a) * F.U };
        paint();
        return true;
      },
      move: (p) => {
        if (!st.carry) return;
        st.carry.x = p[0];
        st.carry.y = p[1];
        paint();
      },
      end: (p, moved) => {
        if (st.holding) {
          release();
          return;
        }
        if (!st.carry) return;
        const { kind } = st.carry;
        st.carry = null;
        paint();
        lay(kind, moved ? p : null); // a click without a drag lays the copy (mouse-only student)
      },
    });
    this.key = (e) => {
      if (e.key === ' ' && st.live && !e.repeat) {
        e.preventDefault();
        press();
      }
    };
    this.keyUp = (e) => {
      if (e.key === ' ') release();
    };
    // test handles (`e2e/panoramic-tower.mjs`) — never in the page's markup
    sh.view.ptHold = (sec) => {
      if (!st.live || tw.riding()) return;
      press();
      st.t = sec;
      release();
    };
    sh.view.ptPiece = (kind) => {
      ctx.touch?.();
      return lay(kind, null);
    };
    sh.view.ptState = () => ({
      t: st.t,
      stops: [...st.stops],
      live: st.live,
      mode: st.mode,
      placed: st.placed.length,
      riding: tw.riding(),
    });

    const goals = (list) => sh.goals(list, 'Les demandes de Mme Lambert');
    const plateHtml = (pa, pb) => `$h(x) = ${pa} \\times x + ${pb}$`;

    // ── VIVRE: he holds the lever; two stops asked by Mme Lambert ──
    const vivre = (next) => {
      st.live = true;
      paint();
      ctx.say(T.hello);
      const want = S.stops;
      const show = () => {
        goals(want.map((s) => ({ text: T.goal(s), done: st.stops.has(s) })));
        sh.setDock(question(ctx, T.vivreQ, T.vivreHow), table());
      };
      show();
      onStop = (s) => {
        show();
        if (want.every((x) => st.stops.has(x))) {
          onStop = () => {};
          st.live = false;
          paint();
          ctx.say(T.vivreDone, 'good');
          ctx.afterVoice(next, 900);
        } else ctx.say(want.includes(s) ? T.thanks(s, h(s)) : T.stopAt(s, h(s)), want.includes(s) ? 'good' : '');
      };
    };

    // ── BUILD THE PROOF: the height at 4 s, rebuilt on the graph with COPIES of the glass's two pieces ──
    const build = (next) => {
      st.mode = 'build';
      st.buildHint = true;
      st.t = 1;
      tw.cabin(h(1));
      goals(null);
      paint();
      ctx.say(T.build);
      const count = () => {
        const g = st.placed.filter((k) => slots[k].kind === 'gold').length;
        const n = st.placed.length - g;
        const parts = [...(g ? [String(b)] : []), ...Array.from({ length: n }, () => String(a))];
        return parts.length ? `$${parts.join(' + ')}$` : '…';
      };
      const show = () =>
        sh.setDock(
          question(ctx, T.buildQ, T.buildHow),
          ctx.el(`<p class="pt-sum" data-pt-sum>${ctx.tex(count())}</p>`),
        );
      show();
      onLay = () => {
        show();
        if (st.placed.length < slots.length) return;
        onLay = () => {};
        tw.plate(
          'sum',
          `$${b} + ${BUILD_X} \\times ${a} = ${h(BUILD_X)}$`,
          F.px(BUILD_X) + 26,
          F.py(h(BUILD_X)) - 4,
          'pt-plate--note',
        );
        tw.set('marks', nowSvg(F, BUILD_X, h(BUILD_X)));
        ctx.say(T.built, 'good');
        ctx.afterVoice(() => {
          // the cabin rides to 4 s: its floor lands on the top of his column
          st.mode = 'plain';
          tw.run({
            a,
            b,
            from: 1,
            to: BUILD_X,
            onMove: (t) => {
              st.t = t;
            },
            done: () => {
              ctx.sfx.bell();
              plateBeat(next);
            },
          });
        }, 700);
      };
    };
    // the plate on the cabin's door: « h(x) = ☐ × x + ☐ », two numbers typed
    const plateBeat = (next) => {
      ctx.say(T.plate);
      tw.plate('door', '$h(x) = \\square \\times x + \\square$', F.px(9.5), F.py(3), 'pt-plate--door');
      askNumber(
        ctx,
        sh,
        {
          q: T.plateQ,
          small: T.plateSmall,
          id: 've-plate',
          fields: [
            { id: 've-a', label: 'chaque seconde', before: '$h(x) =$', unit: '$\\times\\, x$' },
            { id: 've-b', label: 'au départ', before: '$+$', unit: '' },
          ],
          key: 'affine',
          form: 'write',
          ev: ['affine', a, b],
          judge: ([pa, pb]) => {
            tw.plate('door', plateHtml(num(pa), num(pb)), F.px(9.5), F.py(3), 'pt-plate--door');
            if (pa === a && pb === b) return true;
            const x = plateAt(pa, pb, BUILD_X) === h(BUILD_X) ? S.stops[0] : BUILD_X;
            const v = plateAt(pa, pb, x);
            if (pa === b && pb === a) return { say: T.plateSwap(num(pa), num(pb), x, num(v), h(x)), family: 'swap' };
            if (pb === 0 || pa === a + b) return { say: T.plateSum(num(pa), x, num(v), h(x)), family: 'sum' };
            return { say: T.plateOther(x, num(v), h(x)) };
          },
        },
        () => {
          tw.plate('door', `$h(x) = ${affineTex(a, b)}$`, F.px(9.5), F.py(3), 'pt-plate--door is-ok');
          ctx.say(T.plateOk, 'good');
          ctx.afterVoice(next, 800);
        },
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      ctx.say(T.dire);
      askChoice(ctx, sh, { q: T.direQ, id: 've-dire', list: S.dire, key: 'affine', form: 'explain' }, () => {
        ctx.say(T.named, 'good');
        ctx.afterVoice(next, 900);
      });
    };

    // ── PRÉVOIR: by eye, then his number; the cabin rides and HIS mark stays ──
    const prevoir = (next) => {
      tw.plate('sum', '');
      st.mode = 'ride';
      let k = 0;
      const one = () => {
        const x = S.predict[k % S.predict.length];
        if (k > 0) clearVerdict(ctx);
        st.mark = null;
        st.t = 0;
        tw.cabin(b);
        paint();
        const askIt = () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(x),
              small: T.predictSmall,
              id: 've-predict',
              before: `$h(${x}) =$`,
              key: 'affine',
              form: 'predict',
              ev: k === 0 ? ['affine', h(x)] : null,
              judge: ([v]) => {
                st.mark = v;
                st.markOk = v === h(x);
                paint();
                // the cabin rides to x seconds either way: the world shows its own result beside HIS mark
                tw.run({
                  a,
                  b,
                  from: 0,
                  to: x,
                  onMove: (t) => {
                    st.t = t;
                  },
                  done: () => {
                    st.t = x;
                    st.stops.add(x);
                    paint();
                    ctx.sfx.bell();
                    if (v === h(x)) return;
                    const slip =
                      v === (a + b) * x
                        ? [T.predPriority(num(v), x), 'priority']
                        : v === a * x
                          ? [T.predNoStart(num(v), x), 'sum']
                          : v === b * x + a
                            ? [T.predSwap(num(v), x), 'swap']
                            : [T.predOther(num(v)), null];
                    if (slip[1]) ctx.learn.miss(slip[1], {});
                    k += 1;
                    ctx.say(`${slip[0]} ${T.predAgain}`, 'bad');
                    ctx.afterVoice(one, 1200);
                  },
                });
                return v === h(x) ? true : { hold: true };
              },
            },
            () =>
              ctx.later(() => {
                ctx.say(T.predOk, 'good');
                ctx.afterVoice(() => {
                  ctx.say(T.why);
                  askChoice(
                    ctx,
                    sh,
                    { q: T.whyQ(x), id: 've-why', list: S.why, key: 'affine', form: 'explain' },
                    () => {
                      ctx.say(T.whyOk, 'good');
                      ctx.afterVoice(next, 800);
                    },
                  );
                }, 700);
              }, 1900),
          );
        if (k === 0) {
          ctx.say(T.predict);
          sh.setDock(
            question(ctx, T.predictQ(x)),
            sh.estimate(T.estimate(S.estimate), T.estimateChoices, 've-est', () => {
              ctx.say(T.estimated);
              askIt();
            }),
          );
        } else askIt();
      };
      one();
    };

    // ── VARIER 1: the reverse — a level, its second; the cabin goes to HIS second and stays ──
    const reverse = (next) => {
      const lv = S.reverse;
      st.mark = null;
      st.t = 0;
      tw.cabin(b);
      paint();
      ctx.say(T.reverse);
      askNumber(
        ctx,
        sh,
        {
          q: T.reverseQ(lv),
          small: T.reverseSmall,
          id: 've-reverse',
          unit: 's',
          key: 'affine',
          form: 'reverse',
          ev: ['affine', (lv - b) / a],
          judge: ([v], tries, api) => {
            if (!(v >= 0 && v <= S.maxT)) return { say: T.revOut(num(v)) };
            tw.run({
              a,
              b,
              from: 0,
              to: v,
              onMove: (t) => {
                st.t = t;
              },
              done: () => {
                st.t = v;
                paint();
                ctx.sfx.bell();
                if (h(v) === lv) return;
                ctx.say(T.revMiss(num(v), num(h(v)), lv), 'bad');
                api.retry();
              },
            });
            return h(v) === lv ? true : { hold: true };
          },
        },
        () =>
          ctx.later(() => {
            ctx.say(T.revOk, 'good');
            ctx.afterVoice(next, 800);
          }, 1500),
      );
    };

    // ── VARIER 2: the TRAP — an old lift that accelerates: its panels are not the same ──
    const trap = (next) => {
      st.old = true;
      tw.plate('door', '');
      const lv = S.old; // its levels at 0, 1, 2, 3 s
      let g = '';
      let m = '';
      lv.forEach((y, s) => {
        m += dotSvg(F, s, y);
        if (s > 0)
          g += `<rect x="${STRIP.x}" y="${F.py(y)}" width="${STRIP.w}" height="${(y - lv[s - 1]) * F.U}" fill="#c9b7f2" stroke="${INK}" stroke-width="1.5"/><text x="${F.ox + 10}" y="${F.py((y + lv[s - 1]) / 2) + 5}" class="pt-label">+${y - lv[s - 1]}</text>`;
      });
      g += `<rect x="${STRIP.x}" y="${F.py(lv[0])}" width="${STRIP.w}" height="${lv[0] * F.U}" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`;
      tw.set('pieces', g);
      tw.set('marks', m);
      tw.set('front', '');
      tw.cabin(lv.at(-1));
      $('[data-pt-layer="shaft"] .pt-name').textContent = 'vieil ascenseur';
      ctx.say(T.trap);
      sh.setDock(
        question(ctx, T.trapQ, T.trapSmall(lv.join(' ; '))),
        sh.reasons(S.trap, 've-trap', (first) => {
          if (first) ctx.learn.ok('affine', 'decide');
          ctx.say(T.trapOk, 'good');
          ctx.afterVoice(next, 900);
        }),
      );
    };

    // ── VARIER 3: Clara's plate, a and b exchanged ──
    const clara = (next) => {
      st.old = false;
      st.mode = 'plain';
      st.t = BUILD_X;
      st.mark = null;
      $('[data-pt-layer="shaft"] .pt-name').textContent = 'ascenseur de verre';
      tw.cabin(h(BUILD_X));
      paint();
      $('[data-pt-extra]').innerHTML = personSvg(870, F.oy, { name: 'Clara', shirt: '#e58a5b', hair: '#2f2a33' });
      tw.plate('door', `Clara : $h(x) = ${affineTex(b, a)}$`, F.px(9.5), F.py(3), 'pt-plate--door is-no');
      ctx.say(T.clara);
      askChoice(
        ctx,
        sh,
        {
          q: T.claraQ(BUILD_X, b * BUILD_X + a, h(BUILD_X)),
          id: 've-clara',
          list: S.clara,
          key: 'affine',
          form: 'decide',
        },
        () => {
          tw.plate('door', `$h(x) = ${affineTex(a, b)}$`, F.px(9.5), F.py(3), 'pt-plate--door is-ok');
          ctx.say(T.claraOk, 'good');
          ctx.afterVoice(next, 900);
        },
      );
    };

    // ── ÉCRIRE, then the window ──
    const ecrire = () => {
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('affine', 'write');
        ctx.windowOf('affine', () => ctx.finish());
      });
    };

    beats([vivre, build, dire, prevoir, reverse, trap, clara, ecrire]).start();
  },
};
