/**
 * Plays the lessons of « Le chantier des dalles » from the first step to the last in a headless browser, at 1366×768.
 * Every round is solved by its own solver (the same handlers as the hand); the walk fails on a page error, on a round
 * that never ends, on a step left without a star, or on a page that scrolls.
 * Run from the repository root:  node docs/reports/mockups/chantier/walk.mjs [1 2 3 4 5] [--shots <dir>]
 * (playwright is resolved from apps/web, where it is installed.)
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(here, '../../../../apps/web/package.json'));
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const shots = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;
const wanted = args.filter((a) => /^[1-5]$/.test(a)).map(Number);
if (shots) mkdirSync(shots, { recursive: true });

const browser = await chromium.launch();
let failed = 0;
for (const n of wanted.length ? wanted : [1, 2, 3, 4, 5]) {
  const file = join(here, '..', `chantier-lecon-${n}.html`);
  if (!existsSync(file)) { console.log(`leçon ${n}: page absente`); continue; }
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('file://' + file);
  await page.evaluate(() => window.__chantier.reset());
  const steps = await page.evaluate(() => window.__chantier.G.lesson.steps.map((s) => ({ id: s.id, name: s.name, rounds: s.rounds.length, bet: s.bet ? s.bet.a : null })));
  console.log(`\n— leçon ${n} : ${steps.length} étapes —`);
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    await page.evaluate((k) => window.__chantier.startStep(k), i);
    if (s.bet !== null) await page.click(`[data-bet="${s.bet}"]`);
    let note = '';
    for (let r = 0; r < s.rounds; r++) {
      try {
        await page.waitForFunction((k) => { const G = window.__chantier.G; return G.view === 'play' && G.round === k && !G.busy && !!G.solver; }, r, { timeout: 15000 });
        if (shots) { await page.waitForTimeout(350); await page.screenshot({ path: join(shots, `l${n}-${String(i + 1).padStart(2, '0')}-${s.id}-${r + 1}.png`) }); }
        await page.evaluate(() => window.__chantier.solve());
        await page.waitForFunction(([k, st]) => { const G = window.__chantier.G; return G.busy || G.round !== k || G.step !== st || G.view !== 'play'; }, [r, i], { timeout: 20000 });
      } catch (e) { note = ` ✗ manche ${r + 1} : ${e.message.split('\n')[0]}`; failed++; break; }
    }
    await page.waitForTimeout(400);
    const st = await page.evaluate((id) => { const G = window.__chantier.G; return { stars: G.save.stars[id] || 0, miss: G.miss, scroll: document.documentElement.scrollHeight > 768 || document.documentElement.scrollWidth > 1366 }; }, s.id);
    if (!st.stars && !note) { note = ' ✗ aucune étoile'; failed++; }
    if (st.scroll) { note += ' ✗ la page défile'; failed++; }
    console.log(`${String(i + 1).padStart(2)}. ${s.name.padEnd(24)} ${'★'.repeat(st.stars).padEnd(3)} manches ${s.rounds} · ratés ${st.miss}${note}`);
  }
  await page.evaluate(() => window.__chantier.showMap());
  if (shots) { await page.waitForTimeout(300); await page.screenshot({ path: join(shots, `l${n}-00-carte.png`) }); }
  if (errors.length) { failed += errors.length; console.log('erreurs de page :\n  ' + [...new Set(errors)].join('\n  ')); }
  await page.evaluate(() => window.__chantier.reset());
  await page.close();
}
await browser.close();
console.log(failed ? `\n${failed} problème(s)` : '\ntout est joué jusqu’au bout, sans erreur');
process.exit(failed ? 1 : 0);
