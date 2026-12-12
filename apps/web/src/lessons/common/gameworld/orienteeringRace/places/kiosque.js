/**
 * « La course d'orientation » — place 1, « Le kiosque » (P1: the three ratios of the butterfly are equal). The map of
 * the kiosk: the alley of the maples (A west, E east) and the alley of the limes (B, F) cross at the kiosk O; the paths
 * [AB] and [EF] are parallel. THE UNKNOWN: the ratio the three pairs share.
 * VIVRE: he turns Chloé's tracing paper of OAB about its pin (grabbed anywhere, or « ↻ Un demi-tour ») — at 180° it lands
 * A′ on the alley of E, B′ on the alley of F, [A′B′] along [EF]: the triangles are nested; then he taps each side of the
 * paper and TYPES the part of the long length it covers (a decimal or a fraction, judged exactly). DIRE (why parallel;
 * OA with which length), PRÉVOIR (bench I: the part announced, then the paper turns; a new crossing after a miss),
 * VARIER (the 6e's map: the tags E and F carried onto the balises of ratio 0,4; the hazel path not parallel; Timéo's
 * sheet, two denominators swapped by hand), the word « papillon », ÉCRIRE (a brevet copy), the window.
 */
import {
  benchSvg,
  calqueSvg,
  flagSvg,
  fracTex,
  halfTurn,
  kioskSvg,
  mapOf,
  parkSvg,
  pinSvg,
  ratio,
  sheetSvg,
  sideMap,
  tagSvg,
  texN,
  txtN,
  who,
  zeroSvg,
  arcSvg,
  alongOf,
} from '../field';
import {
  askChoice,
  askRatio,
  beats,
  carry,
  clearVerdict,
  mapSvg,
  play,
  sameRatio,
  scene,
  showGesture,
  tap,
  turnAbout,
} from './common';

const m = (x) => `${txtN(x)} m`;
/** The angle turned, brought back between −180 and 180. */
const norm = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
/** Near the half-turn: within 20° of 180. */
const nearHalf = (a) => Math.abs(Math.abs(norm(a)) - 180) <= 20;
const nearZero = (a) => Math.abs(norm(a)) <= 12;

/** The three pairs of the tracing paper: its side, the long length it lies along, their names. */
const PAIRS = {
  a: { s: "OA'", b: 'OE', S: 'OA', B: 'OE' },
  b: { s: "OB'", b: 'OF', S: 'OB', B: 'OF' },
  ab: { s: "A'B'", b: 'EF', S: 'AB', B: 'EF' },
};

export default {
  enter(ctx) {
    const T = ctx.story.talk.kiosque;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const L = S.map;
    const map = mapOf('kiosque', L);
    const sc = scene(ctx, { id: ctx.place.id, art: parkSvg(0) });
    const { sh } = sc;
    const blank = () => ({
      view: 'kiosk', // 'kiosk' | 'bench' | 'balises' | 'hazel' | 'timeo' | 'blank'
      a: 0, // the tracing paper's turn, in degrees
      paper: false, // the tracing paper is on the map
      turning: false, // he can turn it
      landed: false,
      arc: false,
      pairs: [], // the pairs he has done: 'a', 'b', 'ab'
      pick: null, // the pair he tapped
      tapping: false,
      formula: '',
      extra: '', // who stands beside Zéro
      bench: null, // { case, map, shown }
      tags: {}, // the 6e's balises: { E: 'a-far', F: … } once posed
      carrying: false,
      timeo: null, // { fixed }
    });
    const st = blank();
    const fresh = (patch = {}) => {
      Object.assign(st, blank(), patch);
      sh.setDock();
    };
    // what the walk reads (apps/web/e2e/orienteering-race.mjs)
    sh.view.coState = () => ({
      view: st.view,
      a: Math.round(norm(st.a)),
      landed: st.landed,
      pairs: [...st.pairs],
      pick: st.pick,
      tags: { ...st.tags },
      bench: st.bench ? { ...st.bench.c, shown: st.bench.shown } : null,
      timeo: st.timeo,
      pin: map.O,
      A: map.A,
      B: map.B,
      E: map.E,
      F: map.F,
      balises: Object.fromEntries(Object.entries(BAL).map(([k, at]) => [k, at()])),
    });

    // ── the drawings of each view ──
    const lens = () => [
      [map.O, map.A, m(L.OA), 1],
      [map.O, map.B, m(L.OB), -1],
      [map.A, map.B, m(L.AB), 1],
      [map.O, map.E, m(L.OE), 1],
      [map.O, map.F, m(L.OF), -1],
      [map.E, map.F, m(L.EF), -1],
    ];
    const paperSides = () => {
      const A2 = halfTurn(map.A, map.O);
      const B2 = halfTurn(map.B, map.O);
      const hit = (p, q, id) =>
        `<path class="co-pairhit${st.pairs.includes(id) ? ' is-done' : ''}${st.pick === id ? ' is-pick' : ''}" data-co-pair="${id}" d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}"/>`;
      return hit(map.O, A2, 'a') + hit(map.O, B2, 'b') + hit(A2, B2, 'ab');
    };
    const peopleKiosk = () =>
      zeroSvg(84, 700, 0.9) + who('Mme Garnier', 184, 700) + (st.extra ? who(st.extra, 290, 700) : '');

    const paintKiosk = () => {
      let things = mapSvg(map, { mark: kioskSvg(map.O), lens: lens() });
      if (st.arc) things += `<g class="co-arcwrap">${arcSvg(map.O, 70)}</g>`;
      things += peopleKiosk();
      sc.set('things', things);
      let pieces = '';
      if (st.paper) {
        pieces += calqueSvg(map.O, map.A, map.B, st.a, {
          piece: st.turning,
          turned: st.landed,
          cls: st.landed ? 'is-landed' : '',
        });
        if (st.landed && st.tapping) pieces += paperSides();
        pieces += pinSvg(map.O);
        if (st.turning || (st.a && !st.landed))
          pieces += `<text class="co-turn" x="${map.O[0] + 34}" y="${map.O[1] + 52}">${Math.round(Math.abs(norm(st.a)))}°</text>`;
      }
      sc.set('pieces', pieces);
    };

    const paintBench = () => {
      const { c, bm, shown } = st.bench;
      const N = { O: 'I', A: 'K', B: 'L', E: 'P', F: 'Q' };
      const ask = c.ask === 'L';
      const lens = ask
        ? [
            [bm.O, bm.A, m(c.IK), 1],
            [bm.O, bm.E, m(c.IP), 1],
          ]
        : [
            [bm.O, bm.B, m(c.IL), -1],
            [bm.O, bm.F, m(c.IQ), -1],
          ];
      if (shown)
        lens.push(
          ...(ask
            ? [
                [bm.O, bm.B, m(c.IL), -1],
                [bm.O, bm.F, m(c.IQ), -1],
              ]
            : [
                [bm.O, bm.A, m(c.IK), 1],
                [bm.O, bm.E, m(c.IP), 1],
              ]),
        );
      sc.set('things', mapSvg(bm, { mark: benchSvg(bm.O), names: N, lens }) + peopleKiosk());
      sc.set(
        'pieces',
        calqueSvg(bm.O, bm.A, bm.B, st.a, { names: ['K', 'L'], turned: Math.abs(norm(st.a)) > 170 }) + pinSvg(bm.O),
      );
    };

    /** The 6e's map: the balises beyond the kiosk, no letter; their distances from O written. */
    const BAL = {
      'a-far': () => alongOf(map, 'a', -S.balises.a.far),
      'a-near': () => alongOf(map, 'a', -S.balises.a.near),
      'b-far': () => alongOf(map, 'b', -S.balises.b.far),
      'b-near': () => alongOf(map, 'b', -S.balises.b.near),
    };
    const balDist = {
      'a-far': S.balises.a.far,
      'a-near': S.balises.a.near,
      'b-far': S.balises.b.far,
      'b-near': S.balises.b.near,
    };
    const TAGS_AT = { E: [110, 180], F: [110, 240] };
    const paintBalises = () => {
      const bare = { O: map.O, A: map.A, B: map.B, dA: map.dA, dB: map.dB };
      let things = mapSvg(bare, {
        mark: kioskSvg(map.O),
        lens: [
          [map.O, map.A, m(L.OA), 1],
          [map.O, map.B, m(L.OB), -1],
        ],
      });
      // the alleys past the kiosk, as far as the far balises
      things += mapSvg(
        { O: map.O, A: BAL['a-far'](), B: BAL['b-far']() },
        { paths: false, flags: false, names: { O: '' } },
      );
      for (const [id, at] of Object.entries(BAL)) {
        const p = at();
        const posed = Object.entries(st.tags).find(([, b]) => b === id)?.[0] ?? '';
        things += flagSvg(p, posed, { id, dx: 14, dy: 10 });
        things += `<text class="co-dist" x="${(p[0] + 4).toFixed(1)}" y="${(p[1] + 34).toFixed(1)}">${m(balDist[id])}</text>`;
      }
      things += sheetSvg(30, 120, 160, 160, 'Les étiquettes') + peopleKiosk();
      sc.set('things', things);
      let pieces = '';
      for (const k of ['E', 'F'])
        if (!st.tags[k]) pieces += tagSvg(TAGS_AT[k], k, '', { piece: st.carrying ? `tag-${k}` : '' });
      sc.set('pieces', pieces);
    };

    const paintHazel = () => {
      const C = alongOf(map, 'a', -S.hazel.OC);
      const D = alongOf(map, 'b', -S.hazel.OD);
      const hz = { O: map.O, A: map.A, B: map.B, E: C, F: D, dA: map.dA, dB: map.dB };
      const things =
        mapSvg(hz, {
          mark: kioskSvg(map.O),
          names: { E: 'C', F: 'D' },
          parallel: false,
          lens: [
            [map.O, map.A, m(L.OA), 1],
            [map.O, map.B, m(L.OB), -1],
            [map.O, C, m(S.hazel.OC), 1],
            [map.O, D, m(S.hazel.OD), -1],
          ],
        }) +
        `<path class="co-hazel" d="M${C[0].toFixed(1)} ${C[1].toFixed(1)}L${D[0].toFixed(1)} ${D[1].toFixed(1)}"/>` +
        peopleKiosk();
      sc.set('things', things);
      sc.set('pieces', calqueSvg(map.O, map.A, map.B, 180, { turned: true, cls: 'is-landed' }) + pinSvg(map.O));
    };

    /** Timéo's sheet: three ratios, the two first denominators as tags he can swap. */
    const SHEET = { x: 250, y: 200, w: 460, h: 250 };
    const DEN = { first: [370, 380], second: [490, 380] };
    const paintTimeo = () => {
      const t = st.timeo;
      const [d1, d2] = t.fixed ? ['OE', 'OF'] : ['OF', 'OE'];
      let things = parkSvg(0) + sheetSvg(SHEET.x, SHEET.y, SHEET.w, SHEET.h, 'La feuille de Timéo — le kiosque');
      const num = (x, n) =>
        `<text class="co-sheet__num" x="${x}" y="316">${n}</text><path class="co-sheet__bar" d="M${x - 46} 336h92"/>`;
      things += num(370, 'OA') + num(490, 'OB') + num(610, 'AB');
      things += `<text class="co-sheet__eq" x="430" y="350">=</text><text class="co-sheet__eq" x="550" y="350">=</text>`;
      things += `<text class="co-sheet__num" x="610" y="388">EF</text>`;
      things += peopleKiosk();
      sc.set('things', things);
      sc.set(
        'pieces',
        tagSvg(DEN.first, d1, '', { piece: t.live ? `den-${d1}` : '', cls: t.fixed ? 'is-ok' : '' }) +
          tagSvg(DEN.second, d2, '', { piece: t.live ? `den-${d2}` : '', cls: t.fixed ? 'is-ok' : '' }),
      );
    };

    const paint = () => {
      if (st.view === 'kiosk') paintKiosk();
      else if (st.view === 'bench') paintBench();
      else if (st.view === 'balises') paintBalises();
      else if (st.view === 'hazel') paintHazel();
      else if (st.view === 'timeo') paintTimeo();
      else {
        sc.set('things', peopleKiosk());
        sc.set('pieces', '');
      }
      sc.plate('formula', st.formula, 480, 34, 'co-formula');
    };

    // ── the tracing paper turned about its pin ──
    let onLanded = null;
    const land = () => {
      st.turning = false;
      st.a = 180;
      st.landed = true;
      st.arc = true;
      sh.setDock();
      paint();
      ctx.sfx.good();
      onLanded?.();
    };
    /** The paper turns by itself to 180°, in steps (the « ↻ » button, a mouse-only student). */
    const autoTurn = (to, then) => {
      const from = st.a;
      const steps = Array.from({ length: 12 }, (_, i) => () => {
        st.a = from + ((to - from) * (i + 1)) / 12;
        paint();
      });
      ctx.later(then, play(ctx, steps, 70) + 80);
    };
    turnAbout(ctx, sc, {
      id: 'calque',
      live: () => st.turning,
      centre: () => map.O,
      from: () => st.a,
      move: (a) => {
        st.a = a;
        paint();
      },
      end: (a) => {
        clearVerdict(ctx);
        if (nearHalf(a)) {
          land();
          return;
        }
        st.a = a;
        paint();
        if (!nearZero(a)) {
          ctx.sfx.bad();
          ctx.say(T.floats, 'bad');
        }
      },
    });

    // ── a side of the paper tapped, its part typed ──
    let onPairs = null;
    const askPart = (id) => {
      const P = PAIRS[id];
      const small = L[P.S];
      const big = L[P.B];
      st.pick = id;
      paint();
      askRatio(
        ctx,
        sh,
        {
          q: T.partQ(P.s, P.b),
          small: T.partSmall,
          typeSay: T.typeRatio,
          id: `ki-part-${id}`,
          key: KEY,
          form: 'explain',
          judge: (v, text) => {
            if (sameRatio(v, small, big)) return true;
            if (sameRatio(v, big, small))
              return { say: T.partInverse(text, P.s, P.b, txtN((v[0] * small) / v[1])), family: 'inverse' };
            if (sameRatio(v, big - small, 1)) return { say: T.partAdd(text), family: 'additif' };
            return { say: T.partNo(text, small, big) };
          },
        },
        () => {
          st.pairs.push(id);
          st.pick = null;
          const done = ['a', 'b', 'ab'].filter((k) => st.pairs.includes(k));
          st.formula = `$${done.map((k) => fracTex(PAIRS[k].s, PAIRS[k].b)).join(' = ')} = ${texN(ratio(L.OA, L.OE))}$`;
          paint();
          ctx.say(T.partOk, 'good');
          if (st.pairs.length === 3) {
            st.tapping = false;
            paint();
            ctx.afterVoice(() => onPairs?.(), 600);
          }
          // his next pair may already be open: the console's question then stays his field
          else ctx.afterVoice(() => !st.pick && showGesture(ctx, sh, T.pairQ, T.pairHow), 200);
        },
      );
    };
    tap(ctx, sc, 'pair', (id) => {
      if (!st.tapping || st.pick || st.pairs.includes(id)) return;
      ctx.touch?.();
      clearVerdict(ctx);
      ctx.sfx.tap?.();
      askPart(id);
    });

    // ── the 6e's tags carried onto the balises ──
    let onTags = null;
    carry(ctx, sc, {
      radius: 70,
      piece: (id) => {
        if (st.view === 'balises' && st.carrying && id.startsWith('tag-')) {
          const k = id.slice(4);
          if (st.tags[k]) return null;
          return { at: TAGS_AT[k], svg: (x, y) => tagSvg([x, y], k, '', { cls: 'is-lifted' }) };
        }
        if (st.view === 'timeo' && st.timeo?.live && id.startsWith('den-')) {
          const n = id.slice(4);
          const at = n === 'OF' ? DEN.first : DEN.second;
          return { at, svg: (x, y) => tagSvg([x, y], n, '', { cls: 'is-lifted' }) };
        }
        return null;
      },
      targets: (id) =>
        id.startsWith('tag-')
          ? Object.entries(BAL)
              .filter(([b]) => !Object.values(st.tags).includes(b))
              .map(([b, at]) => ({ c: at(), b }))
          : [{ c: id === 'den-OE' ? DEN.first : DEN.second, b: 'swap' }],
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id.startsWith('den-')) {
          st.timeo.fixed = true;
          st.timeo.live = false;
          paint();
          ctx.sfx.good();
          st.timeo.onDone?.();
          return true;
        }
        const k = id.slice(4);
        const b = slot.b;
        const side = b[0];
        if ((k === 'E' && side !== 'a') || (k === 'F' && side !== 'b')) {
          ctx.sfx.bad();
          ctx.say(k === 'E' ? T.revFaceA : T.revFaceB, 'bad');
          ctx.learn.miss('face', {});
          st.clean = false;
          return false;
        }
        if (b.endsWith('near')) {
          ctx.sfx.bad();
          ctx.say(T.revOther, 'bad');
          st.clean = false;
          return false;
        }
        st.tags[k] = b;
        ctx.sfx.good();
        paint();
        if (st.tags.E && st.tags.F) onTags?.();
        return true;
      },
      click: () => {},
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalTurn, done: k > 0 },
          { text: T.goalPart, done: k > 1 },
        ],
        ctx.place.name,
      );

    // ── VIVRE: the half-turn ──
    const live = (next) => {
      fresh({ paper: true, extra: 'Chloé' });
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.chloe);
        ctx.afterVoice(() => {
          st.turning = true;
          paint();
          const btn = ctx.button(T.turnBtn, 'ki-turn', 'k2-btn--go');
          btn.onclick = () => {
            if (!st.turning) return;
            ctx.touch?.();
            btn.disabled = true;
            st.turning = false;
            autoTurn(180, land);
          };
          showGesture(ctx, sh, T.turnQ, T.turnHow);
          sh.dock.append(btn);
          onLanded = () => {
            onLanded = null;
            goals(1);
            ctx.say(T.landed, 'good');
            ctx.afterVoice(next, 600);
          };
        }, 200);
      }, 300);
    };
    // ── VIVRE: the three parts ──
    const parts = (next) => {
      ctx.say(T.garnier);
      ctx.afterVoice(() => {
        st.tapping = true;
        paint();
        showGesture(ctx, sh, T.pairQ, T.pairHow);
        onPairs = () => {
          onPairs = null;
          goals(2);
          st.formula = `$${fracTex('OA', 'OE')} = ${fracTex('OB', 'OF')} = ${fracTex('AB', 'EF')} = ${texN(ratio(L.OA, L.OE))}$`;
          paint();
          ctx.say(T.three, 'good');
          ctx.afterVoice(next, 900);
        };
      }, 200);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      ctx.say(T.dire);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.dire1Q, id: 'ki-dire1', list: S.why, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named1, 'good');
            ctx.afterVoice(
              () =>
                askChoice(ctx, sh, { q: T.dire2Q, id: 'ki-dire2', list: S.partner, key: KEY, form: 'explain' }, () => {
                  ctx.say(T.named2, 'good');
                  ctx.afterVoice(next, 700);
                }),
              400,
            );
          }),
        300,
      );
    };

    // ── PRÉVOIR: bench I ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const c = S.predict[k % S.predict.length];
        const bm = sideMap({ O: [500, 380], rayA: 200, turn: -1, OA: c.IK, OB: c.IL, OE: c.IP, OF: c.IQ });
        fresh({ view: 'bench', bench: { c, bm, shown: false } });
        paint();
        const [s, b, P] = c.ask === 'L' ? ['IL', 'IQ', 'L'] : ['IK', 'IP', 'K'];
        const [small, big] = c.ask === 'L' ? [c.IL, c.IQ] : [c.IK, c.IP];
        askRatio(
          ctx,
          sh,
          {
            q: T.predictQ(s, b, P),
            typeSay: T.typeRatio,
            id: `ki-pred-${k}`,
            key: KEY,
            form: 'predict',
            judge: (v, text) => {
              const right = sameRatio(v, small, big);
              autoTurn(180, () => {
                st.bench.shown = true;
                paint();
                if (right) {
                  ctx.say(T.predOk, 'good');
                  ctx.afterVoice(next, 900);
                } else {
                  ctx.say(T.predNo(text), 'bad');
                  ctx.afterVoice(() => {
                    k += 1;
                    deal();
                  }, 1400);
                }
              });
              return right ? true : { next: true };
            },
          },
          () => {},
        );
      };
      fresh({ view: 'blank' });
      paint();
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER: the 6e's balises ──
    const reverse = (next) => {
      fresh({ view: 'balises', clean: true });
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        st.carrying = true;
        paint();
        showGesture(ctx, sh, T.reverseQ, T.reverseHow);
        onTags = () => {
          onTags = null;
          st.carrying = false;
          sh.setDock();
          if (st.clean) ctx.learn.ok(KEY, 'decide');
          st.formula = `$${fracTex(L.OA, S.balises.a.far)} = ${fracTex(L.OB, S.balises.b.far)} = ${texN(ratio(L.OA, S.balises.a.far))}$`;
          paint();
          ctx.say(T.revOk, 'good');
          ctx.afterVoice(next, 900);
        };
      }, 300);
    };
    // ── VARIER: the hazel path ──
    const hazel = (next) => {
      fresh({ view: 'hazel' });
      paint();
      ctx.say(T.hazel);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.hazelQ, id: 'ki-hazel', list: S.hazelWhy, key: KEY, form: 'decide' }, () => {
            ctx.say(T.hazelOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };
    // ── VARIER: Timéo's sheet ──
    const timeo = (next) => {
      fresh({ view: 'timeo', extra: 'Timéo', timeo: { fixed: false, live: false } });
      paint();
      ctx.say(T.timeo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.timeoQ, id: 'ki-timeo', list: S.timeo, key: KEY, form: 'decide' }, () => {
            ctx.say(T.fix);
            ctx.afterVoice(() => {
              st.timeo.live = true;
              st.timeo.onDone = () => {
                sh.setDock();
                ctx.say(T.fixOk, 'good');
                ctx.afterVoice(next, 900);
              };
              paint();
              showGesture(ctx, sh, T.fixQ, T.fixHow);
            }, 200);
          }),
        300,
      );
    };

    // ── the word, then ÉCRIRE ──
    const word = (next) => {
      fresh({ view: 'kiosk', paper: true, a: 180, landed: true });
      st.formula = `$${fracTex('OA', 'OE')} = ${fracTex('OB', 'OF')} = ${fracTex('AB', 'EF')}$`;
      paint();
      ctx.say(T.word, 'good');
      ctx.afterVoice(next, 900);
    };
    const ecrire = () => {
      fresh({ view: 'blank' });
      paint();
      ctx.say(T.copy);
      ctx.copyAfterVoice(sh.view, S.copy, (first) => {
        if (first) ctx.learn.ok(KEY, 'write');
        ctx.windowOf(KEY, () => ctx.finish());
      });
    };

    paint();
    beats([live, parts, dire, predict, reverse, hazel, timeo, word, ecrire]).start();
  },
};
