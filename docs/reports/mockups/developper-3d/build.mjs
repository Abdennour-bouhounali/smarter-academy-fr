/**
 * Writes `../developper-et-factoriser-3d.html` (three sketches) and `../developper-et-factoriser-3d-jeu.html` (the
 * playable one, `play.js`): each ONE standalone page (three.js and the engine bundled in, no network)
 * showing the unit « Développer et factoriser » as a 3D world, in three sketches. Same method as `../roots-world-3d/`.
 * Run from the repository root:  node docs/reports/mockups/developper-3d/build.mjs   (it can be run again)
 */
import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = await build({
  entryPoints: [join(here, 'scene.js')],
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
  logLevel: 'warning',
});
const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>« Développer et factoriser » — the unit as a 3D world: three sketches</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #102043; color: #1d2a44; font-family: "Segoe UI", Tahoma, Arial, sans-serif; }
  header { padding: 22px 16px 4px; text-align: center; color: #fff; }
  header h1 { margin: 0 0 6px; font-size: 1.8rem; }
  header p { margin: 0 auto; max-width: 62rem; color: #cfe0ff; line-height: 1.6; font-size: 1.05rem; }
  main { max-width: 1200px; margin: 0 auto; padding: 14px 16px 40px; }
  section { background: #fffaf0; border-radius: 18px; padding: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.35); }
  canvas { width: 100%; height: 520px; display: block; border-radius: 14px; background: #bfe3ff; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 10px 0 0; }
  button { font: inherit; font-weight: 800; font-size: 1rem; padding: 8px 14px; border: 0; border-radius: 12px; background: #dbe6ff; color: #12306e; cursor: pointer; }
  button.on { background: #2563eb; color: #fff; }
  button.sm { padding: 6px 12px; }
  .grp { display: inline-flex; align-items: center; gap: 6px; background: #fff; border: 1px solid #e3d9bf; border-radius: 12px; padding: 4px 8px; font-weight: 800; }
  .grp span.v { min-width: 1.6rem; text-align: center; }
  #line { font-size: 1.5rem; font-weight: 800; text-align: center; background: #0f2147; color: #fff; border-radius: 12px; padding: 10px; margin: 10px 0 0; }
  #note { line-height: 1.6; font-size: 1.05rem; margin: 12px 4px 4px; }
  .hint { color: #6a5a36; font-size: .95rem; }
  [hidden] { display: none !important; }
</style>
</head>
<body>
<header>
  <h1>« Développer et factoriser » — the unit as a 3D world</h1>
  <p>Three sketches drawn with the real engine (Zéro, the sky, the isles), to SEE what a 3D world would give for this unit,
  beside the 2D propositions (<code>developper-et-factoriser-form.html</code>). A sketch only: nothing is a lesson yet.
  Drag with the mouse to turn the scene.</p>
</header>
<main>
<section>
  <div class="row" style="margin:0 0 10px">
    <button data-scene="A">1 · Le chantier des dalles</button>
    <button data-scene="B">2 · Le terrain</button>
    <button data-scene="C">3 · Les îles des termes</button>
  </div>
  <canvas id="c3d"></canvas>
  <div id="line"></div>
  <div class="row">
    <span class="grp" data-only="AB">x <button class="sm" id="xm">−</button><span class="v" id="xv"></span><button class="sm" id="xp">+</button></span>
    <span class="grp">a <button class="sm" id="am">−</button><span class="v" id="av"></span><button class="sm" id="ap">+</button></span>
    <span class="grp" data-only="AC">b <button class="sm" id="bm">−</button><span class="v" id="bv"></span><button class="sm" id="bp">+</button></span>
    <span class="grp" data-only="C">ponts <button class="sm" id="nm">−</button><span class="v" id="nv"></span><button class="sm" id="np">+</button></span>
    <button id="flip" data-only="A">Retourner le lot</button>
    <button id="sq" data-only="B">a² − b² : la pelouse et l’étang</button>
    <button id="move" data-only="B">Déplacer la bande</button>
    <button class="sm" id="zin">+ zoom</button><button class="sm" id="zout">− zoom</button>
  </div>
  <p class="hint">x changes the real length of x (the expression stays the same: it holds for any x). Give a or b a negative value to see what each world does with a minus.</p>
  <p id="note"></p>
</section>
</main>
<script>${js}</script>
</body>
</html>
`;
const file = join(here, '..', 'developper-et-factoriser-3d.html');
writeFileSync(file, html);
console.log('developper-et-factoriser-3d.html', Math.round(html.length / 1024) + ' KB');

// —— the playable sketch: « Le chantier des dalles », Zéro as the actor ——
const play = await build({
  entryPoints: [join(here, 'play.js')],
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
  logLevel: 'warning',
});
const playJs = play.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const counter = (i, name) =>
  `<span class="grp">${name} <button class="sm" id="m${i}">−</button><span class="v" id="n${i}"></span><button class="sm" id="p${i}">+</button></span>`;
const playHtml = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>« Le chantier des dalles » — playable sketch with Zéro</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #102043; color: #1d2a44; font-family: "Segoe UI", Tahoma, Arial, sans-serif; }
  header { padding: 8px 16px 0; text-align: center; color: #fff; }
  header h1 { margin: 0; font-size: 1.2rem; }
  header p { margin: 0 auto; max-width: 80rem; color: #cfe0ff; line-height: 1.35; font-size: .9rem; }
  main { max-width: 1280px; margin: 0 auto; padding: 8px 16px 8px; }
  section { background: #fffaf0; border-radius: 18px; padding: 12px; box-shadow: 0 10px 30px rgba(0,0,0,.35); }
  .view { position: relative; }
  canvas { width: 100%; height: 432px; display: block; border-radius: 14px; background: #bfe3ff; }
  .bubble { position: absolute; left: 14px; top: 14px; max-width: 430px; display: flex; gap: 10px; align-items: flex-start;
            background: #ffffffee; border: 3px solid #19b6c9; border-radius: 18px; padding: 10px 14px; box-shadow: 0 6px 18px rgba(0,0,0,.18); }
  .bubble svg { flex: 0 0 54px; }
  .bubble b { display: block; color: #0d7f8d; font-size: .85rem; letter-spacing: .04em; }
  #say { font-size: 1.08rem; line-height: 1.4; font-weight: 600; }
  .keys { position: absolute; right: 14px; top: 14px; background: #0f2147cc; color: #fff; border-radius: 12px; padding: 6px 12px; font-size: .9rem; }
  #line { font-size: 1.45rem; font-weight: 800; text-align: center; background: #0f2147; color: #fff; border-radius: 12px; padding: 9px; margin: 8px 0 0; white-space: pre-wrap; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 9px 0 0; }
  button { font: inherit; font-weight: 800; font-size: 1rem; padding: 8px 14px; border: 0; border-radius: 12px; background: #dbe6ff; color: #12306e; cursor: pointer; }
  button.on { background: #2563eb; color: #fff; }
  button.big { background: #f2b84b; color: #2b1d00; font-size: 1.1rem; padding: 10px 20px; }
  button.flip.on { background: #e0524f; }
  button:disabled { opacity: .45; cursor: default; }
  button.sm { padding: 6px 12px; }
  .grp { display: inline-flex; align-items: center; gap: 6px; background: #fff; border: 1px solid #e3d9bf; border-radius: 12px; padding: 4px 8px; font-weight: 800; }
  .grp .v { min-width: 1.8rem; text-align: center; font-size: 1.15rem; }
  .sep { flex: 1; }
  [hidden] { display: none !important; }
</style>
</head>
<body>
<header>
  <h1>« Le chantier des dalles » — playable sketch</h1>
  <p>A sketch to play, not a lesson: Zéro carries and lays what you order, and the terrace answers. His chest screen shows how many slabs are still wrong. Arrow keys fly Zéro; drag turns the scene.</p>
</header>
<main>
<section>
  <div class="row" style="margin:0 0 8px">
    <button data-mission="1">Mission 1 · La commande</button>
    <button data-mission="2">Mission 2 · Le bon de retour</button>
    <span class="sep"></span>
    <button id="next">Autre commande</button>
    <button id="xc"><span id="xv"></span> — changer</button>
  </div>
  <div class="view">
    <canvas id="c3d"></canvas>
    <div class="bubble">
      <svg viewBox="0 0 54 60" width="54" height="60" aria-hidden="true">
        <line x1="27" y1="3" x2="27" y2="10" stroke="#1c2540" stroke-width="2"/><circle cx="27" cy="3" r="3" fill="#ffd34d"/>
        <rect x="11" y="9" width="32" height="20" rx="9" fill="#f3f6fb" stroke="#1c2540" stroke-width="2"/>
        <rect x="15" y="13" width="24" height="12" rx="5" fill="#1c2540"/><circle cx="22" cy="19" r="3" fill="#7dfcff"/><circle cx="32" cy="19" r="3" fill="#7dfcff"/>
        <ellipse cx="27" cy="43" rx="17" ry="15" fill="#f3f6fb" stroke="#1c2540" stroke-width="2"/>
        <rect x="18" y="35" width="18" height="13" rx="3" fill="#06202b"/><text x="27" y="46" font-size="11" font-weight="800" fill="#7dfcff" text-anchor="middle" font-family="Arial">0</text>
        <path d="M11 50h32" stroke="#19b6c9" stroke-width="4" stroke-linecap="round"/>
      </svg>
      <div><b>ZÉRO</b><span id="say"></span></div>
    </div>
    <div class="keys">← ↑ ↓ → : piloter Zéro</div>
  </div>
  <div id="line"></div>
  <div class="row" data-only="1">
    <b>Ta commande :</b> ${counter(0, 'dalles x²')} ${counter(1, 'bandes x')} ${counter(2, 'dalles 1')}
    <button class="big" id="go">Livrer et poser</button>
  </div>
  <div class="row" data-only="2">
    <b>Ton bon de retour :</b>
    <button class="flip" id="f0"></button><button class="flip" id="f1"></button><button class="flip" id="f2"></button>
    <span style="color:#6a5a36">clique une sorte pour la retourner (rouge = retournée)</span>
    <button class="big" id="send">Envoyer le retour</button>
  </div>
  <div class="row">
    <button id="again">Recommencer</button>
    <span class="sep"></span>
    <button class="sm" id="zin">+ zoom</button><button class="sm" id="zout">− zoom</button>
  </div>
</section>
</main>
<script>${playJs}</script>
</body>
</html>
`;
writeFileSync(join(here, '..', 'developper-et-factoriser-3d-jeu.html'), playHtml);
console.log('developper-et-factoriser-3d-jeu.html', Math.round(playHtml.length / 1024) + ' KB');
