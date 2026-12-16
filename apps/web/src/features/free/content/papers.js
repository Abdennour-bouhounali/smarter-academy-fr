/**
 * THE PAPERS a pupil can sit, by the name of their copy: the ministry's two (« officiel-1 »), our mock exams (« exam-2 »)
 * and the weekly series (« serie-14 »).
 */
import { EXAM_DAY } from '../links.js';
import { SERIES_COUNT, seriesOf } from './automatismes.js';
import { EXAM } from './mockExam1.js';
import { EXAM_2 } from './mockExam2.js';
import { EXAM_3 } from './mockExam3.js';
import { referenceOf } from './reference.js';
import { WRITING } from './shape.js';

export const EXAMS = [EXAM, EXAM_2, EXAM_3].map((exam) => ({ ...exam, writing: WRITING }));
const examOf = (number) => EXAMS[number - 1];

/** The Monday of series 1; a new one opens every Monday until the exam. */
const FIRST = new Date(2026, 11, 14);
export const mondayOf = (number) => new Date(2026, 11, 14 + 7 * (number - 1));
/** The last series open on that day: 1 at least, and all of them once the exam is over. */
export function openSeries(today) {
  const weeks = Math.floor(
    (new Date(today.getFullYear(), today.getMonth(), today.getDate()) - FIRST) / 864e5 / 7 + 0.01,
  );
  return today > EXAM_DAY ? SERIES_COUNT : Math.max(1, Math.min(SERIES_COUNT, weeks + 1));
}

/** @returns {{ exam: boolean, official: boolean, number: number, questions: object[], exercises: object[], writing: Array }} */
export function paperOf(kind) {
  const [type, n] = kind.split('-');
  const number = Number(n);
  if (type !== 'serie') {
    const official = type === 'officiel';
    const { auto, exercises, writing } = (official ? referenceOf : examOf)(number);
    return { exam: true, official, number, questions: auto, exercises, writing };
  }
  return { exam: false, official: false, number, questions: seriesOf(number), exercises: [], writing: [] };
}
