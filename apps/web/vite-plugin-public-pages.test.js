import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  appRoutesOf,
  appShell,
  faultsOf,
  fileOf,
  moduleOf,
  pageFile,
  rewriteRules,
  sitemap,
  SITE,
  textOf,
  urlOf,
} from './vite-plugin-public-pages.js';
import { NOT_FOUND, PUBLIC_PAGES } from './src/features/site/publicPages';
import { pages, render } from './src/features/site/render';

const read = (f) => readFileSync(resolve(process.cwd(), f), 'utf8');
const APP = read('src/App.jsx');
const routes = appRoutesOf(APP);
const rules = rewriteRules(pages, routes);

/** What the server answers for an address: the file of the first rule that takes it, as mod_rewrite reads them. */
function served(address) {
  for (const line of rules.split('\n')) {
    const m = line.match(/^ {2}RewriteRule (\S+) (\S+) \[L\]$/);
    if (m && new RegExp(m[1]).test(address.slice(1))) return m[2];
  }
  return null; // a file of the build, or the 404
}

describe('the list of public pages', () => {
  it('names each address once, without a trailing slash', () => {
    const paths = PUBLIC_PAGES.map((p) => p.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) expect(p === '/' || /^\/[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(p), p).toBe(true);
  });

  it('holds every page a search engine must find, and none a visitor signs in with', () => {
    const indexed = PUBLIC_PAGES.filter((p) => p.index).map((p) => p.path);
    expect(indexed).toEqual(
      expect.arrayContaining(
        '/ /methode /programme /about /faq /contact /parents /protection /mentions-legales /confidentialite /cgu'.split(
          ' ',
        ),
      ),
    );
    for (const p of ['/login', '/register', '/code', '/mot-de-passe-oublie', '/reinitialiser-mot-de-passe']) {
      expect(PUBLIC_PAGES.find((x) => x.path === p)?.index, p).toBe(false);
    }
    expect(NOT_FOUND.index).toBe(false);
  });

  it('gives each page a file that exists', () => {
    // read in the source: the test runner rewrites `import(…)`, Node (the build) does not
    const lines = [...read('src/features/site/publicPages.js').matchAll(/load: (\(\) => import\('[^']+'\))/g)].map(
      (m) => m[1],
    );
    // a family of pages shares one line: the mock exams, the chapters to play, the chapters of exercises
    const families = {
      '/sujets-de-reference-brevet-maths/': 2,
      '/brevet-blanc-maths/': 3,
      '/3e/': 5,
      '/exercices-brevet-maths/': 13,
    };
    let shared = 0;
    for (const [start, count] of Object.entries(families)) {
      expect(pages.filter((p) => p.path.startsWith(start))).toHaveLength(count);
      shared += count - 1;
    }
    expect(lines).toHaveLength(pages.length - shared);
    for (const line of lines) {
      const source = moduleOf({ load: line });
      expect(existsSync(resolve(process.cwd(), `src/${source}.jsx`)), line).toBe(true);
    }
  });
});

describe('each page, drawn as the build draws it', () => {
  const seen = { title: new Map(), description: new Map() };
  it.each(pages.map((p) => [p.path, p]))('%s: one h1, real text, its own title and description', async (path, page) => {
    const view = await render(page);
    expect(faultsOf(view)).toEqual([]);
    for (const key of ['title', 'description']) {
      expect(seen[key].get(view[key]), `${key} of ${path}`).toBeUndefined();
      seen[key].set(view[key], path);
    }
    // the menu and the footer are links a robot can follow
    for (const link of ['/programme', '/methode', '/parents', '/mentions-legales'])
      expect(view.html, link).toContain(`href="${link}"`);
  });

  it('never links to a visitor address or to a sheet that does not exist', async () => {
    for (const page of pages) {
      const { html } = await render(page);
      for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)/g))
        if (href.startsWith('/pdf/'))
          expect(existsSync(resolve(process.cwd(), `public${href}`)), `${page.path} → ${href}`).toBe(true);
        else expect(served(href), `${page.path} → ${href}`).not.toBeNull();
    }
  });
});

describe('faultsOf: what stops the build', () => {
  const ok = {
    title: 'T',
    description: 'D',
    index: true,
    html: `<main><h1>Titre</h1><p>${'mot '.repeat(80)}</p></main>`,
  };
  const faults = (change) => faultsOf({ ...ok, ...change }).join();
  it('lets a whole page pass', () => expect(faultsOf(ok)).toEqual([]));
  it('refuses no h1, two h1, an empty h1', () => {
    expect(faults({ html: ok.html.replace(/<h1>.*<\/h1>/, '') })).toMatch(/h1/);
    expect(faults({ html: ok.html.replace('</main>', '<h1>B</h1></main>') })).toMatch(/h1/);
    expect(faults({ html: ok.html.replace('Titre', '') })).toMatch(/h1/);
  });
  it('refuses a page with almost no text', () =>
    expect(faults({ html: '<main><h1>Titre</h1></main>' })).toMatch(/texte/));
  it('refuses a text hidden by an animation', () =>
    expect(faults({ html: ok.html.replace('<p>', '<p style="opacity:0">') })).toMatch(/animation/));
  it('refuses an unfilled text and an empty title', () => {
    expect(faults({ html: ok.html.replace('mot', '{{count}}') })).toMatch(/mal rempli/);
    expect(faults({ title: '' })).toMatch(/vide/);
  });
  it('refuses an image that is not in the build', () =>
    expect(faultsOf({ ...ok, html: ok.html.replace('<p>', '<img src="/x.webp"><p>') }, () => false).join()).toMatch(
      /x\.webp/,
    ));
});

describe('the files', () => {
  const base = read('index.html');
  const view = {
    path: '/methode',
    index: true,
    title: 'La « méthode »',
    description: 'Avec "guillemets"',
    html: '<main><h1>Bonjour</h1></main>',
  };
  const out = pageFile(base, view, { modules: ['assets/Methode-x.js'], styles: ['assets/site-x.css'] });

  it('speak of their own page in the head', () => {
    expect(out).toContain('<title>La « méthode »</title>');
    expect(out).toContain(`<link rel="canonical" href="${SITE}/methode" />`);
    expect(out).toMatch(new RegExp(`property="og:url"\\s+content="${SITE}/methode"`));
    expect(out).toMatch(/property="og:title"\s+content="La « méthode »"/);
    expect(out).toMatch(/property="og:description"\s+content="Avec &quot;guillemets&quot;"/);
    expect(out).toMatch(/name="robots"\s+content="index, follow"/);
    expect(out).toContain('href="/assets/Methode-x.js"');
    expect(out).toContain('href="/assets/site-x.css"');
  });

  it('carry the page’s text in #root, which the shell of the application never does', () => {
    expect(out).toContain('<h1>Bonjour</h1>');
    expect(appShell(base)).not.toContain('data-static-page="');
    expect(textOf(appShell(base)).length).toBeLessThan(200);
    expect(appShell(base)).toMatch(/name="robots"\s+content="noindex"/);
  });

  it('a page that is not for a search engine says so; the 404 has no canonical', () => {
    expect(pageFile(base, { ...view, index: false })).toMatch(/name="robots"\s+content="noindex, follow"/);
    const lost = pageFile(base, { ...view, path: '*', index: false });
    expect(lost).not.toContain('rel="canonical"');
    expect(lost).toContain('data-static-page="404"');
  });

  it('« / » takes the visitor’s page away when a session exists — and only « / »', () => {
    expect(pageFile(base, { ...view, path: '/' })).toContain("localStorage.getItem('token')");
    expect(out).not.toContain("localStorage.getItem('token')");
  });

  it('never carry a public path (LiteSpeed redirects such a folder)', () => {
    for (const p of pages) expect(fileOf(p.path)).toMatch(/^share\//);
    expect(() => fileOf('/app')).toThrow(/déjà pris/);
    expect(new Set(pages.map((p) => fileOf(p.path))).size).toBe(pages.length);
  });
});

describe('the sitemap', () => {
  it('holds the indexable pages and nothing else', () => {
    const urls = [...sitemap(pages).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(urls).toEqual(PUBLIC_PAGES.filter((p) => p.index).map((p) => urlOf(p.path)));
    for (const u of urls) expect(u === `${SITE}/` || !u.endsWith('/'), u).toBe(true);
  });
});

describe('the rules of the server', () => {
  it('each public page answers its own file, with or without a trailing slash', () => {
    for (const page of PUBLIC_PAGES) {
      expect(served(page.path), page.path).toBe(fileOf(page.path));
      if (page.path !== '/') expect(served(`${page.path}/`), `${page.path}/`).toBe(fileOf(page.path));
    }
  });

  it('EVERY route of App.jsx opens directly: a page’s own file, or the application’s shell', () => {
    // read here without the plugin's reader: every path="…" of the file, absolute or under its parent
    const absolute = [...APP.matchAll(/<Route\s+path="(\/[^"]*)"/g)].map((m) => m[1]);
    expect(absolute.length).toBeGreaterThan(15);
    const dev = new Set([...APP.matchAll(/import\.meta\.env\.DEV &&[^\n]*path="(\/[^"]*)"/g)].map((m) => m[1]));
    const publicPaths = new Set(PUBLIC_PAGES.map((p) => p.path));
    for (const path of absolute) {
      if (dev.has(path)) continue;
      const address = path.replace(/:[a-zA-Z]+/g, 'aB3-x');
      expect(served(address), path).toBe(publicPaths.has(path) ? fileOf(path) : 'share/app.html');
    }
  });

  it.each([
    '/espace',
    '/espace/entrainement',
    '/espace/pratique/abc/session/12',
    '/parent',
    '/parent/entrer',
    '/enseignant/classes/3',
    '/etablissement',
    '/admin/eleves/4',
    '/courses',
    '/courses/college/3e/espace_geometrie/triangles-semblables',
    '/courses/college/3e/espace_geometrie/units/trigonometrie',
    '/auth/google',
    '/entrer/aZ09_-tok',
    '/accord/aZ09_-tok',
    '/p/aZ09_-tok',
  ])('%s opens the application', (address) => expect(served(address)).toBe('share/app.html'));

  it.each(['/nimporte-quoi', '/methodes', '/about/x', '/espaces', '/parents/x', '/p', '/index.php', '/wp-admin/'])(
    '%s is a wrong address: no rule takes it, the server answers 404',
    (address) => expect(served(address)).toBeNull(),
  );

  it('public/.htaccess has the marker, the 404 page, and no rule that sends everything to one file', () => {
    const source = read('public/.htaccess');
    expect(source).toContain('\n  # @public-pages\n');
    expect(source).toContain('ErrorDocument 404 /share/404.html');
    const code = source.replace(/^\s*#.*$/gm, '');
    expect(code).not.toMatch(/RewriteRule\s+(\^|\.|\.\*|\^\(\.\*\)\$)\s+\/?(index|share\/app)\.html/);
  });
});
