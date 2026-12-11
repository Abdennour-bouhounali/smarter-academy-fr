/**
 * KIT2D — THE LESSON'S WINDOWS, « 📘 Fiche » (GAME_WORLD.md §0 A7, A16, « kit2d »). Born in « Ligne Express » (owner,
 * 2026-12-03: a definition is LIVED, then stated in a big window; 2026-12-06: the windows open whenever he wants from
 * the top right). One window per discovery, opened after he lived it, then kept in the fiche; a window he has not lived
 * yet stays locked.
 *
 * A window (the lesson's `windows[key]`): { icon, title, idea, formula (LaTeX, no $), method: [], trap,
 * exam: { ask, answer: [] }, short?, lab? } — `lab` is the LESSON's live lab: a function `(box, kit) => void` that
 * mounts into `box` (kit = { el, tex, on, sfx }), or data the world reads with its own `labOf(box, lab, key, kit)`: a
 * BENCH (`bench.js`) that fills the larger half of the window, his to move while he reads the rule or listens to it.
 *
 *   openFiche(modal, { windows, open, start, fresh, tex, el, on, close, sfx, prefix, lockedText, labOf, toLab?,
 *                      voiced(id), speak(id, auto), hush(), paint() }) → { dispose }
 * Zéro's voice reads the idea when a window shows; ▶ on each block reads it (`win-<key>-<part>`, the lesson's voice
 * lines); the model copy waits to be asked (he tries first).
 */

import { fitWidth } from './bench';

export function openFiche(modal, o) {
  const { windows, open, start, fresh, tex, el, on, close, sfx } = o;
  const P = o.prefix ?? 'k2';
  const lockedText = o.lockedText ?? 'Cette fenêtre s’ouvrira quand tu l’auras vécue, plus loin dans la leçon.';
  const voiced = o.voiced ?? (() => false);
  const playBtn = (key, part) =>
    voiced(`win-${key}-${part}`)
      ? `<button class="${P}-play" tabindex="-1" data-${P}-play="${part}" data-${P}-play-id="win-${key}-${part}" title="Écouter">▶</button>`
      : '';
  const read = (key, part) => `data-${P}-read="win-${key}-${part}"`;
  const keys = Object.keys(windows);
  const card = el(`<div class="${P}-fiche" data-${P}-fiche-card>
    <header class="${P}-fiche__head">
      <div class="${P}-fiche__tag">📘 ${fresh ? 'Ce que tu viens de découvrir' : 'La fiche de la leçon'}</div>
      <nav class="${P}-fiche__tabs">${keys
        .map((k) => {
          const w = windows[k];
          const lock = !open.includes(k);
          return `<button data-${P}-tab="${k}" class="${lock ? 'is-locked' : ''}">${lock ? '🔒' : w.icon}<span>${tex(w.title)}</span></button>`;
        })
        .join('')}</nav>
      ${o.toLab ? `<button class="${P}-lab-btn" data-${P}-fiche-tolab title="Mon labo — ouvre-le, puis reviens à cette fenêtre">🧪 <em>Labo</em></button>` : ''}
      <button class="${P}-icon" data-${P}-fiche-close title="Fermer (Échap)">✕</button>
    </header>
    <div class="${P}-fiche__body" data-${P}-fiche-body></div>
    <footer class="${P}-fiche__foot"></footer>
  </div>`);
  modal.appendChild(card);
  const body = card.querySelector(`[data-${P}-fiche-body]`);
  const foot = card.querySelector(`.${P}-fiche__foot`);
  const done = el(
    fresh
      ? `<button class="${P}-btn ${P}-btn--go" data-${P}-btn="understood">J’ai compris ▶</button>`
      : `<button class="${P}-btn" data-${P}-btn="fiche-close">Retour au jeu ▶</button>`,
  );
  done.onclick = () => {
    sfx.tap();
    close();
  };
  foot.appendChild(done);
  card.querySelector(`[data-${P}-fiche-close]`).onclick = () => close();
  const toLab = card.querySelector(`[data-${P}-fiche-tolab]`);
  if (toLab) toLab.onclick = () => o.toLab();
  card.querySelectorAll(`[data-${P}-tab]`).forEach((b) => {
    b.onclick = () => {
      sfx.tap();
      show(b.getAttribute(`data-${P}-tab`));
    };
  });

  function show(key) {
    card
      .querySelectorAll(`[data-${P}-tab]`)
      .forEach((b) => b.classList.toggle('is-on', b.getAttribute(`data-${P}-tab`) === key));
    const w = windows[key];
    if (!open.includes(key)) {
      body.innerHTML = `<div class="${P}-fiche__locked" data-${P}-window="${key}"><b>🔒</b><h2>${tex(w.title)}</h2>
        <p>${lockedText}</p></div>`;
      o.hush?.();
      return;
    }
    // the exam's ▶ waits inside the model copy: its reading says the answer, and he tries first
    body.innerHTML = `<div class="${P}-fiche__text" data-${P}-window="${key}">
        <h2><span>${w.icon}</span>${tex(w.title)}</h2>
        <p class="${P}-fiche__idea">${playBtn(key, 'idea')}<span ${read(key, 'idea')}>${tex(w.idea)}</span></p>
        <div class="${P}-fiche__formula">${tex(`$${w.formula}$`)}</div>
        <div class="${P}-fiche__methodbox">${playBtn(key, 'method')}<ol class="${P}-fiche__method" ${read(key, 'method')}>${w.method.map((m) => `<li>${tex(m)}</li>`).join('')}</ol></div>
        <p class="${P}-fiche__trap"><b>⚠️ Le piège</b>${playBtn(key, 'trap')} <span ${read(key, 'trap')}>${tex(w.trap)}</span></p>
        <div class="${P}-fiche__exam" ${read(key, 'exam')}><b>📝 Au brevet</b><p>${tex(w.exam.ask)}</p>
          <button class="${P}-link" data-${P}-model>Voir la copie modèle</button>
          <div class="${P}-fiche__answer" data-${P}-answer hidden>${playBtn(key, 'exam')}${w.exam.answer.map((l) => `<p>${tex(l)}</p>`).join('')}</div></div>
      </div>
      <div class="${P}-fiche__lab" data-${P}-lab></div>`;
    const reveal = body.querySelector(`[data-${P}-model]`);
    const text = body.querySelector(`.${P}-fiche__text`);
    const formula = body.querySelector(`.${P}-fiche__formula`);
    reveal.onclick = () => {
      sfx.tap();
      body.querySelector(`[data-${P}-answer]`).hidden = false;
      reveal.remove();
      fitText(text, formula);
      o.paint?.();
    };
    body.querySelectorAll(`[data-${P}-play]`).forEach((b) => {
      on(b, 'mousedown', (e) => e.preventDefault());
      on(b, 'click', () => o.speak?.(`win-${key}-${b.getAttribute(`data-${P}-play`)}`));
    });
    fitText(text, formula);
    document.fonts?.ready.then(() => fitText(text, formula)); // KaTeX's letters, once loaded
    mountLab(body.querySelector(`[data-${P}-lab]`), w.lab, key);
    o.paint?.();
    if (voiced(`win-${key}-idea`)) o.speak?.(`win-${key}-idea`, true);
  }

  /**
   * The rule stays in its column (2026-12-11): its formula never spills over the bench, and a long window — its model
   * copy shown — is written a little smaller, down to 13 px, rather than cut or covered by its button.
   */
  function fitText(text, formula) {
    if (!text?.isConnected) return;
    text.style.fontSize = '';
    let px = parseFloat(getComputedStyle(text).fontSize);
    fitWidth(formula, 0.55);
    while (text.scrollHeight > text.clientHeight + 1 && px > 13) {
      px -= 0.5;
      text.style.fontSize = `${px}px`;
      fitWidth(formula, 0.55);
    }
  }

  /** The live lab: the lesson's own function, or the world's reader of its data. */
  function mountLab(box, lab, key) {
    if (!lab) return;
    if (typeof lab === 'function') {
      box.innerHTML = `<div class="${P}-fiche__labtag">🧪 À toi d’essayer</div>`;
      lab(box, { el, tex, on, sfx });
    } else o.labOf?.(box, lab, key, { el, tex, on, sfx });
  }

  show(start && windows[start] ? start : keys[0]);
  return { dispose() {} };
}
