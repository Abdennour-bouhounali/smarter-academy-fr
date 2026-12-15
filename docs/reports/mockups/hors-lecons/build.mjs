/**
 * THE PAGES OUTSIDE THE LESSONS, THREE CANDIDATES (owner, 2026-12-15): today's look is close to a game, which not
 * everyone prefers. On a scale where 0 is today's hub and 1 is « not a game at all », this writes three static pages:
 * candidat-0.40.html, candidat-0.50.html, candidat-0.65.html — each with the same five screens (opening, today,
 * lessons of the class, a chapter, a lesson's home) and the same real content. The drawings are the hub's own
 * (apps/web/src/features/hub). Run: node docs/reports/mockups/hors-lecons/build.mjs
 */
import { writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const here = new URL('.', import.meta.url);
const hub = new URL('../../../../apps/web/src/features/hub/', here);
async function load(file) {
  const r = await build({ entryPoints: [new URL(file, hub).pathname], bundle: true, format: 'esm', write: false, logLevel: 'error' });
  return import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString('base64')}`);
}
const art = await load('hubArt.js');
const door = await load('doorArt.js');
const { ico, zb, hubDefs } = art;
const zFace = door.zFace;

/* ---------- the content: what the five screenshots show ---------- */
const CH = [
  [1, 'Multiples et diviseurs', 'gears', 'fftt'], [2, 'Développer et factoriser', 'shop', 'tptt'],
  [3, 'Thalès et triangles semblables', 'pyramid', 'tts'], [4, 'Résoudre des équations', 'scale', 'pffp'],
  [5, 'La notion de fonction', 'truck', 'ftt'], [6, 'Puissances et racine carrée', 'flask', 'ptp'],
  [7, 'Trigonométrie', 'trees', 'ttt'], [8, 'Fonctions linéaires et affines', 'city', 'fttt'],
  [9, 'Statistiques et probabilités', 'orchard', 'ttttt'], [10, 'Programmer : blocs, boucles et scripts', 'cubes', 'sss'],
  [11, 'Rotations et homothéties', 'wheel', 'sssss'], [12, 'Vitesses, débits et volumes', 'pool', 'ttt'],
  [13, 'Représenter l’espace', 'cubes', 'sss'],
].map(([n, title, pic, st]) => ({ n, title, pic, st, done: [...st].filter((c) => c === 'f').length, total: st.length, soon: /^s+$/.test(st), started: /[fp]/.test(st) }));
const LE = [
  [1, 'La récolte du rucher', 'Décomposer un nombre en facteurs premiers', 'f'],
  [2, 'L’atelier des nichoirs', 'Trouver le PGCD de deux nombres', 'f'],
  [3, 'La fresque du préau', 'Rendre une fraction irréductible', 'n'],
  [4, 'Le musée des automates', 'Engrenages et rendez-vous : quand deux rythmes se retrouvent', 't'],
].map(([n, story, goal, st]) => ({ n, story, goal, st }));
const WEEK = [['Lundi', 'à rattraper', 'Multiples et diviseurs', 'late'], ['Mercredi', 'demain', 'Résoudre des équations', ''], ['Samedi', 'dans 4 jours', 'Développer et factoriser', '']];
const SCREENS = [['ouverture', 'Ouverture'], ['jour', 'Aujourd’hui'], ['carte', 'Mes leçons'], ['chapitre', 'Chapitre'], ['lecon', 'Leçon']];
const Q = ' ?';

/* ---------- small shared drawings ---------- */
const MARK = `<svg class="mark" viewBox="0 0 200 200" aria-hidden="true"><path d="M159.96,101.91 A60,60 0 1 1 102.09,44.04" fill="none" stroke="#1d3fae" stroke-width="22" stroke-linecap="round"/><polygon points="116.98,72.57 146.43,89.57 146.43,55.57 116.98,38.57" fill="#0b2a6f"/><polygon points="175.87,72.57 146.43,89.57 146.43,55.57 175.87,38.57" fill="#4f46e5"/><polygon points="146.43,21.57 175.87,38.57 146.43,55.57 116.98,38.57" fill="#38bdf8"/></svg>`;
const I = (d) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const NAV = [
  ['jour', 'Aujourd’hui', I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>')],
  ['carte', 'Mes leçons', I('<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5zM12 6v13"/>')],
  ['', 'Je m’entraîne', I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>')],
  ['', 'Moi', I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/>')],
];
const FIG = `<svg class="fig" viewBox="-40 14 240 132" aria-hidden="true"><rect x="0" y="40" width="120" height="80" fill="var(--fig-a)"/><rect x="120" y="40" width="40" height="80" fill="var(--fig-b)"/><rect x="0" y="40" width="160" height="80" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/><path d="M120 40v80" stroke="currentColor" stroke-width="2.5"/><text x="80" y="142" text-anchor="middle">a + b</text><text x="-8" y="86" text-anchor="end">a − b</text></svg>`;
const RULE = 'a<sup>2</sup> − b<sup>2</sup> = (a + b)(a − b)';
const pct = (c) => Math.round((c.done / c.total) * 100);
const cur = CH[0];

/* =====================================================================================================
   0.40 — « Carnet de route ». The journey stays (a road, stops, Zéro), the arcade goes (scenery, block
   shadows, giant buttons, hearts on the bar).
   ===================================================================================================== */
const dots = (st) => `<span class="dots">${[...st].map((c) => `<i class="d-${c}"></i>`).join('')}</span>`;
const A = {
  id: '0.40', pos: 0.4, name: 'Carnet de route', fonts: 'Nunito:wght@500;700;800;900',
  notes: ['Stays from the game: the road, the stops, Zéro and his bubble, the chapter pictures, « Jouer ».',
    'Goes: the landscape (island, sea, trees, town), the thick blue frames with block shadows, the giant buttons, hearts and level on the bar.',
    'The lesson’s « quartier » becomes three doors on one line and the seven lamps as a row.'],
  css: `
  .app{--ink:#16203d;--mut:#55607f;--blue:#3b6cf6;--bt:#2a50c8;--pale:#c9d6ff;--tint:#eef1ff;--sun:#ffd25e;--pink:#e86fa3;--ok:#1f9d6b;--fig-a:#c9d6ff;--fig-b:#ffe08a;
    font-family:'Nunito','Ubuntu',system-ui,sans-serif;color:var(--ink);background:linear-gradient(#e6ebff,#f7f4fb 46%,#fbf7f3);display:grid;grid-template-columns:92px 1fr}
  .rail{display:flex;flex-direction:column;align-items:center;gap:6px;padding:18px 0;background:#ffffffb8;border-right:1.5px solid var(--pale)}
  .rail .mark{width:34px;margin-bottom:14px}
  .rail a{display:grid;justify-items:center;gap:3px;width:76px;padding:10px 0;border-radius:16px;font-size:12px;font-weight:800;color:var(--mut)}
  .rail a .i{width:24px;height:24px}
  .rail a.on{background:#2f5fe8;color:#fff}
  .rail small{font-size:11px;font-weight:700;color:var(--mut);margin-top:auto}
  main{padding:26px 44px 30px;overflow:auto;display:flex;flex-direction:column}
  .mid{margin:auto 0;padding-bottom:4vh}
  h1{font-size:40px;font-weight:900;letter-spacing:-.01em}
  .top{display:flex;align-items:center;gap:16px;margin-bottom:22px}
  .top .sp{margin-left:auto}
  .chip{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border:1.5px solid var(--pale);border-radius:99px;background:#fff;font-weight:800;font-size:15px}
  .chip b{color:var(--bt)}
  .card{background:#fff;border:1.5px solid var(--pale);border-radius:20px;box-shadow:0 3px 0 var(--pale)}
  .btn{display:inline-flex;align-items:center;gap:10px;padding:13px 26px;border-radius:14px;background:#2f5fe8;color:#fff;font-weight:900;font-size:18px;box-shadow:0 3px 0 #2446b8;white-space:nowrap}
  .btn.s{background:#fff;color:var(--ink);border:1.5px solid var(--pale);box-shadow:0 3px 0 var(--pale)}
  .btn.sm{padding:9px 18px;font-size:15px;min-height:40px}
  .link{color:var(--bt);font-weight:800;text-decoration:underline;text-underline-offset:4px}
  .zero{display:flex;align-items:flex-end;gap:6px}
  .zero .hb-zs{width:84px;flex:none}
  .bubble{position:relative;background:#fff;border:1.5px solid var(--pale);border-radius:18px;padding:12px 18px;font-weight:800;font-size:17px;margin-bottom:22px}
  .dots{display:inline-flex;gap:6px}
  .dots i{width:13px;height:13px;border-radius:50%;border:2px solid var(--blue);background:#fff}
  .dots .d-f{background:var(--sun);border-color:#e0a91c}.dots .d-p{background:linear-gradient(90deg,var(--pink) 50%,#fff 50%)}.dots .d-s{border-style:dotted;border-color:#aab3cf}
  /* today */
  .day{display:grid;grid-template-columns:300px 1fr;gap:28px;align-items:start}
  .day .zero{flex-direction:column;align-items:flex-start}.day .zero .hb-zb{width:230px;margin-top:-8px}
  .line{padding:28px 34px}
  .line .eyebrow{font-weight:800;color:var(--bt);font-size:15px;display:flex;justify-content:space-between}
  .line h2{font-size:40px;font-weight:900;margin:6px 0 8px;letter-spacing:-.01em}
  .line p{font-size:19px;color:var(--mut);font-weight:700}
  .acts{display:flex;align-items:center;gap:14px;margin-top:26px}.acts .link{margin-left:auto}
  .stops{display:grid;grid-template-columns:repeat(3,1fr);margin-top:30px;position:relative}
  .stops::before{content:'';position:absolute;left:8%;right:8%;top:11px;border-top:3px dashed var(--pale)}
  .stop{position:relative;text-align:center;font-weight:700;color:var(--mut);font-size:15px}
  .stop::before{content:'';display:block;width:22px;height:22px;margin:0 auto 10px;border-radius:50%;background:#fff;border:3px solid var(--blue);position:relative}
  .stop.late::before{background:var(--sun)}
  .stop b{display:block;color:var(--ink);font-size:17px;font-weight:900}.stop em{font-style:normal;color:var(--bt);font-weight:800}
  .stop.late em{color:#7a4d00}
  .under{display:flex;align-items:center;gap:18px;padding:18px 24px;margin-top:20px}
  .under div{font-weight:700;color:var(--mut)}.under b{display:block;color:var(--ink);font-size:19px;font-weight:900}.under .btn{margin-left:auto}
  /* the route of the class */
  .search{flex:0 1 340px;padding:10px 18px;border:1.5px solid var(--pale);border-radius:99px;background:#fff;color:var(--mut);font-weight:700}
  .route{max-width:1280px;margin:0 auto}
  .row{position:relative;display:flex;justify-content:space-around;height:206px}
  .row::before{content:'';position:absolute;left:4%;right:4%;top:44px;border-top:10px solid #dfe5fb;border-radius:9px}
  .row.rev{flex-direction:row-reverse}
  .row.turn-r::after,.row.turn-l::after{content:'';position:absolute;top:44px;height:206px;width:60px;border:10px solid #dfe5fb;box-sizing:border-box}
  .row.turn-r::after{right:calc(4% - 50px);border-left:0;border-radius:0 60px 60px 0}
  .row.turn-l::after{left:calc(4% - 50px);border-right:0;border-radius:60px 0 0 60px}
  .st{position:relative;z-index:1;width:190px;text-align:center}
  .st .pic{position:relative;width:92px;height:92px;margin:0 auto 8px;border-radius:50%;overflow:hidden;border:3px solid var(--blue);background:#fff}
  .st .pic svg{width:100%;height:100%;display:block}
  .st .n{position:absolute;z-index:2;left:42px;top:-6px;width:28px;height:28px;border-radius:50%;background:var(--blue);color:#fff;font-weight:900;font-size:14px;display:grid;place-items:center;border:2px solid #fff}
  .st b{display:block;font-size:16px;font-weight:900;line-height:1.15;margin-bottom:6px;text-wrap:balance}
  .st.soon{opacity:.55}.st.soon .pic{border-color:#aab3cf;filter:saturate(.3)}.st.soon .n{background:#8e98b8}
  .st .tag{font-size:12px;font-weight:800;color:var(--mut)}
  .st .go{position:absolute;z-index:3;left:150px;top:-26px;white-space:nowrap}
  .st .hb-zb{position:absolute;z-index:2;width:84px;left:150px;top:16px}
  .legend{display:flex;gap:18px;justify-content:flex-end;font-weight:700;color:var(--mut);font-size:14px;margin-top:6px}
  .legend span{display:inline-flex;align-items:center;gap:6px}
  /* a chapter */
  .les{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;position:relative;margin-top:44px}
  .les::before{content:'';position:absolute;left:8%;right:8%;top:-22px;border-top:3px dashed var(--pale)}
  .le{position:relative;min-height:250px;justify-content:center;padding:26px 20px 24px;text-align:center;display:flex;flex-direction:column;gap:6px;align-items:center}
  .le::before{content:attr(data-n);position:absolute;top:-38px;left:50%;margin-left:-17px;width:34px;height:34px;border-radius:50%;background:#fff;border:3px solid var(--blue);font-weight:900;display:grid;place-items:center;box-sizing:border-box}
  .le.f::before{background:var(--sun)}
  .le b{font-size:25px;font-weight:900;line-height:1.1;text-wrap:balance}.le p{color:var(--mut);font-weight:700;font-size:17px;text-wrap:balance;margin-bottom:10px}
  .le .state{font-weight:800;color:var(--ok)}.le.n{border-color:var(--blue);box-shadow:0 3px 0 var(--blue)}
  .chz{margin-top:40px;border-bottom:5px dashed #cdd7fb;padding-left:8%}.chz .hb-zb{width:150px;margin-bottom:-6px}
  /* a lesson's home */
  .lh{display:grid;grid-template-columns:1fr;gap:22px;max-width:1180px;width:100%;margin:auto;padding-bottom:5vh}
  .play{display:flex;align-items:center;gap:26px;padding:24px 30px}
  .play .btn{font-size:24px;padding:18px 36px}
  .lamps{display:flex;align-items:center;gap:9px;font-weight:800}
  .lamps i{width:18px;height:18px;border-radius:50%;background:var(--sun);border:2px solid #e0a91c}
  .doors{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
  .door{padding:18px;display:flex;flex-direction:column;gap:12px}
  .door .pv{height:150px;font-size:18px;border-radius:12px;background:var(--tint);border:1.5px solid var(--pale);display:grid;place-items:center;font-weight:800;padding:10px;text-align:center;overflow:hidden}
  .door .pv small{display:block;font-size:12px;color:var(--mut)} .door .pv.l{place-items:start;text-align:left;font-size:15px;line-height:1.5}
  .door h3{font-size:24px;font-weight:900;display:flex;align-items:center;gap:10px}.door h3::before{content:'';width:14px;height:14px;border-radius:50%;background:var(--c)}
  .door p{font-weight:800}.door p span{display:block;color:var(--mut);font-weight:700}
  /* opening */
  .open{grid-column:1/-1;display:grid;grid-template-rows:auto 1fr auto;padding:26px 44px}
  .open .brand{display:flex;align-items:center;gap:12px;font-weight:800;font-size:20px}.open .brand .mark{width:44px}
  .open .mid{display:flex;align-items:center;justify-content:center;gap:80px}
  .open .fig{width:380px}.open .fig text{font-size:17px;font-weight:800;font-style:italic;fill:currentColor}
  .open h1{font-size:88px;line-height:1.02}
  .open ol{display:flex;gap:26px;list-style:none;font-weight:800;font-size:21px;margin-top:26px}
  .open .rule{color:var(--bt);font-weight:800;font-size:32px;margin-top:14px}.open sup{font-size:.6em}
  .open .foot{position:relative;height:130px;border-bottom:6px dashed #b9c6f8;text-align:center;font-weight:700;color:var(--mut);font-size:18px}
  .open .foot .hb-zb{position:absolute;width:140px;left:62%;bottom:-8px}`,
  rail: (on) => `<nav class="rail">${MARK}${NAV.map(([go, l, i]) => `<a ${go ? `data-go="${go}"` : ''} class="${go === on ? 'on' : ''}">${i}${l}</a>`).join('')}<small>Niv. 1 · ♥ 3</small></nav>`,
  ouverture: () => `<div class="open"><div class="brand">${MARK}Smarter Academy</div>
    <div class="mid">${FIG}<div><h1>Les maths,<br>ça se vit.</h1><ol><li>On découpe</li><li>On déplace</li><li>On construit</li><li>On trouve la règle</li></ol><p class="rule">${RULE}</p></div></div>
    <div class="foot">Personne n’est nul en maths.${zb()}</div></div>`,
  jour: () => `${A.rail('jour')}<main><div class="top"><h1>Salut Lucas !</h1><span class="chip">3e A · Julien Moreau</span><span class="chip sp">Contrôle demain${Q} <b>15 minutes ›</b></span></div>
    <div class="day mid" style="width:100%"><div class="zero"><div class="bubble">Lundi a sauté. On la rattrape${Q}</div>${zb()}</div>
    <div><section class="card line"><div class="eyebrow"><span>Ta ligne, aujourd’hui</span><span>0 séance sur 3</span></div><h2>Lundi a sauté. Pas grave.</h2><p>On la fait maintenant, ou on la décale${Q} Le plan se range tout seul.</p>
      <div class="acts"><a class="btn">Maintenant, 15 min ▶</a><a class="btn s">Plutôt jeudi</a><a class="link">Voir ton plan ›</a></div>
      <div class="stops">${WEEK.map(([d, w, c, k]) => `<div class="stop ${k}"><b>${d}</b>${c}<br><em>${w}</em></div>`).join('')}</div></section>
      <section class="card under"><div>Ta leçon en cours<b>Le cadre extensible</b></div><a class="btn s">Continuer ▶</a></section></div></div></main>`,
  carte: () => {
    const st = (c) => `<a class="st ${c.soon ? 'soon' : ''}" ${c.n === 1 ? 'data-go="chapitre"' : ''}><span class="n">${c.n}</span><div class="pic">${ico(c.pic)}</div>${c.n === 1 ? `<span class="btn sm go" data-go="lecon">▶ Continuer</span>${zb()}` : ''}<b>${c.title}</b>${c.soon ? '<span class="tag">Bientôt</span>' : dots(c.st)}</a>`;
    return `${A.rail('carte')}<main><div class="top"><h1>3e</h1><span class="search">Chercher une leçon</span><span class="chip sp">Autres classes ›</span></div>
    <div class="route mid" style="width:100%"><div class="row turn-r">${CH.slice(0, 5).map(st).join('')}</div><div class="row rev turn-l">${CH.slice(5, 9).map(st).join('')}</div><div class="row">${CH.slice(9).map(st).join('')}</div>
    <div class="legend"><span>${dots('f')} finie</span><span>${dots('p')} en cours</span><span>${dots('t')} à jouer</span><span>${dots('s')} bientôt</span></div></div></main>`;
  },
  chapitre: () => `${A.rail('carte')}<main><div class="top"><a class="chip" data-go="carte">‹ La carte de 3e</a><h1>${cur.title}</h1><span class="chip sp">2 leçons finies sur 4</span><span class="chip">Résumé du chapitre</span></div>
    <div class="mid"><div class="les">${LE.map((l) => `<a class="card le ${l.st}" data-n="${l.n}" ${l.n === 1 ? 'data-go="lecon"' : ''}><b>${l.story}</b><p>${l.goal}</p>${l.st === 'f' ? '<span class="state">Finie ✓</span>' : l.st === 'n' ? '<span class="btn sm">Jouer</span>' : '<span class="state" style="color:var(--mut)">À jouer</span>'}</a>`).join('')}</div>
    <div class="zero chz">${zb()}<div class="bubble">On commence par « La fresque du préau »${Q}</div></div></div></main>`,
  lecon: () => `${A.rail('carte')}<main><div class="top"><a class="chip" data-go="chapitre">‹ ${cur.title}</a><h1>${LE[0].story}</h1><span class="chip sp">Ce que tu sauras faire</span></div>
    <div class="lh"><section class="card play"><a class="btn">▶ Rejouer la leçon</a><div><p style="font-weight:800;font-size:19px">${LE[0].goal}</p><div class="lamps" style="margin-top:8px">${'<i></i>'.repeat(7)} Leçon finie · 7 étapes</div></div><div class="zero" style="margin-left:auto">${zFace()}<div class="bubble">On la rejoue${Q}</div></div></section>
    <div class="doors">
      <section class="card door" style="--c:#19a3a8"><div class="pv"><div><small>La règle · Savoir quand un nombre est premier</small>11 × 11 = 121 &gt; 109</div></div><h3>Révision</h3><p>16 cartes, 4 arrêts<span>Tu les retournes, tu les tries</span></p></section>
      <section class="card door" style="--c:#1f9d6b"><div class="pv"><div><small>L’atelier des premiers</small>${ico('gears').replace('<svg', '<svg style="width:64px;border-radius:12px;margin-top:6px"')}</div></div><h3>Mon labo</h3><p>1 atelier pour cette leçon<span>Rien n’est noté : essaie tout</span></p></section>
      <section class="card door" style="--c:#6d5bf0"><div class="pv l"><div><small>Comme au brevet</small>3) Le professeur peut-il faire ses paquets${Q}<br><span style="color:var(--bt)">1) 11 × 11 = 121 &lt; 157 et 13 × 13 = …</span></div></div><h3>Espace brevet</h3><p>Niveau 1 sur 5<span>Des sujets comme au brevet</span></p></section>
    </div></div></main>`,
};

/* =====================================================================================================
   0.50 — « Studio ». A learning application: no road, no scenery; Zéro is a small companion with one line.
   ===================================================================================================== */
const bar = (p) => `<span class="bar"><i style="width:${p}%"></i></span>`;
const B = {
  id: '0.50', pos: 0.5, name: 'Studio', fonts: 'Plus+Jakarta+Sans:wght@400;500;600;700;800',
  notes: ['Stays: Zéro as a small companion who says one line, the chapter pictures as small tiles, the warm tone of the texts.',
    'Goes: the road and every landscape, stars and lamps (progress bars instead), hearts and level (they live in « Moi »), speech bubbles.',
    'Words move one step: « Jouer » → « Commencer », « Rejouer la leçon » → « Refaire la leçon ».'],
  css: `
  .app{--ink:#16203d;--mut:#606b85;--blue:#2f5fe8;--line:#e2e7f3;--bg:#f3f5fb;--ok:#187f57;--okbg:#e3f5ec;--warn:#8a5a00;--warnbg:#fdf0cf;--fig-a:#d5defc;--fig-b:#ffe08a;
    font-family:'Plus Jakarta Sans','Ubuntu',system-ui,sans-serif;color:var(--ink);background:var(--bg);display:grid;grid-template-columns:236px 1fr;font-size:15px}
  .side{background:#fff;border-right:1px solid var(--line);padding:22px 14px;display:flex;flex-direction:column;gap:4px}
  .side .brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:16px;padding:0 10px 20px}.side .mark{width:30px}
  .side a{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:10px;font-weight:600;color:var(--mut)}
  .side a .i{width:20px;height:20px}.side a.on{background:#e9eefd;color:var(--blue);font-weight:700}
  .side .who{margin-top:auto;display:flex;align-items:center;gap:10px;padding:12px;border-top:1px solid var(--line);font-weight:700}
  .side .who i{width:34px;height:34px;border-radius:50%;background:var(--blue);color:#fff;display:grid;place-items:center;font-style:normal}
  .side .who small{display:block;font-weight:500;color:var(--mut)}
  main{padding:34px 48px 40px;overflow:auto}main>.in{max-width:1120px;margin:0 auto}
  h1{font-size:30px;font-weight:800;letter-spacing:-.02em}
  .sub{color:var(--mut);margin-top:4px;font-weight:500}
  .head{display:flex;align-items:flex-end;gap:16px;margin-bottom:24px}.head .sp{margin-left:auto}
  .crumb{color:var(--mut);font-weight:600;font-size:14px;margin-bottom:10px;display:block}
  .card{background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 1px 2px rgba(22,32,61,.05)}
  .btn{display:inline-flex;align-items:center;gap:8px;white-space:nowrap;padding:11px 20px;border-radius:10px;background:var(--blue);color:#fff;font-weight:700;font-size:15px}
  .btn.s{background:#fff;color:var(--ink);border:1px solid #b9c2d8}.btn.sm{padding:9px 14px;font-size:14px;min-height:40px}
  .link{color:var(--blue);font-weight:700;display:inline-block;padding:9px 0}
  .pill{display:inline-block;padding:3px 10px;border-radius:99px;font-size:12.5px;font-weight:700;background:#eef1f8;color:var(--mut)}
  .pill.ok{background:var(--okbg);color:var(--ok)}.pill.warn{background:var(--warnbg);color:var(--warn)}.pill.b{background:#e9eefd;color:var(--blue)}
  .bar{display:block;height:6px;border-radius:9px;background:#e6eaf5;overflow:hidden}.bar i{display:block;height:100%;background:var(--blue);border-radius:9px}
  .zline{display:flex;align-items:center;gap:12px;font-weight:600;margin-bottom:18px}
  .zline .hb-zs{width:44px;flex:none;background:#e9eefd;border-radius:50%}
  .zline small{display:block;color:var(--mut);font-weight:600;font-size:12.5px}
  .cols{display:grid;grid-template-columns:1fr 330px;gap:22px;align-items:start}
  .sess{padding:26px 28px}.sess h2{font-size:24px;font-weight:800;letter-spacing:-.01em;margin:10px 0 6px}.sess p{color:var(--mut)}
  .sess .acts{display:flex;align-items:center;gap:12px;margin-top:22px}.sess .acts .link{margin-left:auto}
  .wk{margin-top:22px;padding:8px 24px 12px}.wk h3,.sidec h3{font-size:15px;font-weight:800;padding:14px 0 6px;display:flex;justify-content:space-between;align-items:center}
  .wk h3 span{font-weight:600;color:var(--mut);font-size:13.5px}
  .wk .r{display:grid;grid-template-columns:110px 1fr auto;gap:12px;align-items:center;padding:13px 0;border-top:1px solid var(--line)}.wk .r b{font-weight:700}
  .sidec{padding:6px 22px 20px;margin-bottom:18px}.sidec p{color:var(--mut);margin:2px 0 12px}.sidec .bar{margin:10px 0 16px}.sidec strong{font-size:17px}
  .tools{display:flex;gap:12px;align-items:center}.search{flex:0 0 280px;padding:10px 14px;border:1px solid #cfd6e6;border-radius:10px;background:#fff;color:var(--mut)}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
  .ch{padding:16px;display:flex;flex-direction:column;gap:10px}
  .ch .t{display:flex;gap:12px;align-items:center}.ch .pic{width:52px;height:52px;border-radius:12px;overflow:hidden;flex:none}.ch .pic svg{width:100%;height:100%;display:block}
  .ch small{color:var(--mut);font-weight:600}.ch b{display:block;font-weight:700;font-size:15.5px;line-height:1.25}
  .ch .m{display:flex;justify-content:space-between;align-items:center;color:var(--mut);font-weight:600;font-size:13.5px;margin-top:auto}
  .ch.soon{background:transparent;box-shadow:none;border-style:dashed}.ch.soon .pic{filter:grayscale(1);opacity:.5}.ch.soon b{color:var(--mut)}
  .ch.cur{border-color:var(--blue);box-shadow:0 0 0 3px #e3eafd}
  a.ch:not(.soon),.list a.r{transition:border-color .15s ease-out,background-color .15s ease-out}a.ch:not(.soon):hover{border-color:#9db0ee}.list a.r:hover{background:#f8f9fd}
  .list .r{display:grid;grid-template-columns:44px 1fr auto 130px;gap:16px;align-items:center;padding:18px 24px;border-top:1px solid var(--line)}.list .r:first-child{border-top:0}
  .list .n{width:36px;height:36px;border-radius:10px;background:#eef1f8;display:grid;place-items:center;font-weight:800;color:var(--mut)}
  .list .r.f .n{background:var(--okbg);color:var(--ok)}.list .r b{font-weight:700;font-size:16.5px}.list .r p{color:var(--mut)}.list .r .btn{justify-self:end}
  .hero{padding:26px 28px;display:flex;align-items:center;gap:24px;margin-bottom:20px}.hero .steps{flex:1}
  .segs{display:flex;gap:5px;margin-top:10px}.segs i{flex:1;height:8px;border-radius:9px;background:var(--blue)}
  .three{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
  .tile{padding:18px;display:flex;flex-direction:column;gap:8px}.tile .pv{height:96px;border-radius:10px;background:var(--bg);display:grid;place-items:center;text-align:center;font-weight:700;padding:10px;margin-bottom:6px;font-size:14px}
  .tile .pv small{display:block;color:var(--mut);font-weight:600;font-size:12px}.tile .pv.l{place-items:start;text-align:left;font-weight:600;line-height:1.5}
  .tile h3{font-size:17px;font-weight:800}.tile p{color:var(--mut)}.tile .link{margin-top:6px}
  .open{grid-column:1/-1;background:#fff;display:grid;place-items:center}
  .open .box{display:flex;align-items:center;gap:72px}.open .fig{width:300px;color:var(--ink)}.open .fig text{font-size:15px;font-weight:700;fill:currentColor}
  .open .brand{display:flex;align-items:center;gap:10px;font-weight:800;margin-bottom:26px}.open .mark{width:34px}
  .open h1{font-size:60px;line-height:1.04}.open p{font-size:19px;color:var(--mut);margin-top:16px;max-width:420px}
  .open .rule{color:var(--blue);font-weight:700;font-size:22px}.open sup{font-size:.6em}
  .open .load{height:4px;width:220px;border-radius:9px;background:#e6eaf5;margin-top:30px;overflow:hidden}.open .load i{display:block;width:45%;height:100%;background:var(--blue)}`,
  side: (on) => `<nav class="side"><div class="brand">${MARK}Smarter Academy</div>${NAV.map(([go, l, i]) => `<a ${go ? `data-go="${go}"` : ''} class="${go === on ? 'on' : ''}">${i}${l}</a>`).join('')}<div class="who"><i>L</i><span>Lucas<small>3e A</small></span></div></nav>`,
  ouverture: () => `<div class="open"><div class="box">${FIG}<div><div class="brand">${MARK}Smarter Academy</div><h1>Les maths,<br>ça se vit.</h1><p>On découpe, on déplace, on construit — et on trouve la règle.</p><p class="rule">${RULE}</p><div class="load"><i></i></div></div></div></div>`,
  jour: () => `${B.side('jour')}<main><div class="in"><div class="head"><div><h1>Salut Lucas</h1><p class="sub">3e A · Julien Moreau</p></div></div>
    <div class="cols"><div>
      <div class="zline">${zFace()}<span><small>Zéro</small>Lundi a sauté. On la rattrape${Q}</span></div>
      <section class="card sess"><span class="pill warn">Séance de lundi à rattraper</span><h2>Multiples et diviseurs</h2><p>15 minutes. Tu peux aussi la décaler : le plan se range tout seul.</p>
        <div class="acts"><a class="btn">Commencer, 15 min</a><a class="btn s">Plutôt jeudi</a><a class="link">Voir ton plan</a></div></section>
      <section class="card wk"><h3>Cette semaine <span>0 séance sur 3</span></h3>${WEEK.map(([d, w, c, k]) => `<div class="r"><b>${d}</b><span>${c}</span><span class="pill ${k ? 'warn' : ''}">${w}</span></div>`).join('')}</section></div>
    <aside><section class="card sidec"><h3>Ta leçon en cours</h3><strong>Le cadre extensible</strong><p>Développer et factoriser</p>${bar(40)}<a class="btn s sm">Continuer</a></section>
      <section class="card sidec"><h3>Contrôle demain${Q}</h3><p>Une révision ciblée de 15 minutes sur le chapitre de ton choix.</p><a class="btn s sm">Préparer le contrôle</a></section></aside></div></div></main>`,
  carte: () => `${B.side('carte')}<main><div class="in"><div class="head"><div><h1>Mes leçons</h1><p class="sub">Programme de 3e · 13 chapitres</p></div><div class="tools sp"><span class="search">Chercher une leçon</span><a class="btn s">Autres classes</a></div></div>
    <div class="grid">${CH.map((c) => `<a class="card ch ${c.soon ? 'soon' : ''} ${c.n === 1 ? 'cur' : ''}" ${c.n === 1 ? 'data-go="chapitre"' : ''}><div class="t"><div class="pic">${ico(c.pic)}</div><div><small>Chapitre ${c.n}</small><b>${c.title}</b></div></div>
      ${c.soon ? '<div class="m"><span class="pill">Bientôt</span></div>' : `${bar(pct(c))}<div class="m"><span>${c.done} sur ${c.total} leçons</span>${c.n === 1 ? '<span class="link">Continuer</span>' : c.started ? '<span class="pill b">En cours</span>' : ''}</div>`}</a>`).join('')}</div></div></main>`,
  chapitre: () => `${B.side('carte')}<main><div class="in"><a class="crumb" data-go="carte">Mes leçons / Chapitre 1</a><div class="head"><div><h1>${cur.title}</h1><p class="sub">2 leçons finies sur 4</p></div><a class="btn s sp">Résumé du chapitre</a></div>
    <div class="zline">${zFace()}<span><small>Zéro</small>On commence par « La fresque du préau »${Q}</span></div>
    <section class="card list">${LE.map((l) => `<a class="r ${l.st}" ${l.n === 1 ? 'data-go="lecon"' : ''}><span class="n">${l.n}</span><div><b>${l.story}</b><p>${l.goal}</p></div>${l.st === 'f' ? '<span class="pill ok">Finie</span><span class="btn s sm">Revoir</span>' : l.st === 'n' ? '<span class="pill b">La suivante</span><span class="btn sm">Commencer</span>' : '<span class="pill">À faire</span><span></span>'}</a>`).join('')}</section></div></main>`,
  lecon: () => `${B.side('carte')}<main><div class="in"><a class="crumb" data-go="chapitre">Mes leçons / ${cur.title} / Leçon 1</a><div class="head"><div><h1>${LE[0].story}</h1><p class="sub">${LE[0].goal}</p></div><a class="btn s sp">Ce que tu sauras faire</a></div>
    <section class="card hero"><a class="btn">Refaire la leçon</a><div class="steps"><b>Leçon finie</b> <span class="sub">· 7 étapes sur 7</span><div class="segs">${'<i></i>'.repeat(7)}</div></div></section>
    <div class="three">
      <section class="card tile"><div class="pv"><div><small>La règle</small>11 × 11 = 121 &gt; 109</div></div><h3>Révision</h3><p>16 cartes, 4 arrêts. Tu les retournes, tu les tries.</p><a class="link">Réviser</a></section>
      <section class="card tile"><div class="pv"><div><small>L’atelier des premiers</small>Essaie, rien n’est noté</div></div><h3>Mon labo</h3><p>1 atelier pour cette leçon.</p><a class="link">Ouvrir l’atelier</a></section>
      <section class="card tile"><div class="pv l"><div><small>Comme au brevet</small>3) Le professeur peut-il faire ses paquets${Q}</div></div><h3>Espace brevet</h3><p>Niveau 1 sur 5. Des sujets comme au brevet.</p><a class="link">S’entraîner</a></section>
    </div></div></main>`,
};

/* =====================================================================================================
   0.65 — « Cahier ». Close to a tool: the year's programme as a table of contents, the week as an agenda.
   The maths name leads, the story name follows; Zéro waits inside the lesson.
   ===================================================================================================== */
const C = {
  id: '0.65', pos: 0.65, name: 'Cahier', fonts: 'Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600',
  notes: ['Stays: the brand blue, the plain friendly sentences, the three doors of a lesson (as three lines).',
    'Goes: Zéro on these pages (he waits inside the lesson), every picture, cards, hearts, level, stars. Tables and lists instead.',
    'The maths name leads (« Décomposer un nombre en facteurs premiers »), the story name follows. Same typefaces as the teacher’s and the parent’s spaces.'],
  css: `
  .app{--ink:#0f1a33;--mut:#5b667d;--blue:#1f47c8;--line:#e3e6ed;--fig-a:#dfe5f7;--fig-b:#c7d2f3;
    font-family:'Inter',system-ui,sans-serif;color:var(--ink);background:#fff;display:grid;grid-template-columns:210px 1fr;font-size:15px;line-height:1.5}
  h1,h2,h3,.brand{font-family:'Space Grotesk','Inter',sans-serif}
  .side{background:#f7f8fa;border-right:1px solid var(--line);padding:24px 0;display:flex;flex-direction:column}
  .side .brand{display:flex;align-items:center;gap:9px;font-weight:700;font-size:15px;white-space:nowrap;padding:0 20px 26px}.side .mark{width:26px}
  .side a{padding:9px 22px;color:var(--mut);font-weight:500;border-left:3px solid transparent}.side a.on{color:var(--ink);font-weight:600;border-left-color:var(--blue);background:#eef0f5}
  .side .who{margin-top:auto;padding:16px 22px 0;border-top:1px solid var(--line);color:var(--mut);font-size:14px}.side .who b{display:block;color:var(--ink)}
  main{padding:44px 56px;overflow:auto}main>.in{max-width:980px}
  .date,.crumb{color:var(--mut);font-size:14px;display:block;margin-bottom:6px}
  h1{font-size:34px;font-weight:600;letter-spacing:-.02em;line-height:1.15}
  .sub{color:var(--mut);margin-top:6px}
  .head{display:flex;align-items:flex-end;gap:16px;margin-bottom:30px;padding-bottom:22px;border-bottom:1px solid var(--line)}.head .sp{margin-left:auto}
  h2{font-size:17px;font-weight:600;margin:34px 0 10px}
  .btn{display:inline-block;padding:10px 16px;border-radius:6px;white-space:nowrap;background:var(--blue);color:#fff;font-weight:600;font-size:14.5px}
  .btn.s{background:#fff;color:var(--ink);border:1px solid #c9cfdb}
  .link{color:var(--blue);font-weight:600;text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px;display:inline-block;padding:10px 0;margin:-10px 0}
  .note{border-left:3px solid var(--blue);padding:4px 0 4px 20px}.note h2{margin:0 0 4px;font-size:21px}.note p{color:var(--mut)}.note .acts{display:flex;gap:10px;align-items:center;margin-top:16px}
  table{width:100%;border-collapse:collapse}th{text-align:left;font-weight:500;color:var(--mut);font-size:13px;padding:8px 12px 8px 0;border-bottom:1px solid var(--ink)}
  td{padding:13px 12px 13px 0;border-bottom:1px solid var(--line);vertical-align:top}td.n{width:44px;color:var(--mut);font-variant-numeric:tabular-nums}td.r,th.r{text-align:right;padding-right:0}
  td b{font-weight:600}td small{display:block;color:var(--mut);font-size:14px}
  .mini{display:inline-block;width:72px;height:3px;background:var(--line);vertical-align:middle;margin-left:10px}.mini i{display:block;height:100%;background:var(--ink)}
  tr.soon td{color:#6b7588}tr:not(.soon):hover td{background:#fafbfd}.late{color:#8a4b00;font-weight:600}
  .two{display:grid;grid-template-columns:1fr 280px;gap:56px}
  aside h2:first-child{margin-top:0}aside p{color:var(--mut);margin-bottom:8px}aside section{padding-bottom:22px;margin-bottom:22px;border-bottom:1px solid var(--line)}
  .tools{display:flex;gap:10px}.search{width:250px;padding:8px 12px;border:1px solid #c9cfdb;border-radius:6px;color:var(--mut)}
  .ex{font-size:14px;color:var(--mut);margin-top:4px}
  .open{grid-column:1/-1;display:grid;place-items:center}.open .box{width:560px}
  .open .brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:17px;margin-bottom:40px}.open .mark{width:30px}
  .open h1{font-size:54px}.open p{color:var(--mut);font-size:18px;margin-top:16px}
  .open .load{height:2px;background:var(--line);margin-top:44px}.open .load i{display:block;width:40%;height:100%;background:var(--blue)}`,
  side: (on) => `<nav class="side"><div class="brand">${MARK}Smarter Academy</div>${NAV.map(([go, l]) => `<a ${go ? `data-go="${go}"` : ''} class="${go === on ? 'on' : ''}">${l === 'Je m’entraîne' ? 'Entraînement' : l === 'Moi' ? 'Mon compte' : l}</a>`).join('')}<div class="who"><b>Lucas</b>3e A · Julien Moreau</div></nav>`,
  ouverture: () => `<div class="open"><div class="box"><div class="brand">${MARK}Smarter Academy</div><h1>Les maths, ça se vit.</h1><p>L’élève découpe, déplace, construit, et trouve la règle avant qu’on la lui donne.</p><div class="load"><i></i></div></div></div>`,
  jour: () => `${C.side('jour')}<main><div class="in"><span class="date">Mardi 15 décembre</span><div class="head"><h1>Aujourd’hui</h1></div>
    <div class="two"><div><div class="note"><h2>La séance de lundi n’a pas été faite.</h2><p>Multiples et diviseurs, 15 minutes. Tu peux la faire maintenant ou la reporter : le plan s’ajuste.</p>
      <div class="acts"><a class="btn">Faire la séance, 15 min</a><a class="btn s">La reporter à jeudi</a></div></div>
      <h2>Cette semaine — 0 séance faite sur 3</h2><table><tr><th>Jour</th><th>Chapitre</th><th class="r">État</th></tr>${WEEK.map(([d, w, c, k]) => `<tr><td><b>${d}</b></td><td>${c}</td><td class="r ${k}">${k ? 'À rattraper' : w[0].toUpperCase() + w.slice(1)}</td></tr>`).join('')}</table>
      <p style="margin-top:14px"><a class="link">Voir tout le plan</a></p></div>
    <aside><section><h2>Leçon en cours</h2><p>Factoriser avec un facteur commun<br><small>Le cadre extensible · étape 3 sur 7</small></p><a class="link">Reprendre</a></section>
      <section><h2>Contrôle demain${Q}</h2><p>Une révision de 15 minutes sur le chapitre choisi.</p><a class="link">Préparer le contrôle</a></section></aside></div></div></main>`,
  carte: () => `${C.side('carte')}<main><div class="in"><div class="head"><div><h1>Programme de 3e</h1><p class="sub">13 chapitres, dans l’ordre de l’année</p></div><div class="tools sp"><span class="search">Chercher une leçon</span><a class="btn s">Autres classes</a></div></div>
    <table><tr><th></th><th>Chapitre</th><th>Leçons finies</th><th class="r"></th></tr>${CH.map((c) => `<tr class="${c.soon ? 'soon' : ''}"><td class="n">${c.n}</td><td><b ${c.n === 1 ? 'data-go="chapitre" style="cursor:pointer"' : ''}>${c.title}</b></td>
      <td>${c.soon ? 'Bientôt' : `${c.done} sur ${c.total}<span class="mini"><i style="width:${pct(c)}%"></i></span>`}</td><td class="r">${c.soon ? '' : `<a class="link" ${c.n === 1 ? 'data-go="chapitre"' : ''}>${c.n === 1 ? 'Continuer' : c.started ? 'Reprendre' : 'Ouvrir'}</a>`}</td></tr>`).join('')}</table></div></main>`,
  chapitre: () => `${C.side('carte')}<main><div class="in"><a class="crumb" data-go="carte">Programme de 3e › Chapitre 1</a><div class="head"><div><h1>${cur.title}</h1><p class="sub">2 leçons finies sur 4 · la suivante : Rendre une fraction irréductible</p></div><a class="btn s sp">Résumé du chapitre</a></div>
    <table><tr><th></th><th>Leçon</th><th>État</th><th class="r"></th></tr>${LE.map((l) => `<tr><td class="n">${l.n}</td><td><b>${l.goal}</b><small>${l.story}</small></td><td>${l.st === 'f' ? 'Finie' : l.st === 'n' ? 'La suivante' : 'À faire'}</td><td class="r">${l.st === 'n' ? '<a class="btn">Ouvrir la leçon</a>' : `<a class="link" ${l.n === 1 ? 'data-go="lecon"' : ''}>${l.st === 'f' ? 'Revoir' : 'Ouvrir'}</a>`}</td></tr>`).join('')}</table></div></main>`,
  lecon: () => `${C.side('carte')}<main><div class="in"><a class="crumb" data-go="chapitre">Programme de 3e › ${cur.title} › Leçon 1</a><div class="head"><div><h1>${LE[0].goal}</h1><p class="sub">${LE[0].story} · leçon finie, 7 étapes sur 7</p></div><a class="btn sp">Reprendre la leçon</a></div>
    <table><tr><th>Autour de la leçon</th><th></th><th class="r"></th></tr>
      <tr><td style="width:190px"><b>Ce que tu sauras faire</b></td><td>Les objectifs de la leçon, en trois lignes.</td><td class="r"><a class="link">Lire</a></td></tr>
      <tr><td><b>Révision</b></td><td>16 cartes en 4 arrêts, à retourner et à trier.<div class="ex">La règle : savoir quand un nombre est premier — 11 × 11 = 121 &gt; 109</div></td><td class="r"><a class="link">Réviser</a></td></tr>
      <tr><td><b>Atelier</b></td><td>L’atelier des premiers. Rien n’est noté.</td><td class="r"><a class="link">Ouvrir</a></td></tr>
      <tr><td><b>Sujets de brevet</b></td><td>Niveau 1 sur 5.<div class="ex">3) Le professeur peut-il faire ses paquets${Q}</div></td><td class="r"><a class="link">S’entraîner</a></td></tr></table></div></main>`,
};


/* =====================================================================================================
   0.30 — « Plateau ». The candidate 0.40 with a place put back under it: hills on the horizon, the class as
   a flat island with a real road, a garland over the chapter, shop awnings on the lesson's doors.
   ===================================================================================================== */
const HILLS = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1366 220" preserveAspectRatio="none"><path d="M0 70Q170 -10 360 44T720 26T1060 38T1366 6V220H0Z" fill="#d8f0e1"/><path d="M0 120Q220 44 470 96T900 80T1366 70V220H0Z" fill="#c4e9d2"/><path d="M0 176Q300 110 640 150T1366 124V220H0Z" fill="#addfc0"/></svg>')}")`;
const G3 = {
  ...A, id: '0.30', pos: 0.3, name: 'Plateau',
  notes: ['Stays: a place under every page (hills, a flat island, a garland, shop awnings), a real road with its dashes, Zéro on his bike on every page, hearts and level on the bar.',
    'Goes: the sea, trees, clouds and town; the isometric quarter; the giant buttons; frames thinner (2 px, shadow 4 px — today 3 px and 7 px).',
    'Same layouts as 0,40: the difference between the two is only how much « place » is drawn.'],
  css: A.css + `
  .app{background:linear-gradient(#dfe6ff,#f6eef6 52%,#fff3ea)}
  main{background:${HILLS} bottom/100% 30% no-repeat}
  .card,.chip,.btn.s,.bubble,.search{border:2px solid #9db4fb}.card,.btn.s{box-shadow:0 4px 0 #9db4fb}
  .btn{box-shadow:0 4px 0 #2446b8;border-radius:16px}
  .rail{background:#fffffff0;border-right:2px solid #9db4fb}
  .rail small{display:grid;gap:6px;font-size:12px}.rail small span{padding:4px 10px;border:2px solid #9db4fb;border-radius:99px;background:#fff;color:var(--ink);font-weight:800}
  .route{background:#dff3e6;border:7px solid #fff6e8;border-radius:70px;padding:30px 6px 0;box-shadow:0 5px 0 #b9c6f8}
  .row::before{border-top:18px solid #cfd5ea;top:38px;background:none}
  .row.turn-r::after,.row.turn-l::after{top:38px;border:18px solid #cfd5ea;border-top-style:solid;width:70px}
  .row.turn-r::after{left:auto;border-left:0}.row.turn-l::after{right:auto;border-right:0}
  .st .pic{width:100px;height:100px;border-width:4px;box-shadow:0 4px 0 #2446b8}.st .n{left:36px}
  .st b{background:#fff;border:2px solid #9db4fb;border-radius:12px;padding:6px 8px;margin-top:10px}
  .legend{padding:0 30px 14px}
  .les::before{left:0;right:0;top:-24px;border-top:3px solid var(--ink);height:14px;background:radial-gradient(circle at 20px 8px,var(--sun) 6px,transparent 7px) 0 0/80px 16px repeat-x,radial-gradient(circle at 60px 8px,var(--pink) 6px,transparent 7px) 0 0/80px 16px repeat-x}
  .chz{border-bottom:14px solid #cfd5ea}
  .door{padding-top:34px;position:relative;overflow:hidden}
  .door::before{content:'';position:absolute;left:0;right:0;top:0;height:18px;background:repeating-linear-gradient(90deg,var(--c) 0 22px,#fff 22px 44px);border-bottom:2px solid #9db4fb}
  .play .hb-zb{width:120px;margin:-14px 0}`,
  rail: (on) => `<nav class="rail">${MARK}${NAV.map(([go, l, i]) => `<a ${go ? `data-go="${go}"` : ''} class="${go === on ? 'on' : ''}">${i}${l}</a>`).join('')}<small><span>♥ 3</span><span>Niv. 1</span></small></nav>`,
};
for (const k of ['jour', 'carte', 'chapitre', 'lecon']) G3[k] = () => A[k]().replace(/<nav class="rail">[\s\S]*?<\/nav>/, G3.rail(k === 'jour' ? 'jour' : 'carte'));
{ const base = G3.lecon; G3.lecon = () => base().replace(`${zFace()}<div class="bubble">On la rejoue`, `${zb()}<div class="bubble">On la rejoue`); }

/* =====================================================================================================
   0.20 — « Jeu adouci ». Today's hub with its own landscapes (the hub's real scenes), and a calmer dress:
   thinner frames, ordinary buttons, less on screen.
   ===================================================================================================== */
const ST = (scene, body) => `<main><svg class="scene" viewBox="0 0 1366 732" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scene}</svg><div class="stage">${body}</div></main>`;
const at = (x, y, w) => `left:${(x / 13.66).toFixed(2)}%;top:${(y / 7.32).toFixed(2)}%${w ? `;width:${(w / 13.66).toFixed(2)}%` : ''}`;
const ROW = [[200, 130], [440, 130], [680, 130], [920, 130], [1160, 130], [1100, 335], [830, 335], [560, 335], [290, 335], [200, 540], [460, 540], [720, 540], [980, 540]];
const ROAD = [[40, 130], ...ROW.slice(0, 5), [1285, 170], [1290, 290], ...ROW.slice(5, 9), [120, 375], [110, 500], ...ROW.slice(9), [1090, 546]];
const HOOK = [0, 340, 683, 1025, 1366];
const WIRE = `<path d="M0 176${HOOK.slice(1).map((x, k) => `Q${(x + HOOK[k]) / 2} 236 ${x} 176`).join('')}" fill="none" stroke="#3b6cf6" stroke-width="4"/>` + HOOK.slice(1).flatMap((x, k) => [0.2, 0.4, 0.6, 0.8].map((u, j) => `<circle cx="${HOOK[k] + (x - HOOK[k]) * u}" cy="${176 + 120 * u * (1 - u) + 12}" r="11" fill="${k < 2 ? ['#ffd25e', '#e86fa3', '#19a3a8'][(k + j) % 3] : '#fff'}" stroke="#3b6cf6" stroke-width="3"/>`)).join('');
const G2 = {
  id: '0.20', pos: 0.2, name: 'Jeu adouci', fonts: 'Nunito:wght@500;700;800;900',
  notes: ['Stays: every landscape of today (hills, island and sea, the street, the lesson’s quarter), Zéro large, the board, hearts and level, « Jouer ».',
    'Goes: the weight. Frames 2.5 px with a 5 px shadow (today 3 px and 7 px), buttons of an ordinary size, plain icons on the bar, no ropes and no previews that slide by themselves.',
    'It is today’s game made quieter, not another product.'],
  css: `
  .app{--ink:#16203d;--mut:#55607f;--blue:#3b6cf6;--bt:#2a50c8;--pale:#c9d6ff;--sun:#ffd25e;--pink:#e86fa3;--ok:#187f57;--fig-a:#c9d6ff;--fig-b:#ffe08a;
    font-family:'Nunito','Ubuntu',system-ui,sans-serif;color:var(--ink);background:#cfd9ff;display:grid;grid-template-columns:96px 1fr}
  .rail{z-index:2;display:flex;flex-direction:column;align-items:center;gap:14px;padding:16px 0;background:linear-gradient(90deg,#fff,#ffffffc0)}
  .rail .mark{width:34px}
  .rail a{display:grid;justify-items:center;gap:5px;font-size:11.5px;font-weight:800;position:relative}
  .rail a i{width:56px;height:56px;border-radius:50%;background:#fff;border:2.5px solid var(--blue);box-shadow:0 4px 0 var(--blue);display:grid;place-items:center;color:var(--blue)}
  .rail a .i{width:26px;height:26px}.rail a span{padding:2px 8px;border:2px solid var(--blue);border-radius:99px;background:#fff}
  .rail a.on i{background:var(--sun)}.rail a.on span{background:var(--blue);color:#fff}
  .rail a em{position:absolute;right:-6px;top:-4px;font-style:normal;font-size:10.5px;padding:1px 6px;border-radius:99px;background:#fff;border:2px solid var(--pink)}
  main{position:relative;overflow:hidden;container-type:size}
  .scene{position:absolute;inset:0;width:100%;height:100%}
  .stage{position:absolute;left:50%;top:50%;width:max(100cqw,calc(100cqh*1.8661));aspect-ratio:1366/732;transform:translate(-50%,-50%);container-type:inline-size}
  .stage>*{position:absolute}.stage{font-size:1.17cqw}
  h1{font-size:2.9em;font-weight:900;text-shadow:0 .06em 0 #fff,0 -.04em 0 #fff,.05em 0 0 #fff,-.05em 0 0 #fff}
  .card,.chip,.bubble{background:#fff;border:2.5px solid var(--blue);border-radius:1.1em;box-shadow:0 .32em 0 var(--blue)}
  .chip{padding:.45em 1em;font-weight:800;border-radius:99px;white-space:nowrap}.chip b{color:var(--bt)}
  .bubble{padding:.7em 1.1em;font-weight:800;font-size:1.1em}
  .btn{display:inline-flex;align-items:center;gap:.5em;padding:.6em 1.4em;border-radius:.9em;background:#2f5fe8;border:2.5px solid var(--bt);box-shadow:0 .3em 0 var(--bt);color:#fff;font-weight:900;font-size:1.25em;white-space:nowrap}
  .btn.s{background:#fff;color:var(--ink);border-color:var(--pale);box-shadow:0 .3em 0 var(--pale)}.btn.sm{font-size:1em;padding:.4em 1em}
  .link{color:var(--bt);font-weight:800;text-decoration:underline;text-underline-offset:.25em}
  .hb-zb{overflow:visible}.dots{display:inline-flex;gap:.35em}
  .dots i{width:.85em;height:.85em;border-radius:50%;border:2px solid var(--blue);background:#fff}
  .dots .d-f{background:var(--sun);border-color:#b98500}.dots .d-p{background:linear-gradient(90deg,var(--pink) 50%,#fff 50%)}.dots .d-s{border-style:dotted;border-color:#8e98b8}
  .board{overflow:hidden}.board header{background:var(--blue);color:#fff;font-weight:900;padding:.6em 1.6em;display:flex;justify-content:space-between;font-size:1.15em}
  .board .in{padding:1.4em 1.8em 1.6em}.board small{color:var(--bt);font-weight:800;font-size:1em}
  .board h2{font-size:2.5em;font-weight:900;margin:.1em 0 .2em}.board p{font-size:1.3em;font-weight:700;color:var(--mut)}
  .board .acts{display:flex;align-items:center;gap:1em;margin-top:1.6em}.board .acts .link{margin-left:auto;font-size:1.1em}
  .wk{display:flex;align-items:center;gap:1em;padding:.8em 1.2em}.wk>b{font-size:1.15em;margin-right:.4em}
  .wk div{flex:1;background:#f1f4ff;border-radius:.7em;padding:.5em .8em;font-weight:700;line-height:1.3}.wk div b{color:var(--bt);font-weight:800}.wk div em{float:right;font-style:normal;font-size:.85em;font-weight:800;color:var(--bt)}
  .wk div.late em{color:#7a4d00;background:#ffe9a8;border-radius:99px;padding:0 .6em}
  .cont{display:flex;align-items:center;gap:1em;padding:.8em 1.2em;font-weight:700;color:var(--mut);line-height:1.3}.cont b{display:block;color:var(--ink);font-size:1.15em}.cont .btn{margin-left:auto}
  .pl{transform:translate(-50%,-50%);text-align:center;width:12.6%}
  .pl .pic{position:relative;width:62%;aspect-ratio:1;margin:0 auto;border-radius:50%;overflow:hidden;border:2.5px solid var(--blue);box-shadow:0 0 0 .3em #fff,0 .5em 0 .3em #aab3d6;background:#fff}
  .pl .pic svg{width:100%;height:100%;display:block}
  .pl .n{position:absolute;left:14%;top:-4%;z-index:2;width:1.9em;height:1.9em;border-radius:50%;background:var(--blue);color:#fff;font-weight:900;display:grid;place-items:center;border:2px solid #fff}
  .pl .lb{display:block;margin-top:.7em;padding:.45em .5em .5em;background:#fff;border:2.5px solid var(--blue);border-radius:.8em;box-shadow:0 .28em 0 var(--blue);font-weight:900;line-height:1.15;text-wrap:balance}
  .pl .lb .dots{display:flex;justify-content:center;margin-top:.4em}
  .pl.soon{opacity:.62}.pl.soon .pic{filter:saturate(.25)}.pl.soon .n{background:#7d87a8}.pl.soon .lb{border-color:#aab3cf;box-shadow:0 .28em 0 #aab3cf;color:var(--mut)}
  .search{background:#fff;border:2.5px solid var(--blue);border-radius:99px;padding:.5em 1.2em;color:var(--mut);font-weight:700;box-shadow:0 .32em 0 var(--blue)}
  .legend{display:grid;grid-template-columns:1fr 1fr;gap:.4em 1.2em;padding:.7em 1em;font-weight:800}.legend span{display:flex;align-items:center;gap:.5em}
  .lv{transform:translateX(-50%);text-align:center;width:19%}
  .lv .pic{width:46%;aspect-ratio:1;margin:0 auto -1.2em;border-radius:50%;overflow:hidden;border:2.5px solid var(--blue);box-shadow:0 0 0 .3em #fff;position:relative;z-index:1}.lv .pic svg{width:100%;height:100%;display:block}
  .lv .card{padding:1.8em 1em 1em;display:grid;gap:.3em;justify-items:center}.lv b{font-size:1.45em;font-weight:900;line-height:1.1;text-wrap:balance}
  .lv p{color:var(--mut);font-weight:700;text-wrap:balance}.lv .ok{color:var(--ok);font-weight:800}
  .dr{padding:.9em}.dr .pv{height:5.4em;border-radius:.7em;background:#f1f4ff;border:2px solid var(--pale);display:grid;place-items:center;text-align:center;font-weight:800;padding:.4em;font-size:.95em;line-height:1.35}
  .dr .pv small{display:block;color:var(--mut);font-size:.82em}.dr h3{font-size:1.5em;font-weight:900;margin:.4em 0 .1em;display:flex;align-items:center;gap:.4em}.dr h3::before{content:'';width:.6em;height:.6em;border-radius:50%;background:var(--c)}
  .dr h3 i{margin-left:auto;width:1.5em;height:1.5em;border-radius:50%;background:#2f5fe8;color:#fff;font-style:normal;display:grid;place-items:center;font-size:.8em}
  .dr p{font-weight:800;line-height:1.3}.dr p span{display:block;color:var(--mut);font-weight:700}
  .lamps{display:flex;align-items:center;gap:.4em;padding:.5em 1em;font-weight:800}.lamps i{width:.95em;height:.95em;border-radius:50%;background:var(--sun);border:2px solid #b98500}
  .zf{display:flex;align-items:center;gap:.4em}.zf .hb-zs{width:5em}
  .open{grid-column:1/-1;display:grid;grid-template-rows:auto 1fr auto;padding:26px 44px;background:linear-gradient(#dfe6ff,#fff0e7 62%,#fff7ee)}
  .open .brand{display:flex;align-items:center;gap:12px;font-weight:800;font-size:20px}.open .brand .mark{width:44px}
  .open .mid{display:flex;align-items:center;justify-content:center;gap:80px}
  .open .fig{width:380px}.open .fig text{font-size:17px;font-weight:800;font-style:italic;fill:currentColor}
  .open h1{font-size:88px;line-height:1.02;text-shadow:none}
  .open ol{display:flex;gap:26px;list-style:none;font-weight:800;font-size:21px;margin-top:26px}
  .open .rule{color:var(--bt);font-weight:800;font-size:32px;margin-top:14px}.open sup{font-size:.6em}
  .open .foot{position:relative;height:130px;border-bottom:6px dashed #9db0f6;text-align:center;font-weight:700;color:var(--mut);font-size:18px}
  .open .foot .hb-zb{position:absolute;width:140px;left:62%;bottom:-8px}`,
  rail: (on) => `<nav class="rail">${MARK}${NAV.map(([go, l, i], k) => `<a ${go ? `data-go="${go}"` : ''} class="${go === on ? 'on' : ''}"><i>${i}</i><span>${l}</span>${k === 2 ? '<em>♥ 3</em>' : k === 3 ? '<em>Niv. 1</em>' : ''}</a>`).join('')}</nav>`,
  ouverture: () => A.ouverture(),
  jour: () => `${G2.rail('jour')}${ST(art.homeBands() + art.homeScene(), `
    <h1 style="${at(150, 26)}">Salut Lucas !</h1><span class="chip" style="${at(470, 40)}">3e A · Julien Moreau</span>
    <span class="chip" style="right:3%;top:5.5%">Contrôle demain${Q} <b>15 minutes ›</b></span>
    <div class="bubble" style="${at(110, 250, 250)}">Lundi a sauté. On la rattrape${Q}</div>
    ${zb('', `style="${at(130, 340, 250)}"`)}
    <section class="card board" style="${at(470, 130, 840)}"><header><span>Ta ligne</span><span>0 séance sur 3</span></header><div class="in"><small>Aujourd’hui</small><h2>Lundi a sauté. Pas grave.</h2><p>On la fait maintenant, ou on la décale${Q} Le plan se range tout seul.</p>
      <div class="acts"><a class="btn">Maintenant, 15 min ▶</a><a class="btn s">Plutôt jeudi</a><a class="link">Voir ton plan ›</a></div></div></section>
    <section class="card wk" style="${at(110, 596, 800)}"><b>Cette semaine</b>${WEEK.map(([d, w, c, k]) => `<div class="${k}"><b>${d}</b><em>${w}</em><br>${c}</div>`).join('')}</section>
    <section class="card cont" style="${at(940, 596, 370)}"><span>Ta leçon en cours<b>Le cadre extensible</b></span><a class="btn s sm">Continuer ▶</a></section>`)}`,
  carte: () => `${G2.rail('carte')}${ST(art.seaBands() + art.mapScene(ROAD, [[330, 250, 1], [760, 255, 1.1], [1010, 480, 1], [430, 480, 1.1], [1230, 440, .9], [90, 300, 1]]), `
    <span class="chip" style="${at(50, 16)}">Île de 3e</span><span class="search" style="${at(560, 14, 300)}">Chercher une leçon</span><span class="chip" style="right:3%;top:2.4%">Autres classes ›</span>
    ${CH.map((c, k) => `<a class="pl ${c.soon ? 'soon' : ''}" style="${at(ROW[k][0], ROW[k][1] + 34)}" ${c.n === 1 ? 'data-go="chapitre"' : ''}><span class="n">${c.n}</span><div class="pic">${ico(c.pic)}</div><span class="lb">${c.title}${c.soon ? '<br><small style="font-weight:700">Bientôt</small>' : dots(c.st)}</span></a>`).join('')}
    ${zb('', `style="${at(250, 52, 110)}"`)}<a class="btn sm" data-go="lecon" style="${at(262, 26)}">▶ Continuer</a>
    <div class="card legend" style="${at(1096, 640, 250)};white-space:nowrap"><span>${dots('f')} finie</span><span>${dots('p')} en cours</span><span>${dots('t')} à jouer</span><span>${dots('s')} bientôt</span></div>`)}`,
  chapitre: () => `${G2.rail('carte')}${ST(art.streetBands() + art.streetScene(21, 34, 1010, 330, 92) + WIRE, `
    <a class="chip" data-go="carte" style="${at(50, 28)}">‹ La carte de 3e</a><h1 style="${at(280, 18)}">${cur.title}</h1>
    <span class="chip" style="right:21%;top:4%">2 leçons finies sur 4</span><span class="chip" style="right:3%;top:4%">Résumé du chapitre</span>
    ${LE.map((l, k) => `<a class="lv ${l.st}" style="${at(250 + k * 290, 236)}" ${l.n === 1 ? 'data-go="lecon"' : ''}><div class="pic">${ico('gears')}</div><div class="card"><b>${l.story}</b><p>${l.goal}</p>${l.st === 'f' ? '<span class="ok">Finie ✓</span>' : l.st === 'n' ? '<span class="btn sm">Jouer</span>' : ''}</div></a>`).join('')}
    ${zb('', `style="${at(230, 520, 190)}"`)}<div class="bubble" style="${at(450, 560)}">On commence par « La fresque du préau »${Q}</div>`)}`,
  lecon: () => `${G2.rail('carte')}${ST(`<g>${door.skyScene(760)}${door.quartierGround()}${door.quartierBuildings(['revision', 'labo', 'entrainement'])}${door.quartierLamps(7, 7, false)}</g>`, `
    <a class="chip" data-go="chapitre" style="${at(50, 28)}">‹ ${cur.title}</a><h1 style="${at(350, 16)}">${LE[0].story}</h1><span class="chip" style="right:3%;top:4%">Ce que tu sauras faire</span>
    <a class="btn" style="${at(683, 96)};transform:translateX(-50%);font-size:1.7em">▶ Rejouer la leçon</a>
    <section class="card dr" style="${at(50, 180, 260)};--c:#19a3a8"><div class="pv"><div><small>La règle · quand un nombre est premier</small>11 × 11 = 121 &gt; 109</div></div><h3>Révision<i>›</i></h3><p>16 cartes, 4 arrêts<span>Tu les retournes, tu les tries</span></p></section>
    <section class="card dr" style="${at(1066, 180, 260)};--c:#187f57"><div class="pv"><div><small>L’atelier des premiers</small>Essaie, rien n’est noté</div></div><h3>Mon labo<i>›</i></h3><p>1 atelier pour cette leçon</p></section>
    <section class="card dr" style="${at(1066, 420, 260)};--c:#6d5bf0"><div class="pv"><div><small>Comme au brevet</small>3) Le professeur peut-il faire ses paquets${Q}</div></div><h3>Espace brevet<i>›</i></h3><p>Niveau 1 sur 5<span>Des sujets comme au brevet</span></p></section>
    <div class="zf" style="${at(50, 450)}">${zFace()}<div class="bubble">On la rejoue${Q}</div></div>
    <div class="card lamps" style="${at(50, 560)}">${'<i></i>'.repeat(7)} Leçon finie · 7 étapes</div>`)}`,
};

/* ---------- three more versions of 0.20 (owner, 2026-12-15: « 0.2 is the best »): the same landscapes and
   layouts, another DRESS each — what frames a panel, what a button is made of, how the bar sits ---------- */
const G2B = { ...G2, id: '0.20-b', name: 'Jeu adouci · Doux', css: G2.css + `
  .card,.chip,.bubble,.search,.pl .lb{border:0;border-radius:1.4em;box-shadow:0 .08em .2em rgba(22,32,61,.08),0 .7em 1.8em rgba(40,60,140,.18)}
  .chip,.search{border-radius:99px}.pl .lb{border-radius:1em}
  .btn{border:0;border-radius:99px;box-shadow:0 .45em 1.1em rgba(47,95,232,.38)}.btn.s{box-shadow:0 .2em .8em rgba(22,32,61,.14)}
  .rail a i{border:0;box-shadow:0 4px 14px rgba(40,60,140,.2)}.rail a span{border:0;background:transparent}.rail a.on i{background:#2f5fe8;color:#fff}.rail a.on span{background:transparent;color:var(--bt)}
  .rail a em{border:0;box-shadow:0 2px 6px rgba(40,60,140,.2)}
  .pl .pic,.lv .pic{border:0;box-shadow:0 0 0 .32em #fff,0 .7em 1.4em rgba(40,60,140,.28)}.pl .n{box-shadow:0 2px 6px rgba(22,32,61,.3)}
  .pl.soon .lb{box-shadow:0 .3em 1em rgba(40,60,140,.1)}
  .board header{background:#fff;color:var(--bt);border-bottom:2px solid #e6ecff}
  .dr .pv{border:0}.dr h3 i{box-shadow:0 .3em .7em rgba(47,95,232,.4)}`,
  notes: ['Same landscapes and layouts as 0,20.', 'The dress: no frame and no block shadow. Panels float on a soft shadow, buttons and chips are pills, the board’s header is white.', 'The quietest of the four; the panels read as paper laid on the scene.'] };
const G2C = { ...G2, id: '0.20-c', name: 'Jeu adouci · Encre', css: G2.css + `
  .app{--line:#16203d}
  .card,.chip,.bubble,.search,.pl .lb{border-color:var(--line);box-shadow:0 .3em 0 var(--line)}
  .btn{background:var(--sun);color:var(--ink);border-color:var(--line);box-shadow:0 .3em 0 var(--line)}
  .btn.s{background:#fff;border-color:var(--line);box-shadow:0 .3em 0 var(--line)}
  .rail a i{border-color:var(--line);box-shadow:0 4px 0 var(--line);color:var(--ink)}.rail a span{border-color:var(--line)}.rail a.on span{background:var(--line)}.rail a em{border-color:var(--line)}
  .pl .pic,.lv .pic{border-color:var(--line)}.pl .n{background:var(--line)}.pl .pic{box-shadow:0 0 0 .3em #fff,0 .5em 0 .3em rgba(22,32,61,.35)}
  .dots i{border-color:var(--line)}.dots .d-f{border-color:var(--line)}.dots .d-s{border-color:#7d87a8}
  .board header{background:var(--sun);color:var(--ink);border-bottom:2.5px solid var(--line)}
  .dr .pv{border-color:var(--line);background:#fff8e2}.dr h3 i{background:var(--line)}
  .lamps i{border-color:var(--line)}.wk div{background:#fff8e2}`,
  notes: ['Same landscapes and layouts as 0,20.', 'The dress: the drawings’ own ink. Frames and shadows in the navy of Zéro’s outline, the main button in sun yellow with navy text, the board’s header yellow.', 'The interface and the drawings become one hand; blue is left to links.'] };
const G2D = { ...G2, id: '0.20-d', name: 'Jeu adouci · Verre clair', css: G2.css + `
  .app{background:#dfe6ff}
  main{grid-column:1/-1;grid-row:1}.rail{grid-column:1;grid-row:1;margin:14px 0 14px 12px;border-radius:30px;padding:14px 0;background:rgba(255,255,255,.62);backdrop-filter:blur(14px) saturate(1.3);border:1.5px solid rgba(255,255,255,.9);box-shadow:0 10px 30px rgba(40,60,140,.16)}
  .scene{overflow:visible;transform:translateX(3.2cqw) scale(.94)}
  .stage{transform:translate(-50%,-50%) translateX(3.2cqw) scale(.94)}
  .card,.chip,.bubble,.search,.pl .lb{background:rgba(255,255,255,.7);backdrop-filter:blur(14px) saturate(1.3);border:1.5px solid rgba(255,255,255,.95);box-shadow:0 .6em 1.6em rgba(40,60,140,.16)}
  .btn{border:0;border-radius:99px;box-shadow:0 .4em 1em rgba(47,95,232,.35)}.btn.s{background:rgba(255,255,255,.85);border:1.5px solid #fff;box-shadow:0 .2em .7em rgba(22,32,61,.1)}
  .rail a i{border:0;background:rgba(255,255,255,.9);box-shadow:0 3px 10px rgba(40,60,140,.16)}.rail a span{border:0;background:transparent;white-space:nowrap;padding:2px 0;font-size:11px}.rail a.on i{background:#2f5fe8;color:#fff}.rail a.on span{background:transparent;color:var(--bt)}.rail a em{border:0;box-shadow:0 2px 6px rgba(40,60,140,.2)}
  .pl .pic,.lv .pic{border:0;box-shadow:0 0 0 .3em rgba(255,255,255,.9),0 .6em 1.3em rgba(40,60,140,.25)}
  .board header{background:transparent;color:var(--bt);border-bottom:1.5px solid rgba(255,255,255,.95)}
  .wk div,.dr .pv{background:rgba(255,255,255,.75);border:0}
  h1{text-shadow:0 .05em .5em rgba(255,255,255,.9)}`,
  notes: ['Same landscapes and layouts as 0,20.', 'The dress: light frosted glass. Panels let the landscape show through, the bar is a floating capsule over the scene, buttons are pills.', 'The landscape takes the whole window, bar included. Text on glass stays navy on a mostly white panel; its contrast must be re-measured on each scene before a build.'] };
for (const V of [G2B, G2C, G2D]) for (const k of ['jour', 'carte', 'chapitre', 'lecon']) V[k] = G2[k];
const ALL = [G2, G2B, G2C, G2D, G3, A, B, C];

/* ---------- the page around a candidate: a bar that is NOT part of the design ---------- */
const page = (T) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Hors leçons — candidat ${T.id.replace('.', ',')} « ${T.name} »</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${T.fonts}&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}html,body{height:100%;overflow:hidden}html{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}a{color:inherit;text-decoration:none}[data-go],.btn,.link{cursor:pointer}
h1,h2,h3,.st b,.ch b{text-wrap:balance}p,td{text-wrap:pretty}.app{font-variant-numeric:tabular-nums}
:focus-visible{outline:3px solid #16203d;outline-offset:3px;border-radius:6px}.mk :focus-visible{outline-color:#ffd25e}
.btn{transition:transform .15s ease-out,filter .15s ease-out}.btn:hover{filter:brightness(1.06)}.btn:active{transform:scale(.96)}
@media (prefers-reduced-motion:reduce){.btn{transition:none}.btn:active{transform:none}}
body{display:grid;grid-template-rows:auto 1fr;background:#0d1530}
.mk{display:flex;align-items:center;gap:18px;padding:8px 16px;font:500 13px/1.3 system-ui,sans-serif;color:#c5cde6;position:relative}
.mk b{color:#fff;font-size:14px}.mk nav{display:flex;gap:4px;margin-left:auto}
.mk button{font:inherit;color:#c5cde6;background:none;border:1px solid #2b3766;border-radius:6px;padding:5px 11px;cursor:pointer}
.mk button[aria-pressed=true]{background:#fff;color:#0d1530;border-color:#fff;font-weight:600}
.mk .scale{position:relative;width:170px;height:2px;background:#3a477c}.mk .scale i{position:absolute;top:-5px;width:12px;height:12px;border-radius:50%;background:#ffd25e;margin-left:-6px}
.mk .scale::before,.mk .scale::after{position:absolute;top:6px;font-size:10.5px;color:#8f9ac0}.mk .scale::before{content:'0 jeu';left:0}.mk .scale::after{content:'1 outil';right:0}
.mk .others a{text-decoration:underline;margin-left:8px}
#notes{position:absolute;z-index:9;right:16px;top:44px;width:430px;background:#fff;color:#16203d;border-radius:10px;padding:16px 20px;box-shadow:0 12px 40px rgba(0,0,0,.35);font-size:13.5px;line-height:1.5}
#notes[hidden]{display:none}#notes li{margin:0 0 8px 16px}
.app{min-height:0;overflow:hidden;border-radius:10px 10px 0 0}.app[hidden]{display:none}
.mark{height:auto;flex:none}svg.i{flex:none}
${T.css}
</style></head><body>
<header class="mk"><b>Candidat ${T.id.replace('.', ',').toUpperCase()} — « ${T.name} »</b><span class="scale"><i style="left:${T.pos * 100}%"></i></span>
<span class="others">Voir aussi${ALL.filter((o) => o !== T).map((o) => `<a href="candidat-${o.id}.html">${o.id.replace('.', ',')}</a>`).join('')}</span>
<nav>${SCREENS.map(([k, l]) => `<button data-tab="${k}">${l}</button>`).join('')}<button id="nb">Notes</button></nav>
<div id="notes" hidden><ul>${T.notes.map((n) => `<li>${n}</li>`).join('')}</ul></div></header>
<svg width="0" height="0" style="position:absolute"><defs>${hubDefs()}</defs></svg>
${SCREENS.map(([k]) => `<div class="app" data-s="${k}" role="region" aria-label="${SCREENS.find((s) => s[0] === k)[1]}" hidden>${T[k]()}</div>`).join('\n')}
<script>
const show=(k)=>{document.querySelectorAll('.app').forEach(a=>a.hidden=a.dataset.s!==k);document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===k));location.hash=k};
document.addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(t)return show(t.dataset.tab);const g=e.target.closest('[data-go]');if(g){e.preventDefault();show(g.dataset.go)}});
document.querySelectorAll('.app a').forEach(a=>{a.tabIndex=0;a.setAttribute('role',a.classList.contains('btn')?'button':'link')});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.app a[data-go]')){e.preventDefault();e.target.click()}});
document.getElementById('nb').onclick=()=>{const n=document.getElementById('notes');n.hidden=!n.hidden};
show(${JSON.stringify(SCREENS.map((s) => s[0]))}.includes(location.hash.slice(1))?location.hash.slice(1):'jour');
</script></body></html>`;

for (const T of ALL) {
  const f = new URL(`candidat-${T.id}.html`, here);
  writeFileSync(f, page(T));
  console.log('written', f.pathname);
}
