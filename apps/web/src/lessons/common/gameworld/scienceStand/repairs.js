/**
 * « Le stand du club sciences » — THE REPAIRS: « L’établi d’Inès ». The SECOND wrong answer of one family
 * (`kit2d/learning.js › missed`) opens a card where he DOES the idea with his hand on one square of tiles, then answers
 * one question on HIS numbers between two WRITINGS — never between two results: he still computes. A wrong writing is
 * refused and stays wrong on the screen; the right one closes the card. No clock, no mark, nothing is lost.
 *
 *   half — the root taken for the half: he grows a square side by side; « côté × côté » and « côté × 2 » write
 *          themselves under it and part ways. Payload { area } (he halved an area) or { side } (he doubled a side).
 *   add  — the lengths added instead of their squares: beside the two legs' squares of tiles he grows the cable's
 *          square up to the sum he wrote, and sees how many tiles that square holds. Payload { a, b } (two legs) or
 *          { a, c } (a leg and the hypotenuse: he subtracted the lengths).
 *
 * A repair is `(ctx, { family, ... }, done) → node` (`ctx`: the place's context: el, tex, sfx, on, later, rand).
 */
const U = 18; // one tile, in the card's drawing
const BLUE = '#2f6bff';
const AMBER = '#f0a500';
const TEAL = '#14a3a3';

const tilesOf = (x, y, n, cls) => {
  let out = '';
  for (let i = 0; i < n; i += 1)
    for (let j = 0; j < n; j += 1)
      out += `<rect class="${cls}" x="${x + i * U + 1}" y="${y - (j + 1) * U + 1}" width="${U - 2}" height="${U - 2}" rx="3"/>`;
  return out;
};

const tileWord = (n) => (n > 1 ? 'carreaux' : 'carreau');

/** A number in a formula, French: 1,5 → « 1{,}5 ». */
const num = (n) => String(n).replace('.', '{,}');

/** What each family's card says and asks, from his numbers. */
function textOf(family, p) {
  if (family === 'half') {
    const byArea = p.area !== undefined;
    const goal = Math.max(3, Math.ceil(byArea ? p.area / 2 : p.side));
    return {
      title: 'Le côté d’un carré n’est pas la moitié de son aire',
      lead: 'Agrandis le carré avec la poignée (ou ← →) : regarde les deux lignes sous le carré.',
      // the square grows to a whole number of tiles (his half, rounded up; at least 3, where « côté × côté » and
      // « côté × 2 » have parted: at 2 both make 4): 3 m² → 3, « 3 × 3 = 9 » against « 3 × 2 = 6 »
      max: Math.max(10, goal),
      goal,
      line1: (s) => `$\\text{côté} \\times \\text{côté} = ${s} \\times ${s} = ${s * s}$ ${tileWord(s * s)}`,
      line2: (s) => `$\\text{côté} \\times 2 = ${s} \\times 2 = ${s * 2}$`,
      ask: byArea
        ? `Alors le côté $c$ d’un carré de $${num(p.area)}$ m², c’est le nombre positif tel que…`
        : `Alors l’aire d’un carré de $${num(p.side)}$ m de côté, c’est…`,
      right: byArea ? `c \\times c = ${num(p.area)}` : `${num(p.side)} \\times ${num(p.side)}`,
      wrong: byArea ? `c \\times 2 = ${num(p.area)}` : `${num(p.side)} \\times 2`,
      hint: 'Regarde le carré : son aire, c’est tous ses carreaux, une rangée de côté fois une colonne de côté.',
    };
  }
  const rev = p.c !== undefined;
  const sq = rev ? p.c * p.c - p.a * p.a : p.a * p.a + p.b * p.b;
  return {
    title: 'Ce sont les carrés qui s’ajoutent, pas les longueurs',
    lead: rev
      ? `Le grand carré a $${p.c * p.c}$ carreaux, celui du mât $${p.a * p.a}$. Agrandis le troisième (poignée ou ← →).`
      : `Les deux carrés ont $${p.a * p.a}$ et $${p.b * p.b}$ carreaux. Agrandis le carré du câble (poignée ou ← →).`,
    max: 10,
    goal: rev ? p.c - p.a : p.a + p.b,
    line1: (s) => `$${s}^2 = ${s * s}$ ${tileWord(s * s)} dans ce carré`,
    line2: () =>
      rev ? `Il en faut $${p.c * p.c} - ${p.a * p.a} = ${sq}$` : `Il en faut $${p.a * p.a} + ${p.b * p.b} = ${sq}$`,
    ask: rev
      ? `Alors, avec l’hypoténuse $${p.c}$ et un côté $${p.a}$, l’autre côté $x$ vérifie…`
      : `Alors, avec les côtés $${p.a}$ et $${p.b}$ de l’angle droit, l’hypoténuse $c$ vérifie…`,
    right: rev ? `x^2 = ${p.c}^2 - ${p.a}^2` : `c^2 = ${p.a}^2 + ${p.b}^2`,
    wrong: rev ? `x = ${p.c} - ${p.a}` : `c = ${p.a} + ${p.b}`,
    hint: 'Compte les carreaux : ce sont les CARRÉS qui se versent l’un dans l’autre, pas les longueurs.',
    legs: rev ? [p.a, p.c] : [p.a, p.b],
    need: sq,
  };
}

function squareRepair(ctx, p, done) {
  const { el, tex, sfx, on, later } = ctx;
  const rand = ctx.rand ?? Math.random;
  const T = textOf(p.family, p);
  const W = 560;
  const H = 250;
  const X0 = p.family === 'add' ? 250 : 150;
  const Y0 = 228;
  const legs = (T.legs ?? [])
    .map((n, k) => {
      if (!n) return '';
      const x = 20 + k * 115;
      const f = Math.min(1, 100 / (n * U)); // a leg's square fits its 100 px, every tile drawn
      return `<g transform="translate(${x} ${Y0}) scale(${f}) translate(${-x} ${-Y0})">${tilesOf(x, Y0, n, 'ss-rp__leg')}</g><text x="${x}" y="${Y0 + 18}" class="ss-rp__lbl">${n * n} carreaux</text>`;
    })
    .join('');
  const card =
    el(`<div class="ss-repair" data-ss-repair="${p.family}" role="dialog" aria-modal="true" aria-labelledby="ss-repair-h">
    <div class="ss-repair__tag">🔧 L’établi d’Inès</div>
    <h2 id="ss-repair-h">${tex(T.title)}</h2>
    <p class="ss-repair__lead">${tex(T.lead)}</p>
    <svg class="ss-repair__sq" viewBox="0 0 ${W} ${H + 24}" data-ss-repair-sq tabindex="0" role="slider" aria-label="Côté du carré" aria-valuemin="1" aria-valuemax="${T.max}" aria-valuenow="1">
      ${legs}
      <g data-ss-repair-tiles></g>
      <circle data-ss-repair-handle r="11" fill="${AMBER}" stroke="#fff" stroke-width="3"/>
    </svg>
    <div class="ss-repair__lines"><p data-ss-repair-l1>&nbsp;</p><p data-ss-repair-l2>&nbsp;</p></div>
    <div class="ss-repair__ask" data-ss-repair-ask hidden></div>
  </div>`);
  const svg = card.querySelector('[data-ss-repair-sq]');
  const tiles = card.querySelector('[data-ss-repair-tiles]');
  const handle = card.querySelector('[data-ss-repair-handle]');
  const l1 = card.querySelector('[data-ss-repair-l1]');
  const l2 = card.querySelector('[data-ss-repair-l2]');
  const askBox = card.querySelector('[data-ss-repair-ask]');
  const scale = Math.min(1, 210 / (T.max * U));
  let s = Math.max(1, Math.min(2, T.goal - 1)); // a square to see from the start, short of what he wrote
  let asked = false;
  const paint = () => {
    tiles.setAttribute('transform', `translate(${X0} ${Y0}) scale(${scale}) translate(${-X0} ${-Y0})`);
    tiles.innerHTML = `${tilesOf(X0, Y0, s, 'ss-rp__tile')}<rect x="${X0}" y="${Y0 - s * U}" width="${s * U}" height="${s * U}" fill="none" stroke="${p.family === 'add' ? TEAL : BLUE}" stroke-width="3" rx="3"/>`;
    handle.setAttribute('cx', String(X0 + s * U * scale));
    handle.setAttribute('cy', String(Y0 - s * U * scale));
    svg.setAttribute('aria-valuenow', String(s));
    l1.innerHTML = tex(T.line1(s));
    l2.innerHTML = tex(T.line2(s));
    if (s >= T.goal && !asked) question();
  };
  const set = (v) => {
    const next = Math.max(1, Math.min(T.max, v));
    if (next === s) return;
    sfx.tick?.();
    s = next;
    paint();
  };
  const sideAt = (e) => {
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    return Math.round((x - X0) / (U * scale));
  };
  let down = false;
  on(svg, 'pointerdown', (e) => {
    down = true;
    svg.setPointerCapture?.(e.pointerId);
    set(sideAt(e));
  });
  on(svg, 'pointermove', (e) => down && set(sideAt(e)));
  on(svg, 'pointerup', () => (down = false));
  on(svg, 'pointercancel', () => (down = false));
  on(svg, 'keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') set(s + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') set(s - 1);
    else return;
    e.preventDefault();
    e.stopPropagation();
  });

  /** The question on HIS numbers: two writings, dealt in a new order; the wrong one is refused and says why. */
  function question() {
    asked = true;
    askBox.hidden = false;
    askBox.innerHTML = `<p>${tex(T.ask)}</p><div class="ss-repair__opts"></div><p class="ss-repair__note" data-ss-repair-note></p>`;
    const opts = [
      { t: T.right, right: true },
      { t: T.wrong, right: false },
    ];
    if (rand() < 0.5) opts.reverse();
    const row = askBox.querySelector('.ss-repair__opts');
    const note = askBox.querySelector('[data-ss-repair-note]');
    opts.forEach((o) => {
      const b = el(`<button class="k2-btn" data-ss-repair-opt="${o.right ? 'ok' : 'no'}">${tex(`$${o.t}$`)}</button>`);
      b.onclick = () => {
        if (o.right) {
          row.querySelectorAll('button').forEach((q) => (q.disabled = true));
          b.classList.add('is-ok');
          sfx.good();
          note.textContent = 'Réparé ! On retourne au stand.';
          note.classList.add('is-good');
          later(done, 1100);
        } else {
          b.disabled = true;
          b.classList.add('is-no');
          sfx.bad();
          note.textContent = T.hint;
        }
      };
      row.appendChild(b);
    });
  }
  card.ssSet = set; // a test's handle (`e2e/science-stand.mjs`)
  paint();
  later(() => svg.focus(), 80);
  return card;
}

const REPAIRS = { half: squareRepair, add: squareRepair };

/** kit2d's `spec.repair`: is there a gesture for this family, and its card. */
export const repair = {
  can: (family) => family in REPAIRS,
  card: (ctx, p, done) => REPAIRS[p.family](ctx, p, done),
};

export { textOf };
