/**
 * WHAT A LESSON OF « LA GALERIE DES NOMBRES » IMPORTS (GAME_WORLD.md « The gallery »): the rounds an arch opens are the
 * slab yard's (the written answers, the exam sheet, the revision page), the claims are the vault's — plus this world's
 * own rules and the mathematics of its machines. A lesson's `world/` imports from HERE only. A step of `yard.steps` is
 *   { id, name, icon, module?, text, bravo, quiz: { intro?, items: [{ skill, q, o, a, why, no? }], skills } }  the warm-up
 *   { id, name, icon, module?, key?, bravo, machine: { kind: 'kiosk' | 'battery' | 'reverse', … } }             a machine
 *   { id, name, icon, module?, text, bravo, rounds: [() => round, …] }                                           an arch
 * and `yard.gates` the puzzles of « Les portiques » (`gateOf` refuses one that has not exactly one path).
 */
export * from '../vault';
export { frTex } from './rules';
export { fnOf, curveOf, productOf, checkOf } from './functions';
