/**
 * THE OPENING SCREEN — the animated logo, film « La main devient le logo » (owner, 2026-12-15). Zéro cuts b², the pieces
 * and a² fill c²; the three squares fold into the cube; it falls into his hand; the camera goes into the hand, a blue
 * light opens in his palm and covers everything: the hand holding the cube IS the logo. Writes into apps/web/index.html:
 *   - between the `boot-splash` markers, in #root: the layer and its sky (drawn before any script);
 *   - between the `boot-exit` markers, right after #root, before any module: the drawing and the rules of the screen.
 * Sources: `smarter-logo-dive.js` (the animation, also used by the videos: copied from the brand folder, never edited here)
 * and `boot-screen.js` (which film, skip, exit). Run after a change of either:
 *   node scripts/brand/build-boot-splash.mjs
 * To look at it in the app: `?ouverture`, which stays until a click. A copy without
 * the app: docs/reports/mockups/ouverture.html (a click plays it again).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { transformSync } from 'esbuild';

const here = (p) => new URL(p, import.meta.url);
const FILE = here('../../apps/web/index.html');

// the drawing alone: sounds, player and still pictures of smarter-logo-dive.js are not needed here and are dropped
const logo = readFileSync(here('./smarter-logo-dive.js'), 'utf8');
const cut = (from, to) => {
  const a = logo.indexOf(from), b = logo.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error(`smarter-logo-dive.js has changed shape: « ${from} » … « ${to} » not found`);
  return logo.slice(a, b);
};
const drawing = [cut('/* ═════════ maths and easing', 'const FILMS='), cut('const defs=', 'let count=0;')]
  .join('\n')
  .replaceAll('url(#g-', 'url(#sb-')
  .replaceAll('id="g-', 'id="sb-'); // its ids are its own: the application lives under it
const screen = readFileSync(here('./boot-screen.js'), 'utf8');
const { code } = transformSync(`${drawing}\n${screen}`, { minify: true, treeShaking: true, format: 'iife', target: 'es2020', charset: 'utf8', legalComments: 'none' });
if (code.includes('</script')) throw new Error('the screen\'s code would close its own script tag');

const css = `
#sa-boot{position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:linear-gradient(135deg,#eaedff,#f8f4ff 60%,#fff0e4);transition:opacity .45s ease,transform .45s ease}
#sa-boot.sb-out{opacity:0;transform:scale(1.04);pointer-events:none}
html.sa-booting,html.sa-booting body{overflow:hidden}
#sa-boot svg{display:block;width:100%;height:100%;overflow:visible}
#sa-boot button{position:absolute;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));min-height:44px;padding:0 20px;border:1px solid #cfd6f5;border-radius:99px;background:#fff;color:#0b2a6f;font:700 15px 'Inter','Segoe UI',system-ui,sans-serif;cursor:pointer}
#sa-boot button:hover{border-color:#4f46e5}
#sa-boot button:focus-visible{outline:3px solid #4f46e5;outline-offset:3px}
#sa-boot button[hidden]{display:none}
`.replace(/\n/g, '');

const block = `<!-- boot-splash:start (scripts/brand/build-boot-splash.mjs — do not edit by hand) -->
    <div id="sa-boot" role="status" aria-label="Smarter Academy s’ouvre">
      <style>${css}</style>
      <svg viewBox="0 0 1280 720" aria-hidden="true"></svg>
      <button type="button" hidden>Passer</button>
    </div>
    <!-- boot-splash:end -->`;
const exit = `<!-- boot-exit:start (scripts/brand/build-boot-splash.mjs — do not edit by hand) -->
  <script>${code.trim()}</script>
  <!-- boot-exit:end -->`;

let html = readFileSync(FILE, 'utf8');
for (const [name, text] of [['splash', block], ['exit', exit]]) {
  const re = new RegExp(`<!-- boot-${name}:start[\\s\\S]*?<!-- boot-${name}:end -->`);
  if (!re.test(html)) throw new Error(`boot-${name} markers not found in apps/web/index.html`);
  html = html.replace(re, () => text);
}
writeFileSync(FILE, html);
writeFileSync(
  here('../../docs/reports/mockups/ouverture.html'),
  `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Smarter Academy — l’ouverture</title></head><body style="margin:0">${block}${exit}</body></html>`,
);
console.log('opening screen written:', block.length + exit.length, 'characters');
