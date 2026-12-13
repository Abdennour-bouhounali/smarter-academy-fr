// THE THREE LEGAL PAGES (build of 2026-12-13): « Confidentialité », « CGU », « Mentions légales », at the parent's
// phone (390×844) and at the laptop (1366×768). Public pages: no server is needed — every API call is answered by an
// empty 503 here, so the shell falls back to its closed defaults (payments closed, no visitor).
//   E2E_BASE=http://localhost:<port> node apps/web/e2e/legal-pages.mjs <outDir>
// Checks: the title, the « En bref » box and the child's part on the privacy page, the visible « À COMPLÉTER » marks,
// nothing wider than the screen, no page error. Screenshots: <outDir>/<size>-<page>.png (full page) and
// <size>-<page>-top.png (the first screen).
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const out = process.argv[2] || 'e2e-out/legal-pages';
mkdirSync(out, { recursive: true });

const SIZES = { phone: { width: 390, height: 844 }, laptop: { width: 1366, height: 768 } };
const PAGES = [
  { name: 'confidentialite', path: '/confidentialite', h1: 'Politique de confidentialité', todos: 4 },
  { name: 'cgu', path: '/cgu', h1: 'Conditions générales d’utilisation', todos: 2 },
  { name: 'mentions', path: '/mentions-legales', h1: 'Mentions légales', todos: 0 },
];
const failures = [];
const check = (ok, what) => {
  console.log(`${ok ? '  ok ' : 'FAIL '} ${what}`);
  if (!ok) failures.push(what);
};

const browser = await chromium.launch();
const errors = [];
try {
  for (const [size, viewport] of Object.entries(SIZES)) {
    const context = await browser.newContext({ viewport, locale: 'fr-FR', timezoneId: 'Europe/Paris' });
    await context.route(/\/api\/v1\//, (route) => route.fulfill({ status: 503, contentType: 'application/json', body: '{}' }));
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(`${size}: ${e.message}`));
    for (const p of PAGES) {
      await page.goto(`${BASE}${p.path}`);
      await page.waitForSelector('h1');
      await page.waitForTimeout(700);
      const h1 = (await page.textContent('h1'))?.trim();
      check(h1 === p.h1, `${size} ${p.name}: the title is « ${p.h1} » (${h1})`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      check(overflow <= 1, `${size} ${p.name}: nothing wider than the screen (${overflow}px)`);
      const todos = await page.locator('[data-legal-todo]').count();
      check(todos >= p.todos, `${size} ${p.name}: ${todos} visible « À COMPLÉTER » mark(s), ${p.todos} expected at least`);
      if (p.name === 'confidentialite') {
        check(await page.getByText('En bref', { exact: true }).isVisible(), `${size}: « En bref » is on the page`);
        check(await page.getByRole('heading', { name: 'Pour toi, l’élève' }).isVisible(), `${size}: the child's part is on the page`);
        check(
          await page.getByRole('heading', { name: /Si votre enfant a moins de 15/ }).isVisible(),
          `${size}: « Si votre enfant a moins de 15 ans » is on the page`,
        );
        // « En bref » is read without scrolling on the phone: its box starts on the first screen.
        const top = await page.getByText('En bref', { exact: true }).evaluate((n) => n.getBoundingClientRect().top);
        check(top < viewport.height, `${size}: « En bref » starts on the first screen (${Math.round(top)}px)`);
      }
      await page.screenshot({ path: `${out}/${size}-${p.name}-top.png` });
      await page.screenshot({ path: `${out}/${size}-${p.name}.png`, fullPage: true });
    }
    await context.close();
  }
} finally {
  await browser.close();
}

for (const e of errors) console.log(`page error: ${e}`);
check(errors.length === 0, `no page error (${errors.length})`);
console.log(failures.length ? `\n${failures.length} FAILURE(S)` : '\nlegal pages: all green');
process.exit(failures.length ? 1 : 0);
