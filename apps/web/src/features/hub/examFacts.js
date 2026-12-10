/**
 * Where he is in a lesson's « Espace brevet » (its staircase of five levels), read from the lesson's save with nothing
 * loaded: the level to sit next, his last mark, whether he started. Read by the lesson's home (its billboard) and by
 * the chapter's street (each shop's plate), so both say the same thing.
 */
import { readSave } from '../../lessons/common/gameworld/kit/saveSync';

/** Where he is in « Espace brevet », read from the lesson's save with nothing loaded. */
export function examFacts(lessonId) {
  const best = readSave(lessonId)?.exam?.best ?? {};
  const passed = Object.keys(best)
    .map(Number)
    .filter((n) => best[n]?.stars > 0);
  const level = Math.min(5, (passed.length ? Math.max(...passed) : 0) + 1);
  const last = best[Math.max(0, ...Object.keys(best).map(Number))] ?? null;
  const fmt = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
  return { level, mark: last ? `${fmt(last.mark)}/${fmt(last.total)}` : null, started: Boolean(last) };
}
