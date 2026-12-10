/* The chapter, its four lessons, their real ideas (CHAP, exported from world/knowledge.js). What is NOT in the data is
   marked « (à écrire) » in the propositions page: the links between lessons (A), the reasons of the wrong numbers (B). */
const UNIT = {
  title: 'Fonctions linéaires et affines',
  sub: 'Des droites pour modéliser la proportionnalité, les tarifs et les évolutions',
};
const COL = [
  ['#3b6cf6', '#dde5fb'],
  ['#19a3a8', '#cdeeee'],
  ['#7a6ff0', '#e6e3fd'],
  ['#e86fa3', '#fde4ee'],
];
/* HIS progress, as the pictures show it (a fixture): lesson state, steps, his brevet level (the staircase), and per idea
   what his deck's trays say — k: « Je sais », a: « À revoir », u: not seen yet (sa:revision:<lesson>:deck, stop n ↔ idea n) */
const ME = {
  'fonction-lineaire': { st: 'done', done: 6, of: 6, lvl: 2, best: '14 sur 20', ideas: 'kkak' },
  'fonction-affine': { st: 'now', done: 3, of: 6, lvl: 1, best: '11 sur 20', ideas: 'kauu' },
  'pourcentage-d-evolution': { st: 'todo', done: 0, of: 6, lvl: 0, ideas: 'uuu' },
  'modeliser-avec-une-fonction': { st: 'todo', done: 0, of: 6, lvl: 0, ideas: 'uuu' },
};
const meOf = (l) => ME[l.id];
const ideaSt = (l, k) => meOf(l).ideas[k] || 'u';
const stars = (n) =>
  `<span class="r-stars" title="Espace brevet : niveau ${n} sur 5">${[1, 2, 3, 4, 5].map((k) => star(k <= n)).join('')}</span>`;
const stateLine = (l) => {
  const m = meOf(l);
  return m.st === 'done' ? 'Finie' : m.st === 'now' ? `Étape ${m.done} sur ${m.of}` : 'Pas encore jouée';
};
const badge = (s) => `<i class="r-st ${s}">${s === 'k' ? '✓' : s === 'a' ? '↺' : ''}</i>`;
const toRevise = CHAP.flatMap((l, i) => l.ideas.map((d, k) => ({ l, i, d, k }))).filter(
  (x) => ideaSt(x.l, x.k) === 'a',
);
const printIcon = () =>
  N('<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>');
const eyeIcon = () => N('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>');
const head = (
  extra = '',
) => `<div class="hud"><button class="btn" data-toast="Retour à l'écran du chapitre (la guirlande des leçons).">‹ Le chapitre</button>
  <div class="r-h1"><small>Résumé du chapitre</small><h1 class="toon">${UNIT.title}</h1></div><span class="sp"></span>${extra}
  <button class="x-key" data-print aria-label="Imprimer la fiche" title="Imprimer la fiche (les tableaux, comme aujourd'hui)">${printIcon()}</button>${pageKeys()}</div>`;
/* a formula stays on ONE line: set smaller until it fits (min 10px) */
function fitAll(root = document) {
  $$('.fit', root).forEach((el) => {
    const base = parseFloat(el.dataset.size || getComputedStyle(el).fontSize);
    el.dataset.size = base;
    let s = base;
    el.style.fontSize = s + 'px';
    const wide = () => (el.firstElementChild ? el.firstElementChild.offsetWidth : el.scrollWidth) > el.clientWidth;
    const min = parseFloat(el.dataset.min || 10);
    while (wide() && s > min) {
      s -= 0.5;
      el.style.fontSize = s + 'px';
    }
    // a narrow tile whose formula cannot keep one line at a readable size shows its title only; the formula is in the opened idea
    el.classList.toggle('gone', wide() && el.dataset.min != null);
  });
}
if (document.fonts) document.fonts.ready.then(() => fitAll());
/* a formula of a small plate keeps one line: its big fractions are set small (\dfrac → \tfrac); a panel keeps them */
const fx = (t, small, min) =>
  `<span class="fit"${min ? ` data-min="${min}"` : ''}>${tex(small ? String(t).replace(/\\dfrac/g, '\\tfrac') : t)}</span>`;
/* an idea opened in place: what it says, its example, its trap, the way to remember — and the doors of ITS lesson */
function panel(l, i, d, k, x, y, w, arrowY, extra = '') {
  const m = meOf(l),
    s = ideaSt(l, k);
  return `<div class="r-panel" style="left:${x}px;top:${y}px;width:${w}px;--c:${COL[i][0]}" data-panel>
   ${arrowY != null ? `<span class="r-arrow" style="top:${arrowY}px"></span>` : ''}<button class="r-x" data-close aria-label="Fermer">×</button>
   <div class="band"><i>${i + 1}</i>${l.story} · idée ${k + 1} sur ${l.ideas.length} ${badge(s)}<span>${s === 'k' ? 'Je sais' : s === 'a' ? 'À revoir' : 'Pas encore vue'}</span></div>
   <h3>${mx(d.title)}</h3>
   <div class="f">${fx(d.rule)}</div>
   <span class="lbl">Exemple</span><div class="ex">${fx(d.example)}</div>
   <span class="lbl p">Attention</span><p>${mx(d.trap)}.</p>
   <span class="lbl h">Pour t'en souvenir</span><p>« ${mx(d.hook)} »</p>${extra}
   <div class="doors">
    <button class="r-door go" data-toast="Ouvre la Révision de « ${l.story} » sur l'arrêt ${k + 1} : ses cartes.">Ses cartes<small>${s === 'a' ? 'à revoir' : s === 'k' ? 'déjà sues' : 'à découvrir'}</small></button>
    <button class="r-door" data-toast="Ouvre « Mon labo » de « ${l.story} ».">Mon labo<small>ses ateliers</small></button>
    <button class="r-door" data-toast="Ouvre l'« Espace brevet » de « ${l.story} ».">Espace brevet<small>${m.lvl ? `niveau ${m.lvl} sur 5` : 'pas commencé'}</small></button>
    <button class="r-door" data-toast="Lance le jeu « ${l.story} ».">Le jeu<small>${stateLine(l)}</small></button>
   </div></div>`;
}

/* ================= A. LA LIGNE DU CHAPITRE — le chapitre est une ligne ; chaque leçon une station, chaque idée un arrêt ================= */
const A = (() => {
  const root = $('#s-a'),
    SX = [96, 391, 686, 981],
    LINE = 452,
    PY = (k) => 150 + k * 62;
  let mode = 'map',
    open = null;
  const P = (i, k) => ({ x: SX[i] + 26, y: PY(k) });
  // the joints between lessons — NOT in the data today (à écrire) ; each one is a sentence the lessons already teach
  const LINKS = [
    { a: [1, 0], b: [0, 0], t: 'si $b = 0$' },
    { a: [3, 0], b: [1, 0], t: '$f(x) = ax + b$' },
    { a: [2, 0], b: [0, 0], t: '$\\times k$ : linéaire' },
  ];
  function map() {
    let s = '';
    CHAP.forEach((l, i) => {
      const x1 = i < 3 ? SX[i + 1] : 1300;
      s += `<path d="M${SX[i]} ${LINE}H${x1}" stroke="${COL[i][0]}" stroke-width="15" stroke-linecap="round"/>`;
    });
    s += `<path d="M1300 ${LINE}V${LINE - 70}" stroke="${ZINK}" stroke-width="5" stroke-linecap="round"/><path d="M1302 ${LINE - 70}h40l-10 13 10 13h-40z" fill="#19a3a8" stroke="${ZINK}" stroke-width="3"/>`;
    CHAP.forEach((l, i) => {
      s += `<path d="M${SX[i]} ${LINE}V${PY(0) + 28}" stroke="${COL[i][0]}" stroke-width="8" stroke-linecap="round"/>`;
      l.ideas.forEach((d, k) => {
        const y = PY(k) + 28,
          st = ideaSt(l, k);
        s += `<path d="M${SX[i]} ${y}H${SX[i] + 26}" stroke="${COL[i][0]}" stroke-width="6"/><circle cx="${SX[i]}" cy="${y}" r="10" fill="${st === 'k' ? '#2fbf71' : st === 'a' ? '#e86fa3' : '#fff'}" stroke="${ZINK}" stroke-width="3.5"/>`;
      });
      s += `<circle cx="${SX[i]}" cy="${LINE}" r="25" fill="#fff" stroke="${ZINK}" stroke-width="5"/><text x="${SX[i]}" y="${LINE + 8}" text-anchor="middle" font-size="23" font-weight="700" fill="${ZINK}" font-family="Ubuntu,sans-serif">${i + 1}</text>`;
    });
    LINKS.forEach((L) => {
      const p = P(...L.a),
        q = P(...L.b),
        x1 = p.x + 124,
        x2 = q.x + 124,
        top = p.y - 24 - Math.abs(L.a[0] - L.b[0]) * 10;
      s += `<path d="M${x1} ${p.y}C${x1} ${top} ${x2} ${top} ${x2} ${q.y}" fill="none" stroke="#8a93b2" stroke-width="3" stroke-dasharray="7 6"/>`;
    });
    return s;
  }
  function render() {
    const game = mode !== 'map';
    let h =
      `<svg class="scene" viewBox="0 0 1366 732" preserveAspectRatio="xMidYMid slice">${pageScene(640)}</svg>` +
      head(
        game
          ? `<span class="chip r-count">${mode === 'wrong' ? 5 : 5} sur 14 panneaux</span>`
          : `<span class="chip r-count">2 idées à revoir</span>`,
      ) +
      `<svg class="ra-map" viewBox="0 0 1366 732">${map()}</svg>`;
    CHAP.forEach((l, i) => {
      h += `<div class="ra-station pop" style="left:${SX[i] - 30}px;top:${LINE + 34}px;--d:${200 + i * 90}"><b>${l.story}</b><em>${mx(l.title)}</em>
      <span class="st">${stars(meOf(l).lvl)}<span>${stateLine(l)}</span></span></div>`;
      l.ideas.forEach((d, k) => {
        const p = P(i, k),
          placed = !game || PLACED.has(`${i}${k}`),
          bad = mode === 'wrong' && i === 0 && k === 2;
        h += `<button class="ra-plate pop${placed ? '' : ' slot'}${bad ? ' bad shake' : ''}${open && open[0] === i && open[1] === k ? ' on' : ''}" style="left:${p.x}px;top:${p.y}px;--c:${COL[i][0]};--d:${300 + i * 90 + k * 50}" data-idea="${i}${k}">
          <em>${mx(d.title)}</em>${placed ? fx(d.chip, 1) : '<span class="fit">? son panneau</span>'}</button>`;
      });
    });
    if (!game) {
      LINKS.forEach((L) => {
        const p = P(...L.a),
          q = P(...L.b),
          top = p.y - 24 - Math.abs(L.a[0] - L.b[0]) * 10;
        h += `<span class="ra-tag" style="left:${(p.x + q.x) / 2 + 124}px;top:${top + 8}px">${mx(L.t)}</span>`;
      });
    }
    h += `<span class="ra-here" style="left:${SX[1] + 34}px;top:${LINE - 50}px" title="Tu es ici">${zs()}</span>`;
    h += `<div class="z" style="position:absolute;left:30px;top:${game ? 548 : 528}px;width:${game ? 190 : 200}px;z-index:3">${zb(game ? '' : 'riding')}</div>`;
    if (!game) {
      const r = toRevise[1];
      h += `<div class="r-bub pop" style="left:250px;top:592px;width:560px;--d:900">On en est à « La tour panoramique ». Dans le chapitre, deux idées sont à revoir.
        <div class="row"><button class="btn y" data-toast="Ouvre la Révision de « ${r.l.story} » sur l'arrêt ${r.k + 1}.">On revoit « ${mx(r.d.title)} »</button></div></div>
       <div class="r-legend pop" style="position:absolute;left:880px;top:600px;--d:1000"><span>${badge('k')}Je sais</span><span>${badge('a')}À revoir</span><span>${badge('u')}Pas encore vue</span></div>
       <button class="btn y pop" style="position:absolute;left:880px;top:646px;--d:1100" data-go="a-game">▶ Jeu : remets les panneaux</button>`;
    } else {
      const tray = TRAY.map(
        ([i, k]) =>
          `<button class="ra-plate" data-tray="${i}${k}"><em>&nbsp;</em>${fx(CHAP[i].ideas[k].chip, 1)}</button>`,
      ).join('');
      h += `<div class="ra-tray"><h4>Les panneaux, mélangés. Glisse chacun sur l'arrêt de son idée.</h4>${tray}<span class="more">encore 5 ›</span></div>`;
      if (mode === 'wrong') {
        const d = CHAP[0].ideas[2];
        h += `<div class="r-bub pink" style="left:468px;top:300px;width:330px;z-index:9">Pas à cet arrêt. Ici : « ${mx(d.hook)} ». Ton panneau dit autre chose.</div>
          <button class="ra-plate ra-drag" style="left:232px;top:330px;width:178px;height:48px;--c:#16203d"><em>&nbsp;</em>${fx(CHAP[1].ideas[3].chip, 1)}</button>`;
      }
    }
    if (open) {
      const [i, k] = open,
        l = CHAP[i],
        p = P(i, k);
      h += `<div class="r-dim"></div>` + panel(l, i, l.ideas[k], k, p.x + 268, 92, 520, p.y - 92 + 16);
    }
    root.innerHTML = h;
    fitAll(root);
  }
  // the plates already back in place in the game, and those in the tray (dealt anew at each display)
  const PLACED = new Set(['00', '01', '10', '11', '20']);
  let TRAY = shuffle([
    [0, 2],
    [2, 1],
    [3, 0],
    [0, 3],
  ]);
  root.addEventListener('click', (e) => {
    const p = e.target.closest('[data-idea]');
    if (p && mode === 'map') {
      open = [+p.dataset.idea[0], +p.dataset.idea[1]];
      SFX.play('flip');
      render();
      return;
    }
    if (e.target.closest('[data-close]')) {
      open = null;
      SFX.play('tick');
      render();
    }
  });
  return {
    show(v) {
      mode = v === 'a-game' ? 'game' : v === 'a-wrong' ? 'wrong' : 'map';
      open = v === 'a-open' ? [1, 2] : null;
      TRAY = shuffle(TRAY);
      render();
    },
  };
})();

/* ================= B. LE POSTE D'AIGUILLAGE — un énoncé arrive ; il l'envoie à l'idée du chapitre qui le résout ================= */
const B = (() => {
  const root = $('#s-b'),
    RY = (r) => 82 + r * 124,
    GX = (g) => 660 + g * 168;
  let mode = 'main',
    open = null;
  // the parcels: the quiz questions of every idea of the chapter (memo.quiz), mixed — the idea it belongs to is its quay
  const PARCELS = [
    { i: 3, k: 0, q: 0 },
    { i: 0, k: 0, q: 1 },
    { i: 1, k: 2, q: 0 },
    { i: 2, k: 1, q: 0 },
  ];
  function rails(hot) {
    let s = '';
    CHAP.forEach((l, i) => {
      const y = RY(i) + 56,
        on = hot === i;
      s += `<path d="M300 520C390 520 380 ${y} 466 ${y}" fill="none" stroke="${on ? COL[i][0] : '#9aa3c0'}" stroke-width="${on ? 9 : 7}" stroke-linecap="round"/>
        <path d="M300 520C390 520 380 ${y} 466 ${y}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 10" opacity=".8"/>`;
    });
    return s + `<circle cx="300" cy="520" r="13" fill="#fff" stroke="${ZINK}" stroke-width="4"/>`;
  }
  function render() {
    const P = mode === 'type' ? PARCELS[1] : PARCELS[0],
      pl = CHAP[P.i],
      pd = pl.ideas[P.k],
      pq = pd.quiz[P.q];
    let h =
      `<svg class="scene" viewBox="0 0 1366 732" preserveAspectRatio="xMidYMid slice">${pageScene(640)}</svg>` +
      head(
        `<span class="chip r-count">Colis ${mode === 'type' ? 4 : 3} sur 10 · ${mode === 'type' ? 3 : 2} bien envoyés</span>`,
      ) +
      `<svg class="rb-rails" viewBox="0 0 1366 732">${rails(mode === 'type' ? 0 : mode === 'wrong' ? 0 : null)}</svg>`;
    CHAP.forEach((l, i) => {
      const m = meOf(l);
      h += `<div class="rb-sign pop" style="left:466px;top:${RY(i)}px;--c:${COL[i][0]};--t:${COL[i][1]};--d:${150 + i * 80}"><i>${i + 1}</i><b>${l.story}</b><em>${mx(l.title)}</em>
        <span class="st">${stars(m.lvl)}</span><span class="st" style="margin-top:2px">${stateLine(l)}</span></div>`;
      l.ideas.forEach((d, k) => {
        const s = ideaSt(l, k),
          ok = mode === 'type' && i === 0 && k === 0,
          bad = mode === 'wrong' && i === 0 && k === 0;
        h += `<button class="rb-gate pop${ok ? ' ok' : ''}${bad ? ' bad shake' : ''}" style="left:${GX(k)}px;top:${RY(i)}px;--c:${COL[i][0]};--d:${250 + i * 80 + k * 40}" data-gate="${i}${k}">
          <span class="top">${badge(s)}<em>${mx(d.title)}</em></span>${fx(d.chip, 1, 11)}<span class="rb-eye" data-open="${i}${k}" title="Ouvrir cette idée">${eyeIcon()}</span></button>`;
      });
    });
    h += `<div class="rb-parcel pop" style="--d:100"><div class="lab"><small>Colis n° ${mode === 'type' ? 4 : 3} · un énoncé du chapitre</small><p>${mx(pq.q)}</p></div>`;
    if (mode === 'type')
      h += `<div class="ask">✓ Bon quai : « ${mx(pd.title)} ». Et la réponse ? Tape-la.</div>
      <div class="rb-type"><span class="in">60<i></i></span><button class="btn y" data-toast="Bonne réponse ! On repart.">Valider</button></div>`;
    else if (mode === 'wrong')
      h += `<div class="ask" style="color:#c24d83">Pas ce quai. Ici : « ${mx(CHAP[0].ideas[0].hook)} ». Ton colis ne va pas là.</div>`;
    else h += `<div class="ask">Quelle idée du chapitre le résout ? Envoie le colis sur son quai.</div>`;
    h += `</div><div class="rb-zero">${zb(mode === 'type' ? 'riding' : '')}</div><span class="rb-box"></span>`;
    h += `<div class="rb-help pop" style="--d:900"><div class="r-legend">${badge('k')}Je sais <span>${badge('a')}À revoir</span><span>${badge('u')}Pas encore vue</span></div>
      <span class="chip" style="font-size:15px;height:38px">${eyeIcon().replace('<svg', '<svg style="width:20px;height:20px"')}ouvre une idée</span>
      <button class="btn" data-toast="La pile des énoncés ratés revient, seule.">Rejouer mes ratés</button></div>`;
    if (open) {
      const [i, k] = open,
        l = CHAP[i];
      h += `<div class="r-dim"></div>` + panel(l, i, l.ideas[k], k, GX(k) - 560, 40, 520, null);
    }
    root.innerHTML = h;
    fitAll(root);
  }
  root.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]');
    if (o) {
      open = [+o.dataset.open[0], +o.dataset.open[1]];
      SFX.play('flip');
      render();
      return;
    }
    if (e.target.closest('[data-close]')) {
      open = null;
      render();
      return;
    }
    const g = e.target.closest('[data-gate]');
    if (g && mode === 'main') {
      if (g.dataset.gate === '30') {
        SFX.play('ok');
        toast('Bon quai ! Le colis part.');
      } else {
        SFX.play('no');
        mode = 'wrong';
        render();
        setTimeout(() => {
          mode = 'main';
          render();
        }, 2600);
      }
    }
  });
  return {
    show(v) {
      mode = v === 'b-type' ? 'type' : v === 'b-wrong' ? 'wrong' : 'main';
      open = v === 'b-open' ? [2, 2] : null;
      render();
    },
  };
})();

/* ================= C. LA RUE DU CHAPITRE — une boutique par leçon ; ses vitrines sont ses idées ================= */
const C = (() => {
  const root = $('#s-c'),
    SX = (i) => 34 + i * 322,
    WIN = (k) => ({ x: 12 + (k % 2) * 146, y: 120 + Math.floor(k / 2) * 130 });
  let mode = 'main',
    open = null;
  // the method of an idea, cut from its exam line (memo.exam) at its commas and « puis »
  const steps = (d) =>
    d.exam
      .split(/,\s*(?:puis\s+)?|\s+puis\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
  function render() {
    let h =
      `<svg class="scene" viewBox="0 0 1366 732" preserveAspectRatio="xMidYMid slice">${pageScene(560)}</svg>` +
      head(
        mode === 'intrus'
          ? `<span class="chip r-count">Intrus trouvés : 1 sur 4</span>`
          : `<button class="chip" style="cursor:pointer;background:#fff3c4" data-toast="Ouvre la Révision de « La tour panoramique » sur l'idée à revoir.">Aujourd'hui : 2 idées à revoir ›</button>`,
      );
    CHAP.forEach((l, i) => {
      const dimShop = mode === 'intrus' && i !== 1;
      let w = '';
      const ideas = l.ideas.map((d, k) => ({ d, k, i }));
      if (mode === 'intrus' && i === 1) ideas[1] = { d: CHAP[2].ideas[0], k: 1, i: 2, intrus: 1 };
      ideas.forEach(({ d, k, i: from }, n) => {
        const s = ideaSt(l, k),
          p = WIN(n),
          bad = mode === 'intrus' && i === 1 && n === 2;
        w += `<button class="rc-win ${mode === 'intrus' ? '' : s}${bad ? ' bad shake' : ''}${open && open[0] === i && open[1] === k ? ' on' : ''}" style="left:${p.x}px;top:${p.y}px" data-win="${i}${k}">
          <em>${mx(d.title)}</em>${fx(d.chip, 1, 11)}${mode === 'intrus' ? '' : badge(s)}</button>`;
      });
      h += `<div class="rc-shop pop${dimShop ? ' r-shade' : ''}" style="left:${SX(i)}px;--c:${COL[i][0]};--t:${COL[i][1]};--d:${120 + i * 110}">
        <div class="wall"></div><div class="awn"><i>${i + 1}</i><span>${l.story}</span></div><div class="ttl">${mx(l.title)}</div>${w}
        <span class="rc-plate" style="left:12px">Brevet<br>${stars(meOf(l).lvl)}</span><span class="rc-door"></span><span class="rc-plate" style="right:12px">${stateLine(l)}</span></div>`;
    });
    h += `<div class="rc-zero" style="left:${mode === 'intrus' ? SX(1) + 300 : SX(1) + 218}px;top:528px">${zw(mode === 'intrus' ? '' : '')}</div>`;
    if (mode === 'main')
      h += `<div class="r-bub pop" style="left:${SX(1) + 160}px;top:592px;width:520px;--d:900">Deux vitrines à revoir dans le chapitre. Clique une vitrine pour l'ouvrir.
        <div class="row"><button class="btn y" data-go="c-intrus">▶ Jeu : trouve les intrus</button></div></div>`;
    if (mode === 'intrus')
      h += `<div class="r-bub pink" style="left:800px;top:600px;width:520px">Elle est bien d'ici : « ${mx(CHAP[1].ideas[2].hook)} ». Cherche une vitrine qui n'est pas de cette leçon.</div>`;
    if (open) {
      const [i, k] = open,
        l = CHAP[i],
        d = l.ideas[k],
        st = steps(d),
        done = 1;
      const order = shuffle(st.slice(done));
      const method = `<span class="lbl" style="background:#dde5fb">La méthode, en désordre : remets-la</span>
        ${st
          .slice(0, done)
          .map((s, n) => `<div class="rc-step done"><b>${n + 1}</b>${mx(s)}</div>`)
          .join('')}
        ${st
          .slice(done)
          .map((s, n) => `<div class="rc-slot">${done + n + 1}. ?</div>`)
          .join('')}
        <div style="display:flex;gap:8px">${order.map((s) => `<div class="rc-step" style="flex:1">${mx(s)}</div>`).join('')}</div>`;
      h += `<div class="r-dim"></div>` + panel(l, i, d, k, SX(i) + WIN(k).x + 150, 70, 700, WIN(k).y + 40, method);
    }
    root.innerHTML = h;
    fitAll(root);
  }
  root.addEventListener('click', (e) => {
    const w = e.target.closest('[data-win]');
    if (w && mode === 'main') {
      open = [+w.dataset.win[0], +w.dataset.win[1]];
      SFX.play('flip');
      render();
      return;
    }
    if (e.target.closest('[data-close]')) {
      open = null;
      render();
    }
  });
  return {
    show(v) {
      mode = v === 'c-intrus' ? 'intrus' : 'main';
      open = v === 'c-open' ? [0, 2] : null;
      render();
    },
  };
})();

/* ---------- navigation de la maquette ---------- */
const stage = $('#stage');
let cur = '';
function fit() {
  const s = Math.min(innerWidth / 1366, (innerHeight - 36) / 732);
  stage.style.transform = `scale(${s})`;
  stage.style.left = (innerWidth - 1366 * s) / 2 + 'px';
  stage.style.top = (innerHeight - 36 - 732 * s) / 2 + 'px';
}
addEventListener('resize', fit);
fit();
function setFull(on) {
  stage.classList.toggle('full', !!on);
  $('#fulltoggle').classList.toggle('on', !!on);
  $$('[data-full]').forEach((b) => {
    b.setAttribute('aria-pressed', !!on);
    b.innerHTML = fsIcon(!!on);
  });
}
function show(id) {
  const scr = id[0];
  $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 's-' + scr));
  cur = id;
  ({ a: A, b: B, c: C })[scr].show(id);
  setFull(stage.classList.contains('full'));
  $$('#proto button').forEach((b) => b.classList.toggle('on', b.dataset.nav === id));
  history.replaceState(null, '', '#' + id);
  $$('#dock .stop').forEach((s) => s.classList.toggle('on', s.dataset.dock === 'lecons'));
  const st = $('#dock .stop[data-dock=lecons]');
  if (st) $('#dz').style.top = st.offsetTop - 16 + 'px';
}
function toast(msg) {
  const t = $('#toast');
  t.lastElementChild.textContent = msg;
  void t.offsetWidth;
  t.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('on'), 3400);
}
$('#toast').innerHTML = zs() + '<span></span>';
document.addEventListener('click', (e) => {
  const nav = e.target.closest('[data-nav],[data-go]');
  if (nav) {
    const id = nav.dataset.nav || nav.dataset.go;
    if (/^[abc](-|$)/.test(id)) {
      show(id);
      SFX.play('whoosh');
    }
    return;
  }
  if (e.target.closest('#fulltoggle,[data-full]')) {
    setFull(!stage.classList.contains('full'));
    SFX.play('latch');
    return;
  }
  if (e.target.closest('[data-print]')) {
    toast("Imprime la fiche du chapitre : les tableaux d'aujourd'hui, plats et complets.");
    return;
  }
  const t = e.target.closest('[data-toast]');
  if (t) toast(t.dataset.toast);
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && stage.classList.contains('full')) setFull(false);
});
window.__freeze = (ms) =>
  document.getAnimations().forEach((a) => {
    a.pause();
    a.currentTime = ms;
  });
window.__full = setFull;
window.__show = show;
const h0 = location.hash.slice(1);
show(/^[abc](-[a-z]+)?$/.test(h0) ? h0 : 'a');
