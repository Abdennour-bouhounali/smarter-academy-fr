/**
 * WHERE A STUDENT LANDS IN A V2 LESSON (LESSON_V2.md §2): the lesson's address is HIS HOME of the lesson; its game world
 * is at the same address with `?monde=1`. One place says it, read by the home (`LessonIndex`), by the loading screen
 * (`LessonWaiting`) and by the links that go straight into the world.
 */
const WORLD_PARAM = 'monde';

export const worldPath = (basePath) => `${basePath}?${WORLD_PARAM}=1`;

/**
 * A WORLD A LESSON KEPT (2026-12-03): a lesson that moved to a new world may keep its previous one playable at
 * `?monde=<word>` (`gameworld/tunable/Tunable.jsx › lesson.keep`, e.g. `?monde=galerie`). The word, or null.
 */
export const worldVersion = (params) => {
  const v = params.get(WORLD_PARAM);
  return v && v !== '1' && /^[a-z]{3,16}$/.test(v) ? v : null;
};

/** Is this address the world itself? `params` is a URLSearchParams (the router's, or the window's). */
export const opensWorldNow = (params) => params.get(WORLD_PARAM) === '1' || worldVersion(params) !== null;

/**
 * A TEACHER OR AN ADMIN IN THE WORLD (owner, 2026-12-08: « the teacher always has the access to all stages, without
 * passing through all of them … in all lessons »). Whoever reads lessons freely (`learningViewer.freeNavigation`) and
 * asks for the world — « Essayer comme un élève » (`?apercu=eleve`) or the world's own address (`?monde=1`,
 * `?monde=<word>`) — plays it as the TEACHER'S PREVIEW: every stage of the map open from the start, none done, nothing
 * written or sent. ONE decision, here; `LessonIndex` passes it to every world as `preview`, `LessonWaiting` reads the
 * same. A world never guesses the role. His plain lesson address stays his card « Pour le professeur ».
 */
const PREVIEW_PARAM = 'apercu';
export const teacherInWorld = (freeNavigation, params) =>
  Boolean(freeNavigation) && (params.get(PREVIEW_PARAM) === 'eleve' || opensWorldNow(params));

/**
 * THE LESSON'S TOOLS, OPENED WITH NO WORLD (owner, 2026-11-26): « Espace brevet » and « Mon labo » are at the lesson's
 * address with `?outil=<tool>` — the 3D world is NOT loaded (`LessonIndex`, `gameworld/LessonToolsLoader`). Closing one
 * comes back to the home. (« Fiche de connaissances », `?outil=fiche`, was deleted by the owner on 2026-12-09.)
 */
const TOOLS = ['entrainement', 'labo'];
export const toolPath = (basePath, tool) => `${basePath}?outil=${tool}`;
export const toolAsked = (params) => (TOOLS.includes(params.get('outil')) ? params.get('outil') : null);

/** A game level is played IN the world: the tools send the student there, straight on that run (kit/LessonWorld.jsx). */
export const levelPath = (basePath, node, level) => `${worldPath(basePath)}&jouer=${node}:${level}`;
export const levelAsked = (params) => {
  const m = opensWorldNow(params) && /^(\d+):(\d+)$/.exec(params.get('jouer') ?? '');
  return m ? { node: Number(m[1]), level: Number(m[2]) } : null;
};

/**
 * « RÉVISION » of a lesson — its deck (`features/revision`): where a screen of the kit sends a student who must work on a
 * rule again (it used to open the knowledge page, deleted on 2026-12-09). A kit screen is rendered outside a router in
 * its tests, so it goes there through the history, which the router listens to.
 */
const revisionPath = (lessonId) => `/espace/revision/${lessonId}`;
export const goToRevision = (lessonId) => {
  if (typeof window === 'undefined' || !lessonId) return;
  window.history.pushState({}, '', revisionPath(lessonId));
  window.dispatchEvent(new PopStateEvent('popstate'));
};
