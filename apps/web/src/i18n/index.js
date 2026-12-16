// The strings of the interface, one JSON per namespace (docs/architecture/FRENCH_LANGUAGE_CONTRACT.md).
//
// ONE language: French. There is no language switch and no second locale. The i18next language is `fr`, so i18next
// applies the French plural rules (`_one` for 0 and 1, `_other` from 2) — `Intl` formats still take `LOCALE`
// (fr-FR, ../locale.js). The JSON files live under `locales/fr/`.
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

/** The i18next language of the product: French, with the French plural rules. */
export const LANGUAGE = 'fr';
import common from './locales/fr/common.json';
import nav from './locales/fr/nav.json';
import auth from './locales/fr/auth.json';
import access from './locales/fr/access.json';
// Le CHROME du moteur de leçon (navigation entre modules, libellés des
// questions du kit, test final, diagnostic). Pas le CONTENU pédagogique :
// celui-ci est écrit directement dans chaque leçon. Voir apps/web/src/lessons/common/.
import lesson from './locales/fr/lesson.json';
// L'espace élève : tableau de bord, catalogue, exploration, profil,
// progression. Le CHROME de l'espace, pas le contenu des leçons.
import student from './locales/fr/student.json';
// Les pages VISITEUR (accueil, méthode, mission, FAQ, pied de page, palette
// de commandes). Le discours produit, pas le contenu pédagogique.
import marketing from './locales/fr/marketing.json';

// ── Le namespace CHARGÉ À LA DEMANDE : `mathlab` ─────────────────────────
// Le chrome de « L'atelier » (Math Lab) — instruments et accueil,
// ≈ 250 Ko de JSON qui partaient dans le lot d'entrée de CHAQUE visiteur.
// Il n'est lu que par features/mathlab, dont chaque écran est derrière une
// frontière <Suspense> : les pages /atelier (lots paresseux sous
// StudentLayout / TeacherLayout) et le calque posé sur la leçon
// (MathLabOverlayProvider). Le seul libellé rendu sur une page de leçon
// (« L'atelier », MathLabEntryButton) vit dans `lesson`.
//
// `useTranslation('mathlab')` SUSPEND jusqu'à l'arrivée du catalogue : la
// frontière montre son repli, puis le texte complet — jamais une clé
// brute. Un namespace ajouté ici doit donc n'être lu QUE sous une telle
// frontière, jamais par un composant partagé. Voir
// docs/architecture/BUNDLE_BOUNDARIES.md.
const ON_DEMAND_NAMESPACES = {
  // « Administration » : le chrome du panneau d'administration (≈ 22 Ko gzip). Lu seulement par pages/admin et
  // components/admin, sous AdminLayout (lot paresseux) ; App.jsx le demande EN MÊME TEMPS que le lot du cadre
  // (`preloadNamespace`). Ses primitives partagées avec l'espace enseignant et « Ma classe » (Modal, FilterBar,
  // DataTable, states) lisent `common › ui.*`, livré avec l'application : un dialogue ne suspend jamais.
  admin: () => import('./locales/fr/admin.json'),
  // « Espace professeur » : ses classes, ses élèves, sa formule (≈ 11 Ko gzip). Lu seulement sous TeacherLayout (lot
  // paresseux, demandé avec lui) et par trois composants rendus POUR un enseignant ailleurs : la carte de la banque d'exercices
  // (TeacherPracticeEntry), PracticeHub et TeacherLessonActions. Un élève ne le télécharge jamais.
  teacher: () => import('./locales/fr/teacher.json'),
  mathlab: () => import('./locales/fr/mathlab.json'),
  // « Défi du jour » : les écrans du défi (élève, onglet enseignant, mode
  // d'affichage). Chacun est un lot paresseux sous <Suspense> ; la carte de
  // l'accueil et l'onglet de la classe lisent `student` / `teacher`.
  challenge: () => import('./locales/fr/challenge.json'),
  // « Madar » (l'Espace jeux) : le jeu (page élève plein écran, onglet de la classe, écran du
  // tableau). Lus seulement par ces lots paresseux ; le libellé de navigation
  // vit dans `nav`, celui de l'onglet dans `teacher`.
  madar: () => import('./locales/fr/madar.json'),
  // « La fiche du professeur » : la page de préparation de l'enseignant
  // (pages/teacher/LessonMemoPage.jsx, lot paresseux, sa propre <Suspense>).
  // Les deux libellés des boutons qui y mènent vivent dans `teacher`.
  memo: () => import('./locales/fr/memo.json'),
  // « Visite guidée » : les textes des visites guidées, lus seulement par
  // features/tours/TourOverlay (lot paresseux, sous sa propre <Suspense>).
  // Le libellé du bouton « Visite de la page » vit dans `nav`.
  tour: () => import('./locales/fr/tour.json'),
  // Le contenu gratuit des pages visiteur (brevet blanc, automatismes, Thalès…, FREE_CONTENT.md). Lu seulement par
  // pages/free et features/free ; leurs titres et descriptions de recherche y sont aussi (`free.seo`).
  free: () => import('./locales/fr/free.json'),
  // « Espace parent », le parent du profil élève, le guide de protection de l'appareil (PARENT_SPACE.md).
  family: () => import('./locales/fr/family.json'),
  // « Espace établissement », l'espace du directeur d'un établissement (SCHOOL_ADMIN_SPACE.md).
  idara: () => import('./locales/fr/idara.json'),
  // « Le labo des énigmes » : l'échelle des défis, l'espace de travail, la relecture (THINKING_LAB.md).
  // Lu seulement sous la frontière paresseuse de /espace/enigmes ; le libellé de navigation vit dans `nav`.
  thinking: () => import('./locales/fr/thinking.json'),
  thinkingSpace: () => import('./locales/fr/thinkingSpace.json'),
  // « Ma boussole » : la jauge de départ, le rapport et la semaine (YEAR_COMPASS.md). Lu seulement sous la
  // frontière paresseuse de /espace/boussole ; la carte de l'accueil lit `student.compassCard`.
  compass: () => import('./locales/fr/compass.json'),
  // « Brevet blanc » : la copie d'entraînement sur plusieurs chapitres (/espace/brevet-blanc, features/brevet/).
  brevet: () => import('./locales/fr/brevet.json'),
  // « Codes de groupe » : l'écran de l'administrateur, la fiche imprimable et « J'ai un code » du parent
  // (features/access/association/, chacun lot paresseux sous <Suspense>).
  association: () => import('./locales/fr/association.json'),
  // « Abonnement » : le paiement en ligne, pour l'élève et pour le parent (features/billing/).
  billing: () => import('./locales/fr/billing.json'),
  // « Pour les parents » : la première page publique écrite pour le parent (/parents). Lu seulement par
  // pages/ParentsLanding.jsx, lot paresseux demandé avec son texte (App.jsx).
  parents: () => import('./locales/fr/parents.json'),
};

const onDemandBackend = {
  type: 'backend',
  init() {},
  read(language, namespace, callback) {
    const load = ON_DEMAND_NAMESPACES[namespace];
    if (!load) return callback(null, {});
    load().then((module) => callback(null, module.default), (error) => callback(error, null));
  },
};

i18n.use(onDemandBackend).use(initReactI18next).init({
  lng: LANGUAGE,
  fallbackLng: LANGUAGE,
  resources: {
    [LANGUAGE]: { common, nav, auth, access, lesson, student, marketing },
  },
  // Les namespaces ci-dessus sont livrés avec l'application ; les autres
  // passent par `onDemandBackend`.
  partialBundledLanguages: true,
  defaultNS: 'common',
  // Chargés à l'initialisation. Les namespaces à la demande n'y sont PAS : chacun est demandé par le
  // premier `useTranslation('<ns>')`, ou plus tôt par `preloadNamespace`.
  ns: ['common', 'nav', 'auth', 'access', 'lesson', 'student', 'marketing'],
  interpolation: { escapeValue: false }, // React already escapes.
  returnEmptyString: false,
});

/**
 * Demande un namespace à la demande SANS attendre : à appeler dans le `lazy()` du cadre qui le lit, pour que
 * le texte voyage en parallèle du lot au lieu de le suivre (BUNDLE_BOUNDARIES.md §4 règle 11).
 */
export function preloadNamespace(namespace) {
  i18n.loadNamespaces(namespace);
}

export default i18n;
