/**
 * « LIGNE EXPRESS » — THE LESSON'S WINDOWS, « 📘 Fiche » (GAME_WORLD.md « Ligne Express »). Owner, 2026-12-06: the windows
 * that structure the lesson's ideas are very important — richer, and open whenever he wants from the top right.
 * One window per discovery, opened after he lived it (owner, 2026-12-03), then kept in the fiche: the idea, the formula,
 * the method, the trap, the brevet question with its model answer (hidden until he asks: he tries first), and a LIVE
 * LAB where he changes the numbers himself (`lab.kind`: machine, line, ratio, situations). A window he has not lived
 * yet stays locked. `openFiche(modal, o)` → { dispose }.
 */
import { fr } from './rules';

export function openFiche(modal, o) {
  const { windows, open, start, fresh, tex, el, on, close, sfx } = o;
  // Zéro's voice (engine): the idea is read when a window shows; ▶ on each block reads it (`win-<key>-<part>`)
  const voiced = o.voiced ?? (() => false);
  // the engine paints each ▶ (⏸ while its block is read, a glow on the next one) by `data-lx-play-id`; a block's text
  // carries `data-lx-read`, so its words light up as Zéro says them (owner, 2026-12-07)
  const playBtn = (key, part) =>
    voiced(`win-${key}-${part}`)
      ? `<button class="lx-play" tabindex="-1" data-lx-play="${part}" data-lx-play-id="win-${key}-${part}" title="Écouter">▶</button>`
      : '';
  const read = (key, part) => `data-lx-read="win-${key}-${part}"`;
  const keys = Object.keys(windows);
  const card = el(`<div class="lx-fiche" data-lx-fiche-card>
    <header class="lx-fiche__head">
      <div class="lx-fiche__tag">📘 ${fresh ? 'Ce que tu viens de découvrir' : 'La fiche de la leçon'}</div>
      <nav class="lx-fiche__tabs">${keys
        .map((k) => {
          const w = windows[k];
          const lock = !open.includes(k);
          return `<button data-lx-tab="${k}" class="${lock ? 'is-locked' : ''}">${lock ? '🔒' : w.icon}<span>${tex(w.title)}</span></button>`;
        })
        .join('')}</nav>
      <button class="lx-icon" data-lx-fiche-close title="Fermer (Échap)">✕</button>
    </header>
    <div class="lx-fiche__body" data-lx-fiche-body></div>
    <footer class="lx-fiche__foot"></footer>
  </div>`);
  modal.appendChild(card);
  const body = card.querySelector('[data-lx-fiche-body]');
  const foot = card.querySelector('.lx-fiche__foot');
  const done = el(
    fresh
      ? '<button class="lx-btn lx-btn--go" data-lx-btn="understood">J’ai compris ▶</button>'
      : '<button class="lx-btn" data-lx-btn="fiche-close">Retour au jeu ▶</button>',
  );
  done.onclick = () => {
    sfx.tap();
    close();
  };
  foot.appendChild(done);
  card.querySelector('[data-lx-fiche-close]').onclick = () => close();
  card.querySelectorAll('[data-lx-tab]').forEach((b) => {
    b.onclick = () => {
      sfx.tap();
      show(b.dataset.lxTab);
    };
  });

  function show(key) {
    card.querySelectorAll('[data-lx-tab]').forEach((b) => b.classList.toggle('is-on', b.dataset.lxTab === key));
    const w = windows[key];
    if (!open.includes(key)) {
      body.innerHTML = `<div class="lx-fiche__locked" data-lx-window="${key}"><b>🔒</b><h2>${tex(w.title)}</h2>
        <p>Cette fenêtre s’ouvrira quand tu l’auras vécue, plus loin dans la soirée.</p></div>`;
      o.hush?.();
      return;
    }
    // the exam's ▶ waits inside the model copy: its reading says the answer, and he tries first
    body.innerHTML = `<div class="lx-fiche__text" data-lx-window="${key}">
        <h2><span>${w.icon}</span>${tex(w.title)}</h2>
        <p class="lx-fiche__idea">${playBtn(key, 'idea')}<span ${read(key, 'idea')}>${tex(w.idea)}</span></p>
        <div class="lx-fiche__formula">${tex(`$${w.formula}$`)}</div>
        <div class="lx-fiche__methodbox">${playBtn(key, 'method')}<ol class="lx-fiche__method" ${read(key, 'method')}>${w.method.map((m) => `<li>${tex(m)}</li>`).join('')}</ol></div>
        <p class="lx-fiche__trap"><b>⚠️ Le piège</b>${playBtn(key, 'trap')} <span ${read(key, 'trap')}>${tex(w.trap)}</span></p>
        <div class="lx-fiche__exam" ${read(key, 'exam')}><b>📝 Au brevet</b><p>${tex(w.exam.ask)}</p>
          <button class="lx-link" data-lx-model>Voir la copie modèle</button>
          <div class="lx-fiche__answer" data-lx-answer hidden>${playBtn(key, 'exam')}${w.exam.answer.map((l) => `<p>${tex(l)}</p>`).join('')}</div></div>
      </div>
      <div class="lx-fiche__lab" data-lx-lab></div>`;
    const reveal = body.querySelector('[data-lx-model]');
    reveal.onclick = () => {
      sfx.tap();
      body.querySelector('[data-lx-answer]').hidden = false;
      reveal.remove();
      o.paint?.();
    };
    body.querySelectorAll('[data-lx-play]').forEach((b) => {
      on(b, 'mousedown', (e) => e.preventDefault());
      on(b, 'click', () => o.speak?.(`win-${key}-${b.dataset.lxPlay}`));
    });
    lab(body.querySelector('[data-lx-lab]'), w.lab);
    o.paint?.();
    if (voiced(`win-${key}-idea`)) o.speak?.(`win-${key}-idea`, true);
  }

  // ───────────────────────── the live labs: he changes the numbers ─────────────────────────
  const slider = (label, min, max, value, step = 1) =>
    el(
      `<label class="lx-slider"><span>${tex(label)}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}"/><b></b></label>`,
    );
  const chips = (list, on0) => {
    const box = el('<div class="lx-chips"></div>');
    list.forEach((c, i) =>
      box.appendChild(el(`<button class="${i === on0 ? 'is-on' : ''}" data-lx-chip="${i}">${tex(c)}</button>`)),
    );
    return box;
  };
  const choose = (box, then) =>
    box.querySelectorAll('button').forEach((b) =>
      on(b, 'click', () => {
        sfx.tap();
        box.querySelectorAll('button').forEach((x) => x.classList.toggle('is-on', x === b));
        then(Number(b.dataset.lxChip));
      }),
    );
  const slide = (s, then) => on(s.querySelector('input'), 'input', (e) => then(Number(e.target.value)));
  /** A small graph: x in [0, xMax], y in [0, yMax]; `inner(px, py)` draws on it. */
  const mini = (xMax, yMax, inner) => {
    const W = 380;
    const Hh = 210;
    const px = (x) => 40 + (x / xMax) * (W - 60);
    const py = (y) => Hh - 26 - (y / yMax) * (Hh - 44);
    return `<svg viewBox="0 0 ${W} ${Hh}" class="lx-mini">
      ${Array.from({ length: 6 }, (_, i) => `<line x1="${px((xMax * i) / 5)}" y1="${py(0)}" x2="${px((xMax * i) / 5)}" y2="${py(yMax)}" class="lx-grid"/>`).join('')}
      ${Array.from({ length: 5 }, (_, i) => `<line x1="${px(0)}" y1="${py((yMax * i) / 4)}" x2="${px(xMax)}" y2="${py((yMax * i) / 4)}" class="lx-grid"/>`).join('')}
      <line x1="${px(0)}" y1="${py(0)}" x2="${px(xMax) + 8}" y2="${py(0)}" class="lx-axis"/><line x1="${px(0)}" y1="${py(0)}" x2="${px(0)}" y2="${py(yMax) - 8}" class="lx-axis"/>
      <text x="${px(0) - 6}" y="${py(0) + 18}" class="lx-tick" text-anchor="end">0</text>
      <text x="${px(xMax)}" y="${py(0) + 20}" class="lx-tick" text-anchor="middle">${xMax}</text>
      <text x="${px(0) - 6}" y="${py(yMax) + 5}" class="lx-tick" text-anchor="end">${yMax}</text>
      ${inner(px, py)}</svg>`;
  };

  function lab(box, L) {
    if (!L) return;
    box.innerHTML = '<div class="lx-fiche__labtag">🧪 À toi d’essayer</div>';
    const out = el('<div class="lx-lab__out"></div>');
    if (L.kind === 'machine') {
      let a = L.a[1] ?? L.a[0];
      let plus = false;
      let x = 3;
      const ca = chips(
        L.a.map((k) => `$a = ${k}$`),
        L.a.indexOf(a),
      );
      const cp = chips(['on n’ajoute rien', `on ajoute $${L.plus}$`], 0);
      const sx = slider('$x$', 0, 10, x);
      box.append(ca, cp, sx, out);
      const paint = () => {
        const f = (v) => a * v + (plus ? L.plus : 0);
        const ft = `${a}x${plus ? ` + ${L.plus}` : ''}`;
        sx.querySelector('b').textContent = String(x);
        const xs = [0, 1, 2, 3, 4, 5];
        out.innerHTML = `<div class="lx-lab__machine">${tex(`$x = ${x}$`)}<i>→</i><em class="lx-lab__op">${tex(`$\\times ${a}$`)}${plus ? tex(` $+\\,${L.plus}$`) : ''}</em><i>→</i>${tex(`$f(${x}) = ${fr(f(x))}$`)}</div>
          <table class="lx-lab__table"><tr><th>${tex('$x$')}</th>${xs.map((v) => `<td>${v}</td>`).join('')}</tr>
          <tr><th>${tex('$f(x)$')}</th>${xs.map((v) => `<td>${fr(f(v))}</td>`).join('')}</tr>
          <tr><th>${tex('$f(x) \\div x$')}</th>${xs.map((v) => `<td>${v ? fr(f(v) / v) : '—'}</td>`).join('')}</tr></table>
          <p class="lx-lab__verdict ${plus ? 'is-no' : 'is-ok'}">${tex(
            plus
              ? `$f(x) = ${ft}$ : $f(0) = ${L.plus}$ et le quotient change — <b>pas linéaire</b>.`
              : `$f(x) = ${ft}$ : $f(0) = 0$ et $f(x) \\div x = ${a}$ toujours — <b>linéaire</b>.`,
          )}</p>`;
      };
      choose(ca, (i) => ((a = L.a[i]), paint()));
      choose(cp, (i) => ((plus = i === 1), paint()));
      slide(sx, (v) => ((x = v), paint()));
      paint();
    } else if (L.kind === 'line') {
      let a = Math.round((L.aMin + L.aMax) / 2);
      let x = 6;
      const sa = slider('$a$', L.aMin, L.aMax, a);
      const sx = slider('$x$', 1, 10, x);
      box.append(sa, sx, out);
      const paint = () => {
        sa.querySelector('b').textContent = String(a);
        sx.querySelector('b').textContent = String(x);
        const xe = Math.min(10, 100 / a);
        out.innerHTML = `${mini(
          10,
          100,
          (px, py) => `<line x1="${px(0)}" y1="${py(0)}" x2="${px(xe)}" y2="${py(a * xe)}" class="lx-fitline"/>
           <circle cx="${px(0)}" cy="${py(0)}" r="7" class="lx-origin"/>
           ${a * x <= 100 ? `<circle cx="${px(x)}" cy="${py(a * x)}" r="7" class="lx-mypoint"/><text x="${px(x) + 10}" y="${py(a * x) + 18}" class="lx-mylabel">(${x} ; ${a * x})</text>` : ''}`,
        )}<p class="lx-lab__verdict is-ok">${tex(`$f(x) = ${a}x$ : la droite passe par l’origine $(0\\,;0)$ et par $(${x}\\,;${a * x})$.`)}</p>`;
      };
      slide(sa, (v) => ((a = v), paint()));
      slide(sx, (v) => ((x = v), paint()));
      paint();
    } else if (L.kind === 'ratio') {
      let x = 36;
      const sx = slider('$x$', 1, L.xMax, x);
      box.append(
        el(`<p class="lx-lab__q">${tex('Une fonction linéaire cachée : choisis $x$, tu lis $f(x)$.')}</p>`),
        sx,
        out,
      );
      const paint = () => {
        const y = L.a * x;
        sx.querySelector('b').textContent = String(x);
        out.innerHTML = `<div class="lx-lab__machine">${tex(`$f(${x}) = ${fr(y)}$`)}</div>
          <table class="lx-lab__table lx-lab__table--rows">
          <tr><td>${tex(`$f(x) \\div x = ${fr(y)} \\div ${x} = ${fr(y / x)}$`)}</td><td class="is-ok">✓ toujours ${fr(L.a)}</td></tr>
          <tr><td>${tex(`$x \\div f(x) = ${x} \\div ${fr(y)} \\approx ${fr(x / y, 3)}$`)}</td><td class="is-no">✗ à l’envers</td></tr>
          <tr><td>${tex(`$f(x) - x = ${fr(y)} - ${x} = ${fr(y - x)}$`)}</td><td class="is-no">✗ change avec ${tex('$x$')}</td></tr></table>
          <p class="lx-lab__verdict is-ok">${tex(`Le coefficient : $a = f(x) \\div x = ${L.a}$, donc $f(x) = ${L.a}x$.`)}</p>`;
      };
      slide(sx, (v) => ((x = v), paint()));
      paint();
    } else if (L.kind === 'situations') {
      let k = 0;
      let x = 4;
      const cs = chips(
        L.list.map((s) => s.name),
        0,
      );
      const sx = slider('$x$', 0, 10, x);
      box.append(cs, sx, out);
      const paint = () => {
        const s = L.list[k];
        sx.querySelector('b').textContent = String(x);
        const zero = s.at(0) === 0;
        const xs = [0, 1, 2, x];
        out.innerHTML = `<div class="lx-lab__machine">${tex(`$${s.f}$`)}</div>
          <table class="lx-lab__table"><tr><th>${s.of}</th>${xs.map((v) => `<td>${v}</td>`).join('')}</tr>
          <tr><th>${s.unit}</th>${xs.map((v) => `<td>${fr(s.at(v))}</td>`).join('')}</tr></table>
          <p class="lx-lab__verdict ${zero ? 'is-ok' : 'is-no'}">${tex(
            zero
              ? `0 ${s.of} → 0 ${s.unit}, on multiplie toujours par le même nombre : <b>proportionnel</b>, une fonction linéaire.`
              : `0 ${s.of} → ${fr(s.at(0))} ${s.unit} : <b>pas proportionnel</b>, pas une fonction linéaire.`,
          )}</p>`;
      };
      choose(cs, (i) => ((k = i), paint()));
      slide(sx, (v) => ((x = v), paint()));
      paint();
    }
  }

  show(start && windows[start] ? start : keys[0]);
  return { dispose() {} };
}
