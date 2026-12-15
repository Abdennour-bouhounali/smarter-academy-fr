/**
 * KIT2D GESTURES — tracks/: the named factories a verb takes as its ONE `track:` option (GESTURE_LIBRARY_DESIGN.md
 * §5.4 « Tracks »). PURE. Every track has toValue(pt), toPoint(v) and drag(id, { step }) — a ready bench `spec.drag`.
 *
 *   line({ from, to, min, max }) · axis(G, 'x' | 'y') · path(support) · angle({ centre, zero, minRadius, unwrap })
 *   diagonal('mean' | 'max' | 'x' | 'y' | vector) · lattice({ …, curve? }) · stops([{ v, at }], { rest, dead })
 *   log10({ from, to, e0, e1 }) · columns([{ x, max }], { unit, floor, halfWidth })
 */
export { angle } from './angle';
export { benchDrag, boundedFit, fromRuler, snapOf } from './base';
export { columns } from './columns';
export { diagonal } from './diagonal';
export { lattice } from './lattice';
export { axis, line } from './line';
export { expSteps, log10 } from './log';
export { path } from './path';
export { stops } from './stops';
