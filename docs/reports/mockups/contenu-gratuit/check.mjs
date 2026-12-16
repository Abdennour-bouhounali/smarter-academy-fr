// node check.mjs — the arithmetic of the pages: points, answers, and what the reader of answers accepts or refuses
import assert from 'node:assert'; import { EXAM, SERIE, THALES, FIG } from './data.js'; import { right } from './answer.js';
const sum = (l) => l.reduce((a, b) => a + b, 0);
assert.equal(sum(EXAM.auto.map((q) => q.p)), 6); assert.equal(EXAM.auto.length, 9); assert.equal(SERIE.length, 9);
EXAM.ex.forEach((e) => assert.equal(sum(e.q.flatMap((q) => q.l.map((l) => l[1]))), e.p, e.t)); assert.equal(sum(EXAM.red.map((r) => r[1])), 2); assert.equal(sum(THALES.test.map((t) => t.p)), 20);
const good = [['11/12', 0], ['420,3', 1], ['x² − 36', 2], ['x^2-36', 2], ['-36+x²', 2], ['x = 5', 3], ['68 €', 4], ['2²×3×7', 5], ['2*2*3*7', 5], ['12 cm', 6], ['12', 6], ['5/8', 7], ['0,625', 7], ['120°', 8]], bad = [['22/24', 0], ['0,9', 0], ['(x+6)(x-6)', 2], ['x²+36', 2], ['4×21', 5], ['2×3×7', 5], ['60', 8], ['', 3], ['abc', 1], ['x²', 2], ['3/8', 7]];
good.forEach(([s, i]) => assert(right(EXAM.auto[i].a, s), `refused: ${s}`)); bad.forEach(([s, i]) => assert(!right(EXAM.auto[i].a, s), `accepted: ${s}`));
['-5', '45', '150 min', '-4', '7 et -7', '3x+8', '11', '13', '1,12'].forEach((s, i) => assert(right(SERIE[i].a, s), `série ${i + 1} refused: ${s}`)); assert(right(SERIE[4].a, '-7 ; 7')); assert(!right(SERIE[4].a, '7')); assert(!right(SERIE[5].a, '3x-8')); assert(!right(SERIE[5].a, '5x-2x+8'));
// the mathematics itself
const near = (a, b) => assert(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`), run = [12, 8, 15, 8, 20, 10, 14, 9, 30, 14], o = [...run].sort((a, b) => a - b);
near(sum(run), 140); near((o[4] + o[5]) / 2, 13); near(run.filter((v) => v >= 14).length, 5); near(11 * 15 - 140, 25); near(Math.hypot(6, 8), 10); near(2 * 6 / 8, 1.5); assert.equal(Math.round(Math.atan(6 / 8) * 180 / Math.PI), 37); near(9 * 6, 4 * 6 + 30); near(90 / 9, 10); near(60 / 4, 15);
near(10 * 6 / 4, 15); near(7.5 * 2 / 3, 5); near(9 * 4 / 6, 6); near(4 / 6, 6 / 9); near(12 * 1.5 / 2, 9); near(3 / 2.5, 1.2); near(3 / 7.5, 4 / 10); near(8 * 1.6 / 2, 6.4); near(6 * 12 / 9, 8);
[...EXAM.auto, ...SERIE, ...THALES.ex, ...THALES.test, ...EXAM.ex, ...THALES.sort].forEach((q) => q.f && q.f !== 'scratch' && assert(FIG[q.f], q.f));
console.log('content checked');
