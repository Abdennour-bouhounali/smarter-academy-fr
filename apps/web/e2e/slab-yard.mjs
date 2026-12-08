// THE WALK OF A SLAB-YARD LESSON (the flat world « Le chantier des dalles », GAME_WORLD.md « The slab yard »), as a
// STUDENT, at 1366×768, on a running vite of this tree — the server is doubled in the browser (lib/walk.mjs › student):
//   home of the lesson (no training-space door) → enter the world → every round of every step solved by its own solver
//   (the « Démo » handle, `window.__chantier`, development only) — except the written answers the lesson's DESCRIPTOR
//   says to type by hand, whose first try must reach the server as evidence → every step has a star, nothing scrolls,
//   the save has the platform's shape, every module is marked → « Quitter » leaves nothing behind → the world opens
//   again from the save → `?outil=` lands on the home.
//   E2E_BASE=http://localhost:<port> node apps/web/e2e/slab-yard.mjs <outDir> [--lesson=<id>] [--chapter=<chapter>]
// (the first argument is the screenshots' folder: lib/walk.mjs reads it)
//
// THE DESCRIPTOR of a lesson, `e2e/lessons/<lesson id>.yard.mjs` (optional: without it every round is played by its
// solver and NO evidence is expected):
//   export default {
//     byHand: [
//       // a `written` round: what to type or choose in each hole, in order (a number; a sign '+' / '−' for a sign chip)
//       { step: 'k2', round: 3, type: [4, '−', 5], expect: { point: 'P2', kind: 'poly', context: 'trainer' } },
//       // a `brevet` round: one list per question, and what each question sends (null: a question with no evidence)
//       { step: 'brevet', round: 0, type: [[5, '−', 7], [8]], expect: [{ point: 'P2', kind: 'poly', context: 'case' }, null] },
//     ],
//     shoot: { 'k1:3': 'forge' },   // optional: more rounds to photograph, '<step id>:<round>': '<label>'
//   };
// The values are written IN the descriptor, by hand, from the statement — never read from the lesson's own answers.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createWalk, lessonUrl } from './lib/walk.mjs';

const flag = (name, fallback) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const LESSON = flag('lesson', 'oppose-d-une-expression');
const CHAPTER = flag('chapter', 'nombres_calculs');
const UID = 9301;
const descriptorFile = fileURLToPath(new URL(`./lessons/${LESSON}.yard.mjs`, import.meta.url));
const DESCRIPTOR = existsSync(descriptorFile) ? (await import(descriptorFile)).default : {};
const BY_HAND = new Map((DESCRIPTOR.byHand ?? []).map((h) => [`${h.step}:${h.round}`, h]));
const w = createWalk(`slab-yard-${LESSON}`);
const EXIT = ['[data-sy-quit]'];
const SOUND = ['[data-sy-sound]'];

/** The yard's own screen rules (lib/walk.mjs measures `.di-root`; the yard is `.sy-root`): nothing scrolls or leaves. */
const yardFits = (page) =>
  page.evaluate(() => {
    const bad = [];
    const name = (el) => `${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).split(' ')[0]}`;
    for (const el of document.querySelectorAll('.sy-root *')) {
      const cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2) bad.push(`scrolls: ${name(el)}`);
      if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 2)
        bad.push(`scrolls sideways: ${name(el)}`);
    }
    // a panel over the board stays inside the board; the board's panels and the bottom bar inside the window
    const board = document.querySelector('.sy-root .board')?.getBoundingClientRect();
    for (const el of document.querySelectorAll('.sy-root #html .panel, .sy-root .over.show > div')) {
      const r = el.getBoundingClientRect();
      if (
        board &&
        (r.top < board.top - 1 || r.bottom > board.bottom + 1 || r.left < board.left - 1 || r.right > board.right + 1)
      )
        bad.push(
          `leaves the board: ${name(el)} (${Math.round(r.top)}→${Math.round(r.bottom)} in ${Math.round(board.top)}→${Math.round(board.bottom)})`,
        );
      if (el.scrollHeight > el.clientHeight + 2)
        bad.push(`cut: ${name(el)} (${el.scrollHeight} in ${el.clientHeight})`);
    }
    for (const el of document.querySelectorAll('.sy-root .app, .sy-root .bottom, .sy-root .top')) {
      const r = el.getBoundingClientRect();
      if (r.bottom > window.innerHeight + 1 || r.right > window.innerWidth + 1)
        bad.push(`leaves the window: ${name(el)}`);
    }
    if (document.documentElement.scrollHeight > window.innerHeight + 1) bad.push('the page scrolls');
    return [...new Set(bad)];
  });

async function shot(page, label) {
  const bad = await yardFits(page);
  w.check(bad.length === 0, `${label}: the yard fits, nothing scrolls${bad.length ? ' — ' + bad.join(' | ') : ''}`);
  await w.shot(page, label, { exit: EXIT, sound: SOUND });
}

const G = (page, fn, arg) => page.evaluate(fn, arg);

/** Types one answer like a student: a number in each box, a sign chip clicked until it shows the sign; then « Valider ». */
async function typeHoles(page, prefix, values, checkSelector) {
  for (let i = 0; i < values.length; i += 1) {
    const hole = `.sy-root #${prefix}_${i}`;
    const isInput = await page.$eval(hole, (e) => e.tagName === 'INPUT');
    if (isInput) await page.fill(hole, String(values[i]));
    else for (let n = 0; n < 4 && (await page.textContent(hole)).trim() !== values[i]; n += 1) await page.click(hole);
  }
  await page.click(checkSelector);
}

await w.run(async () => {
  const { page } = await w.student({ uid: UID, lessonId: LESSON, url: lessonUrl(CHAPTER, LESSON) });

  // —— the student's home of the lesson ——
  await page.waitForSelector(`[data-lesson-home="${LESSON}"]`, { timeout: 30000 });
  const doors = await page.$$eval('[data-lesson-home-door]', (els) => els.map((e) => e.dataset.lessonHomeDoor));
  // a flat-world lesson has the training door only when it declares its training space (`lesson.pack.js › training`):
  // the walk reads the home and holds the lesson to what its home offers
  const training = doors.includes('entrainement');
  // (a flat lesson has its knowledge sheets since 2026-12-01: the home offers « Fiche de connaissances » too)
  w.check(doors.includes('revision'), `home: the revision page's door (${doors.join(', ')})`);
  // the home is a PAGE of the platform, not the world: it may be taller than the window (every lesson's is — the PGCD's
  // measured 983 px on 2026-12-01), so it is photographed without the world's « nothing scrolls » rule
  await page.screenshot({ path: `${w.out}/00-home.png` });

  // —— into the world ——
  await page.click('[data-lesson-home-enter]');
  await page.waitForSelector('[data-gameworld="slab-yard"] .sy-root .app', { timeout: 30000 });
  await page.waitForFunction(() => window.__chantier?.G?.view === 'map', null, { timeout: 15000 });
  w.check((await page.getAttribute('.sy-root', 'data-theme')) === 'light', 'the light look is the default');
  w.check(
    Boolean(await page.$('[data-sy-demo]')),
    'development: the « Démo » button is there (never for a student in production)',
  );
  await shot(page, 'map');

  const steps = await G(page, () =>
    window.__chantier.G.lesson.yard.steps.map((s) => ({
      id: s.id,
      name: s.name,
      rounds: s.rounds.length,
      bet: s.bet ? s.bet.a : null,
      key: Boolean(s.key),
      auto: Boolean(s.auto),
    })),
  );
  // which rounds are photographed: the first round of every step, every answer typed by hand, what the descriptor adds
  const SHOOT = { ...(DESCRIPTOR.shoot ?? {}) };
  const expected = []; // the evidence the typed answers must send, in order
  let rewardShot = false;
  const lessonsSeen = [];

  for (let i = 0; i < steps.length; i += 1) {
    const s = steps[i];
    await G(page, (k) => window.__chantier.startStep(k), i);
    if (s.bet !== null) await page.click(`[data-bet="${s.bet}"]`);
    for (let r = 0; r < s.rounds; r += 1) {
      await page.waitForFunction(
        (k) => {
          const g = window.__chantier.G;
          return g.view === 'play' && g.round === k && !g.busy && Boolean(g.solver);
        },
        r,
        { timeout: 20000 },
      );
      const at = `${s.id}:${r}`;
      const hand = BY_HAND.get(at);
      const label = SHOOT[at] ?? (hand ? 'by-hand' : r === 0 ? s.id : null);
      if (label) {
        await page.waitForTimeout(450);
        await shot(page, `${String(i + 1).padStart(2, '0')}-${String(r + 1).padStart(2, '0')}-${label}`);
      }
      if (hand) {
        BY_HAND.delete(at);
        if (Array.isArray(hand.type[0])) {
          // a brevet sheet: one answer per question, each « Valider » unlocks the next
          for (let q = 0; q < hand.type.length; q += 1) {
            await page.waitForSelector(`.sy-root #part${q}:not(.locked)`, { timeout: 8000 });
            await typeHoles(page, `b${q}`, hand.type[q], `.sy-root [data-sy-check="${q}"]`);
            await page.waitForFunction(
              ([n, last]) =>
                document.querySelector(`.sy-root #part${n}`)?.classList.contains('won') ||
                // the last answer ends the sheet: the step is over, or its report is on screen
                (last && (window.__chantier.G.busy || Boolean(document.querySelector('.sy-root [data-sy-report]')))),
              [q, q === hand.type.length - 1],
              { timeout: 8000 },
            );
          }
          expected.push(...[hand.expect].flat().filter(Boolean));
          // the sheet ends on the lesson's report: « Continuer » ends the step
          await page
            .locator('.sy-root [data-sy-report-go]')
            .click({ timeout: 4000 })
            .catch(() => {});
        } else {
          await typeHoles(page, 'w', hand.type, '.sy-root [data-sy-check]');
          expected.push(...[hand.expect].flat().filter(Boolean));
        }
      } else if (s.id === 'warm' && r === 0) {
        // THE WARM-UP, with ONE wrong pallet on its first question: the sign says what is wrong with that choice (never
        // the right answer), one other question on the same idea comes next, and the report counts it apart
        await G(page, () => window.__chantier.G.pilot.missOnce());
        await G(page, () => window.__chantier.solve());
        const run = await G(page, () => {
          const p = window.__chantier.G.pilot;
          return { log: p.log, asked: p.asked, report: p.report };
        });
        const miss = run.log[0];
        w.check(
          run.log.length === 1 && miss.k === 0 && miss.said.length > 20 && !miss.said.includes(miss.right),
          `the warm-up: a wrong pallet, and the sign says what is wrong with his choice, not the right answer (« ${miss?.said?.slice(0, 70)} »)`,
        );
        w.check(
          !/refais-le signe par signe/.test(miss.said),
          'the warm-up: the sentence is about THIS answer, not the run’s general one',
        );
        w.check(
          run.asked.length >= 7 && new Set(run.asked.slice(0, 7)).size === 7,
          `the warm-up: after the miss, one other question is asked — seven in all (${run.asked.slice(0, 7).join(' | ')})`,
        );
        w.check(
          run.report &&
            run.report.right === 5 &&
            run.report.of === 6 &&
            run.report.saved === 1 &&
            run.report.weak === 0,
          `the warm-up's report: five of six at the first try, the miss saved by its second question (${JSON.stringify(run.report)})`,
        );
      } else {
        await G(page, () => window.__chantier.solve());
      }
      await page.waitForFunction(
        ([k, st]) => {
          const g = window.__chantier.G;
          return g.busy || g.round !== k || g.step !== st || g.view !== 'play';
        },
        [r, i],
        { timeout: 25000 },
      );
    }
    if (!s.auto) {
      await page.waitForSelector('[data-sy-win].show', { timeout: 8000 });
      if (s.key && !rewardShot) {
        rewardShot = true;
        await page.waitForTimeout(400);
        await shot(page, `${String(i + 1).padStart(2, '0')}-reward-${s.id}`);
      }
      // a key is followed by its LESSON WINDOW: what he has just lived, stated — read, measured, then closed
      if (s.key) {
        await page.waitForTimeout(300);
        await page.click('[data-sy-wnext]');
        await page.waitForSelector('[data-sy-lesson].show', { timeout: 8000 });
        await page.waitForTimeout(450);
        const L = await page.evaluate(() => {
          const box = document.querySelector('[data-sy-lesson].show > div');
          return {
            labels: [...box.querySelectorAll('[data-sy-block]')].map((b) => b.dataset.syBlock),
            text: box.textContent,
            raw: /\$|\*|undefined|NaN/.test(box.textContent),
          };
        });
        w.check(
          L.labels.length >= 2 && L.labels.at(-1) === 'Exemple' && L.text.includes('Ce que tu viens de vivre'),
          `${s.id}: its lesson window states what he has just lived (${L.labels.join(', ')})`,
        );
        w.check(!L.raw, `${s.id}: every formula of the lesson window is drawn`);
        await shot(page, `${String(i + 1).padStart(2, '0')}-lesson-${s.id}`);
        await page.click('[data-sy-lnext]');
        await page.waitForFunction(() => window.__chantier.G.view === 'map', null, { timeout: 8000 });
        lessonsSeen.push(s.id);
      }
    } else await page.waitForTimeout(700);
    const stars = await G(page, (id) => window.__chantier.G.save.stars[id] || 0, s.id);
    w.check(stars > 0, `${s.name}: a star (${stars})`);
  }

  w.check(
    lessonsSeen.join(',') ===
      steps
        .filter((s) => s.key)
        .map((s) => s.id)
        .join(','),
    `every key is followed by its lesson window (${lessonsSeen.join(', ')})`,
  );

  // —— the map at the end, the dark look once ——
  await G(page, () => window.__chantier.showMap());
  await shot(page, 'map-end');
  await page.click('[data-sy-theme]');
  w.check((await page.getAttribute('.sy-root', 'data-theme')) === 'dark', 'the dark look is a switch');
  await shot(page, 'map-dark');
  await page.click('[data-sy-theme]');

  // —— the save, the modules, the evidence ——
  const kept = await page.evaluate(
    ([uid, id]) => ({
      save: JSON.parse(localStorage.getItem(`u_${uid}_smarter_world_${id}`) || 'null'),
      progress: JSON.parse(localStorage.getItem(`u_${uid}_smarter_lesson_${id}`) || 'null'),
      theme: localStorage.getItem(`u_${uid}_smarter_slab_theme`),
      posts: (window.__posts ?? []).map((p) => p.body),
      keys: window.__chantier.G.lesson.keys,
      stepModules: [
        ...new Set(window.__chantier.G.lesson.yard.steps.map((s) => s.module).filter((m) => m !== undefined)),
      ],
      configModules: document.querySelector('[data-gameworld]')?.dataset.syModules
        ? Number(document.querySelector('[data-gameworld]').dataset.syModules)
        : 0,
    }),
    [UID, LESSON],
  );
  const save = kept.save;
  w.check(
    save?.v === 1 && save.stage === steps.length && save.finished === true,
    `the save: v 1, stage ${save?.stage} of ${steps.length}, finished ${save?.finished}`,
  );
  w.check(
    JSON.stringify(save?.keys) === JSON.stringify(kept.keys),
    `the save's keys are the lesson's (${save?.keys?.join(', ')})`,
  );
  w.check(
    steps.every((s) => save?.yard?.stars?.[s.id] >= 1),
    'the save holds a star for every step',
  );
  const modules = kept.progress?.completedModules ?? [];
  // every module a step names, and — the story being finished — every module of the config (kit/storyEnd.js)
  w.check(
    kept.stepModules.every((m) => modules.includes(String(m))) && modules.length >= kept.configModules,
    `every module is marked (${modules.join(', ')} — the config has ${kept.configModules})`,
  );
  w.check(
    JSON.stringify(save?.keysEver) === JSON.stringify(kept.keys),
    `the save keeps every key ever earned (${save?.keysEver?.join(', ')})`,
  );
  w.check(kept.theme === 'light', `the look is remembered (${kept.theme})`);
  const ev = kept.posts.flatMap((b) => (Array.isArray(b?.items) ? b.items : [b]));
  w.check(BY_HAND.size === 0, `every round of the descriptor was met (${[...BY_HAND.keys()].join(', ') || 'all'})`);
  w.check(
    ev.length === expected.length,
    `the answers that counted are the ${expected.length} typed by hand — never what the solver typed (${ev.length})`,
  );
  expected.forEach((e, k) =>
    w.check(
      ev[k]?.learningPoint === `3e_${LESSON}_${e.point}` &&
        ev[k]?.claim?.kind === e.kind &&
        ev[k]?.context === e.context,
      `evidence ${k + 1}: ${e.point} · ${e.kind} · ${e.context} — ${JSON.stringify(ev[k] ?? null).slice(0, 200)}`,
    ),
  );

  // —— « Quitter » leaves nothing behind ——
  await page.click('[data-sy-quit]');
  await page.waitForSelector(`[data-lesson-home="${LESSON}"]`, { timeout: 15000 });
  const left = await page.evaluate(() => ({
    root: Boolean(document.querySelector('.sy-root, [data-gameworld]')),
    handle: typeof window.__chantier,
    overflow: document.body.style.overflow,
  }));
  w.check(
    !left.root && left.handle === 'undefined' && left.overflow !== 'hidden',
    `« Quitter »: no board, no handle, the page scrolls again (${JSON.stringify(left)})`,
  );

  // —— the world opens again from the save ——
  await page.click('[data-lesson-home-enter]');
  await page.waitForFunction(() => window.__chantier?.G?.view === 'map', null, { timeout: 15000 });
  const again = await G(page, () => Object.keys(window.__chantier.G.save.stars).length);
  w.check(again === steps.length, `opened again: every star read from the save (${again})`);
  await G(page, () => document.querySelector('[data-sy-quit]').click());
  await page.waitForSelector(`[data-lesson-home="${LESSON}"]`, { timeout: 15000 });

  // —— a training-space address of a flat world lands on the home, never on a tool that would crash ——
  await page.goto(`${lessonUrl(CHAPTER, LESSON)}?outil=entrainement`, { waitUntil: 'domcontentloaded' });
  if (training) {
    // the lesson declares its training space: the address opens the kit's hub, with its two spaces, and the game one draws
    await page.waitForSelector('[data-lesson-tools="entrainement"]', { timeout: 30000 });
    await page.waitForTimeout(1200);
    // the kit's hub has its own close button and no sound switch: a plain picture, its screen rules are the kit's walks'
    await page.screenshot({ path: `${w.out}/training-brevet.png` });
    await page.locator('button:has-text("Espace jeu")').first().click();
    await page.waitForTimeout(900);
    w.check(
      Boolean(await page.$('[data-lesson-tools="entrainement"]')),
      'the training space: « Espace jeu » draws its map',
    );
  } else {
    await page.waitForSelector(`[data-lesson-home="${LESSON}"]`, { timeout: 30000 });
    w.check(!(await page.$('[data-lesson-tools]')), '?outil=entrainement: the home, no training space');
  }
});
