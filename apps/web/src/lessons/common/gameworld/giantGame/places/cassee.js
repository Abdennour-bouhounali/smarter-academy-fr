/**
 * « Le jeu géant » — place 3, « La tuile cassée » (P3 + P4, the lesson's problem; no window; the unknown: the LENGTH).
 * The park's covered hall seen from above: a giant tile of the game is BROKEN — its point crumbled, what is left is its
 * whole side with its two end corners and two stubs. Mme Aubry slid a fresh plate under it and pushed a pin at each end
 * of the whole side; at each pin a reel of string. On the stool, top left, the game tile JRB (20 px per cm, its ruler).
 * VIVRE 1 (« La tuile du coin », 32,4 cm, 8 px per cm): he lays the game tile's corners into the broken corners — the
 * piece lies as the MIRROR of the stool's tile, so copying the position fails; a corner of the same angle lies flush —,
 * types k on the band, types the two strings, « Tendre les cordes »: they swing and meet where the yellow corner lands;
 * cut, the new tile covers the broken one. VIVRE 2 (« La bordure », 76,5 cm, 5 px per cm, turned): the same. DIRE,
 * PRÉVOIR (one string asked, run, a new piece), VARIER (from the giant to the small one; Ilyes's swapped strings; Gaspard's
 * added lengths), ÉCRIRE (a brevet copy). What he set stays drawn (his tile in his colour) until his next gesture.
 */
import { KIT_SAY } from '../../kit2d/feedback';
import {
  CORNER,
  CORNER_NAME,
  GAME,
  PAINT,
  TILE,
  W,
  angleAt,
  closes,
  frameSvg,
  fromSides,
  gripSvg,
  hallSvg,
  mapTri,
  meet,
  planeOn,
  same,
  sideLabel,
  texN,
  tileSvg,
  txt,
  who,
  zeroSvg,
} from '../field';
import { ask, askChoice, askEstimate, beats, carry, clearVerdict, nextButton, refuse, scene, tap } from './common';

/** The stool: the game tile at 20 px per cm, its base [RB] at the bottom. */
const STOOL = { x: 24, y: 64, w: 300, h: 250 };
const ON_STOOL = planeOn(GAME, 'R', 'B', 100, 250, 20);
const STRING = { R: 'rouge', B: 'bleue', J: 'jaune' };
const f2 = (x) => texN(x);
const c2 = (x) => f2(x).replace('{,}', ',');

/**
 * A broken giant tile: its whole side `side` cm between the corners `ends` [a, b] (a at the left pin), `s` px per cm,
 * the whole side at height `y`, its point above (or below, `down`). → { cm, tri, pins, k, strings, stubs }.
 */
function broken({ side, ends: [a, b], s, y, down = false }) {
  const c = ['J', 'R', 'B'].find((v) => v !== a && v !== b);
  const k = side / TILE[c];
  // the string from a pin goes to the lost corner: the side from a to c faces b
  const strings = { [a]: TILE[b] * k, [b]: TILE[a] * k };
  const cm = fromSides(side, strings[a], strings[b], [a, b, c]);
  const x0 = W / 2 + 40 - (side * s) / 2;
  const pt = (p) => [x0 + p[0] * s, y + (down ? 1 : -1) * p[1] * s];
  const tri = mapTri(cm, pt);
  return { a, b, c, k, side, s, cm, tri, pt, strings, down, pins: { [a]: tri[a], [b]: tri[b] } };
}
/** The piece left: the whole side and two stubs (the first fifth of the two other sides), the point crumbled. */
function pieceSvg(g) {
  const { a, b, c } = g;
  const t = g.tri;
  const at = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  const sa = at(t[a], t[c], 0.22);
  const sb = at(t[b], t[c], 0.22);
  const mid = at(sa, sb, 0.5);
  const jag = [at(sa, mid, 0.4), [mid[0], mid[1] + (g.down ? -10 : 10)], at(mid, sb, 0.6)];
  const poly = [t[a], t[b], sb, ...jag.reverse(), sa]
    .map((p) => p.map((v) => Math.round(v * 10) / 10).join(','))
    .join(' ');
  return `<g class="jg-tile jg-foam is-broken"><polygon points="${poly}"/></g>`;
}

export default {
  enter(ctx) {
    const T = ctx.story.talk.cassee;
    const S = ctx.place.set;
    const KEY = S.evidenceKey;
    const sc = scene(ctx, { id: ctx.place.id, art: hallSvg() });
    const { sh } = sc;

    const st = {
      g: null, // the broken tile
      found: {}, // broken corner → the game's corner laid there
      pick: null, // a corner of the stool's tile chosen by a tap
      his: null, // HIS tile (scene), drawn in his colour
      cut: null, // the new tile cut (scene)
      arcs: null, // { a: r, b: r } the strings swung (px)
      small: null, // VARIER 1: his small tile on the stool, the giant reduced
      extra: [],
      formula: '',
      stool: true,
      phase: null, // corners · k · strings
    };
    // what the walk reads (apps/web/e2e/giant-game.mjs)
    sh.view.jgState = () => ({
      ends: st.g ? [st.g.a, st.g.b] : null,
      pins: st.g ? st.g.pins : null,
      found: { ...st.found },
      corners: ON_STOOL.tri(GAME),
      cut: Boolean(st.cut),
      his: Boolean(st.his),
      formula: st.formula,
    });

    const paint = () => {
      let things = '';
      if (st.stool) {
        things += frameSvg(STOOL.x, STOOL.y, STOOL.w, STOOL.h, {
          title: 'Le tabouret',
          ruler: { x: 190, y: 300, s: 20, cm: 5, label: '5 cm' },
        });
        const t = ON_STOOL.tri(GAME);
        things += tileSvg(t, { colors: PAINT, r: 14 });
        for (const v of ['J', 'R', 'B']) things += sideLabel(t, v, `${TILE[v]} cm`, { off: 14, size: 14 });
      }
      if (st.small) things += st.small;
      const g = st.g;
      if (g) {
        things += `<rect x="${Math.min(...Object.values(g.tri).map((p) => p[0])) - 40}" y="${Math.min(...Object.values(g.tri).map((p) => p[1])) - 30}" width="${Math.max(...Object.values(g.tri).map((p) => p[0])) - Math.min(...Object.values(g.tri).map((p) => p[0])) + 80}" height="${Math.max(...Object.values(g.tri).map((p) => p[1])) - Math.min(...Object.values(g.tri).map((p) => p[1])) + 60}" rx="10" class="jg-plate"/>`;
        things += pieceSvg(g);
        things += sideLabel(g.tri, g.c, `${c2(g.side)} cm`, { off: 22, size: 15 });
        const ruler = Math.round(100 / g.s / 5) * 5 || 5;
        things += `<g class="jg-ruler"><path d="M${700} ${676}h${ruler * g.s}"/>${txt(700 + (ruler * g.s) / 2, 693, `${ruler} cm`, { size: 14, cls: 'jg-ruler__t' })}</g>`;
      }
      things += st.extra.map((p) => who(p.name, p.x, p.y, 0.62)).join('');
      things += zeroSvg(46, 706, 0.85);
      sc.set('things', things);
      let pieces = '';
      if (g) {
        // the pins, coloured once their corner is found
        for (const v of [g.a, g.b]) {
          const col = st.found[v] ? CORNER[st.found[v]] : '#9aa3b8';
          pieces += `<g data-jg-pin="${v}"><circle cx="${g.pins[v][0]}" cy="${g.pins[v][1]}" r="26" class="jg-hit"/><circle cx="${g.pins[v][0]}" cy="${g.pins[v][1]}" r="9" fill="${col}" stroke="#16203d" stroke-width="2"/></g>`;
        }
        if (st.arcs) {
          for (const v of [g.a, g.b]) {
            const p = g.pins[v];
            const r = st.arcs[v];
            const col = st.arcs.colors?.[v] ?? '#9aa3b8';
            pieces += `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="none" stroke="${col}" stroke-width="2" stroke-dasharray="4 6" class="jg-string"/>`;
          }
        }
      }
      if (st.stool && st.phase === 'corners') {
        const t = ON_STOOL.tri(GAME);
        // a ring round the corner, its colour inside: he sees which corner he takes
        for (const v of ['J', 'R', 'B'])
          pieces += `<g class="jg-grip jg-grip--ring${st.pick === v ? ' is-picked' : ''}" data-jg-piece="${v}" transform="translate(${t[v][0]} ${t[v][1]})"><circle r="28" class="jg-hit"/><circle r="18" class="jg-ring"/><circle r="8" style="fill:${CORNER[v]};stroke:#16203d;stroke-width:1.5"/></g>`;
      }
      sc.set('pieces', pieces);
      let front = '';
      if (st.cut) front += tileSvg(st.cut, { cls: 'jg-laid' });
      if (st.his) front += st.his;
      sc.set('front', front);
      sc.plate('formula', st.formula, W / 2, 30, 'jg-formula');
    };

    // ── the corners: a corner of the stool's tile carried (or tapped then a pin tapped) into a broken corner ──
    let onFound = null;
    const tryCorner = (v, pin) => {
      const g = st.g;
      if (!g || st.found[pin]) return false;
      const want = angleAt(g.cm, pin);
      const has = angleAt(GAME, v);
      clearVerdict(ctx);
      if (Math.abs(want - has) > 0.3) {
        ctx.sfx.bad();
        ctx.say(has > want ? T.wider : T.narrower, 'bad');
        if (v === pin && Object.keys(st.found).length === 0) ctx.learn.miss('sommet', {});
        return false;
      }
      st.found[pin] = v;
      st.pick = null;
      ctx.sfx.good();
      ctx.say(T.fits(CORNER_NAME[v]), 'good');
      paint();
      if (Object.keys(st.found).length === 2) onFound?.();
      return true;
    };
    carry(ctx, sc, {
      piece: (id) => {
        if (st.phase !== 'corners' || !['J', 'R', 'B'].includes(id)) return null;
        const at = ON_STOOL.tri(GAME)[id];
        return {
          at,
          svg: (x, y) => gripSvg('', x, y, 22) + `<circle cx="${x}" cy="${y}" r="9" fill="${CORNER[id]}"/>`,
        };
      },
      targets: () => (st.g ? [st.g.a, st.g.b].filter((v) => !st.found[v]).map((v) => ({ c: st.g.pins[v], v })) : []),
      drop: (id, slot) => {
        ctx.touch?.();
        return tryCorner(id, slot.v);
      },
      click: (id) => {
        ctx.touch?.();
        st.pick = id;
        paint();
      },
      radius: 70,
    });
    tap(ctx, sc, 'pin', (v) => {
      if (st.phase !== 'corners' || !st.pick) return;
      ctx.touch?.();
      tryCorner(st.pick, v);
    });

    /** The strings swung from the pins: HIS lengths (cm) → the point where they meet, or null. */
    const swing = (ra, rb) => {
      const g = st.g;
      st.arcs = { [g.a]: ra * g.s, [g.b]: rb * g.s, colors: { [g.a]: CORNER[g.a], [g.b]: CORNER[g.b] } };
      const side = [g.pins[g.a][0], g.pins[g.a][1] + (g.down ? 100 : -100)];
      return meet(g.pins[g.a], g.pins[g.b], ra * g.s, rb * g.s, side);
    };
    const hisSvg = (p) => {
      const g = st.g;
      return `<g class="jg-tile jg-his"><polygon points="${[g.pins[g.a], g.pins[g.b], p].map((q) => q.join(',')).join(' ')}"/></g>`;
    };
    /** The cut: the new tile laid on the broken one. */
    const covered = () => {
      st.arcs = null;
      st.his = null;
      st.cut = st.g.tri;
    };

    /** The console of the strings: one field per reel (or only `only`), « Tendre les cordes ». */
    const stringsDock = ({ q, small = T.stringsSmall, id, only = null, judge }) => {
      const g = st.g;
      const pinsAsked = only ? [only] : [g.a, g.b];
      const fields = Object.fromEntries(
        pinsAsked.map((v) => [v, ctx.field(`corde ${STRING[v]}`, 'cm', `${id}-${v}`, {})]),
      );
      const go = ctx.button(T.pullBtn, `${id}-go`, 'k2-btn--go');
      sh.setDock(ask(ctx, q, small), ...pinsAsked.map((v) => fields[v].node), go);
      fields[pinsAsked[0]].focus();
      let tries = 0;
      go.onclick = () => {
        if (go.disabled) return;
        ctx.touch?.();
        const vals = {};
        for (const v of pinsAsked) {
          vals[v] = fields[v].value();
          if (vals[v] === null || vals[v] <= 0) return refuse(ctx, fields[v], KIT_SAY.typeNumber);
        }
        clearVerdict(ctx);
        tries += 1;
        const r = judge(vals, tries);
        for (const v of pinsAsked) fields[v].node.classList.toggle('is-no', r !== true && r !== 'next');
        if (r === true || r === 'next') {
          go.disabled = true;
          for (const v of pinsAsked) fields[v].lock(true);
        }
        if (r === 'next') return;
      };
      for (const v of pinsAsked) ctx.on(fields[v].input, 'keydown', (e) => e.key === 'Enter' && go.onclick());
      return { fields, go };
    };

    /** HIS two strings judged on the broken tile → true when it covers. */
    const pull = (vals, tries) => {
      const g = st.g;
      const p = swing(vals[g.a], vals[g.b]);
      st.cut = null;
      if (tries === 1) ctx.evidence(true, KEY, Math.round(g.strings[g.b] * 100) / 100, vals[g.b]);
      if (!p) {
        st.his = null;
        paint();
        ctx.sfx.bad();
        ctx.say(T.noMeet, 'bad');
        return false;
      }
      const okA = same(vals[g.a], g.strings[g.a]);
      const okB = same(vals[g.b], g.strings[g.b]);
      if (okA && okB) {
        paint();
        ctx.sfx.good();
        ctx.say(T.cutGo, 'good');
        ctx.later(() => {
          covered();
          paint();
        }, 900);
        return true;
      }
      st.his = hisSvg(p);
      paint();
      ctx.sfx.bad();
      if (same(vals[g.a], g.strings[g.b]) && same(vals[g.b], g.strings[g.a])) {
        ctx.learn.miss('cordes', {});
        ctx.say(g.c === 'J' ? T.swapped : T.swappedTwo, 'bad');
        return false;
      }
      const wrong = okA ? g.b : g.a;
      const homolog = TILE[wrong === g.a ? g.b : g.a];
      const x = vals[wrong];
      if (same(x - homolog, g.side - TILE[g.c])) ctx.learn.miss('somme', {});
      ctx.say(T.stringNo(x, homolog, g.k, STRING[wrong]), 'bad');
      return false;
    };

    /** A broken tile from the corners to the cut: corners laid, k typed, strings typed and pulled. */
    const repair = (spec, intro, done) => {
      st.g = broken(spec);
      st.found = {};
      st.cut = null;
      st.his = null;
      st.arcs = null;
      st.formula = '';
      st.phase = 'corners';
      paint();
      ctx.say(intro);
      ctx.afterVoice(() => {
        sh.setDock(ask(ctx, T.cornerQ, T.cornerHow));
        onFound = () => {
          onFound = null;
          st.phase = 'k';
          const g = st.g;
          const hom = `${g.a}${g.b}`
            .split('')
            .sort((x, y) => 'JRB'.indexOf(x) - 'JRB'.indexOf(y))
            .join('');
          st.formula = `$[${hom}] \\leftrightarrow ${f2(g.side)}$ cm $k = ${f2(g.side)} \\div ${TILE[g.c]}$`;
          paint();
          ctx.say(T.bothFound, 'good');
          ctx.afterVoice(() => {
            const f = ctx.field('$k =$', '', `ca-k-${g.side}`, {});
            const go = ctx.button('Valider ✓', `ca-k-${g.side}-go`, 'k2-btn--go');
            sh.setDock(ask(ctx, T.kQ, T.kSmall), f.node, go);
            f.focus();
            let tries = 0;
            go.onclick = () => {
              if (go.disabled) return;
              ctx.touch?.();
              const v = f.value();
              if (v === null || v <= 0) return refuse(ctx, f, KIT_SAY.typeNumber);
              clearVerdict(ctx);
              tries += 1;
              if (tries === 1) ctx.evidence(true, KEY, g.k, v);
              if (!same(v, g.k)) {
                f.node.classList.add('is-no');
                ctx.sfx.bad();
                if (same(v, TILE[g.c] / g.side)) ctx.learn.miss('inverse', {});
                ctx.say(T.kNo(v, TILE[g.c], v * TILE[g.c], g.side), 'bad');
                f.input.select();
                return;
              }
              go.disabled = true;
              f.lock(true);
              f.node.classList.add('is-ok');
              ctx.sfx.good();
              if (tries === 1) ctx.learn.ok(KEY, 'apply');
              st.phase = 'strings';
              stringsDock({
                q: T.stringsQ,
                id: `ca-str-${g.side}`,
                judge: (vals, n) => {
                  const ok = pull(vals, n);
                  if (ok) {
                    if (n === 1) ctx.learn.ok(KEY, 'apply');
                    st.formula = `$${f2(g.strings[g.b])} = ${f2(g.k)} \\times ${TILE[g.a]}$ $${f2(g.strings[g.a])} = ${f2(g.k)} \\times ${TILE[g.b]}$`;
                    // after « coupe ! »: never cut that sentence
                    ctx.afterVoice(() => {
                      paint();
                      ctx.say(T.covered, 'good');
                      ctx.afterVoice(done, 1200);
                    }, 600);
                  }
                  return ok;
                },
              });
              ctx.on(f.input, 'input', () => f.node.classList.remove('is-no'));
            };
            ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && go.onclick());
            ctx.on(f.input, 'input', () => f.node.classList.remove('is-no'));
          }, 500);
        };
      }, 300);
    };

    const goals = (k) =>
      sh.goals(
        [
          { text: T.goalCorner, done: k > 0 },
          { text: T.goalBorder, done: k > 1 },
        ],
        ctx.place.name,
      );

    const C1 = { side: S.corner.side, ends: S.corner.ends, s: S.corner.s, y: 640 };
    const C2 = { side: S.border.side, ends: S.border.ends, s: S.border.s, y: 300, down: true };

    // ── VIVRE ──
    const live1 = (next) => {
      st.extra = [{ name: 'Mme Aubry', x: 900, y: 700 }];
      paint();
      ctx.say(T.hello);
      ctx.afterVoice(() => {
        goals(0);
        ctx.say(T.crack);
        ctx.afterVoice(
          () =>
            repair(C1, T.aubry, () => {
              goals(1);
              next();
            }),
          300,
        );
      }, 300);
    };
    const live2 = (next) =>
      repair(C2, T.border, () => {
        goals(2);
        sh.setDock();
        next();
      });

    // ── DIRE ──
    const dire = (next) => {
      sh.goals(null);
      sh.setDock();
      st.phase = null;
      paint();
      ctx.say(T.dire);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.dire1Q, id: 'ca-dire1', list: S.dire1, key: KEY, form: 'explain' }, () => {
          askChoice(ctx, sh, { q: T.dire2Q, id: 'ca-dire2', list: S.dire2, key: KEY, form: 'explain' }, () =>
            ctx.afterVoice(next, 600),
          );
        });
      }, 300);
    };

    // ── PRÉVOIR: one string asked, the other the world's; pulled, cut, laid ──
    const predict = (next) => {
      let i = 0;
      const deal = () => {
        if (i >= S.predict.length) {
          next();
          return;
        }
        const c = S.predict[i];
        const id = `ca-pred-${i}`;
        st.g = broken({ side: c.side, ends: c.ends, s: c.s, y: 640 });
        const g = st.g;
        st.found = { [g.a]: g.a, [g.b]: g.b };
        st.cut = null;
        st.his = null;
        st.arcs = null;
        st.formula = '';
        st.phase = null;
        paint();
        const asked = c.ask;
        const other = asked === g.a ? g.b : g.a;
        const right = g.strings[asked];
        askEstimate(
          ctx,
          sh,
          {
            q: T.eyeQ,
            choices: [
              ['longer', T.eyeLonger],
              ['shorter', T.eyeShorter],
            ],
            id: `${id}-eye`,
          },
          () => {
            const q = stringsDock({
              q: T.predictQ(STRING[asked]),
              id,
              only: asked,
              judge: (vals, n) => {
                const mine = vals[asked];
                if (n === 1) ctx.evidence(true, KEY, Math.round(right * 100) / 100, mine);
                const both = { [asked]: mine, [other]: g.strings[other] };
                const p = swing(both[g.a], both[g.b]);
                if (p && same(mine, right)) {
                  covered();
                  paint();
                  ctx.sfx.good();
                  if (n === 1) ctx.learn.ok(KEY, 'predict');
                  ctx.say(T.predOk, 'good');
                } else {
                  st.his = p ? hisSvg(p) : null;
                  paint();
                  ctx.sfx.bad();
                  ctx.say(p ? `${T.predOff} ${T.predOwn(STRING[asked], right)}` : T.noMeet, 'bad');
                }
                ctx.later(
                  () =>
                    q.go.replaceWith(
                      nextButton(ctx, T.nextBtn, id, () => {
                        i += 1;
                        deal();
                      }),
                    ),
                  0,
                );
                return 'next';
              },
            });
          },
        );
      };
      ctx.say(T.predict);
      ctx.afterVoice(deal, 300);
    };

    // ── VARIER 1: from the giant to the small one ──
    const reverse = (next) => {
      sh.setDock();
      const [g1, g2, g3] = S.reverse.giant;
      const small = S.reverse.small;
      st.g = null;
      st.cut = null;
      st.his = null;
      st.arcs = null;
      st.phase = null;
      // the giant tile in the hall at 8 px per cm, its sides written
      const giant = fromSides(g3, g2, g1, ['a', 'b', 'c']);
      const gp = planeOn(giant, 'a', 'b', 430, 600, 8);
      const gt = gp.tri(giant);
      const giantSvg =
        tileSvg(gt, { cls: 'jg-foam' }) +
        sideLabel(gt, 'c', `${g3} cm`) +
        sideLabel(gt, 'a', `${g1} cm`) +
        sideLabel(gt, 'b', `${g2} cm`);
      st.small = giantSvg;
      paint();
      ctx.say(T.reverse);
      ctx.afterVoice(() => {
        const a = ctx.field(T.sideOne, 'cm', 'ca-rev-a', {});
        const b = ctx.field(T.sideTwo, 'cm', 'ca-rev-b', {});
        const go = ctx.button(T.reverseBtn, 'ca-rev-go', 'k2-btn--go');
        sh.setDock(ask(ctx, T.reverseQ, T.stringsSmall), a.node, b.node, go);
        a.focus();
        let tries = 0;
        go.onclick = () => {
          if (go.disabled) return;
          ctx.touch?.();
          const x = a.value();
          const y = b.value();
          if (x === null) return refuse(ctx, a, KIT_SAY.typeNumber);
          if (y === null) return refuse(ctx, b, KIT_SAY.typeNumber);
          clearVerdict(ctx);
          tries += 1;
          const k = g3 / small;
          if (tries === 1) ctx.evidence(true, KEY, g1 / k, Math.min(x, y));
          if (!closes(small, x, y)) {
            st.small = giantSvg;
            paint();
            ctx.sfx.bad();
            ctx.say(T.notClose, 'bad');
            return;
          }
          // his small tile on the stool (20 px per cm), and the giant reduced laid on it
          const mine = fromSides(small, Math.max(x, y), Math.min(x, y), ['a', 'b', 'c']);
          const sp = planeOn(mine, 'a', 'b', 70, 290, 20);
          const red = fromSides(small, g2 / k, g1 / k, ['a', 'b', 'c']);
          st.stool = false;
          st.small =
            giantSvg +
            frameSvg(STOOL.x, STOOL.y, STOOL.w + 20, STOOL.h + 20, { title: 'Le tabouret' }) +
            tileSvg(sp.tri(mine), { cls: 'jg-his' }) +
            tileSvg(sp.tri(red), { cls: 'jg-laid' });
          const ok = [Math.min(x, y), Math.max(x, y)].every((v, j) => same(v, [g1, g2][j] / k));
          paint();
          if (ok) {
            go.disabled = true;
            a.lock(true);
            b.lock(true);
            ctx.sfx.good();
            if (tries === 1) ctx.learn.ok(KEY, 'apply');
            ctx.say(T.reverseOk, 'good');
            ctx.afterVoice(() => {
              st.small = null;
              st.stool = true;
              paint();
              next();
            }, 1400);
            return;
          }
          ctx.sfx.bad();
          ctx.say(T.reverseMiss, 'bad');
        };
      }, 300);
    };

    // ── VARIER 2: Ilyes's swapped strings ──
    const mirror = (next) => {
      sh.setDock();
      st.extra = [{ name: 'Ilyes', x: 900, y: 700 }];
      st.g = broken(C1);
      const g = st.g;
      st.found = { [g.a]: g.a, [g.b]: g.b };
      st.cut = null;
      const p = swing(g.strings[g.b], g.strings[g.a]);
      st.his = hisSvg(p);
      st.phase = null;
      paint();
      ctx.say(T.mirror);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.mirrorQ, id: 'ca-mirror', list: S.mirrorSays, key: KEY, form: 'decide' }, () => {
          ctx.say(T.mirrorOk, 'good');
          ctx.afterVoice(next, 900);
        });
      }, 300);
    };

    // ── VARIER 3: Gaspard's added lengths ──
    const gaspard = (next) => {
      sh.setDock();
      st.extra = [{ name: 'Gaspard', x: 900, y: 700 }];
      st.g = broken(C1);
      const g = st.g;
      st.found = { [g.a]: g.a, [g.b]: g.b };
      st.cut = null;
      const [red, blue] = S.gaspard;
      const p = swing(g.a === 'R' ? red : blue, g.a === 'R' ? blue : red);
      st.his = p ? hisSvg(p) : null;
      st.formula = '';
      paint();
      ctx.say(T.gaspard);
      ctx.afterVoice(() => {
        askChoice(ctx, sh, { q: T.gaspardQ, id: 'ca-gaspard', list: S.gaspardSays, key: KEY, form: 'explain' }, () => {
          ctx.say(T.gaspardFix);
          stringsDock({
            q: T.gaspardFix,
            id: 'ca-gaspard-str',
            judge: (vals, n) => {
              const ok = pull(vals, n);
              if (ok)
                ctx.afterVoice(() => {
                  ctx.say(T.gaspardOk, 'good');
                  ctx.afterVoice(next, 1200);
                }, 600);
              return ok;
            },
          });
        });
      }, 300);
    };

    // ── ÉCRIRE: the copy, then the road to the last round (no window here) ──
    const ecrire = () => {
      sh.setDock();
      st.extra = [];
      st.g = null;
      st.cut = null;
      st.his = null;
      st.arcs = null;
      paint();
      ctx.say(T.done, 'good');
      ctx.afterVoice(() => {
        ctx.copyAfterVoice(sh.view, S.copy, (first) => {
          if (first) ctx.learn.ok(KEY, 'write');
          ctx.finish();
        });
      }, 300);
    };

    paint();
    beats([live1, live2, dire, predict, reverse, mirror, gaspard, ecrire]).start();
  },
};
