// The scene kind `solve` — its pure part: the lines of HIS sheet, the six ways of laying two chips, a number typed
// with a comma, what the launch says of HIS sheet (never the right number), and the data the scene refuses to play.
import { describe, it, expect } from 'vitest';
import {
  answerOf,
  backward,
  checkSolve,
  cyclePair,
  equationOf,
  forward,
  leftsOf,
  PAIRS,
  parseTyped,
  stepTyped,
  typeKey,
  verdictOf,
} from './solve';

// m(x) = 6x + 5 (6 € the hour, 5 € the shoes) and f(x) = 3x − 5, written again
const SPEC = () => ({
  kind: 'solve',
  machine: { name: 'm', mods: 'times:6|plus:5', unitX: 'heures', unitX1: 'heure', unitY: '€' },
  goals: [
    { kind: 'solve', targets: [41, 20], battery: 6 },
    {
      kind: 'solve',
      machine: { name: 'f', mods: 'times:3|minus:5', unitX: '', unitY: '' },
      formula: true,
      targets: [16, 31],
      battery: 5,
    },
    { kind: 'once', pool: [143, 107, 131] },
  ],
});
const but = (change) => {
  const s = SPEC();
  change(s);
  return s;
};
const M = () => checkSolve(SPEC()).machine;
const F = () => checkSolve(SPEC()).goals[1].machine;

describe('the kind `solve`: his sheet', () => {
  it('a number through the gates, and back', () => {
    expect(forward(M().mods, 6)).toEqual([6, 36, 41]);
    expect(backward(M().mods, 41)).toBe(6);
    expect(backward(M().mods, 20)).toBe(2.5);
    expect(backward(F().mods, 31)).toBe(12);
  });

  it('one typed line per step undone, its left side given', () => {
    expect(leftsOf(M().mods)).toEqual(['6x', 'x']);
    expect(leftsOf(F().mods)).toEqual(['3x', 'x']);
    expect(
      leftsOf(checkSolve({ ...SPEC(), machine: { name: 'g', mods: 'plus:2|times:3|minus:1' } }).machine.mods),
    ).toEqual(['3\\left(x + 2\\right)', 'x + 2', 'x']);
  });

  it('the six ordered ways of laying two of the three chips, and what each equation says', () => {
    expect(PAIRS).toHaveLength(6);
    expect(new Set(PAIRS.map((p) => p.join())).size).toBe(6);
    expect(cyclePair({ in: null, out: null }, 1)).toEqual(['expr', 'ticket']);
    let h = { in: null, out: null };
    const seen = [];
    for (let i = 0; i < 6; i += 1) {
      const [a, b] = cyclePair(h, 1);
      h = { in: a, out: b };
      seen.push(equationOf(h));
    }
    expect(seen).toEqual(['ok', 'ok', 'noticket', 'noticket', 'x', 'x']);
    expect(equationOf({ in: 'expr', out: null })).toBeNull();
  });

  it('a number typed: digits, one comma, ⌫, six characters at most; ↑ ↓ step by one', () => {
    let t = '';
    for (const k of ['2', 'comma', '5', 'comma']) t = typeKey(t, k);
    expect(t).toBe('2,5');
    expect(parseTyped(t)).toBe(2.5);
    expect(typeKey('', 'comma')).toBe('0,');
    expect(parseTyped('3,')).toBe(3);
    expect(parseTyped('')).toBeNull();
    expect(typeKey('2,5', 'back')).toBe('2,');
    expect(typeKey('123456', '7')).toBe('123456');
    expect(stepTyped('2,5', 1)).toBe('3,5');
    expect(stepTyped('0', -1)).toBe('0');
  });
});

describe('the kind `solve`: the launch reads HIS sheet, never the right number', () => {
  const sheet = (a, b, lines) => ({ holes: { in: a, out: b }, lines });

  it('« x = 41 »: his 41 goes through the gates', () => {
    const v = verdictOf(M(), 41, sheet('x', 'ticket', ['36', '6']));
    expect(v.ok).toBe(false);
    expect(v.stages).toEqual([41, 246, 251]);
    expect(v.words).toBe('Ton équation dit $x = 41$. Avec $41$ heures, la machine imprime $251$ €, pas $41$ €.');
  });

  it('an equation without the ticket', () => {
    const v = verdictOf(M(), 41, sheet('x', 'expr', ['36', '6']));
    expect(v.words).toBe('Ton équation ne parle pas du ticket de $41$ €.');
    expect(v.words).not.toContain('$6$');
  });

  it('a number that prints another ticket: his number, what it printed — never the antecedent', () => {
    const v = verdictOf(M(), 41, sheet('expr', 'ticket', ['36', '7']));
    expect(v.kind).toBe('ticket');
    expect(v.words).toBe('Tu trouves $x = 7$. Avec $7$ heures, la machine imprime $47$ €, pas $41$ €.');
    expect(verdictOf(M(), 20, sheet('ticket', 'expr', ['15', '1,5'])).words).toContain('$1{,}5$ heure,');
    const f = verdictOf(F(), 31, sheet('expr', 'ticket', ['36', '7']), true);
    expect(f.words).toBe('Tu trouves $x = 7$. Avec $x = 7$, $3x - 5$ vaut $16$, pas $31$.');
  });

  it('a middle line that his own x contradicts', () => {
    const v = verdictOf(M(), 41, sheet('expr', 'ticket', ['35', '6']));
    expect(v.kind).toBe('line');
    expect(v.words).toBe('Avec $x = 6$, $6x$ vaut $36$ : ta ligne dit $6x = 35$.');
  });

  it('his whole sheet agrees: served, the chain of his lines', () => {
    const v = verdictOf(M(), 41, answerOf(M(), 41));
    expect(v.ok).toBe(true);
    expect(v.words).toBe('$6x + 5 = 41$, donc $6x = 36$, donc $x = 6$ : l’antécédent de $41$ par $m$ est $6$.');
    expect(answerOf(M(), 20).lines).toEqual(['15', '2,5']);
    expect(verdictOf(M(), 20, sheet('ticket', 'expr', ['15', '2,5'])).ok).toBe(true);
  });
});

describe('the kind `solve`: data the scene cannot play', () => {
  it('the lesson’s shape is playable', () => {
    expect(() => checkSolve(SPEC())).not.toThrow();
  });

  it.each([
    ['a machine without mods', (s) => (s.machine.mods = '')],
    ['a negative antecedent', (s) => (s.goals[0].targets = [2])],
    ['an antecedent with three decimals', (s) => (s.goals[0].targets = [5.006])],
    ['a value on the way with three decimals', (s) => (s.goals[1].targets = [-4.999])],
    ['a target equal to its antecedent', (s) => (s.goals[1].targets = [2.5])],
    ['an empty goal', (s) => (s.goals[2].pool = [])],
    ['no goal', (s) => (s.goals = [])],
    ['a battery of nine', (s) => (s.goals[0].battery = 9)],
    ['an unknown goal', (s) => s.goals.push({ kind: 'dance', battery: 2 })],
  ])('%s throws', (_, change) => {
    expect(() => checkSolve(but(change))).toThrow(/^solve:/);
  });
});
