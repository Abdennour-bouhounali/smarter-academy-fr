/**
 * THE PUBLIC PAGES — the one list (docs/architecture/VISITOR_SITE.md §2). From it come: the routes of App.jsx, the HTML
 * file written for each page at build time, its rule in `.htaccess`, `sitemap.xml` and the noindex mark
 * (vite-plugin-public-pages.js). ADDING A PUBLIC PAGE = ONE ENTRY HERE, and its title and description in the texts.
 *
 *   path   the address, without a trailing slash
 *   load   the page component, always lazy: no page of this list is in the entry bundle
 *   meta   the i18n key holding `title` and `description` (without « — Smarter Academy ») — never typed anywhere else
 *   index  true: the page is for search engines (sitemap, canonical); false: `noindex`, and out of the sitemap
 *   ns     the namespaces its text needs besides the ones shipped with the application (i18n/index.js, ON_DEMAND)
 *
 * The page must render without a browser (no `window`, no storage while rendering) and have exactly one h1: the build
 * stops otherwise.
 */
export const PUBLIC_PAGES = [
  { path: '/', load: () => import('../../pages/Home'), meta: 'marketing:seo.home', index: true, ns: ['parents'] },
  { path: '/methode', load: () => import('../../pages/Methode'), meta: 'marketing:seo.method', index: true },
  { path: '/programme', load: () => import('../../pages/Programme'), meta: 'marketing:seo.programme', index: true },
  {
    path: '/parents',
    load: () => import('../../pages/ParentsLanding'),
    meta: 'marketing:seo.parents',
    index: true,
    ns: ['parents'],
  },
  { path: '/about', load: () => import('../../pages/About'), meta: 'marketing:seo.about', index: true },
  { path: '/faq', load: () => import('../../pages/FAQ'), meta: 'marketing:seo.faq', index: true },
  { path: '/contact', load: () => import('../../pages/Contact'), meta: 'marketing:seo.contact', index: true },
  {
    path: '/protection',
    load: () => import('../../pages/Protection'),
    meta: 'marketing:seo.device',
    index: true,
    ns: ['family'],
  },
  {
    path: '/mentions-legales',
    load: () => import('../../pages/legal/MentionsLegales'),
    meta: 'marketing:seo.legalNotice',
    index: true,
  },
  {
    path: '/confidentialite',
    load: () => import('../../pages/legal/Confidentialite'),
    meta: 'marketing:seo.privacy',
    index: true,
  },
  { path: '/cgu', load: () => import('../../pages/legal/CGU'), meta: 'marketing:seo.terms', index: true },

  { path: '/login', load: () => import('../../pages/Login'), meta: 'marketing:seo.login', index: false },
  { path: '/register', load: () => import('../../pages/Register'), meta: 'marketing:seo.register', index: false },
  { path: '/code', load: () => import('../../pages/AccessCodeLogin'), meta: 'marketing:seo.code', index: false },
  {
    path: '/mot-de-passe-oublie',
    load: () => import('../../pages/ForgotPassword'),
    meta: 'marketing:seo.forgot',
    index: false,
  },
  {
    path: '/reinitialiser-mot-de-passe',
    load: () => import('../../pages/ResetPassword'),
    meta: 'marketing:seo.reset',
    index: false,
  },
];

/** What a wrong address answers, with a real 404 (`share/404.html`). Not a page of the list: it has no address. */
export const NOT_FOUND = {
  path: '*',
  load: () => import('../../pages/NotFound'),
  meta: 'marketing:seo.notFound',
  index: false,
};

/** The public page at an address — a trailing slash is the same page —, or undefined. */
export const publicPageAt = (pathname) =>
  PUBLIC_PAGES.find((page) => page.path === (pathname.replace(/\/+$/, '') || '/'));
