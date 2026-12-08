// What a walk needs to play a place of kind `meter` BY HAND (`e2e/lessons/*.tunable.mjs`): it reads what a student
// reads — the rows of HIS table, the words of the person — sets his numbers by the student's ways (digits typed, the
// arrows, the − + buttons) and announces a wrong number before the right ones. It never reads a lesson's answers.
export const flat = (x) => String(x).replace(/[\s  ]/g, '');
export const settled = (H) => H.until(() => window.__tunable.state().scene?.settled);
/** The launch has been played to its end: the meter shows its last value. */
export const held = (H) =>
  H.until(() => {
    const r = window.__tunable.state().scene?.run;
    return r != null && r.live === false;
  });
/** What is written in a box of the scene, as it is read (the formulas once, plain spaces). */
export const read = (H, sel) =>
  H.page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return '';
    const c = el.cloneNode(true);
    c.querySelectorAll('.katex-mathml').forEach((m) => m.remove());
    return c.textContent.replace(/[  ]/g, ' ');
  }, sel);
export const said = (H) => read(H, '[data-mt-ask]');
/** The rows of his table: [x, value of each line]. */
export const rowsSeen = (H) =>
  H.page.evaluate(() =>
    [...document.querySelectorAll('[data-mt-row]')].map((r) => [
      Number(r.dataset.mtRow),
      ...[...r.querySelectorAll('[data-mt-y]')].map((s) => Number(s.dataset.mtY)),
    ]),
  );
/** A tariff [per unit, once] from two rows of the table, as a student finds it. */
export const tariffOf = (rows, i = 0) => {
  const [p, q] = [rows[0], rows.at(-1)];
  const a = (q[i + 1] - p[i + 1]) / (q[0] - p[0]);
  return [a, p[i + 1] - a * p[0]];
};
export const valueAt = ([a, b], x) => a * x + b;
export const xFor = (t, y) => {
  for (let x = 0; x <= 60; x += 1) if (valueAt(t, x) === y) return x;
  return null;
};
export const crossOf = (p, q) => {
  for (let x = 1; x <= 60; x += 1) if (valueAt(p, x) === valueAt(q, x)) return x;
  return null;
};

/** Moves the handle in focus to `name` with ← →. */
async function focus(H, name) {
  for (let g = 0; g < 4; g += 1) {
    const s = await H.scene();
    if (s.handle === name) return;
    await H.press('ArrowRight');
  }
}
/** Sets his handles to `want`, each by one of the student's ways: 'type' digits, 'keys' ↑ ↓, the − + 'buttons'. */
export async function setHis(H, want, hows) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const now = (await H.scene()).his[name];
    const how = hows[i % hows.length];
    if (v === now) continue;
    if (how === 'buttons') {
      const label = v > now ? 'plus' : 'moins';
      for (let n = 0; n < Math.abs(v - now); n += 1)
        await H.click(`[data-mt-num="${name}"] button[aria-label="${label}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'type') await H.typeNumber(v);
    else await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `compteur: his handles ${JSON.stringify(want)}`,
  );
}
/** Three different tries: each one writes a row of his table; the same one twice counts once. */
export async function tries(H, tag, xs, hows) {
  H.w.check(
    (await read(H, '[data-mt-table]')).includes('s’écriront ici'),
    `${tag}: his table is empty before the first try`,
  );
  H.w.check(!/\dx/.test(flat((await H.state()).formula)), `${tag}: the formula line does not write the formula yet`);
  for (const [i, x] of xs.entries()) {
    await setHis(H, { x }, [hows[i]]);
    if (i === 0) {
      await H.shot(`${tag} — before the first try`);
      await H.press('Enter');
      await held(H);
      const rows = await rowsSeen(H);
      H.w.check(rows.length === 1 && rows[0][0] === x, `${tag}: the try of ${x} is written in his table (${rows})`);
      await H.shot(`${tag} — the meter after the first try`, { now: true });
      await H.idle();
      await settled(H);
      await H.pull();
      await settled(H);
      H.w.check((await H.scene()).served === 1, `${tag}: the same try twice counts once`);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  const rows = await rowsSeen(H);
  H.w.check(rows.length === xs.length, `${tag}: one row per try (${rows.length})`);
  return tariffOf(rows);
}

export const alive = async (H, kind) => {
  const s = await H.scene();
  return Boolean(s) && !s.done && s.kind === kind && !s.once;
};

/** A goal that announces a number for the question the person asks: a wrong one first, then the right ones. */
export async function announce(H, tag, kind, name, answer, slip) {
  await H.until((k) => window.__tunable.state().scene?.kind === k, kind);
  await settled(H);
  const n0 = (await H.scene()).nums;
  const first = await answer();
  await setHis(H, { [name]: first + slip }, ['type']);
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === false, `${tag}: a wrong announcement is run (${kind})`);
  const words = flat((await H.state()).say);
  if (name === 'x') H.w.check(!words.includes(`$${first}$`), `${tag}: Zéro says HIS ride, never the right one`);
  await H.shot(`${tag} — a wrong announcement is run (${kind})`, { now: true });
  await H.idle();
  await settled(H);
  const a0 = await H.scene();
  H.w.check(a0.miss >= 1 && JSON.stringify(a0.nums) !== JSON.stringify(n0), `${tag}: a miss, OTHER numbers are dealt`);
  for (let n = 0; n < 6; n += 1) {
    if (!(await alive(H, kind))) break;
    const v = await answer();
    await setHis(H, { [name]: v }, [n % 2 && v < 20 ? 'keys' : 'type']);
    await H.pull();
    await settled(H);
  }
}
export const once = async (H, tag) => {
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
  H.w.check((await H.state()).battery?.cells === 1, `${tag}: ONE launch for the key`);
};
