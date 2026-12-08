// THE WALK of a unit's last lesson « Vers le brevet » (`features/versLeBrevet`), as a student: the map of the chapter,
// each lesson's screen and its twenty-second manipulation, the solved exercises (a wrong line on purpose, then the right
// one), the quiz and its end.
//   E2E_BASE=http://localhost:<port> E2E_SIZE=1366x768 node apps/web/e2e/vers-le-brevet.mjs <outDir> [--lesson=<id>]
// The manipulations of `vers-le-brevet-puissances-et-racines`, `vers-le-brevet-la-notion-de-fonction` and
// `vers-le-brevet-fonctions-lineaires-et-affines`, `vers-le-brevet-statistiques-et-probabilites` (the last three with
// `--chapter=organisation_gestion_donnees_fonctions`), `vers-le-brevet-trigonometrie` (`--chapter=espace_geometrie`)
// and `vers-le-brevet-grandeurs-et-volumes` (`--chapter=grandeurs_mesures`) are played BY HAND (real clicks, wrong claims first);
// another unit's are only opened and photographed. Checked on the way: nothing scrolls, nothing leaves the window.
import { createWalk, lessonUrl } from './lib/walk.mjs';

const flag = (name, fallback) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const LESSON = flag('lesson', 'vers-le-brevet-puissances-et-racines');
const CHAPTER = flag('chapter', 'nombres_calculs');
const w = createWalk(`vers-le-brevet-${LESSON}`);

await w.run(async () => {
  const { page } = await w.student({ uid: 9433, lessonId: LESSON, url: lessonUrl(CHAPTER, LESSON) });
  const fits = async (label) => {
    const bad = await page.evaluate((strict) => {
      const out = [];
      // (asked of the units walked since 2026-12-05) a card of a lesson's screen holds all it writes
      if (strict)
        for (const el of document.querySelectorAll('.vb-col .vb-panel')) {
          const last = el.lastElementChild;
          if (last && last.getBoundingClientRect().bottom > el.getBoundingClientRect().bottom + 1)
            out.push(`a card overflows: .${el.className}`);
        }
      if (document.documentElement.scrollHeight > window.innerHeight + 1) out.push('the page scrolls');
      for (const el of document.querySelectorAll('.vb-panel, .vb-bar, .vb-tile, .vb-key, .vb-choice, .vb-big')) {
        if (!el.offsetParent) continue;
        const r = el.getBoundingClientRect();
        if (r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1 || r.left < -1 || r.top < -1)
          out.push(`leaves the window: .${el.className}`);
      }
      for (const el of document.querySelectorAll('.vb-stage, .vb-panel')) {
        if (el.scrollHeight > el.clientHeight + 2 && getComputedStyle(el).overflowY !== 'visible')
          out.push(`its content is cut: .${el.className}`);
      }
      return [...new Set(out)];
    }, ['vers-le-brevet-trigonometrie', 'vers-le-brevet-grandeurs-et-volumes'].includes(LESSON));
    w.check(bad.length === 0, `${label}: everything fits, nothing scrolls${bad.length ? ' — ' + bad.join(' | ') : ''}`);
  };
  const shot = async (label) => {
    await fits(label);
    await w.shot(page, label);
  };
  const said = () => page.locator('.vb-bubble').innerText();
  const keys = () => page.locator('.vb-stage .vb-keys button');
  const press = async (i, times = 1) => {
    for (let n = 0; n < times; n += 1) {
      await keys().nth(i).click();
      await page.waitForTimeout(220);
    }
  };

  await page.waitForSelector('.vb-map', { timeout: 60000 });
  await page.waitForTimeout(600);
  const lessons = await page.locator('.vb-tile').evaluateAll((els) => els.map((e) => e.dataset.lesson));
  w.check(lessons.length >= 2, `the map shows the unit's lessons (${lessons.join(', ')})`);
  await shot('the map of the chapter');

  // —— each lesson: its screen, its manipulation ——
  for (const id of lessons) {
    await page.click(`.vb-tile[data-lesson="${id}"]`);
    await page.waitForSelector('.vb-stage', { timeout: 20000 });
    await page.waitForTimeout(500);
    if (await page.locator(`[data-vb-play="${id}"]`).count()) await page.click(`[data-vb-play="${id}"]`);
    await page.waitForTimeout(400);
    await shot(`lesson ${id}: its screen`);

    if (LESSON === 'vers-le-brevet-puissances-et-racines') {
      if (id === 'negatif') {
        await press(1, 2); // × 2 twice: up to the top floor, then refused
        w.check(/plus loin/.test(await said()), 'the lift: above the top floor the cabin is refused, and says so');
        await press(0, 6); // ÷ 2 down to 2⁻³
        w.check(/jamais négatif/.test(await said()), 'the lift: six real clicks bring the cabin to 1/8, under 1');
        w.check((await keys().count()) === 1, 'the lift: « Encore » is offered');
      }
      if (id === 'scientifique') {
        await press(2); // a claim at once: 62 500 × 10⁰
        w.check(/plusieurs chiffres/.test(await said()), 'the comma: a claim too early is refused with its reason');
        await press(0, 5); // one rank too far: 0,625 × 10⁵
        await press(2);
        w.check(/zéro/.test(await said()), 'the comma: one rank too far, a zero stands in front');
        w.check(
          (await page.getAttribute('.pr-sci', 'data-pr-sci')) === '5',
          'the comma: what he set stays on screen after a wrong claim',
        );
        await shot('lesson scientifique: a zero in front');
        await press(1);
        await press(2);
        w.check(/un seul chiffre/.test(await said()), 'the comma: 6,25 × 10⁴ is accepted');
      }
      if (id === 'racine') {
        await press(4); // side 7: too short
        w.check(/trop court/.test(await said()), 'the square: a side too short is told, without the answer');
        await press(3); // 8
        await press(2, 3); // 8,3
        await press(4);
        const near = await said();
        w.check(/un autre dixième/.test(near) && !/8,4/.test(near), 'the square: 8,3 is near, the answer is not given');
        w.check(
          (await page.getAttribute('.pr-square__num', 'data-pr-side')) === '8.3',
          'the square: his side stays drawn after a wrong claim',
        );
        await shot('lesson racine: a side that is near');
        await press(2);
        await press(4);
        w.check(/exactement/.test(await said()), 'the square: 8,4 is the side to the tenth');
      }
      await shot(`lesson ${id}: the manipulation done`);
    }
    if (LESSON === 'vers-le-brevet-la-notion-de-fonction') {
      const tap = async (sel, times = 1) => {
        for (let n = 0; n < times; n += 1) {
          await page.click(sel);
          await page.waitForTimeout(260);
        }
      };
      const has = (sel) => page.locator(sel).count();
      if (id === 'image') {
        await tap('[data-nf-ticket="order"]');
        w.check(
          /avant de multiplier/.test(await said()),
          'the kiosk: the ticket of the wrong order is refused, with its reason',
        );
        w.check(
          (await has('.nf-kiosk [data-nf-out="18"].is-refused')) === 1,
          'the kiosk: his refused ticket stays on screen',
        );
        await shot('lesson image: a refused ticket');
        await tap('[data-nf-ticket="glued"]');
        w.check(/ne colle pas/.test(await said()), 'the kiosk: the glued ticket is refused, with its reason');
        await tap('[data-nf-ticket="right"]');
        w.check(/est l’image de/.test(await said()), 'the kiosk: the right ticket names the image');
        await tap('[data-nf-key="plus"]');
        await tap('[data-nf-key="run"]');
        const near = await said();
        w.check(
          /plus d’heures, ou moins/.test(near) && !/\b8\b/.test(near),
          'the kiosk: 5 hours give 17 €, the answer is not given',
        );
        w.check(
          (await has('[data-nf-hours="5"]')) >= 1 && (await has('[data-nf-out="17"]')) >= 1,
          'the kiosk: what he set stays',
        );
        await shot('lesson image: a price that is not the one');
        await tap('[data-nf-key="plus"]', 3);
        await tap('[data-nf-key="run"]');
        w.check(/antécédent de/.test(await said()), 'the kiosk: 8 hours give 26 €, the antecedent is named');
      }
      if (id === 'courbe') {
        await tap('[data-nf-key="check"]');
        w.check(/Aucun drapeau/.test(await said()), 'the curve: no flag, nothing to check');
        await tap('[data-nf-key="right"]', 5);
        await tap('[data-nf-key="flag"]');
        await tap('[data-nf-key="check"]');
        w.check(/pas sur la ligne/.test(await said()), 'the curve: a flag off the level line is told');
        w.check((await has('svg.nf-curve[data-nf-flags="5"]')) === 1, 'the curve: his wrong flag stays planted');
        await shot('lesson courbe: a wrong flag');
        await tap('[data-nf-key="flag"]');
        await tap('[data-nf-key="left"]', 2);
        await tap('[data-nf-key="flag"]');
        await tap('[data-nf-key="check"]');
        w.check(/ailleurs aussi/.test(await said()), 'the curve: one antecedent of two is not enough');
        await shot('lesson courbe: one flag of two');
        await tap('[data-nf-key="right"]', 4);
        await tap('[data-nf-key="flag"]');
        await tap('[data-nf-key="check"]');
        w.check(/deux antécédents/.test(await said()), 'the curve: both antecedents planted');
        w.check((await has('svg.nf-curve[data-nf-flags="3,7"]')) === 1, 'the curve: the flags stand at 3 and 7');
      }
      if (id === 'calcul') {
        await tap('[data-nf-token="div-3"]');
        await tap('[data-nf-token="minus-2"]');
        await tap('[data-nf-key="run"]');
        await page.waitForTimeout(2500);
        w.check(/en dernier/.test(await said()), 'the pipe: the wrong order is told by the check');
        w.check(
          (await has('.nf-pipe--check [data-nf-out="16"].is-refused')) === 1,
          'the pipe: his values stay on the bulbs',
        );
        await shot('lesson calcul: the wrong order');
        await tap('[data-nf-slot="0"]');
        await tap('[data-nf-slot="1"]');
        await tap('[data-nf-token="minus-2"]');
        await tap('[data-nf-token="div-3"]');
        await tap('[data-nf-key="run"]');
        await page.waitForTimeout(2500);
        w.check(/tombe juste/.test(await said()), 'the pipe: the right order, checked forward');
      }
      await shot(`lesson ${id}: the manipulation done`);
    }
    if (LESSON === 'vers-le-brevet-fonctions-lineaires-et-affines') {
      const tap = async (sel, times = 1) => {
        for (let n = 0; n < times; n += 1) {
          await page.click(sel);
          await page.waitForTimeout(260);
        }
      };
      const has = (sel) => page.locator(sel).count();
      const key = (name) => `[data-fl-key="${name}"]`;
      if (id === 'lineaire') {
        await tap(key('check'));
        w.check(/Regarde où elle passe/.test(await said()), 'the origin line: a = 1 misses the point, and says where');
        w.check(
          (await has('[data-fl-a="1"][data-fl-verdict="off"]')) === 1 && (await has('.fl-dot--off')) === 1,
          'the origin line: his line stays, with the point it reaches',
        );
        await shot('lesson lineaire: a line that misses the point');
        await tap(key('more'), 6);
        w.check((await has('[data-fl-a="4"][data-fl-verdict=""]')) === 1, 'the origin line: six clicks set a = 4');
        await tap(key('check'));
        w.check(/Un seul point/.test(await said()), 'the origin line: a = 4 passes through (3 ; 12)');
      }
      if (id === 'affine') {
        await tap(key('test'));
        w.check(/Ta droite part/.test(await said()), 'the lift: a wrong start is told first');
        await tap(key('b-more'), 4);
        await tap(key('test'));
        w.check(/s’écartent/.test(await said()), 'the lift: the right start, a wrong slope');
        w.check(
          (await has('[data-fl-his="1,4"][data-fl-verdict="slope"]')) === 1,
          'the lift: his dashed line stays drawn after a wrong test',
        );
        await shot('lesson affine: the right start, a wrong slope');
        await tap(key('a-more'));
        await tap(key('test'));
        w.check(/ordonnée à l’origine/.test(await said()), 'the lift: 2x + 4 covers the line');
      }
      if (id === 'pourcentage') {
        await tap('[data-fl-pick="part"]');
        w.check(/part ajoutée/.test(await said()), 'the machine: × 0,3 is refused, with its reason');
        w.check(
          (await has('.fl-poster--out.is-refused[data-fl-out="30"]')) === 1,
          'the machine: what HIS multiplier prints is shown',
        );
        await shot('lesson pourcentage: a multiplier that shrinks the poster');
        await tap('[data-fl-pick="comma"]');
        w.check(/compte les centièmes/.test(await said()), 'the machine: × 1,03 is refused, with its reason');
        await tap('[data-fl-pick="right"]');
        w.check(
          (await has('[data-fl-board="percent"][data-fl-phase="rate"]')) === 1,
          'the machine: × 1,3, then a machine without its label',
        );
        await shot('lesson pourcentage: a machine without its label');
        await tap('[data-fl-pick="sign"]');
        w.check(/plus petit que/.test(await said()), 'the machine: + 15 % is refused for × 0,85');
        await tap('[data-fl-pick="rest"]');
        w.check(/ce qui reste/.test(await said()), 'the machine: − 85 % is refused for × 0,85');
        await tap('[data-fl-pick="right"]');
        w.check(/écart du coefficient/.test(await said()), 'the machine: × 0,85 is a fall of 15 %');
      }
      if (id === 'modeliser') {
        await tap(key('check'));
        w.check(/pas au même endroit/.test(await said()), 'the tanks: at 0 min they do not hold as much');
        await tap(key('right'), 2);
        await tap(key('check'));
        w.check(
          (await has('[data-fl-cursor="2"][data-fl-verdict="apart"]')) === 1,
          'the tanks: his cursor stays where he set it',
        );
        await shot('lesson modeliser: two points apart');
        await tap(key('right'), 2);
        await tap(key('check'));
        w.check(/se coupent/.test(await said()), 'the tanks: at 4 min both hold 12 L');
      }
      w.check((await has(key('again'))) === 1, `lesson ${id}: « Encore » is offered`);
      await shot(`lesson ${id}: the manipulation done`);
    }
    if (LESSON === 'vers-le-brevet-statistiques-et-probabilites') {
      const tap = async (sel, times = 1) => {
        for (let n = 0; n < times; n += 1) {
          await page.click(sel);
          await page.waitForTimeout(260);
        }
      };
      const has = (sel) => page.locator(sel).count();
      const key = (name) => `[data-sp-key="${name}"]`;
      if (id === 'etendue') {
        await tap(key('check'));
        w.check(/hors de ton ruban/.test(await said()), 'the ribbon: values left out are told');
        w.check(
          (await has('[data-sp-ends="8,10"][data-sp-verdict="out"]')) === 1 && (await has('.sp-dot.is-out')) === 4,
          'the ribbon: his ribbon stays, the values it leaves out are marked',
        );
        await shot('lesson etendue: a ribbon too short');
        await tap(key('a-less'), 3);
        await tap(key('b-more'), 6);
        await tap(key('check'));
        w.check(/dépasse/.test(await said()), 'the ribbon: an end with no value is told');
        w.check((await has('[data-sp-ends="5,16"][data-sp-verdict="over"]')) === 1, 'the ribbon: 5 to 16 stays drawn');
        await tap(key('b-less'), 2);
        await tap(key('check'));
        w.check(/plus grande valeur et la plus petite/.test(await said()), 'the ribbon: from 5 to 14, the range is 9');
      }
      if (id === 'histogramme') {
        await tap(key('more'), 6);
        await tap(key('check'));
        w.check(/borne de droite/.test(await said()), 'the bar: the right edge counted in is told');
        w.check(
          (await has('[data-sp-his="6"][data-sp-verdict="edge"]')) === 1 && (await has('.sp-bar--his.is-off')) === 1,
          'the bar: his bar stays at 6',
        );
        await shot('lesson histogramme: the right edge counted in');
        await tap(key('less'), 3);
        await tap(key('check'));
        w.check(/borne de gauche/.test(await said()), 'the bar: the left edge left out is told');
        await tap(key('less'));
        await tap(key('check'));
        w.check(/Compte de nouveau/.test(await said()), 'the bar: another number is told without the count');
        await tap(key('more'), 2);
        await tap(key('check'));
        w.check(/effectif de la classe/.test(await said()), 'the bar: four values from 4 to less than 6');
      }
      if (id === 'une') {
        await tap(key('more'));
        await tap(key('check'));
        w.check(/moins que/.test(await said()), 'the wheel: one green part is less than a quarter');
        w.check(
          (await has('[data-sp-green="1"][data-sp-verdict="off"]')) === 1 && (await has('.sp-part.is-green')) === 1,
          'the wheel: his green part stays coloured',
        );
        await shot('lesson une: one green part of eight');
        await tap(key('more'), 2);
        await tap(key('check'));
        w.check(/plus que/.test(await said()), 'the wheel: three green parts are more than a quarter');
        await tap(key('less'));
        await tap(key('check'));
        w.check(
          (await has('[data-sp-green="2"][data-sp-verdict="right"]')) === 1 && !/plus que|moins que/.test(await said()),
          'the wheel: two green parts of eight make a quarter',
        );
      }
      if (id === 'deux') {
        const cell = (c) => `[data-sp-cell="${c}"]`;
        await tap(key('check'));
        w.check(/Aucune case/.test(await said()), 'the table: nothing ticked, nothing to check');
        await tap(cell('1,1'));
        w.check(
          (await page.locator(cell('1,1')).innerText()).trim() === '2',
          'the table: a ticked cell shows its own sum',
        );
        await tap(key('check'));
        w.check(/pas pour somme/.test(await said()), 'the table: a cell that does not fit is told');
        w.check(
          (await has(`${cell('1,1')}.is-on`)) === 1 &&
            (await has('[data-sp-board="table"][data-sp-verdict="wrong"]')) === 1,
          'the table: his cell stays ticked',
        );
        await shot('lesson deux: a cell that does not fit');
        await tap(cell('1,1'));
        await tap(cell('1,4'));
        await tap(cell('2,3'));
        await tap(key('check'));
        w.check(/il en reste/.test(await said()), 'the table: two cells of four are not enough');
        await tap(cell('3,2'));
        await tap(cell('4,1'));
        await tap(key('check'));
        w.check(/cases favorables/.test(await said()), 'the table: the four cells of the sum 5');
        w.check((await has('.sp-cell.is-ok')) === 4, 'the table: the four cells turn green');
      }
      if (id === 'frequence') {
        w.check((await has('[data-sp-curve]')) === 0, 'the launcher: no curve before he launches');
        await tap(key('run'));
        await page.waitForTimeout(1900);
        w.check(/posée ailleurs/.test(await said()), 'the launcher: his line at 50 % is run, and told');
        w.check(
          (await has('[data-sp-his="50"][data-sp-verdict="off"]')) === 1 && (await has('[data-sp-curve]')) === 1,
          'the launcher: his line stays beside the curve of the thousand throws',
        );
        await shot('lesson frequence: a line the frequency leaves');
        await tap(key('again'));
        w.check(
          (await has('[data-sp-board="launch"][data-sp-wheel="1/4"]')) === 1 && (await has('[data-sp-curve]')) === 0,
          'the launcher: another wheel is dealt, its curve not drawn yet',
        );
        await tap(key('less'), 5);
        await tap(key('run'));
        await page.waitForTimeout(1900);
        w.check(/probabilité du rouge/.test(await said()), 'the launcher: 25 % is where the frequency settles');
      }
      w.check((await has(key('again'))) === 1, `lesson ${id}: « Encore » is offered`);
      await shot(`lesson ${id}: the manipulation done`);
    }
    if (LESSON === 'vers-le-brevet-trigonometrie') {
      const tap = async (sel, times = 1) => {
        for (let n = 0; n < times; n += 1) {
          await page.click(sel);
          await page.waitForTimeout(260);
        }
      };
      const has = (sel) => page.locator(sel).count();
      const key = (name) => `[data-tg-key="${name}"]`;
      if (id === 'lignes') {
        // no side lit, then the two sides of ANOTHER line, then the sine's two sides (one touched on the drawing)
        await tap(key('check'));
        w.check(
          (await has('[data-tg-lit=""][data-tg-verdict="count"]')) === 1 && /Aucun côté/.test(await said()),
          'the sides: no side lit is told, nothing is revealed',
        );
        await tap(key('AB'));
        await tap(key('AC'));
        await tap(key('check'));
        w.check(
          (await has('[data-tg-lit="AB,AC"][data-tg-verdict="other"]')) === 1 &&
            (await has('.tg-side.is-lit')) === 2 &&
            /leur quotient est le cosinus/.test(await said()),
          'the sides: AB and AC stay lit, the board names the line of HIS pair',
        );
        await shot('lesson lignes: the two sides of another line');
        await tap(key('AB'));
        await page.locator('[data-tg-board="sides"] .tg-hit').nth(1).click({ force: true });
        await page.waitForTimeout(260);
        w.check((await has('[data-tg-lit="AC,BC"]')) === 1, 'the sides: a side touched on the drawing is lit');
        await tap(key('check'));
        w.check(
          (await has('[data-tg-verdict="right"]')) === 1 && /opposé sur/.test(await said()),
          'the sides: BC over AC is the sine of the angle at A',
        );
        // the other acute angle: the roles change
        await tap(key('again'));
        w.check(
          (await has('[data-tg-at="C"][data-tg-lit=""]')) === 1,
          'the sides: another round looks at the angle at C',
        );
        await tap(key('AB'));
        await tap(key('AC'));
        await tap(key('check'));
        w.check(
          (await has('[data-tg-verdict="other"]')) === 1 && /leur quotient est le sinus/.test(await said()),
          'the sides: for the angle at C, AB is the opposite side',
        );
        await tap(key('AB'));
        await tap(key('BC'));
        await tap(key('check'));
        w.check(
          (await has('[data-tg-verdict="right"]')) === 1,
          'the sides: BC over AC is the cosine of the angle at C',
        );
      }
      if (id === 'angle') {
        // where the dial starts, then too far, then the angle whose sine is the quotient
        await tap(key('check'));
        w.check(
          (await has('[data-tg-his="20"][data-tg-verdict="off"]')) === 1 && /moins que/.test(await said()),
          'the angle: 20° stays drawn, its sine is less than the quotient',
        );
        await tap(key('more'), 3);
        await tap(key('check'));
        w.check(
          (await has('[data-tg-his="35"][data-tg-verdict="off"]')) === 1 && /plus que/.test(await said()),
          'the angle: 35° stays drawn, its sine is more than the quotient',
        );
        await shot('lesson angle: an angle too wide');
        await tap(key('less'));
        await tap(key('check'));
        w.check(
          (await has('[data-tg-his="30"][data-tg-verdict="right"]')) === 1 && !/plus que|moins que/.test(await said()),
          'the angle: 30° is the angle whose sine is the quotient',
        );
      }
      if (id === 'resoudre') {
        // a line that does not hold the two sides, then the wrong operation, then the calculation
        await tap(key('check'));
        w.check(
          (await has('[data-tg-line="cos"][data-tg-op="0"][data-tg-verdict="line"]')) === 1 &&
            /cosinus compare/.test(await said()),
          'the calculation: the cosine is refused for what it compares',
        );
        await tap(key('line'));
        await tap(key('op'));
        await tap(key('check'));
        w.check(
          (await has('[data-tg-line="sin"][data-tg-op="1"][data-tg-verdict="op"]')) === 1 &&
            /impossible/.test(await said()),
          'the calculation: dividing gives a side longer than the hypotenuse',
        );
        await shot('lesson resoudre: an impossible length');
        await tap(key('op'));
        await tap(key('check'));
        w.check(
          (await has('[data-tg-line="sin"][data-tg-op="0"][data-tg-verdict="right"]')) === 1 &&
            /sinus relie/.test(await said()),
          'the calculation: the hypotenuse times the sine',
        );
      }
      w.check((await has(key('again'))) === 1, `lesson ${id}: « Encore » is offered`);
      await shot(`lesson ${id}: the manipulation done`);
    }
    if (LESSON === 'vers-le-brevet-grandeurs-et-volumes') {
      const tap = async (sel, times = 1) => {
        for (let n = 0; n < times; n += 1) {
          await page.click(sel);
          await page.waitForTimeout(260);
        }
      };
      const has = (sel) => page.locator(sel).count();
      const key = (name) => `[data-gv-key="${name}"]`;
      if (id === 'volumes') {
        // the diameter taken for the radius, then a radius too short, then the square, then the volume
        await tap(key('check'));
        w.check(
          (await has('[data-gv-r="12"][data-gv-verdict="radius"]')) === 1 && /dépasse de la boule/.test(await said()),
          'the ball: 12 cm stays drawn, it sticks out of the ball',
        );
        await tap(key('radius'), 2);
        await tap(key('check'));
        w.check(
          (await has('[data-gv-r="3"][data-gv-verdict="radius"]')) === 1 && /n’atteint pas/.test(await said()),
          'the ball: 3 cm stays drawn, it does not reach the edge',
        );
        await shot('lesson volumes: a radius too short');
        await tap(key('radius'), 2);
        await tap(key('check'));
        w.check(
          (await has('[data-gv-r="6"][data-gv-e="2"][data-gv-verdict="power"]')) === 1 &&
            /une aire, pas un volume/.test(await said()),
          'the ball: the radius squared gives an area',
        );
        await tap(key('power'));
        await tap(key('check'));
        w.check(
          (await has('[data-gv-r="6"][data-gv-e="3"][data-gv-verdict="right"]')) === 1 && /au cube/.test(await said()),
          'the ball: 4/3 × π × 6³',
        );
        // a marble whose radius is given: only the power is to change
        await tap(key('again'));
        w.check((await has('[data-gv-r="3"][data-gv-e="2"][data-gv-verdict=""]')) === 1, 'the ball: another round');
        await tap(key('power'));
        await tap(key('check'));
        w.check((await has('[data-gv-r="3"][data-gv-e="3"][data-gv-verdict="right"]')) === 1, 'the marble: 36π');
      }
      if (id === 'grandeurs') {
        // a division, then the other division, then the product; the result is hidden until then
        await tap(key('check'));
        w.check(
          (await has('[data-gv-op="1"][data-gv-swap="0"][data-gv-verdict="unit"]')) === 1 &&
            /L\/min²/.test(await said()) &&
            (await page.locator('[data-gv-result]').textContent()).trim() === '?',
          'the calculation: L/min ÷ min is told by its unit, no result is shown',
        );
        await tap(key('swap'));
        await tap(key('check'));
        w.check(
          (await has('[data-gv-op="1"][data-gv-swap="1"][data-gv-verdict="unit"]')) === 1 &&
            /min²\/L/.test(await said()),
          'the calculation: min ÷ L/min is told by its unit',
        );
        await shot('lesson grandeurs: a unit that is no volume');
        await tap(key('op'));
        await tap(key('check'));
        w.check(
          (await has('[data-gv-op="0"][data-gv-verdict="right"]')) === 1 &&
            /180/.test(await page.locator('[data-gv-result]').textContent()),
          'the calculation: 12 × 15 = 180 L',
        );
        // a duration: the product, the quotient upside down, then distance ÷ speed
        await tap(key('again'));
        await tap(key('check'));
        w.check(/km²\/h/.test(await said()), 'the calculation: km/h × km is told by its unit');
        await tap(key('op'));
        await tap(key('check'));
        w.check(/par heure/.test(await said()), 'the calculation: km/h ÷ km is told by its unit');
        await tap(key('swap'));
        await tap(key('check'));
        w.check(
          (await has('[data-gv-op="1"][data-gv-swap="1"][data-gv-verdict="right"]')) === 1 &&
            /2,5/.test(await page.locator('[data-gv-result]').textContent()),
          'the calculation: 45 ÷ 18 = 2,5 h',
        );
      }
      if (id === 'conversions') {
        // a kilometre of 100 m, then an hour of 60 s, then the two conversions
        await tap(key('check'));
        w.check(
          (await has('[data-gv-top="100"][data-gv-verdict="top"]')) === 1 && /ne vaut pas/.test(await said()),
          'the rate: a kilometre of 100 m is refused, his setting stays',
        );
        await tap(key('top'));
        await tap(key('check'));
        w.check(
          (await has('[data-gv-top="1000"][data-gv-bottom="60"][data-gv-verdict="bottom"]')) === 1 &&
            /ne dure pas/.test(await said()),
          'the rate: an hour of 60 s is refused, his setting stays',
        );
        await shot('lesson conversions: an hour of sixty seconds');
        await tap(key('bottom'));
        await tap(key('check'));
        w.check(
          (await has('[data-gv-top="1000"][data-gv-bottom="3600"][data-gv-verdict="right"]')) === 1,
          'the rate: 90 000 m in 3 600 s',
        );
        // a flow: the cubic metre in litres, the hour in minutes
        await tap(key('again'));
        w.check((await has('[data-gv-top="100"][data-gv-bottom="100"]')) === 1, 'the rate: another round');
        await tap(key('top'));
        await tap(key('check'));
        w.check((await has('[data-gv-verdict="bottom"]')) === 1, 'the rate: an hour of 100 min is refused');
        await tap(key('bottom'));
        await tap(key('check'));
        w.check(
          (await has('[data-gv-top="1000"][data-gv-bottom="60"][data-gv-verdict="right"]')) === 1,
          'the rate: 6 000 L in 60 min',
        );
      }
      w.check((await has(key('again'))) === 1, `lesson ${id}: « Encore » is offered`);
      await shot(`lesson ${id}: the manipulation done`);
    }
    await page.click('.vb-actions .vb-key');
    await page.waitForSelector('.vb-map', { timeout: 20000 });
    await page.waitForTimeout(300);
  }
  w.check(
    (await page.locator('.vb-tile.is-seen').count()) === lessons.length,
    'back on the map, every lesson is marked as seen',
  );
  await shot('the map: every lesson seen');

  // —— the solved exercises: a wrong line first, then the right one ——
  await page.click('.vb-actions .vb-key');
  await page.waitForSelector('.vb-copy', { timeout: 20000 });
  let wrongTried = false;
  let pictureSeen = false;
  for (let guard = 0; guard < 60; guard += 1) {
    if (await page.locator('.vb-quiz').count()) break;
    if (await page.locator('.vb-pick').count()) {
      if (!wrongTried) {
        await shot('a solved exercise: choose the next line');
        await page.locator('.vb-choice[data-line-ok="0"]').first().click();
        await page.waitForTimeout(400);
        w.check(
          (await page.locator('.vb-choice.is-crossed').count()) === 1,
          'a wrong line is crossed out, with its reason',
        );
        await shot('a solved exercise: a wrong line');
        wrongTried = true;
      }
      await page.locator('.vb-choice[data-line-ok="1"]').click();
      await page.waitForTimeout(300);
      // a picture that follows the lines written (two lines of a graph): seen once
      if (
        !pictureSeen &&
        (await page
          .locator('[data-fl-shown="2"], [data-sp-shown="2"], [data-tg-shown="2"], [data-gv-shown="2"]')
          .count())
      ) {
        await shot('a solved exercise: its picture follows the lines written');
        pictureSeen = true;
      }
    } else {
      await page.click('.vb-actions .vb-key');
    }
    await page.waitForTimeout(350);
    // this unit's copies are checked at every step: no line, no option may be cut
    if (
      [
        'vers-le-brevet-statistiques-et-probabilites',
        'vers-le-brevet-trigonometrie',
        'vers-le-brevet-grandeurs-et-volumes',
      ].includes(LESSON)
    )
      await fits(`a solved exercise, step ${guard + 1}`);
  }
  w.check((await page.locator('.vb-quiz').count()) === 1, 'the two solved exercises lead to the quiz');

  // —— the quiz ——
  for (let q = 0; q < 40; q += 1) {
    if (!(await page.locator('.vb-quiz').count())) break;
    if (q === 0) await shot('the quiz: a question');
    await page.locator('.vb-quiz .vb-choice').first().click();
    await page.waitForTimeout(300);
    if (q === 0) await shot('the quiz: the reason');
    await page.click('.vb-actions .vb-key');
    await page.waitForTimeout(300);
  }
  await page.waitForSelector('.vb-end', { timeout: 20000 });
  await shot('the end of the quiz');
});
