import units from 'virtual:site-programme';

/** The colour of a chapter's number, by theme of the programme. */
const COLOR = {
  nombres_calculs: '#A5B4FC',
  organisation_gestion_donnees_fonctions: '#8BE9F7',
  espace_geometrie: '#DDD6FE',
  grandeurs_mesures: '#FFD25E',
  algorithmique_programmation: '#A7EBC9',
};
export const CHAPTERS = units.map((u) => ({ code: u.code, number: u.number, title: u.title, color: COLOR[u.theme] }));
export const chapterOf = (code) => CHAPTERS.find((c) => c.code === code);
/** « Multiples et diviseurs » inside a sentence: « multiples et diviseurs », but « Thalès ». */
export const inSentence = (title) =>
  /^(Thalès|Pythagore)/.test(title) ? title : title[0].toLowerCase() + title.slice(1);
/** The chapter of a test: one of the programme, or Pythagoras (4e, asked every year at the brevet). */
export const testName = (key) => chapterOf(key)?.title ?? 'Le théorème de Pythagore';
