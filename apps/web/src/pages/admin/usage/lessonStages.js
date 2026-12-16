/**
 * LES ÉTAPES D'UNE LEÇON, dans l'ordre où l'élève les rencontre (docs/architecture/USAGE_TRACKING.md §4). Le serveur
 * rend un code par partie ; le nom et l'ordre sont dans le contenu de la leçon (`world/story.js`), chargé ici à la
 * demande. Une leçon dont le contenu ne se charge pas montre ses codes : la mesure ne se perd pas.
 */
import { loadWorldContent } from '../../../lessons/worldPreload';

/** Les arrêts de la leçon : [{ id, icon, name }], du check-up à la dernière épreuve. */
export async function loadStops(code) {
  const content = await loadWorldContent(code).catch(() => null);
  if (content?.express) return (await import('../../../lessons/common/gameworld/ligneExpress/rules')).ROUTE;
  const story = content?.story;
  if (!story?.places) return [];
  return [
    { id: 'check', icon: '🩺', name: story.check?.title ?? 'Le check-up' },
    ...story.places.map(({ id, icon, name }) => ({ id, icon, name })),
    { id: 'rush', icon: '🏁', name: story.rush?.title ?? 'La dernière épreuve' },
  ];
}

// Ce qui entoure les arrêts, commun à toutes les leçons : avant la route, puis après elle. Leurs noms : admin.json › usage.part.
const BEFORE = ['accueil', 'monde', 'intro', 'hook'];
const AFTER = ['ride', 'end', 'outing', 'niveau', 'labo', 'entrainement'];

/**
 * Les lignes de l'écran, dans l'ordre de la leçon. Un arrêt que personne n'a atteint est une ligne à zéro (c'est une
 * réponse) ; une partie commune sans mesure n'est pas montrée ; une partie inconnue vient en dernier, sous son code.
 * @returns {{key: string, stop: boolean, icon?: string, name?: string, students: number, seconds: number, visits: number, medianSeconds: number|null}[]}
 */
export function rowsOf(parts, stops) {
  const none = { students: 0, seconds: 0, visits: 0, medianSeconds: null };
  const inWorld = new Map(parts.filter((p) => p.space === 'lesson').map((p) => [p.part || 'accueil', p]));
  const pick = (key, more) => {
    const { students, seconds, visits, medianSeconds } = inWorld.get(key) ?? none;
    inWorld.delete(key);
    return { key, ...more, students, seconds, visits, medianSeconds };
  };
  const known = (keys) => keys.filter((k) => inWorld.has(k)).map((k) => pick(k, { stop: false }));
  const route = stops.map((s) => ({ ...s }));
  const rows = [...known(BEFORE), ...route.map((s) => pick(s.id, { stop: true, icon: s.icon, name: s.name })), ...known(AFTER)];
  // les exercices et la révision de la leçon : d'autres pages, le même travail
  for (const space of ['practice', 'revision']) {
    const own = parts.filter((p) => p.space === space);
    if (own.length) rows.push({ ...none, ...own[0], key: space, stop: false });
  }
  return [...rows, ...[...inWorld.keys()].map((k) => pick(k, { stop: false, name: k }))];
}

/** Ce que les lignes disent d'un coup d'œil : l'arrêt le plus long, et la plus grosse perte d'élèves entre deux arrêts. */
export function insightsOf(rows, minStudents) {
  const stops = rows.filter((r) => r.stop);
  const seen = stops.filter((r) => r.students >= minStudents);
  const longest = seen.reduce((a, b) => ((b.medianSeconds ?? 0) > (a?.medianSeconds ?? 0) ? b : a), null);
  let drop = null;
  for (let i = 1; i < stops.length; i++) {
    const [from, to] = [stops[i - 1], stops[i]];
    const lost = from.students - to.students;
    if (from.students >= minStudents && lost > 0 && lost > (drop ? drop.from.students - drop.to.students : 0)) drop = { from, to };
  }
  return { longest, drop };
}
