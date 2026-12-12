// THE WALK OF « La course d'orientation » (`orienteering-race`, lesson `thales-configuration-papillon`): played on a
// running vite of this tree, the API doubled in the browser (lib/walk.mjs). Every screen is checked (nothing scrolls or
// is cut, no text under 12 px, no raw formula). The rules of GAME_WORLD.md §0 every 2D lesson keeps: Zéro's card covers
// no control; no voice is cut; a wrong answer is never followed by the right one shown; the map as a teacher (every
// stop) and as a student (the stops reached); the stage start, the check-up's parcel run and the ride (pure play) are
// kit2d's (Ligne Express's).
// EVERY GESTURE IS WALKED WITH THE REAL MOUSE AT LEAST ONCE (`mouseDrag`, page.mouse): the tracing paper turned about
// its pin (a quarter turn first, which leaves A on no alley); the sides of the paper clicked and their parts typed (an
// inverted one first); tags carried onto balises (the wrong alley, the wrong balise first); Timéo's denominators swapped;
// length tags laid on their partners (the one in front, one that does not start at the oak, one across the oak first);
// the start tape slid through the oak to both sides; balises clicked (one of the other alley first); the measuring wheel
// pushed along an alley (and clicked, for a mouse-only student); lengths typed (across the well, inverted first).
//   E2E_BASE=http://localhost:5173 node apps/web/e2e/orienteering-race.mjs <outDir>   [CO_FROM=<place>] [CO_NOVOICE=1]
import { createWalk, lessonUrl } from './lib/walk.mjs';

const LESSON = 'thales-configuration-papillon';
const CHAPTER = 'espace_geometrie';
const w = createWalk('orienteering-race');

const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];

await w.run(async () => {
  const { page } = await w.student({ uid: 9640, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
  const until = (fn, arg, timeout = 30000) => page.waitForFunction(fn, arg, { timeout });
  const sayText = () => page.locator('[data-k2-say-text]').innerText();
  await page.evaluate(() => {
    window.__coLong = { seen: 0, long: new Set() };
    const measure = () => {
      const t = document.querySelector('[data-k2-say-text]');
      if (!t?.offsetParent || !t.textContent.trim()) return;
      if (document.querySelector('[data-k2-card="hook"]')?.offsetParent) return;
      if (t.textContent.startsWith('Les colis roulent avec toi')) return;
      const lines = Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight));
      window.__coLong.seen += 1;
      if (lines > 4) window.__coLong.long.add(`${lines} lines « ${t.textContent.trim()} »`);
    };
    new MutationObserver(() => requestAnimationFrame(measure)).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
  const noCover = async (where) => {
    const hit = await page.evaluate(() => {
      const say = document.querySelector('[data-k2-say]');
      if (!say?.classList.contains('is-on')) return [];
      const s = say.getBoundingClientRect();
      return [...document.querySelectorAll('.k2-dock button, .k2-dock input, .k2-copy button, .k2-copy input')]
        .filter((n) => n.offsetParent && !n.hidden)
        .map((n) => n.getBoundingClientRect())
        .filter((r) => r.width && !(r.right <= s.left || r.left >= s.right || r.bottom <= s.top || r.top >= s.bottom))
        .map((r) => `${Math.round(r.left)},${Math.round(r.top)}`);
    });
    w.check(hit.length === 0, `${where}: Zéro's card covers no control${hit.length ? ` (${hit.join(' ')})` : ''}`);
  };
  const noCut = async (where) => {
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      !v?.cuts?.length,
      `${where}: no sentence of the voice was cut${v?.cuts?.length ? ` (${v.cuts.join(', ')})` : ''}`,
    );
  };
  /** A REAL drag through the points `path` (screen), in steps. */
  const mousePath = async (path) => {
    await page.mouse.move(path[0][0], path[0][1]);
    await page.mouse.down();
    for (const p of path.slice(1)) await page.mouse.move(p[0], p[1], { steps: 6 });
    await page.mouse.up();
  };
  const textLights = async (where) => {
    await until(() => window.__k2.voice()?.state === 'speaking', null, 15000);
    await until(() => window.__k2.voice().now !== null, null, 8000);
    const word1 = (await page.evaluate(() => window.__k2.voice())).now;
    const lit = await page.evaluate(() => Boolean(document.querySelector('[data-k2-read] .k2-w.is-now')));
    await page.waitForTimeout(900);
    const word2 = (await page.evaluate(() => window.__k2.voice())).now;
    w.check(
      lit && word1 && word2 && word1 !== word2,
      `${where}: its words light up one by one (« ${word1} » then « ${word2} »)`,
    );
  };
  const parcelRun = async (where, endSel) => {
    let n = 0;
    for (;;) {
      const at = await page
        .waitForFunction(
          (sel) => {
            if (document.querySelector(sel)) return 'end';
            const all = [...document.querySelectorAll('[data-k2-parcel]')];
            return window.__k2.right() >= 0 && all.length >= 2 && all.every((p) => p.classList.contains('is-ready'))
              ? 'choose'
              : null;
          },
          endSel,
          { timeout: 90000 },
        )
        .then((h) => h.jsonValue());
      if (at === 'end') break;
      const r = await page.evaluate(() => window.__k2.right());
      if (n === 0) {
        const wrong = r === 0 ? 1 : 0;
        await page.locator(`[data-k2-parcel="${wrong}"]`).click({ force: true });
        await until((i) => document.querySelector(`[data-k2-parcel="${i}"]`)?.classList.contains('is-wrong'), wrong);
        w.check(
          !(await page.locator(`[data-k2-parcel="${r}"]`).getAttribute('class')).includes('is-right'),
          `${where}: after a wrong parcel, the right one is not marked`,
        );
      }
      await page.locator(`[data-k2-parcel="${r}"]`).click({ force: true });
      await until((i) => window.__k2.right() !== i, r, 20000);
      n += 1;
    }
    w.check(n >= 1, `${where}: ${n} questions caught on parcels`);
  };

  const FROM = process.env.CO_FROM ?? '';
  const NOVOICE = Boolean(process.env.CO_NOVOICE);
  const ORDER = ['', 'kiosque', 'chene', 'prairie', 'rush', 'teacher'];
  const from = (id) => ORDER.indexOf(FROM) <= ORDER.indexOf(id);
  const btn = async (id) => {
    const b = page.locator(`[data-k2-btn="${id}"]:not([disabled])`).first();
    await b.waitFor({ timeout: 90000 });
    await b.click();
  };
  const answer = async (id, v) => {
    const f = page.locator(`[data-k2-input="${id}"]:not([disabled])`).first();
    await f.waitFor({ timeout: 90000 });
    await f.fill(String(v), { timeout: 8000 }).catch(async (err) => {
      const html = await page.evaluate(
        (id) =>
          [...document.querySelectorAll(`[data-k2-input="${id}"]`)]
            .map((n) => `${n.outerHTML} inert:${Boolean(n.closest('[inert]'))}`)
            .join(' | ') +
          ` scene:${window.__k2?.scene()} dock:${(document.querySelector('.k2-dock')?.innerHTML ?? 'none').slice(0, 700)}`,
        id,
      );
      throw new Error(`${err.message.split('\n')[0]} — ${html}`);
    });
    await btn(`${id}-ok`);
  };
  const reason = async (id, wrongFirst = false) => {
    await page.waitForSelector(`[data-k2-reasons="${id}"]`, { timeout: 90000 });
    if (wrongFirst) {
      await page.evaluate((id) => {
        const box = document.querySelector(`[data-k2-reasons="${id}"]`);
        [...box.querySelectorAll('button')].find((b) => b !== box.k2Right).click();
      }, id);
      await page.waitForTimeout(400);
      const cls = await page.evaluate(
        (id) => document.querySelector(`[data-k2-reasons="${id}"]`).k2Right.className,
        id,
      );
      w.check(!/is-right/.test(cls), `${id}: after a wrong reason, the right one is not marked`);
      await w.shot(page, `r-${id}-wrong`);
    }
    await page.evaluate((id) => document.querySelector(`[data-k2-reasons="${id}"]`).k2Right.click(), id);
  };
  const state = () => page.evaluate(() => document.querySelector('[data-k2-place]')?.coState?.() ?? null);
  const placeState = (fn, arg, timeout = 30000) =>
    page
      .waitForFunction(
        ([src, a]) => {
          const s = document.querySelector('[data-k2-place]')?.coState?.();
          // eslint-disable-next-line no-new-func
          return s ? new Function('s', 'a', `return (${src})(s, a)`)(s, a) : false;
        },
        [String(fn), arg],
        { timeout },
      )
      .catch(async (err) => {
        const s = await state();
        throw new Error(
          `${err.message} — waiting for ${String(fn)}; state ${JSON.stringify(s)}; Zéro « ${await sayText()} »`,
        );
      });
  /** A point of the place's viewBox → the screen. */
  const pt = (X, Y) =>
    page.evaluate(
      ([X, Y]) => {
        const svg = document.querySelector('[data-k2-place] [data-k2-svg]');
        const p = svg.createSVGPoint();
        p.x = X;
        p.y = Y;
        const q = p.matrixTransform(svg.getScreenCTM());
        return [q.x, q.y];
      },
      [X, Y],
    );
  const drag = async (a, b) => mousePath([await pt(...a), await pt(...b)]);
  const clickAt = async (a) => page.mouse.click(...(await pt(...a)));
  const said = async (re, what) => {
    await page.waitForTimeout(350);
    const text = await sayText();
    w.check(re.test(text), `${what} (« ${text.slice(0, 90)} »)`);
    return text;
  };
  const dark = async (where) => {
    const bad = await page.evaluate(() => {
      const lum = (c) => {
        const m = c.match(/[\d.]+/g)?.map(Number);
        if (!m || (m.length > 3 && m[3] < 0.5)) return 1;
        return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255;
      };
      return [...document.querySelectorAll('.k2-dock, .co-q, .k2-q, .k2-copy, .co-plate')]
        .filter((n) => n.offsetParent && lum(getComputedStyle(n).backgroundColor) < 0.5)
        .map((n) => n.className);
    });
    w.check(
      bad.length === 0,
      `${where}: the console and its cards are light${bad.length ? ` (${bad.join(' | ')})` : ''}`,
    );
  };
  const zeroSize = async (where) => {
    const r = await page.evaluate(() => {
      const z = document.querySelector('[data-k2-place] [data-co-zero]')?.getBoundingClientRect().height ?? 0;
      const p = document.querySelector('[data-k2-place] [data-co-person]')?.getBoundingClientRect().height ?? 0;
      return [z, p];
    });
    w.check(
      r[0] > 0 && r[1] > 0 && r[0] / r[1] > 0.7,
      `${where}: Zéro at his size (${Math.round(r[0])} px, a person ${Math.round(r[1])} px)`,
    );
  };
  const ride = async (to) => {
    await until(() => window.__k2.scene() === 'ride', null, 90000);
    w.check(
      (await page.locator('[data-k2-ride-calc], [data-k2-input^="ride"]').count()) === 0,
      `ride to ${to}: pure play, no calculation on the road`,
    );
    if (to === 'kiosque') {
      await page.waitForTimeout(2500);
      await w.shot(page, '10-ride');
    }
    await page.evaluate(() => window.__k2.boost(4));
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 120000);
    if (to !== 'rush') await until((id) => window.__k2.scene() === id, to, 60000);
  };
  const copy = async (where, shotName, windows = 1) => {
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    const right = await page.evaluate(() => window.__k2.holes());
    w.check(right.length >= 3, `${where}: the copy has holes to fill (${right.length}: ${right.join(' | ')})`);
    const fill = async (wrong) => {
      const inputs = page.locator('[data-k2-copy] input[data-k2-hole]');
      let k = 0;
      let p = 0;
      for (const r of right) {
        if (/^-?[\d,.]+$/.test(r)) {
          await inputs.nth(k).fill(wrong && k === 0 ? String(Number(r.replace(',', '.')) + 1).replace('.', ',') : r);
          k += 1;
        } else {
          await page
            .locator('[data-k2-copy] .k2-pick')
            .nth(p)
            .locator(`[data-k2-word="${r.replace(/"/g, '\\"')}"]`)
            .click();
          p += 1;
        }
      }
    };
    await fill(true);
    await btn('copy-check');
    await page.waitForTimeout(300);
    const first = page.locator('[data-k2-copy] input[data-k2-hole]').first();
    if (await first.count())
      w.check(
        (await first.evaluate((n) => n.classList.contains('is-no'))) &&
          (await first.inputValue()) !== right.find((r) => /^-?[\d,.]+$/.test(r)),
        `${where}: a wrong hole is marked and keeps HIS number`,
      );
    await w.shot(page, shotName);
    await noCover(`${where} copy`);
    await dark(`${where} copy`);
    await fill(false);
    await btn('copy-check');
    for (let k = 0; k < windows; k += 1) {
      await page.waitForSelector('[data-k2-btn="understood"]', { timeout: 60000 });
      await page.waitForTimeout(700);
      await w.shot(page, `${shotName}-window${k || ''}`);
      await btn('understood');
      await page.waitForTimeout(500);
    }
  };

  await until(() => window.__k2?.scene());
  if (!FROM) {
    await w.shot(page, '01-intro');
    await noCover('intro');
    await page.evaluate(() => window.__k2.map(false));
    const studentOpen = await page.locator('[data-k2-map-stop]:not([disabled])').count();
    await w.shot(page, '02-map-student');
    await page.locator('[data-k2-map-close]').click();
    await page.evaluate(() => window.__k2.map(true));
    const teacherOpen = await page.locator('[data-k2-map-stop]:not([disabled])').count();
    await w.shot(page, '03-map-teacher');
    w.check(
      teacherOpen > studentOpen,
      `the map: a teacher opens every stop (${teacherOpen}), a student those reached (${studentOpen})`,
    );
    await page.locator('[data-k2-map-close]').click();
    await btn('start');
    await page.waitForSelector('[data-k2-card="hook"]', { timeout: 30000 });
    if (!NOVOICE) await textLights('the opening question');
    const hookText = await page.locator('[data-k2-card="hook"] svg').first().textContent();
    w.check(
      ['51', '48', '85'].every((n) => hookText.includes(n)) && !hookText.includes('80'),
      'the opening question: the wood’s map with 51, 48, 85, not EF',
    );
    await w.shot(page, '05-hook');
    await dark('the opening question');
    await btn('hook-nsp');
    await until(() => document.querySelector('[data-k2-arrive]')?.textContent, null, 30000);
    await w.shot(page, '05b-stage-start');
    await btn('check-start');
    await parcelRun('check-up', '[data-k2-btn="check-go"]');
    await w.shot(page, '06-check-done');
    await btn('check-go');
    await ride('kiosque');
  } else if (FROM !== 'teacher') await page.evaluate((id) => window.__k2.jump(id), FROM);

  // ── « Le kiosque »: the tracing paper turned, the three parts, bench I, the balises, the hazel path, Timéo ──
  if (from('kiosque')) {
    await until(() => window.__k2.scene() === 'kiosque', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-co-piece="calque"]', { timeout: 90000 });
    await page.waitForTimeout(300);
    await w.shot(page, '11-kiosque');
    await noCover('kiosque');
    await dark('kiosque');
    await zeroSize('kiosque');
    const s0 = await state();
    const O = s0.pin;
    /** The paper grabbed inside its triangle (turned by `from` degrees) and turned by `by` degrees about the pin. */
    const turn = async (fromDeg, by) => {
      const c = [(O[0] + s0.A[0] + s0.B[0]) / 3, (O[1] + s0.A[1] + s0.B[1]) / 3];
      const r = Math.hypot(c[0] - O[0], c[1] - O[1]);
      const a0 = Math.atan2(c[1] - O[1], c[0] - O[0]) + (fromDeg * Math.PI) / 180;
      const path = [];
      for (let i = 0; i <= 10; i += 1) {
        const a = a0 + ((by * Math.PI) / 180) * (i / 10);
        path.push(await pt(O[0] + Math.cos(a) * r, O[1] + Math.sin(a) * r));
      }
      await mousePath(path);
    };
    await turn(0, 90);
    await said(/aucune allée/, 'kiosque: a quarter turn leaves A on no alley');
    await placeState((s) => Math.abs(s.a) > 60 && !s.landed);
    await w.shot(page, '12-kiosque-quarter');
    await turn(90, 90);
    await placeState((s) => s.landed, null, 10000);
    await w.shot(page, '13-kiosque-landed');
    // the three parts: a side of the paper clicked, its part typed (inverted first)
    await page.waitForSelector('[data-k2-place] [data-co-pair="a"]', { state: 'attached', timeout: 60000 });
    /** A side of the paper clicked with the mouse, once the console asks for a pair. */
    const pair = async (id) => {
      await until(() => /Touche une paire/.test(document.querySelector('.k2-dock')?.textContent ?? ''));
      const r = await page.evaluate(
        (id) => document.querySelector(`[data-k2-place] [data-co-pair="${id}"]`).getBoundingClientRect().toJSON(),
        id,
      );
      await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
    };
    await pair('a');
    await answer('ki-part-a', '2,5');
    const t = await said(/2,5 fois/, 'kiosque: an inverted part is told by HIS number');
    w.check(!/0,4/.test(t), 'kiosque: after a wrong part, the right one (0,4) is not shown');
    await w.shot(page, '14-kiosque-part-wrong');
    await answer('ki-part-a', '0,4');
    await placeState((s) => s.pairs.length === 1);
    await pair('b');
    await answer('ki-part-b', '2/5');
    await placeState((s) => s.pairs.length === 2);
    await pair('ab');
    await answer('ki-part-ab', '0,40');
    await placeState((s) => s.pairs.length === 3);
    await page.waitForTimeout(400);
    await w.shot(page, '15-kiosque-three');
    await reason('ki-dire1', true);
    await reason('ki-dire2');
    // PRÉVOIR: a wrong part first (a new crossing comes), then the right one
    await page.waitForSelector('[data-k2-input="ki-pred-0"]', { timeout: 90000 });
    await w.shot(page, '16-kiosque-bench');
    await answer('ki-pred-0', '0,9');
    await placeState((s) => s.bench?.shown, null, 10000);
    await w.shot(page, '16b-kiosque-bench-turned');
    await page.waitForSelector('[data-k2-input="ki-pred-1"]', { timeout: 30000 });
    const b1 = (await state()).bench;
    await answer('ki-pred-1', b1.ask === 'L' ? `${b1.IL}/${b1.IQ}` : `${b1.IK}/${b1.IP}`);
    // VARIER: the 6e's tags
    await placeState((s) => s.view === 'balises', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-co-piece="tag-E"]', { timeout: 30000 });
    await w.shot(page, '17-kiosque-balises');
    const bal = (await state()).balises;
    await drag([110, 180], bal['b-far']);
    await said(/pas sur l’allée de/, 'kiosque: the tag E on the other alley is refused');
    await page.waitForTimeout(900);
    await drag([110, 180], bal['a-near']);
    await said(/0,75/, 'kiosque: a balise of another ratio is told by its ratio');
    await page.waitForTimeout(900);
    await drag([110, 180], bal['a-far']);
    await placeState((s) => s.tags.E);
    await drag([110, 240], bal['b-far']);
    await placeState((s) => s.tags.F);
    await w.shot(page, '18-kiosque-balises-done');
    await reason('ki-hazel', true);
    await reason('ki-timeo', true);
    await placeState((s) => s.timeo?.live, null, 30000);
    await w.shot(page, '19-kiosque-timeo');
    await drag([490, 380], [370, 380]);
    await placeState((s) => s.timeo?.fixed);
    await copy('kiosque', '20-kiosque-copy');
    if (!NOVOICE) await noCut('kiosque');
  }

  // ── « Le vieux chêne »: tags on their partners, the 6e's start, the tape through the oak, the balises, the elbow ──
  if (from('chene')) {
    if (FROM !== 'chene') await ride('chene');
    await until(() => window.__k2.scene() === 'chene', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-co-piece="tag-OM"]', { timeout: 90000 });
    await page.waitForTimeout(300);
    await w.shot(page, '21-chene');
    await noCover('chene');
    await zeroSize('chene');
    const tag = (i) => [101, 202 + i * 62];
    let s = await state();
    await drag(tag(0), s.targets.OF);
    await said(/allée des chênes/, 'chene: OM on the length in front is told');
    await page.waitForTimeout(900);
    await drag(tag(0), s.targets.ME);
    await said(/ne part pas du chêne/, 'chene: OM on ME — ME does not start at the oak');
    await page.waitForTimeout(900);
    await drag(tag(0), s.targets.OE);
    await placeState((x) => x.posed.OM === 'OE');
    await drag(tag(1), s.targets.OF);
    await drag(tag(2), s.targets.EF);
    await placeState((x) => Object.keys(x.posed).length === 3);
    await w.shot(page, '22-chene-pairs');
    await placeState((x) => x.view === 'six', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-co-piece="tag-OA"]', { timeout: 60000 });
    s = await state();
    await drag(tag(0), s.targets.AE);
    await said(/traverse le chêne/, 'chene: OA on AE — across the oak');
    await page.waitForTimeout(900);
    await drag(tag(0), s.targets.OE);
    await drag(tag(1), s.targets.OF);
    await drag(tag(2), s.targets.EF);
    await placeState((x) => Object.keys(x.posed).length === 3);
    await w.shot(page, '23-chene-six');
    // the tape slid through the oak, to both sides
    await placeState((x) => x.view === 'slide', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-co-piece="tape"]', { timeout: 60000 });
    s = await state();
    const step = sub(s.line[1], s.line[0]);
    await drag(s.grip, add(s.grip, step, -80));
    await placeState((x) => x.s < 0);
    await w.shot(page, '24-chene-north');
    s = await state();
    await drag(s.grip, add(s.grip, step, 100));
    await placeState((x) => x.sides.n && x.sides.s, null, 10000);
    await w.shot(page, '25-chene-south');
    await reason('ch-dire1', true);
    await reason('ch-dire2', true);
    await answer('ch-pred-0', '0,5');
    await page.waitForTimeout(1200);
    await w.shot(page, '26-chene-pred-miss');
    await answer('ch-pred-1', '0,8');
    await placeState((x) => x.view === 'balises', null, 60000);
    s = await state();
    await until(() => /Touche les deux balises/.test(document.querySelector('.k2-dock')?.textContent ?? ''));
    const flag = (id) => page.locator(`[data-k2-place] [data-co-balise="${id}"]`).first().click({ force: true });
    await flag('A');
    await said(/sur l’allée des chênes/, 'chene: a balise of the other alley is told');
    await flag('B');
    await flag('F');
    await placeState((x) => x.picked.length === 2);
    await w.shot(page, '27-chene-balises');
    await placeState((x) => x.view === 'elbow', null, 60000);
    await w.shot(page, '28-chene-elbow');
    await reason('ch-elbow', true);
    await reason('ch-timeo', true);
    await placeState((x) => x.timeo?.live, null, 30000);
    await w.shot(page, '29-chene-timeo');
    await drag([140, 400], [370, 380]);
    await said(/pas sur la même allée/, 'chene: OF on AE is refused');
    await page.waitForTimeout(900);
    await drag([140, 330], [370, 380]);
    await drag([140, 400], [490, 380]);
    await placeState((x) => Object.keys(x.timeo?.laid ?? {}).length === 2);
    await copy('chene', '30-chene-copy');
    if (!NOVOICE) await noCut('chene');
  }

  // ── « La prairie fermée »: the wheel, EF typed, the thicket, the predictions, OE for 70 m, GK, Timéo ──
  if (from('prairie')) {
    if (FROM !== 'prairie') await ride('prairie');
    await until(() => window.__k2.scene() === 'prairie', null, 60000);
    await page.waitForSelector('[data-k2-place] [data-co-piece="wheel"]', { timeout: 90000 });
    await page.waitForTimeout(300);
    await w.shot(page, '31-prairie');
    await noCover('prairie');
    await zeroSize('prairie');
    let s = await state();
    // pushed by hand from A to E, past the well
    const path = [];
    for (let i = 0; i <= 8; i += 1) path.push(await pt(...add(s.at, sub(s.to, s.at), i / 8)));
    await mousePath(path);
    await placeState((x) => x.read.AE, null, 10000);
    await w.shot(page, '32-prairie-AE');
    // clicked (a mouse-only student): it rolls by itself
    await placeState((x) => x.wheel?.live && x.wheel.t === 0, null, 30000);
    s = await state();
    await clickAt(s.at);
    await placeState((x) => x.read.BF, null, 10000);
    await placeState((x) => x.wheel?.live && x.wheel.t === 0, null, 30000);
    s = await state();
    await drag(s.at, s.to);
    await placeState((x) => x.read.AB, null, 10000);
    await answer('pr-leg', 90);
    const t = await said(/dépassé la balise/, 'prairie: 90 (AE in the ratio) rolls past F');
    w.check(!/\b50\b/.test(t), 'prairie: after a wrong length, the right one (50) is not shown');
    await page.waitForTimeout(1200);
    await w.shot(page, '33-prairie-past');
    await answer('pr-leg', 50);
    await page.waitForTimeout(1300);
    await w.shot(page, '34-prairie-on-F');
    await placeState((x) => x.view === 'side' && x.wheel?.live, null, 60000);
    s = await state();
    await clickAt(s.at);
    await answer('pr-thicket', 15);
    await said(/avant la balise/, 'prairie: 15 (inverted) stops short of Q');
    await answer('pr-thicket', 60);
    await page.waitForTimeout(1300);
    await w.shot(page, '35-prairie-thicket');
    await reason('pr-dire1', true);
    await reason('pr-dire2', true);
    await btn('pr-eye-0-long');
    await answer('pr-pred-0', 30);
    await page.waitForTimeout(600);
    await w.shot(page, '36-prairie-pred-miss');
    await btn('pr-eye-1-long');
    await answer('pr-pred-1', 35);
    await answer('pr-rev', 100);
    await said(/pas 70/, 'prairie: OE = 100 gives another length');
    await answer('pr-rev', 119);
    await answer('pr-trap', 40);
    await said(/avant/, 'prairie: 40 is only OK');
    await w.shot(page, '37-prairie-trap');
    await answer('pr-trap', 64);
    await reason('pr-timeo', true);
    await placeState((x) => x.timeo?.live, null, 30000);
    await w.shot(page, '38-prairie-timeo');
    await drag([470, 316], [470, 392]);
    await placeState((x) => x.timeo?.fixed);
    await copy('prairie', '39-prairie-copy');
    if (!NOVOICE) await noCut('prairie');
  }

  if (from('rush')) {
    if (FROM !== 'rush') await ride('rush');
    await btn('rush-start');
    await parcelRun('the last round', '[data-k2-reasons="rush-sort-0"]');
    await w.shot(page, '60-rush-sort');
    for (let k = 0; k < 4; k += 1) await reason(`rush-sort-${k}`);
    await page.waitForSelector('[data-k2-copy]', { timeout: 120000 });
    await w.shot(page, '60b-rush-problem');
    await noCover('the last round, the problem');
    await copy('the last round', '61-rush-copy', 0);
    await until(() => window.__k2.scene() === 'end', null, 60000);
    if (!FROM) {
      w.check(await page.locator('[data-k2-end-pair]').count(), 'the end: the opening answer beside the proved one');
      w.check(
        /10 m/.test(await page.locator('[data-k2-end-pair]').innerText()),
        'the end: what he proved (10 m are missing)',
      );
    }
    await w.shot(page, '62-end');
    const keys = !FROM || FROM === 'kiosque' ? await page.locator('[data-k2-end-key]').count() : 0;
    for (let k = 0; k < keys; k += 1) {
      await page.locator('[data-k2-end-key]').nth(k).click();
      await page.waitForSelector('[data-co-lab-x]', { timeout: 15000 });
      const kind = await page.locator('[data-co-lab]').getAttribute('data-co-lab');
      w.check(kind === ['calque', 'ruban', 'roue'][k], `the bench ${k + 1} is « ${kind} »`);
      await w.shot(page, `63-fiche-lab-${k}`);
      const out = () => page.locator('[data-co-lab-out]').innerText();
      const before = await out();
      if (kind === 'calque') await page.locator('[data-kb-scene] [data-press="turn"]').first().click();
      const grip = await page.locator('[data-kb-scene] [data-drag]').first().boundingBox();
      const [gx, gy] = [grip.x + grip.width / 2, grip.y + grip.height / 2];
      await page.mouse.move(gx, gy);
      await page.mouse.down();
      await page.mouse.move(gx - 60, gy - 50, { steps: 8 });
      await page.mouse.up();
      await page.waitForTimeout(250);
      w.check((await out()) !== before, `the bench ${k + 1}: the scene answers his hand`);
      await w.shot(page, `64-fiche-lab-${k}-moved`);
      const trap = page.locator('[data-kb-case]', { hasText: 'piège' });
      if (await trap.count()) {
        await trap.first().click();
        await page.waitForTimeout(200);
        w.check(
          (await page.locator('.kb[data-tone]').getAttribute('data-tone')) === 'no',
          `the bench ${k + 1}: the trap shown`,
        );
        await w.shot(page, `65-fiche-lab-${k}-trap`);
      }
      await page.locator('[data-co-lab-x]').fill('');
      w.check(/Il faut un nombre/.test(await out()), `the bench ${k + 1}: an empty field says what it wants`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    if (!FROM || FROM === 'kiosque')
      w.check(keys === 3, `the end: the three windows open with their live lab (${keys})`);
  }

  if (FROM !== 'teacher' && !NOVOICE) {
    await noCut('the whole lesson');
    const v = await page.evaluate(() => window.__k2.voice());
    w.check(
      v.unread.length === 0,
      `voice: every line said had its text on screen to light up (${v.unread.join(' ') || 'all'})`,
    );
    w.check(v.stale.length === 0, `voice: no stale clip (${v.stale.join(' ') || 'none'})`);
    console.log(`voice: ${v.misses.length} card texts without a line${v.misses.map((t) => `\n  « ${t} »`).join('')}`);
  }

  {
    const card = await page.evaluate(() => ({ seen: window.__coLong.seen, long: [...window.__coLong.long] }));
    w.check(
      card.long.length === 0,
      `Zéro's card never took more than four lines (${card.seen} measures)${card.long.map((t) => `\n  ${t}`).join('')}`,
    );
  }

  // ── a TEACHER opens each stage straight from the map ──
  {
    const { page: tp } = await w.teacher({ uid: 9641, lessonId: LESSON, url: `${lessonUrl(CHAPTER, LESSON)}?monde=1` });
    await tp.waitForFunction(() => window.__k2?.scene(), null, { timeout: 30000 });
    for (const id of ['kiosque', 'chene', 'prairie']) {
      await tp.locator('[data-k2-map]').click();
      await tp.waitForSelector(`[data-k2-map-stop="${id}"]`);
      const open = await tp.locator(`[data-k2-map-stop="${id}"]:not([disabled])`).count();
      if (id === 'kiosque') await w.shot(tp, '70-teacher-map');
      w.check(open === 1, `teacher: the stop « ${id} » is open on his map from the start`);
      if (!open) {
        await tp.locator('[data-k2-map-close]').click();
        continue;
      }
      await tp.locator(`[data-k2-map-stop="${id}"]`).click();
      await tp.waitForFunction((id) => window.__k2.scene() === id, id, { timeout: 30000 });
      await tp.waitForSelector('[data-k2-place] [data-co-layer="things"]', { state: 'attached', timeout: 30000 });
      await tp.waitForTimeout(1500);
      await w.shot(tp, `71-teacher-${id}`);
    }
  }

  // a lesson has ONE world: the word of a former world opens NO world — the lesson's home
  {
    await page.goto(`${lessonUrl(CHAPTER, LESSON)}?monde=archipel`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const there = await page.evaluate(() => ({
      world: Boolean(window.__k2) || Boolean(document.querySelector('[data-gameworld]')),
      body: document.body.innerText.length,
    }));
    w.check(!there.world && there.body > 0, '?monde=archipel opens no former world: the lesson’s home');
  }
});
