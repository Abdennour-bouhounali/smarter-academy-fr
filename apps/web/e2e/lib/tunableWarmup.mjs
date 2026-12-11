// « L’échauffement » of a lesson of « Le monde réglable », played BY HAND by a descriptor (`e2e/lessons/<id>.tunable.mjs`):
//   places: { echauffement: warmupWalk({ link: /^\/courses\/college\/3e\//, questions: 4 }) }
// A lane that is NOT the right one first (the world says what is wrong with HIS choice, marks no answer right, and gives
// ONE other question on the same idea), then the right lanes with ↑ ↓ and « Foncer »; the end card is a REPORT: one
// skill « À revoir » (the first question's) with the link to the lesson that teaches it — `link` is what that link must
// match, `null` when that lesson is not built yet (the report then shows no link) —, the others « ✓ Acquis ». `notion-de-fonction.tunable.mjs` keeps its own copy (the model, left as validated).

export const warmupWalk =
  ({ link, questions = 4 }) =>
  async (H) => {
    const aim = async (lane) => {
      for (let n = 0; n < 4; n += 1) {
        const s = await H.scene();
        if (s.lane === lane) return;
        await H.press(s.lane < lane ? 'ArrowDown' : 'ArrowUp');
      }
    };
    const first = await H.scene();
    const st = await H.state();
    H.w.check(
      // a question can be as short as « 7² »
      st.formula.trim().length >= 2 && first.total === questions,
      `warm-up: the question is on top (« ${st.formula} »), ${first.total} questions`,
    );
    const gates = await H.page.locator('[data-wu-gate]').count();
    H.w.check(gates === 3, 'warm-up: three answers, one per lane (top, middle, bottom)');
    const ys = await H.page.$$eval('[data-wu-gate]', (e) => e.map((g) => Math.round(g.getBoundingClientRect().top)));
    H.w.check(ys[0] < ys[1] && ys[1] < ys[2], 'warm-up: the three answers are stacked top – middle – bottom');
    const wrong = (first.right + 1) % 3;
    const rightText = (await H.page.locator(`[data-wu-gate="${first.right}"]`).innerText()).trim();
    await aim(wrong);
    await H.shot('échauffement — the question on top, his lane chosen');
    await H.press('Enter');
    await H.until(() => window.__tunable.state().scene.phase === 'hit');
    await H.page.waitForTimeout(400);
    const hit = await H.page.evaluate(() => ({
      ok: document.querySelectorAll('[data-wu-gate].is-ok').length,
      shown: [...document.querySelectorAll('[data-wu-gate]')].filter((g) => !g.classList.contains('is-gone')).length,
      say: document.querySelector('[data-tw-say]')?.innerText ?? '',
    }));
    H.w.check(
      hit.ok === 0 && hit.shown === 1,
      'warm-up: after another lane, NO answer is marked right (only his stays)',
    );
    H.w.check((await H.state()).say.length > 8, 'warm-up: Zéro says what is wrong with his choice');
    // a right answer that is a number or a formula must not be read in Zéro's words (a sentence may share its words)
    if (/\d/.test(rightText) && rightText.length <= 12)
      H.w.check(
        !hit.say.replace(/\s/g, '').includes(rightText.replace(/\s/g, '')),
        `warm-up: his words do not give the right answer (« ${rightText} »)`,
      );
    await H.shot('échauffement — another lane: what is wrong with his choice', { now: true });
    await H.until(() => window.__tunable.state().scene.phase === 'ask');
    const again = await H.scene();
    H.w.check(again.second && again.n === first.n, 'warm-up: ONE other question on the same idea');
    await H.shot('échauffement — the other question on the same idea');
    let dark = false;
    for (let guard = 0; guard < 90; guard += 1) {
      const s = await H.state();
      if (s.card) break;
      if (s.scene?.phase !== 'ask') {
        await H.page.waitForTimeout(300);
        continue;
      }
      await aim(s.scene.right);
      if (!dark && s.scene.n === 3) {
        // one question looked at in the dark theme
        dark = true;
        await H.theme();
        await H.shot(`échauffement — question ${s.scene.n} (dark)`);
        await H.theme();
      } else if (!s.scene.second) await H.shot(`échauffement — question ${s.scene.n}`);
      await H.press('Enter');
      await H.page.waitForTimeout(700);
    }
    await H.until(() => window.__tunable.state().card != null);
    const bilan = await H.page.evaluate(() => ({
      weak: [...document.querySelectorAll('[data-tw-report] .is-weak')].length,
      ok: [...document.querySelectorAll('[data-tw-report] .is-ok')].length,
      link: document.querySelector('[data-tw-revise]')?.getAttribute('data-tw-revise') ?? null,
    }));
    H.w.check(
      bilan.weak === 1 && bilan.ok >= 2,
      `warm-up: the end card — ${bilan.weak} to revise, ${bilan.ok} acquired`,
    );
    H.w.check(
      link ? link.test(bilan.link ?? '') : bilan.link === null,
      link
        ? `warm-up: « À revoir » links to its lesson (${bilan.link})`
        : `warm-up: « À revoir » has no link, its lesson is not built yet (${bilan.link})`,
    );
  };
