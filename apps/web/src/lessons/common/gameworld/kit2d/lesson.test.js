// The lesson object of a kit2d world (lesson.js): the platform's part from the yard, the world's part from the story.
import { describe, it, expect } from 'vitest';
import { storyLesson } from './lesson';

const yard = {
  title: 'Une leçon',
  tagline: 'Son histoire',
  steps: [
    { id: 'a', key: { id: 'k1', name: 'la première clé', rule: 'Une règle.\nSa suite.' }, module: 1 },
    { id: 'b' },
    { id: 'c', key: { id: 'k2', name: 'la seconde clé', rule: 'Une autre règle.' }, module: 2 },
  ],
};
const story = { places: [{ id: 'p1' }] };

describe('storyLesson', () => {
  it('gives the platform the yard’s keys and rules, and the world its story', () => {
    const lesson = storyLesson({ yard, story });
    expect(lesson.story).toBe(story);
    expect(lesson.yard).toBe(yard);
    expect(lesson.keys).toEqual(['k1', 'k2']);
    expect(lesson.rules.k1.lines).toEqual(['Une règle.', 'Sa suite.']);
    expect(lesson.keysFromModules([2])).toEqual(['k2']);
    expect(lesson.text).toMatchObject({ title: 'Une leçon', subtitle: 'Son histoire' });
  });
  it('carries no road and no former world: a lesson has ONE world', () => {
    const lesson = storyLesson({ yard, story, road: { places: [] }, keep: { ancien: 'slab-yard' } });
    expect(lesson.road).toBeUndefined();
    expect(lesson.keep).toBeUndefined();
    expect(lesson.express).toBeUndefined();
  });
  it('Ligne Express gives its evening instead of a story', () => {
    const express = { stops: [] };
    const lesson = storyLesson({ yard, express });
    expect(lesson.express).toBe(express);
    expect(lesson.story).toBeUndefined();
  });
  it('refuses a lesson that gives its world nothing to play', () => {
    expect(() => storyLesson({ yard })).toThrow(/a story/);
  });
});
