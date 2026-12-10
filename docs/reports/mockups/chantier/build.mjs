/**
 * Builds the standalone pages of « Le chantier des dalles » (no network: everything is inlined):
 *   ../chantier.html            the unit's home — the five lessons and what the browser remembers of each
 *   ../chantier-lecon-N.html    one page per lesson file `lN.js` found in this folder
 * Run from the repository root:  node docs/reports/mockups/chantier/build.mjs [1 2 3 4 5]   (it can be run again;
 * with numbers it builds those lessons only; a lesson that fails to build does not stop the others)
 */
import { build } from 'esbuild';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, 'style.css'), 'utf8');
const only = process.argv.slice(2).filter((a) => /^[1-5]$/.test(a)).map(Number);
const LESSONS = [
  { n: 1, id: 'l1', title: 'L’opposé d’une expression', sub: 'et le moins devant une parenthèse' },
  { n: 2, id: 'l2', title: 'Développer un produit de deux sommes', sub: 'la double distributivité' },
  { n: 3, id: 'l3', title: 'Factoriser une différence de deux carrés', sub: 'et les carrés d’une somme, d’une différence' },
  { n: 4, id: 'l4', title: 'Prouver avec des lettres', sub: 'les programmes de calcul' },
  { n: 5, id: 'l5', title: 'Vers le brevet', sub: 'toute l’unité, vite : quatre écrans, deux exercices, un quiz, le coffre' },
];
const page = (title, body) => `<!doctype html>
<!-- « Vers le brevet » / « Bilan » (a chapter's last lesson), shown in this page, was deleted 2026-12-10 by the founder: history. -->
<html lang="fr" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>${css}</style>
</head>
<body>
${body}
</body>
</html>
`;

for (const L of LESSONS) {
  const entry = join(here, `${L.id}.js`);
  if (!existsSync(entry)) { console.log(`leçon ${L.n}: pas encore de fichier ${L.id}.js`); continue; }
  if (only.length && !only.includes(L.n)) continue;
  try {
    const out = await build({ entryPoints: [entry], bundle: true, format: 'iife', minify: false, write: false, logLevel: 'warning', target: 'es2022' });
    const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
    const html = page(`Leçon ${L.n} · ${L.title}`, `<script>${js}</script>`);
    writeFileSync(join(here, '..', `chantier-lecon-${L.n}.html`), html);
    console.log(`chantier-lecon-${L.n}.html`, Math.round(html.length / 1024) + ' KB');
  } catch (e) { console.log(`leçon ${L.n}: ÉCHEC du build — ${String(e.message).split('\n').slice(0, 6).join(' | ')}`); process.exitCode = 1; }
}

// —— the unit's home ——
const built = LESSONS.map((L) => ({ ...L, ok: existsSync(join(here, `${L.id}.js`)) }));
const home = page('Le chantier des dalles — Développer et factoriser', `<div class="app" style="grid-template-rows:auto 1fr;gap:18px;padding:26px 40px">
  <div style="text-align:center"><h1 style="margin:0;font-size:2.2rem">Le chantier des dalles</h1>
    <p style="margin:6px 0 0;color:var(--soft);font-size:1.1rem">3e · Développer et factoriser · cinq leçons à jouer avec les mains</p></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;align-content:start">
    ${built.map((L) => `<a class="card" id="c${L.id}" href="${L.ok ? `chantier-lecon-${L.n}.html` : '#'}" style="text-decoration:none;color:inherit;padding:20px 22px;gap:6px;${L.ok ? '' : 'opacity:.4;pointer-events:none'}">
      <div style="display:flex;gap:14px;align-items:center"><div style="width:58px;height:58px;border-radius:50%;background:var(--sq);display:flex;align-items:center;justify-content:center;font-size:1.6rem;font-weight:800;color:#fff">${L.n}</div>
      <div style="flex:1"><h2 style="font-size:1.25rem">${L.title}</h2><p>${L.sub}</p></div></div>
      <div class="chips" style="margin-top:6px"><span id="s${L.id}">★ 0</span><span id="k${L.id}">🗝 0</span><span id="g${L.id}">💎 0</span><span id="d${L.id}">${L.ok ? 'à jouer' : 'bientôt'}</span></div></a>`).join('\n    ')}
  </div>
</div>
<script>
// what this browser remembers of each lesson (kept by the lesson pages in localStorage)
${JSON.stringify(built.map((L) => L.id))}.forEach((id) => {
  let s = {}; try { s = JSON.parse(localStorage.getItem('chantier:' + id) || '{}'); } catch { /* nothing kept */ }
  const stars = Object.values(s.stars || {}), n = stars.reduce((t, v) => t + v, 0);
  document.getElementById('s' + id).textContent = '★ ' + n;
  document.getElementById('g' + id).textContent = '💎 ' + Object.keys(s.gems || {}).length;
  document.getElementById('k' + id).textContent = stars.length ? stars.length + ' étape' + (stars.length > 1 ? 's' : '') + ' réussie' + (stars.length > 1 ? 's' : '') : 'pas commencée';
  if (stars.length) document.getElementById('d' + id).textContent = 'en cours';
});
</script>`);
writeFileSync(join(here, '..', 'chantier.html'), home);
console.log('chantier.html', Math.round(home.length / 1024) + ' KB');
