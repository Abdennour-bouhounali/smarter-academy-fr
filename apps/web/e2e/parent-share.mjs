// THE RESULT CARD AND THE REFERRAL LINK in the parent's account (carte de décision d'achat, line « Platform »).
// The server is DOUBLED in the browser (Playwright `page.route`), with the shapes of apps/api ParentController::readiness
// and ParentReferralController. Phone only (390×844).
//   E2E_BASE=http://localhost:<port> node apps/web/e2e/parent-share.mjs <outDir>
// Checks: « Inviter une famille » (link, one button, copy, the count only when > 0); the line under « Chapitres » only
// when there is good news; /parent/carte in its two modes; the PNG (1080×1350, not empty) by download AND by the Web
// Share API (files); no card for a child with nothing ready; the door forwards `sa:parrain`.
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';

const BASE = process.env.E2E_BASE || 'http://localhost:5173';
const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : `${tmpdir()}/parent-share`;
mkdirSync(OUT, { recursive: true });
const PHONE = { width: 390, height: 844 };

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
  route.fulfill({ status, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, body: JSON.stringify(body) });

const TITLES = [
  'Nombres et calculs', 'Multiples et diviseurs', 'Puissances et racine carrée', 'Développer et factoriser', 'Résoudre des équations',
  'La notion de fonction', 'Fonctions linéaires et affines', 'Thalès et triangles semblables', 'Trigonométrie', 'Statistiques et probabilités',
  'Vitesses, débits et volumes', 'Transformations', 'Algorithmique',
];
const unitsOf = (states) => states.map((state, i) => ({ code: `u-${i}`, title: TITLES[i], state, weakPoints: [] }));
const summaryOf = (states) => {
  const s = { ready: 0, almost: 0, to_work: 0, not_seen: 0, not_measured: 0, coming: 0 };
  for (const x of states) s[x] += 1;
  return { ...s, total: states.length };
};
const SCENARIOS = {
  progress: {
    states: ['ready', 'ready', 'almost', 'to_work', 'ready', 'almost', 'not_seen', 'ready', 'not_measured', 'not_seen', 'not_seen', 'coming', 'coming'],
    progress: {
      first: { date: '2026-10-05', ready: 1, almost: 1, toWork: 4, notMeasured: 2 },
      last: { date: '2026-12-13', ready: 4, almost: 2, toWork: 1, notMeasured: 1 },
      units: [
        { code: 'u-1', title: TITLES[1], from: 'to_work', to: 'ready' },
        { code: 'u-4', title: TITLES[4], from: 'almost', to: 'ready' },
      ],
    },
  },
  today: { states: ['ready', 'almost', 'to_work', 'ready', 'not_seen', 'almost', 'not_seen', 'ready', 'not_seen', 'not_seen', 'coming', 'coming', 'coming'], progress: null },
  nothing: { states: ['to_work', 'to_work', 'not_measured', 'not_seen', 'not_seen', 'not_seen', 'not_seen', 'not_seen', 'not_seen', 'not_seen', 'coming', 'coming', 'coming'], progress: null },
};

async function open(browser, { scenario = 'progress', count = 2, signedIn = true, share = false } = {}) {
  const ctx = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 2, acceptDownloads: true, locale: 'fr-FR', timezoneId: 'Europe/Paris' });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  const calls = [];
  await ctx.addInitScript(
    ({ signedIn: s, share: sh }) => {
      try {
        if (s) localStorage.setItem('token', 'qa-fake-token');
        sessionStorage.setItem('sa:parrain', 'K7MPQ2XA');
      } catch {
        /* noop */
      }
      if (sh) {
        window.__shared = [];
        navigator.canShare = (d) => Boolean(d?.files?.length);
        navigator.share = async (d) => {
          const files = await Promise.all(
            (d.files || []).map(async (f) => ({ name: f.name, type: f.type, bytes: Array.from(new Uint8Array(await f.arrayBuffer())) })),
          );
          window.__shared.push({ text: d.text, files });
        };
      }
    },
    { signedIn, share },
  );
  const sc = SCENARIOS[scenario];
  await ctx.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname.replace(/^.*\/api\/v1/, '');
    let body = null;
    try {
      body = req.postDataJSON();
    } catch {
      body = null;
    }
    calls.push({ method: req.method(), path, body });
    if (req.method() === 'OPTIONS') return json(route, {});
    if (path === '/auth/me') {
      if (!signedIn) return json(route, { success: false }, 401);
      return json(route, {
        success: true,
        user: { id: 77, name: 'Claire Martin', firstName: 'Claire', lastName: 'Martin', role: 'parent', roles: ['parent'], email: 'claire@example.test', emailVerified: true, email_verified_at: '2026-09-01T00:00:00Z', nameComplete: true },
      });
    }
    if (path === '/auth/sign-in-link') return json(route, { success: true });
    if (path === '/parent/children') return json(route, { success: true, children: [{ id: 5, firstName: 'Lina', grade: '3e', weeklyEmail: true, guardian: true }] });
    if (path === '/parent/referral') return json(route, { success: true, code: 'Q4WJ8NTR', url: 'https://smarter-academy.fr/parents?parrain=Q4WJ8NTR', count, reward: { open: false, friendCents: 0, referrerCents: 0, paid: 0, waitingCents: 0 } });
    if (path.startsWith('/parent/children/5/report')) return json(route, { success: true, report: { time: { activeDays: 3, studySeconds: 5400 }, mastered: { count: 2 } } });
    if (path === '/parent/children/5/readiness')
      return json(route, {
        success: true,
        child: { id: 5, firstName: 'Lina' },
        readiness: { grade: '3e', exam: { date: '2027-06-28', daysLeft: 197 }, summary: summaryOf(sc.states), units: unitsOf(sc.states), next: null, progress: sc.progress },
      });
    return json(route, { success: true, data: [] });
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => consoleErrors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/favicon|fonts|ERR_|Failed to load resource/.test(m.text()) && consoleErrors.push(m.text().slice(0, 200)));
  return { ctx, page, calls };
}

const noSideScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
async function shot(page, name, { full = true } = {}) {
  await page.waitForTimeout(700);
  check(await noSideScroll(page), `${name}: nothing wider than the phone`);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  console.log('shot', `${OUT}/${name}.png`);
}

/** Width, height of a PNG, and whether its pixels are not all one colour (sampled through the browser). */
function pngSize(bytes) {
  const b = Buffer.from(bytes);
  const sig = b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
  return { sig, width: b.readUInt32BE(16), height: b.readUInt32BE(20), length: b.length };
}
async function pngVaried(page, file) {
  const data = `data:image/png;base64,${readFileSync(file).toString('base64')}`;
  return page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const seen = new Set();
    // the name's band and the big number's band must hold ink, not only the sky
    let dark = 0;
    for (let y = 300; y < 1000; y += 7)
      for (let x = 60; x < 1020; x += 7) {
        const [r, gg, b] = g.getImageData(x, y, 1, 1).data;
        seen.add(`${r >> 4},${gg >> 4},${b >> 4}`);
        if (r + gg + b < 200) dark += 1;
      }
    return { colours: seen.size, dark };
  }, data);
}

const browser = await chromium.launch();
try {
  // ── 1. « Compte » : Inviter une famille ──
  {
    const { ctx, page } = await open(browser, { count: 2 });
    await page.goto(`${BASE}/parent/compte`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-invite-family]', { timeout: 60000 });
    check((await page.textContent('[data-invite-link]')).trim() === 'smarter-academy.fr/parents?parrain=Q4WJ8NTR', 'account: her personal link, without https://');
    check((await page.locator('[data-invite-family] button').count()) === 1, 'account: ONE button in the block');
    check((await page.getAttribute('[data-invite-count]', 'data-invite-count')) === '2', 'account: « 2 familles vous ont rejoint »');
    const block = await page.textContent('[data-invite-family]');
    check(!/€|euro|gratuit|offert|récompense/i.test(block), 'account: no amount, no promise');
    await page.locator('[data-invite-family]').scrollIntoViewIfNeeded();
    await shot(page, '01-account-invite');
    await page.click('[data-invite-share]');
    await page.waitForSelector('[data-invite-status]');
    check((await page.getAttribute('[data-invite-status]', 'data-invite-status')) === 'copied', 'account: no share sheet here, the message is copied');
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    check(clip.includes('https://smarter-academy.fr/parents?parrain=Q4WJ8NTR') && clip.startsWith('Bonjour'), 'account: the copied message carries her link');
    await page.locator('[data-invite-family]').screenshot({ path: `${OUT}/02-account-invite-copied.png` });
    await ctx.close();
  }
  {
    const { ctx, page } = await open(browser, { count: 0 });
    await page.goto(`${BASE}/parent/compte`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-invite-family]', { timeout: 60000 });
    check((await page.locator('[data-invite-count]').count()) === 0, 'account: no count line while nobody joined');
    await ctx.close();
  }

  // ── 2. « Chapitres » → the card (Avant → Aujourd'hui), downloaded ──
  {
    const { ctx, page } = await open(browser, { scenario: 'progress' });
    await page.goto(`${BASE}/parent/chapitres`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-card-line-link]', { timeout: 60000 });
    await shot(page, '03-chapters-line');
    await page.click('[data-card-line-link]');
    await page.waitForSelector('[data-result-card="progress"]');
    const sentence = await page.textContent('[data-card-sentence]');
    check(sentence.includes('Lina') && sentence.includes('ni son nom'), 'card: one sentence says what the card shows');
    const cardText = await page.textContent('[data-result-card]');
    check(!cardText.includes('Martin') && !/3e|collège/i.test(cardText.replace('BREVET', '')), 'card: first name only, no family name, no class');
    check(cardText.includes('Q4WJ8NTR'), 'card: her referral link, small');
    check((await page.locator('[data-parent-card] button').count()) === 1, 'card: ONE button');
    await shot(page, '04-card-progress');
    const [download] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click('[data-card-send]')]);
    const file = `${OUT}/card-progress.png`;
    await download.saveAs(file);
    const info = pngSize(readFileSync(file));
    check(info.sig && info.width === 1080 && info.height === 1350, `card PNG: 1080×1350 (${info.width}×${info.height}, ${Math.round(info.length / 1024)} KB)`);
    check(download.suggestedFilename() === 'carte-lina.png', `card PNG: named ${download.suggestedFilename()}`);
    const varied = await pngVaried(page, file);
    check(varied.colours > 20 && varied.dark > 50, `card PNG: not empty — ${varied.colours} colours, ${varied.dark} dark samples (text drawn)`);
    await page.waitForSelector('[data-card-status="downloaded"]');
    check(true, 'card: « dans vos téléchargements » after the download');
    await ctx.close();
  }

  // ── 3. Today only (no progress), shared through the Web Share API with a file ──
  {
    const { ctx, page } = await open(browser, { scenario: 'today', share: true });
    await page.goto(`${BASE}/parent/carte`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-result-card="today"]', { timeout: 60000 });
    await shot(page, '05-card-today');
    await page.click('[data-card-send]');
    await page.waitForSelector('[data-card-status="shared"]', { timeout: 30000 });
    const shared = await page.evaluate(() => window.__shared);
    const f = shared?.[0]?.files?.[0];
    check(f && f.type === 'image/png' && f.name === 'carte-lina.png', 'share: the system share sheet gets ONE png file');
    if (f) {
      const file = `${OUT}/card-today.png`;
      writeFileSync(file, Buffer.from(f.bytes));
      const info = pngSize(f.bytes);
      check(info.width === 1080 && info.height === 1350, `shared PNG: 1080×1350 (${Math.round(info.length / 1024)} KB)`);
      const varied = await pngVaried(page, file);
      check(varied.colours > 20 && varied.dark > 50, `shared PNG: not empty — ${varied.colours} colours, ${varied.dark} dark`);
    }
    check((shared?.[0]?.text || '').includes('parrain=Q4WJ8NTR'), 'share: the text carries her link');
    await ctx.close();
  }

  // ── 4. Nothing to be proud of yet: no line, no card ──
  {
    const { ctx, page } = await open(browser, { scenario: 'nothing' });
    await page.goto(`${BASE}/parent/chapitres`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-parent-chapters]', { timeout: 60000 });
    await page.waitForTimeout(500);
    check((await page.locator('[data-card-line-link]').count()) === 0, 'chapters: no card line when nothing is ready or almost');
    await page.goto(`${BASE}/parent/carte`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-card-none]', { timeout: 60000 });
    check((await page.locator('[data-result-card]').count()) === 0, 'card page: no card, a kind sentence');
    await shot(page, '06-card-not-yet', { full: false });
    await ctx.close();
  }

  // ── 5. The door forwards the stored « parrain » ──
  {
    const { ctx, page, calls } = await open(browser, { signedIn: false });
    await page.goto(`${BASE}/parent/entrer`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#parent-email', { timeout: 60000 });
    await page.fill('#parent-email', 'sami@example.test');
    await page.click('button[type="submit"]');
    await page.waitForSelector('#parent-email', { state: 'detached', timeout: 15000 });
    const req = calls.find((c) => c.path === '/auth/sign-in-link');
    check(req?.body?.parrain === 'K7MPQ2XA', `door: the sign-in request carries parrain (${req?.body?.parrain})`);
    await ctx.close();
  }
} finally {
  await browser.close();
}

check(consoleErrors.length === 0, `no console error${consoleErrors.length ? ' — ' + consoleErrors.slice(0, 3).join(' | ') : ''}`);
console.log(`\n${oks} ok, ${fails.length} failed`);
if (fails.length) {
  console.log(fails.map((f) => ` - ${f}`).join('\n'));
  process.exit(1);
}
