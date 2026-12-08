// « Mon labo » — the workbench's ateliers, every lesson's,
// each opened from ITS lesson (`…/<lesson>?outil=labo`), played by hand through its `data-lab-*` hooks, and looked at.
//   E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/lab-workbench.mjs <outDir> [--tool=<id>]
// It checks: the lesson's own tool is open on arrival, nothing scrolls, the tool stays inside the workbench's surface,
// the shared rules of a shot (no text under 12 px, no raw formula, French…), and that each gesture changes the state.
// Then it PLAYS each atelier by hand (`e2e/lab/gestures.mjs`, the hand `e2e/lab/kit.mjs`): every handle dragged with the
// real mouse, every slider, stepper, « Lancer » (run to idle), every way back — the effect checked, the result recomputed
// with the atelier's logic file where it can be; after each gesture nothing leaves the surface, nothing scrolls, no error.
import { createWalk, lessonUrl } from './lib/walk.mjs';
import { misfits, makeHand } from './lab/kit.mjs';
import { gestures, defaultGestures } from './lab/gestures.mjs';

const NC = 'nombres_calculs';
const FN = 'organisation_gestion_donnees_fonctions';
const EG = 'espace_geometrie';
const GM = 'grandeurs_mesures';
const ONLY = process.argv.find((a) => a.startsWith('--tool='))?.slice(7);
const w = createWalk('lab-workbench');
const EXIT = ['[data-wb-close]'];

const T = '[data-lab-tool]';
/** Every view of an atelier (its tabs), then some of its situations: each is opened, checked for fit, and shot. */
const tour = async ({ page, shot, check }) => {
  const tabs = await page.$$eval(`${T} [data-lab-tab]`, (els) => els.map((e) => e.dataset.labTab));
  for (const tab of tabs) {
    await page.click(`${T} [data-lab-tab="${tab}"]`);
    await page.waitForTimeout(500);
    await shot(`view ${tab}`);
  }
  if (tabs.length) await page.click(`${T} [data-lab-tab="${tabs[0]}"]`);
  const cards = await page.$$eval(`${T} button[data-lab-situation]`, (els) => els.map((e) => e.dataset.labSituation));
  check(cards.length >= 8 || !cards.length, `a wall of real situations (${cards.length})`);
  for (const id of cards.filter((_, i) => i === 1 || i === 4 || i === cards.length - 1)) {
    await page.click(`${T} button[data-lab-situation="${id}"]`);
    await page.waitForTimeout(600);
    await shot(`situation ${id}`);
  }
};
const TOOLS = [
  { id: 'free-kiosk', unit: FN, lesson: 'notion-de-fonction', play: tour },
  { id: 'curve-wall', unit: FN, lesson: 'lire-une-fonction', play: tour },
  { id: 'return-pipe', unit: FN, lesson: 'antecedent-par-le-calcul', play: tour },
  { id: 'power-winch', unit: NC, lesson: 'puissances-d-exposant-negatif', play: tour },
  { id: 'sci-notation', unit: NC, lesson: 'notation-scientifique-en-probleme', play: tour },
  { id: 'root-ruler', unit: NC, lesson: 'racine-carree-en-probleme', play: tour },
  { id: 'prime-atelier', unit: NC, lesson: 'decomposer-en-facteurs-premiers', play: tour },
  { id: 'gcd-atelier', unit: NC, lesson: 'trouver-le-pgcd', play: tour },
  { id: 'fraction-atelier', unit: NC, lesson: 'fraction-irreductible', play: tour },
  { id: 'multiple-atelier', unit: NC, lesson: 'multiples-et-diviseurs-communs', play: tour },
  { id: 'thales-atelier', unit: EG, lesson: 'thales-configuration-papillon', play: tour },
  { id: 'similar-atelier', unit: EG, lesson: 'triangles-semblables', play: tour },
  { id: 'expand-atelier', unit: NC, lesson: 'oppose-d-une-expression', play: tour },
  { id: 'squares-atelier', unit: NC, lesson: 'difference-de-deux-carres', play: tour },
  { id: 'proof-atelier', unit: NC, lesson: 'prouver-avec-le-calcul-litteral', play: tour },
  { id: 'share-atelier', unit: NC, lesson: 'calculer-avec-des-fractions', play: tour },
  { id: 'equation-atelier', unit: NC, lesson: 'mettre-un-probleme-en-equation', play: tour },
  { id: 'zero-product-atelier', unit: NC, lesson: 'equation-produit-nul', play: tour },
  { id: 'square-equation-atelier', unit: NC, lesson: 'equation-x-carre-egal-a', play: tour },
  { id: 'trig-atelier', unit: EG, lesson: 'cosinus-sinus-tangente', play: tour },
  { id: 'volume-atelier', unit: GM, lesson: 'volume-boule-et-assemblages', play: tour },
  { id: 'series-atelier', unit: FN, lesson: 'etendue-d-une-serie', play: tour },
  { id: 'rate-atelier', unit: GM, lesson: 'grandeurs-composees', play: tour },
  { id: 'convert-atelier', unit: GM, lesson: 'conversions-grandeurs-composees', play: tour },
];

await w.run(async () => {
  for (const tool of TOOLS.filter((t) => !ONLY || t.id === ONLY)) {
    const { page } = await w.student({
      uid: 9437,
      lessonId: tool.lesson,
      url: `${lessonUrl(tool.unit, tool.lesson)}?outil=labo`,
    });
    await page.waitForSelector(`[data-lab-tool="${tool.id}"]`, { timeout: 30000 }).catch(() => null);
    const on = await page.$eval('[data-wb-on]', (e) => e.dataset.wbOn).catch(() => null);
    const check = (ok, label) => w.check(ok, `${tool.id}: ${label}`);
    if (!check(on === tool.id, `the lesson's own tool is open on arrival (${on})`)) {
      await w.shot(page, `${tool.id} — not open`);
      await page.close();
      continue;
    }
    const data = (key) => page.$eval(T, (r, k) => r.dataset[k] ?? null, key);
    const click = async (sel, times = 1) => {
      for (let i = 0; i < times; i++) {
        await page.click(`${T} ${sel}`);
        await page.waitForTimeout(120);
      }
    };
    const drag = async (sel, dx, dy) => {
      const b = await page.locator(`${T} ${sel}`).first().boundingBox();
      if (!check(Boolean(b), `${sel} is on screen`)) return;
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 });
      await page.mouse.move(x + dx, y + dy, { steps: 4 });
      await page.mouse.up();
      await page.waitForTimeout(250);
    };
    const until = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 15000 });
    const shot = async (label) => {
      const bad = await misfits(page);
      check(bad.length === 0, `${label}: everything fits, nothing scrolls${bad.length ? ' — ' + bad.join(' | ') : ''}`);
      await w.shot(page, `${tool.id} — ${label}`, { exit: EXIT });
    };
    await shot('open');
    // every atelier sounds under the hand (owner, 2026-12-03; `benchSounds.js`): count the notes the page asks for
    await page.evaluate(() => {
      window.__notes = 0;
      const P = (window.AudioContext || window.webkitAudioContext).prototype;
      const make = P.createOscillator;
      P.createOscillator = function counted() {
        window.__notes += 1;
        return make.call(this);
      };
    });
    // the rail folds away and the tool takes its room (owner, 2026-12-03); the full-screen button is there
    const wide = () => page.$eval('.wb-surface', (e) => e.getBoundingClientRect().width);
    const before = await wide();
    await page.click('[data-wb-rail-toggle]');
    await page.waitForTimeout(300);
    check((await wide()) > before + 200, 'the rail hidden, the tool is wider');
    await shot('rail hidden');
    check(Boolean(await page.$('[data-wb-fullscreen]')), 'a full-screen button');
    await page.click('[data-wb-rail-toggle]');
    check(Math.abs((await wide()) - before) < 2, 'the rail comes back');
    await tool.play({ page, data, click, drag, until, check, shot });
    check((await page.evaluate(() => window.__notes)) > 5, 'tabs and situations are heard');
    // then its gestures, played by hand (`e2e/lab/gestures.mjs`): back to its first situation, every gesture's effect
    const picture = (label) => w.shot(page, `${tool.id} — ${label}`, { exit: EXIT });
    const hand = makeHand({ page, check, shot, picture, toolId: tool.id });
    const wall = await hand.situations();
    if (wall.length) await hand.situation(wall[0]);
    await (gestures[tool.id] ?? defaultGestures)(hand);
    check(hand.gestures > 0, `gestures played by hand (${hand.gestures})`);
    // nobody presses « + » 150 times (owner, 2026-12-05): a wide stepper is a field he types in, and a − / + that is
    // held repeats — on the first wide stepper this atelier shows now, if it shows one
    const field = page.locator(`${T} [data-lab-typable]:visible`).first();
    if (await field.count()) {
      const name = await field.getAttribute('data-lab-value');
      const read = () => field.evaluate((e) => e.textContent);
      await field.click();
      const typing = page.locator(`${T} [data-lab-type="${name}"]`);
      check((await typing.count()) === 1, `« ${name} »: a click on its value opens a field to type in`);
      await page.keyboard.press('Escape');
      check((await typing.count()) === 0, `« ${name} »: Échap closes the field, nothing changed`);
      for (const sign of ['+', '-']) {
        const b = page.locator(`${T} [data-lab-step="${name}${sign}"]`).first();
        if (!(await b.count()) || (await b.isDisabled())) continue;
        const start = await read();
        await b.click();
        const one = await read();
        await b.hover();
        await page.mouse.down();
        await page.waitForTimeout(1300);
        await page.mouse.up();
        await page.waitForTimeout(150);
        const held = await read();
        check(one !== start, `« ${name} » ${sign}: one press is one step (${start} → ${one})`);
        check(held !== one || (await b.isDisabled()), `« ${name} » ${sign}: held, it goes on (${one} → ${held})`);
        await page.waitForTimeout(400);
        check((await read()) === held, `« ${name} » ${sign}: let go, it stops (${held})`);
        break;
      }
    }
    await page.close();
  }
});
