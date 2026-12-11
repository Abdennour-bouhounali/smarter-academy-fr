// The story of « Le festival de la BD »: playable by kit2d, its numbers re-computed, its windows in order, its voice clean.
import { describe, expect, it } from 'vitest';
import { cancelled, exprOf, oppositeOf, piecesOf, timesOf } from '../../../../../../common/gameworld/bdFestival/field';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { DELIVERY, FACTOR, LOAN, ORDER, STOCK, STORY } from './story';
import { spoken } from './voice';

// the opening question's numbers, as its text says them: the stand's stock, Saturday's sales, Ilyès's answer
const HOOK = { stock: { a: 12, b: 30 }, sold: { a: 4, b: 9 }, ilyes: { a: 8, b: 39 } };
const place = (id) => STORY.places.find((p) => p.id === id);
// an oracle of its own: ax + b as { a, b }, computed again here without the world's functions
const sub = (p, q) => ({ a: p.a - q.a, b: p.b - q.b });
const neg = (p) => ({ a: -p.a, b: -p.b });
const times = (k, p) => ({ a: k * p.a, b: k * p.b });

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places in the order of the windows, one learning point each', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['retour', 'commande', 'stands']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['oppose', 'parenthese', 'facteur-negatif']);
    expect(STORY.places.map((p) => p.key)).toEqual(['oppose', 'parenthese', 'facteur-negatif']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the opening question: 12x + 30 − (4x + 9) = 8x + 21, so Ilyès (8x + 39) is wrong', () => {
    expect(sub(HOOK.stock, HOOK.sold)).toEqual({ a: 8, b: 21 });
    expect(HOOK.ilyes).not.toEqual(sub(HOOK.stock, HOOK.sold));
    expect(HOOK.ilyes).toEqual({ a: 8, b: HOOK.stock.b + HOOK.sold.b }); // the sign of 9 not changed
    expect(STORY.hook.right).toBe('no');
    expect(holesOf(STORY.hook.problem)).toEqual(['− 4x', '− 9', '8', '21', 'se trompe']);
  });
  it('the world’s pieces cancel as the oracle computes', () => {
    for (const e of [DELIVERY, STOCK, { a: 4, b: -2 }, { a: -3, b: 0 }]) {
      expect(exprOf(piecesOf(e.a, e.b))).toEqual(e);
      expect(oppositeOf(e)).toEqual(neg(e));
      expect(cancelled([...piecesOf(e.a, e.b), ...piecesOf(-e.a, -e.b)])).toEqual([]);
    }
    expect(exprOf(cancelled([...piecesOf(STOCK.a, STOCK.b), ...piecesOf(-ORDER.a, -ORDER.b)]))).toEqual({ a: 5, b: 1 });
    expect(timesOf(FACTOR, LOAN)).toEqual(times(FACTOR, LOAN));
  });
  it('the return: the note is −3x − 5; each predicted delivery owes albums; Hugo’s note leaves 10 albums', () => {
    const S = place('retour').set;
    expect(S.delivery).toEqual({ a: 3, b: 5 });
    expect(neg(S.delivery)).toEqual({ a: -3, b: -5 });
    for (const e of S.predict) {
      expect(e.a, JSON.stringify(e)).toBeGreaterThan(0);
      expect(e.b, JSON.stringify(e)).toBeLessThan(0);
    }
    // Hugo's −3x + 5 sent against 3x + 5
    expect(exprOf(cancelled([...piecesOf(3, 5), ...piecesOf(-3, 5)]))).toEqual({ a: 0, b: 10 });
    expect(S.write.filter((c) => c.right).map((c) => c.text)).toEqual(['$-A = -3x - 5$']);
    // the copy: a delivery 6x − 2 sent back, x = 20
    expect(neg({ a: 6, b: -2 })).toEqual({ a: -6, b: 2 });
    expect(holesOf(S.copy)).toEqual(['−6x', '+ 2', '0', 'nulle', String(6 * 20 - 2), String(6 * 20 - 2)]);
    expect(6 * 20 - 2).toBe(118);
  });
  it('the order: 7x + 4 − (2x + 3) = 5x + 1; the predicted albums 6, 5, 7; Hugo’s 8x − (3x − 7) is 5x + 7', () => {
    const S = place('commande').set;
    expect(sub(S.stock, S.order)).toEqual({ a: 5, b: 1 });
    expect(S.predict.map((c) => sub(c.stock, c.order).b)).toEqual([6, 5, 7]);
    for (const c of S.predict) expect(c.order.b, JSON.stringify(c)).toBeLessThan(0);
    // the table holds nine cartons: stock and bag poured together never overflow it
    for (const c of [{ stock: S.stock, order: S.order }, ...S.predict])
      expect(c.stock.a + c.order.a, JSON.stringify(c)).toBeLessThanOrEqual(9);
    expect(sub({ a: 8, b: 0 }, { a: 3, b: -7 })).toEqual({ a: 5, b: 7 });
    // the copy: 9x + 12 − (4x + 5) = 5x + 7, 107 albums for x = 20
    const left = sub({ a: 9, b: 12 }, { a: 4, b: 5 });
    expect(left).toEqual({ a: 5, b: 7 });
    const n = left.a * 20 + left.b;
    expect(n).toBe(9 * 20 + 12 - (4 * 20 + 5));
    expect(holesOf(S.copy)).toEqual(['partent', '− 4x', '− 5', '5', '7', String(n), String(n)]);
  });
  it('the stands: −3(2x + 5) = −6x − 15; the predicted numbers 15, 14, 12; Hugo’s −3(x − 2) is −3x + 6', () => {
    const S = place('stands').set;
    expect(S.stands).toHaveLength(-S.k);
    expect(times(S.k, S.loan)).toEqual({ a: -6, b: -15 });
    expect(S.predict.map((c) => times(c.k, c.e).b)).toEqual([15, 14, 12]);
    for (const c of S.predict) expect(c.k).toBeLessThan(0);
    expect(times(-3, { a: 1, b: -2 })).toEqual({ a: -3, b: 6 });
    // the copy: 16x − 4(3x − 2) = 4x + 8, 88 albums for x = 20
    const back = times(-4, { a: 3, b: -2 });
    expect(back).toEqual({ a: -12, b: 8 });
    const n = (16 + back.a) * 20 + back.b;
    expect(n).toBe(16 * 20 - 4 * (3 * 20 - 2));
    expect(holesOf(S.copy)).toEqual([
      'partent',
      '-12',
      '8',
      '− 12x',
      '+ 8',
      String(16 + back.a),
      String(back.b),
      String(n),
      String(n),
    ]);
  });
  it('the windows’ examples are right; each lab is one the world draws', () => {
    expect(neg({ a: 4, b: -7 })).toEqual({ a: -4, b: 7 });
    expect(sub({ a: 9, b: 0 }, { a: 4, b: -6 })).toEqual({ a: 5, b: 6 });
    expect(times(-4, { a: 1, b: -3 })).toEqual({ a: -4, b: 12 });
    for (const w of Object.values(STORY.windows)) expect(['oppose', 'parenthese', 'facteur']).toContain(w.lab.kind);
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v(2, 3, 4, 5)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;]|TODO|undefined|\d-\d|\bMme\b/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$-(3x + 5) = -3x - 5$')).toBe('moins la parenthèse 3 ixe plus 5, est égal à moins 3 ixe moins 5');
    expect(spoken('$-3 \\times (-2)$')).toBe('moins 3 fois moins 2');
    // brackets are read as a teacher says them, never named sign by sign (founder, 2026-12-11)
    expect(spoken('$3(x + 2) =$')).toBe('3 multiplié par ixe plus 2, est égal à');
    for (const [id, l] of lines) expect(l.say, id).not.toMatch(/fin de parenthèse/);
    expect(spoken('Écrire −A')).toBe('Écrire moins A');
    expect(spoken('au stand de Mme Garnier')).toBe('au stand de Madame Garnier');
    expect(spoken('La table soit VIDE.')).toBe('La table soit vide.');
  });
});
