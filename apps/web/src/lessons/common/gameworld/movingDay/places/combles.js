/**
 * « Le jour du déménagement » — place 3, « Sous le toit » (P3: a length through a chain of properties, found by going
 * up from the question). The attic's cross-section at 2 px a cm (`field.js › apx`): A the eaves corner, the straight
 * slope up to E above M, the flat ceiling; the hatch's template lying on the floor from its hinge H; the telescopic
 * pole standing at M. VIVRE: the question's « ? » tapped open, the two lengths to compare tapped on the section; the
 * hatch turned up about H (a rotation keeps 77 cm); the pole carried from M to H (two perpendiculars, then Thalès or the
 * homothety of centre A), its height TYPED — HIS pole stays on the section; « Ouvrir ▸ » and the hatch knocks. The desk
 * of the store on the knee wall: the room under the slope, then the closed plateau's top, typed. DIRE ×2; PRÉVOIR (a
 * hatch dealt, the room above its hinge typed, HIS hatch opened; a new one after a miss); VARIER (the hinge moved back
 * until the hatch grazes; the broken roof where Thalès has no aligned points; Rémi's upside-down quotient); ÉCRIRE.
 * « The drawing never decides »: 77 cm against 76 cm is 2 px, and no readout is offered.
 */
import {
  ATTIC,
  apx,
  atticDecor,
  brokenAt,
  hatchSvg,
  hatchTip,
  kneeWallSvg,
  knockOf,
  pickSvg,
  poleSvg,
  roofSvg,
  round,
  slopeAt,
  texN,
  who,
  zeroSvg,
} from '../field';
import {
  animate,
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  dock,
  same,
  scene,
  tap,
  turnGrip,
} from './common';

export default {
  enter(ctx) {
    const T = ctx.story.talk.combles;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: atticDecor() });
    const { sh } = sc;
    const height = (x) => slopeAt(x, S.ME, S.AM);
    const st = {
      broken: false,
      plank: true,
      hatch: { at: S.AH, len: S.hatch, deg: 0 },
      other: null, // the hatch on the other side, opened by the world
      grip: false,
      pole: { at: S.AM, h: S.ME, label: '' },
      poleLive: false,
      qMark: false,
      picks: [],
      pickLive: false,
      wall: false,
      his: null,
      formula: '',
      who: 'Margaux',
      askCard: '',
    };
    // what the walk reads (apps/web/e2e/moving-day.mjs)
    sh.view.mvState = () => ({
      deg: st.hatch?.deg ?? null,
      hinge: st.hatch?.at ?? null,
      pole: { ...st.pole },
      picks: [...st.picks],
      broken: st.broken,
      wall: st.wall,
      his: st.his,
    });

    const paint = () => {
      let things = roofSvg(S, { broken: st.broken, plank: st.plank });
      let pieces = '';
      let front = '';
      const plates = [];
      if (st.wall) things += kneeWallSvg(S);
      if (st.hatch) {
        things += hatchSvg(st.hatch.at, st.hatch.len, st.hatch.deg, { grip: st.grip });
        const Hp = apx([st.hatch.at, 0]);
        const tip = hatchTip(st.hatch.at, st.hatch.len, st.hatch.deg);
        const a = (st.hatch.deg * Math.PI) / 180;
        plates.push([
          'm-hatch',
          `$${texN(st.hatch.len)}$ cm`,
          round((Hp[0] + tip[0]) / 2 + 34 * Math.sin(a), 1),
          round((Hp[1] + tip[1]) / 2 + 26 * Math.cos(a), 1),
          'mv-measure',
        ]);
        plates.push(['m-ah', `$${texN(st.hatch.at)}$ cm`, round((apx([0, 0])[0] + Hp[0]) / 2, 1), 684, 'mv-measure']);
      }
      if (st.other) things += hatchSvg(st.other.at, st.other.len, st.other.deg, { cls: 'is-other' });
      if (st.his !== null) things += poleSvg(st.pole.at, st.his, { cls: 'is-his' });
      const poleNode = poleSvg(st.pole.at, st.pole.h, { id: st.poleLive ? 'pole' : '' });
      if (st.poleLive) pieces += poleNode;
      else things += poleNode;
      const top = apx([st.pole.at, st.pole.h]);
      if (st.pole.label) plates.push(['m-pole', st.pole.label, top[0] + 46, top[1] + 30, 'mv-measure is-pole']);
      if (st.pickLive || st.picks.length) front += pickSvg(S, st.picks);
      if (st.qMark) front += `<g data-mv-tap="q:open" class="mv-qmark"><circle cx="412" cy="110" r="26"/></g>`;
      const M = apx([S.AM, 0]);
      const E = apx([S.AM, S.ME]);
      plates.push(['m-me', `$${S.ME}$ cm`, M[0] + 46, (M[1] + E[1]) / 2, 'mv-measure']);
      plates.push(['m-am', `$${S.AM}$ cm`, (apx([0, 0])[0] + M[0]) / 2 + 120, 700, 'mv-measure']);
      if (st.askCard) plates.push(['askcard', st.askCard, 220, 110, 'mv-askcard']);
      if (st.qMark) plates.push(['qmark', '?', 412, 110, 'mv-qtext']);
      front += who(st.who, 790, ATTIC.floor, 0.6) + zeroSvg(890, ATTIC.floor, 0.66);
      sc.set('things', things);
      sc.set('pieces', pieces);
      sc.set('front', front);
      for (const k of sc.sh.scene.querySelectorAll('[data-mv-plate]'))
        if (/^(m-|askcard|qmark)/.test(k.dataset.mvPlate)) k.remove();
      for (const p of plates) sc.plate(...p);
      sc.plate('formula', st.formula, 480, 42, 'mv-formula');
    };

    // ── the gestures: the « ? », the lengths, the hatch's grip, the pole ──
    let onQ = () => {};
    let onPick = () => {};
    let onTurned = () => {};
    let onPole = () => {};
    tap(
      ctx,
      sc,
      'q',
      () => onQ(),
      () => st.qMark,
    );
    tap(
      ctx,
      sc,
      'pick',
      (id) => onPick(id),
      () => st.pickLive,
    );
    turnGrip(ctx, sc, 'hatch', {
      live: () => st.grip,
      angleOf: ([x, y]) => {
        const Hp = apx([st.hatch.at, 0]);
        const a = (Math.atan2(Hp[1] - y, x - Hp[0]) * 180) / Math.PI;
        return Math.max(0, Math.min(90, Math.round(a)));
      },
      move: (deg) => {
        st.hatch.deg = deg;
        paint();
      },
      end: (deg) => {
        st.hatch.deg = deg >= 85 ? 90 : deg;
        paint();
        if (st.hatch.deg === 90) onTurned();
      },
      click: () =>
        animate(
          ctx,
          6,
          50,
          (k) => {
            st.hatch.deg = Math.round(90 * k);
            paint();
          },
          () => onTurned(),
        ),
    });
    const Hx = () => apx([st.hatch.at, 0])[0];
    carry(ctx, sc, {
      piece: (id) =>
        id === 'pole' && st.poleLive
          ? {
              at: apx([st.pole.at, st.pole.h / 2]),
              svg: (x, y) =>
                poleSvg(S.AM, S.ME).replace(
                  '<g ',
                  `<g transform="translate(${round(x - apx([S.AM, 0])[0], 2)} ${round(y - apx([S.AM, S.ME / 2])[1], 2)})" `,
                ),
            }
          : null,
      targets: () => [{ c: [Hx(), apx([0, S.ME / 2])[1]] }],
      drop: () => {
        onPole();
        return true;
      },
      click: () => st.poleLive && onPole(),
      miss: () => clearVerdict(ctx),
      radius: 140,
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalHatch, done: k > 0 },
          { text: T.goalDesk, done: k > 1 },
        ],
        ctx.place.name,
      );
    /** The hatch opened from lying flat: it stops where it knocks, or stands free. */
    const open = (at, len, shape, done) => {
      const stop = knockOf(at, len, shape) ?? 90;
      st.hatch = { at, len, deg: 0 };
      paint();
      animate(
        ctx,
        10,
        60,
        (k) => {
          st.hatch.deg = round(stop * k, 2);
          paint();
        },
        () => {
          if (stop < 90) ctx.sfx.bad();
          else ctx.sfx.good();
          done(stop < 90);
        },
      );
    };

    // ── VIVRE 1: the hatch ──
    const hatch = (next) => {
      paint();
      goals(0);
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        st.who = 'Élise';
        paint();
        ctx.say(T.plan);
        ctx.afterVoice(() => {
          st.who = 'Margaux';
          st.askCard = T.askCardQ;
          st.qMark = true;
          paint();
          ctx.say(T.ask);
          ctx.afterVoice(() => {
            ctx.say(T.near);
            dock(ctx, sh, T.splitQ, T.splitHow);
          }, 300);
        }, 300);
      }, 300);
      // the « ? » opens into the lengths it needs
      onQ = () => {
        st.qMark = false;
        st.askCard = T.askOpenQ;
        st.pickLive = true;
        ctx.sfx.tap?.();
        paint();
        dock(ctx, sh, T.pickQ, T.pickHow);
      };
      let pickMiss = false;
      onPick = (id) => {
        if (st.picks.includes(id)) return;
        clearVerdict(ctx);
        const p = S.pickList.find((x) => x.id === id);
        if (!p.right) {
          pickMiss = true;
          ctx.sfx.bad();
          ctx.say(id === 'pente' ? T.pickSlope : T.pickFloor, 'bad');
          return;
        }
        st.picks = [...st.picks, id];
        ctx.sfx.tap?.();
        paint();
        if (st.picks.length === 2) {
          st.pickLive = false;
          if (!pickMiss) ctx.learn.ok(KEY, 'choose');
          paint();
          ctx.say(T.pickOk, 'good');
          ctx.afterVoice(() => {
            st.grip = true;
            paint();
            dock(ctx, sh, T.turnQ, T.turnHow);
          }, 400);
        }
      };
      // the hatch turned up: which card keeps its 77 cm?
      onTurned = () => {
        if (!st.grip) return;
        st.grip = false;
        paint();
        askChoice(ctx, sh, { q: T.hatchCardQ, id: 'co-hatch', list: S.hatchCards }, () => {
          st.formula = `$HT' = HT = ${S.hatch}$ cm`;
          paint();
          ctx.say(T.hatchStep, 'good');
          ctx.afterVoice(() => {
            st.hatch.deg = 0;
            st.poleLive = true;
            paint();
            dock(ctx, sh, T.poleQ, T.poleHow);
          }, 500);
        });
      };
      // the pole carried to H: its height through two cards, then typed
      onPole = () => {
        st.poleLive = false;
        st.pole = { at: S.AH, h: height(S.AH), label: '?' };
        ctx.sfx.tap?.();
        paint();
        ctx.say(T.poleDone);
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.parQ, id: 'co-par', list: S.parCards }, () => {
              st.formula = '$(HK) \\perp (AM)$ et $(ME) \\perp (AM)$, donc $(HK) \\parallel (ME)$';
              paint();
              ctx.say(T.parStep, 'good');
              ctx.afterVoice(
                () =>
                  askChoice(ctx, sh, { q: T.hkQ, id: 'co-hk', list: S.hkCards }, () => {
                    st.formula = `$\\dfrac{AH}{AM} = \\dfrac{HK}{ME}$ : $\\dfrac{${S.AH}}{${S.AM}} = \\dfrac{HK}{${S.ME}}$`;
                    paint();
                    ctx.say(T.hkStep, 'good');
                    ctx.afterVoice(typeHK, 500);
                  }),
                500,
              );
            }),
          300,
        );
      };
      const right = height(S.AH);
      const typeHK = () =>
        askNumber(
          ctx,
          sh,
          {
            q: T.typeQ,
            small: T.typeSmall,
            id: 'co-hk-n',
            unit: 'cm',
            key: KEY,
            form: 'write',
            ev: [KEY, right],
            judge: (v) => {
              if (same(v, right)) {
                st.his = null;
                st.pole.label = `$${right}$ cm`;
                paint();
                return true;
              }
              st.his = v > 0 && v < 260 ? v : null;
              st.pole.label = `$${texN(v)}$ cm`;
              paint();
              if (v > right) return { say: T.poleHigh(v), family: same(v, S.remi) ? 'inverse' : undefined };
              return { say: T.poleLow(v, right - v) };
            },
          },
          () => {
            st.formula = `$HK = ${S.ME} \\times ${S.AH} \\div ${S.AM} = ${right}$ cm`;
            paint();
            ctx.say(T.poleOk, 'good');
            ctx.afterVoice(
              () =>
                askChoice(
                  ctx,
                  sh,
                  { q: T.compareQ, id: 'co-compare', list: S.compareList, key: KEY, form: 'decide' },
                  () => {
                    const b = ctx.button(T.openBtn, 'co-open', 'k2-btn--go');
                    dock(ctx, sh, T.openQ, '', b);
                    b.onclick = () => {
                      b.disabled = true;
                      open(S.AH, S.hatch, height, () => {
                        ctx.say(T.knock, 'good');
                        ctx.afterVoice(() => {
                          st.who = 'Élise';
                          paint();
                          ctx.say(T.elise);
                          ctx.afterVoice(() => {
                            st.other = { at: S.other, len: S.hatch, deg: 90 };
                            paint();
                            ctx.say(T.other, 'good');
                            ctx.afterVoice(() => {
                              goals(1);
                              next();
                            }, 700);
                          }, 400);
                        }, 400);
                      });
                    };
                  },
                ),
              500,
            );
          },
        );
    };

    // ── VIVRE 2: the desk on the knee wall ──
    const desk = (next) => {
      st.hatch = null;
      st.other = null;
      st.picks = [];
      st.his = null;
      st.wall = true;
      st.pole = { at: S.AM, h: S.ME, label: '' };
      st.formula = '';
      st.who = 'Margaux';
      st.askCard = '';
      paint();
      sh.setDock();
      ctx.say(T.desk);
      const room = height(S.wall);
      const top = S.hinge + S.plateau;
      ctx.afterVoice(() => {
        ctx.say(T.deskAsk);
        ctx.afterVoice(
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.roomQ,
                small: T.roomSmall,
                id: 'co-room',
                unit: 'cm',
                key: KEY,
                form: 'write',
                ev: [KEY, room],
                judge: (v) => {
                  st.pole = { at: S.wall + 8, h: Math.min(Math.max(v, 1), 300), label: `$${texN(v)}$ cm` };
                  paint();
                  if (same(v, room)) return true;
                  return v > room ? { say: T.roomHigh(v) } : { say: T.roomLow(v, room - v) };
                },
              },
              () => {
                st.pole = { at: S.wall + 8, h: room, label: `$${room}$ cm` };
                paint();
                ctx.say(T.roomOk, 'good');
                ctx.afterVoice(
                  () =>
                    askNumber(
                      ctx,
                      sh,
                      {
                        q: T.topQ,
                        small: T.topSmall,
                        id: 'co-top',
                        unit: 'cm',
                        judge: (v) => (same(v, top) ? true : { say: T.topNo(v) }),
                      },
                      () => {
                        st.formula = `$${S.hinge} + ${S.plateau} = ${top}$ cm $< ${room}$ cm`;
                        paint();
                        ctx.say(T.topOk, 'good');
                        ctx.afterVoice(() => {
                          goals(2);
                          next();
                        }, 800);
                      },
                    ),
                  500,
                );
              },
            ),
          300,
        );
      }, 300);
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
          600,
        );
      });
    };

    // ── PRÉVOIR: a hatch dealt; the room above its hinge typed; HIS hatch opened ──
    const predict = (next) => {
      st.wall = false;
      st.pole = { at: S.AM, h: S.ME, label: '' };
      let n = 0;
      const deal = () => {
        const c = S.predict[n % S.predict.length];
        const right = height(c.at);
        st.hatch = { at: c.at, len: c.hatch, deg: 0 };
        st.his = null;
        st.formula = `$AH = ${texN(c.at)}$ cm, trappe de $${c.hatch}$ cm`;
        paint();
        askEstimate(ctx, sh, { q: T.estimateQ, choices: T.estimate, id: `co-est-${n}` }, () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.predictQ(c),
              small: T.predictSmall,
              id: `co-pred-${n}`,
              unit: 'cm',
              key: KEY,
              form: 'predict',
              ev: [KEY, right],
              judge: (v) => {
                st.pole = { at: c.at, h: Math.min(Math.max(v, 1), 300), label: `$${texN(v)}$ cm` };
                paint();
                if (same(v, right)) return true;
                ctx.later(
                  () =>
                    ctx.afterVoice(() => {
                      n += 1;
                      deal();
                    }, 1400),
                  300,
                );
                return { say: T.predNo(v), next: true };
              },
            },
            () => {
              st.pole = { at: c.at, h: right, label: `$${texN(right)}$ cm` };
              paint();
              open(c.at, c.hatch, height, (knocked) => {
                st.formula = `$${texN(right)}$ cm ${knocked ? '<' : '>'} $${c.hatch}$ cm`;
                paint();
                ctx.say(knocked ? T.predKnock : T.predFree, 'good');
                ctx.afterVoice(next, 800);
              });
            },
          ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the reverse — how far back the hinge must go ──
    const reverse = (next) => {
      st.pole = { at: S.AM, h: S.ME, label: '' };
      st.hatch = { at: S.AH, len: S.hatch, deg: 0 };
      st.formula = `$\\dfrac{HK}{${S.ME}} = \\dfrac{AH}{${S.AM}}$`;
      st.who = 'Élise';
      paint();
      sh.setDock();
      ctx.say(T.reverse);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.reverseQ,
              small: T.reverseSmall,
              id: 'co-rev',
              unit: 'cm',
              key: KEY,
              form: 'reverse',
              ev: [KEY, S.reverse],
              judge: (v) => {
                if (v > 0 && v < S.AM - S.hatch) {
                  st.hatch = { at: v, len: S.hatch, deg: knockOf(v, S.hatch, height) ?? 90 };
                  st.pole = { at: v, h: height(v), label: '' };
                }
                paint();
                if (same(v, S.reverse)) return true;
                return v < S.reverse ? { say: T.revLow(v) } : { say: T.revHigh(v) };
              },
            },
            () => {
              st.formula = `$AH = ${S.hatch} \\times ${S.AM} \\div ${S.ME} = ${texN(S.reverse)}$ cm`;
              paint();
              ctx.say(T.revOk, 'good');
              ctx.afterVoice(next, 800);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — the broken roof next door ──
    const trap = (next) => {
      st.broken = true;
      st.plank = false;
      st.hatch = { at: S.AH, len: S.hatch, deg: 0 };
      st.pole = { at: S.AM, h: S.ME, label: '' };
      st.formula = '';
      st.who = 'Rémi';
      paint();
      sh.setDock();
      ctx.say(T.trap);
      ctx.afterVoice(() => {
        ctx.say(T.trapRemi);
        ctx.afterVoice(
          () =>
            askChoice(ctx, sh, { q: T.trapQ, id: 'co-trap', list: S.trapList, key: KEY, form: 'decide' }, () => {
              const h = brokenAt(S.AH, S.ME, S.AM, [S.bend.x, S.bend.y]);
              st.pole = { at: S.AH, h, label: `$${texN(h)}$ cm` };
              paint();
              ctx.say(T.trapPole, 'good');
              ctx.afterVoice(next, 800);
            }),
          300,
        );
      }, 300);
    };

    // ── VARIER: Rémi's upside-down quotient ──
    const remi = (next) => {
      st.broken = false;
      st.plank = true;
      st.pole = { at: S.AH, h: height(S.AH), label: '' };
      st.his = null;
      st.formula = '';
      paint();
      sh.setDock();
      ctx.say(T.remi);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.remiQ, id: 'co-remi', list: S.remiList, key: KEY, form: 'decide' }, () => {
            st.formula = `$\\dfrac{HK}{${S.ME}} = \\dfrac{${S.AH}}{${S.AM}}$`;
            paint();
            ctx.say(T.remiOk, 'good');
            ctx.afterVoice(next, 800);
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
    beats([hatch, desk, dire, predict, reverse, trap, remi, ecrire]).start();
  },
};
