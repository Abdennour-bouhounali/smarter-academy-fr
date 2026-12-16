import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import { fileURLToPath } from 'node:url';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { isFeatureOn } from './src/config/features.js';
import sharePages from './vite-plugin-share-pages.js';
import publicPages from './vite-plugin-public-pages.js';
import soundVersions from './vite-plugin-sound-versions.js';

/**
 * Le contenu de pratique vit HORS de apps/web (content/practice, lu aussi par Laravel) : Vite ne le surveillait pas.
 * Un serveur de dev lancé avant qu'une banque soit ajoutée gardait l'ancien `active.json` / `index.generated.json` —
 * la carte de la banque d'exercices de la leçon manquait jusqu'au redémarrage (constaté le 2026-10-14).
 * On ajoute le dossier au watcher : un fichier modifié ou ajouté recharge la page, comme une source.
 */
const PRACTICE_CONTENT = fileURLToPath(new URL('../../content/practice', import.meta.url));
function watchPracticeContent() {
  return {
    name: 'sa-watch-practice-content',
    configureServer(server) {
      server.watcher.add(PRACTICE_CONTENT);
    },
  };
}

/**
 * `virtual:practice-level-counts` — leçon → { niveau: nombre d'exercices }.
 *
 * La carte de la banque d'exercices du sommaire d'une leçon n'a besoin QUE de ces
 * nombres. Elle les lisait dans practiceContent.js, qui embarque l'index complet
 * (183 Ko de JSON : chaque identifiant d'exercice) et la table du glob de
 * ≈ 4 200 exercices — un lot de 80 Ko gzip téléchargé par chaque sommaire de
 * leçon (mesuré le 2026-10-17). Ce module, calculé au build depuis le même
 * index, pèse ≈ 2 Ko. Voir docs/architecture/BUNDLE_BOUNDARIES.md.
 */
const PRACTICE_INDEX = fileURLToPath(new URL('../../content/practice/index.generated.json', import.meta.url));
function practiceLevelCounts() {
  const id = 'virtual:practice-level-counts';
  const resolved = '\0' + id;
  return {
    name: 'sa-practice-level-counts',
    resolveId: (source) => (source === id ? resolved : null),
    load(source) {
      if (source !== resolved) return null;
      this.addWatchFile(PRACTICE_INDEX);
      const index = JSON.parse(readFileSync(PRACTICE_INDEX, 'utf8'));
      const counts = Object.fromEntries(
        Object.entries(index).map(([lesson, levels]) => [
          lesson,
          Object.fromEntries(
            Object.entries(levels).map(([level, ids]) => [level, Array.isArray(ids) ? ids.length : 0]),
          ),
        ]),
      );
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(counts))})`;
    },
  };
}

/**
 * `virtual:grade-summary` — ce que le LOT D'ENTRÉE sait du catalogue : la liste des classes (`getAllGrades()`).
 * Calculé au build PAR le catalogue lui-même (jamais retapé, jamais en dérive), puis écrit comme un petit littéral.
 *
 * Pourquoi : `coursesData.js` (≈ 95 Ko gzip de JSON pour les quatre années, +0,2–0,3 Ko par leçon publiée) n'est plus
 * importé par aucun module du lot d'entrée — la barre latérale et `StudentLayout` ne lui demandent que cette
 * réponse (les pages visiteur ont les leurs, `virtual:site-chapters`). Le catalogue complet vit dans un lot partagé que les pages
 * qui le lisent (cours, unité, progression, pratique…) chargent en parallèle de leur propre chunk.
 * Voir docs/architecture/BUNDLE_BOUNDARIES.md §3 « Catalogue ». Les fichiers du catalogue sont surveillés.
 */
const CORE_CURRICULUM = fileURLToPath(new URL('../../packages/core/curriculum/', import.meta.url));
function gradeSummary() {
  const id = 'virtual:grade-summary';
  const resolved = '\0' + id;
  return {
    name: 'sa-grade-summary',
    resolveId: (source) => (source === id ? resolved : null),
    load(source) {
      if (source !== resolved) return null;
      const fr = CORE_CURRICULUM + 'fr/';
      for (const f of readdirSync(fr)) if (f.endsWith('.json')) this.addWatchFile(fr + f);
      this.addWatchFile(CORE_CURRICULUM + 'coursesData.js');
      // Un processus Node à part : le catalogue est relu à chaque (re)chargement, jamais figé par le cache d'imports.
      const script = `
        import { getAllGrades } from ${JSON.stringify(CORE_CURRICULUM + 'coursesData.js')};
        process.stdout.write(JSON.stringify({ grades: getAllGrades() }));`;
      const r = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
        encoding: 'utf8',
        maxBuffer: 1 << 24,
      });
      if (r.status !== 0) throw new Error('virtual:grade-summary : ' + r.stderr);
      return `export default JSON.parse(${JSON.stringify(r.stdout)})`;
    },
  };
}

/**
 * `virtual:site-chapters` et `virtual:site-programme` — ce que les pages VISITEUR disent du programme de 3e
 * (docs/architecture/VISITOR_SITE.md), calculé au build depuis le catalogue : jamais retapé, jamais en dérive.
 *
 *   site-chapters    le lot d'entrée (accueil, pied de page) : titre et nombre de leçons des chapitres, total (≈ 1 Ko)
 *   site-programme   la page /programme, lot paresseux : chaque leçon ouverte, son lieu, ce qu'on y apprend
 *
 * Seules les leçons `available` comptent. Le lieu d'une leçon (`features/site/places.json`) est obligatoire : une leçon
 * publiée sans lieu arrête le build, plutôt que de laisser un trou dans la page.
 */
const SITE_PLACES = fileURLToPath(new URL('./src/features/site/places.json', import.meta.url));
function siteProgramme() {
  const ids = ['virtual:site-chapters', 'virtual:site-programme'];
  return {
    name: 'sa-site-programme',
    resolveId: (source) => (ids.includes(source) ? '\0' + source : null),
    load(source) {
      const id = ids.find((i) => source === '\0' + i);
      if (!id) return null;
      const files = ['units_3e_2026_2027.json', 'lessons_3e_2026_2027.json'].map((f) => CORE_CURRICULUM + 'fr/' + f);
      for (const f of [...files, SITE_PLACES]) this.addWatchFile(f);
      const [{ units }, { lessons }, places] = [...files, SITE_PLACES].map((f) => JSON.parse(readFileSync(f, 'utf8')));
      const open = lessons.filter((l) => l.status === 'available').sort((a, b) => a.order - b.order);
      for (const l of open)
        if (!places[l.code])
          throw new Error(`virtual:site-programme : aucun lieu pour « ${l.code} » dans features/site/places.json`);
      const of = (u) => open.filter((l) => l.unitId === u.code);
      const data =
        id === ids[0]
          ? {
              lessonCount: open.length,
              // `first` : la leçon citée par le courriel d'exemple (features/site/SundayMail.jsx)
              chapters: units.map((u) => ({
                code: u.code,
                title: u.title,
                lessons: of(u).length,
                first: { title: of(u)[0].title, points: of(u)[0].pointsToLearn.length },
              })),
            }
          : units.map((u) => ({
              code: u.code,
              number: u.number,
              title: u.title,
              subtitle: u.subtitle,
              theme: u.chapterId,
              lessons: of(u).map((l) => ({
                code: l.code,
                title: l.title,
                place: places[l.code],
                points: l.pointsToLearn,
              })),
            }));
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(data))})`;
    },
  };
}

/**
 * `virtual:logo-film` — le film du logo (`scripts/brand/smarter-logo-dive.js`, copié du dossier de marque, jamais modifié)
 * rendu importable : `film` (son lecteur) et `kit` (ses fonctions de dessin). La scène de Pythagore de /methode se joue
 * avec elles : même triangle, même Zéro, sans recopier une ligne. Si le fichier change de forme, le build s'arrête.
 */
const LOGO_FILM = fileURLToPath(new URL('../../scripts/brand/smarter-logo-dive.js', import.meta.url));
function logoFilm() {
  const id = 'virtual:logo-film';
  return {
    name: 'sa-logo-film',
    resolveId: (source) => (source === id ? '\0' + id : null),
    load(source) {
      if (source !== '\0' + id) return null;
      this.addWatchFile(LOGO_FILM);
      const code = readFileSync(LOGO_FILM, 'utf8');
      const gate = 'return {films:FILM_LIST,';
      const tail = "if(typeof window!=='undefined')window.SmarterLogoDive=SmarterLogoDive;";
      if (code.split(gate).length !== 2 || !code.includes(tail))
        throw new Error('virtual:logo-film : smarter-logo-dive.js a changé de forme');
      const kit =
        "kit:{defs,own:(s)=>own(s,'scene'),backdrop,floor,zero,lookAt,zpt,poly,card,burst,disc,cube,seg,soft,out,bump,back,layout:(n)=>{F=LAYOUTS[n]}},";
      return (
        code.replace(gate, gate.replace('films:', kit + 'films:')).replace(tail, '') +
        '\nexport const film = SmarterLogoDive;\nexport const kit = film.kit;\n'
      );
    },
  };
}

export default defineConfig({
  // Pages de partage (aperçu WhatsApp/Facebook) des livres : BOOKS_STORE.md §6.
  plugins: [
    react(),
    watchPracticeContent(),
    practiceLevelCounts(),
    gradeSummary(),
    siteProgramme(),
    logoFilm(),
    soundVersions(),
    sharePages({
      cards: JSON.parse(readFileSync(new URL('./src/features/books/shareCards.json', import.meta.url), 'utf8')),
      storeOpen: isFeatureOn('books'),
    }),
    // Les pages visiteur en HTML, les règles du serveur, le sitemap, la page 404 : VISITOR_SITE.md §2.
    publicPages(),
  ],
  // Le JSON importé devient `JSON.parse("…")` au lieu d'un littéral d'objet :
  // V8 analyse une chaîne JSON bien plus vite qu'un objet JS de même taille. Le
  // catalogue des quatre années (≈ 430 Ko de JSON) et les namespaces i18n sont
  // dans l'entrée : c'est du temps de script en moins au démarrage de CHAQUE page.
  // Aucun import NOMMÉ depuis un .json n'existe (ce mode les interdit).
  json: { stringify: true },
  build: {
    // Le rapport des tailles gzip de CHAQUE chunk (≈ 2 000 chunks : un par module
    // de leçon) faisait dépasser le tas de 4 Go du build (`npm run build`, CI) :
    // constaté le 2026-10-14 sur origin/dev, « heap out of memory » à « computing
    // gzip size ». Les tailles se mesurent à part (docs/architecture/BUNDLE_BOUNDARIES.md).
    reportCompressedSize: false,
  },
  // `html-to-image` n'est importé que dynamiquement (capture d'écran du
  // signalement) : sans cette ligne, Vite le découvre EN COURS de session,
  // ré-optimise ses dépendances, et chaque onglet déjà ouvert reçoit des 504
  // « Outdated Optimize Dep » sur ses chunks paresseux — les liens changent
  // l'URL mais la page ne suit plus. Pré-optimisé au démarrage, plus de surprise.
  // Même cause pour `mafs` (les graphes du labo de maths, chargés en lazy).
  optimizeDeps: {
    include: ['html-to-image', 'mafs'],
  },
  resolve: {
    // UNE seule copie de KaTeX. react-katex et mafs déclarent katex ^0.16 et
    // npm leur installe une copie imbriquée (0.16.47) à côté de la nôtre
    // (0.18.2) : un élève qui ouvrait une leçon puis son cahier téléchargeait
    // les deux (≈ 2 × 260 Ko), et les formules des leçons étaient rendues par
    // 0.16 sous la feuille de style 0.18 — alors que check:katex valide les
    // leçons avec 0.18. Dédupliquer aligne le rendu sur ce qui est vérifié.
    // Voir docs/architecture/BUNDLE_BOUNDARIES.md.
    dedupe: ['katex'],
  },
  // Vitest : les espaces `admin` et `teacher` sont chargés à la demande en
  // production ; les tests les enregistrent d'emblée.
  test: {
    setupFiles: ['./src/test/setupOnDemandStrings.js'],
    // 30 s, not vitest's 5: several tests compute every case of a lesson (2 to 4 s on a laptop). On a loaded CI
    // runner one of them passed 5 s and STOPPED A PRODUCTION DEPLOY (2026-11-20) though the same suite had just passed
    // in the CI job. A test that hangs still fails; a slow one no longer decides whether production is deployed.
    testTimeout: 30000,
    hookTimeout: 30000,
  },
  css: {
    postcssOptions: {
      plugins: [tailwindcss, autoprefixer],
    },
  },
});
