/**
 * « LE GRAND ZOOM » — THE MACHINES of the world (GAME_WORLD.md « The great zoom »): what a step `machine: { kind, … }` of a
 * lesson's yard opens, laid IN the world between the hanging sign and Zéro's bubble. One machine per kind:
 *   winch    { levels: [{ a, m, n, prod? }] }      wheels × a and ÷ a; a pair is 1; the cabin runs the wheels that remain
 *   counter  { items: [{ a, m, n, op }] }          too many factors to draw: the exponents are counted
 *   beam     { targets: [{ a, e, unit, … }] }      a beam of a × 10ⁿ on a track of powers of ten
 *   cable    { items: [{ dx, dy } | { area }, + unit, cap, ask, askText, intro] }   the two squares to add, then a
 *            ruler that zooms on the root, then the length the problem asks for (`ask`: rules.js › cutOf)
 * The mathematics is `rules.js`'s (pure); here: the hands. A machine never tells a rule — the world shows what the
 * student's setting does. Opened by the engine as `MACHINES[kind](ctx, spec, done)` → `{ solve, onKey? }`.
 * `ctx`: { box, m (a formula as HTML), tex (a sentence), say, sign, chest, miss, good, tick, later, wait, drag }.
 */
import {
  winchOf,
  wheelsTex,
  powerTex,
  ruleOf,
  beamOf,
  beamValue,
  sciOf,
  cableOf,
  cutOf,
  ASKS,
  ticksOf,
  squareOf,
  intervalOf,
  frTex,
  frText,
} from './rules';

const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((x, y) => x[0] - y[0])
    .map((p) => p[1]);
const s2 = (n) => (n > 1 ? 's' : '');

// ───────────────────────── the winch ─────────────────────────
function winch(ctx, spec, done) {
  const { box, m, say, sign, chest, miss, good, tick, later, wait, drag } = ctx;
  let lv = 0;
  let S = null;
  const start = () => {
    const d = winchOf(spec.levels[lv]);
    S = { d, t: d.m, b: d.n, folded: Boolean(d.prod), over: false, run: false, pos: 0 };
    const top = (k) => (d.floors[0] - k) * 57 + 6;
    box.innerHTML = `<div class="gz-plate" style="left:300px;top:172px;width:590px"><h4>${spec.name ?? 'Le treuil'} — niveau ${lv + 1} / ${spec.levels.length}</h4>
        <p class="gz-note">Une roue ${m(`\\times ${d.a}`)} monte la cabine d’un étage. Une roue ${m(`\\div ${d.a}`)} la redescend d’un étage.</p>
        <div class="gz-frac" data-gz-frac></div><p class="gz-hint" data-gz-hint></p></div>
      <div class="gz-plate" style="left:930px;top:166px;width:372px"><h4>La cabine part de 1 — où s’arrêtera-t-elle ?</h4><div class="gz-floors">
        ${d.floors.map((k) => `<button class="gz-fl${k ? '' : ' gz-zero'}" data-gz-floor="${k}">${m(`${d.a}^{${k}} = ${powerTex(d.a, k)}`)}</button>`).join('')}
        <div class="gz-cab" data-gz-cab>🛗</div></div></div>`;
    const q = (sel) => box.querySelector(sel);
    q('[data-gz-cab]').style.top = `${top(0)}px`;
    const draw = () => {
      const f = q('[data-gz-frac]');
      if (S.folded) {
        f.innerHTML = `<div class="gz-big">${m(d.first)}</div><button class="gz-btn" data-gz-unfold>Déplier les puissances en roues</button>`;
        q('[data-gz-unfold]').onclick = unfold;
      } else {
        const row = (n, c, sym) =>
          Array.from(
            { length: n },
            () => `<span class="gz-wh gz-${c}" data-gz-wheel="${c}">${m(`${sym} ${d.a}`)}</span>`,
          ).join('') || (c === 'up' ? m('1') : '');
        f.innerHTML = `<div class="gz-row" data-gz-drop="t">${row(S.t, 'up', '\\times')}</div><div class="gz-bar"></div><div class="gz-row" data-gz-drop="b">${row(S.b, 'dn', '\\div')}</div>`;
        f.querySelectorAll('.gz-wh').forEach((w) =>
          drag(w, (n, tg) => {
            const z = tg?.closest?.('[data-gz-drop]');
            if (!z) return;
            if (z.dataset.gzDrop === (n.dataset.gzWheel === 'up' ? 'b' : 't')) cancel();
            else say(`Glisse une roue $\\times ${d.a}$ *sur* une roue $\\div ${d.a}$ : ensemble, elles valent $1$.`);
          }),
        );
      }
      const left = S.t + S.b;
      q('[data-gz-hint]').innerHTML = S.folded
        ? ''
        : S.t && S.b
          ? 'Glisse une roue bleue sur une roue orange : la paire disparaît.'
          : ctx.tex(
              `Il reste *${left} roue${s2(left)}* $${S.t ? '\\times' : '\\div'} ${d.a}$. Clique l’étage d’arrivée.`,
            );
      sign(
        d.prod ? 'Un produit de puissances, déplié' : 'Un quotient de facteurs égaux',
        m(S.folded || wheelsTex(d.a, S.t, S.b) === d.first ? d.first : `${d.first} = ${wheelsTex(d.a, S.t, S.b)}`),
      );
      chest(S.t && S.b ? '?' : String(S.t - S.b));
    };
    const unfold = () => {
      S.folded = false;
      tick();
      draw();
      say(
        `$${d.a}^{${d.m}}$ : ${d.m} roue${s2(d.m)} qui monte${d.m > 1 ? 'nt' : ''}. $${d.a}^{-${d.n}}$ : ${d.n} roue${s2(d.n)} qui *descend${d.n > 1 ? 'ent' : ''}*. Simplifie les paires.`,
      );
    };
    const cancel = () => {
      if (!S.t || !S.b || S.over) return;
      box.querySelector('.gz-up:not(.gz-gone)')?.classList.add('gz-gone');
      box.querySelector('.gz-dn:not(.gz-gone)')?.classList.add('gz-gone');
      S.t--;
      S.b--;
      good();
      later(draw, 300);
      say(`$${d.a} \\div ${d.a} = 1$ : monter d’un étage puis redescendre d’un étage, ça ne change rien.`);
    };
    const pick = async (k) => {
      if (S.over || S.run) return;
      if (S.folded) return say('Déplie d’abord les puissances : tu verras les roues.');
      if (S.t && S.b) return say('Simplifie d’abord : il reste des paires à faire disparaître.');
      const mine = S;
      const way = Math.sign(d.e);
      const cab = q('[data-gz-cab]');
      S.run = true;
      box.querySelectorAll('.gz-fl').forEach((f) => f.classList.toggle('gz-flag', +f.dataset.gzFloor === k));
      // THE CABIN GOES TO THE FLOOR HE CHOSE, AND STAYS THERE (owner, 2026-12-02) — from where it is, floor by floor.
      // Right or wrong, the world shows HIS answer; a wrong one is never replaced by the right one.
      say('Ton drapeau est planté. La cabine y va…');
      while (S.pos !== k) {
        S.pos += Math.sign(k - S.pos);
        cab.style.top = `${top(S.pos)}px`;
        tick();
        await wait(300);
        if (S !== mine) return;
      }
      S.run = false;
      if (k !== d.e)
        return miss(
          k === 0
            ? `La cabine reste à $1$. Mais il reste des roues à tourner : elle ne peut pas s’arrêter là.`
            : Math.sign(k) !== way
              ? `La cabine est à ton étage, $${d.a}^{${k}}$. Mais les roues qui restent sont des roues $${way < 0 ? '\\div' : '\\times'} ${d.a}$ : elles la font *${way < 0 ? 'descendre' : 'monter'}*. Choisis un autre étage.`
              : `La cabine est à ton étage, $${d.a}^{${k}}$ : le bon côté de $1$, mais pas le bon étage. Une roue, un étage : *compte les roues* qui restent, puis choisis un autre étage.`,
        );
      S.over = true;
      good();
      sign('Une seule puissance', m(`${d.first} = ${d.a}^{${d.e}} = ${powerTex(d.a, d.e)}`));
      say(
        d.e < 0
          ? `Oui ! $${d.a}^{${d.e}}$ : ${-d.e} étage${s2(-d.e)} *sous* $1$. C’est $\\dfrac{1}{${d.a}^{${-d.e}}}$ — tout petit, mais jamais négatif.`
          : `Oui ! Il reste ${d.e} roue${s2(d.e)} qui monte${d.e > 1 ? 'nt' : ''} : $${d.a}^{${d.e}}$.`,
        'happy',
      );
      await wait(2300);
      lv++;
      if (lv < spec.levels.length) start();
      else done();
    };
    box.querySelectorAll('.gz-fl').forEach((f) => (f.onclick = () => pick(+f.dataset.gzFloor)));
    Object.assign(S, { unfold, cancel, pick });
    draw();
    if (lv === 0 && spec.intro) say(spec.intro);
  };
  start();
  return {
    async solve() {
      const mine = S;
      if (S.folded) {
        S.unfold();
        await wait(700);
      }
      while (S === mine && S.t && S.b) {
        S.cancel();
        await wait(520);
      }
      await wait(300);
      if (S === mine) S.pick(S.d.e);
    },
  };
}

// ───────────────────────── the counter: the rules on the exponents ─────────────────────────
function counter(ctx, spec, done) {
  const { box, m, say, sign, chest, miss, good, tick, wait } = ctx;
  let i = 0;
  let S = null;
  const start = () => {
    const d = ruleOf(spec.items[i]);
    S = { d, v: 0, over: false };
    box.innerHTML = `<div class="gz-plate" style="left:333px;top:190px;width:700px"><h4>${spec.name ?? 'Le compteur'} — ${i + 1} / ${spec.items.length}</h4>
      <p class="gz-note">Trop de roues pour les dessiner : cette fois, <em>compte-les</em>. Quel est l’exposant ?</p>
      <div class="gz-big gz-center">${m(`${d.tex} = ${d.a}^{\\,?}`)}</div>
      <div class="gz-line"><button class="gz-btn gz-quiet" data-gz-step="-1">−</button><div class="gz-big" data-gz-val></div><button class="gz-btn gz-quiet" data-gz-step="1">+</button>
        <span class="gz-grow"></span><button class="gz-btn" data-gz-ok>Valider ▸</button></div></div>`;
    const draw = () => {
      box.querySelector('[data-gz-val]').innerHTML = m(`${d.a}^{${S.v}}`);
      sign('Une seule puissance, sans tout écrire', m(`${d.tex} = ${d.a}^{\\,?}`));
      chest(String(S.v));
    };
    const turn = (k) => {
      if (S.over) return;
      S.v = Math.max(-30, Math.min(30, S.v + k));
      tick();
      draw();
    };
    const ok = async () => {
      if (S.over) return;
      if (S.v !== d.e)
        return miss(
          d.op === 'pow' && S.v === d.m + d.n
            ? `Ici ce n’est pas un produit de deux puissances : c’est $${d.n}$ fois le paquet $${d.a}^{${d.m}}$.`
            : d.op === 'prod' && S.v === d.m * d.n
              ? 'On ne multiplie pas les exposants : on met les facteurs bout à bout, on les *compte*.'
              : d.op === 'prod'
                ? `Reviens aux roues : celles qui montent, celles qui descendent. Combien en reste-t-il, et dans quel sens ?`
                : d.op === 'quot'
                  ? `Reviens aux roues : celles du bas défont celles du haut. Combien en reste-t-il, et de quel côté ?`
                  : `Reviens aux roues : combien de paquets, et combien de roues dans chaque paquet ?`,
        );
      S.over = true;
      good();
      sign('Une seule puissance', m(`${d.tex} = ${d.a}^{${d.e}}`));
      say(`Oui. ${d.why}`, 'happy');
      await wait(2000);
      i++;
      if (i < spec.items.length) start();
      else done();
    };
    box.querySelectorAll('[data-gz-step]').forEach((b) => (b.onclick = () => turn(+b.dataset.gzStep)));
    box.querySelector('[data-gz-ok]').onclick = ok;
    Object.assign(S, { turn, ok });
    draw();
    if (i === 0 && spec.intro) say(spec.intro);
  };
  start();
  return {
    onKey: (k) => (k === 'up' ? S.turn(1) : k === 'down' ? S.turn(-1) : null),
    async solve() {
      const mine = S;
      while (S === mine && S.v !== S.d.e) {
        S.turn(Math.sign(S.d.e - S.v));
        await wait(110);
      }
      if (S === mine) S.ok();
    },
  };
}

// ───────────────────────── the beam ─────────────────────────
function beam(ctx, spec, done) {
  const { box, m, say, sign, chest, miss, good, tick, wait } = ctx;
  let lv = 0;
  let S = null;
  const start = () => {
    const d = beamOf(spec.targets[lv]);
    S = { d, n: d.start, over: false, busy: false };
    const X = (v) => ((Math.log10(v) - d.lo) / (d.hi - d.lo)) * 940;
    box.innerHTML = `<div class="gz-plate" style="left:300px;top:172px;width:640px"><h4>${d.cap} — ${lv + 1} / ${spec.targets.length}</h4>
        <p class="gz-note">${d.what} ${m(`${frTex(d.value)}\\ \\text{${d.unit}}`)}. Règle l’exposant, puis envoie.</p>
        <div class="gz-big" data-gz-live></div>
        <div class="gz-line"><button class="gz-btn gz-quiet" data-gz-step="-1">− un cran</button><button class="gz-btn gz-quiet" data-gz-step="1">+ un cran</button><span class="gz-grow"></span><button class="gz-btn" data-gz-fire>Envoyer ▸</button></div></div>
      <div class="gz-track" style="left:330px;top:560px;width:940px"><div class="gz-axis"></div><div class="gz-beam" data-gz-beam></div>
        ${Array.from({ length: d.hi - d.lo + 1 }, (_, i) => `<div class="gz-notch" style="left:${(i / (d.hi - d.lo)) * 940}px">${m(`10^{${d.lo + i}}`)}</div>`).join('')}
        <div class="gz-goal" style="left:${X(d.value)}px">${d.to}</div><div class="gz-from">${d.from}</div></div>`;
    const draw = () => {
      box.querySelector('[data-gz-live]').innerHTML = m(
        `${frTex(d.a)} \\times 10^{${S.n}} = ${frTex(beamValue(d.a, S.n))}\\ \\text{${d.unit}}`,
      );
      sign(d.cap, m(`${frTex(d.value)} = ${frTex(d.a)} \\times 10^{\\,?}`));
      chest(String(S.n));
    };
    const turn = (k) => {
      if (S.over || S.busy) return;
      S.n = Math.max(d.lo, Math.min(d.hi, S.n + k));
      tick();
      draw();
    };
    const fire = async () => {
      if (S.over || S.busy) return;
      const mine = S;
      S.busy = true;
      box.querySelector('[data-gz-beam]').style.width = `${Math.max(0, Math.min(960, X(beamValue(d.a, S.n))))}px`;
      tick();
      await wait(1150);
      if (S !== mine) return;
      S.busy = false;
      if (S.n !== d.e)
        return miss(
          `$${frTex(d.a)} \\times 10^{${S.n}} = ${frTex(beamValue(d.a, S.n))}$ ${d.unit} : le faisceau s’arrête ${S.n < d.e ? 'bien avant' : 'bien après'} ${d.name}. À chaque cran, *la virgule saute d’un rang*.`,
        );
      S.over = true;
      good();
      sign(d.cap, m(`${frTex(d.value)} = ${frTex(d.a)} \\times 10^{${d.e}}`));
      const r = Math.abs(d.e);
      say(
        `Touché ! $${frTex(d.value)} = ${frTex(d.a)} \\times 10^{${d.e}}$ : la virgule a sauté de ${r} rang${s2(r)} vers la ${d.e > 0 ? 'droite' : 'gauche'}.`,
        'happy',
      );
      await wait(2300);
      lv++;
      if (lv < spec.targets.length) start();
      else done();
    };
    box.querySelectorAll('[data-gz-step]').forEach((b) => (b.onclick = () => turn(+b.dataset.gzStep)));
    box.querySelector('[data-gz-fire]').onclick = fire;
    Object.assign(S, { turn, fire });
    draw();
    say(
      d.intro ?? `${d.what} $${frTex(d.value)}$ ${d.unit}. *Choisis l’exposant*, regarde le nombre changer, et envoie.`,
    );
  };
  start();
  return {
    onKey: (k) => (k === 'up' ? S.turn(1) : k === 'down' ? S.turn(-1) : null),
    async solve() {
      const mine = S;
      while (S === mine && S.n !== S.d.e) {
        S.turn(Math.sign(S.d.e - S.n));
        await wait(300);
      }
      await wait(250);
      if (S === mine) S.fire();
    },
  };
}

// ───────────────────────── the calculator: a product or a quotient in scientific notation ─────────────────────────
// sci { items: [{ a, m, b, n, op: 'prod' | 'quot', text? }] }
function sci(ctx, spec, done) {
  const { box, m, say, sign, chest, miss, good, tick, wait } = ctx;
  let i = 0;
  let S = null;
  const start = () => {
    const d = sciOf(spec.items[i]);
    // the numbers he may put in front: the scientific one, the raw one when it differs, and the usual slips
    const cands = [d.c, d.rawC, d.op === 'prod' ? d.a + d.b : d.b / d.a, d.op === 'prod' ? d.c * 10 : d.a - d.b];
    const opts = [...new Set(cands.map((v) => Math.round(v * 1000) / 1000))].filter((v) => v > 0).slice(0, 3);
    S = { d, c: null, n: 0, over: false };
    box.innerHTML = `<div class="gz-plate" style="left:333px;top:186px;width:760px"><h4>${spec.name ?? 'Le calculateur'} — ${i + 1} / ${spec.items.length}</h4>
      <p class="gz-note">${d.text ? ctx.tex(d.text) : 'Les nombres devant se calculent entre eux, les puissances de dix entre elles.'}</p>
      <div class="gz-big gz-center">${m(`${d.tex} = \\;?\\; \\times 10^{\\,?}`)}</div>
      <div class="gz-line"><span class="gz-note">le nombre devant</span>${shuffle(opts)
        .map((v) => `<button class="gz-btn gz-quiet gz-opt" data-gz-c="${v}">${m(frTex(v))}</button>`)
        .join('')}</div>
      <div class="gz-line"><span class="gz-note">l’exposant de dix</span><button class="gz-btn gz-quiet" data-gz-step="-1">−</button><div class="gz-big" data-gz-val></div><button class="gz-btn gz-quiet" data-gz-step="1">+</button>
        <span class="gz-grow"></span><button class="gz-btn" data-gz-ok>Valider ▸</button></div></div>`;
    const draw = () => {
      box.querySelector('[data-gz-val]').innerHTML = m(`10^{${S.n}}`);
      box.querySelectorAll('[data-gz-c]').forEach((b) => b.classList.toggle('gz-sel', +b.dataset.gzC === S.c));
      sign('En notation scientifique', m(`${d.tex} = ${S.c == null ? '\\;?\\;' : frTex(S.c)} \\times 10^{${S.n}}`));
      chest(String(S.n));
    };
    const turn = (k) => {
      if (S.over) return;
      S.n = Math.max(-30, Math.min(30, S.n + k));
      tick();
      draw();
    };
    const choose = (v) => {
      if (S.over) return;
      S.c = v;
      tick();
      draw();
    };
    const ok = async () => {
      if (S.over) return;
      if (S.c == null) return say('Choisis d’abord le nombre qui se place devant la puissance de dix.');
      if (S.c !== d.c || S.n !== d.e) {
        const sym = d.op === 'prod' ? '\\times' : '\\div';
        return miss(
          S.c === d.rawC && S.n === d.rawE
            ? `$${frTex(S.c)} \\times 10^{${S.n}}$ est bien le même nombre, mais ce n’est pas une notation scientifique : il faut *un seul chiffre non nul* avant la virgule.`
            : `Reprends en deux temps. Les nombres placés devant : $${frTex(d.a)} ${sym} ${frTex(d.b)}$. Les puissances de dix : $10^{${d.m}} ${sym} 10^{${d.n}}$. Puis vérifie qu’il n’y a qu’un seul chiffre non nul avant la virgule.`,
        );
      }
      S.over = true;
      good();
      sign('En notation scientifique', m(`${d.tex} = ${frTex(d.c)} \\times 10^{${d.e}}`));
      say(
        d.rawC === d.c
          ? `Oui : $${frTex(d.c)} \\times 10^{${d.e}}$.`
          : `Oui : $${frTex(d.rawC)} \\times 10^{${d.rawE}}$, c’est $${frTex(d.c)} \\times 10^{${d.e}}$ — la virgule se déplace d’un rang, l’exposant suit.`,
        'happy',
      );
      await wait(2200);
      i++;
      if (i < spec.items.length) start();
      else done();
    };
    box.querySelectorAll('[data-gz-step]').forEach((b) => (b.onclick = () => turn(+b.dataset.gzStep)));
    box.querySelectorAll('[data-gz-c]').forEach((b) => (b.onclick = () => choose(+b.dataset.gzC)));
    box.querySelector('[data-gz-ok]').onclick = ok;
    Object.assign(S, { turn, choose, ok });
    draw();
    if (i === 0 && spec.intro) say(spec.intro);
  };
  start();
  return {
    onKey: (k) => (k === 'up' ? S.turn(1) : k === 'down' ? S.turn(-1) : null),
    async solve() {
      const mine = S;
      S.choose(S.d.c);
      await wait(400);
      while (S === mine && S.n !== S.d.e) {
        S.turn(Math.sign(S.d.e - S.n));
        await wait(110);
      }
      if (S === mine) S.ok();
    },
  };
}

// ───────────────────────── the cable ─────────────────────────
/** The least difference drawn between HIS cut and the right one, in px: a cut that is not the root never LOOKS right. */
export const MIN_GAP = 30;
/**
 * The cable as HE cut it (owner, 2026-12-02: what he sets is what the world shows): from the anchor A toward B, `his`
 * long, where the right length `root` reaches B exactly. A cut that is not the root is drawn at least `MIN_GAP` px
 * away from B — SHORT of it, or PAST it, the extra length running on beyond B then hanging loose. PURE: returns the SVG
 * path `d`, the length drawn `px`, the right one `full`, what runs past B `over` and the loose end `tip` [x, y].
 */
export function cutPath({ ax, ay, bx, by, root, his }) {
  const full = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [(bx - ax) / full, (by - ay) / full];
  let px = (full * his) / root;
  if (his !== root && Math.abs(px - full) < MIN_GAP) px = full + Math.sign(his - root) * MIN_GAP;
  const r = (v) => Math.round(v * 10) / 10;
  if (px <= full) {
    const tip = [r(ax + ux * px), r(ay + uy * px)];
    return { d: `M${ax} ${ay}L${tip[0]} ${tip[1]}`, px, full, over: 0, tip };
  }
  const over = px - full;
  const run = Math.max(12, over * 0.4); // on beyond the anchor…
  const hang = Math.max(14, over - run); // …then the rest hangs down
  const knee = [r(bx + ux * run), r(by + uy * run)];
  const tip = [knee[0], r(knee[1] + hang)];
  return { d: `M${ax} ${ay}L${bx} ${by}L${knee[0]} ${knee[1]}L${tip[0]} ${tip[1]}`, px, full, over, tip };
}
function cable(ctx, spec, done) {
  const items = spec.items ?? [spec];
  let i = 0;
  let cur = null;
  const start = () => {
    cur = cableOne(ctx, { ...items[i], count: items.length > 1 ? ` — ${i + 1} / ${items.length}` : '' }, () => {
      i += 1;
      if (i < items.length) start();
      else done();
    });
  };
  start();
  return { solve: () => cur.solve() };
}
function cableOne(ctx, spec, done) {
  const { box, m, say, sign, chest, miss, good, tick, later, wait, drag } = ctx;
  const d = cableOf(spec);
  const C = cutOf(d, spec.ask ?? 'tenth');
  const want = spec.askText ?? ASKS[C.ask];
  const unit = spec.unit ?? 'm';
  const cap = `${spec.cap ?? (spec.area != null ? 'Le carré' : 'Le câble')}${spec.count ?? ''}`;
  const lenTex = (o) => (o === 'exact' ? `\\sqrt{${d.A2}}` : frTex(o));
  const u = Math.min(56, Math.floor(250 / (d.dx || 1)), Math.floor(380 / (d.dy || 1)));
  const ax = 340;
  const ay = 600;
  const bx = ax + d.dx * u;
  const by = ay - d.dy * u;
  const square = d.area != null; // no triangle: the side of a square whose area is given
  const S = { phase: square ? 'zoom' : 'sum', got: new Set(), lo: 0, step: 1, over: false, busy: false };
  const pieces = shuffle([
    ['sq', d.dx],
    ['sq', d.dy],
    ['len', d.dx],
    ['len', d.dy],
  ]);
  box.innerHTML = `<svg class="gz-scene" width="1366" height="768"><g stroke="#16203d" stroke-width="3">
      <path d="M${ax - 60} ${ay}h76v44h-76z" fill="#b9c2cf"/><path d="M${bx - 16} ${by}h90v${d.dy * u + 44}h-90z" fill="#b9c2cf"/>
      <path d="M${ax} ${ay}H${bx}V${by}" fill="none" stroke-dasharray="7 7" stroke="#3b6fd4"/><path d="M${bx - 16} ${ay}h16v-16" fill="none" stroke="#3b6fd4"/></g>
      <path d="M${ax} ${ay}L${bx} ${by}" stroke="#e0524f" stroke-width="2" stroke-dasharray="3 7" opacity=".6"/><path data-gz-cable fill="none" stroke="#e0524f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${ax}" cy="${ay}" r="8" fill="#16203d"/><circle cx="${bx}" cy="${by}" r="8" fill="#16203d"/></svg>
    <div class="gz-lab" style="left:${ax + (d.dx * u) / 2 - 26}px;top:${ay + 6}px">${m(`${d.dx}\\ \\text{${unit}}`)}</div>
    <div class="gz-lab" style="left:${bx + 10}px;top:${(ay + by) / 2 - 16}px">${m(`${d.dy}\\ \\text{${unit}}`)}</div>
    <div class="gz-lab gz-red" style="left:${(ax + bx) / 2 - 36}px;top:${(ay + by) / 2 - 52}px">${m('x')}</div>
    <div class="gz-plate" data-gz-p3 style="left:680px;top:176px;width:640px;min-height:300px"></div>`;
  const SIDE = 160; // the drawn square of the `area` variant
  if (square) {
    box.querySelector('.gz-scene').innerHTML =
      `<rect x="${ax}" y="${ay - SIDE}" width="${SIDE}" height="${SIDE}" fill="#3b6fd433" stroke="#3b6fd4" stroke-width="4"/><path data-gz-cable fill="none" stroke="#e0524f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
    const labs = box.querySelectorAll('.gz-lab');
    labs[0].innerHTML = m(`${d.A2}\\ \\text{${unit}}^{2}`);
    Object.assign(labs[0].style, { left: `${ax + 38}px`, top: `${ay - SIDE / 2 - 14}px` });
    labs[1].style.display = 'none';
    Object.assign(labs[2].style, { left: `${ax + SIDE / 2 - 8}px`, top: `${ay + 8}px` });
  }
  const P = box.querySelector('[data-gz-p3]');
  const size = (n) => 48 + n * 10;
  const draw = () => {
    if (S.phase === 'sum') {
      P.innerHTML = `<h4>${cap} · 1 · son carré</h4><p class="gz-note">Le triangle est rectangle. Glisse dans le cadre <em>ce que Pythagore additionne</em>.</p>
        <div class="gz-sum" data-gz-drop="sum">${m('x^{2} =')}${[...S.got].map((k) => `<span class="gz-pc gz-sq" style="width:${size(pieces[k][1])}px;height:${size(pieces[k][1])}px">${m(String(pieces[k][1] ** 2))}</span>`).join(m('+'))}</div>
        <div class="gz-tray">${pieces
          .map((q, k) =>
            S.got.has(k)
              ? ''
              : q[0] === 'sq'
                ? `<span class="gz-pc gz-sq" data-gz-piece="${k}" data-gz-kind="sq" style="width:${size(q[1])}px;height:${size(q[1])}px">${m(`${q[1]}^{2} = ${q[1] ** 2}`)}</span>`
                : `<span class="gz-pc gz-len" data-gz-piece="${k}" data-gz-kind="len" style="width:${40 + q[1] * 24}px">${m(`${q[1]}\\ \\text{${unit}}`)}</span>`,
          )
          .join('')}</div>`;
      P.querySelectorAll('[data-gz-piece]').forEach((e) =>
        drag(e, (n, tg) => tg?.closest?.('[data-gz-drop="sum"]') && put(+n.dataset.gzPiece)),
      );
      sign(
        'Le câble est l’hypoténuse',
        m(S.got.size === 2 ? `x^{2} = ${d.dx}^{2} + ${d.dy}^{2} = ${d.A2}` : 'x^{2} = \\;?\\; + \\;?'),
      );
      chest('x');
      return;
    }
    const ts = ticksOf(S.lo, S.step);
    P.innerHTML = `<h4>${cap} · ${square ? '' : '2 · '}quel nombre a pour carré ${d.A2} ?</h4><p class="gz-note" data-gz-zt></p>
      <div class="gz-rule${S.step < 0.1 ? ' gz-fine' : ''}">${ts.map((t, i) => `<div class="gz-tk${i % 2 ? ' gz-low' : ''}" style="left:${i * 57}px"><b>${m(frTex(t))}</b><i></i><span>${m(frTex(squareOf(t)))}</span></div>`).join('')}
        ${
          S.phase === 'zoom'
            ? ts
                .slice(0, 10)
                .map(
                  (t, i) =>
                    `<button class="gz-gap" data-gz-gap="${i}" style="left:${i * 57 + 2}px" aria-label="entre ${frText(t)} et ${frText(ts[i + 1])}"></button>`,
                )
                .join('')
            : ''
        }<div class="gz-rl"></div></div>
      <div class="gz-line" data-gz-cut></div>`;
    P.querySelector('[data-gz-zt]').innerHTML = ctx.tex(
      S.phase === 'zoom'
        ? `En haut : un nombre. En bas : *son carré*. Clique l’intervalle où le carré passe par $${d.A2}$.`
        : `Tu le tiens entre $${frTex(S.lo)}$ et $${frTex(ts[10])}$. On te demande *${want}* : laquelle ?`,
    );
    if (S.phase === 'zoom')
      P.querySelectorAll('[data-gz-gap]').forEach((b) => (b.onclick = () => zoom(+b.dataset.gzGap)));
    else {
      P.querySelector('[data-gz-cut]').innerHTML = shuffle(C.options)
        .map(
          (o) =>
            `<button class="gz-btn gz-quiet gz-opt" data-gz-len="${o}">${m(`${lenTex(o)}\\ \\text{${unit}}`)}</button>`,
        )
        .join('');
      P.querySelectorAll('[data-gz-len]').forEach(
        (b) => (b.onclick = () => cut(b.dataset.gzLen === 'exact' ? 'exact' : +b.dataset.gzLen, b)),
      );
    }
    sign(
      'Valeur exacte, puis encadrement',
      m(`x = \\sqrt{${d.A2}} \\qquad ${frTex(S.lo)} < \\sqrt{${d.A2}} < ${frTex(ts[10])}`),
    );
    chest(frText(S.lo));
  };
  const put = (k) => {
    if (S.phase !== 'sum' || S.got.has(k)) return;
    if (pieces[k][0] === 'len')
      return miss(
        `$${pieces[k][1]}$ ${unit} est une *longueur*. Pythagore n’additionne pas les longueurs, il additionne leurs *carrés* : sinon le câble ferait $${d.dx} + ${d.dy}$ ${unit}, bien trop long.`,
      );
    S.got.add(k);
    good();
    draw();
    if (S.got.size < 2) return;
    say(
      `$x^{2} = ${d.dx ** 2} + ${d.dy ** 2} = ${d.A2}$. Le câble mesure donc *le nombre dont le carré est* $${d.A2}$ : on l’écrit $\\sqrt{${d.A2}}$. Cherchons combien ça fait.`,
      'happy',
    );
    later(() => {
      S.phase = 'zoom';
      draw();
    }, 2200);
  };
  const zoom = (i) => {
    if (S.phase !== 'zoom') return;
    const ts = ticksOf(S.lo, S.step);
    const [a, b] = [ts[i], ts[i + 1]];
    if (intervalOf(ts, d.A2) !== i)
      return miss(
        `Entre $${frTex(a)}$ et $${frTex(b)}$, les carrés vont de $${frTex(squareOf(a))}$ à $${frTex(squareOf(b))}$ : $${d.A2}$ n’est pas dedans.`,
      );
    good();
    say(
      S.step === 1
        ? `Oui : $${frTex(a)}^{2} = ${frTex(squareOf(a))}$ et $${frTex(b)}^{2} = ${frTex(squareOf(b))}$. On zoome : *dix fois plus fin*.`
        : `Encore plus près : entre $${frTex(a)}$ et $${frTex(b)}$. Regarde les carrés : aucun nombre à virgule ne tombe juste sur $${d.A2}$ — c’est pour ça qu’on garde $\\sqrt{${d.A2}}$.`,
    );
    S.lo = a;
    if (S.step === 1) S.step = 0.1;
    else {
      S.step = 0.01;
      S.phase = 'cut';
    }
    draw();
  };
  const cut = async (o, b) => {
    if (S.over || S.busy) return;
    S.busy = true;
    // HIS length, too short or too long, never the right one in its place; the length asked (exact or at the
    // precision asked) reaches the anchor
    const drawnAs = cutPath({
      ax,
      ay,
      bx: square ? ax + SIDE : bx,
      by: square ? ay : by,
      root: d.root,
      his: o === 'exact' || o === C.right ? d.root : o,
    });
    const line = box.querySelector('[data-gz-cable]');
    line.setAttribute('d', drawnAs.d);
    line.dataset.gzDrawn = drawnAs.px.toFixed(1);
    tick();
    await wait(600);
    S.busy = false;
    if (o !== C.right) {
      b.disabled = true;
      const kind = C.kindOf(o);
      return miss(
        kind === 'far'
          ? `$${frTex(o)}^{2} = ${frTex(squareOf(o))}$ : ce n’est pas la valeur la plus proche. Regarde sur la règle de quel côté se trouve le nombre dont le carré est $${d.A2}$.`
          : kind === 'exact'
            ? `$\\sqrt{${d.A2}}$ est la valeur *exacte*. Ici on te demande ${want} : un nombre à virgule, qu’on peut mesurer.`
            : kind === 'approx'
              ? `$${frTex(o)}^{2} = ${frTex(squareOf(o))}$, pas $${d.A2}$ : $${frTex(o)}$ est une valeur *approchée*. On te demande ${want}.`
              : `$${frTex(o)}$ ${unit} est proche, mais ce n’est pas la précision demandée. On te demande ${want} : compte les chiffres après la virgule.`,
      );
    }
    S.over = true;
    good();
    sign(
      C.ask === 'exact' ? 'La valeur exacte' : 'Exacte, puis approchée',
      m(C.ask === 'exact' ? `x = \\sqrt{${d.A2}}` : `x = \\sqrt{${d.A2}} \\approx ${frTex(C.right)}`),
    );
    say(
      C.ask === 'exact'
        ? `Oui ! $\\sqrt{${d.A2}}$ ${unit} : c’est le seul nombre dont le carré est *exactement* $${d.A2}$. Aucun nombre à virgule n’y arrive.`
        : `${square ? 'C’est le côté' : 'Le câble tient'} ! Valeur exacte : $\\sqrt{${d.A2}}$ ${unit}. Tu as donné ${want} : $${frTex(C.right)}$ ${unit}, parce que $\\sqrt{${d.A2}} \\approx ${frTex(d.hundredth)}$.`,
      'happy',
    );
    await wait(3400);
    done();
  };
  draw();
  say(
    spec.intro ??
      (square
        ? `Un carré d’aire $${d.A2}$ ${unit}² : combien mesure son côté ? C’est *le nombre dont le carré est* $${d.A2}$ : $\\sqrt{${d.A2}}$. Zoome sur la règle pour l’approcher.`
        : `Il faut un câble entre les deux plates-formes : $${d.dx}$ ${unit} en largeur, $${d.dy}$ ${unit} en hauteur. D’abord son *carré* : glisse les bons morceaux dans le cadre.`),
  );
  return {
    async solve() {
      for (const [k, q] of pieces.entries())
        if (q[0] === 'sq' && !S.got.has(k)) {
          put(k);
          await wait(600);
        }
      while (S.phase === 'sum') await wait(200);
      await wait(600);
      while (S.phase === 'zoom') {
        zoom(intervalOf(ticksOf(S.lo, S.step), d.A2));
        await wait(1400);
      }
      const b = [...P.querySelectorAll('[data-gz-len]')].find((x) => x.dataset.gzLen === String(C.right));
      if (b) cut(C.right, b);
    },
  };
}

export const MACHINES = { winch, counter, beam, sci, cable };
