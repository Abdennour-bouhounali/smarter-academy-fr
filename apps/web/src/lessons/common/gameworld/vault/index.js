/**
 * WHAT THE LESSONS OF « Résoudre des équations » IMPORT for their yard: everything a slab-yard lesson does (the
 * panels, the written answers — the SAME engine), plus the locks, the exact mathematics and the claims that were the
 * vault's. The vault itself — its world, its skin, its stylesheet — is DELETED (founder, 2026-12-10); what is left
 * here goes when those lessons get their own worlds on kit2d. A lesson's `world/` imports from HERE only.
 */
export * from '../slabYard';
export { sorter, gauge, priority, dials, mirror, plate, C } from './locks';
export * as V from './math';
export { fractionOf, solutionOf, rootsOf, squareRootsOf, numbersOf, makeWave, isRight, runOf } from './rules';
