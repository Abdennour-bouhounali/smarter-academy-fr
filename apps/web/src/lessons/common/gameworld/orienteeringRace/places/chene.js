/**
 * « La course d'orientation » — place 2, « Le vieux chêne » (P2: each length goes with its partner, from the vertex).
 * The alley of the oaks (A north, E south) and the alley of the pines (B, F) cross at the old oak O; south, the road
 * [EF]; between them, the start tape [MN]. THE UNKNOWN: which length goes with which.
 * VIVRE: Mme Garnier's tags OM, ON, MN carried onto the bracket of their partner (OE, OF, EF — or ME, NF, refused with
 * what is wrong with HIS choice); the 6e's start beyond the oak, tags OA, OB, AB (AE, BF refused: they cross the oak);
 * then the tape slid through the oak, a formula live on each side, nothing at the oak. DIRE (from where; what changes on
 * the other side), PRÉVOIR (the start moved: the ratio typed, then the tape glides there; a new start after a miss),
 * VARIER (the balises of 66/110 tapped; the bent alley; Timéo's sheet, OE and OF laid on his denominators), ÉCRIRE
 * (a brevet copy), the window « Chaque longueur a sa partenaire ».
 */
import {
  alleySvg,
  alongOf,
  barSvg,
  bracketAt,
  bracketSvg,
  clipboardSvg,
  dotSvg,
  flagSvg,
  fracTex,
  lenSvg,
  mapOf,
  mid,
  oakSvg,
  parkSvg,
  ratio,
  roadSvg,
  segSvg,
  arrowsSvg,
  sheetSvg,
  sub,
  add,
  tagSvg,
  tapeSvg,
  texN,
  txtN,
  who,
  zeroSvg,
  TAPE_RANGE,
} from '../field';
import {
  askChoice,
  askRatio,
  beats,
  carry,
  clearVerdict,
  dragAlong,
  mapSvg,
  play,
  sameRatio,
  scene,
  showGesture,
  tap,
} from './common';

const m = (x) => `${txtN(x)} m`;
const ALLEY = { a: 'des chênes', b: 'des pins' };
/** Which alley a length lies on: 'a', 'b', or null for a path parallel to the road. */
const alleyOf = (name) => (/^(OM|OA|OE|ME|AE)$/.test(name) ? 'a' : /^(ON|OB|OF|NF|BF)$/.test(name) ? 'b' : null);

export default {
  enter(ctx) {
    const T = ctx.story.talk.chene;
    const S = ctx.place.set;
    const KEY = ctx.place.key;
    const L = S.map;
    const map = mapOf('chene', L);
    const sc = scene(ctx, { id: ctx.place.id, art: parkSvg(1) });
    const { sh } = sc;
    /** The start tape at s metres from the oak: s > 0 on the road's side (south), s < 0 beyond the oak (north). */
    const tapeAt = (s) => {
      const k = L.OF / L.OE;
      return [alongOf(map, 'a', -s), alongOf(map, 'b', -s * k)];
    };
    const blank = () => ({
      view: 'oak', // 'oak' | 'six' | 'slide' | 'balises' | 'elbow' | 'timeo' | 'blank'
      s: S.tape.OM, // where the tape stands
      tape: true,
      sliding: false,
      sides: { n: false, s: false },
      tags: [], // the tags on the clipboard: [{ name, len }]
      posed: {}, // tag name → bracket id
      brackets: [], // [{ id, p, q, side }]
      bars: false,
      formula: '',
      extra: '',
      picked: [], // the balises tapped
      tapping: false,
      timeo: null,
      clean: true,
    });
    const st = blank();
    const fresh = (patch = {}) => {
      Object.assign(st, blank(), patch);
      sh.setDock();
    };
    sh.view.coState = () => ({
      view: st.view,
      s: st.s,
      sides: { ...st.sides },
      posed: { ...st.posed },
      picked: [...st.picked],
      timeo: st.timeo ? { ...st.timeo, onDone: undefined } : null,
      O: map.O,
      A: map.A,
      B: map.B,
      E: map.E,
      F: map.F,
      line: [alongOf(map, 'a', 0), alongOf(map, 'a', -1)],
      grip: mid(...tapeAt(st.s)),
      targets: Object.fromEntries(
        st.brackets.map((b) => {
          const P = points();
          return [b.id, mid(...bracketAt(P[b.p], P[b.q], { side: b.side, off: b.off ?? 30 }))];
        }),
      ),
    });

    const CLIP = { x: 26, y: 150 };
    const tagAt = (i) => [CLIP.x + 75, CLIP.y + 52 + i * 62];
    const people = () =>
      zeroSvg(870, 700, 0.9) + who('Mme Garnier', 770, 700) + (st.extra ? who(st.extra, 670, 700) : '');
    const points = () => {
      const [M, N] = tapeAt(st.s);
      return { O: map.O, A: map.A, B: map.B, E: map.E, F: map.F, M, N };
    };
    const lensOf = (names) => {
      const P = points();
      const v = {
        OA: L.OA,
        OB: L.OB,
        AB: L.AB,
        OE: L.OE,
        OF: L.OF,
        EF: L.EF,
      };
      const side = { OA: -1, OB: 1, AB: -1, OE: -1, OF: 1, EF: 1 };
      return names.map((n) => [P[n[0]], P[n[1]], m(v[n]), side[n]]);
    };
    /** The ground of the oak: its alleys, the road, the oak. */
    const ground = (hide = []) => {
      const road = [add(map.E, sub(map.E, map.F), 0.35), add(map.F, sub(map.F, map.E), 0.35)];
      return roadSvg(...road) + mapSvg(map, { mark: oakSvg(map.O), hide, lens: [] });
    };
    const tapeLens = () => {
      const [M, N] = tapeAt(st.s);
      const s = Math.abs(st.s);
      if (!s) return '';
      const k = L.OF / L.OE;
      const j = L.EF / L.OE;
      return (
        dotSvg(M, 'M', { dx: -26, dy: 4 }) +
        dotSvg(N, 'N', { dx: 12, dy: 4 }) +
        lenSvg(map.O, M, m(s), { side: -1 }) +
        lenSvg(map.O, N, m(Math.round(s * k * 1000) / 1000), { side: 1 }) +
        lenSvg(M, N, m(Math.round(s * j * 1000) / 1000), { side: st.s > 0 ? -1 : 1 })
      );
    };

    const paintPairs = () => {
      const P = points();
      let things = ground();
      for (const [p, q, text, side] of lensOf(st.view === 'six' ? ['OE', 'OF', 'EF'] : ['OE', 'OF', 'EF']))
        things += lenSvg(p, q, text, { side, off: 50 });
      if (st.view === 'oak') things += dotSvg(P.M, 'M', { dx: -26, dy: 4 }) + dotSvg(P.N, 'N', { dx: 12, dy: 4 });
      for (const b of st.brackets) {
        const done = Object.values(st.posed).includes(b.id);
        if (!pairing && !done) continue; // once his pairs are laid, the lengths he left go
        things += bracketSvg(P[b.p], P[b.q], b.id, {
          side: b.side,
          off: b.off ?? 30,
          id: b.id,
          cls: done ? 'is-done' : '',
        });
      }
      if (st.bars)
        for (const [name, id] of Object.entries(st.posed)) {
          const b = st.brackets.find((x) => x.id === id);
          const [p, q] = bracketAt(P[b.p], P[b.q], { side: b.side, off: b.off ?? 30 });
          const len = st.tags.find((t) => t.name === name).len;
          things += barSvg(p, q, len * map.px, 'is-laid');
        }
      if (st.view === 'oak') things += tapeSvg(P.M, P.N);
      things += clipboardSvg(CLIP.x, CLIP.y, 210) + people();
      sc.set('things', things);
      let pieces = '';
      st.tags.forEach((t, i) => {
        if (!st.posed[t.name]) pieces += tagSvg(tagAt(i), t.name, t.len, { piece: `tag-${t.name}` });
      });
      sc.set('pieces', pieces);
    };

    const paintSlide = () => {
      let things = ground();
      for (const [p, q, text, side] of lensOf(['OE', 'OF', 'EF'])) things += lenSvg(p, q, text, { side, off: 50 });
      things += tapeLens() + people();
      sc.set('things', things);
      const [M, N] = tapeAt(st.s);
      sc.set('pieces', tapeSvg(M, N, st.sliding));
    };

    const BAL = { A: () => map.A, B: () => map.B, E: () => map.E, F: () => map.F };
    const balDist = { A: L.OA, B: L.OB, E: L.OE, F: L.OF };
    const paintBalises = () => {
      let things =
        roadSvg(add(map.E, sub(map.E, map.F), 0.35), add(map.F, sub(map.F, map.E), 0.35)) +
        mapSvg(map, { mark: oakSvg(map.O), flags: false, hide: ['A', 'B', 'E', 'F'] });
      for (const [k, at] of Object.entries(BAL)) {
        const p = at();
        things += flagSvg(p, '', { id: k, cls: st.picked.includes(k) ? 'is-picked' : '' });
        things += `<text class="co-dist" x="${(p[0] + 22).toFixed(1)}" y="${(p[1] + 10).toFixed(1)}">${m(balDist[k])}</text>`;
      }
      things += people();
      sc.set('things', things);
      sc.set('pieces', '');
    };

    const paintElbow = () => {
      const E = S.elbow;
      const k = E.EF / E.AB;
      const F = map.F;
      const P = add(F, sub(map.A, map.B), -k); // E = F − (A − B)·EF/AB: [EF] parallel to [AB]
      const ext = (p, q) => add(q, sub(q, p), 0.2);
      let things =
        alleySvg(ext(map.O, map.A), map.O) + alleySvg(map.O, ext(map.O, P)) + alleySvg(ext(F, map.B), ext(map.B, F));
      things += oakSvg(map.O) + segSvg(map.A, map.B) + arrowsSvg(map.A, map.B) + segSvg(P, F) + arrowsSvg(P, F);
      things += dotSvg(map.O, 'O', { dx: 14, dy: 22 });
      for (const [p, n] of [
        [map.A, 'A'],
        [map.B, 'B'],
        [P, 'E'],
        [F, 'F'],
      ])
        things += flagSvg(p, n);
      things +=
        lenSvg(map.O, map.A, m(E.OA), { side: -1 }) +
        lenSvg(map.O, map.B, m(E.OB), { side: 1 }) +
        lenSvg(map.A, map.B, m(E.AB), { side: -1 }) +
        lenSvg(map.O, F, m(E.OF), { side: 1 }) +
        lenSvg(P, F, m(E.EF), { side: 1 });
      sc.set('things', things + people());
      sc.set('pieces', '');
    };

    const SHEET = { x: 250, y: 200, w: 460, h: 250 };
    const DEN = { AE: [370, 380], BF: [490, 380] };
    const HAND = { OE: [140, 330], OF: [140, 400] };
    const paintTimeo = () => {
      const t = st.timeo;
      let things = parkSvg(1) + sheetSvg(SHEET.x, SHEET.y, SHEET.w, SHEET.h, 'La feuille de Timéo — le départ des 6e');
      const num = (x, n) =>
        `<text class="co-sheet__num" x="${x}" y="316">${n}</text><path class="co-sheet__bar" d="M${x - 46} 336h92"/>`;
      things += num(370, 'OA') + num(490, 'OB') + `<text class="co-sheet__eq" x="430" y="350">=</text>`;
      for (const [d, at] of Object.entries(DEN))
        things += t.laid[d] ? '' : `<text class="co-sheet__num is-struck" x="${at[0]}" y="388">${d}</text>`;
      things += clipboardSvg(64, 270, 180) + people();
      sc.set('things', things);
      let pieces = '';
      for (const [d, n] of [
        ['AE', 'OE'],
        ['BF', 'OF'],
      ])
        if (t.laid[d]) pieces += tagSvg(DEN[d], n, '', { cls: 'is-ok' });
      for (const n of ['OE', 'OF'])
        if (!Object.values(t.laid).includes(n)) pieces += tagSvg(HAND[n], n, '', { piece: t.live ? `hand-${n}` : '' });
      sc.set('pieces', pieces);
    };

    const paint = () => {
      if (st.view === 'oak' || st.view === 'six') paintPairs();
      else if (st.view === 'slide') paintSlide();
      else if (st.view === 'balises') paintBalises();
      else if (st.view === 'elbow') paintElbow();
      else if (st.view === 'timeo') paintTimeo();
      else {
        sc.set('things', ground() + people());
        sc.set('pieces', '');
      }
      sc.plate('formula', st.formula, 480, 34, 'co-formula');
    };

    // ── the tags carried onto their partners ──
    let pairing = null; // { right: { tag: bracket }, onDone }
    const verdictOf = (tag, target) => {
      const ta = alleyOf(tag);
      const tb = alleyOf(target);
      if (/^(AE|BF)$/.test(target)) return { say: T.traverse(target), family: 'traverse' };
      if (/^(ME|NF)$/.test(target)) return { say: T.sommet(target, target[0]), family: 'sommet' };
      if (ta && tb && ta !== tb) return { say: T.face(tag, target, ALLEY[ta], ALLEY[tb]), family: 'face' };
      return { say: T.cross(tag, target) };
    };
    const formulaOfPairs = () => {
      const done = st.tags.filter((t) => st.posed[t.name]);
      if (!done.length) return '';
      const parts = done.map((t) => fracTex(t.name, st.posed[t.name]));
      const k = ratio(st.tags[0].len, L[pairing.right[st.tags[0].name]]);
      return `$${parts.join(' = ')}${done.length === 3 ? ` = ${texN(k)}` : ''}$`;
    };
    carry(ctx, sc, {
      radius: 60,
      piece: (id) => {
        if (id.startsWith('tag-') && pairing) {
          const name = id.slice(4);
          const i = st.tags.findIndex((t) => t.name === name);
          if (i < 0 || st.posed[name]) return null;
          const t = st.tags[i];
          return { at: tagAt(i), svg: (x, y) => tagSvg([x, y], t.name, t.len, { cls: 'is-lifted' }) };
        }
        if (id.startsWith('hand-') && st.timeo?.live) {
          const n = id.slice(5);
          return { at: HAND[n], svg: (x, y) => tagSvg([x, y], n, '', { cls: 'is-lifted' }) };
        }
        return null;
      },
      targets: (id) => {
        if (id.startsWith('hand-'))
          return Object.entries(DEN)
            .filter(([d]) => !st.timeo.laid[d])
            .map(([d, c]) => ({ c, id: d }));
        const P = points();
        return st.brackets
          .filter((b) => !Object.values(st.posed).includes(b.id))
          .map((b) => ({ c: mid(...bracketAt(P[b.p], P[b.q], { side: b.side, off: b.off ?? 30 })), id: b.id }));
      },
      drop: (id, slot) => {
        ctx.touch?.();
        clearVerdict(ctx);
        if (id.startsWith('hand-')) {
          const n = id.slice(5);
          const right = (n === 'OE' && slot.id === 'AE') || (n === 'OF' && slot.id === 'BF');
          if (!right) {
            ctx.sfx.bad();
            ctx.say(T.fixFace, 'bad');
            ctx.learn.miss('face', {});
            return false;
          }
          st.timeo.laid[slot.id] = n;
          ctx.sfx.good();
          paint();
          if (Object.keys(st.timeo.laid).length === 2) st.timeo.onDone?.();
          return true;
        }
        const name = id.slice(4);
        if (pairing.right[name] !== slot.id) {
          const v = verdictOf(name, slot.id);
          ctx.sfx.bad();
          ctx.say(v.say, 'bad');
          if (v.family) ctx.learn.miss(v.family, {});
          st.clean = false;
          return false;
        }
        st.posed[name] = slot.id;
        st.bars = true;
        st.formula = formulaOfPairs();
        ctx.sfx.good();
        paint();
        if (Object.keys(st.posed).length === st.tags.length) {
          const done = pairing.onDone;
          pairing = null;
          done();
        } else ctx.say(T.pairOk, 'good');
        return true;
      },
      click: () => {},
    });
    const pairUp = ({ tags, brackets, right }, done) => {
      st.tags = tags;
      st.brackets = brackets;
      pairing = {
        right,
        onDone: () => {
          sh.setDock();
          if (st.clean) ctx.learn.ok(KEY, 'explain');
          done();
        },
      };
      paint();
      showGesture(ctx, sh, T.pairQ, T.pairHow);
    };

    // ── the tape slid through the oak ──
    let onSides = null;
    const slideTo = (t, end) => {
      const s = Math.max(TAPE_RANGE[0], Math.min(TAPE_RANGE[1], Math.round(t / 4) * 4));
      st.s = s;
      const k = Math.abs(s);
      st.formula = k ? `$${fracTex('OM', 'OE')} = ${fracTex(k, L.OE)} = ${texN(ratio(k, L.OE))}$` : '';
      paint();
      if (!end) return;
      clearVerdict(ctx);
      if (!s) {
        ctx.say(T.atOak);
        return;
      }
      st.sides[s > 0 ? 's' : 'n'] = true;
      if (st.sides.n && st.sides.s) onSides?.();
    };
    dragAlong(ctx, sc, {
      id: 'tape',
      live: () => st.sliding,
      line: () => [alongOf(map, 'a', 0), alongOf(map, 'a', -1)],
      from: () => st.s,
      move: (t) => slideTo(t, false),
      end: (t) => slideTo(t, true),
      click: () => {
        // a mouse-only student: the tape glides to the other side of the oak
        const to = st.s > 0 ? -Math.min(36, st.s) : 40;
        glide(to, () => slideTo(to, true));
      },
    });
    const glide = (to, then) => {
      const from = st.s;
      const steps = Array.from({ length: 10 }, (_, i) => () => {
        st.s = Math.round(from + ((to - from) * (i + 1)) / 10);
        paint();
      });
      ctx.later(then, play(ctx, steps, 70) + 80);
    };

    // ── the balises of a ratio tapped ──
    let onPicked = null;
    tap(ctx, sc, 'balise', (id) => {
      if (!st.tapping || st.picked.includes(id)) return;
      ctx.touch?.();
      clearVerdict(ctx);
      if (id === 'A' || id === 'E') {
        ctx.sfx.bad();
        ctx.say(T.revFace(balDist[id]), 'bad');
        ctx.learn.miss('face', {});
        st.clean = false;
        return;
      }
      st.picked.push(id);
      ctx.sfx.good();
      paint();
      if (st.picked.length === 2) onPicked?.();
    });

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalPair, done: k > 0 },
          { text: T.goalSixth, done: k > 1 },
          { text: T.goalSlide, done: k > 2 },
        ],
        ctx.place.name,
      );

    // ── VIVRE ──
    const live = (next) => {
      fresh({ view: 'oak' });
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.garnier);
        ctx.afterVoice(
          () =>
            pairUp(
              {
                tags: [
                  { name: 'OM', len: S.tape.OM },
                  { name: 'ON', len: S.tape.ON },
                  { name: 'MN', len: S.tape.MN },
                ],
                brackets: [
                  { id: 'OE', p: 'O', q: 'E', side: 1 },
                  { id: 'ME', p: 'M', q: 'E', side: -1 },
                  { id: 'OF', p: 'O', q: 'F', side: -1 },
                  { id: 'NF', p: 'N', q: 'F', side: 1 },
                  { id: 'EF', p: 'E', q: 'F', side: 1, off: 44 },
                ],
                right: { OM: 'OE', ON: 'OF', MN: 'EF' },
              },
              () => {
                goals(1);
                ctx.say(T.threeOk, 'good');
                ctx.afterVoice(next, 900);
              },
            ),
          200,
        );
      }, 300);
    };
    const sixth = (next) => {
      fresh({ view: 'six', s: 0 });
      paint();
      ctx.say(T.sixth);
      ctx.afterVoice(
        () =>
          pairUp(
            {
              tags: [
                { name: 'OA', len: L.OA },
                { name: 'OB', len: L.OB },
                { name: 'AB', len: L.AB },
              ],
              brackets: [
                { id: 'OE', p: 'O', q: 'E', side: 1 },
                { id: 'AE', p: 'A', q: 'E', side: -1, off: 56 },
                { id: 'OF', p: 'O', q: 'F', side: -1 },
                { id: 'BF', p: 'B', q: 'F', side: 1, off: 56 },
                { id: 'EF', p: 'E', q: 'F', side: 1, off: 44 },
              ],
              right: { OA: 'OE', OB: 'OF', AB: 'EF' },
            },
            () => {
              goals(2);
              ctx.say(T.sixthOk, 'good');
              ctx.afterVoice(next, 900);
            },
          ),
        300,
      );
    };
    const slide = (next) => {
      fresh({ view: 'slide', s: S.tape.OM });
      slideTo(S.tape.OM, false);
      ctx.say(T.slide);
      ctx.afterVoice(() => {
        st.sliding = true;
        paint();
        showGesture(ctx, sh, T.slideQ, T.slideHow);
        onSides = () => {
          onSides = null;
          st.sliding = false;
          sh.setDock();
          goals(3);
          paint();
          ctx.say(T.slideOk, 'good');
          ctx.afterVoice(next, 900);
        };
      }, 200);
    };

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      fresh({ view: 'oak', s: S.tape.OM });
      st.tags = [
        { name: 'OM', len: S.tape.OM },
        { name: 'ON', len: S.tape.ON },
        { name: 'MN', len: S.tape.MN },
      ];
      st.brackets = [
        { id: 'OE', p: 'O', q: 'E', side: 1 },
        { id: 'OF', p: 'O', q: 'F', side: -1 },
        { id: 'EF', p: 'E', q: 'F', side: 1, off: 44 },
      ];
      st.posed = { OM: 'OE', ON: 'OF', MN: 'EF' };
      st.bars = true;
      st.formula = `$${fracTex('OM', 'OE')} = ${fracTex('ON', 'OF')} = ${fracTex('MN', 'EF')}$`;
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.dire1Q, id: 'ch-dire1', list: S.from, key: KEY, form: 'explain' }, () => {
            ctx.say(T.named1, 'good');
            ctx.afterVoice(
              () =>
                askChoice(ctx, sh, { q: T.dire2Q, id: 'ch-dire2', list: S.side, key: KEY, form: 'explain' }, () => {
                  ctx.say(T.named2, 'good');
                  ctx.afterVoice(next, 700);
                }),
              400,
            );
          }),
        300,
      );
    };

    // ── PRÉVOIR ──
    const predict = (next) => {
      let k = 0;
      const deal = () => {
        const [d, side] = S.predict[k % S.predict.length];
        fresh({ view: 'slide', s: 0 });
        paint();
        askRatio(
          ctx,
          sh,
          {
            q: T.predictQ(d, side),
            small: T.predictSmall,
            id: `ch-pred-${k}`,
            key: KEY,
            form: 'predict',
            judge: (v, text) => {
              const right = sameRatio(v, d, L.OE);
              glide(side === 'n' ? -d : d, () => {
                slideTo(side === 'n' ? -d : d, false);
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
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER ──
    const reverse = (next) => {
      fresh({ view: 'balises' });
      st.formula = `$${fracTex(S.reverse[0], S.reverse[1])}$`;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        st.tapping = true;
        showGesture(ctx, sh, T.reverseQ, T.reverseHow);
        onPicked = () => {
          onPicked = null;
          st.tapping = false;
          sh.setDock();
          if (st.clean) ctx.learn.ok(KEY, 'decide');
          ctx.say(T.revOk, 'good');
          ctx.afterVoice(next, 900);
        };
      }, 200);
    };
    const elbow = (next) => {
      fresh({ view: 'elbow' });
      paint();
      ctx.say(T.elbow);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.elbowQ, id: 'ch-elbow', list: S.elbowWhy, key: KEY, form: 'decide' }, () => {
            ctx.say(T.elbowOk, 'good');
            ctx.afterVoice(next, 700);
          }),
        300,
      );
    };
    const timeo = (next) => {
      fresh({ view: 'timeo', extra: 'Timéo', timeo: { live: false, laid: {} } });
      paint();
      ctx.say(T.timeo);
      ctx.afterVoice(
        () =>
          askChoice(ctx, sh, { q: T.timeoQ, id: 'ch-timeo', list: S.timeo, key: KEY, form: 'decide' }, () => {
            ctx.say(T.fix);
            ctx.afterVoice(() => {
              st.timeo.live = true;
              st.timeo.onDone = () => {
                st.timeo.live = false;
                sh.setDock();
                st.formula = `$${fracTex('OA', 'OE')} = ${fracTex('OB', 'OF')}$`;
                paint();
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
      fresh({ view: 'slide', s: S.tape.OM });
      st.formula = `$${fracTex('OM', 'OE')} = ${fracTex('ON', 'OF')} = ${fracTex('MN', 'EF')}$`;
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
    beats([live, sixth, slide, dire, predict, reverse, elbow, timeo, word, ecrire]).start();
  },
};
