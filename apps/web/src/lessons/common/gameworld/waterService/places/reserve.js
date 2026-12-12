/**
 * « Le service des eaux » — place 3, « La réserve » (P3: the exponent of 10 between two units of area or volume). The
 * visitors' room: the empty demonstration cage of 1 m (cavalier, 30 px a dm, its depth at 45° halved), a pile of
 * one-litre bricks (1 dm cubes). He carries a first brick to the corner, then SWEEPS: its side dragged along the
 * bottom edge (a row of 10), the row dragged into the depth (a floor of 10 × 10 = 10²), the floor raised (10 layers:
 * 10³ bricks, 1 m³ = 10³ L); in the loupe the same sweeps inside one brick give 10² cm², 10³ cm³ — so 10⁴ cm² in a m²,
 * 10⁶ cm³ in a m³. DIRE, PRÉVOIR (a number typed: the cage counts it; a new measure after a miss), VARIER (the
 * tarpaulin toward a bigger unit; the hose has one direction; Bastien's 400 cm² laid as a strip on 4 m²), ÉCRIRE.
 */
import {
  CAGE,
  LOUPE,
  boxSvg,
  brickAt,
  cageFrameSvg,
  cav,
  handleSvg,
  label,
  pileSvg,
  reserveDecor,
  reservePlateSvg,
  texN,
  txtN,
  unitTex,
  who,
  zeroSvg,
} from '../field';
import {
  askChoice,
  askEstimate,
  askNumber,
  beats,
  carry,
  clearVerdict,
  glideValue,
  same,
  scene,
  showGesture,
  slide,
} from './common';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export default {
  enter(ctx) {
    const T = ctx.story.talk.reserve;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const sc = scene(ctx, { id: ctx.place.id, art: reserveDecor() });
    const { sh } = sc;
    const st = {
      phase: 'intro',
      cage: null, // { a, b, c } the bricks swept in the cage (null: none yet)
      loupe: null, // { a, b, c } the centimetre cubes swept in the loupe
      live: null, // the handle that answers: 'row' | 'depth' | 'up' | 'lrow' | 'ldepth' | 'lup'
      brick: false, // the first brick can be carried
      plate: [],
      count: null, // { his, real, unit }
      floors: null, // { v, n, label } squares of 1 m² covered
      strip: null, // Bastien's strip on a floor of 4 m × 1 m
      formula: '$1 \\text{ m} = 10 \\text{ dm}$',
      onEnd: null,
    };
    sh.view.wsState = () => ({
      phase: st.phase,
      cage: st.cage,
      loupe: st.loupe,
      live: st.live,
      brick: st.brick,
      count: st.count,
    });

    /** The handles of a box of cage `C` at the state `b` (row: its right side; depth: its back; up: its top). */
    const handles = (C, b, pre) => {
      if (!b) return '';
      const id = st.live;
      if (id === `${pre}row`) {
        const [x, y] = cav(C, b.a, 0, 0.5);
        return handleSvg(id, x, y, true, 'x');
      }
      if (id === `${pre}depth`) {
        const [x, y] = cav(C, b.a / 2, b.b, b.c);
        return handleSvg(id, x, y, true, 'd');
      }
      if (id === `${pre}up`) {
        const [x, y] = cav(C, b.a / 2, b.b / 2, b.c);
        return handleSvg(id, x, y, true, 'y');
      }
      return '';
    };

    const paint = () => {
      let things = reservePlateSvg(st.plate);
      things += cageFrameSvg(CAGE, { ruler: 'dm' });
      if (st.cage) things += boxSvg(CAGE, st.cage.a, st.cage.b, st.cage.c);
      things += cageFrameSvg(CAGE, { back: false, ruler: 'dm' }).replace(/<text[^>]*>[^<]*<\/text>/, '');
      if (st.cage) {
        const n = st.cage.a * st.cage.b * st.cage.c;
        const [x, y] = cav(CAGE, 10, 10, Math.max(st.cage.c, 1));
        things += label(x - 4, y - 12, `${txtN(n)} brique${n > 1 ? 's' : ''}`, 'ws-count-line', 'end');
      }
      if (st.loupe !== undefined && !st.count && !st.floors && !st.strip) {
        things += cageFrameSvg(LOUPE, { ruler: 'cm' });
        if (st.loupe) {
          things += boxSvg(LOUPE, st.loupe.a, st.loupe.b, st.loupe.c, 'ws-brick ws-brick--cm');
          const n = st.loupe.a * st.loupe.b * st.loupe.c;
          things += label(754, 252, `${txtN(n)} cube${n > 1 ? 's' : ''} d’un cm`, 'ws-count-line');
        }
      }
      if (st.count) {
        things += label(754, 300, `${txtN(st.count.v)} ${st.count.from} en ${st.count.to}`, 'ws-caption');
        things += label(754, 360, `ton nombre : ${txtN(st.count.his)}`, 'ws-count-line is-his');
        if (st.count.shown) things += label(754, 410, `le compte : ${txtN(st.count.real)}`, 'ws-count-line');
        things += label(
          754,
          470,
          `1 ${st.count.from.replace(/[²³]/, '')}${st.count.from.slice(-1)} = 10${'⁰¹²³⁴⁵⁶'[st.count.exp]} ${st.count.to}`,
          'ws-caption',
        );
      }
      if (st.floors) {
        const { v, n } = st.floors;
        for (let i = 0; i < n; i += 1) {
          const x = 590 + i * 86;
          const f = clamp(v - i, 0, 1);
          things += `<rect class="ws-floor" x="${x}" y="330" width="80" height="80"/>`;
          if (f > 0) things += `<rect class="ws-tarp" x="${x}" y="330" width="${80 * f}" height="80"/>`;
        }
        things +=
          label(754, 310, 'des fonds de 1 m²', 'ws-caption') + label(754, 450, st.floors.label, 'ws-count-line is-his');
      }
      if (st.strip) {
        things += `<rect class="ws-floor" x="594" y="340" width="320" height="80"/>${label(754, 320, 'un sol de 4 m sur 1 m : 4 m²', 'ws-caption')}`;
        things += `<rect class="ws-tarp is-strip" x="594" y="338" width="320" height="2"/>${label(754, 460, 'ses 400 cm² : 4 m sur 1 cm', 'ws-count-line is-his')}`;
      }
      things += zeroSvg(565, 706, 0.68) + who('Malik', 665, 706, 0.55);
      sc.set('things', things);
      let pieces = pileSvg(st.brick);
      pieces += handles(CAGE, st.cage, '') + handles(LOUPE, st.loupe, 'l');
      sc.set('pieces', pieces);
      sc.plate('formula', st.formula, 480, 32, 'ws-formula');
    };

    // ── the sweeps: a row along the bottom edge, into the depth, up ──
    slide(ctx, sc, {
      live: (id) => id === st.live,
      move: (id, at) => {
        const inLoupe = id.startsWith('l');
        const C = inLoupe ? LOUPE : CAGE;
        const b = inLoupe ? st.loupe : st.cage;
        const kind = inLoupe ? id.slice(1) : id;
        const o = cav(C, 0, 0, 0);
        let patch = null;
        if (kind === 'row') patch = { a: clamp(Math.round((at[0] - o[0]) / C.k), 1, 10) };
        if (kind === 'depth') {
          const base = cav(C, b.a / 2, 0, b.c);
          patch = { b: clamp(Math.round((at[0] - base[0] - (at[1] - base[1])) / (2 * C.d)), 1, 10) };
        }
        if (kind === 'up') {
          const base = cav(C, b.a / 2, b.b / 2, 0);
          patch = { c: clamp(Math.round((base[1] - at[1]) / C.k), 1, 10) };
        }
        const next = { ...b, ...patch };
        if (next.a === b.a && next.b === b.b && next.c === b.c) return;
        if (inLoupe) st.loupe = next;
        else st.cage = next;
        ctx.sfx.tap?.();
        paint();
      },
      end: (id) => {
        clearVerdict(ctx);
        st.onEnd?.(id);
      },
    });
    /** One sweep asked: the handle `id` answers until `ok(box)` when he lets go; `short(box)` says what is missing. */
    const sweepStep = (id, q, ok, short, then) => {
      st.live = id;
      paint();
      showGesture(ctx, sh, q, T.rowHow);
      st.onEnd = () => {
        const b = id.startsWith('l') ? st.loupe : st.cage;
        if (ok(b)) {
          ctx.sfx.good();
          st.live = null;
          st.onEnd = null;
          paint();
          then();
          return;
        }
        ctx.sfx.bad();
        ctx.say(short(b), 'bad');
      };
    };

    // ── the first brick, carried to the corner ──
    const CORNER = cav(CAGE, 0.5, 0, 0.5);
    carry(ctx, sc, {
      radius: 110,
      piece: (id) => (id === 'brick' && st.brick ? { at: [430, 640], svg: (x, y) => brickAt(x - 15, y + 15) } : null),
      targets: () => [{ c: CORNER }, { c: cav(CAGE, 2, 2, 1) }, { c: cav(CAGE, 5, 5, 0.5) }],
      drop: () => {
        ctx.touch?.();
        st.onBrick?.();
        return true;
      },
      click: () => st.onBrick?.(),
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalFloor, done: k > 0 },
          { text: T.goalCube, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE 1: le fond ──
    const live1 = (next) => {
      st.phase = 'floor';
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.floor);
        st.brick = true;
        paint();
        showGesture(ctx, sh, T.brickQ, T.brickHow);
        st.onBrick = () => {
          st.onBrick = null;
          st.brick = false;
          st.cage = { a: 1, b: 1, c: 1 };
          ctx.sfx.good();
          sweepStep(
            'row',
            T.rowQ,
            (b) => b.a === 10,
            (b) => T.rowShort(b.a),
            () => {
              st.formula = '$10 \\text{ briques} : \\times 10$';
              paint();
              ctx.say(T.rowOk, 'good');
              ctx.afterVoice(
                () =>
                  sweepStep(
                    'depth',
                    T.depthQ,
                    (b) => b.b === 10,
                    (b) => T.floorShort(b.b),
                    () => {
                      st.formula = '$10 \\times 10 = 10^2 \\qquad 1 \\text{ m}^2 = 10^2 \\text{ dm}^2$';
                      st.plate = ['1 m² = 10² dm²'];
                      paint();
                      ctx.say(T.floorOk, 'good');
                      ctx.afterVoice(() => {
                        st.loupe = { a: 1, b: 1, c: 1 };
                        ctx.say(T.loupe);
                        ctx.afterVoice(
                          () =>
                            sweepStep(
                              'lrow',
                              T.loupeQ,
                              (b) => b.a === 10,
                              (b) => T.rowShort(b.a).replace('brique', 'cube').replace('dm', 'cm'),
                              () =>
                                sweepStep(
                                  'ldepth',
                                  T.loupeQ,
                                  (b) => b.b === 10,
                                  (b) => T.floorShort(b.b).replace('dm', 'cm'),
                                  () => {
                                    st.formula = '$1 \\text{ m}^2 = 10^2 \\times 10^2 = 10^4 \\text{ cm}^2$';
                                    st.plate = ['1 m² = 10² dm² = 10⁴ cm²'];
                                    paint();
                                    ctx.say(T.loupeOk, 'good');
                                    ctx.afterVoice(() => {
                                      goals(1);
                                      next();
                                    }, 900);
                                  },
                                ),
                            ),
                          300,
                        );
                      }, 600);
                    },
                  ),
                300,
              );
            },
          );
        };
      }, 300);
    };

    // ── VIVRE 2: remplir la cage ──
    const live2 = (next) => {
      st.phase = 'cube';
      ctx.say(T.cube);
      ctx.afterVoice(
        () =>
          sweepStep(
            'up',
            T.upQ,
            (b) => b.c === 10,
            (b) => T.upShort(b.c),
            () => {
              st.formula = '$10 \\times 10 \\times 10 = 10^3 \\qquad 1 \\text{ m}^3 = 10^3 \\text{ L}$';
              st.plate = ['1 m² = 10² dm² = 10⁴ cm²', '1 m³ = 10³ dm³ = 10³ L'];
              paint();
              ctx.say(T.cubeOk, 'good');
              ctx.afterVoice(
                () =>
                  sweepStep(
                    'lup',
                    T.loupeUpQ,
                    (b) => b.c === 10,
                    (b) => T.upShort(b.c),
                    () => {
                      st.formula = '$1 \\text{ m}^3 = 10^3 \\times 10^3 = 10^6 \\text{ cm}^3$';
                      st.plate = ['1 m² = 10² dm² = 10⁴ cm²', '1 m³ = 10³ L = 10⁶ cm³'];
                      paint();
                      ctx.say(T.loupeCubeOk, 'good');
                      ctx.afterVoice(() => {
                        ctx.say(T.named);
                        ctx.afterVoice(() => {
                          goals(2);
                          next();
                        }, 700);
                      }, 600);
                    },
                  ),
                300,
              );
            },
          ),
        300,
      );
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      st.phase = 'dire';
      st.cage = { a: 10, b: 10, c: 1 };
      st.loupe = { a: 10, b: 10, c: 1 };
      st.formula = '$1 \\text{ m}^2 = 10^4 \\text{ cm}^2$';
      paint();
      askChoice(ctx, sh, { q: T.dire1Q, id: 're-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
        ctx.say(T.named1, 'good');
        ctx.afterVoice(() => {
          st.cage = { a: 10, b: 10, c: 10 };
          st.formula = '$1 \\text{ m}^3 = 10^n \\text{ L}$';
          paint();
          askChoice(ctx, sh, { q: T.dire2Q, id: 're-dire2', list: S.dire2, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named2, 'good');
            ctx.afterVoice(next, 700);
          });
        }, 500);
      });
    };

    // ── PRÉVOIR: a number typed; the cage counts it; a new measure after a miss ──
    const predict = (next) => {
      st.phase = 'predict';
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        st.count = null;
        st.cage = null;
        st.loupe = undefined;
        st.formula = `$${texN(c.v)} ${unitTex(c.from)}$`;
        paint();
        askEstimate(
          ctx,
          sh,
          {
            q: T.estimateQ(c),
            choices: [
              ['grand', T.estBig(c.v)],
              ['petit', T.estSmall(c.v)],
            ],
            id: `re-est-${k}`,
          },
          () =>
            askNumber(
              ctx,
              sh,
              {
                q: T.predictQ(c),
                small: T.predictSmall,
                id: `re-pred-${k}`,
                unit: c.to,
                key: KEY,
                form: 'predict',
                ev: [KEY, c.right],
                judge: (v) => {
                  const ok = same(v, c.right);
                  st.count = { ...c, his: v, shown: false };
                  paint();
                  // the cage fills to the measure (a half for 0,5 m³), then counts
                  const layers = c.from === 'm³' ? Math.round(c.v * 10) : 1;
                  glideValue(
                    ctx,
                    0,
                    layers,
                    (x) => {
                      st.cage = { a: 10, b: 10, c: Math.max(1, Math.round(x)) };
                      paint();
                    },
                    () => {
                      st.count = { ...st.count, shown: true };
                      paint();
                    },
                    { n: 10, ms: 60 },
                  );
                  if (ok) {
                    ctx.later(() => ctx.afterVoice(next, 900), 1200);
                    return true;
                  }
                  ctx.later(
                    () =>
                      ctx.afterVoice(() => {
                        k += 1;
                        deal();
                      }, 1700),
                    1200,
                  );
                  // the factor of the length taken for the area's or the volume's
                  const lineLike = same(v, c.v * 10 ** (c.exp / (c.from.endsWith('³') ? 3 : 2)));
                  const family = v < c.v ? 'sens' : lineLike ? 'ligne' : undefined;
                  return { say: T.predNo(v, c.to), next: true, ...(family ? { family } : {}) };
                },
              },
              () => ctx.say(T.predOk, 'good'),
            ),
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the tarpaulin, toward a bigger unit ──
    const tarp = (next) => {
      st.phase = 'tarp';
      st.count = null;
      st.cage = { a: 10, b: 10, c: 1 };
      st.floors = { v: 0, n: 4, label: '' };
      st.formula = '$35\\,000 \\text{ cm}^2$';
      paint();
      ctx.say(T.tarp);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.tarpQ,
              small: T.tarpSmall,
              id: 're-tarp',
              unit: 'm²',
              key: KEY,
              form: 'reverse',
              ev: [KEY, 3.5],
              judge: (v) => {
                st.floors = { v, n: 4, label: `ta bâche : ${txtN(v)} m²` };
                paint();
                if (same(v, 3.5)) return true;
                if (same(v, 350)) return { say: T.tarpLine(v), family: 'ligne' };
                if (v > 35000) return { say: T.tarpBig, family: 'sens' };
                return { say: T.tarpNo(v) };
              },
            },
            () => {
              st.formula = '$35\\,000 \\div 10^4 = 3{,}5 \\text{ m}^2$';
              paint();
              ctx.say(T.tarpOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: the trap — a hose has one direction ──
    const hose = (next) => {
      st.phase = 'hose';
      st.floors = null;
      st.cage = { a: 10, b: 1, c: 1 };
      st.formula = '$40 \\text{ m}$';
      paint();
      ctx.say(T.hose);
      ctx.afterVoice(
        () =>
          askNumber(
            ctx,
            sh,
            {
              q: T.hoseQ,
              small: T.hoseSmall,
              id: 're-hose',
              unit: 'cm',
              key: KEY,
              form: 'trap',
              ev: [KEY, 4000],
              judge: (v) => {
                if (same(v, 4000)) return true;
                if (same(v, 400000)) {
                  st.cage = { a: 10, b: 10, c: 1 };
                  paint();
                  return { say: T.hoseFloor, family: 'ligne' };
                }
                st.cage = { a: 10, b: 1, c: 1 };
                paint();
                return { say: T.hoseNo(v), ...(v < 40 ? { family: 'sens' } : {}) };
              },
            },
            () => {
              st.cage = { a: 10, b: 1, c: 1 };
              st.formula = '$40 \\times 10^2 = 4\\,000 \\text{ cm}$';
              paint();
              ctx.say(T.hoseOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };

    // ── VARIER: Bastien's 400 cm², a strip on a floor of 4 m² ──
    const bastien = (next) => {
      st.phase = 'bastien';
      st.cage = null;
      st.strip = true;
      st.formula = '$4 \\text{ m}^2 = 400 \\text{ cm}^2 \\; ?$';
      paint();
      ctx.say(T.bastien);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.bastienQ, id: 're-bastien', list: S.bastienList, key: KEY, form: 'decide' }, () => {
            ctx.say(T.bastienOk, 'good');
            ctx.afterVoice(
              () =>
                askNumber(
                  ctx,
                  sh,
                  {
                    q: T.fixQ,
                    small: T.fixSmall,
                    id: 're-fix',
                    unit: 'cm²',
                    key: KEY,
                    form: 'decide',
                    judge: (v) => (same(v, 40000) ? true : { say: T.fixNo(v), family: 'ligne' }),
                  },
                  () => {
                    st.formula = '$4 \\times 10^4 = 40\\,000 \\text{ cm}^2$';
                    paint();
                    ctx.say(T.fixOk, 'good');
                    ctx.afterVoice(next, 900);
                  },
                ),
              400,
            );
          }),
        300,
      );
    };

    // ── ÉCRIRE ──
    const ecrire = () => {
      st.phase = 'copy';
      st.strip = null;
      sh.setDock();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live1, live2, dire, predict, tarp, hose, bastien, ecrire]).start();
  },
};
