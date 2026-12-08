#!/usr/bin/env node
/**
 * THE SKELETON OF A NEW FLAT (2D) WORLD on kit2d — every file that holds no design decision (GAME_WORLD.md « kit2d »).
 *
 *   npm run world2d:new -- --lesson <code> --world <world-id> --name "<French name>" [--keep <word>] [--force] [--dry-run]
 *
 * It writes, in apps/web/src/lessons/common/gameworld/<camelCaseWorld>/:
 *   <Pascal>.jsx         the world's default export: `SlabYard` with this world's `mount`, `world` and `slot`; a world the
 *                        lesson kept (`lesson.keep`, `?monde=<word>`) still opens in its place
 *   engine.js            `mount<Pascal>` = kit2d's `mountWorld2d` with this world's art and places
 *   art.js               Zéro's face and pose in the places, stubs marked « TO DRAW » — NO ride or run art: the ride
 *                        between the stages, the stage start and the parcel run are kit2d's, Ligne Express's exactly
 *                        (GAME_WORLD.md §0 A20, owner 2026-12-08); the ride is pure play (A14)
 *   places/example.js    one place's `enter(ctx)`, a stub marked « TO DRAW » (one unknown, one gesture on its own objects)
 *   <camel>.css          the world's own look over kit2d.css
 * registers the world in worlds.js, in FLAT_WORLDS (worldKinds.js) and in the list of flat worlds of worldKinds.test.js;
 * writes in the lesson's folder world/story.js (the story's keys, every value « TODO ») and world/voice.js; and the
 * walk's skeleton apps/web/e2e/<world-id>.mjs. An existing file is REFUSED unless --force; a registration already there
 * is left alone. `--root` (tests) points at another tree.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const GAMEWORLD = 'apps/web/src/lessons/common/gameworld';
export const LESSONS = 'apps/web/src/lessons/college';

export const camelOf = (id) => id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
export const pascalOf = (id) => camelOf(id).replace(/^./, (c) => c.toUpperCase());

/** The lesson's folder: the one directory named <code> under apps/web/src/lessons/college that holds a lesson.pack.js. */
export function findLesson(root, code) {
  const found = [];
  const walk = (dir, depth) => {
    if (depth > 5 || !existsSync(dir)) return;
    for (const name of readdirSync(dir)) {
      const p = path.join(dir, name);
      if (!statSync(p).isDirectory()) continue;
      if (name === code && existsSync(path.join(p, 'lesson.pack.js'))) found.push(p);
      else walk(p, depth + 1);
    }
  };
  walk(path.join(root, LESSONS), 0);
  return found;
}

export const jsxFile = ({ id, name, pascal }) => `/**
 * « ${name} » — the flat world \`${id}\` (GAME_WORLD.md, its section — TO WRITE). The platform's side is the slab yard's
 * shell (\`SlabYard\`: the save, the modules, the evidence); the game is the engine's (\`engine.js › mount${pascal}\`, on
 * kit2d). A world the lesson kept (\`lesson.keep\`, e.g. \`{ <word>: '<old world>' }\`) stays playable at \`?monde=<word>\`.
 * ONE SAVE SLOT PER WORLD: this world plays from the slot \`${id}\`.
 */
import { lazy, Suspense } from 'react';
import SlabYard from '../slabYard/SlabYard';
import { levelAsked, worldVersion } from '../../../lessonEntry';
import { WORLDS } from '../worlds';
import { mount${pascal} } from './engine';

const kept = new Map();
const keptWorld = (id) => {
  if (!kept.has(id)) kept.set(id, lazy(WORLDS[id]));
  return kept.get(id);
};

export default function ${pascal}(props) {
  const params = new URLSearchParams(window.location.search);
  const version = worldVersion(params);
  const other =
    (version && props.lesson?.keep?.[version]) || (levelAsked(params) && Object.values(props.lesson?.keep ?? {})[0]);
  if (other && other !== '${id}' && WORLDS[other]) {
    const Other = keptWorld(other);
    return (
      <Suspense fallback={null}>
        <Other {...props} />
      </Suspense>
    );
  }
  return <SlabYard {...props} mount={mount${pascal}} world="${id}" slot="${id}" />;
}
`;

export const engineFile = ({ id, name, pascal, camel }) => `/**
 * « ${name} » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the check-up,
 * a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end), with THIS
 * world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly (GAME_WORLD.md §0
 * A20): no art is passed for them. Nothing of the story is here: it is the lesson's \`world/story.js\` (\`lesson.story\`).
 */
import '../kit2d/kit2d.css';
import './${camel}.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import example from './places/example';

/** Each place of the story (its \`id\` in \`story.places\`) → its module \`{ enter(ctx), update?, key?, keyUp?, leave? }\`. */
const PLACES = { exemple: example };

export function mount${pascal}(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, { id: '${id}', prefix: 'k2', sounds: '${id}', art, places: PLACES });
}
`;

export const artFile = ({ name }) => `/**
 * « ${name} » — the world's drawings (inline SVG strings, the brand blue for shapes, PALE decor) for its PLACES. The
 * ride between the stages, the stage start and the parcel run of the tests are kit2d's — Ligne Express's city, road,
 * cargo bike and parcels, exactly (GAME_WORLD.md §0 A20): draw none of them here. Each stub is marked « TO DRAW ».
 */

// TO DRAW: Zéro's face on his card (an SVG of viewBox 0 0 64 64)
export const face = () => '<circle cx="32" cy="32" r="28" fill="#3d5afe"/>';

/** Zéro's pose in a place (default 'stand'). */
export const placeMode = () => 'stand';
`;

export const placeFile = ({ name }) => `/**
 * « ${name} » — one place: ONE unknown, ONE gesture on the place's own objects (GAME_WORLD.md §0). Lived first, then
 * said in its window (\`windowOf\`), then written as on the brevet (\`copyAfterVoice\`). Every piece related to the
 * lesson answers the hand; a wrong answer is told by HIS value, never by the right one.
 *
 * ctx (kit2d › world2d.js): story, S, say, ask, afterVoice, toast, sfx, el, tex, on, later, field, button, draggable,
 * shell, reasons, estimate, brevetCopy, copyAfterVoice, windowOf, learn, evidence, graph, place, finish.
 */
export default {
  enter(ctx) {
    const p = ctx.place;
    // TO DRAW: the place's scene — it fills the screen, Zéro is never tiny in it
    const sh = ctx.shell({ id: p.id, art: '<text x="480" y="384" text-anchor="middle" font-size="32">TO DRAW</text>' });
    ctx.stage.appendChild(sh.view);
    // a graph beside the place's object is ORTHONORMAL and near-square (GAME_WORLD.md §0 A19): ONE \`unit\` (px per
    // unit) and ONE \`step\` for both axes — kit2d's \`graph\` throws on two scales. Choose the situation's numbers so
    // it fits (km rather than m, an age, a 3 m² poster), never squash an axis. TO DRAW, e.g.:
    //   const G = ctx.graph.graph({ gx: 80, gy: 560, unit: 100, xMax: 4, yMax: 4, step: 1, xLabel: 'x', yLabel: 'y' });
    ctx.say(p.say ?? p.name);
    // TO DRAW: the gesture; here a typed number stands in for it
    const f = ctx.field('TO DRAW', '', \`\${p.id}-value\`);
    const go = ctx.button('Valider', \`\${p.id}-check\`);
    sh.setDock(f.node, go);
    go.onclick = () => {
      const v = f.value();
      if (v === null) return ctx.say('Tape un nombre.', 'bad');
      ctx.evidence(true, p.key, v, v);
      ctx.windowOf(p.key, () => ctx.finish());
    };
  },
};
`;

export const cssFile = ({
  id,
  name,
}) => `/* « ${name} » — the world's own look over kit2d.css (classes \`k2-…\`), scoped to its root. TO DRAW. */
.k2-root[data-world='${id}'] {
  --k2-handle: #3d5afe;
}
`;

export const storyFile = ({ code, name }) => `/**
 * « ${name} » — the STORY of the lesson \`${code}\` in its flat world: everything kit2d's engine plays, nothing it draws.
 * Every « TODO » is written by the lesson's author; kit2d › storyErrors(STORY) lists what is still missing.
 * Rules: GAME_WORLD.md §0 (a journey, one unknown per place, a wrong answer never followed by the right one, no clock).
 */
import { voiceOf } from './voice';

const BASE = '/courses/college';

export const STORY = {
  title: 'TODO',
  subtitle: 'TODO',
  lead: 'TODO',
  hello: 'TODO',
  // the opening question, answered by instinct, proved at the end as a brevet copy
  hook: {
    ask: 'TODO',
    answers: [
      ['yes', 'TODO'],
      ['no', 'TODO'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route !',
    right: 'yes',
    key: 'TODO_key',
    problem: { ask: 'TODO', lines: ['TODO : $x = $ [[0]].'] },
  },
  // the check-up of prerequisites: easy questions first, no clock; each topic points at the lesson to revise
  check: {
    title: 'Le check-up',
    topics: { TODO_topic: { name: 'TODO', path: \`\${BASE}/TODO\` } },
    questions: [
      {
        topic: 'TODO_topic',
        q: 'TODO',
        right: 'TODO',
        wrong: [
          ['TODO', 'TODO'],
          ['TODO', 'TODO'],
        ],
      },
    ],
  },
  // the places, in order; \`key\`: the window each one opens; \`module\`: the pack's module it completes
  places: [{ id: 'exemple', name: 'TODO', icon: '📍', key: 'TODO_key', module: 1 }],
  windows: {
    TODO_key: {
      icon: '📘',
      title: 'TODO',
      idea: 'TODO',
      formula: 'TODO',
      method: ['TODO'],
      trap: 'TODO',
      exam: { ask: 'TODO', answer: ['TODO'] },
    },
  },
  families: {},
  rush: {
    title: 'La dernière épreuve',
    questions: [
      {
        q: 'TODO',
        right: 'TODO',
        wrong: [
          ['TODO', 'TODO'],
          ['TODO', 'TODO'],
        ],
      },
    ],
    sort: [],
  },
};
STORY.voice = voiceOf(STORY);
`;

export const voiceFileText = ({ code, id }) => `/**
 * The VOICE of \`${code}\`: what Zéro SAYS (\`say\`, the maths written as it is read aloud) and what his card SHOWS
 * (\`screen\`), per line id. Generated offline:
 *   node scripts/voice/generate-voice.mjs --script <this lesson>/world/story.js --out apps/web/public/sounds/${id}/voice/${code}
 * (the generator reads \`STORY.voice\` of story.js; add \`--count\` first: the lines and characters it would send).
 */
const line = (say, screen = say) => ({ say, screen });

export function voiceOf(X) {
  const lines = {
    hello: line('TODO', X.hello),
    hook: line('TODO', X.hook.ask),
  };
  return { model: 'cloud-tts', voice: 'fr-FR-Chirp3-HD-Puck', style: '', dir: '${code}', lines };
}
`;

export const walkFile = ({
  id,
  code,
  name,
  chapter,
  kept = {},
}) => `// THE WALK OF « ${name} » (\`${id}\`, lesson \`${code}\`): played on a running vite of this tree, the API doubled in the
// browser (lib/walk.mjs). Every screen is checked (nothing scrolls or is cut, no text under 12 px, no raw formula). The
// rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers no control; no voice is cut; a wrong answer is
// never followed by the right one shown; the map as a teacher (every stop) and as a student (the stops reached); the lab
// opens and closes; the stage start, the check-up's parcel run and the ride (pure play) are kit2d's (Ligne Express's);
// the voice's words light up in the text shown for each line, and no line said has timings of another wording.
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (\`mouseDrag\`, page.mouse — never only a test handle: the
// owner could not move the hauban's pieces while a handle laid them, green; GAME_WORLD.md §0bis).
// SKELETON written by \`npm run world2d:new\`: each place's play is TO WRITE.
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/${id}.mjs <outDir>
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = '${code}';
const CHAPTER = '${chapter}';
const w = createWalk('${id}');

await w.run(async () => {
  const { page } = await w.student({ uid: 9600, lessonId: LESSON, url: \`\${lessonUrl(CHAPTER, LESSON)}?monde=1\` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  const noCover = async (where) => {
    const hit = await page.evaluate(() => {
      const say = document.querySelector('[data-k2-say]');
      if (!say?.classList.contains('is-on')) return [];
      const s = say.getBoundingClientRect();
      return [...document.querySelectorAll('.k2-dock button, .k2-dock input, .k2-copy button, .k2-copy input')]
        .filter((n) => n.offsetParent && !n.hidden)
        .map((n) => n.getBoundingClientRect())
        .filter((r) => r.width && !(r.right <= s.left || r.left >= s.right || r.bottom <= s.top || r.top >= s.bottom))
        .map((r) => \`\${Math.round(r.left)},\${Math.round(r.top)}\`);
    });
    w.check(hit.length === 0, \`\${where}: Zéro's card covers no control\${hit.length ? \` (\${hit.join(' ')})\` : ''}\`);
  };
  const noCut = async (where) => {
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      !v?.cuts?.length,
      \`\${where}: no sentence of the voice was cut\${v?.cuts?.length ? \` (\${v.cuts.join(', ')})\` : ''}\`,
    );
  };
  /** The screen point of an SVG polygon's centre (its vertices' mean), or of an element's box centre. */
  const centreOf = (sel) =>
    page.evaluate((sel) => {
      const n = document.querySelector(sel);
      if (!n) return null;
      if (n.points) {
        let x = 0;
        let y = 0;
        for (let k = 0; k < n.points.numberOfItems; k += 1) {
          x += n.points.getItem(k).x;
          y += n.points.getItem(k).y;
        }
        const p = n.ownerSVGElement.createSVGPoint();
        p.x = x / n.points.numberOfItems;
        p.y = y / n.points.numberOfItems;
        const q = p.matrixTransform(n.getScreenCTM());
        return [q.x, q.y];
      }
      const r = n.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    }, sel);
  /** A REAL drag (every gesture is walked with the mouse at least once): down on \`from\`, moved in steps, up on \`to\`. */
  const mouseDrag = async (from, to) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1], { steps: 14 });
    await page.mouse.up();
  };
  /** A wrong answer, then: the right one is NOT on screen (his value stays, the world says what is wrong with it). */
  const wrongNotFollowedByRight = async (where, right) => {
    const text = await sayText();
    w.check(!text.includes(String(right)), \`\${where}: after a wrong answer, the right one (\${right}) is not shown\`);
  };
  /** The voice's highlight: the word said lights up in the text shown for its line (\`data-k2-read\`), and moves on. */
  const textLights = async (where) => {
    await until(() => window.__k2.voice()?.state === 'speaking', null, 15000);
    await until(() => window.__k2.voice().now !== null, null, 8000);
    const word1 = (await page.evaluate(() => window.__k2.voice())).now;
    const lit = await page.evaluate(() => Boolean(document.querySelector('[data-k2-read] .k2-w.is-now')));
    await page.waitForTimeout(900);
    const word2 = (await page.evaluate(() => window.__k2.voice())).now;
    w.check(
      lit && word1 && word2 && word1 !== word2,
      \`\${where}: its words light up one by one as he says them (« \${word1} » then « \${word2} »)\`,
    );
  };
  /** The parcel run (kit2d, Ligne Express's): the first parcel wrong on purpose, the right one never marked after it. */
  const parcelRun = async (where, endSel) => {
    let n = 0;
    for (;;) {
      const at = await page
        .waitForFunction(
          (sel) => {
            if (document.querySelector(sel)) return 'end';
            const all = [...document.querySelectorAll('[data-k2-parcel]')];
            return window.__k2.right() >= 0 && all.length >= 2 && all.every((p) => p.classList.contains('is-ready'))
              ? 'choose'
              : null;
          },
          endSel,
          { timeout: 90000 },
        )
        .then((h) => h.jsonValue());
      if (at === 'end') break;
      const r = await page.evaluate(() => window.__k2.right());
      if (n === 0) {
        const wrong = r === 0 ? 1 : 0;
        await page.locator(\`[data-k2-parcel="\${wrong}"]\`).click({ force: true });
        await until((i) => document.querySelector(\`[data-k2-parcel="\${i}"]\`)?.classList.contains('is-wrong'), wrong);
        w.check(
          !(await page.locator(\`[data-k2-parcel="\${r}"]\`).getAttribute('class')).includes('is-right'),
          \`\${where}: after a wrong parcel, the right one is not marked\`,
        );
      }
      await page.locator(\`[data-k2-parcel="\${r}"]\`).click({ force: true });
      await until((i) => window.__k2.right() !== i, r, 20000);
      n += 1;
    }
    w.check(n >= 1, \`\${where}: \${n} questions caught on parcels\`);
  };

  await until(() => window.__k2?.scene());
  await w.shot(page, '01-intro');
  await noCover('intro');

  // the map: as a student, only the stops reached are open
  await page.evaluate(() => window.__k2.map(false));
  const studentOpen = await page.locator('[data-k2-map-stop]:not([disabled])').count();
  await w.shot(page, '02-map-student');
  await page.locator('[data-k2-map-close]').click();
  // as a teacher (preview), every stop opens
  await page.evaluate(() => window.__k2.map(true));
  const teacherOpen = await page.locator('[data-k2-map-stop]:not([disabled])').count();
  await w.shot(page, '03-map-teacher');
  w.check(
    teacherOpen > studentOpen,
    \`the map: a teacher opens every stop (\${teacherOpen}), a student those reached (\${studentOpen})\`,
  );
  await page.locator('[data-k2-map-close]').click();

  // the lab, opened over the lesson then closed: the game is held, then goes on
  if (await page.locator('[data-k2-lab]').count()) {
    await page.locator('[data-k2-lab]').first().click();
    await page.waitForSelector('[data-k2-labhost] [data-lesson-lab]', { timeout: 20000 });
    w.check(await page.evaluate(() => window.__k2.state().lab), 'the lab opens over the lesson');
    await w.shot(page, '04-lab');
    await page.locator('[data-k2-labhost] [data-wb-close]').click();
    await until(() => !window.__k2.state().lab);
    w.check(true, 'the lab opens and closes');
  }

  // the opening question (its words light up), the stage start, the check-up as a parcel run
  await page.locator('[data-k2-btn="start"]').click();
  await textLights('the opening question');
  await page.locator('[data-k2-card="hook"] [data-k2-btn^="hook-"]').first().click();
  await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
  w.check(true, 'stage start: the arrival sign before the check-up');
  await page.locator('[data-k2-btn="check-start"]').click();
  await parcelRun('check-up', '[data-k2-btn="check-go"]');
  await page.locator('[data-k2-btn="check-go"]').click();
  // the ride to the first place: pure play — no question on the road, the arrival sign counts his haul
  await until(() => window.__k2.scene() === 'ride', null, 60000);
  w.check(
    (await page.locator('[data-k2-input^="ride"]').count()) === 0,
    'the ride: pure play, no calculation on the road',
  );
  await page.evaluate(() => window.__k2.boost(4));
  await until(() => window.__k2.scene() !== 'ride', null, 120000);

  // TO WRITE: each place, through window.__k2.jump('<place id>') — once wrong on purpose (then wrongNotFollowedByRight),
  // then right; noCover at every docked control, a shot per screen; the copy's holes from window.__k2.holes(); every
  // gesture of the place (drag, turn, pull) done ONCE with mouseDrag(await centreOf(<piece>), await centreOf(<slot>)).
  await page.evaluate(() => window.__k2.jump('exemple'));
  await page.waitForSelector('[data-k2-place]');
  await noCover('exemple');
  await w.shot(page, '05-exemple');
  await wrongNotFollowedByRight('exemple', 'TODO');

  await noCut('the whole lesson');
  const v = await page.evaluate(() => window.__k2.voice());
  w.check(v.unread.length === 0, \`voice: every line said had its text on screen to light up (\${v.unread.join(' ') || 'all'})\`);
  // no STALE clip at all (kit2d/voice.js clipStale): a clip made for another text never plays; make the clips again
  w.check(v.stale.length === 0, \`voice: no stale clip (\${v.stale.join(' ') || 'none'})\`);

  // the worlds the lesson kept still open at their address (\`lesson.keep\`), and this world is not mounted there
  for (const word of [${Object.keys(kept)
    .map((k) => `'${k}'`)
    .join(', ')}]) {
    await page.goto(\`\${lessonUrl(CHAPTER, LESSON)}?monde=\${word}\`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({ k2: Boolean(window.__k2), body: document.body.innerText.length }));
    w.check(!there.k2 && there.body > 0, \`?monde=\${word} opens the world the lesson kept, not this one\`);
    await w.shot(page, \`90-kept-\${word}\`);
  }
});
`;

/** Insert `line` into worlds.js after the last entry of WORLDS. PURE. */
export function registerWorlds(text, id, camel, pascal) {
  if (text.includes(`'${id}':`)) return text;
  const entry = `  '${id}': () => import('./${camel}/${pascal}'),\n`;
  const at = text.indexOf('\n};', text.indexOf('WORLDS'));
  if (at < 0) throw new Error('worlds.js: no `WORLDS = { … }` found');
  return `${text.slice(0, at + 1)}${entry}${text.slice(at + 1)}`;
}

/** Add `id` to the set FLAT_WORLDS of worldKinds.js. PURE. */
export function registerFlat(text, id) {
  const m = text.match(/const FLAT_WORLDS = new Set\(\[([^\]]*)\]\)/);
  if (!m) throw new Error('worldKinds.js: no `FLAT_WORLDS = new Set([…])` found');
  if (m[1].includes(`'${id}'`)) return text;
  return text.replace(m[0], `const FLAT_WORLDS = new Set([${m[1].replace(/,?\s*$/, '')}, '${id}'])`);
}

/** Add `id` to the test's list of flat worlds (the 3D worlds' checks skip them). PURE. */
export function registerFlatTest(text, id) {
  const m = text.match(/\(w\)\s*=>\s*!\[([^\]]*)\]\.includes\(w\)/);
  if (!m) throw new Error('worldKinds.test.js: no list of flat worlds `(w) => ![…].includes(w)` found');
  if (m[1].includes(`'${id}'`)) return text;
  return text.replace(m[0], `(w) => ![${m[1].replace(/,?\s*$/, '')}, '${id}'].includes(w)`);
}

export const GLUE = 'scripts/lib/lessonGlue.mjs';

/** Give the world its entry in the lesson compiler's glue (`lessonGlue.mjs › WORLDS`): a road lesson that carries
 * `story`. PURE; an entry already there is left alone. */
export function registerGlue(text, id, name) {
  if (text.includes(`'${id}': {`)) return text;
  const start = text.indexOf('const WORLDS = {');
  if (start < 0) throw new Error('lessonGlue.mjs: no `const WORLDS = { … }` found');
  const at = text.indexOf('\n};', start);
  const entry = `  '${id}': {
    dir: 'tunable',
    lessonFn: 'tunableLesson',
    road: true,
    story: true,
    comment: 'the FLAT world « ${name.replace(/'/g, '’')} » on kit2d (no three.js)',
  },
`;
  return `${text.slice(0, at + 1)}${entry}${text.slice(at + 1)}`;
}

/** `{ a: 'x', b: 'y' }` (one line, single quotes) → { a: 'x', b: 'y' }; null when it is not that simple. PURE. */
const keepOf = (src) => {
  const out = {};
  for (const part of src
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)) {
    const m = part.match(/^'?([a-z]{3,16})'?\s*:\s*'([a-z0-9-]+)'$/);
    if (!m) return null;
    out[m[1]] = m[2];
  }
  return out;
};
const keepJs = (keep) =>
  `{ ${Object.entries(keep)
    .map(([k, v]) => `${k}: '${v}'`)
    .join(', ')} }`;

/**
 * Point the lesson's blueprint (`lesson.blueprint.mjs › flat`) at the new world, and keep the world it played before at
 * `?monde=<word>` — and name it (`worldName`); the words it already kept stay (`keep: { zoom: 'grand-zoom' }` + `--keep reglable` →
 * `keep: { reglable: 'tunable-world', zoom: 'grand-zoom' }`). PURE → { text, oldWorld, keep }; throws when the `flat`
 * part is not written the simple way (`world: '…',` and `keep: { … },` on one line each) — then it is edited by hand.
 */
export function retargetBlueprint(text, id, word, name = null) {
  const flat = text.indexOf('\n  flat: {');
  if (flat < 0) throw new Error('lesson.blueprint.mjs: no `flat: {` part');
  const head = text.slice(0, flat);
  let body = text.slice(flat);
  const w = body.match(/\n(\s+)world: '([a-z0-9-]+)',\n/);
  if (!w) throw new Error("lesson.blueprint.mjs: no `world: '…',` line in its flat part");
  const [, pad, oldWorld] = w;
  const k = body.match(/\n\s+keep: \{([^}\n]*)\},\n/);
  const before = k ? keepOf(k[1]) : {};
  if (!before) throw new Error('lesson.blueprint.mjs: its `keep` is not one simple line');
  if (oldWorld === id) return { text, oldWorld, keep: before };
  const keep = word && !before[word] ? { [word]: oldWorld, ...before } : before;
  if (k) body = body.replace(k[0], '\n');
  body = body.replace(
    w[0],
    `\n${pad}world: '${id}',\n${Object.keys(keep).length ? `${pad}keep: ${keepJs(keep)},\n` : ''}`,
  );
  if (name)
    body = body.replace(/\n(\s+)worldName: '[^'\n]*',\n/, (_, p) => `\n${p}worldName: '${name.replace(/'/g, '’')}',\n`);
  return { text: head + body, oldWorld, keep };
}

/** Every file to write, `{ rel, text }` — relative to the root. PURE (given the lesson's folder). */
export function plan({ id, name, code, lessonRel, chapter, kept = {} }) {
  const camel = camelOf(id);
  const pascal = pascalOf(id);
  const v = { id, name, code, camel, pascal, chapter, kept };
  const W = `${GAMEWORLD}/${camel}`;
  return [
    { rel: `${W}/${pascal}.jsx`, text: jsxFile(v) },
    { rel: `${W}/engine.js`, text: engineFile(v) },
    { rel: `${W}/art.js`, text: artFile(v) },
    { rel: `${W}/places/example.js`, text: placeFile(v) },
    { rel: `${W}/${camel}.css`, text: cssFile(v) },
    { rel: `${lessonRel}/world/story.js`, text: storyFile(v) },
    { rel: `${lessonRel}/world/voice.js`, text: voiceFileText(v) },
    { rel: `apps/web/e2e/${id}.mjs`, text: walkFile(v) },
  ];
}

export function run(argv, root) {
  const opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null);
  const code = opt('--lesson');
  const id = opt('--world');
  const name = opt('--name');
  const force = argv.includes('--force');
  const dryRun = argv.includes('--dry-run');
  if (!code || !id || !name)
    throw new Error(
      'usage: npm run world2d:new -- --lesson <code> --world <world-id> --name "<French name>" [--keep <word>] [--force] [--dry-run]',
    );
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id)) throw new Error(`--world « ${id} »: a kebab-case id (ligne-express)`);
  const lessons = findLesson(root, code);
  if (lessons.length !== 1)
    throw new Error(
      `--lesson « ${code} »: ${lessons.length ? 'several folders' : 'no folder with a lesson.pack.js'} under ${LESSONS}`,
    );
  const lessonRel = path.relative(root, lessons[0]).split(path.sep).join('/');
  const chapter = lessonRel.split('/').slice(-3)[0];
  const camel = camelOf(id);
  const pascal = pascalOf(id);
  const blueprintRel = `${lessonRel}/lesson.blueprint.mjs`;
  let target = null;
  const edits = [
    [`${GAMEWORLD}/worlds.js`, (t) => registerWorlds(t, id, camel, pascal)],
    [`${GAMEWORLD}/worldKinds.js`, (t) => registerFlat(t, id)],
    [`${GAMEWORLD}/worldKinds.test.js`, (t) => registerFlatTest(t, id)],
    [GLUE, (t) => registerGlue(t, id, name)],
    [
      blueprintRel,
      (t) => {
        target = retargetBlueprint(t, id, opt('--keep'), name);
        return target.text;
      },
    ],
  ].filter(([rel]) => existsSync(path.join(root, rel)));
  const changed = [];
  const writes = [];
  for (const [rel, edit] of edits) {
    const before = readFileSync(path.join(root, rel), 'utf8');
    const after = edit(before);
    if (after !== before) {
      changed.push(rel);
      writes.push({ rel, text: after });
    }
  }
  const files = plan({ id, name, code, lessonRel, chapter, kept: target?.keep ?? {} });
  const taken = files.filter((f) => existsSync(path.join(root, f.rel))).map((f) => f.rel);
  if (taken.length && !force) throw new Error(`refused — these exist (--force to overwrite):\n  ${taken.join('\n  ')}`);
  if (!dryRun)
    for (const f of [...files, ...writes]) {
      mkdirSync(path.dirname(path.join(root, f.rel)), { recursive: true });
      writeFileSync(path.join(root, f.rel), f.text);
    }
  const pack = readFileSync(path.join(lessons[0], 'lesson.pack.js'), 'utf8');
  const oldWorld = target?.oldWorld ?? pack.match(/world:\s*\{\s*id:\s*'([^']+)'/)?.[1] ?? null;
  return {
    files: files.map((f) => f.rel),
    changed,
    lessonRel,
    oldWorld,
    keep: opt('--keep'),
    kept: target?.keep ?? null,
    blueprint: Boolean(target),
    dryRun,
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const argv = process.argv.slice(2);
  const root = path.resolve(
    argv.includes('--root')
      ? argv[argv.indexOf('--root') + 1]
      : path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
  );
  try {
    const r = run(argv, root);
    const id = argv[argv.indexOf('--world') + 1];
    console.log(`${r.dryRun ? 'Would write' : 'Wrote'} ${r.files.length} files:`);
    for (const f of r.files) console.log(`  ${f}`);
    console.log(`${r.dryRun ? 'Would register' : 'Registered'} in: ${r.changed.join(', ') || '(already there)'}`);
    if (r.dryRun) process.exit(0);
    console.log(`
Next (GAME_WORLD.md « kit2d », SKILL.md §0quater):
  - ${
    r.blueprint
      ? `the blueprint's flat part now names '${id}'${
          r.kept && Object.keys(r.kept).length
            ? ` and keeps ${Object.entries(r.kept)
                .map(([k, v]) => `?monde=${k} (${v})`)
                .join(', ')}`
            : ''
        }; the glue (scripts/lib/lessonGlue.mjs) knows '${id}'`
      : `point the lesson's \`flat.world\` at '${id}'${r.keep ? ` with \`keep: { ${r.keep}: '${r.oldWorld ?? '<old world>'}' }\`` : ''}`
  } — run npm run lesson:build -- ${argv[argv.indexOf('--lesson') + 1]} (its world/index.js then passes \`story: STORY\`)
    and npm run generate:lesson-index.
  - write the story (grep -n TODO ${r.lessonRel}/world/story.js; kit2d › storyErrors lists what is missing),
    then every « TO DRAW » of ${GAMEWORLD}/${camelOf(id)}/ and one place module per story place.
  - the voice: node scripts/voice/generate-voice.mjs (see ${r.lessonRel}/world/voice.js).
  - the walk apps/web/e2e/${id}.mjs: write each place's play where it says TO WRITE.`);
  } catch (error) {
    console.error(`world2d:new — ${error.message}`);
    process.exit(1);
  }
}
