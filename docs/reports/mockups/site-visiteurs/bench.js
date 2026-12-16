/* THE MINI LESSON OF « LA MÉTHODE » — « deux fois plus grand » : lengths × k, volume × k³ (3e, effet d'une homothétie). Solid drawn in isometry. */
function bench(el) {
  const CX = 300, CY = 236, SC = [100, 100, 100, 70, 70, 54], COLR = ['#8BE9F7', '#A5B4FC', '#5B6BE8'], WARN = ['#FFE9A8', '#FFD25E', '#EDB32E'];
  let step = 0, far = false, k = 1, n = 0, bet = null, show = null, fresh = -1; const bets = [2, 4, 6, 8].sort(() => Math.random() - .5);
  const s = () => SC[step], P = (x, y, z) => [CX + (x - y) * .866 * s(), CY + ((x + y) * .5 - z) * s()];
  const poly = (a, f, c = '') => `<polygon class="${c}" fill="${f}" points="${a.map((p) => P(...p).map((v) => v.toFixed(1)).join(',')).join(' ')}"/>`;
  const cube = (x, y, z, c = COLR, cls = '') => `<g class="soap ${cls}">${poly([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], c[0])}${poly([[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], c[1])}${poly([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], c[2])}</g>`;
  const edge = (a, b) => { const p = P(...a), q = P(...b); return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; };
  const cells = (m) => { const a = []; for (let z = 0; z < m; z++) for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) a.push([x, y, z]); return a; };
  const T = [
    { h: 'Une commande', p: 'À la savonnerie, un client veut le même savon, mais deux fois plus long, deux fois plus large et deux fois plus haut. Tire le point jaune pour agrandir le moule.', go: 'Le moule est prêt', ok: () => k === 2 },
    { h: 'Ton pari', p: 'Combien de petits savons faut-il fondre pour remplir ce moule ?', go: 'On vérifie', ok: () => bet !== null },
    { h: 'Tu remplis', p: 'Touche le moule : un petit savon y tombe à chaque fois.', go: 'Et trois fois plus grand ?', ok: () => n === 8 },
    { h: 'Trois fois plus grand', p: 'Cette fois, chaque geste pose une couche entière. Touche le moule.', go: 'Voir la règle', ok: () => n === 3 },
    { h: 'La règle arrive', p: 'Tu viens de la fabriquer. Tire le point jaune : les trois nombres ne grandissent pas à la même vitesse.', go: 'S’entraîner', ok: () => far },
    { h: 'À toi, sans remplir', p: 'On agrandit le savon 4 fois. Par combien son volume est-il multiplié ? Trompe-toi exprès, pour voir.', go: 'Jouer une vraie leçon', ok: () => true }];
  el.innerHTML = `<div class="b"><div class="f" aria-live="polite"></div><svg viewBox="0 0 600 476" role="group" aria-label="Le moule du savon, en perspective"><g class="g"></g><g class="pull knife" tabindex="0" role="slider" aria-label="Agrandir le moule" aria-valuemin="1"><circle class="halo" r="30"/><circle r="17"/></g></svg></div><div class="t"></div>`;
  const svg = $('svg', el), g = $('.g', el), pull = $('.pull', el), fill = () => step === 2 || step === 3;
  function draw() {
    const m = [0, 2, 2, 3, 0, 4][step] || k; let list = [], cols = COLR;
    if (step < 2) list = [[0, 0, 0]]; else if (step === 2) list = cells(2).slice(0, n); else if (step === 3) list = cells(3).slice(0, n * 9); else if (step === 4) list = cells(Math.round(k)); else { list = show ? cells(4).filter(show.f) : []; if (show && !show.ok) cols = WARN; }
    const back = edge([0, 0, 0], [m, 0, 0]) + edge([0, 0, 0], [0, m, 0]) + edge([0, 0, 0], [0, 0, m]);
    const front = [[[m, 0, 0], [m, m, 0]], [[0, m, 0], [m, m, 0]], [[m, 0, 0], [m, 0, m]], [[0, m, 0], [0, m, m]], [[m, m, 0], [m, m, m]], [[0, 0, m], [m, 0, m]], [[0, 0, m], [0, m, m]], [[m, 0, m], [m, m, m]], [[0, m, m], [m, m, m]]].map((e) => edge(...e)).join('');
    const floor = poly([[0, 0, 0], [m, 0, 0], [m, m, 0], [0, m, 0]], 'rgba(255,255,255,.75)', 'floor');
    g.innerHTML = `${floor}<g class="wire">${back}</g>${list.map(([x, y, z], i) => cube(x, y, z, cols, i >= fresh && fresh >= 0 ? 'new' : '')).join('')}<g class="wire">${front}</g>${fill() ? poly([[0, 0, m], [m, 0, m], [m, 0, 0], [m, m, 0], [0, m, 0], [0, m, m]], 'transparent', 'hit') : ''}`;
    fresh = -1; if (fill()) svg.setAttribute('tabindex', 0); else svg.removeAttribute('tabindex'); svg.style.cursor = fill() && !T[step].ok() ? 'pointer' : '';
    const on = step === 0 || step === 4; pull.style.display = on ? '' : 'none'; const c = P(k, 0, k); pull.setAttribute('transform', `translate(${c[0]} ${c[1]})`); pull.setAttribute('aria-valuenow', k); pull.setAttribute('aria-valuemax', step === 4 ? 3 : 2);
    const r = Math.round(k);
    $('.f', el).innerHTML = [tex(k === 2 ? '\\text{longueurs} \\times 2' : '\\text{longueurs} \\times 1'), tex('\\text{volume} \\times {?}'), tex(n === 8 ? '2 \\times 2 \\times 2 = 8' : n ? String(n) : '{?}'), tex(n === 3 ? '9 + 9 + 9 = 3 \\times 3 \\times 3 = 27' : n ? Array(n).fill(9).join(' + ') : '{?}'), tex(`\\text{volume} \\times ${r}^3 = ${r ** 3}`), tex(show?.ok ? '\\text{volume} \\times 4^3 = 64' : '\\text{longueurs} \\times 4 \\qquad \\text{volume} \\times {?}')][step];
  }
  function panel() {
    const t = T[step], ok = t.ok(), r = Math.round(k);
    const more = [ok ? '<p class="fb ok">Deux fois plus grand, dans les trois sens.</p>' : '',
      `<div class="seg bets">${bets.map((b) => `<button type="button" aria-pressed="${bet === b}">${b}</button>`).join('')}</div>${ok ? '<p class="hint" style="margin-top:16px">C’est noté. Le moule va répondre.</p>' : ''}`,
      ok ? `<p class="fb ok">Plein : 8 petits savons. Tu avais parié ${bet}.${bet === 8 ? ' Bien vu.' : ''}</p>` : `<p class="count">${n} dans le moule</p>`,
      ok ? '<p class="fb ok">Trois couches de 9. Les longueurs ont triplé, et il faut 27 savons.</p>' : `<p class="count">${n} couche${n > 1 ? 's' : ''} sur 3</p>`,
      `<dl class="grow"><dt>Une longueur</dt><dd>× ${r}</dd><dt>Une face</dt><dd>× ${r * r}</dd><dt>Le volume</dt><dd>× ${r ** 3}</dd></dl><p style="margin-top:16px">Agrandir ${tex('k')} fois, c’est multiplier les aires par ${tex('k^2')} et les volumes par ${tex('k^3')}.</p>`,
      `<form><div class="answer">${tex('\\text{volume} \\times {}')}<input inputmode="numeric" aria-label="Le volume est multiplié par"><button class="btn btn--line">Vérifier</button></div></form><div class="r" aria-live="polite"></div>`][step];
    $('.t', el).innerHTML = `<h3>${t.h}</h3><p>${t.p}</p>${more}<div class="go"><span class="dots" role="img" aria-label="Étape ${step + 1} sur 6">${T.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</span>${step === 5 ? `<a class="btn" href="#inscription">${t.go}</a>` : ok ? `<button class="btn next">${t.go}</button>` : ''}</div>`;
    $$('.bets button', el).forEach((b) => { b.onclick = () => { bet = +b.textContent; panel(); }; });
    $('.next', el)?.addEventListener('click', () => { step += 1; n = 0; k = step === 4 ? 1 : 2; show = null; draw(); panel(); });
    const form = $('form', el); if (form) form.onsubmit = (e) => { e.preventDefault(); const v = parseInt($('input', form).value, 10);
      const A = { 64: ['Juste. Quatre couches de seize.', () => true, true], 4: ['Tu as agrandi dans un seul sens. Voilà ce que tu as compté : une rangée.', (c) => c[0] === 3 && c[2] === 0], 16: ['Tu as rempli le fond du moule. Voilà ta couche. Et au-dessus ?', (c) => c[2] === 0], 12: ['Tu as ajouté 4 + 4 + 4. Voilà une rangée : combien de rangées pour couvrir le fond ?', (c) => c[0] === 3 && c[2] === 0], 8: ['8, c’était pour un moule deux fois plus grand. Voilà ces 8 savons dans le nouveau moule.', (c) => c[0] < 2 && c[1] < 2 && c[2] < 2], 48: ['Il reste de la place en haut. Regarde.', (c) => c[2] < 3] }[v];
      show = A ? { f: A[1], ok: A[2] } : null; $('.r', el).innerHTML = `<p class="fb ${A?.[2] ? 'ok' : ''}">${Number.isNaN(v) ? 'Écris un nombre dans la case.' : A ? A[0] : 'Commence par le fond du moule : combien de petits savons pour le couvrir ?'}</p>`; draw(); };
  }
  const add = () => { if (!fill() || T[step].ok()) return; fresh = step === 2 ? n : n * 9; n += 1; draw(); panel(); };
  svg.addEventListener('click', add); svg.addEventListener('keydown', (e) => { if (e.target === svg && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); add(); } });
  let on = false; const max = () => (step === 4 ? 3 : 2), set = (v, end) => { k = Math.max(1, Math.min(max(), v)); if (end || step === 4) k = Math.round(k); if (step === 4 && k === 3) far = true; if (step === 0 && k > 1.9) k = 2; draw(); if (end || step === 4 || k === 2) panel(); };
  const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return ((p.x - CX) * .866 - (p.y - CY) * .5) / s(); };
  pull.addEventListener('pointerdown', (e) => { e.preventDefault(); on = true; pull.setPointerCapture(e.pointerId); });
  pull.addEventListener('pointermove', (e) => { if (on) set(at(e)); });
  ['pointerup', 'pointercancel'].forEach((x) => pull.addEventListener(x, () => { if (on) { on = false; set(k, true); } }));
  pull.addEventListener('keydown', (e) => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); set(Math.round(k) + d, true); } });
  draw(); panel();
}
