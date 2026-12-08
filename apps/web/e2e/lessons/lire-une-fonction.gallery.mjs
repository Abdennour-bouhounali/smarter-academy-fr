/**
 * The walk of lesson `lire-une-fonction` in « La galerie des nombres »: one function per MACHINE step of its yard
 * (`world/yard.js`), each playing EVERY level of the battery wall by hand — real clicks on the wall's buttons, real
 * drags of the labels — a WRONG answer first on each level (then a check that nothing shows the right one), then the
 * right one. Hooks: the scratchpad's ENGINE_HOOKS.md and `numberGallery/machines.js › battery`.
 * The values are recomputed HERE from the two formulas (the walk cannot import the yard: it runs in Node).
 * NOT RUN YET (written before any dev server could serve the world).
 */
const BATTERY = (x) => 5 * x * (8 - x); // %, snap 5
const HIKE = (x) => x * (10 - x); // °C, snap 1

const M = '#il-mach .ng-machine';
const pause = (page, ms = 70) => page.waitForTimeout(ms);

/** Waits until level `k` (1-based) of the open machine is up and not finished. */
const levelUp = (until, k) =>
  until((n) => {
    const r = document.querySelector('#il-mach .ng-machine');
    return r && r.dataset.ngLv === String(n) && r.dataset.ngDone === '0';
  }, k);
/** Waits until the current level is finished (its door opened, its point posed…). */
const levelDone = (until) => until(() => document.querySelector('#il-mach .ng-machine')?.dataset.ngDone === '1');
const data = (page, key) => page.$eval(M, (r, k) => r.dataset[k], key);
const press = async (page, sel, times = 1) => {
  for (let i = 0; i < times; i++) {
    await page.click(`${M} ${sel}`);
    await pause(page);
  }
};
/** Sets the wall's height (trace: the point he places; image: the red line) to `target`, by real clicks. */
const heightTo = async (page, target, snap) => {
  const now = Number(await data(page, 'ngY'));
  const n = Math.round((target - now) / snap);
  await press(page, `[data-ng-line="${n > 0 ? 'up' : 'down'}"]`, Math.abs(n));
};
/**
 * After a wrong answer: nothing the student reads names the right value — the sign, Zéro's words, his chest, the
 * student's own table cell (the axis ticks are a scale, not an answer, and are left out).
 */
const noneShows = async (page, w, values, label) => {
  const leak = await page.evaluate((vals) => {
    const txt = ['#il-signeq', '#il-sayt', '#il-chest', '#il-mach .ng-his', '#il-mach .ng-note']
      .flatMap((s) => [...document.querySelectorAll(s)])
      .map((e) => e.textContent)
      .join(' ');
    const toks = txt.replace(/−/g, '-').match(/\d+(?:,\d+)?/g) ?? [];
    return vals.filter((v) => toks.includes(String(v)));
  }, values);
  w.check(
    leak.length === 0,
    `${label}: nothing shows ${values.join(', ')} after the wrong answer${leak.length ? ` (shown: ${leak})` : ''}`,
  );
};

/** trace: walk hour by hour; at each asked hour a point one notch off first, then the right one. */
const traceLevel = async ({ page, w, shot, until }, k, f, snap, ask, tag) => {
  await levelUp(until, k);
  await shot(`k1-${tag}-open`);
  for (let x = 1; x <= 8; x++) {
    await press(page, '[data-ng-cursor="right"]');
    if (!ask.includes(x)) continue;
    w.check((await data(page, 'ngPhase')) === 'set', `${tag}: at x = ${x} he sets the point himself`);
    const right = f(x);
    const wrong = right + snap <= (snap === 5 ? 90 : 30) ? right + snap : right - snap;
    await heightTo(page, wrong, snap);
    await press(page, '[data-ng-go]');
    await pause(page, 500);
    w.check(Number(await data(page, 'ngY')) === wrong, `${tag}: his point stays at ${wrong} after the miss`);
    w.check((await data(page, 'ngPhase')) === 'set', `${tag}: the point is not posed for him`);
    await noneShows(page, w, [right], `${tag} x = ${x}`);
    await shot(`k1-${tag}-x${x}-wrong`);
    await heightTo(page, right, snap);
    await press(page, '[data-ng-go]');
    await pause(page, 400);
    await shot(`k1-${tag}-x${x}-right`);
  }
  await levelDone(until);
  await shot(`k1-${tag}-drawn`);
};

/** image: the red line one notch under the point first, then on it. */
const imageLevel = async ({ page, w, shot, until }, k, f, snap, x, tag) => {
  await levelUp(until, k);
  await shot(`k2-${tag}-open`);
  const right = f(x);
  await heightTo(page, right - snap, snap);
  await press(page, '[data-ng-go]');
  await pause(page, 500);
  w.check(Number(await data(page, 'ngY')) === right - snap, `${tag}: his line stays where he put it`);
  await noneShows(page, w, [right], `${tag} f(${x})`);
  await shot(`k2-${tag}-wrong`);
  await heightTo(page, right, snap);
  await press(page, '[data-ng-go]');
  await levelDone(until);
  await shot(`k2-${tag}-right`);
};

/** Moves the cursor of the antecedents level to hour `x` by clicks. */
const cursorTo = async (page, x) => {
  const now = Number(await data(page, 'ngX'));
  await press(page, `[data-ng-cursor="${x > now ? 'right' : 'left'}"]`, Math.abs(x - now));
};
const plantAt = async (page, x) => {
  await cursorTo(page, x);
  await press(page, '[data-ng-flag]');
};
/** antecedents: a wrong flag first (it stays until he removes it), then — when there are two — one flag only. */
const antecedentLevel = async ({ page, w, shot, until }, k, y, good, wrongAt, tag) => {
  await levelUp(until, k);
  await shot(`k3-${tag}-open`);
  await plantAt(page, wrongAt);
  await press(page, '[data-ng-go]');
  await pause(page, 500);
  w.check((await data(page, 'ngFlags')) === String(wrongAt), `${tag}: his wrong flag stays planted`);
  await noneShows(page, w, good, `${tag} wrong flag`);
  await shot(`k3-${tag}-wrongflag`);
  await plantAt(page, wrongAt); // he removes it himself
  await plantAt(page, good[0]);
  if (good.length > 1) {
    await press(page, '[data-ng-go]');
    await pause(page, 500);
    w.check(
      await page.$eval(
        `${M} [data-ng-door]`,
        (d) => d.classList.contains('ng-half') && !d.classList.contains('ng-open'),
      ),
      `${tag}: one flag of two, the door is half open`,
    );
    await noneShows(page, w, good.slice(1), `${tag} missing flag`);
    await shot(`k3-${tag}-halfdoor`);
    for (const x of good.slice(1)) await plantAt(page, x);
  }
  await press(page, '[data-ng-go]');
  await levelDone(until);
  await shot(`k3-${tag}-open-door`);
};

/** meaning: the swapped label dragged into the x gap first, then each label to its gap. */
const meaningLevel = async ({ page, w, shot, until, dragTo }, k, tag) => {
  await levelUp(until, k);
  await shot(`k4-${tag}-open`);
  await dragTo(`${M} [data-ng-tok="ys"]:not(.ng-gone)`, `${M} [data-ng-drop="x"]`);
  w.check(
    await page.$eval(`${M} [data-ng-drop="x"]`, (g) => g.dataset.ngHas === 'ys' && g.classList.contains('ng-wrong')),
    `${tag}: his label stays in the gap, marked`,
  );
  w.check((await page.$$(`${M} .ng-gap.ng-ok`)).length === 0, `${tag}: no gap is filled for him`);
  await shot(`k4-${tag}-wrong`);
  await dragTo(`${M} [data-ng-tok="x"]:not(.ng-gone)`, `${M} [data-ng-drop="x"]`);
  await dragTo(`${M} [data-ng-tok="y"]:not(.ng-gone)`, `${M} [data-ng-drop="y"]`);
  await levelDone(until);
  await shot(`k4-${tag}-right`);
};

export default {
  machines: {
    /** k1 « La batterie se dessine » — trace the battery (asked 1, 3, 6), then the hike (asked 2, 5, 7). */
    k1: async (h) => {
      await traceLevel(h, 1, BATTERY, 5, [1, 3, 6], 'battery');
      await traceLevel(h, 2, HIKE, 1, [2, 5, 7], 'hike');
    },
    /** k2 « Lire une image » — f(2) = 60, T(3) = 21, f(7) = 35. */
    k2: async (h) => {
      await imageLevel(h, 1, BATTERY, 5, 2, 'f2');
      await imageLevel(h, 2, HIKE, 1, 3, 'T3');
      await imageLevel(h, 3, BATTERY, 5, 7, 'f7');
    },
    /** k3 « Tous les antécédents » — 60 (2 and 6), 75 (3 and 5), 80 (4 alone). */
    k3: async (h) => {
      await antecedentLevel(h, 1, 60, [2, 6], 1, 'y60');
      await antecedentLevel(h, 2, 75, [3, 5], 4, 'y75');
      await antecedentLevel(h, 3, 80, [4], 3, 'y80');
    },
    /** k4 « Avec les unités » — f(2) = 60, f(4) = 80, T(3) = 21, T(5) = 25. */
    k4: async (h) => {
      await meaningLevel(h, 1, 'f2');
      await meaningLevel(h, 2, 'f4');
      await meaningLevel(h, 3, 'T3');
      await meaningLevel(h, 4, 'T5');
    },
  },
};
