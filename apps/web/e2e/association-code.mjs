// « A FREE CODE FOR AN ASSOCIATION'S CHILDREN » (the buying-decision map, « What this changes » › Platform). The server
// is DOUBLED in the browser (Playwright `page.route`), with the shapes of apps/api AdminAssociationCodeController and
// ParentAssociationCodeController:
//   admin at 1366×768 — the empty page, a code created, its A5 slip (screen AND print media), the list, a code stopped;
//   parent at 390×844 — « Compte » and its line « J'ai un code », the code typed loosely, « Pour quel enfant ? », the calm
//   success naming the association, the answers « plus de place » / « expiré » / unknown, a family with one child.
//   E2E_BASE=http://localhost:<port> node apps/web/e2e/association-code.mjs <outDir>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : `${tmpdir()}/association-code`;
mkdirSync(OUT, { recursive: true });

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

/* ---------------- the doubled server ---------------- */
const OK_CODE = 'ABCD-EFGH-JKMN';
const FULL_CODE = 'PLNP-LNPL-NPLN';
const OLD_CODE = 'VXVX-VXVX-VXVX';
const norm = (raw) => String(raw ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

function freshServer(children) {
  return {
    children,
    codes: [
      {
        id: 1, associationName: 'Les Petits Débrouillards du 19e', hint: 'Q7RT', seats: 30, seatsUsed: 30,
        redeemUntil: '2027-02-28', accessUntil: '2027-06-29', status: 'active', state: 'full', code: 'HJKM-NPQR-Q7RT',
      },
    ],
    covered: new Set(),
    calls: [],
  };
}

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

const USERS = {
  admin: { id: 1, name: 'Admin Test', firstName: 'Admin', lastName: 'Test', role: 'admin', roles: ['admin'], email: 'admin@example.test' },
  parent: { id: 77, name: 'Claire Martin', firstName: 'Claire', lastName: 'Martin', role: 'parent', roles: ['parent'], email: 'parent@example.test' },
};

async function wire(ctx, server, role) {
  await ctx.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname.replace(/^.*\/api\/v1/, '');
    const method = req.method();
    if (method === 'OPTIONS') return json(route, {});
    let body = null;
    try {
      body = req.postDataJSON();
    } catch {
      body = null;
    }
    server.calls.push({ method, path, body });
    if (path === '/auth/me') {
      return json(route, {
        success: true,
        user: { ...USERS[role], emailVerified: true, email_verified_at: '2026-09-01T00:00:00Z', nameComplete: true },
      });
    }
    if (path === '/admin/association-codes' && method === 'GET') {
      // eslint-disable-next-line no-unused-vars
      const codes = server.codes.map(({ code, ...row }) => row);
      return json(route, { success: true, codes: [...codes].reverse(), defaultAccessUntil: '2027-06-29' });
    }
    if (path === '/admin/association-codes' && method === 'POST') {
      const row = {
        id: server.codes.length + 1, associationName: body.associationName, hint: 'JKMN', seats: body.seats, seatsUsed: 0,
        redeemUntil: body.redeemUntil, accessUntil: body.accessUntil || '2027-06-29', status: 'active', state: 'active', code: OK_CODE,
      };
      server.codes.push(row);
      return json(route, { success: true, code: row }, 201);
    }
    const one = path.match(/^\/admin\/association-codes\/(\d+)(\/stop)?$/);
    if (one) {
      const row = server.codes.find((c) => c.id === Number(one[1]));
      if (one[2]) Object.assign(row, { status: 'stopped', state: 'stopped' });
      return json(route, { success: true, code: row });
    }
    if (path === '/parent/children') return json(route, { success: true, children: server.children });
    if (path === '/parent/association-codes/redeem') {
      const code = norm(body.code);
      const child = server.children.find((c) => c.id === body.studentId);
      if (code === norm(FULL_CODE)) return json(route, { success: false, reason: 'full', message: 'x' }, 422);
      if (code === norm(OLD_CODE)) return json(route, { success: false, reason: 'expired', message: 'x' }, 422);
      if (code !== norm(OK_CODE) || !child) return json(route, { success: false, reason: 'invalid', message: 'x' }, 422);
      const already = server.covered.has(child.id);
      server.covered.add(child.id);
      return json(route, {
        success: true, association: 'Coup de pouce Belleville', accessUntil: '2027-06-29', alreadyCovered: already,
        child: { id: child.id, firstName: child.firstName },
      });
    }
    if (path === '/me/tours') return json(route, { success: true, eligible: false, tours: {} });
    return json(route, { success: true, data: [] });
  });
}

async function open(browser, server, role, size) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, locale: 'fr-FR', timezoneId: 'Europe/Paris' });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('token', 'qa-fake-token');
    } catch {
      /* noop */
    }
  });
  await wire(ctx, server, role);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => {
    consoleErrors.push(e.message);
    console.log('pageerror', e.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|fonts|ERR_|Failed to load resource/.test(m.text())) {
      consoleErrors.push(m.text().slice(0, 160));
      console.log('console.error', m.text().slice(0, 300));
    }
  });
  page.on('dialog', (d) => d.accept());
  return { ctx, page };
}

const shot = async (page, name, { full = false } = {}) => {
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(over <= 1, `${name}: nothing wider than the screen (${over}px)`);
};
const text = (page) => page.evaluate(() => document.body.innerText);

const browser = await chromium.launch();
try {
  /* ── admin, 1366×768 ── */
  {
    const server = freshServer([]);
    server.codes = [];
    const { ctx, page } = await open(browser, server, 'admin', { width: 1366, height: 768 });
    await page.goto(`${BASE}/admin/codes-association`);
    await page.waitForSelector('[data-association-form]', { timeout: 20000 });
    await shot(page, '01-admin-empty');
    check(/Aucun code d’association/.test(await text(page)), 'the empty list says so');
    check((await page.locator('a[href="/admin/codes-association"]').count()) > 0, 'the admin menu has « Codes associations »');

    await page.fill('[data-field="name"]', 'Coup de pouce Belleville');
    await page.fill('[data-field="seats"]', '25');
    check((await page.inputValue('[data-field="accessUntil"]')) === '2027-06-29', 'access until defaults to the day after the brevet');
    await page.click('[data-association-form] button[type="submit"]');
    await page.waitForSelector('[role="dialog"] [data-association-slip]');
    const post = server.calls.find((c) => c.method === 'POST' && c.path === '/admin/association-codes');
    check(post?.body?.seats === 25 && post?.body?.associationName === 'Coup de pouce Belleville', 'the form sends name and seats');
    await shot(page, '02-admin-created-slip');
    const slipText = await page.locator('[role="dialog"] [data-association-slip]').innerText();
    check(slipText.includes(OK_CODE), 'the slip shows the code');
    check(/Offert par Coup de pouce Belleville/.test(slipText) && /29 juin 2027/.test(slipText), 'the slip names the association and the date');
    check(!/€|prix|tarif/i.test(slipText), 'the slip shows no price');
    check((await page.locator('[role="dialog"] [data-association-slip] li').count()) === 3, 'three steps');

    // printed: only the slip, on an A5 page
    await page.emulateMedia({ media: 'print' });
    await page.setViewportSize({ width: 560, height: 794 }); // ≈ 148 × 210 mm at 96 dpi
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/03-admin-slip-printed.png` });
    const printed = await page.evaluate(() => {
      const print = document.querySelector('[data-association-print]');
      const others = [...document.body.children].filter((el) => el !== print && getComputedStyle(el).display !== 'none');
      return { shown: print && getComputedStyle(print).display !== 'none', others: others.length };
    });
    check(printed.shown && printed.others === 0, `printed: the slip alone (${JSON.stringify(printed)})`);
    await page.pdf({ path: `${OUT}/03b-admin-slip.pdf`, format: 'A5', printBackground: true }).catch(() => {});
    await page.emulateMedia({ media: 'screen' });
    await page.setViewportSize({ width: 1366, height: 768 });

    await page.keyboard.press('Escape');
    await page.waitForSelector('[data-association-row]');
    // one more row: a full code
    server.codes.unshift({
      id: 9, associationName: 'Les Petits Débrouillards du 19e', hint: 'Q7RT', seats: 30, seatsUsed: 30,
      redeemUntil: '2027-02-28', accessUntil: '2027-06-29', status: 'active', state: 'full', code: 'HJKM-NPQR-Q7RT',
    });
    await page.reload();
    await page.waitForSelector('[data-association-row]');
    await shot(page, '04-admin-list');
    check(/25 \/ 25|25 \/ 25|0 \/ 25/.test(await text(page)), 'seats used / total are listed');
    check((await page.locator('[data-state="full"]').count()) === 1, 'a full code reads « Complet »');

    await page.locator('[data-association-row="1"] [data-action="stop"]').click();
    await page.waitForSelector('[data-association-row="1"] [data-state="stopped"]');
    check(true, 'a code is stopped');
    await shot(page, '05-admin-stopped');
    await ctx.close();
  }

  /* ── parent, 390×844, two children ── */
  {
    const server = freshServer([
      { id: 5, firstName: 'Lina', grade: '3e', weeklyEmail: true, guardian: true },
      { id: 6, firstName: 'Yanis', grade: '5e', weeklyEmail: false, guardian: true },
    ]);
    const { ctx, page } = await open(browser, server, 'parent', { width: 390, height: 844 });
    await page.goto(`${BASE}/parent/compte`);
    await page.waitForSelector('[data-association-line]', { timeout: 20000 });
    await shot(page, '06-parent-account', { full: true });
    check((await page.locator('[data-association-line]').count()) === 1, '« Compte » has ONE line « J’ai un code »');

    await page.click('[data-association-line]');
    await page.waitForSelector('[data-redeem-code]');
    await shot(page, '07-parent-code-empty');
    await page.locator('[data-redeem-code]').pressSequentially('abcd efgh jkmn');
    check((await page.inputValue('[data-redeem-code]')) === OK_CODE, 'the code takes its own shape as typed');
    await shot(page, '08-parent-code-typed');
    await page.click('button[type="submit"]');
    await page.waitForSelector('[data-redeem-child]');
    await shot(page, '09-parent-which-child');
    check((await page.locator('button[type="submit"]').isDisabled()), 'nothing is sent before a child is chosen');
    await page.click('[data-redeem-child="6"]');
    await shot(page, '10-parent-child-chosen');
    await page.click('button[type="submit"]');
    await page.waitForSelector('[data-redeem-done]');
    await shot(page, '11-parent-done');
    const done = await text(page);
    check(/Offert par Coup de pouce Belleville jusqu’au 29 juin 2027/.test(done), 'the success names the association and the date');
    const call = server.calls.find((c) => c.path === '/parent/association-codes/redeem');
    check(call?.body?.studentId === 6, 'the chosen child is the one sent');

    // the errors the family must tell the association, then an unknown code
    for (const [code, name, re] of [
      [FULL_CODE, '12-parent-full', /plus de place/],
      [OLD_CODE, '13-parent-expired', /a expiré/],
      ['ZZZZ-ZZZZ-ZZZZ', '14-parent-unknown', /ne fonctionne pas/],
    ]) {
      await page.goto(`${BASE}/parent/code-association`);
      await page.waitForSelector('[data-redeem-code]');
      await page.fill('[data-redeem-code]', code);
      await page.click('button[type="submit"]');
      await page.click('[data-redeem-child="5"]');
      await page.click('button[type="submit"]');
      await page.waitForSelector('[data-redeem-error]');
      check(re.test(await page.locator('[data-redeem-error]').innerText()), `${name}: the right answer`);
      const color = await page.locator('[data-redeem-error]').evaluate((el) => getComputedStyle(el).backgroundColor);
      check(!/rgb\(254, 242, 242\)/.test(color), `${name}: not red (${color})`);
      await shot(page, name);
    }
    await ctx.close();
  }

  /* ── parent, one child: no question about the child ── */
  {
    const server = freshServer([{ id: 5, firstName: 'Lina', grade: '3e', weeklyEmail: true, guardian: true }]);
    server.covered.add(5);
    const { ctx, page } = await open(browser, server, 'parent', { width: 390, height: 844 });
    await page.goto(`${BASE}/parent/code-association`);
    await page.waitForSelector('[data-redeem-for]', { timeout: 20000 });
    await page.fill('[data-redeem-code]', OK_CODE);
    await shot(page, '15-parent-one-child');
    check(/Valider pour Lina/.test(await page.locator('button[type="submit"]').innerText()), 'one child: the button names her');
    await page.click('button[type="submit"]');
    await page.waitForSelector('[data-redeem-done]');
    check(/Déjà offert/.test(await text(page)), 'already covered: said calmly');
    await shot(page, '16-parent-already-covered');
    await ctx.close();
  }
} catch (e) {
  fails.push(`crash: ${e.message}`);
  console.log('CRASH', e);
} finally {
  await browser.close();
}

check(consoleErrors.length === 0, `no console error (${consoleErrors.length})`);
console.log(`\n${oks} ok, ${fails.length} failed`);
if (fails.length) {
  console.log(fails.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
