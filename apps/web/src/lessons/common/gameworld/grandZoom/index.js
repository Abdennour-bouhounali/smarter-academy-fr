/**
 * WHAT A LESSON OF « LE GRAND ZOOM » IMPORTS (GAME_WORLD.md « The great zoom »): the rounds an arch opens are the slab
 * yard's (the written answers, the exam sheet, the revision page), the claims are the vault's — plus this world's own
 * rules. A lesson's `world/` imports from HERE only. A step of `yard.steps` is one of
 *   { id, name, icon, module?, bravo, quiz: { intro?, items: [{ skill, q, o, a, why }], skills } }        the warm-up road
 *   { id, name, icon, module?, key?, bravo, machine: { kind: 'winch' | 'counter' | 'beam' | 'cable', … } } a machine
 *   { id, name, icon, module?, bravo, rounds: [() => round, …] }                                           an arch
 * (`machines.js` says what each kind of machine takes; `rules.js` refuses data it cannot play.)
 */
export * from '../vault';
export { winchOf, ruleOf, beamOf, sciOf, cableOf, cutOf, frTex } from './rules';
