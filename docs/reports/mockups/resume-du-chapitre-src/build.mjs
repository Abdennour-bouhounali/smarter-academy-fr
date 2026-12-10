/**
 * Builds docs/reports/mockups/resume-du-chapitre.html — three propositions for « Résumé du chapitre » (2026-12-10).
 * The hub's look is TAKEN from the accepted mockup accueil-jeu.html (its stylesheet, Zéro, the rail, the scene, the
 * sounds), so the three designs wear exactly what the founder validated; what is new lives in rc.css / rc.body.html /
 * rc.js. The chapter's content is chapter.json: exported from the four lessons' world/knowledge.js, nothing written.
 *   node docs/reports/mockups/resume-du-chapitre-src/build.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const mock = path.resolve(here, '..');
const src = fs.readFileSync(path.join(mock, 'accueil-jeu.html'), 'utf8').split('\n');
const take = (a, b) => src.slice(a - 1, b).join('\n'); // lines a..b of accueil-jeu.html, inclusive
const find = (text, from = 1) => {
  const i = src.findIndex((line, k) => k >= from - 1 && line.includes(text));
  if (i < 0) throw new Error(`not found in accueil-jeu.html: ${text}`);
  return i + 1;
};

const cssFrom = find('<style>') + 1;
const cssTo = find('</style>') - 1;
const defsFrom = find('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>');
const defsTo = find('</defs></svg>', defsFrom);
const bar = find('/* ---------- la barre : une route');
const js = [
  take(find("const INK='#3b6cf6'"), find('/* ---------- données ---------- */') - 1), // drawings, Zéro, the town
  take(find('const N=d=>'), find('(function(){', find('const N=d=>')) - 1), // icons
  take(find('const OX=-112'), find('function spaceScene()') - 1), // the frame, hearts, sky
  take(bar, find('  // la cloche', bar) - 1) + '\n})();', // the rail
  take(find('const tex=(s,d)=>'), find('/* ---------- le contenu réel de « Ligne Express »', find('const tex=(s,d)=>')) - 1), // KaTeX, keys, sounds, Zéro standing
  take(find('function pageScene(road=596)'), find('/* ---------- 15 A. Révision : la tournée', find('function pageScene(road=596)')) - 1),
].join('\n\n');

const mine = (f) => fs.readFileSync(path.join(here, f), 'utf8');

const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Maquette : le résumé du chapitre, trois propositions</title>
<link rel="stylesheet" href="../../../node_modules/katex/dist/katex.min.css">
<script src="../../../node_modules/katex/dist/katex.min.js"></script>
<style>
${take(cssFrom, cssTo)}
/* ================= le résumé du chapitre ================= */
${mine('rc.css')}
</style>
</head>
<body>
${mine('rc.body.html')}
${take(defsFrom, defsTo)}
<div id="viewport"><div id="stage">
<section class="screen" id="s-a"></section>
<section class="screen" id="s-b"></section>
<section class="screen" id="s-c"></section>
<nav id="dock" aria-label="Les rubriques"></nav>
<div id="wipe"></div>
<div id="toast"></div>
</div></div>
<script>
${js}
/* ================= le résumé du chapitre ================= */
const CHAP=${mine('chapter.json')};
${mine('rc.js')}
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(mock, 'resume-du-chapitre.html'), html);
console.log('written', path.join(mock, 'resume-du-chapitre.html'), html.length);
