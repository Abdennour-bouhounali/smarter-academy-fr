/**
 * WHAT A VAULT LESSON IMPORTS (GAME_WORLD.md « The vault »): everything a slab-yard lesson does (the screen, Zéro, the
 * panels, the arcade, the written answers — the SAME engine), plus the vault's own: its skin, its six locks, its exact
 * mathematics and its claims. A lesson's `world/` imports from HERE only.
 */
export * from '../slabYard';
export { VAULT_SKIN } from './skin';
export { sorter, gauge, priority, balance, dials, mirror, plate, C } from './locks';
export * as V from './math';
export {
  fractionOf,
  solutionOf,
  rootsOf,
  squareRootsOf,
  numbersOf,
  makeWave,
  isRight,
  runOf,
} from './rules';
