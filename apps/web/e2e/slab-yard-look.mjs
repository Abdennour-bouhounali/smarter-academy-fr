// A QUICK LOOK at screens of a slab-yard lesson (development aid, beside the walk `slab-yard.mjs`): opens the world as
// a student and photographs the rounds asked for — nothing is checked.
//   E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/slab-yard-look.mjs <outDir> --lesson=<id> map k1:0 k1:3 sprint:0
// A target is `map` or `<step id>:<round index>`; add `!` to play the round's solver first (`k1:0!` = after the solution).
import { createWalk, lessonUrl } from './lib/walk.mjs';

const flag = (name, fallback) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const LESSON = flag('lesson', 'oppose-d-une-expression');
const CHAPTER = flag('chapter', 'nombres_calculs');
const targets = process.argv.slice(3).filter((a) => !a.startsWith('--'));
const w = createWalk(`slab-yard-look-${LESSON}`);

await w.run(async () => {
  const { page } = await w.student({ uid: 9302, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  // `--open=<address after the lesson's>`: another page of the lesson (its home, a tool, a level), photographed as it is
  const open = flag('open', null);
  if (open !== null) {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}${open}`);
    await page.waitForTimeout(Number(flag('wait', 3500)));
    const clickAt = flag('click', null);
    if (clickAt) {
      await page.locator(clickAt).first().click();
      await page.waitForTimeout(2500);
    }
    const name = `${w.out}/open-${open.replace(/[^a-z0-9]+/gi, '-') || 'home'}.png`;
    await page.screenshot({ path: name });
    console.log(name);
    return;
  }
  await page.waitForFunction(() => window.__chantier, null, { timeout: 60000 });
  const size = (process.env.E2E_SIZE || '1366x768').replace('x', '_');
  for (const t of targets.length ? targets : ['map']) {
    const solved = t.endsWith('!');
    const [id, r = '0'] = t.replace('!', '').split(':');
    if (id === 'map') await page.evaluate(() => window.__chantier.showMap());
    else {
      await page.evaluate(
        async ([stepId, round, keepBet]) => {
          const c = window.__chantier;
          const i = c.G.lesson.yard.steps.findIndex((s) => s.id === stepId);
          c.startStep(i);
          await new Promise((res) => setTimeout(res, 250));
          // `--bet`: stay on the step's bet card (no choice made); otherwise the first choice, then the round
          if (!keepBet && document.querySelector('.sy-root [data-bet]')) {
            document.querySelector('.sy-root [data-bet]').click();
            await new Promise((res) => setTimeout(res, 1400));
          }
          if (round > 0) c.startRound(round);
        },
        [id, Number(r), process.argv.includes('--bet')],
      );
      if (solved) {
        await page.waitForTimeout(500);
        // `--until=<selector>`: the picture is taken the moment this appears while the solver plays (a report, a card)
        const until = flag('until', null);
        if (until) {
          await page.evaluate(() => void window.__chantier.solve());
          await page.waitForSelector(`.sy-root ${until}`, { timeout: 90000 });
          await page.screenshot({ path: `${w.out}/${size}-${t.replace(/[:!]/g, '-')}-until.png` });
          console.log(`${w.out}/${size}-${t.replace(/[:!]/g, '-')}-until.png`);
        } else await page.evaluate(() => window.__chantier.solve());
      }
    }
    // `--click=<selector>`: one click on the round before the picture (a « Vérifier » button, a slab)
    const click = flag('click', null);
    if (click) {
      await page.waitForTimeout(400);
      await page.locator(`.sy-root ${click}`).first().click();
    }
    // `--hold=<key>:<ms>`: one key held before the picture (ArrowRight on the road walks Zéro)
    const hold = flag('hold', null);
    if (hold) {
      const [key, ms] = hold.split(':');
      await page.waitForTimeout(400);
      await page.keyboard.down(key);
      await page.waitForTimeout(Number(ms));
      await page.keyboard.up(key);
    }
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${w.out}/${size}-${t.replace(/[:!]/g, '-')}.png` });
    console.log(`${w.out}/${size}-${t.replace(/[:!]/g, '-')}.png`);
  }
});
