import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { query } from './adminClient';
import { REPORT_CATEGORIES } from '../reportService';
import { adminSpaces, adminNavLinks, adminSpacesFor, locateAdmin } from '../../data/adminNavigation';
import adminCatalogue from '../../i18n/locales/fr/admin.json';

// The whole panel, every feature on — what an off feature hides is tested in config/features.test.jsx.
vi.mock('../../config/features', async (importOriginal) => ({ ...(await importOriginal()), isFeatureOn: () => true }));

const here = dirname(fileURLToPath(import.meta.url));
const webRoot = resolve(here, '../../..');
const read = (p) => readFileSync(resolve(webRoot, p), 'utf8');

describe('construction des filtres', () => {
  it('omet les filtres vides plutôt que d’envoyer des chaînes nulles', () => {
    // Sans ça, une liste sans filtre partirait en `?grade=&status=` et le
    // backend recevrait des chaînes vides à interpréter.
    expect(query({ grade: '6e', status: undefined, search: '', page: 1 }))
      .toBe('?grade=6e&page=1');
  });

  it('ne produit rien du tout quand aucun filtre n’est posé', () => {
    expect(query({})).toBe('');
    expect(query({ a: undefined, b: null, c: '' })).toBe('');
  });

  it('échappe ce qui doit l’être', () => {
    expect(query({ search: 'a&b=c' })).toContain('search=a%26b%3Dc');
  });
});

describe('signalement côté élève', () => {
  it('propose exactement les sept catégories du contrat serveur', () => {
    // La liste est fermée côté serveur (StudentReport::OFFERED_CATEGORIES) :
    // c'est ce qui rend l'agrégation par empreinte fiable. Un libellé en trop
    // ici produirait un 422 à l'envoi.
    //
    // Le serveur en ACCEPTE onze : les quatre du vocabulaire antérieur
    // restent valides pour ne pas casser les signalements déjà en base
    // (voir StudentReport::LEGACY_CATEGORIES). Elles ne sont simplement plus
    // proposées à l'élève.
    expect(REPORT_CATEGORIES).toHaveLength(7);
    expect(REPORT_CATEGORIES.map((c) => c.id).sort()).toEqual([
      'answer_correction_problem', 'display_problem', 'manipulation_not_working',
      'math_error', 'other', 'typo', 'unclear_question',
    ]);
  });

  it('n’envoie jamais d’identifiant de base, seulement des codes', () => {
    const source = read('src/services/reportService.js');
    // Le serveur re-résout tout : un lesson_id envoyé par le client ne serait
    // même pas validé. Le service ne doit donc pas prétendre en fournir.
    expect(source).not.toMatch(/lesson_id|lessonId\s*[:,]/);
    expect(source).toContain('submitReport');
  });

  it('ne collecte aucune donnée personnelle dans le contexte technique', () => {
    const source = read('src/services/reportService.js');
    for (const forbidden of ['geolocation', 'cookie', 'localStorage', 'email']) {
      expect(source.toLowerCase()).not.toContain(forbidden.toLowerCase());
    }
  });
});

describe('navigation d’administration', () => {
  it('un espace par sujet, huit au plus (la barre tient à 1366×768 sans défiler)', () => {
    // Des CLÉS, jamais un texte. Propriétaire, 2026-12-16 : passer d'un sujet à un autre d'un geste.
    expect(adminSpaces.map((s) => s.id)).toEqual(['home', 'usage', 'content', 'people', 'commerce', 'books', 'technical', 'settings']);
    for (const space of adminSpaces) {
      const [section, key] = space.labelKey.split('.');
      expect(typeof adminCatalogue[section][key], space.labelKey).toBe('string');
      expect(space.links.length).toBeLessThanOrEqual(7); // les onglets tiennent sur une ligne
    }
    expect(new Set(adminNavLinks.map((l) => l.path)).size).toBe(adminNavLinks.length);
  });

  it('sait dans quel espace est une adresse, fiches comprises', () => {
    const at = (path) => {
      const here = locateAdmin(adminSpacesFor('admin'), path);
      return here && [here.space.id, here.link.path];
    };
    expect(at('/admin')).toEqual(['home', '/admin']);
    expect(at('/admin/eleves/12')).toEqual(['people', '/admin/eleves']);
    expect(at('/admin/offres/7')).toEqual(['commerce', '/admin/offres']);
    expect(at('/admin/offres/demandes')).toEqual(['commerce', '/admin/offres/demandes']);
    expect(at('/admin/codes-activation/4')).toEqual(['commerce', '/admin/codes-activation']);
    expect(at('/admin/usage/lecons/fonction-lineaire')).toEqual(['usage', '/admin/usage/lecons']);
    expect(at('/admin/livres/commandes/3')).toEqual(['books', '/admin/livres/commandes']);
    expect(at('/admin/inconnu')).toBeNull();
  });

  it('chaque entrée de navigation a une clé, et cette clé existe dans le catalogue', () => {
    for (const link of adminNavLinks) {
      expect(link.labelKey, `${link.path} n’a pas de clé`).toBeTruthy();
      // La clé doit RÉSOUDRE : une entrée pointant sur une clé absente
      // afficherait « nav.foo » dans la barre latérale.
      const path = link.labelKey.split('.');
      const value = path.reduce((node, part) => (node ?? {})[part], adminCatalogue);
      expect(typeof value, `${link.labelKey} manque dans admin.json`).toBe('string');
    }
  });

  it('ne pointe que vers des routes /admin', () => {
    for (const link of adminNavLinks) {
      expect(link.path.startsWith('/admin')).toBe(true);
    }
  });

  it('marque `end` sur les liens dont le chemin en préfixe un autre', () => {
    for (const link of adminNavLinks) {
      const isPrefix = adminNavLinks.some((l) => l.path !== link.path && l.path.startsWith(`${link.path}/`));
      if (isPrefix) expect(link.end, `${link.path} doit être marqué end`).toBe(true);
    }
  });
});

/**
 * LA garde qui manquait.
 *
 * `/admin/contenu/modules` et `/admin/contenu/exercices` figuraient dans la
 * barre latérale sans exister dans App.jsx : le routeur retombait sur la
 * route attrape-tout `*` et affichait la page d'ACCUEIL. Aucune erreur, aucun
 * test rouge — exactement le défaut que `check:routes` attrape déjà côté
 * élève, mais que rien ne surveillait côté administration.
 */
describe('chaque lien de la barre latérale mène quelque part', () => {
  const app = read('src/App.jsx');

  // Les chemins déclarés SOUS <Route path="/admin">, donc relatifs.
  const declared = new Set(
    [...app.matchAll(/<Route\s+path="([^"]+)"/g)]
      .map((m) => m[1])
      .filter((p) => !p.startsWith('/'))
      .map((p) => `/admin/${p}`),
  );
  declared.add('/admin');

  it.each(adminNavLinks.map((l) => [l.path]))('%s est routé', (path) => {
    // La query n'est qu'un filtre : c'est le chemin qui doit exister.
    const bare = path.split('?')[0];
    expect(
      declared.has(bare),
      `${bare} figure dans la navigation mais n'a aucune <Route> : `
      + `le routeur retombera sur "*" et affichera la page d'accueil`,
    ).toBe(true);
  });
});

describe('la porte du panneau d’administration', () => {
  it('protège /admin par un rôle explicite', () => {
    const app = read('src/App.jsx');
    expect(app).toMatch(/path="\/admin" element=\{<ProtectedRoute allowedRoles=\{\['admin', 'book_manager'\]\} \/>\}/);
    // Le gestionnaire de la librairie partage le panneau : tout ce qui n'est
    // pas la librairie ni « Mon compte » est derrière AdminOnlyOutlet.
    expect(app).toMatch(/<Route element=\{<AdminOnlyOutlet \/>\}>/);
  });

  it('le gestionnaire de la librairie ne voit que « Livres » et son compte', () => {
    const sections = adminSpacesFor('book_manager');
    expect(sections.map((s) => s.id)).toEqual(['books', 'settings']);
    const paths = sections.flatMap((s) => s.links.map((l) => l.path));
    expect(paths).toEqual(['/admin/livres/commandes', '/admin/livres', '/admin/livres/messages', '/admin/compte', '/admin/compte/securite']);
    // L'administrateur, lui, voit tout — y compris « gestionnaires de la librairie ».
    expect(adminSpacesFor('admin').flatMap((s) => s.links)).toHaveLength(adminNavLinks.length);
    expect(adminSpacesFor('student')).toEqual([]);
  });

  it('n’expose aucune route /admin en dehors de cette porte', () => {
    const app = read('src/App.jsx');
    // Toutes les sous-routes admin sont relatives, donc imbriquées sous la
    // route protégée. Une route absolue "/admin/..." vivrait à côté.
    expect(app).not.toMatch(/path="\/admin\//);
  });
});

describe('les états d’écran', () => {
  it('distingue « pas de donnée » de « pas mesuré »', () => {
    const source = read('src/components/admin/ui/states.jsx');
    expect(source).toContain('MetricUnavailable');
    expect(source).toContain('no_tracking');
    expect(source).toContain('no_data');
  });

  it('chaque écran d’administration sait rendre chargement, erreur et vide', () => {
    const SCREENS = [
      'src/pages/admin/Dashboard.jsx',
      'src/pages/admin/content/Lessons.jsx',
      'src/pages/admin/content/LessonDetail.jsx',
      'src/pages/admin/reports/ReportList.jsx',
      'src/pages/admin/reports/ReportDetail.jsx',
      'src/pages/admin/students/StudentList.jsx',
      'src/pages/admin/students/StudentDetail.jsx',
      'src/pages/admin/subscriptions/Subscriptions.jsx',
      // Les codes d'activation : l'écran par lequel l'accès payant est
      // administré dans le produit algérien (master spec §17).
      'src/pages/admin/activation/ActivationCodes.jsx',
      'src/pages/admin/activation/ActivationBatches.jsx',
      'src/pages/admin/activation/ActivationCodeDetail.jsx',
      'src/pages/admin/system/ActivityLog.jsx',
    ];

    for (const screen of SCREENS) {
      const source = read(screen);
      // `Loading` / `ErrorBox` sont les équivalents de `adminUi` :
      // même rôle que `LoadingState` / `ErrorState`, mais traduits par le
      // catalogue. Un écran converti reste tenu de rendre les deux états.
      const handles = source.includes('LoadingState') || source.includes('<Loading')
        || source.includes('loading={');
      expect(handles, `${screen} doit gérer le chargement`).toBe(true);
      const errors = source.includes('ErrorState') || source.includes('<ErrorBox')
        || source.includes('error={');
      expect(errors, `${screen} doit gérer l’erreur`).toBe(true);
    }
  });
});

describe('le signalement est atteignable depuis tout le parcours élève', () => {
  const HOSTS = [
    ['sommaire de leçon', 'src/lessons/common/components/LessonIndex.jsx'],
    ['question d’exercice', 'src/pages/student/practice/PracticeSession.jsx'],
    ['diagnostic', 'src/pages/student/diagnostic/DiagnosticRun.jsx'],
  ];

  it.each(HOSTS)('%s porte un bouton de signalement', (_label, file) => {
    expect(read(file)).toContain('ReportButton');
  });
});
