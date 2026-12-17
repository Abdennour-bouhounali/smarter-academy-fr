// THE SOUND AS ONE SYSTEM (founder, 2026-12-10; docs/architecture/SOUND.md) — what the service DOES, read from
// `window.__sound.report()` and `window.__soundLog` (development only); nobody hears it here:
//   « Aujourd'hui »: nothing before the first gesture; the first click starts the music and Zéro's sentence;
//   the music goes on from hub page to hub page without restarting; each switch of the nav bar's key silences its part
//   and is still off after a reload; a chapter, a lesson home, the deck, the lab, « Espace jeux », a game, three lessons
//   of different worlds: which music claim is on top.
//   E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/sound.mjs <outDir>
import { BASE, createWalk, lessonUrl } from './lib/walk.mjs';

const w = createWalk('sound');
await w.run(async () => {
  const { page } = await w.student({ uid: 9572, lessonId: 'fonction-lineaire', url: `${BASE}/espace` });
  const report = () => page.evaluate(() => window.__sound?.report?.() ?? null);
  const log = () => page.evaluate(() => [...(window.__soundLog ?? [])]);
  const snap = async (name, wait = 900) => {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${w.out}/${name}.png` });
  };
  const lessonTrack = async () => (await report())?.tracks?.lesson ?? null;
  const voiceHeard = async (ms) => {
    const heard = new Set();
    for (let t = 0; t < ms; t += 150) {
      const v = (await report())?.voice;
      if (v) heard.add(v.src.split('/').pop().split('?')[0]);
      await page.waitForTimeout(150);
    }
    return [...heard];
  };

  // ── 1. « Aujourd'hui » before and after the first gesture ──
  await page.waitForSelector('[data-student-home]');
  await page.waitForTimeout(1500);
  let r = await report();
  w.expect(r && !r.gestured && !Object.values(r.tracks).some((t) => t.playing), 'nothing plays before the first gesture');
  w.expect(r?.prefs.fx && r?.prefs.music && r?.prefs.voice, `defaults: effects, music, voice on (${JSON.stringify(r?.prefs)})`);
  await page.mouse.click(700, 120); // a neutral spot of the scene
  const heard = await voiceHeard(9000);
  // on the plan's board he says « Salut ! » and nothing more (founder, 2026-12-15; sound/hubVoice.js)
  w.expect((await page.locator('[data-home-board]').count()) === 1, 'the home opens on the plan');
  w.expect(heard.join() === 'hello.mp3', `Zéro speaks on « Aujourd'hui » (${heard.join(' ')})`);
  w.expect(!heard.some((f) => /name|prenom/.test(f)), 'no clip of a name');
  r = await report();
  w.expect(r.top?.track === 'lesson' && r.tracks.lesson?.playing, `the first click starts Quiet Study Groove (${JSON.stringify(r.top)} ${JSON.stringify(r.tracks)})`);
  await snap('today');

  // ── 2. hub page to hub page: the same music goes on ──
  const before = (await lessonTrack())?.time ?? 0;
  await page.click('[data-door="lessons"]');
  await page.waitForTimeout(2500);
  const after = await lessonTrack();
  w.expect(after?.playing && after.time > before, `the music goes on, not restarted (${before} s → ${after?.time} s)`);
  w.expect((await log()).includes('fx/press'), 'a stop of the rail sounds « press »');
  await snap('lessons');

  // ── 3. the nav bar's key: three switches, kept after a reload ──
  await page.click('[data-sound-key]');
  await snap('sound-key', 400);
  await page.click('[data-sound-switch="music"]');
  await page.waitForTimeout(1500);
  w.expect(!(await lessonTrack())?.playing, 'the music switch silences the music');
  await page.click('[data-sound-switch="fx"]');
  await page.click('[data-sound-switch="voice"]');
  await page.reload();
  await page.waitForTimeout(2000);
  r = await report();
  w.expect(!r.prefs.music && !r.prefs.fx && !r.prefs.voice, `the three switches are still off after a reload (${JSON.stringify(r.prefs)})`);
  const n = (await log()).length;
  await page.click('[data-door="today"]').catch(() => {});
  await page.waitForTimeout(1500);
  w.expect((await log()).length === n, 'effects off: a click sounds nothing');
  w.expect(!(await lessonTrack())?.playing, 'music off: nothing plays');
  await page.click('[data-sound-key]');
  for (const k of ['music', 'fx', 'voice']) await page.click(`[data-sound-switch="${k}"]`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1200);
  w.expect((await lessonTrack())?.playing, 'music on again: it comes back');

  // ── 4. the places ──
  const visit = async (name, url, then = null) => {
    await page.goto(url);
    await page.waitForTimeout(2500);
    await page.mouse.click(683, 60).catch(() => {});
    if (then) await then();
    await page.waitForTimeout(1500);
    const rr = await report();
    console.log(`  ${name}: claims ${rr?.claims.join(', ')} · top ${rr?.top?.owner}:${rr?.top?.track} · ${JSON.stringify(rr?.tracks)}`);
    await snap(`place-${name}`, 200);
    return rr;
  };
  r = await visit('chapter', `${BASE}/courses/college/3e/organisation_gestion_donnees_fonctions/units/fonctions-lineaires-et-affines`);
  w.expect(r?.top?.owner === 'hub', 'a chapter: the space’s music');
  const home = lessonUrl('organisation_gestion_donnees_fonctions', 'fonction-lineaire');
  r = await visit('lesson-home', home);
  w.expect(r?.top?.owner === 'hub', 'a lesson home: the space’s music');
  r = await visit('deck', home, async () => {
    await page.click('[data-lesson-home-door="revision"]').catch(() => {});
  });
  w.expect(r?.top?.owner === 'hub', 'the deck: the space’s music');
  r = await visit('lab', home, async () => {
    await page.click('[data-lesson-home-door="labo"]').catch(() => {});
  });
  w.expect(r?.top?.owner === 'hub' && (await log()).includes('fx/open'), 'the lab: the space’s music, its frame opens with « open »');
  r = await visit('games', `${BASE}/espace/jeux`);
  w.expect(r?.top?.owner === 'hub', '« Espace jeux »’s room: the space’s music');

  // three lessons of different worlds: their world claims the lessons' track over the space's
  for (const [name, unit, id] of [
    ['ligne-express', 'organisation_gestion_donnees_fonctions', 'fonction-lineaire'],
    ['food-truck', 'organisation_gestion_donnees_fonctions', 'notion-de-fonction'],
    ['mural-wall', 'nombres_calculs', 'fraction-irreductible'],
  ]) {
    r = await visit(name, lessonUrl(unit, id), async () => {
      await page.click('[data-lesson-home-enter]').catch(() => {});
      await page.waitForTimeout(3000);
      for (let k = 0; k < 3; k++) {
        await page.mouse.click(683, 560);
        await page.waitForTimeout(800);
      }
    });
    w.expect(r?.tracks?.lesson?.playing, `${name}: Quiet Study Groove plays (top ${r?.top?.owner})`);
  }
});
