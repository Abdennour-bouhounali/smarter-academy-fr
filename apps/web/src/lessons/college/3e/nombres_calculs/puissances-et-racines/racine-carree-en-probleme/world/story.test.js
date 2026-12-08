// The story of « Le stand du club sciences »: playable by kit2d, its numbers re-computed, its voice clean.
import { describe, expect, it } from 'vitest';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { roundedOf } from '../../../../../../common/gameworld/tunable/root/root';
import { STORY } from './story';
import { spoken } from './voice';

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('the opening problem: √(6² + 3²) = √45 ≈ 6,71 > 6,5 — the reel is too short', () => {
    expect(6 ** 2 + 3 ** 2).toBe(45);
    expect(roundedOf(45, 2)).toBe(671);
    expect(671 > 650).toBe(true);
    expect(STORY.hook.right).toBe('no');
    const lines = STORY.hook.problem.lines.join(' ');
    expect(lines).toContain('[[45]]');
    expect(lines).toContain('[[√45]]');
    expect(lines).toContain('[[6,71]]');
    expect(lines).toContain('[[ne suffit pas|suffit]]');
  });
  it('a check-up or last-round question never lists its right answer among the wrong ones', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong.map(([t]) => t)).not.toContain(q.right);
      expect(q.wrong).toHaveLength(2);
    }
  });
  it('three windows, one per place, each named after what its place lived', () => {
    expect(Object.keys(STORY.windows)).toEqual(['cote', 'pythagore', 'precision']);
    for (const w of Object.values(STORY.windows)) expect(['square', 'tiles', 'ruler']).toContain(w.lab.kind);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(100);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}]|TODO|undefined/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$\\sqrt{45} \\approx 6{,}71$')).toBe('racine de 45 environ 6,71');
    expect(spoken('$c^2 = 20$')).toBe('c au carré égale 20');
  });
});
