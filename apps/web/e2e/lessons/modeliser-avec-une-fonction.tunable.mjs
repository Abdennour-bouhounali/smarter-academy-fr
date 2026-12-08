// The places of `modeliser-avec-une-fonction` in « Le monde réglable » (kind `meter`: two taxis, then a kitchen scale),
// played BY HAND by `e2e/tunable-world.mjs`. The walk reads what a student reads — the rows of HIS table, the words of
// the driver or of Léa, the graduations of Léa's graph — and computes every answer itself (a tariff from two rows of
// the table, a meeting by walking the kilometres, the ladles from the formula Léa says); it never reads the lesson's
// answers. ONE UNKNOWN PER PLACE: the formula (blue taxi), the distance a sum pays for (green taxi), the comparison (two
// taxis), the tool (the kitchen). In each place a WRONG try first (the world runs it, tells no right number), then the
// right ones through the student's ways: digits typed, the arrows, the − + buttons, the choices clicked, a row tapped,
// the reading point dragged; one launch at the end.
import { warmupWalk } from '../lib/tunableWarmup.mjs';
import {
  flat,
  settled,
  held,
  read,
  said,
  rowsSeen,
  tariffOf,
  valueAt,
  xFor,
  crossOf,
  setHis,
  alive,
  announce,
  once,
} from '../lib/tunableMeter.mjs';

/** The first goals of a one-line place: three rides, then the formula — forgotten constant first when there is one. */
async function rideAndWrite(H, tag, xs, hows) {
  H.w.check(
    (await read(H, '[data-mt-table]')).includes('s’écriront ici'),
    `${tag}: his table is empty before he rides`,
  );
  H.w.check(!/\dx/.test(flat((await H.state()).formula)), `${tag}: the formula line does not write the formula yet`);
  for (const [i, x] of xs.entries()) {
    await setHis(H, { x }, [hows[i]]);
    if (i === 0) {
      await H.shot(`${tag} — before the first ride`);
      await H.press('Enter');
      await held(H);
      const rows = await rowsSeen(H);
      H.w.check(rows.length === 1 && rows[0][0] === x, `${tag}: the ride of ${x} is written in his table (${rows})`);
      await H.shot(`${tag} — the meter after the first ride`, { now: true });
      await H.idle();
      await settled(H);
      // the same ride again teaches nothing new: it does not count
      await H.pull();
      await settled(H);
      H.w.check((await H.scene()).served === 1, `${tag}: the same ride twice counts once`);
    } else {
      await H.pull();
      await settled(H);
    }
  }
  await H.until(() => window.__tunable.state().scene?.kind === 'write');
  await settled(H);
  const rows = await rowsSeen(H);
  H.w.check(rows.length === xs.length, `${tag}: one row per ride (${rows.length})`);
  const [a, b] = tariffOf(rows);
  // a WRONG formula first: the wrong number in front of x, nothing added
  await setHis(H, { a: a + 1, b: 0 }, [a > 9 ? 'type' : 'buttons', 'type']);
  await H.press('Enter');
  await held(H);
  const off = await H.scene();
  H.w.check(off.run.ok === false, `${tag}: a formula that is not the meter's is run, and leaves it`);
  H.w.check(Boolean(await H.page.$('[data-mt-read]')), `${tag}: what HIS formula gives is shown beside the meter`);
  const words = flat((await H.state()).say);
  H.w.check(
    words.includes('taformuledonne') && !/\dx/.test(words),
    `${tag}: Zéro says the two values, not the formula`,
  );
  await H.shot(`${tag} — his formula leaves the meter`, { now: true });
  await H.idle();
  await settled(H);
  H.w.check((await H.scene()).kind === 'write', `${tag}: the same meter — he changes HIS numbers`);
  await setHis(H, { a, b }, ['keys', 'type']);
  await H.shot(`${tag} — the formula from his table`);
  await H.pull();
  await settled(H);
  return [a, b];
}

// ───────────────────────── the blue taxi ─────────────────────────
async function taxiBleu(H) {
  H.w.check((await H.page.locator('[data-mt-car]').count()) === 1, 'taxi bleu: one taxi on the road');
  H.w.check(
    Boolean(await H.page.$('.mt-car [data-tw-zero="post"][data-tw-mount="seat"]')),
    'taxi bleu: Zéro sits IN the taxi — without his scooter',
  );
  const t = await rideAndWrite(H, 'taxi bleu', [4, 0, 10], ['buttons', 'keys', 'type']);
  H.w.check(t[1] > 0, `taxi bleu: at 0 km the meter already shows the pick-up charge (${t[1]} €)`);
  // —— one launch: another tariff, in the driver's words ——
  await once(H, 'taxi bleu');
  const m = (await said(H)).match(/(\d+)\s*€ de prise en charge, puis (\d+)\s*€ par kilomètre/);
  await setHis(H, { a: Number(m[2]), b: Number(m[1]) }, ['type']);
  await H.shot('taxi bleu — the one-launch tariff');
  await H.press('Enter');
}

// ───────────────────────── the green taxi ─────────────────────────
async function taxiVert(H) {
  H.w.check(Boolean(await H.page.$('[data-mt-car="green"]')), 'taxi vert: he has changed taxis');
  await settled(H);
  H.w.check(
    (await H.scene()).kind === 'reverse',
    'taxi vert: the place opens on its question — no ride, no formula to write',
  );
  H.w.check(
    (await read(H, '[data-mt-table]')).includes('s’écriront ici'),
    'taxi vert: his table is empty: the tariff is SAID, not found',
  );
  // the driver says her tariff; the formula line shows it
  const m = (await said(H)).match(/(\d+)\s*€ par kilomètre, sans prise en charge/);
  H.w.check(Boolean(m), 'taxi vert: the driver says her tariff');
  const t = [Number(m[1]), 0];
  H.w.check(
    flat((await H.state()).formula).includes(`g(x)=${t[0]}x`),
    `taxi vert: the formula line shows g(x) = ${t[0]}x (${flat((await H.state()).formula)})`,
  );
  await H.shot('taxi vert — the driver says her tariff');
  const euros = async () => Number((await said(H)).match(/payer (\d+)\s*€/)[1]);
  await announce(H, 'taxi vert', 'reverse', 'x', async () => xFor(t, await euros()), 1);
}

// ───────────────────────── the two taxis ─────────────────────────
async function deuxTaxis(H) {
  H.w.check((await H.page.locator('[data-mt-car]').count()) === 2, 'deux taxis: two taxis side by side');
  H.w.check(
    Boolean(await H.page.$('.mt-root [data-tw-zero="post"][data-tw-mount="foot"]')) &&
      !(await H.page.$('.mt-car [data-tw-zero]')),
    'deux taxis: Zéro watches from the pavement, on foot',
  );
  for (const [i, x] of [2, 4, 8, 12].entries()) {
    await setHis(H, { x }, [['buttons', 'keys', 'type', 'type'][i]]);
    await H.pull();
    await settled(H);
    if (i === 0)
      H.w.check((await H.page.locator('[data-mt-line] path').count()) === 0, 'deux taxis: one point draws no line');
    if (i === 1) {
      H.w.check(
        (await H.page.locator('[data-mt-line] path').count()) === 2,
        'deux taxis: two points of each taxi draw its line',
      );
      await H.shot('deux taxis — the two lines draw themselves');
      await H.theme();
      await H.shot('deux taxis — the two lines (dark)');
      await H.theme();
    }
  }
  // —— where they cost the same: a wrong distance first ——
  await H.until(() => window.__tunable.state().scene?.kind === 'meet');
  await settled(H);
  const rows = await rowsSeen(H);
  const [blue, green] = [tariffOf(rows, 0), tariffOf(rows, 1)];
  const m = crossOf(blue, green);
  const f = flat((await H.state()).formula);
  H.w.check(
    f.includes(`${blue[0]}x+${blue[1]}=${green[0]}x`),
    `deux taxis: the formula line asks the equation of the two prices (${f})`,
  );
  await setHis(H, { x: m + 1 }, ['type']);
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === false, 'deux taxis: not the same price at his distance');
  H.w.check(!flat((await H.state()).say).includes(`$${m}$km`), 'deux taxis: Zéro never says the meeting');
  H.w.check(!(await H.page.$('[data-mt-zones]')), 'deux taxis: the graph tells nothing before he has seen the meeting');
  await H.idle();
  await settled(H);
  await H.press('ArrowLeft');
  H.w.check((await H.scene()).his.x === m, `deux taxis: ← brings his distance to ${m} km`);
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === true, 'deux taxis: the two meters show the same price');
  H.w.check(
    (await H.page.locator('[data-mt-zones] rect').count()) === 2,
    'deux taxis: under the graph, who is cheaper before and after',
  );
  await H.shot('deux taxis — the same price, and the two zones', { now: true });
  await H.idle();
  // —— which one is cheaper: a wrong choice first ——
  await H.until(() => window.__tunable.state().scene?.kind === 'best');
  await settled(H);
  const km = async () => Number((await said(H)).match(/(\d+)\s*km/)[1]);
  const pickFor = (x) => {
    const d = valueAt(blue, x) - valueAt(green, x);
    return d < 0 ? 1 : d > 0 ? 2 : 3;
  };
  const n0 = (await H.scene()).nums;
  const right = pickFor(await km());
  await H.click(`[data-mt-pick="${right === 1 ? 2 : 1}"]`);
  await H.shot('deux taxis — he chooses a taxi');
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === false, 'deux taxis: the taxi he chose is not the cheaper one');
  await H.idle();
  await settled(H);
  H.w.check(JSON.stringify((await H.scene()).nums) !== JSON.stringify(n0), 'deux taxis: another ride is dealt');
  for (let n = 0; n < 6; n += 1) {
    if (!(await alive(H, 'best'))) break;
    const pick = pickFor(await km());
    if (n % 2) await H.press('ArrowRight', pick);
    else await H.click(`[data-mt-pick="${pick}"]`);
    H.w.check((await H.scene()).his.pick === pick, `deux taxis: his choice ${pick}`);
    await H.pull();
    await settled(H);
  }
  // —— one launch: other tariffs, no graph — the equation ——
  await once(H, 'deux taxis');
  H.w.check((await rowsSeen(H)).length === 0, 'deux taxis: other tariffs — his table starts again, empty');
  const words = await said(H);
  const b = words.match(/bleu demande (\d+)\s*€ de prise en charge, puis (\d+)\s*€ par kilomètre/);
  const g = words.match(/vert, (\d+)\s*€ par kilomètre, sans/);
  await setHis(H, { x: crossOf([Number(b[2]), Number(b[1])], [Number(g[1]), 0]) }, ['type']);
  await H.shot('deux taxis — the one-launch equation');
  await H.press('Enter');
}

// ───────────────────────── Léa's kitchen: THE TOOL ─────────────────────────
/** What Léa says: her scale's formula and the display the recipe wants. */
async function recipe(H) {
  const words = flat(await said(H));
  const f = words.match(/p\(x\)=(\d+)x\+(\d+)/);
  const y = words.match(/afficher(\d+)g/);
  return { t: [Number(f[1]), Number(f[2])], y: Number(y[1]) };
}
/** The reading point dragged by the mouse along the line, to the graduation of x. */
async function dragPoint(H, x) {
  const a = await H.page.locator('[data-mt-pt-hit]').boundingBox();
  const b = await H.page.locator(`[data-mt-xgrid="${x}"]`).boundingBox();
  if (!H.w.check(Boolean(a && b), `cuisine: the reading point and the graduation ${x} are on screen`)) return;
  const [ax, ay] = [a.x + a.width / 2, a.y + a.height / 2];
  await H.page.mouse.move(ax, ay);
  await H.page.mouse.down();
  await H.page.mouse.move((ax + b.x) / 2, ay, { steps: 5 });
  await H.page.mouse.move(b.x + b.width / 2, ay, { steps: 5 });
  await H.page.mouse.up();
  await H.page.waitForTimeout(300);
}
/** ↑ ↓ until the tool in his hand is `tool` (1 the table, 2 the graph, 3 the calculation). */
async function toolByKeys(H, tool) {
  for (let n = 0; n < 4 && (await H.scene()).his.tool !== tool; n += 1) await H.press('ArrowDown');
  H.w.check((await H.scene()).his.tool === tool, `cuisine: ↑ ↓ take the tool ${tool} in hand`);
}
/** ← → until the value `name` of his tool is `v` (a row of the table, the reading point). */
async function walkTo(H, name, v) {
  for (let n = 0; n < 20 && (await H.scene()).his[name] !== v; n += 1) {
    const now = (await H.scene()).his[name];
    await H.press(now == null || now < v ? 'ArrowRight' : 'ArrowLeft');
  }
  H.w.check((await H.scene()).his[name] === v, `cuisine: ← → bring his ${name} to ${v}`);
}
/** A launch whose tool gave no answer: nothing poured, Zéro says what HIS tool gave, never the right number. */
async function missWithout(H, tag, x, words) {
  await H.press('Enter');
  await held(H);
  const s = await H.scene();
  H.w.check(s.run.ok === false && s.run.still === true, `cuisine: ${tag} — a miss that pours nothing`);
  const say = flat((await H.state()).say);
  H.w.check(words.test(say), `cuisine: ${tag} — Zéro says what his tool gave (${say.slice(0, 80)})`);
  const screen = (await H.page.locator('[data-mt-screen]').textContent()).trim();
  H.w.check(!/\d/.test(screen), `cuisine: ${tag} — the scale shows nothing (${screen})`);
  H.w.check(
    !flat((await H.state()).formula).includes(`x=${x}`) || s.his.pt === x,
    `cuisine: ${tag} — the formula line does not carry the answer`,
  );
}

async function cuisine(H) {
  H.w.check(Boolean(await H.page.$('.mt-root--kitchen')), 'cuisine: he has arrived in the kitchen');
  H.w.check(!(await H.page.$('[data-mt-car]')), 'cuisine: no taxi in the kitchen');
  H.w.check(
    Boolean(await H.page.$('.mt-root [data-tw-zero="post"][data-tw-mount="foot"]')),
    'cuisine: Zéro stands at the counter, on foot — no scooter in a kitchen',
  );
  await H.until(() => window.__tunable.state().scene?.kind === 'tool');
  await settled(H);
  // Léa's table and graph are GIVEN; her formula is said and on the formula line
  const rows = await rowsSeen(H);
  H.w.check(rows.length >= 2, `cuisine: Léa's table is given, filled (${rows.length} rows)`);
  H.w.check((await H.page.locator('[data-mt-line] path').count()) === 1, 'cuisine: her graph is drawn');
  const grid = Number(await H.page.locator('[data-mt-graph]').getAttribute('data-mt-grid'));
  H.w.check(grid > 0, `cuisine: the graph's graduations are drawn (${grid} g a gridline)`);
  const r0 = await recipe(H);
  H.w.check(
    flat((await H.state()).formula).includes(`p(x)=${r0.t[0]}x+${r0.t[1]}`),
    'cuisine: the formula line shows the scale’s formula Léa says',
  );
  H.w.check(
    rows.every(([x, y]) => valueAt(r0.t, x) === y),
    'cuisine: every row of her table is the formula’s',
  );
  const inTable = (y) => rows.find(([, v]) => v === y)?.[0] ?? null;
  const exactOnGraph = (y) => y % grid === 0;
  await H.shot('cuisine — Léa’s table and graph, the tool not chosen yet');

  // —— a WRONG tool first: the table, which has no row for that display (by the mouse) ——
  let r = await recipe(H);
  let x = xFor(r.t, r.y);
  H.w.check(inTable(r.y) == null, `cuisine: the first recipe (${r.y} g) is not in the table`);
  const n0 = (await H.scene()).nums;
  await H.click(`[data-mt-row="${rows.at(-1)[0]}"]`);
  H.w.check((await H.scene()).his.tool === 1, 'cuisine: a row tapped takes the table in hand');
  await H.shot('cuisine — he answers with the table');
  await missWithout(H, 'the table has no such row', x, /pasdelignepour/);
  await H.shot('cuisine — his table has no row for it', { now: true });
  await H.idle();
  await settled(H);
  const s1 = await H.scene();
  H.w.check(s1.miss >= 1 && JSON.stringify(s1.nums) !== JSON.stringify(n0), 'cuisine: a miss, ANOTHER recipe');

  // —— the graph, its point BETWEEN two graduations (by the mouse) ——
  r = await recipe(H);
  x = xFor(r.t, r.y);
  H.w.check(
    !exactOnGraph(r.y) && inTable(r.y) == null,
    `cuisine: ${r.y} g is neither in the table nor on a graduation`,
  );
  await dragPoint(H, x);
  const s2 = await H.scene();
  H.w.check(s2.his.tool === 2 && s2.his.pt === x, `cuisine: the point dragged along the line to ${x} (${s2.his.pt})`);
  H.w.check(
    flat((await H.state()).formula).includes(`x\\approx${x}`),
    'cuisine: between two graduations the graph says « ≈ »',
  );
  await H.shot('cuisine — the reading point between two graduations');
  await missWithout(H, 'the graph only gives « environ »', x, /environ/);
  await H.shot('cuisine — the graph gives only « environ »', { now: true });
  await H.idle();
  await settled(H);

  // —— then each tool right once: the table and the graph by the keys, the calculation typed ——
  const used = new Set();
  let dark = false;
  for (let n = 0; n < 8; n += 1) {
    const s = await H.scene();
    if (!s || s.done || s.kind !== 'tool' || s.once) break;
    r = await recipe(H);
    x = xFor(r.t, r.y);
    if (inTable(r.y) != null) {
      await toolByKeys(H, 1);
      await walkTo(H, 'row', inTable(r.y));
      used.add(1);
    } else if (exactOnGraph(r.y)) {
      await toolByKeys(H, 2);
      await walkTo(H, 'pt', x);
      H.w.check(flat((await H.state()).formula).includes(`x=${x}`), 'cuisine: on a graduation the graph is exact');
      used.add(2);
    } else {
      await H.click('[data-mt-tool="3"]');
      await H.typeNumber(x);
      H.w.check((await H.scene()).his.calc === x, `cuisine: his number typed on the calculation line (${x})`);
      used.add(3);
    }
    await H.shot(`cuisine — he answers with tool ${[...used].at(-1)}`);
    if (!dark) {
      dark = true;
      await H.theme();
      await H.shot('cuisine — the tool in his hand (dark)');
      await H.theme();
    }
    await H.press('Enter');
    await held(H);
    H.w.check((await H.scene()).run.ok === true, `cuisine: ${r.y} g, exactly, with his tool`);
    const screen = (await H.page.locator('[data-mt-screen]').textContent()).replace(/[\s  ]/g, '');
    H.w.check(screen === `${r.y}g`, `cuisine: the scale shows ${r.y} g (${screen})`);
    await H.idle();
    await settled(H);
  }
  H.w.check(used.size === 3, `cuisine: each of the three tools right once (${[...used]})`);

  // —— one launch: a value only the calculation gives exactly; a digit takes the calculation in hand ——
  await once(H, 'cuisine');
  r = await recipe(H);
  x = xFor(r.t, r.y);
  H.w.check(
    inTable(r.y) == null && !exactOnGraph(r.y),
    'cuisine: the one-launch value is in neither the table nor the graph',
  );
  await H.typeNumber(x);
  const s3 = await H.scene();
  H.w.check(s3.his.tool === 3 && s3.his.calc === x, 'cuisine: the digits typed take the calculation in hand');
  await H.shot('cuisine — the one-launch recipe, by the calculation');
  await H.press('Enter');
}

export default {
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/3e\/organisation_gestion_donnees_fonctions\//,
      questions: 6,
    }),
    'taxi-bleu': taxiBleu,
    'taxi-vert': taxiVert,
    'deux-taxis': deuxTaxis,
    cuisine,
  },
  // « Ton exemple » of the kitchen's lesson window: the tool he answered his last recipe with
  examples: { cuisine: /tu as choisi le calcul/ },
};
