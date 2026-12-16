import { Activity, BookOpen, CreditCard, House, Library, Settings, Users, Wrench } from 'lucide-react';
import { isFeatureOn } from '../config/features';

/**
 * LES ESPACES DU PANNEAU D'ADMINISTRATION (docs/architecture/ADMIN_PANEL_ARCHITECTURE.md §4 ; propriétaire,
 * 2026-12-16 : la barre unique de trente liens était « a mess », il veut passer d'un sujet à un autre d'un geste).
 *
 * Un ESPACE = un sujet (l'usage, le contenu, les personnes, l'argent, les livres, la technique, les réglages). La barre
 * ne montre que les espaces ; les pages d'un espace sont ses onglets, en haut ; Ctrl + K va à n'importe quelle page. Les
 * trois se dérivent d'ici : des DONNÉES, pas du balisage — ajouter une page = une ligne.
 *
 * `labelKey` → catalogue `admin` (i18n/locales/fr/admin.json), jamais un texte. `end: true` sur un chemin qui est le
 * préfixe d'un autre. `signal` : la clé du compte « à traiter » que sert `/admin/signals` (une pastille).
 * `feature` : montré seulement quand elle est allumée (config/features.js).
 * `roles` : qui voit. Absent = l'administrateur seul. Le gestionnaire de la librairie (`book_manager`, BOOKS_STORE.md
 * §6ter) ne voit que « Livres » et son compte — la vraie porte reste serveur (`can:books`).
 */
const BOOKS_ROLES = ['admin', 'book_manager'];

export const adminSpaces = [
  {
    id: 'home',
    labelKey: 'spaces.home',
    icon: House,
    links: [{ labelKey: 'nav.dashboard', path: '/admin', end: true }],
  },
  {
    // Où va le temps des élèves (USAGE_TRACKING.md), puis ce qu'ils apprennent.
    id: 'usage',
    labelKey: 'spaces.usage',
    icon: Activity,
    links: [
      { labelKey: 'nav.usageOverview', path: '/admin/usage', end: true },
      { labelKey: 'nav.usageLessons', path: '/admin/usage/lecons' },
      { labelKey: 'nav.usageActivities', path: '/admin/usage/activites' },
      { labelKey: 'nav.usageRhythm', path: '/admin/usage/rythme' },
      { labelKey: 'nav.usageThemes', path: '/admin/usage/allures' },
      { labelKey: 'nav.analyticsLearning', path: '/admin/analytics/apprentissage' },
      { labelKey: 'nav.analyticsPlatform', path: '/admin/analytics/plateforme' },
    ],
  },
  {
    id: 'content',
    labelKey: 'spaces.content',
    icon: BookOpen,
    signal: 'content',
    links: [
      { labelKey: 'nav.lessons', path: '/admin/contenu/lecons' },
      { labelKey: 'nav.exercises', path: '/admin/contenu/exercices' },
      { labelKey: 'nav.analyticsContent', path: '/admin/analytics/contenu' },
      { labelKey: 'nav.analyticsPoints', path: '/admin/analytics/points' },
      { labelKey: 'nav.reports', path: '/admin/signalements', signal: 'content' },
      { labelKey: 'nav.dailyChallenge', path: '/admin/offres/defi-quotidien', feature: 'dailyChallenge' },
    ],
  },
  {
    // Les élèves, les professeurs et leurs classes, les établissements (SCHOOL_ADMIN_SPACE.md §5), et qui nous écrit.
    id: 'people',
    labelKey: 'spaces.people',
    icon: Users,
    links: [
      { labelKey: 'nav.students', path: '/admin/eleves' },
      { labelKey: 'nav.teachers', path: '/admin/enseignants' },
      { labelKey: 'nav.classrooms', path: '/admin/classes' },
      { labelKey: 'nav.schools', path: '/admin/etablissements' },
      { labelKey: 'nav.contactMessages', path: '/admin/systeme/messages' },
    ],
  },
  {
    // Le modèle commercial : formules, demandes, abonnements, limites, et l'accès par code.
    id: 'commerce',
    labelKey: 'spaces.commerce',
    icon: CreditCard,
    signal: 'commerce',
    links: [
      { labelKey: 'nav.plansAll', path: '/admin/offres', end: true },
      { labelKey: 'nav.plansRequests', path: '/admin/offres/demandes', signal: 'commerce' },
      { labelKey: 'nav.plansSubscriptions', path: '/admin/offres/abonnements' },
      { labelKey: 'nav.accessLimits', path: '/admin/offres/acces' },
      { labelKey: 'nav.activationCodes', path: '/admin/codes-activation', end: true },
      { labelKey: 'nav.activationBatches', path: '/admin/codes-activation/lots' },
      { labelKey: 'nav.associationCodes', path: '/admin/codes-association' },
    ],
  },
  {
    // La librairie : livres papier vendus sans paiement en ligne (BOOKS_STORE.md).
    id: 'books',
    labelKey: 'spaces.books',
    icon: Library,
    roles: BOOKS_ROLES,
    feature: 'books',
    links: [
      { labelKey: 'nav.booksOrders', path: '/admin/livres/commandes', roles: BOOKS_ROLES },
      { labelKey: 'nav.booksCatalog', path: '/admin/livres', end: true, roles: BOOKS_ROLES },
      { labelKey: 'nav.booksMessages', path: '/admin/livres/messages', roles: BOOKS_ROLES },
      // « Gestionnaires de la librairie » : l'administrateur seul les crée.
      { labelKey: 'nav.booksManagers', path: '/admin/livres/gestionnaires' },
    ],
  },
  {
    id: 'technical',
    labelKey: 'spaces.technical',
    icon: Wrench,
    links: [
      { labelKey: 'nav.registryHealth', path: '/admin/systeme/coherence' },
      { labelKey: 'nav.activityLog', path: '/admin/systeme/journal' },
    ],
  },
  {
    // Les interrupteurs de la plateforme, les notifications, et son propre compte.
    id: 'settings',
    labelKey: 'spaces.settings',
    icon: Settings,
    roles: BOOKS_ROLES,
    links: [
      { labelKey: 'nav.platformSettings', path: '/admin/reglages' },
      { labelKey: 'nav.accountProfile', path: '/admin/compte', end: true, roles: BOOKS_ROLES },
      { labelKey: 'nav.accountSecurity', path: '/admin/compte/securite', roles: BOOKS_ROLES },
    ],
  },
];

/** Tous les liens à plat. */
export const adminNavLinks = adminSpaces.flatMap((space) => space.links);

const visibleTo = (item, role) => (item.roles ?? ['admin']).includes(role) && (!item.feature || isFeatureOn(item.feature));

/** Les espaces que voit un rôle : l'administrateur tout, le gestionnaire de la librairie « Livres » et son compte. */
export function adminSpacesFor(role) {
  return adminSpaces
    .filter((space) => visibleTo(space, role))
    .map((space) => ({ ...space, links: space.links.filter((link) => visibleTo(link, role)) }))
    .filter((space) => space.links.length > 0);
}

/**
 * Où l'on est : { space, link } — le lien dont le chemin couvre l'adresse de plus près. Une fiche (`/admin/eleves/12`)
 * est dans l'espace de sa liste, même sous un lien `end` : une formule ouverte reste dans « Formules ».
 */
export function locateAdmin(spaces, pathname) {
  let best = null;
  for (const space of spaces) {
    for (const link of space.links) {
      const here = pathname === link.path || (link.path !== '/admin' && pathname.startsWith(`${link.path}/`));
      if (here && (!best || link.path.length > best.link.path.length)) best = { space, link };
    }
  }
  return best;
}
