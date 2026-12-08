// What a walk needs to play a place of kind `percent` BY HAND (`e2e/lessons/*.tunable.mjs`): it reads what a student
// reads — the SCREEN of the machine (« + 20 % », or « × 1,35 » when its label is lost), the rows of HIS table, the
// words of the printer — sets his numbers by the student's ways (digits typed, the arrows, the buttons) and computes
// every answer itself. It never reads a lesson's answers.
import { alive, flat, held, read, settled } from './tunableMeter.mjs';

export { alive, flat, held, read, settled };
export const said = (H) => read(H, '[data-pc-ask]');
/** The machine's screen: `{ t }` (a signed percentage) or, when its label is lost, `{ c }` (its multiplier, hundredths). */
export async function screenOf(H) {
  const seen = await H.page.evaluate(() => {
    const el = document.querySelector('[data-pc-label]');
    return el ? { kind: el.dataset.pcLabel, text: el.textContent.replace(/[  ]/g, ' ') } : null;
  });
  if (!seen) return {};
  if (seen.kind === 'percent') {
    const m = seen.text.match(/([+−-])\s*(\d+)\s*%/);
    return m ? { t: (m[1] === '+' ? 1 : -1) * Number(m[2]) } : {};
  }
  const m = seen.text.match(/×\s*(\d+(?:,\d+)?)/);
  return m ? { c: Math.round(Number(m[1].replace(',', '.')) * 100) } : {};
}
/** The rows of his table: [width fed, width printed]. */
export const rowsSeen = (H) =>
  H.page.evaluate(() =>
    [...document.querySelectorAll('[data-pc-row]')].map((r) => [
      Number(r.dataset.pcRow),
      Number(r.querySelector('[data-pc-y]').dataset.pcY),
    ]),
  );
/** The multiplier (in hundredths) a student finds in his table: printed ÷ fed, the same on every row — or null. */
export const coefOfRows = (rows) => {
  const cs = rows.map(([x, y]) => Math.round((y * 100) / x));
  return cs.length && cs.every((c) => c === cs[0]) ? cs[0] : null;
};
/** What a machine of t % prints of x cm. */
export const printed = (x, t) => (x * (100 + t)) / 100;

/** Moves the handle in focus to `name` with →. */
async function focus(H, name) {
  for (let g = 0; g < 4; g += 1) {
    if ((await H.scene()).handle === name) return;
    await H.press('ArrowRight');
  }
}
/** A number set with the − + buttons: the tens with « dix » when the stepper has them (x moves by ten already). */
async function byButtons(H, name, v, now) {
  const tap = async (label, n) => {
    for (let i = 0; i < n; i += 1) await H.click(`[data-pc-num="${name}"] button[aria-label="${label}"]`);
  };
  const gap = Math.abs(v - now);
  const [more, less] = v > now ? ['plus', 'moins'] : ['moins', 'plus'];
  if (name === 'x') return tap(more, gap / 10);
  // the tens first, rounded to the nearest: at most five single steps remain, forward or back
  const tens = Math.round(gap / 10);
  await tap(`${more} dix`, tens);
  const left = gap - tens * 10;
  return tap(left >= 0 ? more : less, Math.abs(left));
}
/**
 * Sets his handles to `want`, each by one of the student's ways: 'type' digits (a multiplier `c` is typed the way it
 * is written — its units, then its two hundredths), 'keys' ↑ ↓, the 'buttons'. `dir` (1 augmente, 2 diminue): a click
 * on its word, or — 'keys' — ↑ ↓ on the keyboard.
 */
export async function setHis(H, want, hows) {
  for (const [i, [name, v]] of Object.entries(want).entries()) {
    const now = (await H.scene()).his[name];
    const how = hows[i % hows.length];
    if (name === 'dir') {
      if (how === 'keys') {
        await focus(H, 'dir');
        await H.press(v === 1 ? 'ArrowUp' : 'ArrowDown');
      } else await H.click(`[data-pc-dir="${v}"]`);
      continue;
    }
    if (v === now) continue;
    if (how === 'buttons') {
      await byButtons(H, name, v, now);
      continue;
    }
    await focus(H, name);
    if (how === 'type' && name === 'c') {
      for (const d of String(v).padStart(3, '0')) await H.press(d);
    } else if (how === 'type') await H.typeNumber(v);
    else {
      const step = name === 'x' ? 10 : 1;
      await H.press(v > now ? 'ArrowUp' : 'ArrowDown', Math.abs(v - now) / step);
    }
  }
  const his = (await H.scene()).his;
  H.w.check(
    Object.entries(want).every(([k, v]) => his[k] === v),
    `machine: his handles ${JSON.stringify(want)} (${JSON.stringify(his)})`,
  );
}

/** Three different prints: each one writes a row of his table; the same one twice counts once. Returns the rows. */
export async function tries(H, tag, xs, hows) {
  H.w.check(
    (await read(H, '[data-pc-table]')).includes('s’écriront ici'),
    `${tag}: his table is empty before the first print`,
  );
  H.w.check(
    !/\\times|×/.test((await H.state()).formula),
    `${tag}: the formula line does not write the multiplication yet`,
  );
  let seen = [];
  for (const [i, x] of xs.entries()) {
    await setHis(H, { x }, [hows[i]]);
    if (i === 0) {
      await H.shot(`${tag} — before the first print`);
      await H.press('Enter');
      await held(H);
      const rows = await rowsSeen(H);
      H.w.check(
        rows.length === 1 && rows[0][0] === x,
        `${tag}: the print of ${x} cm is written in his table (${rows})`,
      );
      await H.shot(`${tag} — the poster after the first print`, { now: true });
      await H.idle();
      await settled(H);
      await H.pull();
      await settled(H);
      H.w.check((await H.scene()).served === 1, `${tag}: the same print twice counts once`);
    } else {
      // his table is read once the poster is out — the next machine of the place may start another table
      await H.press('Enter');
      await held(H);
      seen = await rowsSeen(H);
      await H.idle();
      await settled(H);
    }
  }
  const rows = seen;
  H.w.check(rows.length === xs.length, `${tag}: one row per print (${rows.length})`);
  return rows;
}

/** The numbers a sentence of the world writes, one by one (its `$…$` pieces, spaces taken out). */
export const numbersSaid = (s) => [...String(s).matchAll(/\$([^$]*)\$/g)].map((m) => flat(m[1]));

/** The screen x of a width (cm) on the wall's ruler: between the two ticks of 10 cm around it. */
async function rulerX(H, y) {
  const lo = Math.min(170, Math.floor(y / 10) * 10);
  const at = async (v) => {
    const b = await H.page.locator(`[data-pc-tick="${v}"] path`).first().boundingBox();
    return b.x + b.width / 2;
  };
  const [a, b] = [await at(lo), await at(lo + 10)];
  return a + ((y - lo) / 10) * (b - a);
}
/**
 * THE GESTURE OF `result`, by the student's ways: 'drag' — he takes the edge of HIS outline (its knob) and pulls it
 * along the wall's ruler to the width, then ← → for the last centimetre if his hand stopped short; 'keys' — ⇧ ← → by
 * ten, ← → by one; 'type' — the digits. Checks that the outline follows and that the width set is `y`.
 */
export async function edgeTo(H, y, how) {
  const now = (await H.scene()).his.y;
  if (how === 'drag') {
    const k = await H.page.locator('[data-pc-edge] circle').first().boundingBox();
    const [ax, ay] = [k.x + k.width / 2, k.y + k.height / 2];
    const bx = await rulerX(H, y);
    await H.page.mouse.move(ax, ay);
    await H.page.mouse.down();
    await H.page.mouse.move((ax + bx) / 2, ay, { steps: 6 });
    const mid = await H.page.evaluate(() => ({
      held: Boolean(document.querySelector('[data-pc-edge][data-fl-held]')),
      edge: Number(document.querySelector('[data-pc-edge]')?.dataset.pcEdge),
      mine: Number(document.querySelector('[data-pc-mine]')?.dataset.pcMine),
    }));
    H.w.check(
      mid.held && mid.edge === mid.mine && mid.edge !== now,
      `edge: the edge is in his hand and the outline follows it (${now} → ${mid.edge} cm)`,
    );
    await H.page.mouse.move(bx, ay, { steps: 6 });
    await H.page.mouse.up();
    await H.page.waitForTimeout(250);
    const got = (await H.scene()).his.y;
    H.w.check(Math.abs(got - y) <= 1, `edge: pulled along the ruler to ${got} cm (aimed at ${y})`);
    if (got !== y) await H.press(got < y ? 'ArrowRight' : 'ArrowLeft', Math.abs(y - got));
  } else if (how === 'keys') {
    const tens = Math.trunc((y - now) / 10);
    await H.press(tens > 0 ? 'Shift+ArrowRight' : 'Shift+ArrowLeft', Math.abs(tens));
    const left = y - now - tens * 10;
    await H.press(left > 0 ? 'ArrowRight' : 'ArrowLeft', Math.abs(left));
  } else await H.typeNumber(y);
  const seen = await H.page.evaluate(() => ({
    his: Number(document.querySelector('[data-pc-mine]')?.dataset.pcMine),
    edge: Number(document.querySelector('[data-pc-edge]')?.dataset.pcEdge),
  }));
  const his = (await H.scene()).his.y;
  H.w.check(
    his === y && seen.his === y && seen.edge === y,
    `edge (${how}): his outline is ${y} cm wide (${his}, ${JSON.stringify(seen)})`,
  );
}

export const once = async (H, tag) => {
  await H.until(() => window.__tunable.state().scene?.once === true);
  await settled(H);
  H.w.check((await H.state()).battery?.cells === 1, `${tag}: ONE launch for the key`);
};
