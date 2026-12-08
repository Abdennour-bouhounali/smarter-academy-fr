/**
 * WHAT AN ISLAND LESSON IMPORTS (GAME_WORLD.md « The island »): the rounds an arch opens are the slab yard's (the run,
 * the written answers, the exam sheet, the revision page), the claims and the exact mathematics are the vault's — plus
 * the island's own rules. A lesson's `world/` imports from HERE only. A step of `yard.steps` is either
 *   { id, name, icon, module?, key?, bravo, station: { who, coat, cap, each, text, pans, unit, xName, zones, answer } }
 * (an arm of sea: `rules.js › stationOf` says what `text` holds), or
 *   { id, name, icon, module?, key?, bravo, place?: 'lighthouse' | 'chest', rounds: [() => round, …] }   (an arch).
 */
export * from '../vault';
export { stationOf } from './rules';
