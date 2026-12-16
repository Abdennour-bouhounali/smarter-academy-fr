/**
 * THE PUBLIC PAGES AS REAL HTML (docs/architecture/VISITOR_SITE.md §2, §4). Google, and whoever reads without JavaScript,
 * received one empty shell for every address, with a 200 even for an address that does not exist. At the end of the build
 * this plugin renders each page of `src/features/site/publicPages.js` with the site's own components and writes:
 *
 *   dist/share/<page>.html   one file per public page: its text, its title, description, canonical, Open Graph
 *   dist/share/app.html      the shell of the application's private addresses, `noindex`
 *   dist/share/404.html      what a wrong address answers, with a real 404
 *   dist/.htaccess           one explicit rule per page and per application address, in place of `# @public-pages`
 *   dist/sitemap.xml         the indexable pages
 *
 * Nothing in dist carries a public path (BOOKS_STORE.md §6bis: LiteSpeed redirects such a folder), and dist/index.html
 * stays the plain shell. A page that cannot be rendered, has no text, not exactly one h1, a title already taken or an
 * image that is not in the build STOPS the build.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const SITE = 'https://smarter-academy.fr';
const LIST = 'src/features/site/publicPages.js';
const RENDER = 'src/features/site/render.jsx';
const MARKER = '  # @public-pages';

const esc = (v) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inRule = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const urlOf = (path) => (path === '/' ? `${SITE}/` : SITE + path);

/** The file of a page under dist. `accueil`, `app` and `404` are taken. */
export function fileOf(path) {
  if (path === '/') return 'share/accueil.html';
  if (path === '*') return 'share/404.html';
  if (['/accueil', '/app', '/404'].includes(path))
    throw new Error(`« ${path} » : ce nom de fichier est déjà pris dans share/`);
  return `share${path}.html`;
}

/** Visible words of an HTML text: no script, no style, no tag. */
export const textOf = (html) =>
  html
    .replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const only = (html, re, what) => {
  const found = html.match(new RegExp(re, 'g')) ?? [];
  if (found.length !== 1) throw new Error(`index.html : ${found.length} « ${what} » au lieu d’un`);
};
const swap = (html, re, what, to) => {
  only(html, re, what);
  return html.replace(re, to);
};
const meta = (html, key, value) =>
  swap(
    html,
    new RegExp(`(<meta\\s+(?:name|property)="${key}"\\s+content=")[^"]*(")`),
    key,
    (_m, open, close) => open + esc(value) + close,
  );

/** The shell of the application's own addresses: the same page, never for a search engine. */
export const appShell = (base) => meta(base, 'robots', 'noindex');

/** Faults of a rendered page, in words; empty when it may be published. */
export function faultsOf({ html, title, description, index }, exists = () => true) {
  const faults = [];
  const main = textOf(html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? '');
  const h1 = html.match(/<h1\b[\s\S]*?<\/h1>/g) ?? [];
  if (h1.length !== 1 || !textOf(h1[0])) faults.push(`${h1.length} h1 (il en faut un seul, avec du texte)`);
  if (main.length < (index ? 250 : 60)) faults.push(`presque pas de texte (${main.length} caractères)`);
  if (!title || !description) faults.push('titre ou description vide');
  if (/style="[^"]*opacity:\s*0[;"]/.test(html))
    faults.push('un texte caché par le début d’une animation (opacity: 0)');
  if (/\{\{|undefined|\[object/.test(textOf(html))) faults.push('un texte mal rempli ({{…}}, undefined)');
  for (const [, src] of html.matchAll(/<img\b[^>]*\bsrc="(\/[^"]*)"/g))
    if (!exists(src)) faults.push(`l’image ${src} n’est pas dans le build`);
  return faults;
}

/**
 * The page file: the build's index.html, its head speaking of THIS page, and the page's HTML in #root, under the opening
 * film. React draws the same page in its place (main.jsx); `data-boot-wait` keeps the film until then.
 */
export function pageFile(base, page, { modules = [], styles = [], fonts = [] } = {}) {
  const lost = page.path === '*';
  const url = urlOf(lost ? '/' : page.path);
  let out = swap(base, /<title>[^<]*<\/title>/, 'title', () => `<title>${esc(page.title)}</title>`);
  for (const key of ['description', 'og:description', 'twitter:description']) out = meta(out, key, page.description);
  for (const key of ['og:title', 'twitter:title']) out = meta(out, key, page.title);
  out = meta(out, 'og:url', url);
  out = meta(out, 'robots', page.index ? 'index, follow' : 'noindex, follow');
  const head = [
    lost ? '' : `<link rel="canonical" href="${url}" />`,
    // the pages' own font: asked at once, the text is not laid out twice
    ...fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/${f}" />`),
    ...styles.map((f) => `<link rel="stylesheet" crossorigin href="/${f}" />`),
    ...modules.map((f) => `<link rel="modulepreload" crossorigin href="/${f}" />`),
    '<noscript><style>#sa-boot{display:none}</style></noscript>',
  ].filter(Boolean);
  out = swap(out, /<\/head>/, '</head>', () => `  ${head.join('\n  ')}\n</head>`);
  const body = `<div data-static-page="${lost ? '404' : page.path}" data-boot-wait="">${page.html}</div>`;
  // « / » with a session is the door of a space (HomeRedirect): the visitor's page is taken away before it can be seen
  const leave =
    page.path === '/'
      ? "\n  <script>try{if(localStorage.getItem('token'))document.querySelector('[data-static-page]').remove()}catch(e){}</script>"
      : '';
  return swap(
    out,
    /<!-- boot-splash:end -->(\s*)<\/div>/,
    'fin de l’écran d’ouverture dans #root',
    (_m, space) => `<!-- boot-splash:end -->\n    ${body}${space}</div>${leave}`,
  );
}

/**
 * The application's own addresses, read from `App.jsx` itself: every `<Route path="/…">`. One with routes inside it, or
 * the catalogue (the lessons are mounted under it, lessonRouteBoundary.jsx), opens everything below it.
 */
export function appRoutesOf(source) {
  const code = source.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\{import\.meta\.env\.DEV &&[^\n]*\}/g, '');
  const routes = [];
  for (const m of code.matchAll(/<Route\s+path="(\/[^"]*)"/g)) {
    let depth = 0;
    let i = m.index + m[0].length;
    for (; i < code.length; i++) {
      if (code[i] === '{') depth++;
      else if (code[i] === '}') depth--;
      else if (code[i] === '>' && depth === 0) break;
    }
    if (m[1] === '/') continue;
    routes.push({ path: m[1], below: code[i - 1] !== '/' || m[1] === '/courses' });
  }
  return routes;
}

const patternOf = (path) =>
  path
    .slice(1)
    .split('/')
    .map((part) => (part.startsWith(':') ? '[^/]+' : inRule(part)))
    .join('/');

/** The rules of dist/.htaccess. What none of them names is a file of the build, the API, or a 404. */
export function rewriteRules(pages, routes) {
  const rule = (pattern, file) => `  RewriteRule ^${pattern}$ ${file} [L]`;
  return [
    '  # les pages publiques : une règle chacune (src/features/site/publicPages.js)',
    ...pages
      .filter((p) => p.path !== '*')
      .map((p) => rule(p.path === '/' ? '' : `${patternOf(p.path)}/?`, fileOf(p.path))),
    '  # les adresses de l’application (src/App.jsx)',
    ...[...new Set(routes.map((r) => rule(patternOf(r.path) + (r.below ? '(/.*)?' : '/?'), 'share/app.html')))],
  ].join('\n');
}

export const sitemap = (pages) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .filter((p) => p.index)
    .map((p) => `  <url><loc>${urlOf(p.path)}</loc></url>`)
    .join('\n')}\n</urlset>\n`;

/** The source file of a page, read in its own `load` line. */
export const moduleOf = (page) => page.load.toString().match(/import\(\s*["'](?:\.\.\/)+([^"']+)["']\s*\)/)?.[1];

/** Builds `render.jsx` for Node, in the cache, and loads it. */
async function loadRenderer(root, mode) {
  const { build } = await import('vite');
  const outDir = resolve(root, 'node_modules/.cache/sa-public-pages');
  await build({
    root,
    mode,
    logLevel: 'error',
    build: { ssr: RENDER, outDir, emptyOutDir: true, copyPublicDir: false, minify: false, sourcemap: false },
  });
  // no `?t=…` here: the pages' own lots import render.js by its plain name, and would get a second copy of its contexts
  return import(pathToFileURL(join(outDir, 'render.js')).href);
}

export default function publicPages() {
  let config;
  let pages = [];
  let base = null;
  let bundleFiles = {};
  return {
    name: 'sa-public-pages',
    apply: (_config, env) => env.command === 'build' && !env.isSsrBuild,
    configResolved(resolved) {
      config = resolved;
    },
    async buildStart() {
      // read by Node itself: an import at the top of this file would pull every page into the bundle of vite.config.js
      const list = await import(pathToFileURL(resolve(config.root, LIST)).href);
      pages = [...list.PUBLIC_PAGES, list.NOT_FOUND];
    },
    generateBundle(_options, bundle) {
      // each page's own chunk, what it needs, and its styles
      const fonts = Object.keys(bundle).filter((f) => /\/manrope-[^/]+\.woff2$/.test(f));
      if (fonts.length !== 1)
        this.error(`pages publiques : ${fonts.length} police Manrope dans le build au lieu d’une`);
      bundleFiles = Object.fromEntries(
        pages.map((page) => {
          const source = moduleOf(page);
          const chunk = Object.values(bundle).find(
            (c) => c.type === 'chunk' && source && c.facadeModuleId?.endsWith(`/src/${source}.jsx`),
          );
          if (!chunk) this.error(`page publique ${page.path} : son lot (${source}.jsx) n’est pas dans le build`);
          const modules = new Set();
          const styles = new Set();
          const walk = (file) => {
            const c = bundle[file];
            if (modules.has(file) || c?.type !== 'chunk' || c.isEntry) return;
            modules.add(file);
            c.viteMetadata?.importedCss.forEach((f) => styles.add(f));
            c.imports.forEach(walk);
          };
          walk(chunk.fileName);
          return [page.path, { modules: [...modules], styles: [...styles], fonts }];
        }),
      );
    },
    writeBundle(_options, bundle) {
      const html = bundle['index.html'];
      if (html?.type === 'asset') base = String(html.source);
    },
    closeBundle: {
      order: 'post', // after vite-plugin-share-pages.js, which writes dist/.htaccess
      sequential: true,
      async handler() {
        if (!base) return; // the build stopped before its files: its own error is the one to read
        const dist = resolve(config.root, config.build.outDir);
        const write = (file, text) => {
          mkdirSync(dirname(join(dist, file)), { recursive: true });
          writeFileSync(join(dist, file), text);
        };
        const server = await loadRenderer(config.root, config.mode);
        const done = [];
        for (const page of server.pages) {
          let view;
          try {
            view = await server.render(page);
          } catch (e) {
            throw new Error(`page publique ${page.path} : elle ne se dessine pas au build — ${e.message}`, {
              cause: e,
            });
          }
          const faults = faultsOf(view, (src) => existsSync(join(dist, decodeURI(src.split(/[?#]/)[0]))));
          const twin = done.find((d) => d.title === view.title || d.description === view.description);
          if (twin) faults.push(`même titre ou même description que ${twin.path}`);
          if (faults.length) throw new Error(`page publique ${page.path} : ${faults.join(' ; ')}`);
          write(fileOf(page.path), pageFile(base, view, bundleFiles[page.path]));
          done.push(view);
        }
        write('share/app.html', appShell(base));
        write('sitemap.xml', sitemap(done));
        const rules = readFileSync(join(dist, '.htaccess'), 'utf8');
        if (!rules.includes(MARKER))
          throw new Error(
            `public/.htaccess sans le marqueur «${MARKER} » : les pages publiques ne seraient pas servies`,
          );
        const routes = appRoutesOf(readFileSync(join(config.root, 'src/App.jsx'), 'utf8'));
        write(
          '.htaccess',
          rules.replace(MARKER, () => rewriteRules(done, routes)),
        );
        config.logger.info(`✓ ${done.length} pages publiques écrites en HTML (share/), sitemap.xml et .htaccess`);
      },
    },
  };
}
