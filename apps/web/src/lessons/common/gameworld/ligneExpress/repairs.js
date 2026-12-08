/**
 * « LIGNE EXPRESS » — THE REPAIRS: « L’atelier express » (owner, 2026-12-07: « execute the plan » —
 * `docs/reports/ligne-express-lesson-structure-plan.html`, « The diagnosis: a mistake becomes a repair »).
 *
 * The SECOND wrong answer of one family (`learning.js › missed`) opens a card over the evening: 30 to 40 seconds where
 * he DOES the idea with his hand on one object, then one question on HIS numbers, between two WRITINGS (« 4 × 17 » or
 * « 4 + 17 ») — never between two results: the repair gives back the operation, he still computes. A wrong choice is
 * refused and stays wrong on the screen; the right one closes the card (`done`). No clock, no mark, nothing is lost.
 *
 * A repair is `(api, { family, a, x }, done) → node`; `api`: { el, tex, sfx, on, later, rand } of the engine.
 * Built so far: `additive` and `count`, on the station's pack. A family without a repair keeps its reason only.
 */
const INK = '#16203d';
const COLS = 6;
const NEED = 4; // the columns he lights before the question shows
const X0 = 46;
const PITCH = 74;

const TEXT = {
  additive: {
    title: (r) => `Une minute, puis une autre : ${r} de plus à chaque fois`,
    wrong: (a, x) => `${a} + ${x}`,
    hint: (r) => `Regarde le pack : chaque minute est une colonne de ${r}. On ne compte pas ${r} une seule fois.`,
  },
  count: {
    title: () => 'Une colonne par minute — pas une de plus',
    wrong: (a, x) => `${a} \\times ${x} + ${a}`,
    hint: () => 'Compte les colonnes sous le pack : autant de colonnes que de minutes, pas une de plus.',
  },
};

/** The pack he fills minute after minute: one column of `rate` cells a minute; the sum and the product write themselves. */
function packRepair(api, { family, a, x }, done) {
  const { el, tex, sfx, on, later, rand } = api;
  const T = TEXT[family];
  // the drawing keeps the station's charger when his own coefficient would not fit a column
  const rate = a >= 2 && a <= 6 ? a : 4;
  const TOP = 148 - (rate - 1) * 23 - 20; // the drawing starts just above the pack
  const cells = [];
  for (let c = 0; c < COLS; c += 1)
    for (let r = 0; r < rate; r += 1)
      cells.push(
        `<rect class="lx-cell" data-lx-rc="${c}" x="${X0 + c * PITCH}" y="${148 - r * 23}" width="58" height="19" rx="5"/>`,
      );
  const marks = Array.from(
    { length: COLS },
    (_, c) => `<text x="${X0 + c * PITCH + 29}" y="192" text-anchor="middle" class="lx-repair__min">${c + 1}</text>`,
  ).join('');
  const card =
    el(`<div class="lx-repair" data-lx-repair="${family}" role="dialog" aria-modal="true" aria-labelledby="lx-repair-h">
    <div class="lx-repair__tag">🔧 L’atelier express</div>
    <h2 id="lx-repair-h">${tex(T.title(rate))}</h2>
    <p class="lx-repair__lead">Glisse sur le pack, minute après minute, et regarde les deux lignes s’écrire.</p>
    <svg class="lx-repair__pack" viewBox="0 ${TOP} 540 ${204 - TOP}" data-lx-repair-pack tabindex="0" role="slider" aria-label="Minutes de charge" aria-valuemin="0" aria-valuemax="${COLS}" aria-valuenow="0">
      <rect x="30" y="${148 - (rate - 1) * 23 - 12}" width="${COLS * PITCH + 14}" height="${rate * 23 + 20}" rx="14" fill="#fff" stroke="${INK}" stroke-width="3"/>
      ${cells.join('')}${marks}
      <text x="${X0 + COLS * PITCH + 20}" y="192" class="lx-repair__min">min</text>
    </svg>
    <div class="lx-repair__lines"><p data-lx-repair-sum>&nbsp;</p><p data-lx-repair-prod>&nbsp;</p></div>
    <div class="lx-repair__ask" data-lx-repair-ask hidden></div>
  </div>`);
  const svg = card.querySelector('[data-lx-repair-pack]');
  const nodes = [...card.querySelectorAll('[data-lx-rc]')];
  const sum = card.querySelector('[data-lx-repair-sum]');
  const prod = card.querySelector('[data-lx-repair-prod]');
  const askBox = card.querySelector('[data-lx-repair-ask]');
  let n = 0;
  let asked = false;
  const paint = () => {
    nodes.forEach((c) => c.classList.toggle('is-on', Number(c.dataset.lxRc) < n));
    svg.setAttribute('aria-valuenow', String(n));
    sum.innerHTML = n ? tex(`$${Array(n).fill(rate).join(' + ')} = ${rate * n}$`) : '&nbsp;';
    prod.innerHTML = n ? tex(`${n} minute${n > 1 ? 's' : ''} : $${n} \\times ${rate} = ${rate * n}$`) : '&nbsp;';
    if (n >= NEED && !asked) question();
  };
  const set = (v) => {
    const next = Math.max(0, Math.min(COLS, v));
    if (next === n) return;
    if (next > n) sfx.charge(next * 14);
    n = next;
    paint();
  };
  const colAt = (e) => {
    const r = svg.getBoundingClientRect();
    return Math.floor((((e.clientX - r.left) / r.width) * 540 - X0) / PITCH) + 1;
  };
  let down = false;
  on(svg, 'pointerdown', (e) => {
    down = true;
    svg.setPointerCapture?.(e.pointerId);
    set(colAt(e));
  });
  on(svg, 'pointermove', (e) => down && set(colAt(e)));
  on(svg, 'pointerup', () => (down = false));
  on(svg, 'pointercancel', () => (down = false));
  on(svg, 'keydown', (e) => {
    if (e.key === 'ArrowRight') set(n + 1);
    else if (e.key === 'ArrowLeft') set(n - 1);
    else return;
    e.preventDefault();
    e.stopPropagation();
  });

  /** The question on HIS numbers: two writings, dealt in a new order; the wrong one is refused and says why. */
  function question() {
    asked = true;
    askBox.hidden = false;
    askBox.innerHTML = `<p>${tex(`Alors, avec $f(x) = ${a}x$ : $f(${x})$, c’est…`)}</p><div class="lx-repair__opts"></div><p class="lx-repair__note" data-lx-repair-note></p>`;
    const opts = [
      { t: `${a} \\times ${x}`, right: true },
      { t: T.wrong(a, x), right: false },
    ];
    if (rand() < 0.5) opts.reverse();
    const row = askBox.querySelector('.lx-repair__opts');
    const note = askBox.querySelector('[data-lx-repair-note]');
    opts.forEach((o) => {
      const b = el(`<button class="lx-tile" data-lx-repair-opt>${tex(`$${o.t}$`)}</button>`);
      if (o.right) card.lxRight = b; // a test's handle (`e2e/ligne-express.mjs`), never in the page's markup
      b.onclick = () => {
        if (o.right) {
          row.querySelectorAll('button').forEach((q) => (q.disabled = true));
          b.classList.add('is-right');
          sfx.good();
          note.textContent = 'Réparé ! Tu peux reprendre ta tournée.';
          note.classList.add('is-good');
          later(done, 1100);
        } else {
          b.disabled = true;
          b.classList.add('is-wrong');
          sfx.bad();
          note.textContent = T.hint(rate);
        }
      };
      row.appendChild(b);
    });
  }
  card.lxSet = set; // a test's handle
  paint();
  later(() => svg.focus(), 80);
  return card;
}

const REPAIRS = { additive: packRepair, count: packRepair };

/** Is there a gesture for this family? */
export const canRepair = (family) => family in REPAIRS;

/** The card of a family's repair. */
export const repairCard = (api, spec, done) => REPAIRS[spec.family](api, spec, done);
