// The hand of the lab walk: real-mouse gestures on an atelier of « Mon labo » and the checks that follow each one.
// Used by `apps/web/e2e/lab/gestures.mjs` (the per-atelier gestures) through `apps/web/e2e/lab-workbench.mjs`.
// After EVERY gesture `guard` checks: nothing leaves the workbench's surface, nothing scrolls, no page / console error.
// Each gesture checks its EFFECT: a stepper moves its value and back, a slider dragged by the mouse moves its value, a
// handle dragged by the mouse moves and changes the state, a run (`data-lab-stage="run"`) ends (`idle`), a way back
// restores what was there before. `logic` recomputes a result with the atelier's own logic file, imported in the page
// from the dev server (`/src/lessons/common/lessonlab/workbench/<name>.js`).

export const T = '[data-lab-tool]';
const LOGIC = '/src/lessons/common/lessonlab/workbench/';

/** What is on the surface that should NOT be: scroll, an element out of the workbench. Shared with the shots. */
export const misfits = (page) =>
  page.evaluate(() => {
    const out = [];
    const de = document.documentElement;
    if (de.scrollHeight > window.innerHeight + 1) out.push('the page scrolls');
    if (de.scrollWidth > window.innerWidth + 1) out.push('the page scrolls sideways');
    const S = document.querySelector('.wb-surface');
    if (S && (S.scrollHeight > S.clientHeight + 1 || S.scrollWidth > S.clientWidth + 1))
      out.push(`the tool scrolls: ${S.scrollWidth}×${S.scrollHeight} in ${S.clientWidth}×${S.clientHeight}`);
    const R = S?.getBoundingClientRect();
    const root = document.querySelector('[data-lab-tool]');
    if (!root) return ['no atelier on the surface'];
    for (const el of root.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (el.closest('.lk-cards')) continue; // the wall of situations scrolls by itself
      if (el.closest('.katex svg')) continue; // KaTeX draws a root's bar or a long arrow as a clipped, oversized path
      if (R && (r.right > R.right + 2 || r.bottom > R.bottom + 2 || r.left < R.left - 2 || r.top < R.top - 2)) {
        const name = (e) => `<${e.tagName.toLowerCase()} ${e.getAttribute('class') || [...e.attributes].map((a) => a.name).filter((n) => n.startsWith('data-')).join(' ')}>`;
        const by = [r.right - R.right, R.left - r.left, r.bottom - R.bottom, R.top - r.top].map((v) => Math.round(Math.max(0, v)));
        out.push(`leaves the workbench: ${name(el)} in ${el.parentElement ? name(el.parentElement) : '?'} by ${by.join('/')} px (right/left/bottom/top)`);
        break;
      }
    }
    return out;
  });

/** The hand. `check` is the walk's soft check, already prefixed with the tool's id; `shot(label)` a checked screenshot. */
export function makeHand({ page, check, shot, picture = null, toolId }) {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e.message).split('\n')[0]));
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text().split('\n')[0]);
  });
  // the dev server reloads the page when another hand edits a file: said in the log, so a cut walk is not taken for a fault
  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) console.log(`note ${toolId}: the page was reloaded (${f.url().split('?')[0].slice(-50)})`);
  });
  let hot = 0;
  page.on('console', (m) => {
    if (/\[vite\] (hot updated|page reload)/i.test(m.text()) && hot++ === 0) console.log(`note ${toolId}: the dev server swaps files under the walk (${m.text().slice(7, 90)} …)`);
  });
  let seenPage = 0;
  let seenConsole = 0;
  let gestures = 0;

  const q = (sel) => `${T} ${sel}`;
  const visible = (sel) =>
    page.$$eval(q(sel), (els) =>
      els
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden';
        })
        .map((e) => ({ ...e.dataset, disabled: e.disabled === true })),
    );

  /** The state of the atelier: its root's data, the values, the sliders, the formula, the side panel — and a hash of the stage. */
  const snap = () =>
    page.$eval(T, (root) => {
      const h = (s) => {
        let x = 5381;
        for (let i = 0; i < s.length; i++) x = ((x * 33) ^ s.charCodeAt(i)) >>> 0;
        return x.toString(36);
      };
      const values = {};
      for (const v of root.querySelectorAll('[data-lab-value]')) values[v.dataset.labValue] = v.textContent.trim();
      const sliders = {};
      for (const s of root.querySelectorAll('[data-lab-slider]')) sliders[s.dataset.labSlider] = s.value;
      const data = {};
      for (const el of [root, ...root.querySelectorAll('[data-lab-stage],[data-lab-view],[data-lab-drag-state]')])
        for (const [k, v] of Object.entries(el.dataset)) if (!/^labTool$|^labSituation$/.test(k)) data[k] = v;
      const stage = root.querySelector('.lk-stage');
      const side = root.querySelector('.lk-side');
      const formula = root.querySelector('[data-lab-formula]');
      return {
        data,
        values,
        sliders,
        formula: formula?.textContent.trim() ?? '',
        side: side?.textContent.replace(/\s+/g, ' ').trim() ?? '',
        look: h((stage?.innerHTML ?? '').replace(/ style="[^"]*"/g, '')),
        stageText: h(stage?.textContent ?? ''),
        drawn: h(stage?.innerHTML ?? ''),
      };
    });
  /** Two states differ in what he can read (data, values, formula, side, stage's markup). */
  const same = (a, b, { look = true } = {}) =>
    JSON.stringify([a.data, a.values, a.sliders, a.formula, look ? a.look : 0]) ===
    JSON.stringify([b.data, b.values, b.sliders, b.formula, look ? b.look : 0]);
  const diff = (a, b) => {
    const out = [];
    for (const part of ['data', 'values', 'sliders'])
      for (const k of new Set([...Object.keys(a[part]), ...Object.keys(b[part])]))
        if (a[part][k] !== b[part][k]) out.push(`${k}: ${a[part][k]} → ${b[part][k]}`);
    if (a.formula !== b.formula) out.push(`formula: ${a.formula.slice(0, 40)} → ${b.formula.slice(0, 40)}`);
    if (a.look !== b.look && !out.length) out.push('the drawing');
    return out.slice(0, 4).join('; ');
  };

  /** A run ends: no `data-lab-stage="run"` is left. Returns false (and FAILs) when it never ends. */
  const settle = async (what, timeout = 25000) => {
    await page.waitForTimeout(150);
    const ok = await page
      .waitForFunction(
        (sel) => {
          const root = document.querySelector(sel);
          if (!root) return true;
          const run = root.dataset.labRun; // an atelier that says its run by name (« ms », « fill »…) and `idle`
          const anim = root.dataset.labAnim; // or as `data-lab-anim` run / idle
          return (
            !document.querySelector(`${sel} [data-lab-stage="run"], ${sel}[data-lab-stage="run"]`) &&
            (run == null || run === 'idle') &&
            (anim == null || anim === 'idle')
          );
        },
        T,
        { timeout },
      )
      .then(() => true)
      .catch(() => false);
    if (!ok) check(false, `${what}: the run ends (data-lab-stage back to idle within ${timeout / 1000} s)`);
    // and what he sees comes to rest (a walk of the comma, a count, a pour: no stage hook, but it moves for a while)
    let prev = await snap();
    for (let i = 0; i < 16; i++) {
      await page.waitForTimeout(220);
      const now = await snap();
      if (same(prev, now)) break;
      prev = now;
    }
    return ok;
  };

  /** After every gesture: nothing leaves, nothing scrolls, no new error. */
  const guard = async (label) => {
    gestures += 1;
    let bad = await misfits(page);
    if (bad.length) {
      await page.waitForTimeout(700); // an animation in flight is given its time: only what STAYS out is a fault
      bad = await misfits(page);
    }
    const pe = pageErrors.slice(seenPage);
    const ce = [...new Set(consoleErrors.slice(seenConsole))];
    seenPage = pageErrors.length;
    seenConsole = consoleErrors.length;
    const all = [...bad, ...pe.map((e) => `page error: ${e}`), ...ce.map((e) => `console error: ${e}`)];
    const ok = check(all.length === 0, `${label}: still fits, no scroll, no error${all.length ? ' — ' + all.slice(0, 3).join(' | ') : ''}`);
    if (!ok && picture) await picture(`FAULT ${label}`); // the fault's own picture, for whoever mends it
    return ok;
  };

  /** A real click; when something covers the target, a FAIL that says what (Playwright's reason), not a stop. */
  const hit = async (loc, label) => {
    const err = await loc.click({ timeout: 5000 }).then(() => null, (e) => e);
    if (!err) return true;
    // a thing that keeps breathing (a looping animation) is never « stable » for Playwright, yet a hand clicks it:
    // click its centre with the real mouse, if that point is the thing itself
    if (/not stable/.test(err.message)) {
      const b = await loc.boundingBox().catch(() => null);
      const own = b && (await loc.evaluate((el, [x, y]) => el.contains(document.elementFromPoint(x, y)), [b.x + b.width / 2, b.y + b.height / 2]).catch(() => false));
      if (own) {
        await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
        return true;
      }
    }
    const why = String(err.message).split('\n').find((l) => /intercepts|not visible|outside|disabled|not stable/.test(l)) ?? String(err.message).split('\n')[0];
    check(false, `${label}: he can click it — ${why.trim().slice(0, 200)}`);
    return false;
  };
  const click = async (sel, label = sel) => {
    const loc = page.locator(q(sel)).first();
    if (!check((await loc.count()) > 0, `${label} is there`)) return false;
    if (!(await hit(loc, label))) return false;
    await settle(label);
    return true;
  };

  /** A tab: open it. */
  const tab = async (id) => {
    await page.click(q(`[data-lab-tab="${id}"]`));
    await page.waitForTimeout(450);
    await settle(`tab ${id}`);
  };
  const tabs = () => page.$$eval(q('[data-lab-tab]'), (els) => els.map((e) => e.dataset.labTab));
  const situation = async (id) => {
    await page.click(q(`button[data-lab-situation="${id}"]`));
    await page.waitForTimeout(500);
    await settle(`situation ${id}`);
  };
  const situations = () => page.$$eval(q('button[data-lab-situation]'), (els) => els.map((e) => e.dataset.labSituation));

  /** A stepper: + then − (or − then + at the top), the value moves and comes back. */
  const step = async (name) => {
    const val = () => page.$eval(q(`[data-lab-value="${name}"]`), (e) => e.textContent.trim()).catch(() => null);
    const can = (d) => page.$eval(q(`[data-lab-step="${name}${d}"]`), (e) => !e.disabled).catch(() => false);
    const v0 = await val();
    const [a, b] = (await can('+')) ? ['+', '-'] : ['-', '+'];
    if (!check(await can(a), `stepper ${name}: a button that moves`)) return;
    const s0 = await snap();
    await page.click(q(`[data-lab-step="${name}${a}"]`));
    await settle(`stepper ${name}${a}`);
    const v1 = await val();
    const s1 = await snap();
    check(v1 !== v0 && !same(s0, s1), `stepper ${name}${a}: its value moves (${v0} → ${v1}) and the atelier follows`);
    await guard(`stepper ${name}${a}`);
    await page.click(q(`[data-lab-step="${name}${b}"]`));
    await settle(`stepper ${name}${b}`);
    const v2 = await val();
    // a value left between two marks by a drag is put back ON a mark by the step (`stepAlong` snaps): one step away
    // and back lands on the mark next to where he was, closer than one step
    const num = (v) => Number((String(v).match(/-?\d+(?:[.,]\d+)?/) ?? [NaN])[0].replace(',', '.'));
    const near = v2 !== v0 && Math.abs(num(v2) - num(v0)) < Math.abs(num(v1) - num(v0));
    check(v2 === v0 || near, `stepper ${name}${b}: back to ${v0} (${v2}${near ? ', the nearest mark' : ''})`);
    await guard(`stepper ${name}${b}`);
  };
  const steppers = async () =>
    [...new Set((await visible('[data-lab-step]')).map((d) => d.labStep.slice(0, -1)))];

  /** A group of chips: each chip picked changes the atelier, the first one picked again brings it back. */
  const chips = async (group, { restore = true } = {}) => {
    const ids = (await visible(`[data-lab-chip^="${group}:"]`)).filter((d) => !d.disabled).map((d) => d.labChip);
    const on = await page.$$eval(q(`[data-lab-chip^="${group}:"][aria-pressed="true"]`), (els) => els.map((e) => e.dataset.labChip));
    const s0 = await snap();
    for (const c of ids) {
      if (on.includes(c)) continue;
      const a = await snap();
      await page.click(q(`[data-lab-chip="${c}"]`));
      await settle(`chip ${c}`);
      const b = await snap();
      check(!same(a, b), `chip ${c}: picked, the atelier changes${same(a, b) ? '' : ` (${diff(a, b)})`}`);
      await guard(`chip ${c}`);
    }
    if (restore && on[0] && ids.length > 1) {
      await page.click(q(`[data-lab-chip="${on[0]}"]`));
      await settle(`chip ${on[0]}`);
      const b = await snap();
      // a chip is a choice, not a way back: picking the first again may keep what the others set (a family resets its
      // unit) — said, not judged
      if (!same(s0, b)) console.log(`note ${toolId}: chip ${on[0]} picked again keeps ${diff(s0, b)}`);
      check(true, `chip ${on[0]} picked again`);
      await guard(`chip ${on[0]} again`);
    }
  };
  const chipGroups = async () => [...new Set((await visible('[data-lab-chip]')).map((d) => d.labChip.split(':')[0]))];

  /** Every visible element carrying `attr` (a pick: a key, a unit, a problem…), clicked in turn: each changes the atelier. */
  const pickAll = async (attr, { max = 8, label = attr, change = true } = {}) => {
    const ids = await page.$$eval(q(`[${attr}]`), (els, a) =>
      els
        .filter((e) => e.getBoundingClientRect().width > 0 && !e.disabled && e.getAttribute('aria-pressed') !== 'true' && !e.classList.contains('is-on'))
        .map((e) => e.getAttribute(a)), attr);
    let n = 0;
    for (const id of [...new Set(ids)].slice(0, max)) {
      const a = await snap();
      const loc = page.locator(q(`[${attr}="${id}"]`)).first();
      if (!(await loc.isVisible().catch(() => false)) || (await loc.isDisabled().catch(() => true))) continue;
      if (!(await hit(loc, `${label} « ${id} »`))) continue;
      await settle(`${label} ${id}`);
      const b = await snap();
      if (change) check(!same(a, b), `${label} « ${id} »: clicked, the atelier changes${same(a, b) ? '' : ` (${diff(a, b)})`}`);
      await guard(`${label} « ${id} »`);
      n += 1;
    }
    return n;
  };

  /** A slider dragged by the real mouse to a fraction of its track; returns its value after. */
  const slideTo = async (name, frac) => {
    const loc = page.locator(q(`[data-lab-slider="${name}"]`)).first();
    const b = await loc.boundingBox();
    const { min, max, value } = await loc.evaluate((e) => ({ min: +e.min, max: +e.max, value: +e.value }));
    const thumb = 16;
    const at = (f) => b.x + thumb / 2 + f * (b.width - thumb);
    const y = b.y + b.height / 2;
    await page.mouse.move(at((value - min) / (max - min || 1)), y);
    await page.mouse.down();
    await page.mouse.move(at(frac), y, { steps: 8 });
    await page.mouse.up();
    await settle(`slider ${name}`);
    return loc.evaluate((e) => +e.value);
  };
  /** A slider: dragged away, its value and the atelier follow; dragged back, they come back. */
  const slide = async (name) => {
    const loc = page.locator(q(`[data-lab-slider="${name}"]`)).first();
    const { min, max, value } = await loc.evaluate((e) => ({ min: +e.min, max: +e.max, value: +e.value }));
    const out = () => loc.evaluate((e) => e.closest('label')?.querySelector('output')?.textContent.trim() ?? '');
    const f0 = (value - min) / (max - min || 1);
    const s0 = await snap();
    const o0 = await out();
    const v1 = await slideTo(name, f0 < 0.5 ? 0.8 : 0.2);
    const s1 = await snap();
    const o1 = await out();
    check(v1 !== value && (f0 < 0.5 ? v1 > value : v1 < value), `slider ${name}: dragged, its value follows the hand (${value} → ${v1})`);
    check(o1 !== o0 && !same(s0, s1), `slider ${name}: what it shows follows (${o0} → ${o1})`);
    await guard(`slider ${name}`);
    const v2 = await slideTo(name, f0);
    check(Math.abs(v2 - value) <= Math.abs(max - min) * 0.06, `slider ${name}: dragged back near ${value} (${v2})`);
    await guard(`slider ${name} back`);
  };
  const sliders = async () => (await visible('[data-lab-slider]')).map((d) => d.labSlider);

  /** A handle dragged by the real mouse by (dx, dy) — or from it to a target selector. Returns { moved, before, after, s0, s1 }. */
  const dragBy = async (sel, dx, dy, { to = null, label = sel, hold = 0, ghost = null } = {}) => {
    const loc = page.locator(q(sel)).first();
    const b = await loc.boundingBox().catch(() => null);
    if (!check(Boolean(b), `${label} is on screen`)) return null;
    const s0 = await snap();
    const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
    let tx = x + dx;
    let ty = y + dy;
    if (to) {
      const t = await page.locator(to.startsWith('[data-lab-tool]') ? to : q(to)).first().boundingBox();
      if (!check(Boolean(t), `${label}: its target ${to} is on screen`)) return null;
      tx = t.x + t.width / 2 + dx;
      ty = t.y + t.height / 2 + dy;
    }
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + (tx - x) / 3, y + (ty - y) / 3, { steps: 5 });
    await page.mouse.move(tx, ty, { steps: 8 });
    if (hold) await page.waitForTimeout(hold);
    const mid = await page.locator(q(sel)).first().boundingBox().catch(() => null);
    // a drag that lifts a GHOST (the thing stays, its picture follows the hand): the ghost is under the mouse
    const g = ghost ? await page.locator(ghost).first().boundingBox().catch(() => null) : null;
    const ghostOn = Boolean(g && Math.hypot(g.x + g.width / 2 - tx, g.y + g.height / 2 - ty) < Math.max(60, g.width));
    await page.mouse.up();
    await settle(`drag ${label}`);
    const a = await page.locator(q(sel)).first().boundingBox().catch(() => null);
    const s1 = await snap();
    const moved = (r) => r && Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y) > 4;
    return { followed: ghost ? ghostOn : moved(mid) || moved(a), before: b, mid, after: a, s0, s1, changed: !same(s0, s1) };
  };
  /** A free handle: dragged, it follows the hand and the atelier's state changes. Tries the four directions. */
  const drag = async (sel, { dist = 70, dirs = [[1, 0], [0, -1], [-1, 0], [0, 1]], label = sel } = {}) => {
    let r = null;
    for (const [ux, uy] of dirs) {
      r = await dragBy(sel, ux * dist, uy * dist, { label });
      if (!r) return null;
      if (r.followed && r.changed) break;
    }
    if (!r) return null;
    check(r.followed, `drag ${label}: it follows the mouse`);
    check(r.changed, `drag ${label}: the atelier's state follows${r.changed ? ` (${diff(r.s0, r.s1)})` : ''}`);
    await guard(`drag ${label}`);
    return r;
  };
  const drags = async () => (await visible('[data-lab-drag]')).map((d) => d.labDrag);

  /** « Lancer » and its kind: clicked, its run ends, something changed. */
  const go = async (name, { change = true, label = `go ${name}` } = {}) => {
    const sel = `[data-lab-go="${name}"]`;
    const ok = await page.$eval(q(sel), (e) => !e.disabled).catch(() => null);
    if (!check(ok === true, `${label}: the button is there and enabled`)) return null;
    const s0 = await snap();
    await page.click(q(sel));
    // a REPLAY (a run already at its end, played again) lands where it was: what it does is seen on the way
    await page.waitForTimeout(160);
    const sMid = await snap();
    await settle(label);
    const s1 = await snap();
    const moved = !same(s0, s1);
    const replayed = !moved && !same(s0, sMid);
    if (change)
      check(moved || replayed, `${label}: something happens${moved ? ` (${diff(s0, s1)})` : replayed ? ` (replayed: ${diff(s0, sMid)}, then back to its end)` : ''}`);
    await guard(label);
    return { s0, s1 };
  };
  const gos = async () => (await visible('[data-lab-go]')).map((d) => ({ name: d.labGo, disabled: d.disabled }));

  /** A way back: after it, the state equals `start` (what was there before the gestures it undoes). */
  const back = async (name, start, label = `way back ${name}`) => {
    const r = await go(name, { change: false, label });
    if (!r) return;
    // the start is its state (data, values, sliders, formula); the drawing may still carry an animation's leftovers
    const ok = same(r.s1, start, { look: false });
    check(ok, `${label}: the start comes back${ok ? '' : ` — ${diff(start, r.s1)}`}`);
  };

  /** The atelier's own logic, imported in the page: `fn(module, arg)` runs there. */
  const logic = (file, fn, arg = null) =>
    page.evaluate(
      async ({ p, f, a }) => {
        const m = await import(p);
        return (0, eval)(`(${f})`)(m, a);
      },
      { p: `${LOGIC}${file}.js`, f: fn.toString(), a: arg },
    );
  const data = (key) => page.$eval(T, (r, k) => r.dataset[k] ?? null, key);
  const attr = (sel, name) => page.$eval(q(sel), (e, n) => e.getAttribute(n), name).catch(() => null);
  const text = (sel) => page.$eval(q(sel), (e) => e.textContent.replace(/\s+/g, ' ').trim()).catch(() => null);
  /** The TeX source of the first formula inside `sel` (KaTeX keeps it in an <annotation>). */
  const tex = (sel) => page.$eval(q(sel), (e) => e.querySelector('annotation')?.textContent ?? e.textContent).catch(() => null);
  /** A number read from TeX: « 1{,}5\\text{ m} » → 1.5, « -3 » → -3, « 10^{-4} » → its exponent's base ignored (first number). */
  const texNum = async (sel) => {
    const t = (await tex(sel)) ?? '';
    const m = t.replace(/\\[,;! ]/g, '').replace(/\{,\}/g, '.').replace(/−/g, '-').match(/-?\d+(?:[.,]\d+)?/);
    return m ? Number(m[0].replace(',', '.')) : NaN;
  };
  const count = (sel) => page.$$eval(q(sel), (els) => els.length);

  /**
   * Everything a view offers, played: every stepper, every slider, every free handle, every forward « go » (`skip` and
   * `backs` aside), then every way back (`backs`), which must restore the view's state before the forward gestures.
   */
  const sweep = async (where, { skip = [], backs = [], noDrag = [], fixed = [], noChip = [] } = {}) => {
    const start = await snap();
    for (const s of await steppers()) await step(s);
    for (const c of await chipGroups()) if (!noChip.includes(c)) await chips(c);
    for (const s of await sliders()) await slide(s);
    for (const d of await drags()) if (!noDrag.some((n) => d.startsWith(n))) await drag(`[data-lab-drag="${d}"]`, { label: `${where} drag ${d}` });
    for (const g of await gos()) {
      if (skip.includes(g.name) || backs.includes(g.name)) continue;
      // an earlier « go » may have disabled this one (« Tout en entier » then « D’un coup »): only what he can press
      if (!(await page.$eval(q(`[data-lab-go="${g.name}"]`), (e) => !e.disabled && e.getBoundingClientRect().width > 0).catch(() => false))) continue;
      await go(g.name, { label: `${where} go ${g.name}`, change: !fixed.includes(g.name) });
    }
    for (const b of backs) if ((await gos()).some((g) => g.name === b && !g.disabled)) await back(b, start, `${where} way back ${b}`);
    return start;
  };

  return {
    page, q, snap, same, diff, settle, pickAll, chips, chipGroups, visible, guard, click, tab, tabs, situation, situations, step, steppers, slide, slideTo,
    sliders, dragBy, drag, drags, go, gos, back, logic, data, attr, text, tex, texNum, count, sweep, check, shot, toolId,
    get gestures() {
      return gestures;
    },
  };
}
