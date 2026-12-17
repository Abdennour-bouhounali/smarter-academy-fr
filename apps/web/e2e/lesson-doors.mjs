// THE LESSON'S HOME AND ITS THREE DOORS (owner, 2026-12-09 / 2026-12-10; STUDENT_HUB.md §1quater, REVISION_PAGE.md §4):
// « Le quartier », then « Révision » (the deck, played card by card), « Mon labo » and « Espace brevet » — each beside
// the nav bar, the whole screen only on the full-screen key. The server is doubled in the browser.
//   E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/lesson-doors.mjs <outDir> [--lesson=<id>] [--chapter=<unit>]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const arg = (name, dflt) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? dflt;
const LESSON = arg('lesson', 'fonction-lineaire');
const CHAPTER = arg('chapter', 'organisation_gestion_donnees_fonctions');
// the answers of the « à toi » cards a lesson's own deck asks to TYPE (card id → what to type)
const TYPED = {
  'fonction-lineaire': { 'representer:3': '15', 'coefficient:3': '6,4', 'modeliser:3': '75' },
};

const w = createWalk('lesson-doors');
await w.run(async () => {
  const home = lessonUrl(CHAPTER, LESSON);
  const { page } = await w.student({ uid: 9571, lessonId: LESSON, url: home });
  const snap = async (name, wait = 900) => {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${w.out}/${name}.png` });
  };
  const railShown = () =>
    page.evaluate(() => {
      const rail = document.querySelector('.sa-workspace-sidebar');
      return Boolean(rail) && getComputedStyle(rail).display !== 'none' && rail.getBoundingClientRect().width > 40;
    });
  const noScroll = () => page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);

  // ── 1. the home: three doors, no « fiche », no « résumé » ──
  await page.waitForSelector('[data-lesson-home-enter]');
  const doors = await page.$$eval('[data-lesson-home-door]', (els) => els.map((el) => el.dataset.lessonHomeDoor));
  w.expect(doors.join() === 'revision,labo,entrainement', `the home has three doors: Révision, Mon labo, Espace brevet (${doors.join()})`);
  w.expect((await railShown()) && (await noScroll()), 'the home lies beside the nav bar and does not scroll');
  await snap('home', 1500);

  // ── 2. « Révision »: the deck ──
  await page.click('[data-lesson-home-door="revision"]');
  await page.waitForSelector('[data-deck-card]');
  w.expect((await railShown()) && (await noScroll()), 'the deck lies beside the nav bar and does not scroll');
  w.expect((await page.locator('[data-rva-mode], .rva-mode').count()) === 0, 'one mode: no « En une page » switch');
  const state = () =>
    page.evaluate(() => {
      const c = document.querySelector('[data-deck-card]');
      return c ? { id: c.dataset.deckCard, kind: c.dataset.deckKind, turned: c.dataset.deckTurned, say: document.querySelector('[data-deck-say]')?.innerText ?? '' } : null;
    });
  const seen = new Set();
  let played = 0;
  for (let guard = 0; guard < 80; guard++) {
    const s = await state();
    if (!s) break;
    played += 1;
    if (!seen.has(s.kind)) await snap(`deck-${s.kind}-front`, 600);
    if (s.kind === 'type') {
      await page.keyboard.type('3');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(400);
      const t = await state();
      w.expect(t.turned === '0' && t.say.length > 8, `${s.id}: a wrong number does not turn the card and gets a reason`);
      await page.locator('[data-deck-input]').fill(TYPED[LESSON]?.[s.id] ?? '');
      await page.keyboard.press('Enter');
    } else if (s.kind === 'pick') {
      const n = await page.locator('[data-deck-option]').count();
      for (let k = 1; k <= n; k++) {
        await page.keyboard.press(String(k));
        await page.waitForTimeout(400);
        if ((await state()).turned === '1') break;
      }
    } else await page.keyboard.press('Space');
    await page.waitForTimeout(800);
    const t = await state();
    w.expect(t.turned === '1', `${s.id} (${s.kind}) turns`);
    if (t.turned !== '1') break;
    if (!seen.has(s.kind)) await snap(`deck-${s.kind}-back`, 1200);
    seen.add(s.kind);
    // one card in three goes to « À revoir »
    if (s.kind === 'type' || s.kind === 'pick') await page.keyboard.press('Enter');
    else await page.keyboard.press(played % 3 === 0 ? 'ArrowLeft' : 'ArrowRight');
    await page.waitForTimeout(800);
    if (await page.locator('[data-deck-end]').count()) break;
  }
  w.expect((await page.locator('[data-deck-end]').count()) === 1, `the round ends after its ${played} cards`);
  await snap('deck-end', 1000);
  w.expect((await page.locator('[data-deck-redo]').count()) === 1, 'the cards « à revoir » are offered again');
  await page.click('[data-game-full-toggle]');
  await page.waitForTimeout(500);
  w.expect(!(await railShown()), 'the full-screen key hides the nav bar');
  await page.click('[data-game-full-toggle]');
  await page.waitForTimeout(400);
  w.expect(await railShown(), '…and gives it back');

  // ── 3. « Mon labo » ──
  await page.goto(`${home}?outil=labo`);
  await page.waitForSelector('[data-lesson-lab]');
  w.expect(await railShown(), 'the lab lies beside the nav bar');
  await snap('labo', 1500);
  await page.click('[data-game-full-toggle]');
  await page.waitForTimeout(500);
  w.expect(!(await railShown()), 'the lab takes the whole screen on its key');
  await page.click('[data-game-full-toggle]');
  await page.click('[data-wb-close]');
  await page.waitForSelector('[data-lesson-home-enter]');
  w.expect(true, 'the lab’s « La leçon » comes back to the home');

  // ── 4. « Espace brevet » ──
  await page.goto(`${home}?outil=entrainement`);
  await page.waitForSelector('[data-brevet-stairs]');
  w.expect((await railShown()) && (await noScroll()), 'the brevet staircase lies beside the nav bar and does not scroll');
  w.expect((await page.locator('[data-di-exam-level]').count()) === 5, 'five steps, one per level');
  w.expect((await page.locator('[data-di-hub-know]').count()) === 0, 'no « Fiche de connaissances » key');
  await snap('brevet', 1200);
  if (await page.locator('[data-di-space="game"]').count()) {
    await page.click('[data-di-space="game"]');
    await page.waitForSelector('[data-di-mapcard]');
    await snap('brevet-game');
    await page.click('[data-di-map-close]');
    await page.waitForSelector('[data-brevet-stairs]');
    w.expect(true, 'the game’s map closes back on the staircase');
  }
  await page.click('[data-brevet-go]');
  await page.waitForSelector('.es-root, [data-es-root], [data-exam-sitting], .di-root--tools');
  w.expect(await railShown(), 'a sitting opens beside the nav bar');
  await snap('brevet-sitting', 2000);

  // ── 5. the deleted page has no address ──
  await page.goto(`${home}?outil=fiche`);
  await page.waitForSelector('[data-lesson-home-enter]');
  w.expect((await page.locator('[data-di-know]').count()) === 0, '`?outil=fiche` is the lesson’s home: the page is gone');
});
