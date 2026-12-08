/**
 * The walk of lesson `notion-de-fonction` in « La galerie des nombres ». Since the prototype « La halte s’ouvre »
 * (owner, 2026-12-03: « use A and Some from C »), its three stops k1 k2 k3 open « L’atelier des machines » itself in
 * MISSION mode (`world/yard.js › MISSIONS`, `lessonlab/workbench/machineMission.js`, `numberGallery/missionHost.jsx`)
 * instead of the gallery's kiosk. Each function plays its stop BY HAND through the atelier's `data-lab-*` hooks —
 * real drags of the tickets, tokens, expressions and words, real clicks on « Lancer », « Nouvelle commande »,
 * « Sceller ma règle », « Reconstruis », the module steppers and the x stepper — the four moments (Prédis, Lance,
 * Écris ta règle, Scelle), a WRONG prediction first and a WRONG rule first, with the checks of the owner's rules: his
 * choice stays beside what came out, nothing red, never « faux », a failed seal never shows the right machine.
 * The values are recomputed HERE from the atelier's situations (the walk runs in Node and imports nothing of the app).
 * NOT RUN YET (written without a dev server).
 */

/** The atelier's situations met by the three stops (`machineAtelier.js › SITUATIONS`): ×a then +b. */
const F = {
  menus: (x) => 4 * x + 3, // 4 € a menu, 3 € of delivery
  taxi: (x) => 1.5 * x + 4, // 1,50 € a km, 4 € to start
  bowling: (x) => 6 * x + 2, // 6 € a game, 2 € of shoes
  parking: (x) => 2 * x + 1, // 2 € an hour, 1 € the ticket
  savings: (x) => 10 * x + 40, // 10 € a week, 40 € at the start
  phone: (x) => 2 * x + 10, // 2 € a gigabyte, 10 € the plan
};
/** The rule of each stop (`yard.js › MISSIONS[i].rule`). */
const RULE = { k1: 'times:6|plus:2', k2: 'bowling', k3: 'menus' };

const MS = '#il-mission';
const R = `${MS} [data-lab-mission]`;
const pause = (page, ms = 90) => page.waitForTimeout(ms);
const same = (a, b) => Math.abs(Number(a) - Number(b)) < 1e-9;
/** The mission's root dataset (`machineMission.js › missionData` and the atelier's `labData`). */
const ds = (page) => page.$eval(R, (r) => ({ ...r.dataset }));
const band = (page) => page.$eval(`${MS} [data-lab-band-say]`, (e) => e.textContent);
const tap = async (page, sel) => {
  await page.click(`${MS} ${sel}`);
  await pause(page, 160);
};

/** The mission is up (the import is dynamic, the atelier slides in). */
const opened = async ({ page, w, until, shot }, id) => {
  await until((s) => document.querySelector(`#il-mission [data-lab-mission="${s}"]`), id, 20000);
  await until(() => document.querySelector('.ng-root.ng-mission-full'), null, 5000);
  const d = await ds(page);
  w.check(d.labMoment === 'predict' && d.labMiss === '0', `${id}: the stop opens on « Prédis » (${d.labMoment})`);
  const pills = await page.$$eval(`${MS} [data-lab-moment-pill]`, (l) => l.map((e) => e.dataset.labMomentPill));
  w.check(pills.join() === 'predict,run,rule,seal', `${id}: Zéro’s band shows the four moments (${pills})`);
  w.check(
    (await page.$$(`${MS} .lk-rail, ${MS} [data-lab-tab], ${MS} [data-lab-chip^="mode:"]`)).length === 0,
    `${id}: no wall of situations, no tabs`,
  );
  const top = await page.$eval(`${MS} [data-lab-formula]`, (e) => {
    const r = e.getBoundingClientRect();
    const p = e.closest('.lk-root').getBoundingClientRect();
    return { mid: Math.abs(r.left + r.width / 2 - (p.left + p.width / 2)), top: r.top - p.top };
  });
  w.check(top.mid < 40 && top.top < 60, `${id}: the formula line is on top, centred (${JSON.stringify(top)})`);
  await shot(`${id}: the stop opens`);
};

/** Nothing of the mission is painted red (owner: never a red verdict). */
const noRed = async (page, w, label) => {
  const red = await page.evaluate((sel) => {
    const isRed = (c) => {
      const m = c.match(/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/);
      return m && Number(m[4] ?? 1) > 0.3 && m[1] > 180 && m[2] < 90 && m[3] < 90;
    };
    const out = [];
    for (const e of document.querySelectorAll(`${sel} *`)) {
      const cs = getComputedStyle(e);
      if ([cs.color, cs.backgroundColor, cs.borderTopColor].some(isRed)) out.push(String(e.className).slice(0, 40));
    }
    return out.slice(0, 4);
  }, MS);
  w.check(red.length === 0, `${label}: nothing is red${red.length ? ` (${red})` : ''}`);
  w.check(!/faux/i.test(await band(page)), `${label}: Zéro never says « faux »`);
};

/** « Lancer » and the run to its end: the table gets the line. */
const launch = async ({ page, until }) => {
  const before = Number((await ds(page)).labRuns);
  await tap(page, '[data-lab-launch]');
  await until(
    ([n, sel]) => {
      const r = document.querySelector(sel);
      return r && r.dataset.labStage === 'idle' && Number(r.dataset.labRuns) >= n;
    },
    [before, R],
  );
  await pause(page, 300);
};
/** « Sceller ma règle » and the test run: `ok` or `no`. */
const sealIt = async ({ page, until }) => {
  await tap(page, '[data-lab-seal-go]');
  await until((sel) => ['ok', 'no'].includes(document.querySelector(sel)?.dataset.labSeal), R);
  await pause(page, 400);
  return (await ds(page)).labSeal;
};
/** The orders of a stop until « Écris ta règle »; `predict(n)` lays his prediction of order n (0 = the first). */
const orders = async (ctx, id, predict) => {
  const { page, w, shot, until } = ctx;
  for (let n = 0; n < 12; n++) {
    const d = await ds(page);
    if (d.labMoment === 'rule') return;
    if (d.labMoment === 'predict') {
      // the real-life scene draws the number of the order (« 3 menus » → three boxes), the price not yet
      const real = await page.$eval(`${MS} [data-lab-real]`, (e) => ({
        sit: e.dataset.labReal,
        x: e.dataset.labRealX,
        out: e.querySelector('[data-lab-real-out]')?.dataset.labRealOut ?? '',
        drawn: e.querySelectorAll('.mx-sc-item').length,
        tags: e.querySelectorAll('.mx-sc-tag').length,
      }));
      w.check(
        real.sit === d.labSituation && real.x === d.labOrderX && real.out === '' && real.tags === 0,
        `${id} order ${n + 1}: the scene shows ${real.x} ${real.sit}, no price yet (${JSON.stringify(real)})`,
      );
      const right = await predict(n, d);
      // what he laid, read AFTER he laid it: it must still be there once the machine has run
      const laid = (await ds(page)).labHis;
      await launch(ctx);
      const after = await ds(page);
      if (after.labMoment === 'predict') continue; // « find »: a try that did not open the ticket wanted
      w.check(
        after.labMatch === (right ? '1' : '0'),
        `${id} order ${n + 1}: the world says ${right ? 'yes' : 'not this'}`,
      );
      const out = await page.$eval(`${MS} [data-lab-real-out]`, (e) => e.dataset.labRealOut);
      w.check(out !== '', `${id} order ${n + 1}: once run, the scene shows what came out (${out})`);
      if (!right) {
        w.check(after.labHis === laid, `${id} order ${n + 1}: his prediction stays (${laid} → ${after.labHis})`);
        const say = await band(page);
        w.check(
          !/d’abord|ordre inverse|parenthèses|on écrit|×|\+\s?\d/.test(say),
          `${id} order ${n + 1}: Zéro says what was seen, never how the machine computes (${say.slice(0, 90)})`,
        );
        await noRed(page, w, `${id} order ${n + 1}`);
        w.check(Boolean(await page.$(`${MS} [data-lab-next]`)), `${id}: « Nouvelle commande » after the miss`);
        await shot(`${id}: his prediction beside what came out`);
      }
    }
    await until((sel) => document.querySelector(`${sel} [data-lab-next]`), MS);
    const x0 = (await ds(page)).labOrderX;
    await tap(page, '[data-lab-next]');
    const d2 = await ds(page);
    if (n === 0 && d2.labMoment === 'predict')
      w.check(
        d2.labOrderX !== x0 || d2.labSituation !== d.labSituation,
        `${id}: a NEW order is dealt (x = ${d2.labOrderX})`,
      );
  }
  await until((sel) => document.querySelector(sel)?.dataset.labMoment === 'rule', R);
};
/** After a failed seal: both tickets side by side, his rule kept, the right one never shown. */
const failedSeal = async ({ page, w, shot }, id, hisMods) => {
  const pair = await page.evaluate((ms) => {
    const his = document.querySelector(`${ms} [data-lab-seal-his]`)?.dataset.labSealHis;
    const kiosk = document.querySelector(`${ms} [data-lab-seal-kiosk]`)?.dataset.labSealKiosk;
    return { his, kiosk };
  }, MS);
  w.check(
    pair.his != null && pair.kiosk != null && pair.his !== pair.kiosk,
    `${id}: the two tickets side by side (${JSON.stringify(pair)})`,
  );
  const d = await ds(page);
  w.check(d.labMiss !== '0', `${id}: the failed seal counts (${d.labMiss})`);
  if (hisMods) w.check(d.labMods === hisMods, `${id}: his machine stays, the right one is not shown (${d.labMods})`);
  await noRed(page, w, `${id} seal`);
  await shot(`${id}: the seal refused — both tickets`);
  await tap(page, '[data-lab-rebuild]');
  w.check((await ds(page)).labMoment === 'rule', `${id}: « Reconstruis » brings back his rule`);
};
/** The key sealed and named, then the gallery comes back. */
const sealedKey = async ({ page, w, shot }, id) => {
  w.check(Boolean(await page.$(`${MS} [data-lab-key-sealed]`)), `${id}: the key is sealed and named`);
  w.check((await ds(page)).labMoment === 'sealed', `${id}: the moment is « sealed »`);
  await shot(`${id}: the key sealed`);
  await tap(page, '[data-lab-continue]');
};

/** Every word laid on the table sits INSIDE its cell (no clipping) and touches no other word (no overlap). */
const wordsFit = async ({ page, w }, label) => {
  await pause(page, 400); // the words have risen in
  const bad = await page.evaluate((ms) => {
    const out = [];
    const words = [...document.querySelectorAll(`${ms} .mx-cellword`)].map((e) => ({
      e,
      r: e.getBoundingClientRect(),
      c: e.closest('td').getBoundingClientRect(),
    }));
    for (const { e, r, c } of words) {
      if (r.left < c.left - 0.5 || r.right > c.right + 0.5) out.push(`« ${e.textContent} » leaves its cell`);
      if (e.scrollWidth > e.clientWidth + 1) out.push(`« ${e.textContent} » is clipped`);
      if (parseFloat(getComputedStyle(e).fontSize) < 12) out.push(`« ${e.textContent} » under 12 px`);
    }
    words.forEach((a, i) =>
      words.slice(i + 1).forEach((b) => {
        const o = !(a.r.right <= b.r.left || b.r.right <= a.r.left || a.r.bottom <= b.r.top || b.r.bottom <= a.r.top);
        if (o) out.push(`« ${a.e.textContent} » overlaps « ${b.e.textContent} »`);
      }),
    );
    return out;
  }, MS);
  w.check(bad.length === 0, `${label}: every word fits its cell, none overlaps${bad.length ? ` — ${bad}` : ''}`);
};

/** A module's number stepped until the machine reads `want` (`times:6|plus:2`). */
const stepTo = async ({ page, w }, slot, kind, n) => {
  for (let i = 0; i < 40; i++) {
    const mods = (await ds(page)).labMods.split('|');
    const [k, v] = (mods[slot] ?? '').split(':');
    if (k === kind && same(v, n)) return;
    await tap(page, `[data-lab-mod-step="a${slot}${Number(v) < n ? '+' : '-'}"]`);
  }
  w.check(false, `module ${slot + 1}: stepped to ${kind} ${n}`);
};

export default {
  // the lesson's `yard.gatesOnReturn`: on a return the walk must meet the gates of the gap before the stop
  gatesOnReturn: true,
  machines: {
    // —— k1 · la clé de l’image: tickets, the table; the rule rebuilt from the tray ——
    k1: async (ctx) => {
      const { page, w, dragTo } = ctx;
      await opened(ctx, 'k1');
      const views = await page.$$eval(`${MS} [data-lab-view-on]`, (l) => l.map((e) => e.dataset.labViewOn));
      w.check(views.join() === 'table', `k1: only the table is earned yet (${views})`);
      // the real-life picture fills its panel: the drawing's box covers at least half of it (width and height)
      const box = await page.$eval(`${MS} [data-lab-real]`, (p) => {
        const P = p.getBoundingClientRect();
        const A = p.querySelector('[data-lab-real-art] > rect').getBoundingClientRect();
        return { w: A.width / P.width, h: A.height / P.height };
      });
      w.check(box.w >= 0.5 && box.h >= 0.5, `k1: the picture uses at least half of its panel (${JSON.stringify(box)})`);
      await orders(ctx, 'k1', async (n, d) => {
        const right = F[d.labSituation](Number(d.labOrderX));
        const deal = await page.$$eval(`${MS} [data-lab-choice]`, (l) => l.map((e) => Number(e.dataset.labChoice)));
        w.check(
          deal.length === 3 && deal.some((v) => same(v, right)),
          `k1 order ${n + 1}: three tickets, one is ${right}`,
        );
        const v = n === 0 ? deal.find((t) => !same(t, right)) : deal.find((t) => same(t, right));
        await dragTo(`${MS} [data-lab-drag="ticket:${v}"]`, `${MS} [data-lab-zone="his"]`);
        w.check(same((await ds(page)).labHis, v), `k1 order ${n + 1}: his ticket ${v} is laid`);
        return same(v, right);
      });
      // the table keeps its natural size: columns of one width, added from the left — never one stretched column
      const tb = await page.$eval(`${MS} [data-lab-table]`, (t) => ({
        w: t.getBoundingClientRect().width,
        panel: t.parentElement.getBoundingClientRect().width,
        cols: t.rows[0].cells.length - 1,
      }));
      w.check(tb.w < tb.panel * 0.8, `k1: the table has its natural size (${JSON.stringify(tb)})`);
      // Écris ta règle: an empty line, the tray; a wrong machine first (the tray's own numbers: ×2 then +1)
      w.check((await ds(page)).labMods === '', 'k1: the rule starts on an empty line');
      w.check(Boolean(await page.$(`${MS} [data-lab-tray]`)), 'k1: the tray is there to build');
      await dragTo(`${MS} [data-lab-drag="tray:times"]`, `${MS} [data-lab-line="a"] .mx-track`);
      await dragTo(`${MS} [data-lab-drag="tray:plus"]`, `${MS} [data-lab-line="a"] .mx-pipe:last-child`);
      const wrong = (await ds(page)).labMods;
      w.check(/^times:\d+(\.\d+)?\|plus:/.test(wrong), `k1: his machine is built from the tray (${wrong})`);
      if ((await sealIt(ctx)) === 'no') await failedSeal(ctx, 'k1', wrong);
      else w.check(false, `k1: his first machine (${wrong}) was refused by the seal`);
      await stepTo(ctx, 0, 'times', 6);
      await stepTo(ctx, 1, 'plus', 2);
      w.check((await ds(page)).labMods === RULE.k1, `k1: his machine is ${RULE.k1}`);
      w.check((await sealIt(ctx)) === 'ok', 'k1: the world tests his machine on a number not run — same ticket');
      await sealedKey(ctx, 'k1');
    },
    // —— k2 · la clé de l’écran: the screen g(□) = □, then x ↦ … ——
    k2: async (ctx) => {
      const { page, w, dragTo } = ctx;
      await opened(ctx, 'k2');
      const views = await page.$$eval(`${MS} [data-lab-view-on], ${MS} [data-lab-view-screen]`, (l) =>
        l.map((e) => e.dataset.labViewOn ?? 'screen'),
      );
      w.check(views.join() === 'table,screen', `k2: the table and the screen (${views})`);
      w.check(
        Boolean(await page.$(`${MS} [data-lab-view-screen].is-earned`)),
        'k2: the screen, earned here, arrives (animated)',
      );
      w.check((await page.$$(`${MS} [data-lab-run]`)).length > 0, 'k2: his table of k1 is still there (memory)');
      await orders(ctx, 'k2', async (n) => {
        const [a, b] = n === 0 ? ['y', 'x'] : ['x', 'y'];
        await dragTo(`${MS} [data-lab-drag="token:${a}"]`, `${MS} [data-lab-zone="gap:in"]`);
        await dragTo(`${MS} [data-lab-drag="token:${b}"]`, `${MS} [data-lab-zone="gap:out"]`);
        w.check((await ds(page)).labHis === `${a}|${b}`, `k2 order ${n + 1}: his screen reads ${a} → ${b}`);
        return n !== 0;
      });
      await dragTo(`${MS} [data-lab-drag="expr:rev"]`, `${MS} [data-lab-zone="gap:expr"]`);
      if ((await sealIt(ctx)) === 'no') await failedSeal(ctx, 'k2', null);
      else w.check(false, 'k2: the expression in the wrong order was refused by the seal');
      await dragTo(`${MS} [data-lab-drag="expr:expr"]`, `${MS} [data-lab-zone="gap:expr"]`);
      w.check((await sealIt(ctx)) === 'ok', `k2: his expression of ${RULE.k2} is sealed`);
      await sealedKey(ctx, 'k2');
    },
    // —— k3 · la clé des mots: the price known, find x; then the words on the table ——
    k3: async (ctx) => {
      const { page, w, dragTo } = ctx;
      await opened(ctx, 'k3');
      const views = await page.$$eval(`${MS} [data-lab-view-on], ${MS} [data-lab-view-screen]`, (l) =>
        l.map((e) => e.dataset.labViewOn ?? 'screen'),
      );
      w.check(views.join() === 'table,screen,graph', `k3: the table, the screen and the graph (${views})`);
      w.check(
        Boolean(await page.$(`${MS} [data-lab-view-on="graph"].is-earned`)) &&
          !(await page.$(`${MS} [data-lab-view-screen].is-earned`)),
        'k3: the graph, earned here, arrives; the screen, earned before, is simply there',
      );
      const tries = {};
      await orders(ctx, 'k3', async (n, d) => {
        const f = F[d.labSituation];
        const want = Number(await page.$eval(`${MS} [data-lab-want]`, (e) => e.dataset.labWant));
        let right = null;
        for (let x = 0; x <= 40 && right == null; x++) if (same(f(x), want)) right = x;
        w.check(right != null, `k3: ${want} has an antecedent by the ${d.labSituation}`);
        const key = `${d.labSituation}:${want}`;
        const x = (tries[key] = (tries[key] ?? 0) + 1) === 1 ? right + 1 : right;
        for (let i = 0; i < 60 && !same((await ds(page)).labX, x); i++)
          await tap(page, `[data-lab-step="x${Number((await ds(page)).labX) < x ? '+' : '-'}"]`);
        w.check(same((await ds(page)).labX, x), `k3: his x is ${x}`);
        if (x !== right) {
          // the try that misses: it stays « Prédis », his x stays, nothing names the right one
          const say = await band(page);
          w.check(!new RegExp(`(^|\\D)${right}(\\D|$)`).test(say), `k3: Zéro does not give ${right}`);
        }
        return x === right;
      });
      const cell = await page.$eval(`${MS} [data-lab-zone^="cell:x:"]`, (e) => e.dataset.labZone.slice(7));
      await dragTo(`${MS} [data-lab-drag="word:img"]`, `${MS} [data-lab-zone="cell:x:${cell}"]`);
      await dragTo(`${MS} [data-lab-drag="word:ant"]`, `${MS} [data-lab-zone="cell:y:${cell}"]`);
      await wordsFit(ctx, 'k3 words laid');
      if ((await sealIt(ctx)) === 'no') await failedSeal(ctx, 'k3', null);
      else w.check(false, 'k3: the words swapped were refused by the seal');
      await wordsFit(ctx, 'k3 words at the refused seal');
      await dragTo(`${MS} [data-lab-drag="word:ant"]`, `${MS} [data-lab-zone="cell:x:${cell}"]`);
      await dragTo(`${MS} [data-lab-drag="word:img"]`, `${MS} [data-lab-zone="cell:y:${cell}"]`);
      w.check((await sealIt(ctx)) === 'ok', `k3: the words of ${RULE.k3} are sealed`);
      await sealedKey(ctx, 'k3');
    },
  },
};
