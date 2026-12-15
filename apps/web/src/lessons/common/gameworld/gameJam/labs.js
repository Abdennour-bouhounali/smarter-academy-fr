/**
 * « La game jam » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the team's own stage, scripts and time line, large, moved by hand. The window's `lab`
 * carries its kind (`{ kind }`, the story's).
 *   montage     « La table de montage »: the keeper's and the ball's scripts side by side (or Nathan's single script,
 *               pressed), the ball's hat pressed on and off, the wait and the glide typed, the instant DRAGGED along the
 *               time line: each script's block at that instant, the two sprites on the stage;
 *   collisions  « Le banc des collisions »: the keeper and the ball DRAGGED along the keeper's line, the costumes' widths
 *               typed, the sensor's menu PRESSED (Gardien / Ballon), the moment of the test PRESSED (at the arrival /
 *               too early); the boxes light when they overlap;
 *   atelier     « L'atelier de jeu »: the game's key caps PRESSED (in place / swapped), its « stop » PRESSED, the console's
 *               keys PRESSED to aim, the instant of « espace » typed, a second keeper added and its glide typed, the
 *               instant DRAGGED: the scripts running now, the shot's end, the board.
 * A bench only shows, it never marks. Its readers are the world's own (`field.js`), tested.
 */
import { bench, clamp, textSvg } from '../kit2d/bench';
import {
  BALL0,
  BLUE,
  FLAG,
  GLIDE,
  INK,
  KEEPER,
  SIZE,
  STEP,
  TOUCH,
  IFE,
  SAY,
  his,
  keeperAt,
  keeperScript,
  nathanScript,
  ballScript,
  runScripts,
  runningAt,
  scriptSvg,
  shortOf,
  stageSvg,
  texN,
  touching,
} from './field';

const VIEW = [720, 370];
const RED = '#e0405e';
const r9 = (x) => Math.round(x * 1e9) / 1e9;
const n1 = (x) => Math.round(x * 10) / 10;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pressed = (id) => `data-press="${id}" style="cursor:pointer"`;
/** A pill pressed to change one thing. */
const pill = (x, y, w, id, label, on = false) =>
  `<g ${pressed(id)}><rect x="${x}" y="${y}" width="${w}" height="34" rx="17" fill="${on ? '#e8efff' : '#fff'}" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(n1(x + w / 2), y + 23, esc(label), { size: [...label].length === 1 ? 22 : 14, cls: 'is-blue' })}</g>`;

/** A time line of `horizon` seconds at (x, y), w px; its handle `data-drag="t"`. */
const RULE = { x: 40, y: 340, w: 640 };
const ruleX = (t, horizon) => n1(RULE.x + (clamp(t, 0, horizon) / horizon) * RULE.w);
const ruleT = (x, horizon) => clamp(Math.round(((x - RULE.x) / RULE.w) * horizon * 10) / 10, 0, horizon);
function ruleSvg(t, horizon, marks = []) {
  let s = `<line x1="${RULE.x}" y1="${RULE.y}" x2="${RULE.x + RULE.w}" y2="${RULE.y}" stroke="${INK}" stroke-width="2"/>`;
  for (let k = 0; k <= horizon; k += 1)
    s += `<line x1="${ruleX(k, horizon)}" y1="${RULE.y - 5}" x2="${ruleX(k, horizon)}" y2="${RULE.y + 5}" stroke="${INK}" stroke-width="1.5"/>${textSvg(ruleX(k, horizon), RULE.y + 22, `${k} s`, { size: 14, weight: 600 })}`;
  for (const m of marks)
    s += `<line x1="${ruleX(m, horizon)}" y1="${RULE.y - 14}" x2="${ruleX(m, horizon)}" y2="${RULE.y + 2}" stroke="${RED}" stroke-width="2.5"/>`;
  s += `<g data-drag="t" style="cursor:grab"><rect x="${ruleX(t, horizon) - 22}" y="${RULE.y - 22}" width="44" height="40" fill="transparent"/><circle cx="${ruleX(t, horizon)}" cy="${RULE.y}" r="11" fill="#fff" stroke="${INK}" stroke-width="3"/></g>`;
  return s;
}

// ───────────────────────── montage: scripts side by side ─────────────────────────

/** The bench's scripts: the keeper's and the ball's (or Nathan's one script). PURE. */
function montageScripts(v) {
  if (v.one) return [{ id: 'k', sprite: 'Gardien', blocks: nathanScript(v.wait, 0) }];
  return [
    { id: 'k', sprite: 'Gardien', blocks: keeperScript() },
    {
      id: 'b',
      sprite: 'Ballon',
      blocks: [
        ...(v.hat ? [FLAG] : []),
        ...ballScript(v.wait, 0, null).map((b) => (b.op === 'glide' ? { ...b, args: [v.glide, 0, KEEPER.y] } : b)),
      ],
    },
  ];
}
/** The run of the bench's scripts, the ball's arrival, the keeper there. PURE. */
export function montageOf(v) {
  const run = runScripts(montageScripts(v), { horizon: 6 });
  const moves = !v.one && v.hat;
  const arrive = moves ? r9(v.wait + v.glide) : null;
  return { run, moves, arrive, keeper: arrive === null ? null : keeperAt(arrive) };
}

function montageBench() {
  const H = 6;
  return {
    tag: 'Tire l’instant, touche les scripts',
    first: { wait: 1.8, glide: 1, t: 0, one: 0, hat: 1 },
    vars: [
      { id: 'wait', before: 'le ballon attend', after: 's', min: 0, max: 5, digits: 1, size: 3 },
      { id: 'glide', before: 'puis glisse en', after: 's', min: 0.1, max: 5, digits: 1, size: 3 },
    ],
    cases: [
      { label: 'Tout dans un script', set: { one: 1, hat: 1 } },
      { label: 'Deux drapeaux', set: { one: 0, hat: 1 } },
      { label: 'L’attente de 1,8 s', set: { one: 0, hat: 1, wait: 1.8, glide: 1, t: 1.8 } },
      { label: 'Le départ et l’arrivée', set: (v) => ({ one: 0, hat: 1, t: Math.min(H, r9(v.wait + v.glide)) }) },
    ],
    quests: [
      {
        ask: 'Fais arriver le ballon quand le gardien est tout à droite.',
        ok: (v) => {
          const m = montageOf(v);
          return m.moves && m.arrive <= H && Math.abs(m.keeper - KEEPER.a) < 1e-9;
        },
      },
    ],
    settle: (v) => ({
      wait: clamp(v.wait, 0, 5),
      glide: clamp(v.glide, 0.1, 5),
      t: clamp(Math.round(v.t * 10) / 10, 0, H),
      one: v.one ? 1 : 0,
      hat: v.hat ? 1 : 0,
    }),
    view: VIEW,
    press: { one: (v) => ({ one: v.one ? 0 : 1 }), hat: (v) => ({ hat: v.hat ? 0 : 1 }) },
    drag: { t: ([x]) => ({ t: ruleT(x, H) }) },
    draw: (v) => {
      const { run, moves, arrive, keeper } = montageOf(v);
      const t = v.t;
      const kx = run.posOf('Gardien', t).x;
      const ball = v.one ? { ...BALL0 } : run.posOf('Ballon', t);
      let s = stageSvg(8, 8, 0.5, { keepers: [{ x: kx }], ball, label: `t = ${his(t)} s` });
      // the ball's script (the keeper's is told in one line: the same as in the médiathèque)
      if (v.one) {
        s += textSvg(270, 30, 'Le script de Nathan : le gardien, puis', { size: 15, anchor: 'start', weight: 700 });
        s += textSvg(270, 52, 'les blocs du ballon sous « répéter indéfiniment ».', {
          size: 15,
          anchor: 'start',
          weight: 700,
        });
      } else {
        s += textSvg(270, 20, 'Lutin Ballon', { size: 15, anchor: 'start', weight: 700 });
        s += scriptSvg(montageScripts(v)[1].blocks, 270, 30, { font: 15 }).svg;
      }
      s += pill(8, 200, 240, 'one', v.one ? 'Séparer en deux scripts' : 'Tout dans un script');
      if (!v.one) s += pill(8, 244, 240, 'hat', v.hat ? 'Ôter le drapeau' : 'Mettre le drapeau');
      // what each script runs at the instant
      const now = (id) => shortOf(runningAt(run.segs[id] ?? [], t));
      s += textSvg(270, 268, esc(`Gardien : ${now('k')}`), { size: 16, anchor: 'start', weight: 700, cls: 'is-blue' });
      s += textSvg(270, 294, esc(`Ballon : ${v.one ? 'jamais atteint' : moves ? now('b') : 'aucun événement'}`), {
        size: 16,
        anchor: 'start',
        weight: 700,
        cls: moves ? '' : 'is-no',
      });
      s += ruleSvg(t, H, moves && arrive <= H ? [v.wait, arrive] : []);
      const lines = [];
      if (v.one) lines.push('Après « répéter indéfiniment », les $3$ blocs du ballon ne sont jamais atteints.');
      else if (!v.hat) lines.push('Sans événement, le script du ballon ne démarre jamais : il reste en $y = -86$.');
      else
        lines.push(
          `Le ballon part à $${texN(v.wait)}$ s et arrive à $${texN(v.wait)} + ${texN(v.glide)} = ${texN(arrive)}$ s.`,
          arrive <= H
            ? `À $${texN(arrive)}$ s, le gardien est en $x = ${texN(keeper)}$.`
            : 'Il arrive après la fin de la ligne du temps.',
        );
      return {
        formula: `$t = ${texN(t)}$ s : les deux scripts tournent en même temps`,
        svg: s,
        lines,
        tone: moves ? '' : 'no',
      };
    },
  };
}

// ───────────────────────── collisions: the sensor ─────────────────────────

const ST2 = { x0: 8, y0: 20, k: 0.85 };
const sx = (x) => n1(ST2.x0 + 240 * ST2.k + x * ST2.k);
const xOf = (px) => clamp(Math.round((px - ST2.x0 - 240 * ST2.k) / ST2.k), -200, 200);
/** The test's answer on the bench. PURE. */
export function collisionOf(v) {
  const gap = r9(Math.abs(v.kx - v.bx));
  const reach = r9((v.wk + v.wb) / 2);
  const overlap = Math.abs(v.kx - v.bx) < reach - 1e-9;
  const yes = !v.self && !v.early && overlap;
  return { gap, reach, overlap, yes };
}

function collisionsBench() {
  return {
    tag: 'Tire les lutins, touche le capteur',
    first: { kx: -27, bx: 34, wk: SIZE.keeper, wb: SIZE.ball, self: 0, early: 0 },
    vars: [
      { id: 'wk', before: 'costume du gardien', after: 'pas', min: 10, max: 80, size: 2 },
      { id: 'wb', before: 'costume du ballon', after: 'pas', min: 10, max: 80, size: 2 },
    ],
    cases: [
      { label: 'Bord contre bord', set: { kx: 29, bx: 61, wk: SIZE.keeper, wb: SIZE.ball, self: 0, early: 0 } },
      { label: 'Test trop tôt', set: { kx: 20, bx: 30, early: 1, self: 0 } },
      { label: 'Le ballon se teste', set: { kx: 20, bx: 30, early: 0, self: 1 } },
      { label: 'Le ballon plus gros', set: { wb: 40, self: 0, early: 0 } },
    ],
    quests: [
      {
        ask: 'Règle les costumes pour que $40$ pas d’écart soit un arrêt.',
        ok: (v) => (v.wk + v.wb) / 2 > 40,
      },
    ],
    settle: (v) => ({
      kx: clamp(Math.round(v.kx), -200, 200),
      bx: clamp(Math.round(v.bx), -200, 200),
      wk: clamp(Math.round(v.wk), 10, 80),
      wb: clamp(Math.round(v.wb), 10, 80),
      self: v.self ? 1 : 0,
      early: v.early ? 1 : 0,
    }),
    view: VIEW,
    press: { self: (v) => ({ self: v.self ? 0 : 1 }), early: (v) => ({ early: v.early ? 0 : 1 }) },
    drag: { k: ([x]) => ({ kx: xOf(x) }), b: ([x]) => ({ bx: xOf(x) }) },
    draw: (v) => {
      const c = collisionOf(v);
      const ball = v.early ? { x: v.bx, y: BALL0.y } : { x: v.bx, y: KEEPER.y };
      const boxes = v.early || v.self ? 'apart' : c.overlap ? 'touch' : 'apart';
      let s = stageSvg(ST2.x0, ST2.y0, ST2.k, {
        keepers: [{ x: v.kx, w: v.wk }],
        ball: null,
        boxes: null,
      });
      // the ball at its own width, the two boxes
      const by = n1(ST2.y0 + 180 * ST2.k - ball.y * ST2.k);
      const ky = n1(ST2.y0 + 180 * ST2.k - KEEPER.y * ST2.k);
      const col = boxes === 'touch' ? '#22a06b' : RED;
      const box = (cx, cy, w, h) =>
        `<rect x="${n1(cx - w / 2)}" y="${n1(cy - h / 2)}" width="${n1(w)}" height="${n1(h)}" fill="none" stroke="${col}" stroke-width="2.5" stroke-dasharray="6 4"/>`;
      s += `<g data-drag="b" style="cursor:grab"><rect x="${n1(sx(v.bx) - (v.wb * ST2.k) / 2)}" y="${n1(by - (v.wb * ST2.k) / 2)}" width="${n1(v.wb * ST2.k)}" height="${n1(v.wb * ST2.k)}" rx="${n1((v.wb * ST2.k) / 2.4)}" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="${n1(sx(v.bx) - 26)}" y="${n1(by - 26)}" width="52" height="52" fill="transparent"/></g>`;
      s += `<g data-drag="k" style="cursor:grab"><rect x="${n1(sx(v.kx) - (v.wk * ST2.k) / 2 - 10)}" y="${n1(ky - 24)}" width="${n1(v.wk * ST2.k + 20)}" height="48" fill="transparent"/></g>`;
      s += box(sx(v.kx), ky, v.wk * ST2.k, SIZE.keeperH * ST2.k) + box(sx(v.bx), by, v.wb * ST2.k, v.wb * ST2.k);
      // the sensor's script, its menu pressed
      const script = [IFE(TOUCH(v.self ? 'Ballon' : 'Gardien'), [SAY('Arrêt !')], [SAY('But !')])];
      s += textSvg(430, 34, 'Lutin Ballon', { size: 15, anchor: 'start', weight: 700 });
      s += scriptSvg(script, 430, 44, {
        font: 15,
        slotAttrs: (path, i, item) => (item.slot === 'menu' ? pressed('self') : ''),
      }).svg;
      s += pill(430, 250, 250, 'early', v.early ? 'Tester à l’arrivée' : 'Tester trop tôt', Boolean(v.early));
      s += textSvg(555, 320, esc(c.yes ? 'Arrêt !' : 'But !'), { size: 22, cls: c.yes ? 'is-ok' : 'is-no' });
      const lines = [];
      if (v.self)
        lines.push(
          `Le ballon se teste lui-même : il ne voit pas le gardien à $${c.gap}$ pas, la réponse est toujours non.`,
        );
      else if (v.early) lines.push('Testé avant l’arrivée, le ballon est encore en $y = -86$ : la réponse est non.');
      else if (c.overlap)
        lines.push(`$${c.gap} < ${texN(c.reach)}$ : les costumes se chevauchent, la condition est vraie.`);
      else
        lines.push(
          c.gap === c.reach
            ? `$${c.gap} = ${texN(c.reach)}$ : bord contre bord, les costumes ne se chevauchent pas.`
            : `$${c.gap} > ${texN(c.reach)}$ : les costumes ne se chevauchent pas.`,
        );
      return {
        formula: `$|x_G - x_B| = |{${v.kx}} - ${v.bx < 0 ? `(${v.bx})` : v.bx}| = ${c.gap}$ et $\\dfrac{${v.wk} + ${v.wb}}{2} = ${texN(c.reach)}$`,
        svg: s,
        lines,
        tone: c.yes ? 'ok' : '',
      };
    },
  };
}

// ───────────────────────── atelier: the game's scripts ─────────────────────────

const STOPS = [null, 'ce script', 'tout'];
/** The bench's game: the aim from his presses, espace at s0, the keepers, the board, the stop. PURE. */
export function atelierOf(v) {
  const x = r9((v.swap ? -1 : 1) * v.n * STEP);
  const arrive = r9(v.s0 + GLIDE);
  const k1 = keeperAt(arrive);
  const k2 = v.two ? keeperAt(arrive, { T: v.T2 }) : null;
  const save = touching(k1, x) || (k2 !== null && touching(k2, x));
  const by = save ? (touching(k1, x) ? 1 : 2) : 0;
  const frozen = !save && STOPS[v.stop] === 'tout' ? arrive : null;
  return { x, arrive, k1, k2, save, by, buts: save ? 0 : 1, frozen };
}

function atelierBench() {
  const H = 4;
  return {
    tag: 'Joue, touche les touches et les blocs',
    first: { n: -4, s0: 0.8, swap: 0, stop: 0, two: 0, T2: 1.4, t: 0 },
    vars: [
      { id: 's0', before: '« espace » à', after: 's', min: 0, max: 2.5, digits: 1, size: 3 },
      { id: 'T2', before: 'deuxième gardien : glisser en', after: 's', min: 0.5, max: 6, digits: 1, size: 3 },
    ],
    cases: [
      { label: 'Touches inversées', set: { swap: 1, two: 0, stop: 0 } },
      { label: 'Stop tout', set: { swap: 0, stop: 2, two: 0, n: -4, s0: 0.8, t: 3 } },
      { label: 'Deux gardiens', set: { swap: 0, two: 1, T2: 1.4, stop: 0 } },
    ],
    quests: [
      {
        ask: 'Ajoute un deuxième gardien qui va deux fois moins vite.',
        ok: (v) => v.two === 1 && Math.abs(v.T2 - 2 * KEEPER.T) < 1e-9,
      },
    ],
    settle: (v) => ({
      n: clamp(Math.round(v.n), -8, 8),
      s0: clamp(Math.round(v.s0 * 10) / 10, 0, 2.5),
      T2: clamp(Math.round(v.T2 * 10) / 10, 0.5, 6),
      t: clamp(Math.round(v.t * 10) / 10, 0, H),
      swap: v.swap ? 1 : 0,
      stop: clamp(v.stop, 0, 2),
      two: v.two ? 1 : 0,
    }),
    view: VIEW,
    press: {
      key: (v, k) =>
        k === 'left' ? { n: clamp(v.n - 1, -8, 8) } : k === 'right' ? { n: clamp(v.n + 1, -8, 8) } : { t: 0 },
      swap: (v) => ({ swap: v.swap ? 0 : 1 }),
      stop: (v) => ({ stop: (v.stop + 1) % 3 }),
      two: (v) => ({ two: v.two ? 0 : 1 }),
    },
    drag: { t: ([x]) => ({ t: ruleT(x, H) }) },
    draw: (v) => {
      const g = atelierOf(v);
      const t = g.frozen !== null ? Math.min(v.t, g.frozen) : v.t;
      const flying = t >= v.s0 && t < g.arrive + 0.6;
      const k = Math.min(1, Math.max(0, (t - v.s0) / GLIDE));
      const ball = { x: g.x, y: flying ? r9(BALL0.y + (KEEPER.y - BALL0.y) * k) : BALL0.y };
      const keepers = [{ x: keeperAt(t) }];
      if (v.two) keepers.push({ x: keeperAt(t, { T: v.T2 }), ghost: true });
      const done = t >= g.arrive - 1e-9;
      let s = stageSvg(8, 8, 0.5, {
        keepers,
        ball,
        boxes: done && t < g.arrive + 0.6 ? (g.save ? 'touch' : 'apart') : null,
        says: done && t < g.arrive + 0.6 ? { Ballon: g.save ? 'Arrêt !' : 'But !' } : {},
        board: { buts: done ? g.buts : 0 },
        label: g.frozen !== null && v.t > g.frozen ? 'tout est arrêté' : `t = ${his(t)} s`,
      });
      // the console's keys
      s += pill(8, 200, 72, 'key:left', '←');
      s += pill(86, 200, 84, 'key:space', 'espace');
      s += pill(176, 200, 72, 'key:right', '→');
      // the game's scripts, one line each: the key cap of each hat pressed (swapped), the board's « stop » pressed
      const caps = v.swap ? { right: '←', left: '→', shoot: 'espace' } : { right: '→', left: '←', shoot: 'espace' };
      const rows = [
        [caps.right, 'Ballon : ajouter 17 à x'],
        [caps.left, 'Ballon : ajouter −17 à x'],
        [caps.shoot, 'Ballon : glisser en 1 s, tester, envoyer'],
      ];
      rows.forEach(([cap, what], i) => {
        const y = 8 + i * 46;
        s += textSvg(270, y + 24, 'touche', { size: 15, anchor: 'start', weight: 600 });
        s += pill(330, y, 84, 'swap', cap);
        s += textSvg(424, y + 24, esc(what), { size: 15, anchor: 'start', weight: 600 });
      });
      s += textSvg(270, 172, esc('Tableau : quand je reçois « but », ajouter 1 à buts'), {
        size: 15,
        anchor: 'start',
        weight: 600,
      });
      s += pill(270, 184, 200, 'stop', `stop : ${STOPS[v.stop] ?? 'aucun'}`, v.stop > 0);
      s += pill(480, 184, 230, 'two', v.two ? 'Ôter le 2ᵉ gardien' : 'Dupliquer le gardien', Boolean(v.two));
      // the scripts running now: lit names
      const running = [
        ['Gardien', g.frozen === null || t < g.frozen],
        ...(v.two ? [['Gardien 2', g.frozen === null || t < g.frozen]] : []),
        ['Ballon', flying && (g.frozen === null || t < g.frozen)],
        ['Tableau', done && !g.save && t < g.arrive + 0.2],
      ];
      running.forEach(([name, on], i) => {
        s += textSvg(310 + i * 100, 262, esc(name), {
          size: 16,
          cls: on ? 'is-blue' : 'is-soft',
          weight: on ? 800 : 500,
        });
      });
      s += ruleSvg(v.t, H, [v.s0, g.arrive]);
      const lines = [
        `Visée $x = ${texN(g.x)}$, arrivée à $${texN(v.s0)} + 1 = ${texN(g.arrive)}$ s : ${g.save ? `arrêt du ${g.by === 2 ? 'deuxième ' : ''}gardien` : 'but'}.`,
      ];
      if (v.two)
        lines.push(`Le deuxième gardien glisse en $${texN(v.T2)}$ s : à l’arrivée, il est en $x = ${texN(g.k2)}$.`);
      if (v.swap) lines.push('Touches inversées : la flèche gauche envoie le ballon à droite.');
      if (g.frozen !== null) lines.push('« stop tout » : au but, tous les lutins s’arrêtent.');
      else if (STOPS[v.stop] === 'ce script') lines.push('« stop ce script » : seul le script du tableau s’arrête.');
      return {
        formula: `En cours à $t = ${texN(t)}$ s : ${
          running
            .filter(([, on]) => on)
            .map(([n]) => n)
            .join(', ') || 'aucun script'
        }`,
        svg: s,
        lines,
        tone: g.save ? 'ok' : '',
      };
    },
  };
}

/** French typography outside the formulas: a no-break space before « : ; ! ? » and inside « » (PURE). */
const nbs = (s) =>
  typeof s === 'string'
    ? s
        .split(/(\$[^$]*\$)/)
        .map((p, i) => (i % 2 ? p : p.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ')))
        .join('')
    : s;
const french = (spec) => ({
  ...spec,
  tag: nbs(spec.tag),
  cases: spec.cases?.map((c) => ({ ...c, label: nbs(c.label) })),
  quests: spec.quests?.map((q) => ({ ...q, ask: nbs(q.ask) })),
  vars: spec.vars?.map((f) => ({ ...f, before: nbs(f.before), after: nbs(f.after) })),
  draw: (v) => {
    const d = spec.draw(v);
    return { ...d, formula: nbs(d.formula), lines: d.lines?.map(nbs) };
  },
});

const BENCHES = { montage: montageBench, collisions: collisionsBench, atelier: atelierBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) => french({ prefix: 'gj', kind: lab.kind, ...BENCHES[lab.kind](lab) });
/** kit2d's `spec.labOf`: the window's `lab` (its kind) mounted into the fiche's column. */
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
