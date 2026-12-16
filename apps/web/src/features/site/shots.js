import STRIP from './shots.json';

/**
 * REAL screens of real lessons (1366×768, taken in the platform), by lesson code. The strip of the home page shows them in
 * this order, each with the question of its place: `marketing:shots.<code>`. Adding one = the file in `img/` + its line in
 * `shots.json` (data: shared code names no lesson, lessonPack.test.js).
 */
const files = import.meta.glob('./img/*.webp', { eager: true, query: '?url', import: 'default' });
const url = (name) => files[`./img/${name}.webp`];

/** The screen of a lesson, or undefined. */
export const shotOf = (code) => (STRIP.includes(code) ? url(code) : undefined);
export const brevetCopy = url('brevet-copy');
export const pythagorePoster = url('pythagore-scene');
export const strip = STRIP.map((code) => ({ code, src: url(code) }));
