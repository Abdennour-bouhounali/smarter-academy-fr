/**
 * « Le fablab du collège » — place 3, « Le contrôle des dés » (P3: judging a model). The fablab's printer and its new
 * dice, Sacha's SHAKER that throws a die again and again (a camera counts the faces: one tube of beads per face, a ruler
 * on the left), the red BAND he sets on the tubes (the count a balanced die is expected to give), two trays « Pour le
 * kit » / « À réimprimer ». VIVRE: the blue die, 300 throws, his band (50), the blue die to the kit; the red die, its 6 at
 * 88, refused by the kit, cut in two (a hollow under the 6). DIRE. PRÉVOIR (a die with its throws; his band typed BEFORE
 * the run; a new die after a miss). VARIER (three red faces of ten in one tube; 70 per face asked: how many throws?;
 * Bastien's yellow die after 30 throws, then 900; Bastien's note on the blue die). ÉCRIRE, the window `juger`.
 * Every tally is DATA (story), its order of fall drawn by `field.js › drawsOf`.
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { fr } from '../../kit2d/num';
import {
  DIE_HOME,
  OUT,
  TUBES,
  TRAYS,
  cutDieSvg,
  dieSvg,
  drawsOf,
  printerSvg,
  shakerSvg,
  spreadOf,
  topOf,
  trayCentre,
  traysSvg,
  tubesSvg,
  txt,
  valAt,
  valY,
  who,
  zeroSvg,
  fablabSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  questionCard,
  scene,
  showGesture,
  slide,
  twin,
} from './common';

const SLOT_AT = [490, 100];
const faceNames = (n) => Array.from({ length: n }, (_, i) => String(i + 1));
const nb = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');

export default {
  enter(ctx) {
    const T = ctx.story.talk.des;
    const S = ctx.place.set;
    const sc = scene(ctx, { id: ctx.place.id, art: fablabSvg() });
    const { sh } = sc;
    const st = {
      dice: [
        { id: 'bleu', color: 'bleu', faces: 6, at: 'home' },
        { id: 'rouge', color: 'rouge', faces: 6, at: 'home' },
      ],
      moving: null, // the id of the die his hand carries now
      busy: false,
      tally: null,
      names: [],
      wide: [],
      top: 100,
      band: null,
      bandLive: false,
      faded: false,
      thrown: 0,
      cut: false,
      note: '',
      person: 'Sacha',
      formula: '',
      phase: '',
    };
    // what the walk reads (apps/web/e2e/school-fablab.mjs)
    sh.view.fbState = () => ({
      tally: st.tally ? [...st.tally] : null,
      band: st.band,
      top: st.top,
      thrown: st.thrown,
      busy: st.busy,
      dice: st.dice.map((d) => ({ id: d.id, at: d.at })),
      moving: st.moving,
      cut: st.cut,
    });
    const dieAt = (d) => {
      if (d.at === 'out') return OUT;
      if (d.at === 'home') return DIE_HOME(st.dice.filter((e) => e.at === 'home').indexOf(d));
      if (d.at === 'kit' || d.at === 'redo') {
        const i = st.dice.filter((e) => e.at === d.at).indexOf(d);
        return [TRAYS[d.at].x + 40 + 42 * (i % 3), TRAYS[d.at].y + 74 + 46 * Math.floor(i / 3)];
      }
      return null;
    };

    const paint = () => {
      let things = printerSvg() + traysSvg();
      const inShaker = st.dice.find((d) => d.at === 'shaker');
      things += shakerSvg(st.busy, inShaker ? dieSvg(0, 0, inShaker.color, { faces: inShaker.faces }) : null);
      if (st.thrown) things += txt(735, 200, `${fr(st.thrown)} lancers`, { size: 18, cls: 'fb-countline' });
      if (st.tally) {
        const shown = st.tally.map((t) => Math.min(t, st.top));
        things += tubesSvg({
          tally: shown,
          top: st.top,
          names: st.names,
          wide: st.wide,
          band: st.band === null ? null : Math.min(st.band, st.top),
          bandLive: st.bandLive,
          faded: st.faded,
        });
        if (!st.busy) {
          let x = TUBES.x0;
          st.tally.forEach((t, i) => {
            const w = st.wide.includes(i) ? TUBES.w * 2 + 6 : TUBES.w;
            things += txt(x + w / 2, Math.max(TUBES.top - 6, valY(Math.min(t, st.top), st.top) - 6), fr(t), {
              size: 12,
              cls: 'fb-histnum',
            });
            x += w + (TUBES.pitch - TUBES.w);
          });
        }
      }
      if (st.cut) {
        const [x, y] = trayCentre('redo');
        things += cutDieSvg(x, y + 6);
      }
      for (const d of st.dice) {
        if (d.id === st.moving || d.at === 'shaker' || d.at === 'gone') continue;
        const at = dieAt(d);
        if (at) things += dieSvg(at[0], at[1], d.color, { faces: d.faces });
      }
      if (st.note) {
        const [x, y] = trayCentre('redo');
        things += `<g transform="translate(${x - 40} ${y - 120})"><rect x="-70" y="-26" width="150" height="44" rx="4" fill="#fffbe6" stroke="#d9a441" stroke-width="2"/>${txt(5, 2, st.note, { size: 12, cls: 'fb-caption' })}</g>`;
      }
      if (st.person) things += who(st.person, 196, 704, 0.72);
      things += zeroSvg(72, 704, 0.95);
      sc.set('things', things);
      const m = st.dice.find((d) => d.id === st.moving);
      sc.set(
        'pieces',
        m
          ? (() => {
              const at = dieAt(m);
              return at ? dieSvg(at[0], at[1], m.color, { faces: m.faces, piece: m.id }) : '';
            })()
          : '',
      );
      sc.plate('formula', st.formula, 480, 30, 'fb-formula');
    };
    const die = (id) => st.dice.find((d) => d.id === id);

    // ── the band: slid on the tubes, or typed (the twin writes it back) ──
    let onBand = null;
    slide(ctx, sc, {
      live: (id) => id === 'band' && st.bandLive,
      zone: (at) =>
        st.bandLive && at[0] > 270 && at[0] < 760 && at[1] > TUBES.top - 24 && at[1] < TUBES.bottom + 12
          ? 'band'
          : null,
      move: (id, at) => {
        const v = valAt(at[1], st.top);
        if (v === st.band) return;
        st.band = v;
        paint();
        onBand?.(v);
      },
    });

    // ── THE CARRY: a die to the slot, or to a tray ──
    let onDrop = null; // (id, where) → true: it stays
    carry(ctx, sc, {
      radius: 120,
      piece: (id) => {
        const d = die(id);
        if (!d || st.moving !== id) return null;
        const at = dieAt(d);
        return at ? { at, svg: (x, y) => dieSvg(x, y, d.color, { faces: d.faces }) } : null;
      },
      targets: (id) => {
        const d = die(id);
        if (d?.at === 'home') return [{ c: SLOT_AT, where: 'shaker' }];
        return [
          { c: trayCentre('kit'), where: 'kit' },
          { c: trayCentre('redo'), where: 'redo' },
        ];
      },
      drop: (id, slot) => {
        clearVerdict(ctx);
        return onDrop?.(id, slot.where) ?? false;
      },
      click: (id) => {
        const d = die(id);
        if (d?.at === 'home') {
          clearVerdict(ctx);
          onDrop?.(id, 'shaker');
        }
      },
    });

    /** He carries die `id` to the shaker's slot → `then()`. */
    const load = (id, then) => {
      st.moving = id;
      paint();
      showGesture(ctx, sh, T.loadQ(die(id).color), T.loadHow);
      onDrop = (did, where) => {
        if (where !== 'shaker') return false;
        onDrop = null;
        die(did).at = 'shaker';
        st.moving = null;
        ctx.sfx.tap?.();
        paint();
        then();
        return true;
      };
    };
    /** The shaker throws: `tally` falls in a random order of throws, then `then()`. */
    const run = (tally, { names, wide = [], top }, then) => {
      const order = drawsOf(tally, ctx.rand);
      st.tally = tally.map(() => 0);
      st.names = names;
      st.wide = wide;
      st.top = top;
      st.thrown = 0;
      st.busy = true;
      paint();
      const step = Math.max(1, Math.ceil(order.length / 24));
      let i = 0;
      const tick = () => {
        const to = Math.min(order.length, i + step);
        for (; i < to; i += 1) st.tally[order[i]] += 1;
        st.thrown = i;
        if (i % (step * 4) === 0) ctx.sfx.tap?.();
        if (i < order.length) {
          paint();
          ctx.later(tick, 70);
          return;
        }
        st.busy = false;
        const inShaker = st.dice.find((d) => d.at === 'shaker');
        if (inShaker) inShaker.at = 'out';
        paint();
        then();
      };
      tick();
    };
    /** The start button of the shaker → run. */
    const start = (id, then) => {
      const go = ctx.button(T.startBtn, id, 'k2-btn--go');
      sh.setDock(questionCard(ctx, T.startQ), go);
      go.onclick = () => {
        if (go.disabled) return;
        ctx.touch?.();
        go.disabled = true;
        sh.setDock();
        then();
      };
    };
    /** He carries die `id` to the tray `want`; the other tray answers `refuse` → `then()`. */
    const tray = (id, want, refuse, then) => {
      st.moving = id;
      paint();
      showGesture(ctx, sh, T.trayQ, T.trayHow);
      let first = true;
      onDrop = (did, where) => {
        if (where !== want) {
          first = false;
          ctx.sfx.bad();
          ctx.learn.miss('exact', {});
          ctx.say(refuse, 'bad');
          return false;
        }
        onDrop = null;
        die(did).at = where;
        st.moving = null;
        ctx.sfx.good();
        if (first) ctx.learn.ok('juger', 'apply');
        paint();
        then();
        return true;
      };
    };
    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalBlue, done: k > 0 },
          { text: T.goalRed, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE, goal 1: the blue die ──
    const blue = (next) => {
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.first);
        load('bleu', () =>
          start('de-start-bleu', () =>
            run(S.blue.tally, { names: faceNames(6), top: topOf(50, Math.max(...S.blue.tally)) }, () => {
              st.band = 0;
              st.bandLive = true;
              paint();
              const asked = askNumber(
                ctx,
                sh,
                {
                  q: T.bandQ(S.blue.throws),
                  small: T.bandHow,
                  id: 'de-band',
                  key: 'juger',
                  form: 'apply',
                  ev: ['juger', 50],
                  judge: (v) => {
                    st.band = v;
                    paint();
                    if (v === 50) return true;
                    if (v === 6) return { say: T.band6, family: 'attendu' };
                    if (v === 294) return { say: T.band294, family: 'attendu' };
                    return { say: T.bandNo(fr(v)) };
                  },
                },
                () => {
                  st.bandLive = false;
                  onBand = null;
                  st.formula = '$\\dfrac{1}{6} \\times 300 = 50$';
                  paint();
                  ctx.say(T.bandOk, 'good');
                  ctx.afterVoice(
                    () =>
                      tray('bleu', 'kit', T.blueRedo, () => {
                        goals(1);
                        ctx.say(T.blueOk, 'good');
                        ctx.afterVoice(next, 700);
                      }),
                    600,
                  );
                },
              );
              const write = twin(
                ctx,
                asked.field,
                (v) => v >= 0,
                (v) => {
                  if (!st.bandLive) return;
                  st.band = v;
                  paint();
                },
              );
              onBand = (v) => write(v);
            }),
          ),
        );
      }, 300);
    };

    // ── VIVRE, goal 2: the red die ──
    const red = (next) => {
      st.formula = '';
      st.tally = null;
      st.thrown = 0;
      st.band = null;
      paint();
      ctx.say(T.red);
      ctx.afterVoice(() => {
        load('rouge', () =>
          start('de-start-rouge', () => {
            st.band = 50;
            run(S.red.tally, { names: faceNames(6), top: topOf(50, Math.max(...S.red.tally)) }, () => {
              ctx.afterVoice(
                () =>
                  tray('rouge', 'redo', T.redKit, () => {
                    die('rouge').at = 'gone';
                    st.cut = true;
                    goals(2);
                    paint();
                    ctx.say(T.redCut);
                    ctx.afterVoice(() => {
                      ctx.say(T.model);
                      ctx.afterVoice(() => {
                        ctx.say(T.doubt);
                        ctx.afterVoice(next, 600);
                      }, 400);
                    }, 400);
                  }),
                300,
              );
            });
          }),
        );
      }, 300);
    };

    // ── DIRE: back to the blue die's tubes ──
    const dire = (next) => {
      sh.goals(null);
      st.tally = [...S.blue.tally];
      st.thrown = S.blue.throws;
      st.band = 50;
      st.top = topOf(50, Math.max(...S.blue.tally));
      st.names = faceNames(6);
      st.wide = [];
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.dire1Q, id: 'de-dire1', list: S.dire1, key: 'juger', form: 'explain' }, () => {
            ctx.say(T.named1, 'good');
            ctx.afterVoice(
              () =>
                askChoice(
                  ctx,
                  sh,
                  { q: T.dire2Q, id: 'de-dire2', list: S.dire2, key: 'juger', form: 'explain' },
                  () => {
                    ctx.say(T.named2, 'good');
                    st.formula = '$\\text{effectif attendu} = p \\times n$';
                    paint();
                    ctx.afterVoice(next, 800);
                  },
                ),
              400,
            );
          }),
        300,
      );
    };

    // ── PRÉVOIR: a die and its throws; his band BEFORE the run ──
    const predict = (next) => {
      let k = 0;
      let first = true;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const expected = c.throws / c.faces;
        const d = { id: `p${k}`, color: c.color, faces: c.faces, at: 'shaker' };
        st.dice = st.dice.filter((e) => e.at === 'kit' || e.at === 'redo');
        st.dice.push(d);
        st.tally = Array(c.faces).fill(0);
        st.names = faceNames(c.faces);
        st.wide = [];
        st.top = topOf(expected, Math.max(...c.tally));
        st.thrown = 0;
        st.band = 0;
        st.bandLive = true;
        st.formula = '';
        paint();
        const f = ctx.field('bande', '', `de-pred-${k}`);
        const go = ctx.button(T.predBtn, `de-pred-${k}-ok`, 'k2-btn--go');
        sh.setDock(questionCard(ctx, T.predQ(c), T.bandHow), f.node, go);
        f.focus();
        const write = twin(
          ctx,
          f,
          (v) => v >= 0,
          (v) => {
            if (!st.bandLive) return;
            st.band = v;
            paint();
          },
        );
        onBand = (v) => write(v);
        go.onclick = () => {
          if (go.disabled) return;
          ctx.touch?.();
          const v = f.value();
          if (v === null || v < 0) {
            ctx.sfx.bad();
            ctx.say(KIT_SAY.typeNumber, 'bad');
            return;
          }
          clearVerdict(ctx);
          go.disabled = true;
          f.lock(true);
          st.band = v;
          st.bandLive = false;
          onBand = null;
          const ok = Math.abs(v - expected) < 1e-9;
          if (first) ctx.evidence(true, 'juger', expected, v);
          run(c.tally, { names: faceNames(c.faces), top: st.top }, () => {
            if (ok) {
              ctx.sfx.good();
              if (first) ctx.learn.ok('juger', 'predict');
              st.formula = `$\\dfrac{1}{${c.faces}} \\times ${nb(c.throws)} = ${expected}$`;
              paint();
              ctx.say(T.predOk, 'good');
              ctx.afterVoice(why, 900);
              return;
            }
            first = false;
            ctx.sfx.bad();
            ctx.learn.miss('attendu', {});
            ctx.say(T.predNo(c.faces), 'bad');
            ctx.afterVoice(() => {
              k += 1;
              deal();
            }, 1600);
          });
        };
      };
      const why = () =>
        askChoice(ctx, sh, { q: T.whyQ, id: 'de-why', list: S.predWhy, key: 'juger', form: 'explain' }, () => {
          const d = st.dice.find((e) => e.at === 'out');
          if (!d) {
            next();
            return;
          }
          // the die he judged goes to the kit by his hand (the other tray only glides it back)
          st.moving = d.id;
          paint();
          showGesture(ctx, sh, T.kitQ, T.trayHow);
          onDrop = (id, where) => {
            if (where !== 'kit') return false;
            onDrop = null;
            die(id).at = 'kit';
            st.moving = null;
            ctx.sfx.good();
            paint();
            next();
            return true;
          };
        });
      ctx.say(T.predict);
      ctx.afterVoice(() => askEstimate(ctx, sh, { q: T.estQ, choices: S.estimate, id: 'de-est' }, () => deal()), 300);
    };

    // ── VARIER: three red faces of ten in one tube ──
    const red3 = (next) => {
      const R = S.red3;
      const expected = (R.red * R.throws) / R.faces;
      const others = spreadOf(R.throws - R.seen, R.faces - R.red);
      const tally = [R.seen, ...others];
      const names = ['1-2-3', ...Array.from({ length: R.faces - R.red }, (_, i) => String(R.red + 1 + i))];
      st.dice = st.dice.filter((e) => e.at === 'kit' || e.at === 'redo');
      st.dice.push({ id: 'dix', color: 'rouge', faces: R.faces, at: 'shaker' });
      st.tally = Array(tally.length).fill(0);
      st.names = names;
      st.wide = [0];
      st.top = topOf(expected, R.seen);
      st.thrown = 0;
      st.band = 0;
      st.bandLive = true;
      st.formula = '';
      paint();
      ctx.say(T.red3);
      ctx.afterVoice(() => {
        const asked = askNumber(
          ctx,
          sh,
          {
            q: T.red3Q,
            small: T.red3Small,
            id: 'de-red3',
            key: 'juger',
            form: 'apply',
            ev: ['juger', expected],
            judge: (v) => {
              st.band = v;
              paint();
              if (v === expected) return true;
              if (v === R.throws / R.faces) return { say: T.red3One, family: 'une-par-couleur' };
              return { say: T.red3No(fr(v)), family: 'attendu' };
            },
          },
          () => {
            st.bandLive = false;
            onBand = null;
            st.formula = `$\\dfrac{3}{10} \\times 1\\,100 = ${expected}$`;
            run(tally, { names, wide: [0], top: st.top }, () => {
              ctx.say(T.red3Ok, 'good');
              ctx.afterVoice(next, 900);
            });
          },
        );
        const write = twin(
          ctx,
          asked.field,
          (v) => v >= 0,
          (v) => {
            if (!st.bandLive) return;
            st.band = v;
            paint();
          },
        );
        onBand = (v) => write(v);
      }, 300);
    };

    // ── VARIER, the way back: 70 per face asked, how many throws? ──
    const asked = (next) => {
      const A = S.asked;
      st.dice = st.dice.filter((e) => e.at === 'kit' || e.at === 'redo');
      st.dice.push({ id: 'vert2', color: 'vert', faces: 6, at: 'shaker' });
      st.tally = Array(6).fill(0);
      st.names = faceNames(6);
      st.wide = [];
      st.top = topOf(A.each, A.each);
      st.thrown = 0;
      st.band = A.each;
      st.bandLive = false;
      st.formula = '';
      st.person = 'Mme Ferrand';
      paint();
      ctx.say(T.asked);
      const want = A.each * 6;
      ctx.afterVoice(() => {
        let tries = 0;
        const f = ctx.field('lancers', '', 'de-asked');
        const go = ctx.button(T.predBtn, 'de-asked-ok', 'k2-btn--go');
        sh.setDock(questionCard(ctx, T.askedQ, T.askedSmall), f.node, go);
        f.focus();
        go.onclick = () => {
          if (go.disabled || st.busy) return;
          ctx.touch?.();
          const v = f.value();
          if (v === null || !Number.isInteger(v) || v < 6 || v > 3000) {
            ctx.sfx.bad();
            ctx.say(KIT_SAY.typeNumber, 'bad');
            return;
          }
          clearVerdict(ctx);
          tries += 1;
          if (tries === 1) ctx.evidence(true, 'juger', want, v);
          const ok = v === want;
          go.disabled = true;
          st.dice.find((e) => e.id === 'vert2').at = 'shaker';
          run(ok ? A.tally : spreadOf(v, 6), { names: faceNames(6), top: st.top }, () => {
            if (ok) {
              f.lock(true);
              ctx.sfx.good();
              if (tries === 1) ctx.learn.ok('juger', 'reverse');
              st.formula = `$70 \\times 6 = ${want}$`;
              paint();
              ctx.say(T.askedOk, 'good');
              ctx.afterVoice(next, 900);
              return;
            }
            ctx.sfx.bad();
            ctx.learn.miss('attendu', {});
            ctx.say(v > want ? T.askedHigh : T.askedLow, 'bad');
            go.disabled = false;
            f.input.select();
          });
        };
      }, 300);
    };

    // ── VARIER, the trap: Bastien's yellow die after 30 throws ──
    const yellow = (next) => {
      const Y = S.yellow;
      st.dice = st.dice.filter((e) => e.at === 'kit' || e.at === 'redo');
      st.dice.push({ id: 'jaune', color: 'jaune', faces: 6, at: 'out' });
      st.person = 'Bastien';
      st.tally = [...Y.tally];
      st.names = faceNames(6);
      st.wide = [];
      st.top = topOf(Y.throws / 6, Math.max(...Y.tally));
      st.thrown = Y.throws;
      st.band = Y.throws / 6;
      st.formula = '';
      paint();
      ctx.say(T.yellow);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.yellowQ, id: 'de-yellow', list: S.yellowWhy, key: 'juger', form: 'decide' }, () => {
            ctx.say(T.yellowOk, 'good');
            die('jaune').at = 'shaker';
            st.band = Y.more / 6;
            ctx.afterVoice(
              () =>
                run(Y.moreTally, { names: faceNames(6), top: topOf(Y.more / 6, Math.max(...Y.moreTally)) }, () => {
                  die('jaune').at = 'kit';
                  paint();
                  ctx.say(T.yellowMore, 'good');
                  ctx.afterVoice(next, 900);
                }),
              300,
            );
          }),
        300,
      );
    };

    // ── VARIER: Bastien's note on the blue die ──
    const note = (next) => {
      const b = die('bleu');
      b.at = 'redo';
      st.cut = false;
      st.note = '5 : 55 fois, à réimprimer';
      st.tally = [...S.blue.tally];
      st.names = faceNames(6);
      st.wide = [];
      st.top = topOf(50, Math.max(...S.blue.tally));
      st.thrown = S.blue.throws;
      st.band = 50;
      paint();
      ctx.say(T.note);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.noteQ, id: 'de-note', list: S.noteWhy, key: 'juger', form: 'decide' }, () => {
            ctx.say(T.noteFix);
            st.moving = 'bleu';
            paint();
            showGesture(ctx, sh, T.noteFix, T.trayHow);
            onDrop = (id, where) => {
              if (where !== 'kit') return false;
              onDrop = null;
              die(id).at = 'kit';
              st.moving = null;
              st.note = '';
              ctx.sfx.good();
              paint();
              ctx.say(T.noteOk, 'good');
              ctx.afterVoice(next, 800);
              return true;
            };
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      sh.setDock();
      st.formula = '';
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok('juger', 'write');
        ctx.windowOf('juger', () => ctx.finish());
      });
    };

    paint();
    beats([blue, red, dire, predict, red3, asked, yellow, note, ecrire]).start();
  },
};
