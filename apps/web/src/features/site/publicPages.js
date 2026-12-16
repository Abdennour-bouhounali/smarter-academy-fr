import { CHAPTER_PAGES } from '../free/links.js';

/** The chapters of 3e that have their page of corrected exercises (features/free/content/problems.js). */
const CHAPTERS = [
  'multiples-et-diviseurs',
  'developper-et-factoriser',
  'thales-et-triangles-semblables',
  'resoudre-des-equations',
  'la-notion-de-fonction',
  'puissances-et-racines',
  'trigonometrie',
  'fonctions-lineaires-et-affines',
  'statistiques-et-probabilites',
  'programmer-avec-des-blocs',
  'rotations-et-homotheties',
  'grandeurs-et-volumes',
  'representer-l-espace',
];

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

  // the free content, without an account (docs/architecture/FREE_CONTENT.md)
  {
    path: '/brevet-maths',
    load: () => import('../../pages/free/BrevetMaths'),
    meta: 'free:seo.hub',
    index: true,
    ns: ['free'],
  },
  {
    path: '/sujets-de-reference-brevet-maths',
    load: () => import('../../pages/free/References'),
    meta: 'free:seo.reference',
    index: true,
    ns: ['free'],
  },
  ...[1, 2].map((number) => ({
    path: `/sujets-de-reference-brevet-maths/n${number}`,
    load: () => import('../../pages/free/Reference'),
    meta: `free:seo.references.${number}`,
    index: true,
    ns: ['free'],
  })),
  {
    path: '/brevet-blanc-maths',
    load: () => import('../../pages/free/BrevetsBlancs'),
    meta: 'free:seo.mock',
    index: true,
    ns: ['free'],
  },
  ...[1, 2, 3].map((number) => ({
    path: `/brevet-blanc-maths/n${number}`,
    load: () => import('../../pages/free/BrevetBlanc'),
    meta: `free:seo.papers.${number}`,
    index: true,
    ns: ['free'],
  })),
  {
    path: '/automatismes-brevet-maths',
    load: () => import('../../pages/free/Automatismes'),
    meta: 'free:seo.series',
    index: true,
    ns: ['free'],
  },
  {
    path: '/3e',
    load: () => import('../../pages/free/Chapitres'),
    meta: 'free:seo.chapters',
    index: true,
    ns: ['free'],
  },
  ...Object.entries(CHAPTER_PAGES).map(([key, { path }]) => ({
    path,
    load: () => import('../../pages/free/Chapitre'),
    meta: `free:seo.page.${key}`,
    index: true,
    ns: ['free'],
  })),
  {
    path: '/exercices-brevet-maths',
    load: () => import('../../pages/free/Exercices'),
    meta: 'free:seo.exercises',
    index: true,
    ns: ['free'],
  },
  ...CHAPTERS.map((code) => ({
    path: `/exercices-brevet-maths/${code}`,
    load: () => import('../../pages/free/Exercices'),
    meta: `free:seo.chapter.${code}`,
    index: true,
    ns: ['free'],
  })),
  {
    path: '/controles-maths-3e',
    load: () => import('../../pages/free/Controles'),
    meta: 'free:seo.tests',
    index: true,
    ns: ['free'],
  },
  {
    path: '/formules-maths-brevet',
    load: () => import('../../pages/free/Formules'),
    meta: 'free:seo.formulas',
    index: true,
    ns: ['free'],
  },
  {
    path: '/planning-revision-brevet',
    load: () => import('../../pages/free/Planning'),
    meta: 'free:seo.planning',
    index: true,
    ns: ['free'],
  },
  {
    path: '/calcul-note-brevet',
    load: () => import('../../pages/free/CalculNote'),
    meta: 'free:seo.mark',
    index: true,
    ns: ['free'],
  },
  {
    path: '/brevet-2027-parents',
    load: () => import('../../pages/free/BrevetParents'),
    meta: 'free:seo.parents',
    index: true,
    ns: ['free'],
  },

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
