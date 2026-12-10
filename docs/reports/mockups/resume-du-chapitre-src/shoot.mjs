/**
 * The pictures of the three propositions, at 1366 × 768 (the mockup's own bar hidden, the stage filling the window).
 *   cd apps/web && node ../../docs/reports/mockups/resume-du-chapitre-src/shoot.mjs <view>[+full] …
 * (run from apps/web, where Playwright is installed). Writes docs/reports/mockups/resume-du-chapitre/<view>.png.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(path.join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.resolve(here, '..', 'resume-du-chapitre.html');
const out = path.resolve(here, '..', 'resume-du-chapitre');
const views = process.argv.slice(2);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(`file://${file}`);
await page.addStyleTag({ content: '#proto{display:none}#viewport{inset:0!important}' });
for (const v of views) {
  const [id, full] = v.split('+');
  await page.evaluate(async ([view, isFull]) => {
    await document.fonts.ready;
    window.__show(view);
    window.__full(isFull);
    const s = Math.min(innerWidth / 1366, innerHeight / 732);
    const st = document.getElementById('stage');
    st.style.transform = `scale(${s})`;
    st.style.left = `${(innerWidth - 1366 * s) / 2}px`;
    st.style.top = `${(innerHeight - 732 * s) / 2}px`;
  }, [id, Boolean(full)]);
  await page.waitForTimeout(2300);
  await page.evaluate(() => window.__freeze(2400));
  await page.screenshot({ path: path.join(out, `${id}${full ? '-plein-ecran' : ''}.png`) });
}
console.log(errors.length ? `ERRORS:\n${[...new Set(errors)].join('\n')}` : `no page errors · ${views.length} pictures`);
await browser.close();
