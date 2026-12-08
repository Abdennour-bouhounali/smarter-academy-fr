// What the walks of the scene kind `screen` (gameworld/tunable/screen) share: reading the room as a student reads it
// and setting his handles by one of his ways. Used by `e2e/lessons/*.tunable.mjs`.
export const flat = (x) => String(x).replace(/[\s  ]/g, '');
export const plain = (x) => String(x).replace(/[  ]/g, ' ');
export const settled = (H) => H.until(() => window.__tunable.state().scene?.settled);
/** The launch has been played to its end. */
export const held = (H) =>
  H.until(() => {
    const r = window.__tunable.state().scene?.run;
    return r != null && r.live === false;
  });
export const said = (H) => H.page.locator('[data-sn-ask]').innerText().then(plain);

/** Moves the handle in focus to `name` with →. */
export async function focus(H, name) {
  for (let g = 0; g < 4; g += 1) {
    if ((await H.scene()).handle === name) return;
    await H.press('ArrowRight');
  }
}
/** Sets his handles to `want`, each by one of the student's ways: 'type' digits, 'keys' ↑ ↓, the − + 'buttons'. */
export async function setHis(H, want, hows) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const now = (await H.scene()).his[name];
    if (v === now) continue;
    const how = hows[i % hows.length];
    if (how === 'buttons') {
      const label = v > now ? 'plus' : 'moins';
      for (let n = 0; n < Math.abs(v - now); n += 1)
        await H.click(`[data-sn-num="${name}"] button[aria-label="${label}"]`);
      continue;
    }
    await focus(H, name);
    if (how === 'type' && v >= 0) await H.typeNumber(v);
    else await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now));
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `screen: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}
/** A launch played to its end, then the room at rest again. */
export async function launch(H) {
  await H.press('Enter');
  await held(H);
}
export async function rest(H) {
  await H.idle();
  await settled(H);
}
export const rowsSeen = (H) =>
  H.page.evaluate(() => [...document.querySelectorAll('[data-sn-row]')].map((r) => r.dataset.snRow));
export const has = (H, sel) => H.page.locator(sel).count();
