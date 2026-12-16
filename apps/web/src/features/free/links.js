/** The addresses of the free pages (features/site/publicPages.js holds the list itself). */
export const PATHS = {
  hub: '/brevet-maths',
  reference: '/sujets-de-reference-brevet-maths',
  mock: '/brevet-blanc-maths',
  series: '/automatismes-brevet-maths',
  chapters: '/3e',
  exercises: '/exercices-brevet-maths',
  tests: '/controles-maths-3e',
  formulas: '/formules-maths-brevet',
  planning: '/planning-revision-brevet',
  mark: '/calcul-note-brevet',
  parents: '/brevet-2027-parents',
};
/** The chapters that have a whole page (content/pages.js), and the chapter of the programme each belongs to. */
export const CHAPTER_PAGES = {
  thales: { path: '/3e/theoreme-de-thales', code: 'thales-et-triangles-semblables' },
  pythagore: { path: '/3e/theoreme-de-pythagore', code: 'trigonometrie' },
  trigonometrie: { path: '/3e/trigonometrie', code: 'trigonometrie' },
  litteral: { path: '/3e/calcul-litteral', code: 'developper-et-factoriser' },
  affine: { path: '/3e/fonction-affine', code: 'fonctions-lineaires-et-affines' },
};
/** The page of a chapter of the programme; Pythagoras is a help for trigonometry, not its page. */
export const pageOf = (code) =>
  Object.entries(CHAPTER_PAGES).find(([key, page]) => key !== 'pythagore' && page.code === code)?.[1].path;

export const EXAM_COUNT = 3;
const mockPath = (number) => `${PATHS.mock}/n${number}`;
/** The ministry's two reference papers. */
const referencePath = (number) => `${PATHS.reference}/n${number}`;
export const seriesPath = (number) => `${PATHS.series}?serie=${number}`;
export const exercisesPath = (chapter) => `${PATHS.exercises}/${chapter}`;
/** Where a pupil who lost points in a chapter goes. */
export const chapterPath = (chapter) => pageOf(chapter) ?? exercisesPath(chapter);
/** What is known of a paper by the name of its copy: its address, the key of its name, its two sheets. */
export function paperLinks(kind) {
  const [type, n] = kind.split('-');
  const number = Number(n);
  if (type === 'serie') return { to: seriesPath(number), name: 'sit.seriesName' };
  return type === 'officiel'
    ? {
        to: referencePath(number),
        name: 'reference.name',
        sheet: SHEET.reference(number),
        fix: SHEET.referenceFix(number),
      }
    : { to: mockPath(number), name: 'mocks.name', sheet: SHEET.paper(number), fix: SHEET.fix(number) };
}
/** The papers of two hours: the ministry's two first. */
export const REFERENCE_KINDS = ['officiel-1', 'officiel-2'];
export const EXAM_KINDS = Array.from({ length: EXAM_COUNT }, (_, i) => `exam-${i + 1}`);
/** An address by its name: one of PATHS, or a chapter page. */
export const pathTo = (key) => PATHS[key] ?? CHAPTER_PAGES[key].path;

/** The sheets to print, made by scripts/free-content/make-pdf.mjs: the file and the picture of its first page. */
export const pdf = (name) => `/pdf/${name}.pdf`;
export const pdfPicture = (name) => `/pdf/${name}.webp`;
/** A paper of two hours also has the picture of its second page: the first one is the cover. */
export const pdfSecond = (name) => `/pdf/${name}-page-2.webp`;
export const SHEET = {
  /** the ministry's own file, unchanged */
  reference: (number) => `sujet-de-reference-brevet-maths-n${number}`,
  referenceFix: (number) => `corrige-sujet-de-reference-maths-n${number}`,
  paper: (number) => `brevet-blanc-maths-n${number}-sujet`,
  fix: (number) => `brevet-blanc-maths-n${number}-corrige`,
  series: (number) => `automatismes-brevet-maths-serie-${number}`,
  test: (chapter) => `controle-3e-${chapter}`,
  formulas: () => 'formules-maths-brevet',
};

/** The maths paper of the 2027 session: Monday 28 June, from 10 h to 12 h. */
export const EXAM_DAY = new Date(2027, 5, 28);
