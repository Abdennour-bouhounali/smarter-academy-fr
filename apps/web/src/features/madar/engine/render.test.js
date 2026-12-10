import { describe, it, expect } from 'vitest';
import { projectPoint } from './render.js';

// The direction of « Saut d'orbite » is not a rule of the game: it is a choice of the screen. The rebuild had turned the
// world so that things came from the right (the reading direction of a French page); the owner asked for the game's
// original direction back (2026-12-09: « make the robot turning the other side as it was », « the direction of
// travel »): what comes arrives from the LEFT, Zéro's nose points left. This test pins that choice
// (docs/architecture/MADAR_GAME.md §2). The mirror that turned the world (`mirrorX`) is gone, and its test with it.
describe('orbit camera — the world comes from the left', () => {
  const frame = { cx: 200, cy: 150, R: 100 };

  it('the ship sits at the bottom of the orbit', () => {
    const [x, y] = projectPoint(1, 1, 0.8, frame);
    expect(x).toBeCloseTo(200);
    expect(y).toBeCloseTo(150 + 80);
  });

  it('an obstacle AHEAD of the ship is drawn on the left, and slides down to it as the ship advances', () => {
    const ahead = 1.4;
    const [x0, y0] = projectPoint(ahead, 1, 0.8, frame);
    const [x1, y1] = projectPoint(ahead, 1.3, 0.8, frame);
    expect(x0).toBeLessThan(200);
    expect(x1).toBeLessThan(200);
    expect(x1).toBeGreaterThan(x0);
    expect(y1).toBeGreaterThan(y0);
  });

  it('what the ship has passed is on the right', () => {
    const [x] = projectPoint(0.6, 1, 0.8, frame);
    expect(x).toBeGreaterThan(200);
  });

  it('the world is not mirrored: a quarter turn ahead is the far left of the orbit, at the planet’s height', () => {
    const [x, y] = projectPoint(1 + Math.PI / 2, 1, 0.8, frame);
    expect(x).toBeCloseTo(200 - 80);
    expect(y).toBeCloseTo(150);
  });
});
