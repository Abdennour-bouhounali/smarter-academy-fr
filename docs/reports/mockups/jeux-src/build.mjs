// Builds the four standalone « <chapter>-jeu.html » pages: each chapter source + the kit, inlined.
//   node docs/reports/mockups/jeux-src/build.mjs [chapter…]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(join(here, f), 'utf8');
const all = ['puissances-et-racines', 'la-notion-de-fonction', 'fonctions-lineaires-et-affines', 'statistiques-et-probabilites'];
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : all;
for (const c of wanted) {
  if (!existsSync(join(here, `${c}.src`))) { console.log(`— ${c}: no source yet`); continue; }
  const out = read(`${c}.src`)
    .replace('/*KIT_CSS*/', () => read('kit.css'))
    .replace('<!--KIT_DEFS-->', () => read('kit.defs.part'))
    .replace('<!--KIT_HTML-->', () => read('kit.part'))
    .replace('/*KIT_JS*/', () => read('kit.js'));
  writeFileSync(join(here, '..', `${c}-jeu.html`), out);
  console.log(`✓ ${c}-jeu.html  ${(out.length / 1024).toFixed(0)} KB`);
}
