// _look.mjs <out> <unit> <lesson> [w k2|lx] : every rule window of a lesson, full screenshots + sizes
import { createWalk, lessonUrl } from './lib/walk.mjs';
const [, , out, unit, lesson, P = 'k2'] = process.argv;
const w = createWalk('look');
await w.run(async () => {
  const mod = `u_9700_smarter_world_${lesson}${process.env.SLOT ? '@' + process.env.SLOT : ''}`;
  const { page } = await w.student({ uid: 9700, lessonId: lesson, url: `${lessonUrl(unit, lesson)}?monde=1`, seed: { [mod]: { v: 1, [P]: 1, stage: 9, finished: true, keys: (process.env.KEYS ?? '').split(',').filter(Boolean) } } });
  await page.waitForSelector(`[data-${P}-btn="start"]`);
  const tabs = async () => page.$$eval(`[data-${P}-tab]`, (b) => b.map((x) => x.dataset[Object.keys(x.dataset).find((k) => /Tab$/.test(k))]));
  await page.evaluate((p) => document.querySelector(`[data-${p}-fiche]`).click(), P);
  const keys = await tabs();
  if (!process.env.KEYS) { console.log('KEYS', keys.join(',')); return; }
  for (const k of keys) {
    await page.click(`[data-${P}-tab="${k}"]`);
    await page.waitForTimeout(350);
    const m = await page.evaluate((p) => {
      const r = (s) => { const n = document.querySelector(s); if (!n) return null; const b = n.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height), n.scrollHeight, n.scrollWidth]; };
      const last = document.querySelector(`.${p}-fiche__text`).lastElementChild.getBoundingClientRect();
      const body = document.querySelector(`.${p}-fiche__body`).getBoundingClientRect();
      return { body: r(`.${p}-fiche__body`), text: r(`.${p}-fiche__text`), lab: r(`.${p}-fiche__lab`), room: Math.round(body.bottom - last.bottom) };
    }, P);
    console.log('WIN', k, JSON.stringify(m));
    await page.screenshot({ path: `${out}/${lesson}-${k}.png` });
  }
});
