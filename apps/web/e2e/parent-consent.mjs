// THE PARENT'S ACCOUNT AND THE CONSENT (PARENT_SPACE.md §2quater) — the whole path on a REAL local API (no doubled
// server: the links travel by e-mail, read here from the API's log, mailer `log`):
//   1. a parent enters by an e-mailed link, with no password;
//   2. adds a child (first name, class, birth date) and gets the child's access code;
//   3. the child's account page (new code, data, withdraw, delete);
//   4. the child enters with the code;
//   5. a child under 15 who signs up alone waits for his parent: the consent page, the agreement.
// And the parent's three places (PARENT_SPACE.md §4ter): « Aujourd'hui », « Chapitres », one chapter, « Compte ».
// E2E_AFTER_CHILD=<shell command> runs once the child exists, with CHILD_ID in its environment — to give him some
// measured work, so the three places have something to show (the curriculum must be imported in that database).
// Needs: the API started with MAIL_MAILER=log, REGISTRATION_OPEN=true, FRONTEND_URL=<E2E_BASE>, and the web app
// started with VITE_API_URL pointing at it.
//   E2E_BASE=http://localhost:<port> E2E_API=http://localhost:<port>/api/v1 E2E_MAIL_LOG=<laravel.log> \
//     node apps/web/e2e/parent-consent.mjs <outDir>
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const API = process.env.E2E_API || 'http://localhost:8000/api/v1';
const MAIL_LOG = process.env.E2E_MAIL_LOG || new URL('../../api/storage/logs/laravel.log', import.meta.url).pathname;
const out = process.argv[2] || 'e2e-out/parent-consent';
mkdirSync(out, { recursive: true });

const SIZES = { phone: { width: 390, height: 844 }, laptop: { width: 1366, height: 768 } };
const stamp = Date.now();
const parentEmail = `parent.${stamp}@example.test`;
const guardianEmail = `tuteur.${stamp}@example.test`;
const failures = [];
const check = (ok, what) => {
  console.log(`${ok ? '  ok ' : 'FAIL '} ${what}`);
  if (!ok) failures.push(what);
};

/** The last link of that kind the API wrote to its mail log (quoted-printable undone). */
const lastLink = (kind) => {
  const text = readFileSync(MAIL_LOG, 'utf8').replace(/=\r?\n/g, '').replace(/=3D/g, '=');
  const all = [...text.matchAll(new RegExp(`${BASE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/${kind}/([A-Za-z0-9]+)`, 'g'))];
  return all.length ? `${BASE}/${kind}/${all[all.length - 1][1]}` : null;
};
const waitLink = async (kind, before) => {
  for (let i = 0; i < 40; i += 1) {
    const link = lastLink(kind);
    if (link && link !== before) return link;
    await new Promise((r) => setTimeout(r, 250));
  }
  return null;
};

const browser = await chromium.launch();
const errors = [];
const open = async (size) => {
  const context = await browser.newContext({ viewport: SIZES[size], locale: 'fr-FR', timezoneId: 'Europe/Paris' });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`${size}: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(`${size}: ${m.text()}`));
  return { context, page };
};
const snap = async (page, name) => {
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(overflow <= 1, `${name}: nothing wider than the screen (${overflow}px)`);
};

try {
  // ── 1. The parent enters by e-mail ──
  const { context: parentCtx, page } = await open('phone');
  await page.goto(`${BASE}/parent/entrer`);
  await page.waitForSelector('#parent-email');
  await snap(page, '01-enter');
  const beforeSignIn = lastLink('entrer');
  await page.fill('#parent-email', parentEmail);
  await page.click('button[type="submit"]');
  await page.waitForSelector('#parent-email', { state: 'detached', timeout: 15000 }).catch(() => {});
  await snap(page, '02-enter-sent');
  const signIn = await waitLink('entrer', beforeSignIn);
  check(Boolean(signIn), 'the sign-in e-mail left with its link');
  await page.goto(signIn);
  await page.waitForURL((u) => u.pathname.startsWith('/parent') && !u.pathname.includes('entrer'), { timeout: 15000 });
  check(true, `the link opens the parent's space (${new URL(page.url()).pathname})`);
  await snap(page, '03-parent-home-empty');

  // The same link a second time opens nothing.
  const { context: otherCtx, page: other } = await open('phone');
  await other.goto(signIn);
  await other.waitForTimeout(2500);
  check(!new URL(other.url()).pathname.match(/^\/parent\/?$/), 'the link used twice does not open the space again');
  await snap(other, '04-link-used-twice');
  await otherCtx.close();

  // ── 2. The parent adds a child ──
  await page.goto(`${BASE}/parent/enfant`);
  await page.waitForSelector('input[type="date"]');
  await snap(page, '05-add-child');
  await page.fill('input[type="text"]', 'Lina');
  await page.click('button[aria-pressed]:has-text("3e")');
  await page.fill('input[type="date"]', '2012-03-14');
  await snap(page, '06-add-child-filled');
  await page.click('button[type="submit"]');
  await page.waitForSelector('input[type="date"]', { state: 'detached', timeout: 15000 });
  await snap(page, '07-access-code');
  const code = (await page.evaluate(() => document.body.innerText.match(/\b[A-Z2-9]{4}-[A-Z2-9]{4}\b/)?.[0])) || null;
  check(Boolean(code), `the access code is shown (${code})`);

  // ── 3. The home with a child, then the child's account page ──
  await page.goto(`${BASE}/parent`);
  await page.waitForTimeout(1500);
  await snap(page, '08-parent-home-one-child');
  const token = await page.evaluate(() => localStorage.getItem('token') || sessionStorage.getItem('token'));
  const kids = await (await fetch(`${API}/parent/children`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } })).json();
  const child = (kids.data?.children || kids.children || kids.data || [])[0];
  check(Boolean(child?.id), 'the API lists the child');
  if (child?.id) {
    if (process.env.E2E_AFTER_CHILD) {
      execSync(process.env.E2E_AFTER_CHILD, { stdio: 'inherit', env: { ...process.env, CHILD_ID: String(child.id) } });
      await page.goto(`${BASE}/parent`);
      await page.waitForSelector('[data-parent-today]');
      await snap(page, '08b-today-with-work');
    }
    await page.goto(`${BASE}/parent/chapitres`);
    await page.waitForSelector('[data-parent-chapters]');
    await snap(page, '08c-chapters');
    const firstUnit = page.locator('[data-unit]').first();
    if (await firstUnit.count()) {
      await firstUnit.click();
      await page.waitForSelector('[data-parent-chapter]');
      await snap(page, '08d-one-chapter');
    }
    await page.goto(`${BASE}/parent/compte`);
    await page.waitForSelector('[data-account-child]');
    await snap(page, '08e-account');
    const emailSwitch = page.locator('[role="switch"]').first();
    const was = await emailSwitch.getAttribute('aria-checked');
    await emailSwitch.click();
    await page.waitForFunction((w) => document.querySelector('[role="switch"]')?.getAttribute('aria-checked') !== w, was, { timeout: 10000 }).catch(() => {});
    check((await emailSwitch.getAttribute('aria-checked')) !== was, 'the weekly e-mail switch answers');
    await emailSwitch.click();
    await page.goto(`${BASE}/parent/enfants/${child.id}/compte`);
    await page.waitForTimeout(1500);
    await snap(page, '09-child-account');
    await page.goto(`${BASE}/parent/enfants/${child.id}`);
    await page.waitForTimeout(2000);
    await snap(page, '10-child-report');
    await page.setViewportSize(SIZES.laptop);
    await page.goto(`${BASE}/parent`);
    await page.waitForTimeout(1500);
    await snap(page, '11-parent-home-laptop');
    await page.goto(`${BASE}/parent/enfants/${child.id}/compte`);
    await page.waitForTimeout(1500);
    await snap(page, '12-child-account-laptop');
  }
  await parentCtx.close();

  // ── 4. The child enters with the code ──
  if (code) {
    const { context: kidCtx, page: kid } = await open('laptop');
    await kid.goto(`${BASE}/code`);
    await kid.waitForSelector('#access-code');
    await snap(kid, '13-code-door');
    await kid.fill('#access-code', code.toLowerCase().replace('-', ''));
    await kid.click('button[type="submit"]');
    await kid.waitForURL((u) => !u.pathname.startsWith('/code'), { timeout: 15000 }).catch(() => {});
    check(!new URL(kid.url()).pathname.startsWith('/code'), `the code opens the child's space (${new URL(kid.url()).pathname})`);
    await kid.waitForTimeout(2500);
    await snap(kid, '14-child-in');
    await kidCtx.close();
  }

  // ── 5. A child under 15 signs up alone ──
  const beforeConsent = lastLink('accord');
  const signUp = () => fetch(`${API}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      firstName: 'Sami', lastName: 'Martin', email: `eleve.${stamp}@example.test`, password: 'motdepasse2026',
      role: 'student', accept_legal: true, birthDate: '2012-09-02', guardianEmail,
    }),
  });
  let reg = await signUp();
  if (reg.status === 429) {
    // The doors above share the sign-up's limit (6 a minute): wait for the minute to pass, once.
    console.log('  …  sign-up limited (429): waiting a minute');
    await new Promise((r) => setTimeout(r, 62000));
    reg = await signUp();
  }
  const regBody = await reg.json();
  check(reg.ok, `a child under 15 signs up (${reg.status}${reg.ok ? '' : ` ${JSON.stringify(regBody).slice(0, 200)}`})`);
  const consent = await waitLink('accord', beforeConsent);
  check(Boolean(consent), 'the consent request left to the parent');
  if (consent) {
    const { context: gCtx, page: g } = await open('phone');
    await g.goto(consent);
    await g.waitForTimeout(2000);
    await snap(g, '15-consent-page');
    const agree = g.locator('button').filter({ hasText: /autorise/i }).first();
    await agree.click();
    await g.waitForTimeout(2500);
    await snap(g, '16-consent-given');
    await g.goto(consent);
    await g.waitForTimeout(2000);
    await snap(g, '17-consent-link-again');
    await gCtx.close();
  }

  check(errors.length === 0, `no error in the console${errors.length ? `: ${errors.slice(0, 5).join(' | ')}` : ''}`);
} finally {
  await browser.close();
}
console.log(failures.length ? `\n${failures.length} FAILED` : '\nall good');
process.exit(failures.length ? 1 : 0);
