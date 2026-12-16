// « POUR LES PARENTS » — /parents, the parents' first page (the purchase-decision map, « Platform »: one line on what
// it does, the face, the price). The server is DOUBLED in the browser (Playwright `route`): GET /registration open or
// closed, GET /billing/status closed; everything else answers 401 (a visitor). Phone 390×844 first, then 1366×768.
//   E2E_BASE=http://localhost:<port> node apps/web/e2e/parents-landing.mjs <outDir>
// Checked: the line, ONE button to the parent's door (it opens /register?type=parent), the e-mail marked « Exemple », no
// amount, the closed registration leading to /contact, `?parrain=` kept in sessionStorage › `sa:parrain`, the link
// from the home page, nothing wider than the screen, no console error.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : `${tmpdir()}/parents-landing`;
mkdirSync(OUT, { recursive: true });

const SIZES = { phone: { width: 390, height: 844 }, laptop: { width: 1366, height: 768 } };
let oks = 0;
const fails = [];
const consoleErrors = [];
const check = (cond, msg) => {
  if (cond) {
    oks += 1;
    console.log('ok  ', msg);
  } else {
    fails.push(msg);
    console.log('FAIL', msg);
  }
  return cond;
};

const json = (route, body, status = 200) =>
  route.fulfill({
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': '*',
    },
    body: JSON.stringify(body),
  });

const browser = await chromium.launch();

async function open(size, { registration = true } = {}) {
  const ctx = await browser.newContext({ viewport: SIZES[size], locale: 'fr-FR', timezoneId: 'Europe/Paris' });
  await ctx.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname.replace(/^.*\/api\/v1/, '');
    if (req.method() === 'OPTIONS') return json(route, {});
    if (path === '/registration') return json(route, { open: registration, classLinks: registration });
    if (path === '/billing/status') return json(route, { open: false });
    return json(route, { success: false, message: 'Unauthenticated.' }, 401);
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => consoleErrors.push(`${size}: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource|401/.test(m.text())) consoleErrors.push(`${size}: ${m.text()}`);
  });
  return { ctx, page };
}

const shot = async (page, name, fullPage = true) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(overflow <= 1, `${name}: nothing wider than the screen (${overflow}px)`);
};

try {
  for (const size of ['phone', 'laptop']) {
    // ── registration open, with a referral code ──
    const { ctx, page } = await open(size);
    await page.goto(`${BASE}/parents?parrain=AMI-42`);
    await page.waitForSelector('[data-parents-registration="open"]', { timeout: 20000 });
    check((await page.locator('h1').innerText()).includes('Chaque dimanche, vous savez où il en est.'), `${size}: the one line is the title`);
    check(/Pour les parents/.test(await page.title()), `${size}: the page has its own title (${await page.title()})`);
    const ctas = page.locator('main a[href="/register?type=parent"]'); // the phone's menu has its own
    check((await ctas.count()) === 2, `${size}: the button to the parent's door, in the hero and with the price`);
    // the first screen: the line AND the button are visible without scrolling
    const box = await ctas.first().boundingBox();
    check(box && box.y + box.height <= SIZES[size].height, `${size}: the main button is on the first screen (bottom ${Math.round(box?.y + box?.height)}px)`);
    check(await page.getByText('Exemple', { exact: true }).isVisible(), `${size}: the e-mail is marked « Exemple »`);
    const body = await page.locator('main').innerText();
    check((body.match(/€/g) ?? []).length === 1 && /(^|\D)0\s€/.test(body), `${size}: the only amount is 0 €`);
    check(body.includes('Gratuit pour commencer'), `${size}: « Gratuit pour commencer »`);
    check(body.includes('Abdennour Bouhounali'), `${size}: the founder, by his name`);
    check((await page.evaluate(() => sessionStorage.getItem('sa:parrain'))) === 'AMI-42', `${size}: ?parrain= kept in sessionStorage › sa:parrain`);
    const levels = await page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3')].map((h) => Number(h.tagName[1])));
    check(levels[0] === 1 && levels.every((l, i) => i === 0 || l - levels[i - 1] <= 1), `${size}: headings in order (${levels.join(' ')})`);
    await shot(page, `${size}-01-first-screen`, false);
    await shot(page, `${size}-02-whole-page`);
    await ctas.first().click();
    await page.waitForURL((u) => u.pathname === '/register', { timeout: 15000 });
    await page.waitForSelector('button[aria-pressed="true"]', { timeout: 15000 });
    check(new URL(page.url()).searchParams.get('type') === 'parent' && (await page.locator('button[aria-pressed="true"]').count()) === 1, `${size}: the button opens the sign-up form on its parent tab`);
    await ctx.close();

    // ── registration closed: no dead end ──
    const closed = await open(size, { registration: false });
    await closed.page.goto(`${BASE}/parents`);
    await closed.page.waitForSelector('[data-parents-registration="closed"]', { timeout: 20000 });
    check((await closed.page.locator('main a[href="/register?type=parent"]').count()) === 0, `${size} closed: no button to a door that would refuse`);
    check((await closed.page.locator('a[href="/contact"]').count()) >= 1, `${size} closed: the contact page is offered`);
    await shot(closed.page, `${size}-03-closed-first-screen`, false);
    await closed.page.locator('[data-parents-registration="closed"] a[href="/contact"]').first().click();
    await closed.page.waitForURL((u) => u.pathname === '/contact', { timeout: 15000 });
    check(true, `${size} closed: the button opens /contact`);
    await closed.ctx.close();
  }

  // ── the home page's link ──
  const home = await open('phone');
  await home.page.goto(`${BASE}/`);
  const link = home.page.locator('main a[href="/parents"]').first();
  await link.waitFor({ timeout: 20000 });
  check((await link.innerText()).includes('Je suis parent'), 'home: the link « Je suis parent »');
  await link.scrollIntoViewIfNeeded();
  await shot(home.page, 'phone-04-home-link', false);
  await link.click();
  await home.page.waitForURL((u) => u.pathname === '/parents', { timeout: 15000 });
  check(true, 'home: the link opens /parents');
  await home.ctx.close();
} catch (e) {
  fails.push(`crash: ${e.message}`);
  console.log('FAIL crash', e);
} finally {
  await browser.close();
}

check(consoleErrors.length === 0, `no console error${consoleErrors.length ? `: ${consoleErrors.join(' | ')}` : ''}`);
console.log(`\n${oks} ok, ${fails.length} failed — screenshots in ${OUT}`);
process.exit(fails.length ? 1 : 0);
