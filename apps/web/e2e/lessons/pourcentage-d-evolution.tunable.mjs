// The places of `pourcentage-d-evolution` in « Le monde réglable » (kind `percent`, « L’atelier d’affiches »: a machine
// that enlarges, one that reduces, machines that lost their label), played BY HAND by `e2e/tunable-world.mjs`. The walk
// reads what a student reads — the SCREEN of the machine, the rows of HIS table, the printer's words — and computes
// every answer itself (a multiplier is 100 hundredths plus or minus the percentage; a percentage is the gap between a
// multiplier and 1); it never reads the lesson's answers. In each place a WRONG answer first (the world runs it, tells
// no right one), then the right ones; one launch at the end.
import { warmupWalk } from '../lib/tunableWarmup.mjs';
import {
  alive,
  coefOfRows,
  edgeTo,
  flat,
  held,
  numbersSaid,
  once,
  printed,
  read,
  rowsSeen,
  said,
  screenOf,
  setHis,
  settled,
  tries,
} from '../lib/tunablePercent.mjs';

const kindIs = (H, kind) => H.until((k) => window.__tunable.state().scene?.kind === k, kind);
/** A multiplier (hundredths) the way it is written in a sentence of the world. */
const written = (c) => String(c / 100).replace('.', '{,}');
const inWorkshop = async (H, tag) => {
  H.w.check(Boolean(await H.page.$('.pc-root')), `${tag}: he is in the workshop`);
  H.w.check(Boolean(await H.page.$('[data-pc-label]')), `${tag}: the machine is drawn, with its screen`);
  H.w.check(Boolean(await H.page.$('[data-pc-host]')), `${tag}: the printer stands in the workshop`);
  H.w.check(
    Boolean(await H.page.$('.pc-root [data-tw-zero][data-tw-mount="foot"]')) &&
      !(await H.page.$('.pc-root [data-tw-mount="scooter"]')),
    `${tag}: Zéro is on foot — no scooter indoors`,
  );
  H.w.check(!/€|euro|prix/i.test(await read(H, '.pc-root')), `${tag}: no money in the workshop`);
};

/** A machine with its label (`sign` 1: it enlarges; −1: it reduces): three prints, and the multiplier read in his table. */
async function prints(H, tag, sign) {
  await inWorkshop(H, tag);
  const { t } = await screenOf(H);
  H.w.check(Number.isInteger(t) && Math.sign(t) === sign, `${tag}: its label says what it does (${t} %)`);
  // —— three prints: he measures what comes out ——
  const rows = await tries(H, tag, [50, 80, 120], ['buttons', 'keys', 'type']);
  H.w.check(
    rows.every(([x, y]) => y === printed(x, t) && (sign > 0 ? y > x : y < x)),
    `${tag}: each print is ${Math.abs(t)} % ${sign > 0 ? 'wider' : 'narrower'} than the poster fed (${rows.join(' | ')})`,
  );
  const c = coefOfRows(rows);
  H.w.check(c === 100 + t, `${tag}: printed ÷ fed is the same on every row of his table (${c} hundredths)`);
  return { t, c };
}

/**
 * THE ENLARGER — its unknown is THE MULTIPLIER of an increase: the one of the machine he has just used (the same
 * machine waits after a miss), the ones of other machines read on their label, one launch.
 * `slips`: the multipliers a student gives by mistake for a machine of t %.
 */
async function machine(H, tag, sign, slips) {
  const { c } = await prints(H, tag, sign);
  // —— its multiplier: a wrong one first, the SAME machine waits ——
  await kindIs(H, 'coef');
  await settled(H);
  H.w.check((await H.scene()).pooled === false, `${tag}: the multiplier of the machine he has just used`);
  H.w.check((await H.page.locator('[data-pc-num]').count()) === 1, `${tag}: ONE number to set, his multiplier`);
  H.w.check(!(await H.page.$('[data-pc-edge]')), `${tag}: no outline to pull — this place asks a multiplier`);
  await setHis(H, { c: slips.own(c - 100) }, ['type']);
  await H.shot(`${tag} — a multiplier that is not the machine’s`);
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === false, `${tag}: a multiplier that is not the machine’s is run, and leaves it`);
  H.w.check(Boolean(await H.page.$('[data-pc-his]')), `${tag}: HIS multiplication is laid over the print`);
  H.w.check(!flat((await H.state()).say).includes(written(c)), `${tag}: Zéro never says the right multiplier`);
  await H.shot(`${tag} — his multiplication leaves the print`, { now: true });
  await H.idle();
  await settled(H);
  const same = await H.scene();
  H.w.check(same.kind === 'coef' && same.pooled === false, `${tag}: the same machine — he changes HIS number`);
  await setHis(H, { c }, ['type']);
  await H.shot(`${tag} — the multiplier from his table`);
  await H.pull();
  await settled(H);
  // —— other machines: their multiplier, from their label ——
  await H.until(() => window.__tunable.state().scene?.pooled === true);
  await settled(H);
  const n0 = (await H.scene()).nums;
  const first = (await screenOf(H)).t;
  H.w.check(first !== c - 100 && Math.sign(first) === sign, `${tag}: another machine, another label (${first} %)`);
  H.w.check((await said(H)).includes(`${Math.abs(first)}`), `${tag}: the printer says its percentage`);
  await setHis(H, { c: slips.other(first) }, ['buttons']);
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === false, `${tag}: a wrong multiplier is run (another machine)`);
  H.w.check(
    !flat((await H.state()).say).includes(written(100 + first)),
    `${tag}: Zéro never says the multiplier he missed`,
  );
  await H.shot(`${tag} — a wrong multiplier for another machine`, { now: true });
  await H.idle();
  await settled(H);
  const a0 = await H.scene();
  H.w.check(a0.miss >= 1 && JSON.stringify(a0.nums) !== JSON.stringify(n0), `${tag}: a miss, ANOTHER machine is dealt`);
  const seen = [];
  for (let n = 0; n < 6; n += 1) {
    if (!(await alive(H, 'coef'))) break;
    if ((await H.scene()).once) break;
    const label = (await screenOf(H)).t;
    seen.push(label);
    await setHis(H, { c: 100 + label }, [n % 2 ? 'buttons' : 'type']);
    if (n === 0) await H.shot(`${tag} — the multiplier of another machine`);
    await H.pull();
    await settled(H);
  }
  H.w.check(seen.length >= 2 && new Set(seen).size === seen.length, `${tag}: several machines (${seen})`);
  H.w.check((await H.scene()).kind === 'coef', `${tag}: no width to announce here — the multiplier only`);
  // —— one launch: the multiplier of a last machine ——
  await once(H, tag);
  const last = (await screenOf(H)).t;
  H.w.check(Math.sign(last) === sign && !seen.includes(last), `${tag}: a machine he has not met (${last} %)`);
  await setHis(H, { c: 100 + last }, ['type']);
  await H.shot(`${tag} — the one-launch machine`);
  await H.press('Enter');
}

// ───────────────────────── the enlarger ─────────────────────────
async function agrandisseur(H) {
  await machine(H, 'agrandisseur', 1, {
    own: (t) => t, // « 0,2 »: the part added, the poster itself forgotten
    other: (t) => 100 - t, // the multiplier of the decrease
  });
}

// ───────────────────────── the reducer ─────────────────────────
/** His last print at the reducer (`[t, x]`): « Ton exemple » of its lesson window must be that one. */
let lastReduced = null;
/** What the printer asks: the poster's width and the machine's percentage — the screen shows the same one. */
async function question(H, tag) {
  const m = (await said(H)).match(/affiche de (\d+)\s*cm.*?de (\d+)\s*%/);
  const label = (await screenOf(H)).t;
  H.w.check(Boolean(m) && Number(m[2]) === Math.abs(label), `${tag}: the printer and the screen agree (${label} %)`);
  return [Number(m[1]), label];
}
/**
 * THE REDUCER — its unknown is THE WIDTH THAT COMES OUT of a reducing machine: a few free prints, then he ANNOUNCES
 * each print by pulling the edge of the poster's outline along the wall's ruler (by the mouse, the keys, the digits);
 * the machine prints over HIS outline. A wrong width first: the world says what HIS width means, never the right one.
 */
async function reducteur(H) {
  const tag = 'reducteur';
  await prints(H, tag, -1);
  await kindIs(H, 'result');
  await settled(H);
  H.w.check((await H.page.locator('[data-pc-tick]').count()) === 19, `${tag}: the wall’s ruler, 0 to 180 cm`);
  H.w.check(
    (await H.page.locator('[data-pc-num]').count()) === 1 && !(await H.page.$('[data-pc-num="c"]')),
    `${tag}: no multiplier to set — this place asks the width that comes out`,
  );
  const r0 = (await H.scene()).nums;
  const [x0, t0] = await question(H, tag);
  const right0 = printed(x0, t0);
  H.w.check(
    (await H.scene()).his.y === x0 && Number(await H.page.getAttribute('[data-pc-edge]', 'data-pc-edge')) === x0,
    `${tag}: his outline starts as wide as the poster fed (${x0} cm) — never at the print`,
  );
  H.w.check(!(await H.page.$('.pc-poster--print')), `${tag}: nothing is printed before he announces`);
  // —— a wrong width first, by the mouse: the percentage taken away as centimetres ——
  const slip = x0 - Math.abs(t0);
  await edgeTo(H, slip, 'drag');
  await H.shot(`${tag} — his outline pulled to a width, before the print`);
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === false, `${tag}: a wrong width is run — a percentage is not a number of cm`);
  const words = (await H.state()).say;
  H.w.check(/ce serait multiplier/.test(words), `${tag}: the world says what HIS width means (${words})`);
  H.w.check(
    !numbersSaid(words).includes(String(right0)) && !numbersSaid(words).includes(written(100 + t0)),
    `${tag}: neither the width that comes out nor the machine’s multiplier is said`,
  );
  const drawn = await H.page.evaluate(() => {
    const g = document.querySelector('[data-pc-print]');
    const poster = g?.querySelector('.pc-poster__paper')?.getBoundingClientRect();
    const mine = document.querySelector('[data-pc-mine] rect')?.getBoundingClientRect();
    return {
      print: g ? Number(g.dataset.pcPrint) : null,
      out: g?.dataset.pcOut ?? null,
      same: Boolean(poster && mine) && Math.abs(poster.right - mine.right) < 2,
      refused: Boolean(document.querySelector('[data-pc-refused]')),
    };
  });
  H.w.check(
    Boolean(await H.page.$(`[data-pc-his="${slip}"]`)) && drawn.print === slip && drawn.same && drawn.out === '',
    `${tag}: the poster that comes out is exactly HIS width (${JSON.stringify(drawn)}) — never the machine's ${right0} cm`,
  );
  H.w.check(drawn.refused, `${tag}: the machine refuses it — its lamp red, a shake`);
  const line = flat((await H.state()).formula);
  H.w.check(
    !new RegExp(`(^|[^\\d,])${right0}(?![\\d}])`).test(line) && !line.includes(written(100 + t0)),
    `${tag}: the formula line carries neither the width out nor the multiplier (${line})`,
  );
  H.w.check(
    !(await rowsSeen(H)).some(([x]) => x === x0) && !(await read(H, '.pc-root svg')).includes(`${right0} cm`),
    `${tag}: no number of the print is written — neither in his table nor under the poster`,
  );
  await H.shot(`${tag} — the machine refuses a wrong width, printed at his width`, { now: true });
  await H.idle();
  await settled(H);
  H.w.check(
    JSON.stringify((await H.scene()).nums) !== JSON.stringify(r0),
    `${tag}: a miss, ANOTHER poster and ANOTHER machine`,
  );
  // —— the right widths: by the mouse, by the keys, by the digits ——
  const hows = ['drag', 'keys', 'type'];
  for (let n = 0; n < 6; n += 1) {
    if (!(await alive(H, 'result')) || (await H.scene()).once) break;
    const [x, label] = await question(H, tag);
    const y = printed(x, label);
    await edgeTo(H, y, hows[n % hows.length]);
    if (n === 0) {
      await H.shot(`${tag} — the width announced on the poster`);
      await H.theme();
      await H.shot(`${tag} — the width announced on the poster (dark)`);
      await H.theme();
      await H.press('Enter');
      await held(H);
      H.w.check((await H.scene()).run.ok === true, `${tag}: the print falls exactly on his outline`);
      const f = (await H.state()).formula;
      H.w.check(
        f.includes(`${x} \\times ${written(100 + label)} = ${y}`),
        `${tag}: the formula line shows HIS multiplication (${f})`,
      );
      await H.shot(`${tag} — the print falls on his outline`, { now: true });
      lastReduced = [label, x];
      await H.idle();
      await settled(H);
      continue;
    }
    await H.pull();
    lastReduced = [label, x];
    await settled(H);
  }
  // —— one launch: the width out of a last machine ——
  await once(H, tag);
  const [x, label] = await question(H, tag);
  await edgeTo(H, printed(x, label), 'type');
  await H.shot(`${tag} — the one-launch machine`);
  lastReduced = [label, x];
  await H.press('Enter');
}

// ───────────────────────── the machines without a label ─────────────────────────
/** What a student reads in a multiplier: over 1 it grows (1), under 1 it shrinks (2); the gap with 1 is the percentage. */
const labelOf = (c) => ({ dir: c > 100 ? 1 : 2, t: Math.abs(c - 100) });
async function etiquettes(H) {
  await inWorkshop(H, 'etiquettes');
  await kindIs(H, 'label');
  await settled(H);
  H.w.check(
    Boolean(await H.page.$('[data-pc-label="coef"]')) && !(await H.page.$('[data-pc-label="percent"]')),
    'etiquettes: the screen shows a multiplier — no percentage anywhere on the machine',
  );
  H.w.check(
    (await H.page.locator('[data-pc-dir]').count()) === 2,
    'etiquettes: two words, « augmente » or « diminue »',
  );
  H.w.check((await rowsSeen(H)).length === 0, 'etiquettes: no table — only the multiplier');
  H.w.check(!/\d/.test(await said(H)), 'etiquettes: the printer gives no number');
  await H.shot('etiquettes — a machine without its label, nothing chosen');
  // nothing chosen: nothing runs
  await H.press('Enter');
  H.w.check((await H.scene()).run == null, 'etiquettes: nothing runs before he has announced a way and a percentage');
  const n0 = (await H.scene()).nums;
  const c0 = (await screenOf(H)).c;
  H.w.check(Number.isInteger(c0) && c0 !== 100, `etiquettes: a multiplier is read on the screen (${c0})`);
  const right = labelOf(c0);
  // the slip: the right percentage, the way turned round
  await setHis(H, { dir: 3 - right.dir, t: right.t }, ['click', 'type']);
  await H.shot('etiquettes — a wrong way announced');
  await H.press('Enter');
  await held(H);
  H.w.check((await H.scene()).run.ok === false, 'etiquettes: a wrong announcement is run');
  H.w.check(Boolean(await H.page.$('[data-pc-his]')), 'etiquettes: what HIS label would print is laid over the print');
  H.w.check(!(await H.state()).say.includes('%'), 'etiquettes: Zéro gives no percentage away');
  await H.shot('etiquettes — the poster does not do what he announced', { now: true });
  await H.idle();
  await settled(H);
  const a0 = await H.scene();
  H.w.check(
    a0.miss >= 1 && JSON.stringify(a0.nums) !== JSON.stringify(n0),
    'etiquettes: a miss, ANOTHER machine is dealt',
  );
  const ways = new Set();
  for (let n = 0; n < 8; n += 1) {
    if (!(await alive(H, 'label'))) break;
    const his = labelOf((await screenOf(H)).c);
    await setHis(H, his, n % 2 ? ['keys', 'type'] : ['click', 'buttons']);
    if (!ways.has(his.dir)) {
      ways.add(his.dir);
      await H.press('Enter');
      await held(H);
      H.w.check((await H.scene()).run.ok === true, `etiquettes: the poster does what he read (${JSON.stringify(his)})`);
      await H.shot(`etiquettes — a machine that ${his.dir === 1 ? 'enlarges' : 'reduces'}`, { now: true });
      if (his.dir === 2) {
        await H.theme();
        await H.shot('etiquettes — a machine that reduces (dark)', { now: true });
        await H.theme();
      }
      await H.idle();
      await settled(H);
      continue;
    }
    await H.pull();
    await settled(H);
  }
  H.w.check(ways.size === 2, `etiquettes: machines that enlarge AND machines that reduce were read (${[...ways]})`);
  await once(H, 'etiquettes');
  await setHis(H, labelOf((await screenOf(H)).c), ['click', 'type']);
  await H.shot('etiquettes — the one-launch machine');
  await H.press('Enter');
}

export default {
  // « Ton exemple » of the reducer's lesson window: HIS last print there, the width fed times the machine's number
  examples: {
    reducteur: {
      test: (s) => Boolean(lastReduced) && s.includes(`${lastReduced[1]} \\times ${written(100 + lastReduced[0])} = `),
    },
  },
  places: {
    echauffement: warmupWalk({
      link: /^\/courses\/college\/3e\/organisation_gestion_donnees_fonctions\//,
      questions: 6,
    }),
    agrandisseur,
    reducteur,
    etiquettes,
  },
};
