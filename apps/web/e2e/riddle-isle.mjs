// THE WALK of a lesson of the flat world « L'île aux énigmes » (`riddle-isle`, gameworld/riddleIsle), as a student, from
// the lesson's home to the end of the island — the island's counterpart of `slab-yard.mjs`.
//   E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/riddle-isle.mjs <outDir> [--lesson=<id>]
// What is played BY HAND (real keyboard and mouse), with values written from the statements, never read from the
// lesson: the walk with the arrows, a wrong then a right board of the warm-up, Coco's first question left to come to
// Zéro, the whole first station of `mettre-un-probleme-en-equation` (five deliberate mistakes), and one written answer
// per learning point — the descriptor `e2e/lessons/<id>.isle.mjs` ({ byHand: [{ step, round, type, expect }] }) — each
// must send its evidence. Everything else is played by « Démo ▸ ».
import { createWalk, lessonUrl } from './lib/walk.mjs';

const flag = (name, fallback) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const LESSON = flag('lesson', 'mettre-un-probleme-en-equation');
const CHAPTER = 'nombres_calculs';
const UID = 9421;
const DESCRIPTOR = (await import(`./lessons/${LESSON}.isle.mjs`)).default;
const w = createWalk(`riddle-isle-${LESSON}`);
const EXIT = ['[data-il-quit]'];
const SOUND = ['[data-il-sound]'];

// —— station 1, read from Awa's statement: 3 paniers + 2 kg = 1 panier + 8 kg; a basket weighs 3 kg; both sides 11 kg ——
const AWA = {
  clues: [
    ['3 paniers', 'Lx'],
    ['2 kg', 'Lc'],
    ['1 panier', 'Rx'],
    ['8 kg', 'Rc'],
  ],
  useless: '7 h',
  check: ['11', '11'],
};
const BY_HAND = new Map(DESCRIPTOR.byHand.map((h) => [`${h.step}:${h.round}`, h]));

await w.run(async () => {
  const { page } = await w.student({ uid: UID, lessonId: LESSON, url: lessonUrl(CHAPTER, LESSON) });
  const state = () => page.evaluate(() => window.__ile.state());
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const fits = async (label) => {
    const bad = await page.evaluate(() => {
      const out = [];
      if (document.documentElement.scrollHeight > window.innerHeight + 1) out.push('the page scrolls');
      for (const el of document.querySelectorAll(
        '.il-root .il-file, .il-root .il-check, .il-root .il-say, .il-root .il-card > div, .il-root .il-signbox',
      )) {
        if (!el.offsetParent) continue;
        const r = el.getBoundingClientRect();
        if (r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1 || r.left < -1 || r.top < -1)
          out.push(`leaves the window: .${el.className}`);
        if (el.scrollHeight > el.clientHeight + 2)
          out.push(`cut: .${el.className} (${el.scrollHeight} in ${el.clientHeight})`);
      }
      return out;
    });
    w.check(bad.length === 0, `${label}: the island fits, nothing scrolls${bad.length ? ' — ' + bad.join(' | ') : ''}`);
  };
  const shot = async (label, opts = { exit: EXIT, sound: SOUND }) => {
    await fits(label);
    await w.shot(page, label, opts);
  };
  const demoUntil = async (pred, label, max = 90) => {
    for (let i = 0; i < max; i += 1) {
      if (pred(await state())) return true;
      await page.evaluate(() => window.__ile.demo());
      await page.waitForTimeout(650);
    }
    w.check(false, `${label}: reached by the demo solver`);
    return false;
  };
  // a step with a key is followed by its LESSON WINDOW: what he has just lived, stated — read, measured, then closed
  const lessonsSeen = [];
  const onward = async () => {
    await page.click('#il-card [data-il-continue]');
    await page.waitForTimeout(450);
    const lesson = (await state()).lesson;
    if (lesson) {
      lessonsSeen.push(lesson);
      const L = await page.evaluate(() => {
        const box = document.querySelector('#il-card > div');
        const r = box.getBoundingClientRect();
        return {
          labels: [...box.querySelectorAll('[data-il-block]')].map((b) => b.dataset.ilBlock),
          text: box.textContent,
          fits: box.scrollHeight <= box.clientHeight + 1 && r.top >= 56 && r.bottom <= window.innerHeight,
          raw: /\$|\*|undefined|NaN/.test(box.textContent),
        };
      });
      w.check(
        L.labels.length >= 2 && L.labels.at(-1) === 'Exemple' && L.text.includes('Ce que tu viens de vivre'),
        `${lesson}: its lesson window states what he has just lived (${L.labels.join(', ')})`,
      );
      w.check(L.fits && !L.raw, `${lesson}: the lesson window fits the screen, every formula drawn`);
      await shot(`${lesson}: its lesson window`);
      await page.click('#il-card [data-il-continue]');
    }
    await until(() => window.__ile.state().mode === 'walk');
  };
  // Coco's volley on the way: played by « Démo ▸ » (the first one is watched by hand, below)
  const volleys = [];
  const walkInto = async (mode, label) => {
    for (let n = 0; n < 4; n += 1) {
      await page.keyboard.down('ArrowRight');
      await until((m) => ['volley', m].includes(window.__ile.state().mode), mode, 40000);
      await page.keyboard.up('ArrowRight');
      if ((await state()).mode !== 'volley') break;
      volleys.push(label);
      await page.waitForTimeout(300);
      await demoUntil((s) => s.mode !== 'volley', `Coco’s volley before ${label}`, 40);
    }
    await page.waitForTimeout(900);
    w.check((await state()).mode === mode, `${label}: Zéro walks into it with →`);
  };

  // —— the student's home of the lesson, then the island ——
  await page.waitForSelector(`[data-lesson-home="${LESSON}"]`, { timeout: 30000 });
  const doors = await page.$$eval('[data-lesson-home-door]', (els) => els.map((e) => e.dataset.lessonHomeDoor));
  w.check(doors.includes('revision'), `home: the revision page's door (${doors.join(', ')})`);
  await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=1`);
  await until(() => window.__ile, null, 60000);
  await page.waitForTimeout(700);
  w.check(
    (await page.getAttribute('[data-gameworld]', 'data-gameworld')) === 'riddle-isle',
    'the lesson opens the island',
  );
  w.check((await page.getAttribute('.il-root', 'data-theme')) === 'light', 'the light look is the default');
  const steps = await page.evaluate(() => window.__ile.steps);
  w.check(
    steps[0].quiz &&
      steps.filter((s) => s.quiz).length === 1 &&
      steps.at(-2).id === 'brevet' &&
      steps.at(-1).id === 'fiche',
    `the warm-up first, the exam sheet and the fiche last (${steps.map((s) => s.id).join(', ')})`,
  );
  await shot('the beach');

  // —— the warm-up, played ON the island: it opens after a few steps on the beach; question 1 BY HAND, with the arrows ——
  await page.keyboard.down('ArrowRight');
  await until(() => window.__ile.state().mode === 'quiz');
  await page.keyboard.up('ArrowRight');
  w.check((await state()).zx > 150, 'the arrows move Zéro along the beach');
  const snd = (await state()).audio;
  w.check(
    snd.on && snd.ctx === 'running' && snd.music,
    `the first key unlocks the sound and starts the music (${JSON.stringify(snd)})`,
  );
  await page.waitForTimeout(500);
  w.check((await page.$$('.il-qboard:not(.il-qout)')).length === 3, 'the warm-up: three boards hang over the path');
  // an answer never leaves its box, and two boards never touch — checked at EVERY question (a long factorised form
  // once spilled out of its board)
  const boardsFit = async (label) => {
    const bad = await page.$$eval('.il-qboard:not(.il-qout)', (els) => {
      const out = [];
      const boxes = els.map((e) => e.getBoundingClientRect());
      els.forEach((e, i) => {
        const b = boxes[i];
        for (const k of e.querySelectorAll('.katex-html, .sy-m')) {
          const r = k.getBoundingClientRect();
          if (r.left < b.left + 3 || r.right > b.right - 3)
            out.push(`« ${e.textContent.slice(0, 24)} » leaves its board`);
        }
        if (i && b.left < boxes[i - 1].right + 4 && b.right > boxes[i - 1].left)
          out.push(`boards ${i} and ${i + 1} touch`);
      });
      return [...new Set(out)];
    });
    w.check(
      bad.length === 0,
      `${label}: every answer inside its board, no two boards touching${bad.length ? ' — ' + bad.join(' | ') : ''}`,
    );
  };
  await boardsFit('the warm-up, question 1');
  await shot('the warm-up on the island');
  // first a board that does not carry the answer, then the one that does
  const under = async (ok) => {
    const board = page.locator(`.il-qboard:not(.il-qout)[data-ok="${ok}"]`).first();
    const mid = async (loc) => {
      const r = await loc.boundingBox();
      return r.x + r.width / 2;
    };
    for (let n = 0; n < 60; n += 1) {
      const d = (await mid(board)) - (await mid(page.locator('#il-zerof')));
      if (Math.abs(d) <= 30) break;
      const key = d > 0 ? 'ArrowRight' : 'ArrowLeft';
      await page.keyboard.down(key);
      await page.waitForTimeout(60);
      await page.keyboard.up(key);
    }
    await page.keyboard.press('ArrowUp');
    await page.waitForTimeout(700);
  };
  // the warm-up is a ROAD where NOTHING MOVES BUT ZÉRO: no door of its own; every board and barrier keeps its place
  w.check(!(await page.$('#il-gate0')), 'the warm-up has no door of its own: its road leads on to the next step');
  const road0 = await state();
  // → alone, without a jump: he walks under the three answers and reaches the barrier — the question is lost (counted,
  // and the right answer is NEVER shown: the owner's rule), nothing is moved, and the barrier opens on the next
  // question further on the road
  const right0 = await page.$eval('.il-qboard:not(.il-qout)[data-ok="1"]', (e) => e.textContent);
  await page.keyboard.down('ArrowRight');
  await until(() => window.__ile.state().miss === 1, null, 15000);
  await page.keyboard.up('ArrowRight');
  const lost = await state();
  w.check(
    lost.zx < road0.barrier &&
      JSON.stringify(lost.boards) === JSON.stringify(road0.boards) &&
      lost.barrier === road0.barrier,
    `a question walked past is lost where it stands: boards and barrier have not moved (${road0.boards.join(', ')} | ${road0.barrier})`,
  );
  w.check(
    !(await page.$('.il-qboard.il-qhint')) &&
      !(await page.$('.il-qboard.il-hit')) &&
      !(await page.$eval('#il-say', (e) => e.textContent)).includes(right0),
    'a question walked past never shows its right answer: no board is lit, the bubble does not say it',
  );
  await shot('the warm-up: a question walked past');
  await until(() => window.__ile.state().at === 'warm:q1', null, 8000);
  const road1 = await state();
  w.check(
    Math.min(...road1.boards) > road0.barrier && road1.barrier > Math.max(...road1.boards),
    `the next question stands FURTHER on the road, at its own place (${road1.boards.join(', ')} | ${road1.barrier})`,
  );
  await page.waitForTimeout(700);
  const q0 = (await state()).miss;
  await under(0);
  w.check((await state()).miss === q0 + 1, 'the warm-up: a wrong board is struck and counted');
  // the island says what is wrong with HIS choice — never the right answer
  const right1 = await page.$eval('.il-qboard:not(.il-qout)[data-ok="1"]', (e) => e.textContent);
  const said = await page.$eval('#il-say', (e) => e.textContent);
  w.check(
    said.length > 30 && !said.startsWith('Pas celle-ci') && !said.includes(right1),
    `a wrong board: the island says what is wrong with his choice, not the right answer (« ${said.slice(0, 70)} »)`,
  );
  await shot('the warm-up: a wrong board');
  const place1 = await state();
  await under(1);
  // a miss on the way: ONE other question on the same idea hangs at the SAME place before the barrier opens
  await until(() => window.__ile.state().again && window.__ile.state().boards.length === 3, null, 8000);
  await page.waitForTimeout(600);
  const second = await state();
  w.check(
    second.at === 'warm:q1' &&
      JSON.stringify(second.boards) === JSON.stringify(place1.boards) &&
      second.barrier === place1.barrier &&
      (await page.$eval('#il-signcap', (e) => e.textContent)).includes('la même idée'),
    'after a miss, one other question on the same idea is dealt at the same place',
  );
  await boardsFit('the warm-up, the second question');
  await shot('the warm-up: the second question');
  await under(1);
  await until(() => window.__ile.state().at === 'warm:q2', null, 8000);
  w.check((await state()).at === 'warm:q2', 'the warm-up: the right board, hit with a jump, brings the next question');
  // the question before fades away (it is still there, fading, right after the next one is asked — never cut at once)
  w.check(
    (await page.$$('.il-qboard.il-qout')).length === 3,
    'the boards of the question before fade away, not cut at once',
  );
  const questions = await page.evaluate(() =>
    Number(document.querySelector('#il-signcap').textContent.split(' ').at(-1)),
  );
  for (let q = 2; q < questions; q += 1) {
    await until((at) => window.__ile.state().at === at, `warm:q${q}`, 12000);
    await page.waitForTimeout(800);
    await boardsFit(`the warm-up, question ${q + 1}`);
    await page.evaluate(() => window.__ile.demo());
  }
  await demoUntil((s) => s.stars.warm > 0, 'the warm-up', 40);
  w.check(
    (await state()).stars.warm === 2,
    `the warm-up: two questions missed out of six, two stars (${(await state()).stars.warm})`,
  );
  // the report: the idea of the question walked past is to revise, with its reminder and the door to its lesson; the
  // question saved by its second one is counted apart
  const report = await page.evaluate(() => ({
    score: document.querySelector('#il-card [data-il-score]')?.textContent ?? '',
    weak: document.querySelectorAll('#il-card [data-il-weak]').length,
    links: [...document.querySelectorAll('#il-card [data-il-revise]')].map((b) => b.dataset.ilRevise),
  }));
  w.check(
    report.score.includes('4 sur') && report.score.includes('rattrapée') && report.weak === 1,
    `the warm-up's report: four at the first try, one saved, one idea to revise (${report.score} | ${report.weak})`,
  );
  w.check(
    report.links.length === 1 && report.links[0].startsWith('/courses/college/'),
    `the idea to revise opens its lesson (${report.links.join(', ')})`,
  );
  await shot('the warm-up: its card');
  await onward();

  // —— Coco's road, BY HAND: NOTHING MOVES BUT ZÉRO. He walks → with no jump through the first question: every answer
  // stays at its place; he walks into the coconuts and under the seagulls; past the last answer the question is closed ——
  await page.keyboard.down('ArrowRight');
  await until(() => window.__ile.state().volley?.live === 3, null, 30000);
  const v0 = await state();
  w.check(v0.volley.k === 0, `walking past Coco opens his road (${JSON.stringify(v0.volley)})`);
  w.check(
    v0.volley.places.every((x) => x > v0.zx),
    `the three answers of the question stand AHEAD of Zéro (${v0.volley.places.join(', ')}; Zéro ${v0.zx})`,
  );
  await page.waitForTimeout(900);
  const vMid = await state();
  if (vMid.volley?.k === 0)
    w.check(
      JSON.stringify(vMid.volley.places) === JSON.stringify(v0.volley.places) && vMid.zx > v0.zx,
      `the answers have not moved, Zéro has (${v0.zx} → ${vMid.zx})`,
    );
  await page.keyboard.up('ArrowRight');
  // the camera glides a moment after Zéro stops: the screen is measured once it has settled
  await page.waitForTimeout(1800);
  const still = await page.$$eval('.il-vobj:not(.il-vfade):not(.il-vcaught):not(.il-vbonk)', (els) =>
    els.map((e) => Math.round(e.getBoundingClientRect().left)),
  );
  await page.waitForTimeout(600);
  const still2 = await page.$$eval('.il-vobj:not(.il-vfade):not(.il-vcaught):not(.il-vbonk)', (els) =>
    els.map((e) => Math.round(e.getBoundingClientRect().left)),
  );
  w.check(
    still.length > 0 && still.length === still2.length && still.every((x, i) => Math.abs(x - still2[i]) <= 2),
    `Zéro stopped: on the screen the coconuts and the seagulls stay where they are (${still.join(', ')})`,
  );
  await shot('Coco’s road');
  await page.keyboard.down('ArrowRight');
  await until(() => (window.__ile.state().volley?.k ?? 9) >= 1, null, 25000);
  await page.keyboard.up('ArrowRight');
  const v1 = await state();
  w.check(
    v1.miss + v1.wallet > v0.miss + v0.wallet,
    `walked through with no jump, the question closes with a gem or a miss (misses ${v0.miss}→${v1.miss}, gems ${v0.wallet}→${v1.wallet})`,
  );
  await demoUntil((s) => s.mode !== 'volley', 'Coco’s first road', 40);
  w.check((await state()).volleysDone.length === 1, 'Coco’s road ends and Zéro walks on');
  const zEnd = (await state()).zx;
  w.check(zEnd > Math.max(...v0.volley.places), `the next step stands after Coco’s last answer (Zéro at ${zEnd})`);

  const handStation = LESSON === 'mettre-un-probleme-en-equation';
  // —— station 1, BY HAND (lesson 2 only: its statement is written above) ——
  if (handStation) {
    await walkInto('station', 'Awa’s arm of sea');
    await shot('station 1: who is the unknown');
    const missed = async () => (await state()).miss;
    let m0 = await missed();
    await page.click('#il-file [data-il-who="0"]');
    w.check((await missed()) === m0 + 1, 'a known quantity named as the unknown is refused');
    await page.click('#il-file [data-il-who="1"]');
    w.check((await state()).phase === 'load', 'the unknown named, the data can be dragged');
    const center = async (loc) => {
      const b = await loc.boundingBox();
      return [b.x + b.width / 2, b.y + b.height / 2];
    };
    const dragTo = async (from, to) => {
      const [x0, y0] = await center(from);
      const [x1, y1] = Array.isArray(to) ? to : await center(to);
      await page.mouse.move(x0, y0);
      await page.mouse.down();
      await page.mouse.move(x1, y1, { steps: 8 });
      await page.mouse.up();
      await page.waitForTimeout(380);
    };
    const clue = (t) => page.locator('#il-file .il-clue', { hasText: t }).first();
    const zone = (z) => page.locator(`.il-zone[data-zone="${z}"]`);
    m0 = await missed();
    await dragTo(clue(AWA.useless), zone('Lc'));
    w.check((await missed()) === m0 + 1, 'the useless datum is refused');
    await dragTo(clue('3 paniers'), zone('Lc'));
    w.check((await missed()) === m0 + 2, 'a datum that multiplies x is refused among the weights');
    await dragTo(clue('3 paniers'), zone('Lx'));
    await shot('station 1: the equation is being built');
    for (const [t, z] of AWA.clues.slice(1)) await dragTo(clue(t), zone(z));
    w.check((await state()).phase === 'solve', 'four data placed: the equation is written');
    const signText = () => page.$eval('#il-signeq', (e) => e.textContent);
    w.check(
      /3x\s*\+\s*2\s*=\s*x\s*\+\s*8/.test(await signText()),
      `the sign reads 3x + 2 = x + 8 (« ${await signText()} »)`,
    );
    const item = (z) => page.locator(`.il-zone[data-zone="${z}"] [data-il-item]:not(.il-gone)`).first();
    const SEA = [683, 705];
    const tilt = () => page.$eval('#il-beam', (e) => e.style.transform);
    await dragTo(item('Lc'), SEA);
    w.check(
      !/rotate\(0deg\)/.test(await tilt()) && (await tilt()) !== '',
      `one side touched: the bridge tilts (${await tilt()})`,
    );
    await shot('station 1: the bridge tilts');
    m0 = await missed();
    await dragTo(item('Rx'), SEA);
    w.check((await missed()) === m0 + 1, 'another gesture on the other side is refused, the object comes back');
    for (const z of ['Lc', 'Rc', 'Lc', 'Rc', 'Lx', 'Rx']) await dragTo(item(z), SEA);
    w.check(/2x\s*=\s*6/.test(await signText()), `emptied: 2x = 6 (« ${await signText()} »)`);
    w.check(/rotate\(0deg\)/.test(await tilt()), 'the same gesture on both sides keeps the bridge level');
    await page.click('[data-il-saw]');
    await until(() => window.__ile.state().phase === 'check');
    const ins = page.locator('#il-checkrows input');
    await ins.nth(0).fill('10');
    await ins.nth(1).fill(AWA.check[1]);
    m0 = await missed();
    await page.click('[data-il-check]');
    w.check((await missed()) === m0 + 1, 'a wrong check is refused');
    await shot('station 1: the check');
    await ins.nth(0).fill(AWA.check[0]);
    await page.click('[data-il-check]');
    await until(() => window.__ile.state().stars.k1 > 0);
    await page.waitForTimeout(400);
    w.check((await state()).stars.k1 === 1, `five mistakes: one star (${(await state()).stars.k1})`);
    await shot('station 1: the key');
    await onward();
  }

  // —— every other step in its order: a station by its solver; an arch round by round — the descriptor's rounds typed
  // BY HAND (each sends its evidence), the others by their solver ——
  const sent = () => page.evaluate(() => (window.__evidence ?? []).filter(Boolean).length);
  const typeHoles = async (prefix, values) => {
    for (let i = 0; i < values.length; i += 1) {
      const hole = `#il-roundhost #${prefix}_${i}`;
      if (await page.$eval(hole, (e) => e.tagName === 'INPUT')) await page.fill(hole, String(values[i]));
      else for (let n = 0; n < 4 && (await page.textContent(hole)).trim() !== values[i]; n += 1) await page.click(hole);
    }
  };
  const done = new Set(['warm', ...(handStation ? ['k1'] : [])]);
  let shotRound = false;
  for (const s of steps.filter((x) => !done.has(x.id))) {
    await walkInto(s.station ? 'station' : 'round', s.id);
    if (s.station) {
      await shot(`station ${s.id}: the statement`);
      await demoUntil((x) => x.stars[s.id] > 0, `station ${s.id}`);
      w.check((await state()).stars[s.id] === 3, `station ${s.id}: three stars with no mistake`);
    } else
      for (let k = 0; k < s.rounds; k += 1) {
        await until(
          (at) => window.__ile.state().at === at || window.__ile.state().mode !== 'round',
          `${s.id}:${k}`,
          20000,
        );
        await page.waitForTimeout(700);
        // EVERY round: a panel never lies over the round's drawing, and both stay inside the window (a rule to write
        // once covered its own picture)
        const clash = await page.evaluate(() => {
          const out = [];
          const draw = document.querySelector('#il-roundhost #svg #stage');
          const d = draw && draw.childElementCount ? draw.getBoundingClientRect() : null;
          // the formula line above the board is a window too
          const line = document.querySelector('#il-roundhost #line');
          const l = line && line.textContent.trim() ? line.getBoundingClientRect() : null;
          for (const p of document.querySelectorAll('#il-roundhost .panel')) {
            const r = p.getBoundingClientRect();
            if (
              l &&
              Math.min(r.right, l.right) - Math.max(r.left, l.left) > 4 &&
              Math.min(r.bottom, l.bottom) - Math.max(r.top, l.top) > 4
            )
              out.push('a panel covers the formula line');
          }
          for (const p of document.querySelectorAll('#il-roundhost .panel')) {
            const r = p.getBoundingClientRect();
            if (r.left < -1 || r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1)
              out.push('a panel leaves the window');
            if (!d || !d.width) continue;
            const w = Math.min(r.right, d.right) - Math.max(r.left, d.left);
            const h = Math.min(r.bottom, d.bottom) - Math.max(r.top, d.top);
            if (w > 24 && h > 24) out.push(`a panel covers the drawing (${Math.round(w)} × ${Math.round(h)} px)`);
          }
          if (d && d.width && (d.left < -1 || d.right > window.innerWidth + 1))
            out.push('the drawing leaves the window');
          return out;
        });
        w.check(
          clash.length === 0,
          `${s.id}, round ${k}: no window over another${clash.length ? ' — ' + clash.join(' | ') : ''}`,
        );
        if (!shotRound || s.id === 'brevet' || s.id === 'fiche' || k === 0 || clash.length) {
          await shot(`${s.id}, round ${k}`, { exit: ['[data-il-back]'] });
          shotRound = true;
        }
        const hand = BY_HAND.get(`${s.id}:${k}`);
        if (!hand) {
          await demoUntil((x) => x.at !== `${s.id}:${k}`, `${s.id}, round ${k}`);
          continue;
        }
        const before = await sent();
        await typeHoles('w', hand.type);
        await page.click('#il-roundhost [data-sy-check]');
        await page.waitForTimeout(500);
        const ev = await page.evaluate(() => (window.__evidence ?? []).filter(Boolean).at(-1) ?? null);
        const x = hand.expect;
        w.check((await sent()) === before + 1, `${s.id}, round ${k}: a hand-typed first answer sends one evidence`);
        w.check(
          Boolean(ev) &&
            ev.learningPoint === `3e_${LESSON}_${x.point}` &&
            ev.context === x.context &&
            ev.claim?.kind === x.kind,
          `${s.id}, round ${k}: ${x.point}, a ${x.kind} claim, context ${x.context} (${JSON.stringify(ev)?.slice(0, 140)})`,
        );
        // the right answer typed: the round ends by itself, or its solver finishes what is left of it
        await demoUntil((y) => y.at !== `${s.id}:${k}`, `${s.id}, round ${k} after the hand answer`, 20);
      }
    await until((id) => window.__ile.state().stars[id] > 0, s.id, 20000);
    if (s.id === 'fiche') {
      await page.click('#il-card [data-il-continue]');
      await page.waitForSelector('#il-card [data-il-leave]', { timeout: 8000 });
      w.check((await state()).finished, 'every step has a star: the island is crossed');
      await shot('the end of the island');
      await page.click('#il-card [data-il-continue]');
    } else {
      await shot(`${s.id}: its card`);
      await onward();
    }
  }
  w.check(
    lessonsSeen.join(',') ===
      steps
        .filter((s) => s.key)
        .map((s) => s.id)
        .join(','),
    `every key is followed by its lesson window (${lessonsSeen.join(', ')})`,
  );
  w.check(BY_HAND.size === 3, `three written answers typed by hand, one per savoir-faire (${BY_HAND.size})`);
  w.check(
    volleys.length >= steps.length - 3,
    `Coco met again between the other steps (${volleys.length}: ${volleys.join(', ')})`,
  );

  // —— the map, the night, and the save ——
  await page.click('[data-il-map]');
  const rows = await page.$$eval('#il-card [data-il-go]', (els) => els.map((e) => !e.disabled));
  w.check(rows.length === steps.length && rows.every(Boolean), `the map lists every step, all open (${rows.length})`);
  await shot('the map');
  await page.click('#il-card [data-il-continue]');
  await page.click('[data-il-sound]');
  w.check((await state()).audio.on === false, '« Son » switches the sound off');
  await page.click('[data-il-sound]');
  w.check((await state()).audio.on === true, '« Son » switches it on again');
  await page.click('#il-theme');
  w.check((await page.getAttribute('.il-root', 'data-theme')) === 'dark', 'the dark look is a switch');
  await shot('the island at night');
  await page.click('#il-theme');
  const before = (await state()).stars;
  await page.reload();
  await until(() => window.__ile, null, 60000);
  const after = (await state()).stars;
  w.check(
    JSON.stringify(after) === JSON.stringify(before),
    `opened again: every star read from the save (${JSON.stringify(after)})`,
  );
  await page.click('[data-il-quit]');
  await page.waitForSelector(`[data-lesson-home="${LESSON}"]`, { timeout: 30000 });
  w.check(!(await page.$('.il-root')), '« Quitter » goes back to the lesson’s home, the island is gone');
});
