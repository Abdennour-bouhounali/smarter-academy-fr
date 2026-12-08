// The gestures of each atelier of « Mon labo », played by hand (real mouse) by `apps/web/e2e/lab-workbench.mjs`.
// `gestures[<tool id>](hand)` — `hand` is `makeHand` of `./kit.mjs`. Every atelier plays each of its views with `sweep`
// (every stepper, slider, free handle, « go », then its ways back), then its own gestures: drags onto a target, runs
// whose result is recomputed with the atelier's logic file `workbench/<name>.js`.

/** Each view of the atelier, swept; `opts(tab)` gives the sweep's options of a view. Returns nothing. */
export const everyView = async (h, opts = () => ({})) => {
  const tabs = await h.tabs();
  for (const t of tabs.length ? tabs : ['(one view)']) {
    if (tabs.length) await h.tab(t);
    await h.sweep(`view ${t}`, opts(t));
    await h.shot(`played ${t}`);
  }
  if (tabs.length) await h.tab(tabs[0]);
};

export const gestures = {};

/** The zoom's thumb dragged along the ruler; the winch's wheels dragged onto the other row cancel in pairs. */
gestures['power-winch'] = async (h) => {
  const { page, check } = h;
  const n = async () => Number(await h.data('labN'));
  await h.tab('zoom');
  const [lo, hi] = await h.logic('powerAtelier', (m) => m.ZOOM);
  const track = await page.locator(h.q('.pa-ruler__track')).boundingBox();
  const n0 = await n();
  const r = await h.dragBy('[data-lab-drag="zoom"]', (5 / (hi - lo)) * track.width, 0, { label: 'the zoom thumb' });
  const n1 = await n();
  check(r?.followed, 'the zoom thumb follows the mouse');
  const thumb = await page.locator(h.q('[data-lab-drag="zoom"]')).boundingBox();
  const under = Math.round(lo + ((thumb.x + thumb.width / 2 - track.x) / track.width) * (hi - lo));
  check(n1 === n0 + 5 && under === n1, `dragged five ticks right: 10^${n0} → 10^${n1}, the thumb on the tick 10^${under}`);
  check((await h.attr('[data-lab-viewer]', 'data-lab-viewer')) === String(n1), 'the viewer shows the same power');
  const prefix = await h.logic('powerAtelier', (m, k) => m.prefixOf(k)?.name ?? '', n1);
  check(((await h.attr('[data-lab-prefix]', 'data-lab-prefix')) ?? '') === prefix, `its prefix « ${prefix} » (powerAtelier.prefixOf)`);
  await h.guard('zoom dragged');
  for (const [hook, d] of [['[data-lab-zoom="out"]', 1], ['[data-lab-zoom="in"]', -1]]) {
    const a = await n();
    await h.click(hook, hook);
    check((await n()) === a + d, `${hook}: 10^${a} → 10^${await n()}`);
    await h.guard(hook);
  }
  for (const [dir, d] of [['next', 1], ['prev', -1]]) {
    const a = await n();
    const want = await h.logic('powerAtelier', (m, [k, s]) => m.nextLandmark(k, s), [a, d]);
    if (want == null) continue;
    await h.click(`[data-lab-jump="${dir}"]`, `jump ${dir}`);
    check((await n()) === want, `jump ${dir}: 10^${a} → 10^${await n()} (powerAtelier.nextLandmark: ${want})`);
    await h.guard(`jump ${dir}`);
  }
  const lm = (await page.$$eval(h.q('[data-lab-landmark]'), (els) => els.map((e) => e.dataset.labLandmark)))[3];
  if (lm) {
    await h.click(`[data-lab-landmark="${lm}"]`, `landmark ${lm}`);
    const e = await h.logic('powerAtelier', (m, id) => m.landmarkOf(id).e, lm);
    check((await n()) === e, `the landmark ${lm} sets 10^${e}`);
    await h.guard(`landmark ${lm}`);
  }
  await h.shot('zoom played');
  // the winch: a wheel « × » carried onto the « ÷ » row — one pair gone, the exponent kept
  await h.tab('winch');
  await h.chips('winch-mode', { restore: false });
  await page.click(h.q('[data-lab-chip="winch-mode:wheels"]'));
  await h.settle('wheels');
  const ud = async () => [Number(await h.data('labUp')), Number(await h.data('labDown'))];
  const [u0, d0] = await ud();
  const e0 = await n();
  const w = await h.dragBy('[data-lab-wheel="up"]', 0, 0, { to: '[data-lab-row="down"]', label: 'a wheel ×', hold: 150, ghost: '.pa-ghost' });
  check(w?.followed, 'the wheel follows the mouse');
  const [u1, d1] = await ud();
  check(u1 === u0 - 1 && d1 === d0 - 1, `the wheel × laid on the ÷ row: a pair cancels (${u0}/${d0} → ${u1}/${d1})`);
  check((await n()) === e0, `the cabin stays on 10^${e0} (${await n()})`);
  await h.guard('wheel dragged onto the other row');
  for (const row of ['up', 'down']) {
    const [a, b] = await ud();
    await h.click(`[data-lab-add="${row}"]`, `add ${row}`);
    const [c, d] = await ud();
    check(row === 'up' ? c === a + 1 && d === b : d === b + 1 && c === a, `+ on the ${row} row: one wheel more`);
    check((await n()) === c - d, `the cabin on 10^${c - d} (winchExp: up − down)`);
    await h.guard(`add ${row}`);
  }
  const [u2, d2] = await ud();
  const k = await h.logic('powerAtelier', (m, [up, down]) => m.simplified({ up, down }), [u2, d2]);
  await h.go('true', { label: '« Simplifier »' }).catch(() => null);
  const [u3, d3] = await ud();
  check(u3 === k.up && d3 === k.down, `« Simplifier »: ${u2}/${d2} → ${u3}/${d3} (powerAtelier.simplified: ${k.up}/${k.down})`);
  await h.shot('wheels simplified');
  await page.click(h.q('[data-lab-chip="winch-mode:product"]'));
  await h.settle('product');
  await h.step('p');
  await h.step('q');
  const ex = async (name) => Number((await h.text(`[data-lab-value="${name}"]`)).match(/\^\{(-?\d+)\}/)?.[1] ?? (await h.text(`[data-lab-value="${name}"]`)));
  const [p, qv] = [await ex('p'), await ex('q')];
  check((await n()) === p + qv, `product: 10^${p} × 10^${qv} = 10^${await n()} (winchExp: ${p + qv})`);
  const merge = await h.attr('[data-lab-merge]', 'data-lab-merge');
  await h.click('[data-lab-merge]', 'merge');
  check((await h.attr('[data-lab-merge]', 'data-lab-merge')) !== merge, 'the two stacks merge');
  await h.guard('merge');
  await h.click('[data-lab-merge]', 'split');
  await page.click(h.q('[data-lab-chip="winch-mode:power"]'));
  await h.settle('power');
  await h.step('r');
  await h.step('times');
  const [rr, tt] = [await ex('r'), await ex('times')];
  check((await n()) === rr * tt, `power: (a^${rr})^${tt} = a^${await n()} (winchExp: ${rr * tt})`);
  await h.shot('winch played');
  // compare: a slot chosen, a landmark put in it, the two swapped — the ratio is a − b
  await h.tab('compare');
  const ab = async () => [Number(await h.data('labA')), Number(await h.data('labB'))];
  await h.click('[data-lab-slot="b"]', 'the slot b');
  const lms = await page.$$eval(h.q('[data-lab-landmark]'), (els) => els.map((e) => e.dataset.labLandmark));
  for (const id of [lms[1], lms.at(-2)].filter(Boolean)) {
    const [a0, b0] = await ab();
    await h.click(`[data-lab-landmark="${id}"]`, `landmark ${id}`);
    const [a1, b1] = await ab();
    const e = await h.logic('powerAtelier', (m, k) => m.landmarkOf(k).e, id);
    check(a1 === e || b1 === e, `${id} (10^${e}) put in a slot (${a0}/${b0} → ${a1}/${b1})`);
    check(Number(await h.data('labRatio')) === a1 - b1, `the ratio is 10^${await h.data('labRatio')} (a − b = ${a1 - b1})`);
    await h.guard(`landmark ${id} compared`);
  }
  const [a2, b2] = await ab();
  await h.click('[data-lab-swap]', '« Échanger »');
  const [a3, b3] = await ab();
  check(a3 === b2 && b3 === a2 && Number(await h.data('labRatio')) === b2 - a2, `swapped: ${a2}/${b2} → ${a3}/${b3}, ratio ${await h.data('labRatio')}`);
  await h.guard('swap');
  await h.shot('compared');
  await h.tab('table');
  await h.pickAll('data-lab-cell', { max: 3 });
  await everyView(h, () => ({ skip: ['true'] }));
};

/** The square's corner pulled by the mouse; the ruler zooms; the calculator's √ — each against `rootAtelier.js`. */
gestures['root-ruler'] = async (h) => {
  const { page, check } = h;
  const num = async (k) => Number(await h.data(k));
  const sq = (mode, side, area) =>
    h.logic('rootAtelier', (m, [mo, s, a]) => m.squareOf(mo, Math.round(s * 10), a), [mode, side, area]);
  await h.tab('square');
  if ((await h.data('labMode')) !== 'side') await h.click('[data-lab-chip="mode:side"]', 'mode side');
  const s0 = await num('labSide');
  const r = await h.dragBy('[data-lab-drag="corner"]', 45, -45, { label: 'the corner' });
  check(r?.followed, 'the corner follows the mouse');
  const s1 = await num('labSide');
  check(s1 > s0, `the corner pulled out: the side grows (${s0} → ${s1})`);
  const want = await sq('side', s1, 0);
  check(Math.abs((await num('labArea')) - want.area) < 1e-9, `side ${s1}: area ${await num('labArea')} (squareOf: ${want.area})`);
  await h.guard('corner pulled');
  const r2 = await h.dragBy('[data-lab-drag="corner"]', -45, 45, { label: 'the corner back' });
  check(r2?.followed && (await num('labSide')) < s1, `the corner pushed in: the side shrinks (${s1} → ${await num('labSide')})`);
  await h.guard('corner pushed');
  await h.shot('corner pulled');
  await h.click('[data-lab-chip="mode:area"]', 'mode area');
  await h.slide('area');
  const a = await num('labArea');
  const w2 = await sq('area', 0, a);
  check(Math.abs((await num('labSide')) - Math.round(w2.side * 100) / 100) < 0.006, `area ${a}: side ${await num('labSide')} (√${a} ≈ ${w2.side.toFixed(3)})`);
  // the ruler zooms in until √A is exact or the last zoom, each frame the logic file's — on an area that is NOT a
  // perfect square (a perfect one is exact at once and the ruler has nothing to zoom)
  for (let i = 0; i < 3 && (await h.logic('rootAtelier', (m, A) => m.isPerfect(A), await num('labArea'))); i++)
    await h.click('[data-lab-step="area+"]', 'area +');
  check(!(await h.logic('rootAtelier', (m, A) => m.isPerfect(A), await num('labArea'))), `a non-perfect area: ${await num('labArea')}`);
  await h.tab('ruler');
  for (let z = 0; z < 4; z++) {
    const [areaH, zoom] = [Math.round((await num('labArea')) * 100), await num('labZoom')];
    const f = await h.logic('rootAtelier', (m, [A, Z]) => m.frameAt(A, Z), [areaH, zoom]);
    check(
      Math.abs((await num('labLow')) - f.low) < 1e-9 && Math.abs((await num('labHigh')) - f.high) < 1e-9,
      `zoom ${zoom}: ${await h.data('labLow')} ≤ √${areaH / 100} ≤ ${await h.data('labHigh')} (frameAt: ${f.low}, ${f.high})`,
    );
    const can = await page.$eval(h.q('[data-lab-zoom-in]'), (e) => !e.disabled).catch(() => false);
    if (z === 0) check(can, `√${areaH / 100} is not exact at the unit: « Zoomer » is open`);
    if (!can) break;
    await h.click('[data-lab-zoom-in]', 'zoom in');
    check((await num('labZoom')) === zoom + 1, `zoom in: ${zoom} → ${await num('labZoom')}`);
    await h.guard(`zoom in ${zoom + 1}`);
  }
  await h.shot('ruler zoomed in');
  while (await page.$eval(h.q('[data-lab-zoom-out]'), (e) => !e.disabled).catch(() => false)) await h.click('[data-lab-zoom-out]', 'zoom out');
  check((await num('labZoom')) === 0, 'zoom out to the unit again');
  await h.guard('zoomed out');
  // the calculator
  await h.tab('calc');
  for (const k of ['C', '5', '0']) await h.click(`[data-lab-key="${k}"]`, `key ${k}`);
  check((await h.data('labCalc')) === '50', `the keys write 50 (${await h.data('labCalc')})`);
  const c = await h.logic('rootAtelier', (m) => m.calculatorOf(50));
  check((await h.text('.ra-lcd__out')) === c.screen, `the screen shows ${await h.text('.ra-lcd__out')} (calculatorOf: ${c.screen})`);
  check((await h.text('.ra-lcd__back')) === c.back, `Ans² shows ${await h.text('.ra-lcd__back')} (calculatorOf: ${c.back})`);
  await h.guard('calculator 50');
  await h.shot('calculator √50');
  await h.click('[data-lab-key="⌫"]', '⌫');
  check((await h.data('labCalc')) === '5', '⌫ erases one digit');
  await h.click('[data-lab-key="0"]', 'key 0');
  await h.click('[data-lab-calc-send]', '« Voir ce carré »');
  check((await h.data('labView')) === 'square' && (await num('labArea')) === 50, '« Voir ce carré »: the square of area 50');
  await h.guard('calc sent to the square');
  // the snail grows by one triangle, and back
  await h.tab('snail');
  const n0 = await num('labSnail');
  await h.click('[data-lab-snail-add]', 'snail +');
  check((await num('labSnail')) === n0 + 1, `the snail grows (${n0} → ${await num('labSnail')})`);
  await h.click('[data-lab-snail-remove]', 'snail −');
  check((await num('labSnail')) === n0, 'and shrinks back');
  await h.guard('snail');
  await everyView(h);
};

/** The kiosk: numbers and modules dragged onto the line, every run's exit recomputed with `machineAtelier.outOf`. */
gestures['free-kiosk'] = async (h) => {
  const { page, check } = h;
  const out = (mods, x) => h.logic('machineAtelier', (m, [k, v]) => m.outOf(m.parseMods(k), v), [mods, x]);
  const agrees = async (label, which = 'a') => {
    const mods = await h.data(which === 'a' ? 'labMods' : 'labModsB');
    const x = Number(await h.data('labX'));
    const got = await h.data(which === 'a' ? 'labOut' : 'labOutB');
    const want = await out(mods, x);
    check(Number(got) === want, `${label}: ${which === 'a' ? 'f' : 'g'}(${x}) = ${got} with [${mods}] (machineAtelier.outOf: ${want})`);
  };
  if ((await h.data('labCompare')) === 'on' || (await h.data('labMystery')) !== 'off') await h.click('[data-lab-chip="mode:one"]', 'mode one');
  await h.go('one', { label: '« Lancer »', change: false }); // the number on arrival has already run: it runs again
  await agrees('« Lancer »');
  // a number token carried onto the line
  const tokens = await page.$$eval(h.q('[data-lab-drag^="x:"]'), (els) => els.map((e) => e.dataset.labDrag));
  const tok = tokens.at(-1);
  const runs0 = Number(await h.data('labRuns'));
  const r = await h.dragBy(`[data-lab-drag="${tok}"]`, 0, 0, { to: '[data-lab-line="a"]', label: `the number ${tok}`, hold: 150, ghost: '.mx-ghost' });
  check(r?.followed, 'a ghost of the number follows the hand');
  check((await h.data('labX')) === tok.slice(2), `the number ${tok.slice(2)} laid on the line enters it (x = ${await h.data('labX')})`);
  check(Number(await h.data('labRuns')) >= runs0, `it is written in the table (${runs0} → ${await h.data('labRuns')})`);
  await agrees(`the number ${tok.slice(2)} dragged in`);
  await h.guard('number dragged onto the line');
  await h.shot('a number dragged onto the line');
  // a module of the tray carried onto the line, then carried back to the tray
  const mods0 = await h.data('labMods');
  const n0 = mods0 ? mods0.split('|').length : 0;
  const kind = (await page.$$eval(h.q('[data-lab-drag^="tray:"]'), (els) => els.map((e) => e.dataset.labDrag)))[1];
  if (n0 < 3) {
    await h.dragBy(`[data-lab-drag="${kind}"]`, 0, 0, { to: '[data-lab-line="a"]', label: `the module ${kind}`, hold: 150, ghost: '.mx-ghost' });
    const mods1 = await h.data('labMods');
    check(mods1.split('|').length === n0 + 1 && mods1.includes(kind.slice(5)), `the module ${kind.slice(5)} laid on the line (${mods0} → ${mods1})`);
    await h.guard('module dragged onto the line');
    await h.go('one', { label: '« Lancer » with the new module' });
    await agrees('a run through the new module');
    await h.shot('a module dragged onto the line');
    // the module laid may sit anywhere on the line: the LAST one is carried back, and only it must leave
    const ids = await page.$$eval(h.q('[data-lab-line="a"] [data-lab-mod]'), (els) => els.map((e) => e.dataset.labMod));
    const last = ids.at(-1);
    const left = mods1.split('|').filter((_, i) => i !== ids.length - 1).join('|');
    await h.dragBy(`[data-lab-mod="${last}"] .mx-mod__grip`, 0, 0, { to: '[data-lab-tray]', label: 'the module back to the tray', hold: 150 });
    check((await h.data('labMods')) === left, `carried back to the tray, it leaves the line (${mods0} → ${mods1} → ${await h.data('labMods')}; ${last} carried)`);
    await h.guard('module dragged back to the tray');
  }
  // a module's number stepped, moved, removed — and the exit follows
  const first = (await page.$$eval(h.q('[data-lab-line="a"] [data-lab-mod]'), (els) => els.map((e) => e.dataset.labMod)))[0];
  if (await page.$(h.q(`[data-lab-mod-step="${first}+"]`))) {
    const a = await h.data('labMods');
    await h.click(`[data-lab-mod-step="${first}+"]`, 'module +');
    check((await h.data('labMods')) !== a, `module + changes its number (${a} → ${await h.data('labMods')})`);
    await h.go('one', { label: '« Lancer » after module +' });
    await agrees('after module +');
    await h.click(`[data-lab-mod-step="${first}-"]`, 'module −');
    check((await h.data('labMods')) === a, 'module − brings it back');
  }
  const ms = await h.data('labMods');
  if (ms.split('|').length > 1) {
    await h.click(`[data-lab-mod-move="${first}>"]`, 'module later');
    const sw = await h.data('labMods');
    check(sw !== ms && sw.split('|').sort().join() === ms.split('|').sort().join(), `▸ swaps two modules (${ms} → ${sw})`);
    await h.go('one', { label: '« Lancer » after the swap' });
    await agrees('after the swap');
    const back2 = (await page.$$eval(h.q('[data-lab-line="a"] [data-lab-mod]'), (els) => els.map((e) => e.dataset.labMod)))[1];
    await h.click(`[data-lab-mod-move="${back2}<"]`, 'module earlier');
    check((await h.data('labMods')) === ms, '◂ puts it back');
  }
  await h.guard('modules moved');
  await h.go('five', { label: '« Lancer cinq »' });
  for (const cell of (await page.$$eval(h.q('[data-lab-run]'), (els) => els.map((e) => e.dataset.labRun))).slice(0, 5)) {
    const [x, y] = cell.split(':').map(Number);
    check(y === (await out(await h.data('labMods'), x)), `the table's ${x} → ${y} (outOf)`);
  }
  await h.shot('five numbers run');
  await h.click('[data-lab-clear]', '« Vider le tableau »');
  check(Number(await h.data('labRuns')) === 0, '« Vider le tableau » empties it');
  await h.guard('table emptied');
  // two machines
  await h.click('[data-lab-chip="mode:compare"]', 'mode compare');
  await h.go('one', { label: '« Lancer » two machines' });
  await agrees('two machines, f');
  await agrees('two machines, g', 'b');
  await h.shot('two machines run');
  await h.click('[data-lab-chip="mode:mystery"]', 'mode mystery');
  const cur = await h.data('labMystery');
  await h.click('[data-lab-curtain]', 'the curtain');
  check((await h.data('labMystery')) !== cur, `the curtain moves (${cur} → ${await h.data('labMystery')})`);
  await h.click('[data-lab-curtain]', 'the curtain again');
  await h.click('[data-lab-mystery-next]', 'another mystery');
  await h.guard('mystery');
  await h.click('[data-lab-chip="mode:one"]', 'mode one');
  await everyView(h, () => ({ noDrag: ['x:', 'tray:'] }));
};

/** The curve wall: the cursor, the level line, his handles, the sweep — each reading recomputed with `curveStudio.js`. */
gestures['curve-wall'] = async (h) => {
  const { page, check } = h;
  const reading = async (label) => {
    const [sit, x, y] = [await h.data('labSituation'), Number(await h.data('labX')), Number(await h.data('labY'))];
    const own = (await h.data('labOwn'))?.split(';').map(Number) ?? null;
    const points = (await h.data('labPoints')) === 'on';
    const want = await h.logic('curveStudio', (m, [id, X, Y, o, p]) => {
      const S = m.situationById(id);
      const c = m.curveOf(S, o);
      const img = m.imageAt(c, X, S.prec ?? 1, p);
      return { image: img.known ? `${img.exact ? '' : '~'}${img.y}` : '?', hits: m.hitsAttr(m.levelHits(c, Y, p)) };
    }, [sit, x, y, own, points]);
    check((await h.data('labImage')) === want.image, `${label}: the image of ${x} is ${await h.data('labImage')} (curveStudio.imageAt: ${want.image})`);
    check((await h.data('labHits')) === want.hits, `${label}: the antecedents of ${y} are ${await h.data('labHits')} (levelHits: ${want.hits})`);
  };
  await h.tab('read');
  await reading('on arrival');
  const x0 = Number(await h.data('labX'));
  const r = await h.dragBy('.cs-cursor__knob', 90, 0, { label: 'the cursor' });
  check(r?.followed, 'the cursor follows the mouse');
  check(Number(await h.data('labX')) > x0, `dragged right, x grows (${x0} → ${await h.data('labX')})`);
  await reading('cursor dragged');
  await h.guard('cursor dragged');
  const y0 = Number(await h.data('labY'));
  const r2 = await h.dragBy('[data-lab-level] g', 0, -60, { label: 'the level line' });
  check(r2?.followed, 'the level line follows the mouse');
  check(Number(await h.data('labY')) > y0, `dragged up, the level rises (${y0} → ${await h.data('labY')})`);
  await reading('level dragged');
  await h.guard('level dragged');
  await h.shot('cursor and line dragged');
  for (const d of ['right', 'left', 'up', 'down']) {
    const a = await h.snap();
    await h.click(`[data-lab-move="${d}"]`, `pad ${d}`);
    check(!h.same(a, await h.snap()), `pad ${d}: the cursor or the line moves`);
    await reading(`pad ${d}`);
    await h.guard(`pad ${d}`);
  }
  const cells = await page.$$eval(h.q('[data-lab-cell]'), (els) => els.map((e) => e.dataset.labCell));
  if (cells.length) {
    const c = cells[Math.floor(cells.length / 2)];
    await h.click(`[data-lab-cell="${c}"]`, `the table's ${c}`);
    await reading(`a column of the table (${c})`);
    await h.guard('table cell');
  }
  for (const m of ['max', 'min', 'vary']) {
    const before = await h.data('labMarks');
    await h.click(`[data-lab-mark="${m}"]`, `mark ${m}`);
    check((await h.data('labMarks')) !== before, `mark ${m} toggles (${before} → ${await h.data('labMarks')})`);
    await h.guard(`mark ${m}`);
  }
  await h.shot('marks on');
  for (const m of ['max', 'min', 'vary']) await h.click(`[data-lab-mark="${m}"]`, `mark ${m} off`);
  check((await h.data('labMarks')) === '', 'the marks toggled off again');
  await h.click('[data-lab-toggle="points"]', 'the table only');
  check((await h.data('labPoints')) === 'on', 'points only: on');
  await reading('points only');
  await h.click('[data-lab-toggle="points"]', 'points off');
  if (await page.$(h.q('[data-lab-toggle="compare"]'))) {
    await h.click('[data-lab-toggle="compare"]', 'compare');
    check((await h.data('labCompare')) === 'on', 'the twin curve is on');
    await h.guard('compare');
    await h.shot('compared');
    await h.click('[data-lab-toggle="compare"]', 'compare off');
  }
  // his own curve: a handle pulled up
  await h.situation((await h.situations())[0]);
  check((await h.data('labMode')) === 'own', '« À moi » opens the drawing');
  const own0 = await h.data('labOwn');
  const r3 = await h.dragBy('[data-lab-handle="4"]', 0, -70, { label: 'his handle 4' });
  check(r3?.followed, 'his handle follows the mouse');
  const own1 = await h.data('labOwn');
  check(own1 !== own0 && Number(own1.split(';')[4]) > Number(own0.split(';')[4]), `the handle pulled up: the 5th height rises (${own0.split(';')[4]} → ${own1.split(';')[4]})`);
  check(own1.split(';').filter((v, i) => v !== own0.split(';')[i]).length === 1, 'only that height changed');
  await h.guard('handle dragged');
  await h.shot('his own curve');
  // one image only: the sweep runs to the end; a figure dragged
  await h.tab('sweep');
  await h.go('sweep', { label: '« Balayer »' });
  const meets = await h.data('labMeets');
  const sw = Number(await h.data('labSweep'));
  const want = await h.logic('curveStudio', (m, x) => m.sweepOf(x).map((s) => `${s.id}:${s.ys.length}`).join(';'), sw);
  check(meets === want, `after the sweep (x = ${sw}): ${meets} (sweepOf: ${want})`);
  const first = (await page.$$eval(h.q('[data-lab-shape]'), (els) => els.map((e) => e.dataset.labShape)))[0];
  const a = Number(await h.data('labSweep'));
  await h.dragBy(`[data-lab-shape="${first}"] svg`, -60, 0, { label: 'the sweep bar' });
  check(Number(await h.data('labSweep')) !== a, `the bar dragged on a figure moves (${a} → ${await h.data('labSweep')})`);
  await h.guard('sweep dragged');
  await everyView(h);
};

/** The return pipe: undo pieces dragged into the slots, the ticket run back — `reverseAtelier.checkRun` says what comes out. */
gestures['return-pipe'] = async (h) => {
  const { page, check } = h;
  const parse = `(s) => s.split('|').filter(Boolean).map((p) => { const [k, n] = p.split(':'); return [k, Number(n)]; })`;
  const want = (fn, arg) => h.logic('reverseAtelier', fn, { ...arg, parse });
  await h.tab('pipe');
  await h.situation((await h.situations())[2]);
  // empty the slots by dragging each placed piece off the line
  for (let i = 0; i < 4; i++) {
    const placed = await page.$$eval(h.q('[data-lab-undo-placed]'), (els) => els.map((e) => e.dataset.labUndoPlaced));
    if (!placed.length) break;
    const r = await h.dragBy(`[data-lab-undo-placed="${placed[0]}"]`, 0, 0, { to: '[data-lab-formula]', label: `the piece ${placed[0]} off the line`, hold: 120 });
    check(r && (await count(h)) === placed.length - 1, `the piece ${placed[0]} dragged off the line leaves it`);
    await h.guard('piece dragged off');
  }
  const mods = await h.data('labMods');
  const y = Number(await h.data('labY'));
  const inv = await want((m, a) => m.undoAuto((0, eval)(a.parse)(a.mods)).map(m.pieceId), { mods });
  for (const [k, id] of inv.entries()) {
    const r = await h.dragBy(`[data-lab-undo-pick="${id}"]`, 0, 0, { to: `[data-lab-undo-slot="${k}"]`, label: `the piece ${id}`, hold: 120, ghost: '.ra-ghost' });
    check(r?.followed, `the piece ${id}: a ghost follows the hand`);
    check((await h.data('labUndo')).split('|')[k] === id, `the piece ${id} laid in slot ${k} (${await h.data('labUndo')})`);
    await h.guard(`piece ${id} laid`);
  }
  await h.shot('the way back laid by hand');
  await h.go('true', { label: '« Remonter »' });
  check((await h.data('labStage')) !== 'run', 'the ticket has come back up');
  const run = await want((m, a) => {
    const r = m.checkRun((0, eval)(a.parse)(a.mods), a.y, (0, eval)(a.parse)(a.undo));
    return { xs: r.xs.map(m.valAttr).join(';'), outs: r.outs.map(m.valAttr).join(';'), same: r.same ? 'yes' : 'no' };
  }, { mods, y, undo: await h.data('labUndo') });
  check((await h.data('labX')) === run.xs, `the number found: ${await h.data('labX')} (checkRun: ${run.xs})`);
  check((await h.data('labBack')) === run.outs && (await h.data('labSame')) === 'yes', `fed forward it gives the ticket ${y} back (${await h.data('labBack')}, same ${await h.data('labSame')})`);
  const solved = await want((m, a) => m.solve((0, eval)(a.parse)(a.mods), a.y).map(m.valAttr).sort().join(';'), { mods, y });
  check((await h.data('labX')).split(';').sort().join(';') === solved, `it is the antecedent (reverseAtelier.solve: ${solved})`);
  await h.shot('the ticket ran back');
  // the ticket stepped: the run is undone, run again
  await h.step('y');
  // the pieces in the WRONG order (when there are two or more): checkRun decides, the screen agrees
  if (inv.length > 1) {
    const wrong = [...inv].reverse();
    for (const [k, id] of wrong.entries())
      await h.dragBy(`[data-lab-undo-pick="${id}"]`, 0, 0, { to: `[data-lab-undo-slot="${k}"]`, label: `the piece ${id}`, hold: 120 });
    await h.go('true', { label: '« Remonter » the other order' });
    const r2 = await want((m, a) => (m.checkRun((0, eval)(a.parse)(a.mods), a.y, (0, eval)(a.parse)(a.undo)).same ? 'yes' : 'no'), { mods, y: Number(await h.data('labY')), undo: await h.data('labUndo') });
    check((await h.data('labSame')) === r2, `the other order: same = ${await h.data('labSame')} (checkRun: ${r2})`);
    await h.shot('the other order');
  }
  await h.click('[data-lab-auto]', '« Dans l’ordre inverse »');
  check((await h.data('labUndo')) === inv.join('|'), `« Dans l’ordre inverse » lays ${inv.join('|')}`);
  await h.guard('auto');
  // the graph: the reader and the ticket's line dragged
  await h.tab('graph');
  const rd0 = await h.attr('[data-lab-read]', 'data-lab-read');
  const r3 = await h.dragBy('[data-lab-reader] rect', 70, 0, { label: 'the reader' });
  check(r3?.followed, 'the reader follows the mouse');
  const rd = await h.attr('[data-lab-read]', 'data-lab-read');
  check(rd !== rd0, `the reading moves (${rd0} → ${rd})`);
  const rc = await want((m, a) => m.valAttr(m.readCheck((0, eval)(a.parse)(a.mods), a.y, a.rd).out), { mods: await h.data('labMods'), y: Number(await h.data('labY')), rd: Number(rd) });
  check((await h.attr('[data-lab-read-out]', 'data-lab-read-out')) === rc, `fed forward, ${rd} gives ${rc} (readCheck)`);
  await h.guard('reader dragged');
  const y1 = await h.data('labY');
  const r4 = await h.dragBy('[data-lab-level] rect', 0, -40, { label: 'the ticket line' });
  // the graph's window is cut around the ticket (`graphWindow(mods, y, xs)`): the line must still go where the hand goes
  const py = (r) => (r ? Math.round(r.y + r.height / 2) : null);
  check(
    r4?.followed && (await h.data('labY')) !== y1,
    `the ticket line dragged 40 px up follows the hand: y ${y1} → ${await h.data('labY')}, handle at ${py(r4?.before)} → ${py(r4?.mid)} → ${py(r4?.after)} px`,
  );
  await h.guard('level dragged');
  await h.shot('graph read by hand');
  // the zero product: the number line dragged
  await h.tab('product');
  const px = await h.data('labPx');
  const line = await page.locator(h.q('[data-lab-px-line]')).boundingBox();
  await page.mouse.move(line.x + line.width * 0.3, line.y + line.height / 2);
  await page.mouse.down();
  await page.mouse.move(line.x + line.width * 0.7, line.y + line.height / 2, { steps: 8 });
  await page.mouse.up();
  await h.settle('px line');
  check((await h.data('labPx')) !== px, `the number line dragged: x ${px} → ${await h.data('labPx')}`);
  const pw = Number(await h.data('labProduct'));
  check((Number(await h.data('labProduct')) === 0) === ((await h.data('labZero')) === 'yes'), `the product ${pw}: zero = ${await h.data('labZero')}`);
  await h.guard('px line dragged');
  await everyView(h, () => ({ skip: ['true'] }));
};
const count = (h) => h.count('[data-lab-undo-placed]');

/** The prime ladder: primes dragged onto what is left, the run « Tout seul », the sieve — against `primeAtelier.js`. */
gestures['prime-atelier'] = async (h) => {
  const { page, check } = h;
  await h.tab('ladder');
  if (await page.$eval(h.q('[data-lab-clear-ladder]'), (e) => !e.disabled).catch(() => false)) await h.click('[data-lab-clear-ladder]', '« Effacer »');
  const n = Number(await h.data('labN'));
  const fs = await h.logic('primeAtelier', (m, k) => m.powersOf(k), n);
  const tokens = (await page.$$eval(h.q('[data-lab-drag^="p:"]'), (els) => els.map((e) => Number(e.dataset.labDrag.slice(2)))));
  // a prime that does not divide: laid, nothing is divided, the rest is written
  const miss = tokens.find((p) => n % p !== 0);
  if (miss) {
    const r = await h.dragBy(`[data-lab-drag="p:${miss}"]`, 0, 0, { to: '[data-lab-drop]', label: `the prime ${miss}`, hold: 120 });
    check(r && Number(await h.data('labLeft')) === n, `${miss} laid on ${n}: it does not divide, ${n} stays`);
    check((await h.attr('[data-lab-trail]', 'data-lab-trail')).includes(`${miss}r${n % miss}`), `the trail says ÷ ${miss}, remainder ${n % miss}`);
    await h.guard(`prime ${miss} missed`);
  }
  for (const { p, e } of fs) {
    if (!tokens.includes(p)) continue;
    for (let i = 0; i < e; i++) {
      const left = Number(await h.data('labLeft'));
      const r = await h.dragBy(`[data-lab-drag="p:${p}"]`, 0, 0, { to: '[data-lab-drop]', label: `the prime ${p}`, hold: 120 });
      check(r && Number(await h.data('labLeft')) === left / p, `${p} dragged onto ${left}: ${left / p} is left`);
      await h.guard(`prime ${p} laid`);
    }
  }
  await h.shot('primes dragged onto the ladder');
  if (Number(await h.data('labLeft')) > 1) await h.go('auto', { label: '« Tout seul »' });
  check(Number(await h.data('labLeft')) === 1, `the ladder ends on 1 (${await h.data('labLeft')})`);
  const laid = (await h.data('labLaid')).split(',').map(Number).sort((a, b) => a - b).join(',');
  const want = fs.flatMap(({ p, e }) => Array(e).fill(p)).join(',');
  check(laid === want, `the primes laid: ${laid} (primeAtelier.powersOf: ${want})`);
  await h.click('[data-lab-clear-ladder]', '« Effacer »');
  check(Number(await h.data('labLeft')) === n && !(await h.data('labLaid')), '« Effacer »: the ladder starts again from n');
  await h.guard('ladder cleared');
  await h.go('auto', { label: '« Tout seul » from n' });
  check(Number(await h.data('labLeft')) === 1, '« Tout seul » runs to 1');
  check((await h.data('labLaid')).split(',').map(Number).sort((a, b) => a - b).join(',') === want, 'with the same primes');
  await h.shot('the ladder run alone');
  // the trees grow by hand to their leaves
  await h.tab('tree');
  for (let i = 0; i < 24; i++) {
    const bud = await page.$$eval(h.q('[data-lab-bud]'), (els) => els.map((e) => e.dataset.labBud));
    if (!bud.length) break;
    await h.click(`[data-lab-bud="${bud[0]}"]`, 'a bud');
    const split = await page.$$eval(h.q('[data-lab-split]'), (els) => els.map((e) => e.dataset.labSplit));
    if (split.length) await h.click(`[data-lab-split="${split[0]}"]`, `split ${split[0]}`);
    await h.guard('a branch split');
  }
  const ta = await h.data('labTreeA');
  check(ta === want, `the tree's leaves: ${ta} (the prime factors ${want})`);
  await h.shot('a tree grown by hand');
  // the sieve, by his clicks
  await h.tab('sieve');
  for (let i = 0; i < 4; i++) {
    await h.go('sieve', { label: `« Cribler » ${i + 1}` });
    const sv = (await h.data('labSieved')).split(',').filter(Boolean).map(Number);
    const whites = await h.logic('primeAtelier', (m, s) => m.whitesOf(s).length, sv);
    check(Number(await h.data('labWhite')) === whites, `sieved ${sv.join(',')}: ${await h.data('labWhite')} white (whitesOf: ${whites})`);
  }
  await h.shot('sieved four times');
  await h.click('[data-lab-sieve-reset]', 'the sieve reset');
  check(!(await h.data('labSieved')), 'the sieve is white again');
  await h.guard('sieve reset');
  // the divisors: a divisor built from exponents
  await h.tab('divisors');
  const exps = await page.$$eval(h.q('[data-lab-exp]'), (els) => els.map((e) => e.dataset.labExp));
  if (exps.length) {
    await h.click(`[data-lab-exp="${exps.at(-1)}"]`, `exponent ${exps.at(-1)}`);
    const d = Number(await h.data('labD'));
    check(n % d === 0, `the divisor built (${d}) divides ${n}`);
    const all = await h.logic('primeAtelier', (m, k) => m.divisorsOf(k).length, n);
    check(Number(await h.data('labDivisors')) === all, `${all} divisors on the wall (divisorsOf)`);
    await h.guard('divisor built');
  }
  await everyView(h, () => ({ skip: ['random', 'auto', 'sieve'], noDrag: ['p:'] }));
};

/** The PGCD: the tile's corner dragged, the biggest squares cut in turn, the lists tried — against `gcdAtelier.js`. */
gestures['gcd-atelier'] = async (h) => {
  const { page, check } = h;
  const ab = async () => [Number(await h.data('labA')), Number(await h.data('labB'))];
  const [a, b] = await ab();
  const g = await h.logic('gcdAtelier', (m, [x, y]) => { const s = m.squaresOf(x, y); return { g: m.commonOf(x, y).at(-1), common: m.commonOf(x, y).join(','), steps: s.squares.length }; }, [a, b]);
  check(Number(await h.data('labPgcd')) === g.g && (await h.data('labCommon')) === g.common, `PGCD(${a} ; ${b}) = ${await h.data('labPgcd')}, common ${await h.data('labCommon')} (gcdAtelier.commonOf)`);
  // the tile: its corner dragged, the side follows, « fits » is what splitOf says
  await h.tab('tiles');
  for (const [dx, label] of [[50, 'out'], [-35, 'in']]) {
    const d0 = Number(await h.data('labD'));
    const r = await h.dragBy('[data-lab-drag="tile"]', dx, dx, { label: `the tile's corner ${label}` });
    check(r?.followed, `the tile's corner follows the mouse (${label})`);
    const d = Number(await h.data('labD'));
    check(dx > 0 ? d > d0 : d < d0, `dragged ${label}: the tile's side ${d0} → ${d}`);
    const fits = await h.logic('gcdAtelier', (m, [x, y, k]) => m.splitOf(x, y, k).fits, [a, b, d]);
    check(((await h.data('labFits')) === 'yes') === fits, `a tile of ${d}: fits = ${await h.data('labFits')} (splitOf: ${fits})`);
    await h.guard(`tile dragged ${label}`);
  }
  await h.go('biggest', { label: '« Le plus grand »' });
  check(Number(await h.data('labD')) === g.g && (await h.data('labFits')) === 'yes', `« Le plus grand »: the tile of ${await h.data('labD')} fits`);
  await h.shot('the biggest tile');
  // the biggest squares, cut one by one to the end
  await h.tab('cut');
  if ((await h.data('labCut')) !== '0') await h.click('[data-lab-go="cut-reset"]', 'cut reset');
  check((await h.data('labCut')) === '0', 'the rectangle uncut');
  // one by one, but the last square(s) left to « Tout couper » (disabled once every square is cut)
  for (let i = 1; i <= Math.min(g.steps - 1, 6); i++) {
    await h.go('cut-one', { label: `cut ${i}` });
    check(Number(await h.data('labCut')) === i, `cut ${i}: ${await h.data('labCut')} squares cut`);
  }
  await h.go('cut-all', { label: '« Tout couper »' });
  check((await h.data('labCut')) === 'all', `every square cut (${g.steps}, squaresOf)`);
  await h.shot('every square cut');
  await h.back('cut-reset', await (async () => {
    await h.go('cut-reset', { change: false });
    const s = await h.snap();
    await h.go('cut-one');
    return s;
  })(), '« Recommencer » the cut');
  // the lists: try 1, 2, 3 …, then all, then again
  await h.tab('lists');
  if ((await h.data('labTried')) !== '0') await h.click('[data-lab-go="restart"]', '« Recommencer »');
  // two tries, then « Tout écrire » (the lists are pairs: they end at √n, so « Tout écrire » is gone once both are done)
  for (let i = 1; i <= 2; i++) {
    await h.go('try', { label: `« Essaie ${i} »` });
    check(Number(await h.data('labTried')) === i && Number(await h.data('labD')) === i, `tried ${i}`);
  }
  await h.go('all', { label: '« Tout écrire »' });
  check((await h.data('labTried')) === 'all', 'both lists written');
  await h.shot('the lists written');
  await h.click('[data-lab-go="restart"]', '« Recommencer »');
  check((await h.data('labTried')) === '0', '« Recommencer » empties the lists');
  await h.guard('lists restart');
  // the Venn: balls taken
  await h.tab('primes');
  await h.go('take-none', { label: '« Aucun »', change: false });
  const balls = await page.$$eval(h.q('[data-lab-ball]'), (els) => els.map((e) => e.dataset.labBall));
  for (const i of balls) {
    const d0 = Number(await h.data('labD'));
    await h.click(`[data-lab-ball="${i}"]`, `ball ${i}`);
    const d = Number(await h.data('labD'));
    check(d !== d0 && (a % d === 0 && b % d === 0), `ball ${i} taken: the common divisor ${d0} → ${d}`);
    await h.guard(`ball ${i}`);
  }
  check(Number(await h.data('labD')) === g.g, `every ball taken: ${await h.data('labD')} = PGCD`);
  await h.shot('every ball taken');
  // « Refaire tomber » replays the fall: the same balls land again, the taken ones stay taken
  await h.go('drop', { label: '« Refaire tomber »', change: false });
  check(Number(await h.data('labD')) === g.g, `the balls fall again, still ${await h.data('labD')}`);
  await h.go('take-none', { label: '« Rien »' });
  check(Number(await h.data('labD')) === 1, '« Rien »: nothing taken, 1');
  await h.go('take-all', { label: '« Tout prendre »' });
  check(Number(await h.data('labD')) === g.g, `« Tout prendre »: ${await h.data('labD')} = PGCD`);
  // the share: a smaller piece, then « Le plus grand »
  await h.tab('share');
  await h.click('[data-lab-step="d-"]', 'a smaller piece');
  check(Number(await h.data('labD')) !== g.g, `a smaller piece: ${await h.data('labD')}`);
  await h.go('biggest', { label: '« Le plus grand » (share)' });
  check(Number(await h.data('labD')) === g.g, `« Le plus grand »: the piece of ${await h.data('labD')} = PGCD`);
  // each view's own way back is played above; « Le plus grand », « Refaire tomber » too
  await everyView(h, () => ({ skip: ['pair', 'cut-all', 'all', 'restart', 'cut-reset', 'biggest', 'drop', 'take-all', 'take-none'] }));
};

/** The fraction: the piece's length dragged on the strip, divisions on both sides, undo / start — `fractionAtelier.js`. */
gestures['fraction-atelier'] = async (h) => {
  const { page, check } = h;
  await h.tab('strip');
  if (await page.$eval(h.q('[data-lab-go="reset"]'), (e) => !e.disabled).catch(() => false)) await h.click('[data-lab-go="reset"]', '« Départ »');
  const nd = async () => [Number(await h.data('labN')), Number(await h.data('labD')), Number(await h.data('labK'))];
  const [n0, d0] = await nd();
  const start = await h.snap();
  const verdict = async () => {
    const [n, d, k] = await nd();
    const v = await h.logic('fractionAtelier', (m, [a, b, c]) => m.piecesOf(a, b, c).verdict, [n, d, k]);
    check((await h.attr('[data-lab-verdict]', 'data-lab-verdict')) === v, `a piece of ${k} on ${n}/${d}: ${await h.attr('[data-lab-verdict]', 'data-lab-verdict')} (piecesOf: ${v})`);
  };
  for (const dx of [60, -30]) {
    const k0 = (await nd())[2];
    const r = await h.dragBy('[data-lab-drag="piece"]', dx, 0, { label: 'the piece’s length' });
    check(r?.followed, 'the piece’s handle follows the mouse');
    const k = (await nd())[2];
    check(dx > 0 ? k > k0 : k < k0, `dragged ${dx > 0 ? 'right' : 'left'}: the piece ${k0} → ${k}`);
    await verdict();
    await h.guard('piece dragged');
  }
  await h.shot('the piece dragged');
  // divide by the first common divisor, then by the PGCD of what is left: irreducible
  const k1 = await h.logic('fractionAtelier', (m, [a, b]) => m.firstK(a, b), [n0, d0]);
  while ((await nd())[2] !== k1) await h.click(`[data-lab-step="k${(await nd())[2] < k1 ? '+' : '-'}"]`, 'k');
  if (await page.$eval(h.q('[data-lab-go="divide"]'), (e) => !e.disabled)) {
    await h.go('divide', { label: `« Diviser par ${k1} »` });
    const [n1, d1] = await nd();
    check(n1 === n0 / k1 && d1 === d0 / k1, `÷ ${k1}: ${n0}/${d0} → ${n1}/${d1}`);
  }
  const [n2, d2] = await nd();
  const g = await h.logic('fractionAtelier', (m, [a, b]) => m.commonChips(a, b).length, [n2, d2]);
  if ((await h.data('labIrreducible')) === 'no') {
    await h.go('pgcd', { label: '« D’un coup »' });
    const [n3, d3] = await nd();
    const cur = await h.logic('fractionAtelier', (m, [a, b, p]) => m.currentOf(a, b, p), [n0, d0, (await h.data('labPath')).split('|').map(Number)]);
    check(n3 * d0 === n0 * d3, `${n3}/${d3} is still ${n0}/${d0}`);
    check(JSON.stringify(cur).includes(String(n3)) && JSON.stringify(cur).includes(String(d3)), `currentOf the path: ${JSON.stringify(cur)}`);
  }
  check((await h.data('labIrreducible')) === 'yes' && Number(await h.data('labPgcd')) === 1, `irreducible: ${await h.data('labN')}/${await h.data('labD')} (${g} chips before)`);
  await h.shot('made irreducible');
  const path = await h.data('labPath');
  if (path.includes('|')) {
    await h.go('undo', { label: '« Annuler »' });
    check((await h.data('labPath')) === path.split('|').slice(0, -1).join('|'), '« Annuler » takes the last division back');
  }
  // « Départ » takes every division back; the piece he chose (k) is his setting and stays
  await h.go('reset', { label: '« Départ »' });
  const keep = ['labN', 'labD', 'labPath', 'labIrreducible', 'labPgcd'];
  const now = await h.snap();
  const off = keep.filter((k) => now.data[k] !== start.data[k]).map((k) => `${k}: ${start.data[k]} → ${now.data[k]}`);
  // (the formula line shows the next ÷ k he set, so it is not compared)
  check(!off.length, `« Départ »: the start fraction comes back${off.length ? ' — ' + off.join('; ') : ''}`);
  // the stairs: a path taken
  await h.tab('stairs');
  for (const id of await page.$$eval(h.q('[data-lab-go^="take:"]'), (els) => els.map((e) => e.dataset.labGo))) {
    await h.go(id, { label: id });
    check((await h.data('labIrreducible')) === 'yes', `${id}: the path ends irreducible (${await h.data('labN')}/${await h.data('labD')})`);
    await h.click('[data-lab-go="reset"]', '« Départ »').catch(() => null);
  }
  await h.tab('line');
  await h.pickAll('data-lab-flag', { max: 3 });
  // « Départ » played above; the stairs' paths too (two paths can be the same when the PGCD is prime)
  await everyView(h, () => ({ skip: ['undo', 'pgcd', 'reset', 'take:primes', 'take:pgcd', 'take:small', 'take:steps'] }));
};

/** Multiples: the hops' first landings dragged, « Lancer » to the meeting, the crank turned, the bricks — `multipleAtelier.js`. */
gestures['multiple-atelier'] = async (h) => {
  const { page, check } = h;
  const v = async (k) => Number(await h.data(k));
  const meet = async (label) => {
    const [a, b] = [await v('labA'), await v('labB')];
    const L = await h.logic('multipleAtelier', (m, [x, y]) => m.lcm(x, y), [a, b]);
    check((await v('labLcm')) === L, `${label}: PPCM(${a} ; ${b}) = ${await v('labLcm')} (multipleAtelier.lcm: ${L})`);
    return [a, b, L];
  };
  await h.tab('hops');
  await meet('on arrival');
  // the first landing of a dragged right: a grows, the meeting follows
  const a0 = await v('labA');
  const r = await h.dragBy('[data-lab-drag="a"]', 40, 0, { label: 'the first hop of a' });
  check(r?.followed, 'the hop’s knob follows the mouse');
  check((await v('labA')) > a0, `dragged right, a grows (${a0} → ${await v('labA')})`);
  await meet('a dragged');
  await h.guard('hop dragged');
  const r2 = await h.dragBy('[data-lab-drag="a"]', -40, 0, { label: 'the first hop of a back' });
  check(r2?.followed && (await v('labA')) <= a0 + 1, `dragged back (${await v('labA')})`);
  await h.guard('hop dragged back');
  // « Lancer »: the clock runs to the first meeting
  await h.go('zero', { label: '« Départ »', change: false });
  check((await v('labT')) === 0, 'back to 0');
  const [a, b, L] = await meet('before the run');
  await h.go('run', { label: '« Lancer »' });
  check((await v('labT')) === L && (await h.data('labTogether')) === 'yes', `the run stops when they meet: t = ${await v('labT')} (PPCM ${L}), together`);
  await h.shot('the run met');
  await h.go('zero', { label: '« Départ »' });
  for (let i = 0; i < 3; i++) {
    const t0 = await v('labT');
    const want = await h.logic('multipleAtelier', (m, [x, y, t]) => m.nextEvent(x, y, t), [a, b, t0]);
    await h.go('step', { label: '« Pas à pas »' });
    check((await v('labT')) === want, `« Pas à pas » from ${t0}: ${await v('labT')} (nextEvent: ${want})`);
  }
  // the time cursor dragged
  if (await page.$(h.q('[data-lab-drag="cursor"]'))) {
    const t0 = await v('labT');
    const rc = await h.dragBy('[data-lab-drag="cursor"]', 80, 0, { label: 'the time cursor' });
    check(rc?.followed && (await v('labT')) > t0, `the time cursor dragged: t ${t0} → ${await v('labT')}`);
    await h.guard('cursor dragged');
  }
  // the gears: the crank turned by the mouse, round
  await h.tab('gears');
  if (await page.$(h.q('[data-lab-drag="crank"]'))) {
    const t0 = await v('labT');
    const k = await page.locator(h.q('[data-lab-drag="crank"]')).boundingBox();
    const [x, y] = [k.x + k.width / 2, k.y + k.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 16; i++) {
      const ang = (i / 16) * Math.PI;
      await page.mouse.move(x - 40 + 40 * Math.cos(ang), y - 40 * Math.sin(ang), { steps: 2 });
    }
    await page.mouse.up();
    await h.settle('crank');
    check((await v('labT')) !== t0, `the crank turned: the gears turn (t ${t0} → ${await v('labT')})`);
    await h.guard('crank turned');
    await h.shot('the crank turned');
  }
  // the bricks: one at a time to the shorter row, then to the end, then 1 and 1
  await h.tab('bricks');
  await h.click('[data-lab-go="reset-bricks"]', '« 1 et 1 »');
  for (let i = 0; i < 3; i++) {
    const k0 = { ka: await v('labKa'), kb: await v('labKb') };
    const want = await h.logic('multipleAtelier', (m, [k, x, y]) => m.addShorter(k, x, y), [k0, a, b]);
    await h.go('shorter', { label: '« + À la plus courte »' });
    check((await v('labKa')) === want.ka && (await v('labKb')) === want.kb, `+ to the shorter: ${k0.ka}/${k0.kb} → ${await v('labKa')}/${await v('labKb')} (addShorter)`);
  }
  const k1 = { ka: await v('labKa'), kb: await v('labKb') };
  const goal = await h.logic('multipleAtelier', (m, [k, x, y]) => m.bricksToMeet(k, x, y), [k1, a, b]);
  if (goal.ka <= 40 && goal.kb <= 40) {
    await h.go('finish', { label: '« Jusqu’au bout »' });
    check((await v('labKa')) === goal.ka && (await v('labKb')) === goal.kb, `« Jusqu’au bout »: ${await v('labKa')} × ${a} = ${await v('labKb')} × ${b} (bricksToMeet)`);
    await h.shot('the bricks met');
  }
  await h.click('[data-lab-go="reset-bricks"]', '« 1 et 1 »');
  check((await v('labKa')) === 1 && (await v('labKb')) === 1, '« 1 et 1 »: the rows start again');
  await h.guard('bricks reset');
  // the grid of a hundred: pages turned, a cell clicked
  await h.tab('grid');
  const p0 = await h.data('labPage');
  await h.click('[data-lab-page-step="+"]', 'page +');
  check((await h.data('labPage')) !== p0, `page + (${p0} → ${await h.data('labPage')})`);
  await h.click('[data-lab-page-step="-"]', 'page −');
  await h.guard('pages');
  await everyView(h, () => ({ skip: ['run', 'finish', 'swap'], noDrag: ['crank'] }));
};

/** Thalès: M and N dragged on their lines, locked or free — parallel or not as `thalesAtelier.ratiosOf` says. */
gestures['thales-atelier'] = async (h) => {
  const { page, check } = h;
  const agrees = async (label) => {
    const [m, n] = [await h.data('labM'), await h.data('labN')];
    const r = await h.logic('thalesAtelier', (T, [a, b]) => {
      const x = T.ratiosOf(T.FIG ?? { AB: '8', AC: '10', BC: '5' }, a, b);
      return { parallel: x.parallel, kind: x.kind };
    }, [m, n]);
    check(((await h.data('labParallel')) === 'yes') === r.parallel, `${label}: M = ${m}, N = ${n} → parallel ${await h.data('labParallel')} (ratiosOf: ${r.parallel})`);
    check((await h.data('labKind')) === r.kind, `${label}: ${await h.data('labKind')} (ratiosOf: ${r.kind})`);
    return r;
  };
  await h.tab('figure');
  await agrees('on arrival');
  if ((await h.data('labLock')) !== 'on') await h.click('[data-lab-lock]', 'the lock');
  for (const [dx, dy] of [[-40, -10], [30, 10]]) {
    const [m0, n0] = [await h.data('labM'), await h.data('labN')];
    const r = await h.dragBy('[data-lab-drag="M"]', dx, dy, { label: 'M (locked)' });
    check(r?.followed, 'M follows the mouse');
    check((await h.data('labM')) !== m0 && (await h.data('labN')) !== n0, `locked: M moves (${m0} → ${await h.data('labM')}) and N follows (${n0} → ${await h.data('labN')})`);
    const x = await agrees('M dragged, locked');
    check(x.parallel, 'locked, (MN) stays parallel to (BC)');
    await h.guard('M dragged locked');
  }
  await h.shot('M dragged, locked');
  await h.click('[data-lab-lock]', 'the lock off');
  check((await h.data('labLock')) === 'off', 'the lock is off');
  const [m1, n1] = [await h.data('labM'), await h.data('labN')];
  const r2 = await h.dragBy('[data-lab-drag="N"]', 35, 25, { label: 'N (free)' });
  check(r2?.followed, 'N follows the mouse');
  check((await h.data('labN')) !== n1 && (await h.data('labM')) === m1, `free: N moves (${n1} → ${await h.data('labN')}), M stays`);
  await agrees('N dragged, free');
  await h.guard('N dragged free');
  await h.shot('N dragged, free');
  // N dragged across A: the butterfly
  const kind0 = await h.data('labKind');
  await h.chips('kind', { restore: false });
  check((await h.data('labKind')) !== kind0, `« Emboîtés ↔ Papillon »: ${kind0} → ${await h.data('labKind')}`);
  await agrees('the other kind');
  await h.shot('the other kind');
  await h.click('[data-lab-lock]', 'the lock on again');
  // measure: each known stepped, the unknown is the cross product
  await h.tab('measure');
  const result = async () => {
    const sit = await h.data('labSituation');
    const meas = await h.logic('thalesAtelier', (T, id) => Object.fromEntries(Object.entries(T.situationOf(id).meas).filter(([, v]) => v && v.name).map(([k, v]) => [k, v.name])), sit);
    const unkName = await h.data('labUnknown');
    const unk = Object.keys(meas).find((k) => meas[k] === unkName);
    const vals = {};
    for (const [k, name] of Object.entries(meas)) if (k !== unk) vals[k] = await h.texNum(`[data-lab-value="meas-${name}"]`);
    const PAIRS = { b2: ['b1', 's2', 's1'], s2: ['s1', 'b2', 'b1'], b1: ['s1', 'b2', 's2'], s1: ['b1', 's2', 'b2'] };
    const [p, q2, r] = PAIRS[unk];
    const want = (vals[p] * vals[q2]) / vals[r];
    const got = (await h.data('labResult')).split('/').map(Number).reduce((a, b) => a / b);
    check(Math.abs(got - want) < 1e-6 * Math.max(1, want), `${meas[unk]} = ${await h.data('labResult')} (${vals[p]} × ${vals[q2]} ÷ ${vals[r]} = ${+want.toFixed(6)})`);
  };
  await result();
  for (const name of [...new Set((await h.visible('[data-lab-step^="meas-"]')).map((d) => d.labStep.slice(0, -1)))].slice(0, 2)) {
    await page.click(h.q(`[data-lab-step="${name}+"]`));
    await h.settle(name);
    await result();
    await h.guard(`${name} +`);
    await page.click(h.q(`[data-lab-step="${name}-"]`));
    await h.settle(name);
  }
  await h.chips('unknown', { restore: true });
  await result();
  await h.shot('measured');
  await everyView(h, () => ({ noDrag: ['M', 'N'] }));
};

/** Similar triangles: the copy dragged, turned and sized by its handles; homologous vertices linked by a drag. */
gestures['similar-atelier'] = async (h) => {
  const { page, check } = h;
  await h.situation((await h.situations())[1]);
  await h.tab('cover');
  await h.go('place', { label: '« Replacer »', change: false });
  const r = await h.dragBy('[data-lab-drag="t2"]', 60, 30, { label: 'the copy' });
  check(r?.followed, 'the copy follows the mouse');
  await h.guard('copy dragged');
  const rot0 = await h.data('labRot');
  const rt = await h.dragBy('[data-lab-drag="turn"]', 0, 60, { label: 'the turn handle' });
  check(rt?.followed && (await h.data('labRot')) !== rot0, `the turn handle dragged: the copy turns (${rot0} → ${await h.data('labRot')})`);
  check(Number(await h.data('labRot')) % 15 === 0, `it lands on a multiple of 15° (${await h.data('labRot')})`);
  await h.guard('copy turned');
  const r0 = await h.data('labR');
  // the size is a ladder (`ladderOf`): at one end, only the other way changes it — away from the centre, then towards it
  let rs = await h.dragBy('[data-lab-drag="size"]', 50, 50, { label: 'the size handle' });
  if ((await h.data('labR')) === r0) rs = await h.dragBy('[data-lab-drag="size"]', -35, -35, { label: 'the size handle, inwards' });
  check(rs?.followed && (await h.data('labR')) !== r0, `the size handle dragged: the copy’s size changes (r ${r0} → ${await h.data('labR')})`);
  await h.guard('copy sized');
  await h.shot('the copy dragged, turned, sized');
  for (const [b, d] of [['turn+', 15], ['turn-', -15]]) {
    const a = Number(await h.data('labRot'));
    await h.click(`[data-lab-btn="${b}"]`, b);
    check(((Number(await h.data('labRot')) - a - d) % 360 + 360) % 360 === 0, `${b}: ${a}° → ${await h.data('labRot')}°`);
  }
  const f = await h.data('labFlip');
  await h.click('[data-lab-btn="flip"]', 'flip');
  check((await h.data('labFlip')) !== f, 'the copy flips');
  await h.click('[data-lab-btn="flip"]', 'flip back');
  await h.guard('pad');
  // homologues: a link drawn by dragging a vertex of ABC onto one of the copy; then by the angles' ranks
  await h.tab('pair');
  if (await page.$eval(h.q('[data-lab-clear]'), (e) => !e.disabled).catch(() => false)) await h.click('[data-lab-clear]', '« Effacer les liens »');
  check(!(await h.data('labLinks')), 'no link');
  const want = await h.logic('similarAtelier', (m, [id, tw]) => {
    const P = m.pairOf(m.situationOf(id), tw === 'twin');
    return m.linksKey(P, m.rankLinks(P));
  }, [await h.data('labSituation'), await h.data('labTwin')]);
  const [from, to] = want.split('|')[0].split(':');
  const rl = await h.dragBy(`[data-lab-link="${from}"]`, 0, 0, { to: `[data-lab-link="${to}"]`, label: `a link ${from} → ${to}`, hold: 120 });
  check(rl && (await h.data('labLinks')) === `${from}:${to}`, `the vertex ${from} dragged onto ${to}: linked (${await h.data('labLinks')})`);
  await h.guard('a link dragged');
  await h.shot('a link dragged');
  await h.go('rank', { label: '« Relier par la taille des angles »' });
  check((await h.data('labLinks')) === want, `ranked: ${await h.data('labLinks')} (rankLinks: ${want})`);
  await h.click('[data-lab-clear]', '« Effacer les liens »');
  check(!(await h.data('labLinks')), '« Effacer les liens » removes them');
  await h.guard('links cleared');
  await everyView(h, () => ({ noDrag: ['t2', 'turn', 'size'], skip: ['place'] }));
};

/** Expand: slabs dragged from the tray onto the table, a pair cancelled by laying one on the other, a slab binned or
 *  flipped by a drag; the minus walk and the rectangle fill run to their end — `expandAtelier.js`, `slabYard/engine/poly`. */
gestures['expand-atelier'] = async (h) => {
  const { page, check } = h;
  const POLY = '../../gameworld/slabYard/engine/poly';
  const slabs = async () => page.$$eval(h.q('[data-lab-slab]'), (els) => els.map((e) => e.dataset.labSlab.split(':').slice(1)));
  const agrees = async (label) => {
    const list = (await slabs()).map(([k, s]) => ({ k, neg: s === 'neg' }));
    const want = await h.logic(POLY, (m, l) => m.reduce(l).join(','), list);
    check((await h.data('labSlabs')) === want, `${label}: the table reads ${await h.data('labSlabs')} (poly.reduce of its ${list.length} slabs: ${want})`);
  };
  await h.tab('table');
  if (await page.$eval(h.q('[data-lab-go="clear"]'), (e) => !e.disabled).catch(() => false)) await h.go('clear', { label: '« Vider »' });
  check(Number(await h.data('labCount')) === 0, 'the table is empty');
  for (const kind of ['add:strip:pos', 'add:strip:pos', 'add:unit:pos', 'add:sq:neg']) {
    const n = Number(await h.data('labCount'));
    const r = await h.dragBy(`[data-lab-drag="${kind}"]`, 0, 0, { to: '[data-lab-board]', label: `a slab ${kind.slice(4)}`, hold: 120, ghost: '.xa-ghost, .xa-slab.is-ghost, [class*="ghost"]' });
    check(r && Number(await h.data('labCount')) === n + 1, `the slab ${kind.slice(4)} dragged onto the table (${n} → ${await h.data('labCount')})`);
    await agrees(`after ${kind.slice(4)}`);
    await h.guard(`slab ${kind.slice(4)} laid`);
  }
  await h.shot('slabs dragged onto the table');
  // a « − x » laid ON a « x »: the pair cancels
  const before = Number(await h.data('labCount'));
  const strip = (await slabs()).findIndex(([k, s]) => k === 'strip' && s === 'pos');
  await h.dragBy('[data-lab-drag="add:strip:neg"]', 0, 0, { to: `[data-lab-drag="slab:${strip}"]`, label: 'a slab −x onto x', hold: 150 });
  await page.waitForTimeout(900); // the pair's « poof »
  await h.settle('poof');
  check(Number(await h.data('labCount')) === before - 1, `−x laid on x: the pair vanishes (${before} → ${await h.data('labCount')})`);
  await agrees('after the pair');
  await h.guard('pair cancelled');
  // a slab of the table dragged onto « Tout retourner »: it flips; onto the tray: it goes
  const s0 = (await slabs())[0];
  await h.dragBy('[data-lab-drag="slab:0"]', 0, 0, { to: '[data-lab-go="flip-all"]', label: 'a slab onto « retourner »', hold: 150 });
  const s1 = (await slabs()).find(([k]) => k === s0[0]);
  check(s1 && s1[1] !== s0[1], `the slab ${s0.join(':')} dragged onto « retourner » flips (${s1?.join(':')})`);
  await agrees('after a flip');
  await h.guard('slab flipped by a drag');
  const n2 = Number(await h.data('labCount'));
  await h.dragBy('[data-lab-drag="slab:0"]', 0, 0, { to: '[data-lab-tray]', label: 'a slab back to the tray', hold: 150 });
  check(Number(await h.data('labCount')) === n2 - 1, `a slab dragged back to the tray leaves the table (${n2} → ${await h.data('labCount')})`);
  await agrees('after binning');
  await h.guard('slab binned');
  await h.go('flip-all', { label: '« Tout retourner »' });
  await agrees('all flipped');
  await h.go('sort', { label: '« Ranger »', change: false });
  await agrees('sorted');
  await h.shot('the table played');
  await h.go('clear', { label: '« Vider »' });
  check(Number(await h.data('labCount')) === 0, '« Vider » empties the table');
  // « −( … ) » laid: its slabs are the opposite of the bracket
  if (await page.$(h.q('[data-lab-go="lay-minus"]'))) {
    await h.go('lay-minus', { label: '« −( … ) »' });
    await agrees('a bracket laid with a minus');
    await h.go('clear', { label: '« Vider »' });
  }
  // the minus in front: the walk runs to its last step; the reduced line is `minusCoef`
  await h.tab('minus');
  await h.go('walk', { label: '« Dérouler »' });
  check(Number(await h.data('labStage')) === 4, `the walk ends on its last step (${await h.data('labStage')})`);
  const [p1, p0, k, b1, b0] = (await h.data('labMinus')).split(',').map(Number);
  const mc = await h.logic('expandAtelier', (m, mp) => m.minusCoef(mp).join(','), { p1, p0, k, b1, b0 });
  check((await h.data('labMinusCoef')) === mc, `${p1}x + ${p0} ${k < 0 ? '−' : '+'} (${b1}x + ${b0}) reduces to ${await h.data('labMinusCoef')} (minusCoef: ${mc})`);
  await h.shot('the minus walked');
  // the rectangle fills to its end
  await h.tab('rect');
  await h.go('fill', { label: '« Remplir »' });
  const [a, b, c, d] = (await h.data('labSides')).split(',').map(Number);
  const last = await h.logic('expandAtelier', (m, rs) => m.rectLast(rs), { a, b, c, d });
  check(Number(await h.data('labStage')) === last, `the rectangle filled: step ${await h.data('labStage')} (rectLast: ${last})`);
  await h.shot('the rectangle filled');
  await h.tab('mental');
  await h.go('fill', { label: '« Calculer »' });
  check((await h.data('labRun')) === 'idle', 'the mental run ends');
  await everyView(h, () => ({ noDrag: ['add:', 'slab:'], skip: ['walk', 'fill', 'sweep', 'clear'] }));
};

/** a² − b²: the corner cut, the band dragged by hand to its place, the sequence replayed; the slab steps; mental. */
gestures['squares-atelier'] = async (h) => {
  const { page, check } = h;
  const phase = async (label) => {
    const [ph, p] = [await h.data('labPhase'), Number(await h.data('labP'))];
    const want = await h.logic('squaresAtelier', (m, x) => m.phaseOf(2, x), p);
    if (!['whole', 'hole'].includes(ph)) check(ph === want, `${label}: p = ${p}, phase « ${ph} » (squaresAtelier.phaseOf: ${want})`);
    return [ph, p];
  };
  await h.tab('cut');
  await h.click('[data-lab-go="reset"]', '« Recoller le coin »');
  check((await h.data('labPhase')) === 'whole', 'the square is whole');
  const start = await h.snap();
  for (const [id, ph] of [['cut', 'hole'], ['split', 'split']]) {
    await h.go(id, { label: `« ${id} »` });
    check((await h.data('labPhase')) === ph, `« ${id} »: phase ${await h.data('labPhase')}`);
  }
  await h.shot('the corner cut');
  // the band dragged by the mouse along its way (right and up)
  const r = await h.dragBy('[data-lab-drag="band"]', 120, -120, { label: 'the band' });
  check(r?.followed, 'the band follows the mouse');
  const [, p1] = await phase('band dragged');
  check(p1 > 0, `the band dragged: it slides (p = ${p1})`);
  await h.guard('band dragged');
  await h.shot('the band dragged');
  const r2 = await h.dragBy('[data-lab-drag="band"]', 400, -400, { label: 'the band to the end' });
  const [ph2, p2] = await phase('band dragged to the end');
  check(r2 && p2 === 100 && ph2 === 'done', `dragged all the way: p = ${p2}, phase ${ph2} — the rectangle (a + b)(a − b)`);
  await h.guard('band at the end');
  await h.shot('the band laid');
  await h.back('reset', start, '« Recoller le coin »');
  await h.go('replay', { label: '« Rejouer tout »' });
  check((await h.data('labPhase')) === 'done', `« Rejouer tout » runs to the end (${await h.data('labPhase')})`);
  // the slabs: four steps, one back, restart
  await h.tab('slabs');
  await h.click('[data-lab-go="restart"]', '« Recommencer »');
  for (let i = 1; i <= 4; i++) {
    await h.go('next', { label: `step ${i}` });
    check(Number(await h.data('labStepNow')) === i, `step ${i} (${await h.data('labStepNow')})`);
  }
  await h.shot('the slabs stepped');
  await h.go('back', { label: 'one step back' });
  check(Number(await h.data('labStepNow')) === 3, 'one step back: 3');
  await h.go('restart', { label: '« Recommencer »' });
  check(Number(await h.data('labStepNow')) === 0, '« Recommencer »: step 0');
  // mental: each product read is the logic's
  await h.tab('mental');
  const mental = async (label) => {
    const mm = await h.data('labMental');
    const got = Number(await h.data('labResult'));
    const want = mm.includes('x') ? mm.split('x').map(Number).reduce((a, b) => a * b) : mm.replace(/\^2$/, '').split('^2-').map(Number).reduce((a, b) => a * a - b * b);
    check(got === want, `${label}: ${mm} = ${got} (${want})`);
  };
  await mental('on arrival');
  for (const n of (await h.steppers()).slice(0, 3)) {
    await page.click(h.q(`[data-lab-step="${n}+"]`));
    await h.settle(n);
    await mental(`${n} +`);
    await h.guard(`${n} +`);
  }
  for (const g of await h.chipGroups()) {
    await h.chips(g, { restore: false });
    await mental(`chips ${g}`);
  }
  await h.tab('odds');
  const o = await h.data('labOpen');
  await h.go('unfold', { label: '« Déplier »' });
  check((await h.data('labOpen')) !== o, `unfolded (${o} → ${await h.data('labOpen')})`);
  await everyView(h, () => ({ noDrag: ['band'], skip: ['replay', 'cut', 'split', 'slide', 'turn', 'mix'], backs: ['restart'] }));
};

/** Proof: steps dragged into the programme and run on every number (`proofAtelier.runSteps`); the magic, the duel,
 *  the hunt for a counter-example, the calendar's square dragged (sum = 9 × middle). */
gestures['proof-atelier'] = async (h) => {
  const { page, check } = h;
  const outs = async (label) => {
    const steps = await h.data('labSteps');
    const cells = await page.$$eval(h.q('[data-lab-out]'), (els) => els.map((e) => e.dataset.labOut));
    for (const c of cells.slice(0, 4)) {
      const [x, y] = c.split(':').map(Number);
      const want = await h.logic('proofAtelier', (m, [k, v]) => m.runSteps(m.parseSteps(k), v).at(-1), [steps, x]);
      check(y === want, `${label}: ${x} through [${steps}] gives ${y} (runSteps: ${want})`);
    }
  };
  await h.tab('programme');
  const steps0 = await h.data('labSteps');
  const n0 = steps0 ? steps0.split('|').length : 0;
  if (n0 < 5) {
    const kind = (await page.$$eval(h.q('[data-lab-drag^="tray:"]'), (els) => els.map((e) => e.dataset.labDrag)))[0];
    const r = await h.dragBy(`[data-lab-drag="${kind}"]`, 0, 0, { to: '[data-lab-grid]', label: `the step ${kind.slice(5)}`, hold: 150 });
    const steps1 = await h.data('labSteps');
    check(r && steps1.split('|').length === n0 + 1, `the step ${kind.slice(5)} dragged into the programme (${steps0} → ${steps1})`);
    await h.guard('step dragged in');
    await h.go('run', { label: '« Lancer »' });
    await outs('after the new step');
    await h.shot('a step dragged into the programme');
    const last = (await page.$$eval(h.q('[data-lab-drag^="step:"]'), (els) => els.map((e) => e.dataset.labDrag))).at(-1);
    await h.dragBy(`[data-lab-drag="${last}"]`, 0, 0, { to: '[data-lab-tray]', label: 'the step back to the tray', hold: 150 });
    check((await h.data('labSteps')) === steps0, `carried back to the tray, it leaves the programme (${await h.data('labSteps')})`);
    await h.guard('step dragged out');
  }
  await h.go('run', { label: '« Lancer »' });
  await outs('the programme run');
  await h.go('deal', { label: '« D’autres nombres »' });
  await h.go('run', { label: '« Lancer » the new numbers' });
  await outs('new numbers');
  // « Tout enlever » empties the programme (a fresh start, not the way back to the situation's programme)
  await h.go('clear', { label: '« Tout enlever »' });
  check((await h.data('labSteps')) === '', `« Tout enlever »: the programme is empty (${await h.data('labSteps')})`);
  await h.situation((await h.situations())[0]);
  // the magic trick: step by step, then all, then again
  await h.tab('magie');
  if (await page.$eval(h.q('[data-lab-go="again"]'), (e) => !e.disabled).catch(() => false)) await h.click('[data-lab-go="again"]', '« Rejouer »');
  const at0 = Number(await h.data('labAt'));
  await h.go('next', { label: '« Suivant »' });
  check(Number(await h.data('labAt')) === at0 + 1, `one step of the trick (${at0} → ${await h.data('labAt')})`);
  await h.go('all', { label: '« Tout »' });
  check((await h.data('labMagic')) != null, `the trick ends on ${await h.data('labMagic')}`);
  await h.shot('the magic run');
  await h.go('again', { label: '« Recommencer »' });
  check(Number(await h.data('labAt')) === 0, '« Recommencer »: back to the start');
  // the hunt: run until it stops
  await h.tab('chasse');
  if (await page.$eval(h.q('[data-lab-go="clear-hunt"]'), (e) => !e.disabled).catch(() => false)) await h.click('[data-lab-go="clear-hunt"]', 'clear the hunt');
  await h.go('next-test', { label: '« Tester le suivant »' });
  check(Number(await h.data('labTested')) === 1, 'one number tested');
  await h.go('hunt', { label: '« Chasser »' });
  await page.waitForFunction((s) => document.querySelector(s)?.dataset.labHunting === 'no', '[data-lab-tool]', { timeout: 30000 }).catch(() => null);
  await h.settle('hunt');
  check((await h.data('labHunting')) === 'no', `the hunt stops (${await h.data('labTested')} tested, counter-example ${await h.data('labCounter')})`);
  await h.shot('the hunt');
  // the calendar's square dragged by the mouse
  await h.tab('motifs');
  for (const sit of await h.situations()) {
    await h.situation(sit);
    if ((await h.data('labView')) === 'motifs' && (await page.$(h.q('[data-lab-drag="square"]')))) break;
  }
  if (await page.$(h.q('[data-lab-drag="square"]'))) {
    const mid0 = Number(await h.data('labMid'));
    const r = await h.dragBy('[data-lab-drag="square"]', 90, 50, { label: 'the calendar’s square' });
    const mid = Number(await h.data('labMid'));
    check(r?.followed && mid !== mid0, `the square dragged: its middle ${mid0} → ${mid}`);
    check(Number(await h.data('labSum')) === 9 * mid, `the nine days sum to ${await h.data('labSum')} = 9 × ${mid}`);
    await h.guard('square dragged');
    await h.shot('the calendar square dragged');
  }
  // « Rejouer » takes the trick's steps back (at = 0, checked above), not his other choices; « Tout enlever » played above
  await everyView(h, () => ({ noDrag: ['tray:', 'step:', 'square'], skip: ['hunt', 'all', 'deal', 'again', 'clear'] }));
};

/** Fractions in problems: the second bar dragged onto the first, the crossing's corner pulled, cups dragged onto the
 *  line, the rest taken, the chain computed — each result `shareAtelier.js`'s. */
gestures['share-atelier'] = async (h) => {
  const { page, check } = h;
  const fr = (x) => x.split('/').map(Number);
  const str = ([n, d]) => (d === 1 ? `${n}` : `${n}/${d}`);
  await h.tab('same');
  if ((await h.data('labShared')) === 'on') await h.click('[data-lab-go="uncut"]', '« Défaire »');
  // the bar dragged before the cut is the same: nothing joins
  const kv = () => page.$$eval(h.q('[data-lab-value="ka"],[data-lab-value="kb"]'), (els) => els.map((e) => e.textContent.trim()).join(' , '));
  const k0 = await kv();
  const rb = await h.dragBy('[data-lab-drag="bar"]', 0, 0, { to: '[data-lab-bar="a"]', label: 'the second bar (not cut alike)', hold: 150, ghost: '.sh-ghost' });
  check(rb?.followed, 'the second bar’s picture follows the hand');
  check((await h.data('labJoined')) === 'off', 'parts of different sizes do not join');
  await h.guard('bar dragged too soon');
  await h.go('same-cut', { label: '« Même découpe »' });
  check((await h.data('labShared')) === 'on', 'the two bars share one cut');
  const r = await h.dragBy('[data-lab-drag="bar"]', 0, 0, { to: '[data-lab-bar="a"]', label: 'the second bar', hold: 150, ghost: '.sh-ghost' });
  check(r?.followed && (await h.data('labJoined')) === 'on', 'the second bar dragged onto the first: its picture follows the hand, they join');
  const [a, b] = fr(await h.data('labA'));
  const [c, d] = fr(await h.data('labB'));
  const op = await h.data('labOp');
  const want = await h.logic('shareAtelier', (m, s) => m.sameOf(s).r, { a, b, c, d, op });
  check((await h.data('labResult')) === str(want), `${a}/${b} ${op} ${c}/${d} = ${await h.data('labResult')} (sameOf: ${str(want)})`);
  await h.guard('bars joined');
  await h.shot('the bars joined');
  // « Défaire » takes the shared cut back: each bar in its own parts again, nothing joined
  await h.go('uncut', { label: '« Défaire »' });
  check((await h.data('labShared')) === 'off' && (await h.data('labJoined')) === 'off' && (await kv()) === k0, `« Défaire »: the bars back in their own parts (${await kv()})`);
  // fraction of: the corner of the crossing pulled
  await h.tab('product');
  const pa = await h.data('labA');
  const pb = await h.data('labB');
  // the corner snaps to the grid's lines: a drag of about one column or row (the kit tries four directions)
  await h.drag('[data-lab-drag="corner"]', { dist: 90, label: 'the crossing’s corner' });
  const [x1, y1] = fr(await h.data('labA'));
  const [x2, y2] = fr(await h.data('labB'));
  check((await h.data('labA')) !== pa || (await h.data('labB')) !== pb, `the corner dragged: ${pa} of ${pb} → ${await h.data('labA')} of ${await h.data('labB')}`);
  const pr = await h.logic('shareAtelier', (m, s) => { const p = m.productOf(s); return { r: p.r, cells: `${p.cells}/${p.total}` }; }, { a: x1, b: y1, c: x2, d: y2 });
  check((await h.data('labCells')) === pr.cells && (await h.data('labResult')) === str(pr.r), `${x1}/${y1} of ${x2}/${y2}: ${await h.data('labCells')} cells, ${await h.data('labResult')} (productOf: ${pr.cells}, ${str(pr.r)})`);
  await h.guard('corner dragged');
  await h.shot('the corner pulled');
  // how many times: cups dragged onto the line
  await h.tab('divide');
  if (Number(await h.data('labPoured')) > 0) await h.click('[data-lab-go="empty"]', '« Vider »');
  const fits = Number(await h.data('labFits'));
  const [ta, tb] = fr(await h.data('labA'));
  const [ca, cb] = fr(await h.data('labB'));
  const dv = await h.logic('shareAtelier', (m, s) => { const v = m.divideOf(s); return { whole: v.whole, q: v.q }; }, { a: ta, b: tb, c: ca, d: cb });
  check(fits === dv.whole && (await h.data('labResult')) === str(dv.q), `${ta}/${tb} ÷ ${ca}/${cb} = ${await h.data('labResult')}, ${fits} whole cups (divideOf: ${str(dv.q)}, ${dv.whole})`);
  for (let i = 1; i <= Math.min(2, fits); i++) {
    const rr = await h.dragBy('[data-lab-drag="cup"]', 0, 0, { to: '[data-lab-line]', label: `cup ${i}`, hold: 150, ghost: '.sh-ghost' });
    check(rr?.followed && Number(await h.data('labPoured')) === i, `cup ${i} dragged onto the line: ${await h.data('labPoured')} poured`);
    await h.guard(`cup ${i}`);
  }
  await h.go('pour-all', { label: '« Tout verser »' });
  check(Number(await h.data('labPoured')) === fits, `« Tout verser »: ${await h.data('labPoured')} cups (${fits})`);
  await h.shot('the cups poured');
  await h.click('[data-lab-go="empty"]', '« Vider »');
  check(Number(await h.data('labPoured')) === 0, '« Vider »: the line is empty');
  // of the rest: shares taken one by one, then given back
  await h.tab('rest');
  if (Number(await h.data('labTaken')) > 0) await h.click('[data-lab-go="untake"]', 'untake');
  const shares = (await h.data('labShares')).split('|').length;
  for (let i = 1; i <= shares; i++) {
    await h.go('take', { label: `take ${i}` });
    check(Number(await h.data('labTaken')) === i, `share ${i} taken, ${await h.data('labLeft')} left`);
  }
  await h.shot('the shares taken');
  await h.go('untake', { label: '« Remettre »' });
  check(Number(await h.data('labTaken')) === 0, '« Remettre »: nothing taken');
  // priorities: computed step by step to the end
  await h.tab('chain');
  for (let i = 0; i < 8 && (await page.$eval(h.q('[data-lab-go="step"]'), (e) => !e.disabled).catch(() => false)); i++) await h.go('step', { label: `priority step ${i + 1}` });
  check((await h.data('labResult')) !== '', `the chain is computed: ${await h.data('labResult')}`);
  await h.shot('the chain computed');
  await everyView(h, () => ({ noDrag: ['bar', 'corner', 'cup'], skip: ['pour-all', 'all', 'pour', 'take', 'step', 'uncut'], backs: ['untake', 'empty'] }));
};

/** Equations: the statement's pieces dragged into their member; on the balance a crate dragged into the sea, a weight
 *  onto a pan, the other side mirrored — the solution never changes (`equationAtelier.solutionOf`). */
gestures['equation-atelier'] = async (h) => {
  const { page, check } = h;
  const sol = (e) => h.logic('equationAtelier', (m, [a, b, c, d]) => { const s = m.solutionOf({ a, b, c, d }); return s.kind === 'one' ? String(s.x) : s.kind; }, e);
  const bal = async () => (await h.data('labBal')).split('|').map(Number);
  await h.situation((await h.situations())[1]);
  await h.tab('bench');
  await h.go('clear', { label: '« Effacer »', change: false });
  const sit = await h.data('labSituation');
  const info = await h.logic('equationAtelier', (m, id) => {
    const S = m.situationOf(id);
    return { data: m.dataOf(S).map((p) => [p.id, m.memberOfPiece(S, p.id)]), who: m.piecesOf(S).find((p) => p.who === true)?.id ?? null };
  }, sit);
  if (info.who) {
    await h.dragBy(`[data-lab-drag="piece:${info.who}"]`, 0, 0, { to: '[data-lab-unknown-line]', label: `the unknown ${info.who}`, hold: 150 });
    check((await h.data('labUnknown')) === info.who, `the unknown « ${info.who} » dragged onto its line`);
    await h.guard('unknown dragged');
  }
  for (const [id, member] of info.data.slice(0, 3)) {
    const f0 = await h.data('labFilled');
    await h.dragBy(`[data-lab-drag="piece:${id}"]`, 0, 0, { to: `[data-lab-member="${member}"]`, label: `the datum ${id}`, hold: 150 });
    check(Number((await h.data('labFilled')).split('/')[0]) === Number(f0.split('/')[0]) + 1, `the datum ${id} dragged into its member ${member} (${f0} → ${await h.data('labFilled')})`);
    await h.guard(`datum ${id} laid`);
  }
  await h.shot('the statement translated by hand');
  await h.go('fill', { label: '« Tout poser »' });
  const [u, n] = (await h.data('labFilled')).split('/');
  check(u === n, `every datum laid (${u}/${n})`);
  const E = (await h.data('labEq')).split('|').map(Number);
  const want = await sol(E);
  check((await h.data('labSolution')) === want, `${E.join('|')} has the solution ${await h.data('labSolution')} (solutionOf: ${want})`);
  await h.go('to-balance', { label: '« Sur la balance »' });
  check((await h.data('labView')) === 'balance', 'the equation is on the balance');
  // a crate of the left pan dragged into the sea: the balance tilts; the same on the right: level, same solution
  const pans = await page.$$eval(h.q('[data-lab-drag^="pan:L:"]'), (els) => els.map((e) => e.dataset.labDrag));
  if (pans.length) {
    const b0 = await bal();
    await h.dragBy(`[data-lab-drag="${pans.at(-1)}"]`, 0, 0, { to: '[data-lab-sea]', label: 'a crate into the sea', hold: 150 });
    const b1 = await bal();
    check(JSON.stringify(b1) !== JSON.stringify(b0) && Number(await h.data('labSteps')) === 1, `the crate dragged into the sea leaves the left pan (${b0.join('|')} → ${b1.join('|')})`);
    await h.guard('crate into the sea');
    await h.shot('a crate into the sea');
    if ((await h.data('labPending')) === 'L') {
      check((await h.data('labTilt')) !== 'level', `one side only: the balance tilts (${await h.data('labTilt')})`);
      await h.go('mirror', { label: '« à droite aussi »' });
      check((await h.data('labTilt')) === 'level' && (await h.data('labPending')) === 'none', 'the same on the other side: level again');
    }
    check((await sol(await bal())) === want, `the balance ${(await bal()).join('|')} keeps the solution ${want}`);
  }
  // a weight of the tray dragged onto the right pan, then mirrored
  const trays = await page.$$eval(h.q('[data-lab-drag^="tray:"]'), (els) => els.map((e) => e.dataset.labDrag));
  if (trays.length) {
    const s0 = Number(await h.data('labSteps'));
    await h.dragBy(`[data-lab-drag="${trays[0]}"]`, 0, 0, { to: '[data-lab-pan="R"]', label: 'a weight onto the right pan', hold: 150, ghost: '.eq-ghost, [class*="ghost"]' });
    check(Number(await h.data('labSteps')) === s0 + 1 && (await h.data('labPending')) === 'R', `the weight dragged onto the right pan (pending ${await h.data('labPending')})`);
    await h.guard('weight onto a pan');
    await h.go('mirror', { label: '« à gauche aussi »' });
    check((await sol(await bal())) === want, `mirrored: the solution stays ${want}`);
  }
  for (const g of ['both', 'left', 'right']) {
    await h.go(g, { label: `« ${g} »` });
    if (g === 'both') check((await sol(await bal())) === want, `« des deux côtés »: the solution stays ${want}`);
  }
  await h.go('undo', { label: '« Annuler »' });
  await h.go('reset', { label: '« Recommencer »' });
  check(JSON.stringify(await bal()) === JSON.stringify(E) && Number(await h.data('labSteps')) === 0, '« Recommencer »: the balance holds the equation again');
  await h.guard('balance reset');
  // two offers: the cursor dragged, then « to the crossing »
  await h.tab('offers');
  const c0 = await h.data('labCursor');
  const rc = await h.dragBy('[data-lab-drag="cursor"]', 70, 0, { label: 'the offers’ cursor' });
  // the whole graph takes the hand (`data-lab-drag="cursor"` is the graph): what follows is the cursor's x, to the right
  check(Boolean(rc) && Number(await h.data('labCursor')) > Number(c0), `the cursor dragged 70 px right: x ${c0} → ${await h.data('labCursor')}`);
  await h.guard('cursor dragged');
  // a try: x set on the slider, « Essayer » writes one more line (a value already tried adds nothing)
  await h.tab('try');
  let added = '';
  for (const f of [0.15, 0.85, 0.5]) {
    await h.slideTo('x', f);
    const t0 = Number(await h.data('labTries'));
    await page.click(h.q('[data-lab-go="try"]'));
    await h.settle('try');
    const t1 = Number(await h.data('labTries'));
    if (t1 === t0 + 1) {
      added = `${t0} → ${t1}`;
      break;
    }
  }
  check(Boolean(added), `« Essayer » a new x: one more line (${added || 'none added'})`);
  await h.guard('a try');
  await everyView(h, () => ({ noDrag: ['piece:', 'pan:', 'tray:', 'cursor'], skip: ['to-balance', 'to-try', 'fill', 'try'], backs: ['reset'] }));
};

/** The zero product: x dragged on the line and on the curve, the sweep run, numbers dragged into (…)(…) = 0 ? —
 *  the product and which factor vanishes are `zeroProductAtelier.productAt` / `zeroAt`. */
gestures['zero-product-atelier'] = async (h) => {
  const { page, check } = h;
  const agrees = async (label) => {
    const [A, B] = (await h.data('labFactors')).split('|').map((f) => f.split(',').map(Number));
    const x = Number(await h.data('labX'));
    const w = await h.logic('zeroProductAtelier', (m, [a, b, v]) => ({ p: m.xAttr(m.productAt(a, b, v)[2]), z: m.zeroAt(a, b, v) }), [A, B, x]);
    check((await h.data('labProduct')) === w.p, `${label}: at x = ${x} the product is ${await h.data('labProduct')} (productAt: ${w.p})`);
    check((await h.data('labZero')) === w.z, `${label}: the factor at 0 — ${await h.data('labZero')} (zeroAt: ${w.z})`);
  };
  const sweepEnds = async () => {
    const ok = await page.waitForFunction(() => document.querySelector('[data-lab-tool]')?.dataset.labSweep === 'off', null, { timeout: 30000 }).then(() => true, () => false);
    check(ok, `the sweep ends (data-lab-sweep off — ${await h.data('labSweep')})`);
    await h.settle('sweep');
  };
  // the number line (« Signes ») and the graph (« Courbe ») take the hand as a whole: what follows it is x, in its direction
  for (const [view, sel] of [['signs', '[data-lab-drag="line"]'], ['curve', '[data-lab-drag="curve"]']]) {
    await h.tab(view);
    await agrees(`${view}, on arrival`);
    if (!(await page.$(h.q(sel)))) {
      check(false, `${view}: its handle ${sel} is there`);
      continue;
    }
    for (const dx of [80, -140]) {
      const x0 = await h.data('labX');
      const r = await h.dragBy(sel, dx, 0, { label: `${view}: x` });
      const x1 = await h.data('labX');
      check(Boolean(r) && (dx > 0 ? Number(x1) > Number(x0) : Number(x1) < Number(x0)), `${view}: dragged ${dx} px, x follows the hand ${x0} → ${x1}`);
      await agrees(`${view}, x dragged`);
      await h.guard(`${view} x dragged`);
    }
    await h.shot(`${view}: x dragged`);
  }
  await h.tab('area');
  await page.click(h.q('[data-lab-go="sweep"]'));
  await sweepEnds();
  await agrees('after the sweep');
  // each zero is one of the factors' roots
  const [A, B] = (await h.data('labFactors')).split('|').map((f) => f.split(',').map(Number));
  const zs = await h.logic('zeroProductAtelier', (m, [a, b]) => m.zerosOf(a, b).map(m.xAttr).join(';'), [A, B]);
  check((await h.data('labZeros')) === zs, `the zeros ${await h.data('labZeros')} (zerosOf: ${zs})`);
  // check: a number dragged into (…)(…) = 0 ?
  await h.tab('check');
  const toks = await page.$$eval(h.q('[data-lab-drag^="try:"]'), (els) => els.map((e) => e.dataset.labDrag));
  for (const t of toks.slice(0, 2)) {
    const r = await h.dragBy(`[data-lab-drag="${t}"]`, 0, 0, { to: '[data-lab-slot]', label: `the number ${t.slice(4)}`, hold: 150 });
    check(r && (await h.data('labTries')).split(';').includes(t.slice(4)), `the number ${t.slice(4)} dragged in replaces the letter (tries ${await h.data('labTries')})`);
    await h.guard(`try ${t.slice(4)}`);
  }
  await h.shot('numbers tried by hand');
  // « = 6 ? »: the trick, step by step to the end, again
  await h.tab('six');
  check(['works', 'fails'].includes(await h.data('labTrick')), `« = 6 ? »: the trick ${await h.data('labTrick')}`);
  // « Factoriser »: step by step, all at once, then « Recommencer » back to the first line
  await h.tab('factor');
  if (await page.$(h.q('[data-lab-go="again"]'))) await h.go('again', { label: '« Recommencer »' });
  const f0 = Number(await h.data('labFstep'));
  await h.go('next', { label: '« Étape suivante »' });
  check(Number(await h.data('labFstep')) === f0 + 1, `one more line (${f0} → ${await h.data('labFstep')})`);
  if (await page.$(h.q('[data-lab-go="all"]'))) await h.go('all', { label: '« Tout »' });
  check(Boolean(await page.$(h.q('[data-lab-go="again"]'))), `every line written (step ${await h.data('labFstep')})`);
  await h.shot('factorised to the end');
  await h.go('again', { label: '« Recommencer »' });
  check(Number(await h.data('labFstep')) === 0, `« Recommencer »: the first line again (${await h.data('labFstep')})`);
  await everyView(h, () => ({ noDrag: ['line', 'curve', 'try:'], skip: ['sweep', 'all', 'again'] }));
};

/** x² = a: the point and its twin dragged in the mirror, « Viser a » lands, the level a dragged on the parabola —
 *  roots and landing as `squareEquationAtelier.rootsOf` / `lands` say. */
gestures['square-equation-atelier'] = async (h) => {
  const { page, check } = h;
  const num = async (k) => Number(await h.data(k));
  const roots = async (label) => {
    const [a, hh] = [await num('labA'), await num('labH')];
    const want = await h.logic('squareEquationAtelier', (m, [A, H]) => m.rootsOf(A, H).map((v) => m.round(v, 6)).join('|'), [a, hh]);
    check((await h.data('labRoots')) === want, `${label}: a = ${a} → roots ${await h.data('labRoots') || '∅'} (rootsOf: ${want || '∅'})`);
    check(Number(await h.data('labCount')) === (want ? want.split('|').length : 0), `${label}: ${await h.data('labCount')} solution(s)`);
  };
  const land = async (label) => {
    const [x, a, hh, sit] = [await num('labX'), await num('labA'), await num('labH'), await h.data('labSituation')];
    const want = await h.logic('squareEquationAtelier', (m, [X, A, H, id]) => m.lands(X, A, H, m.reachOf(m.situationOf(id))), [x, a, hh, sit]);
    check(((await h.data('labLand')) === 'yes') === want, `${label}: x = ${x} lands on a = ${a}? ${await h.data('labLand')} (lands: ${want})`);
  };
  await h.situation((await h.situations())[1]);
  await h.tab('mirror');
  await roots('on arrival');
  for (const [sel, dx] of [['[data-lab-drag="point"]', 60], ['[data-lab-drag="twin"]', -40]]) {
    if (!(await page.$(h.q(sel)))) continue;
    const x0 = await num('labX');
    const r = await h.dragBy(sel, dx, 0, { label: sel });
    check(r?.followed, `${sel} follows the mouse`);
    check((await num('labX')) !== x0, `${sel} dragged: x ${x0} → ${await num('labX')}`);
    await land(`${sel} dragged`);
    await h.guard(`${sel} dragged`);
  }
  await h.shot('the point dragged in the mirror');
  if (await page.$eval(h.q('[data-lab-go="aim"]'), (e) => !e.disabled).catch(() => false)) {
    await h.go('aim', { label: '« Viser a »' });
    check((await h.data('labLand')) === 'yes', `« Viser a »: x = ${await h.data('labX')} lands on a`);
    await land('aimed');
    const x1 = await num('labX');
    await h.go('swap', { label: '« Échanger »' });
    check(Math.abs((await num('labX')) - (2 * (await num('labH')) - x1)) < 1e-6, `« Échanger »: x ${x1} → its twin ${await h.data('labX')}`);
    await land('swapped');
    await h.shot('aimed and swapped');
  }
  await h.go('mirror', { label: '« Sur le miroir »' });
  check(Math.abs((await num('labX')) - (await num('labH'))) < 1e-6, `« Sur le miroir »: x = h = ${await h.data('labH')}`);
  // the level a dragged on the parabola: below zero, no solution; zero, one; above, two
  await h.tab('parabola');
  if (await page.$(h.q('[data-lab-drag="level"]'))) {
    for (const dy of [-50, 160]) {
      const a0 = await num('labA');
      const r = await h.dragBy('[data-lab-drag="level"]', 0, dy, { label: 'the level a' });
      check(r?.followed, 'the level follows the mouse');
      check((await num('labA')) !== a0, `the level dragged ${dy < 0 ? 'up' : 'down'}: a ${a0} → ${await num('labA')}`);
      await roots(`level dragged ${dy < 0 ? 'up' : 'down'}`);
      await h.guard('level dragged');
    }
    await h.shot('the level dragged');
  } else check(false, 'parabola: the level handle is there');
  await everyView(h, () => ({ noDrag: ['point', 'twin', 'level'], skip: ['aim', 'mirror', 'swap'] }));
};

/** The comma travels — by hand, by its arrows, by « go » — and the power of ten is always what the logic file says. */
gestures['sci-notation'] = async (h) => {
  const { page, check } = h;
  await h.tab('comma');
  await h.situation('terre-soleil');
  const order = await h.logic('sciAtelier', (m) => m.parsePlain(m.SITUATIONS.find((s) => s.id === 'terre-soleil').text).order);
  const pe = async () => [Number(await h.data('labPoint')), Number(await h.data('labExp'))];
  const agrees = async (label) => {
    const [p, e] = await pe();
    check(p + e === order + 1, `${label}: point ${p} and ×10^${e} keep the number (${p} + ${e} = ${order + 1}, sciAtelier.parsePlain)`);
    return [p, e];
  };
  const [p0] = await agrees('on arrival');
  // the comma grabbed with the mouse and carried three boxes to the left
  const cell = await page.locator(h.q('.sa-row .sa-cell')).first().boundingBox();
  const r = await h.dragBy('[data-lab-comma-drag]', -3 * (cell.width + 1), 0, { label: 'the comma' });
  check(r?.followed, 'the comma follows the mouse');
  const [p1] = await agrees('comma dragged 3 boxes left');
  check(p1 === p0 - 3, `the comma lands three boxes to the left (${p0} → ${p1})`);
  await h.guard('drag the comma');
  for (const side of ['left', 'right']) {
    const [a] = await pe();
    await h.click(`[data-lab-comma="${side}"]`, `comma ${side}`);
    const [b] = await agrees(`arrow ${side}`);
    check(b === a + (side === 'left' ? -1 : 1), `arrow ${side}: one jump (${a} → ${b})`);
    await h.guard(`arrow ${side}`);
  }
  await h.go('sci');
  const [p2, e2] = await agrees('« Vers la notation scientifique »');
  check(p2 === 1 && e2 === order, `the comma walked to one digit before it: ×10^${e2} (logic: ${order})`);
  check((await h.attr('[data-lab-badge]', 'data-lab-badge')) === 'on', 'the badge « Notation scientifique » lights');
  await h.go('full');
  check((await pe())[1] === 0, '« Tout en entier »: the comma walks back, ×10^0');
  await h.go('sci');
  await h.back('reset', await (async () => {
    await h.go('full');
    const s = await h.snap();
    await h.go('sci');
    return s;
  })(), '« D’un coup »');
  // his own number
  await h.situation('own');
  await page.fill(h.q('[data-lab-own]'), '0,0045');
  await h.settle('own number');
  await h.go('sci');
  const ownOrder = await h.logic('sciAtelier', (m) => m.parsePlain('0,0045').order);
  check(Number(await h.data('labExp')) === ownOrder, `his 0,0045 becomes ×10^${await h.data('labExp')} (logic: ${ownOrder})`);
  await h.shot('his own number in scientific notation');
  // the drawn calculator: keys typed one by one, the screen is the logic file's
  await h.tab('calc');
  await h.click('[data-lab-key="AC"]', 'AC');
  for (const k of ['2', ',', '5', '×10ˣ', '−', '4']) await h.click(`[data-lab-key="${k}"]`, `key ${k}`);
  await h.guard('keys typed');
  const typed = await h.data('labCalc');
  check(typed === '2,5E-4', `the keys write 2,5E-4 (${typed})`);
  const want = await h.logic('sciAtelier', (m, t) => {
    const c = m.collegeScreen(m.parseCalc(t));
    return c.sci ? `${c.mant}x10^${c.exp}` : c.text;
  }, typed);
  check((await h.data('labScreen')) === want, `the college screen shows ${await h.data('labScreen')} (logic: ${want})`);
  await h.shot('typed on the calculator');
  await h.click('[data-lab-key="DEL"]', 'DEL');
  check((await h.data('labCalc')) === '2,5E-', 'DEL erases one key');
  await h.click('[data-lab-key="AC"]', 'AC');
  check((await h.data('labCalc')) === '', 'AC: the screen is empty again');
  await h.guard('AC');
  // compare, problems, units
  await h.tab('compare');
  await h.pickAll('data-lab-b-pick', { max: 3 });
  await h.tab('problem');
  await h.pickAll('data-lab-problem-pick', { max: 4 });
  await h.tab('units');
  await h.chips('famille');
  for (const u of (await h.page.$$eval(h.q('[data-lab-unit]:not([disabled])'), (els) => els.map((e) => e.dataset.labUnit))).slice(0, 4)) {
    await h.click(`[data-lab-unit="${u}"]`, `unit ${u}`);
    const got = Number(await h.attr('[data-lab-unit-jumps]', 'data-lab-unit-jumps'));
    const fam = await h.data('labFamily');
    const from = (await h.attr('.sa-rung.is-from', 'data-lab-unit')) ?? u;
    const want2 = await h.logic('sciAtelier', (m, [f, a, b]) => {
      const us = m.FAMILIES[f].units;
      return us.find((x) => x.id === a).p - us.find((x) => x.id === b).p;
    }, [fam, from, u]);
    check(got === want2, `unit ${from} → ${u}: the comma jumps ${got} (logic: ${want2})`);
    await h.guard(`unit ${u}`);
  }
  await h.shot('units played');
  await everyView(h);
};
export const defaultGestures = (h) => everyView(h);
