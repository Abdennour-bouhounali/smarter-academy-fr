import { describe, expect, it } from 'vitest';
import {
  deal,
  deckFromRevision,
  deckProgress,
  isTurned,
  judge,
  loadOwnDeck,
  prepareDeck,
  readNumber,
  sortCard,
} from './deck';

const CARD_KINDS = ['rule', 'brevet', 'trap', 'type', 'pick'];
// the lessons that wrote their own deck, found like the page finds them: by their folder
const OWN = Object.keys(import.meta.glob('../../lessons/college/*/*/*/*/deck.js')).map((path) =>
  path.split('/').at(-2),
);

const TYPE = {
  kind: 'type',
  ask: 'q',
  answer: 6.4,
  wrong: [{ is: 27, why: 'Tu as soustrait.' }],
  miss: 'Pas encore.',
  ok: 'Oui.',
};
const PICK = {
  kind: 'pick',
  ask: 'q',
  options: ['a', 'b', 'c'],
  correct: 1,
  wrong: { 0: 'Pas a.' },
  miss: 'Non.',
  ok: 'Oui.',
};

describe('the revision deck', () => {
  it('reads a number the French way', () => {
    expect(readNumber('6,4')).toBe(6.4);
    expect(readNumber(' 1 200 ')).toBe(1200);
    expect(readNumber('− 3')).toBe(-3);
    expect(readNumber('abc')).toBeNaN();
    expect(readNumber('')).toBeNaN();
  });

  it('a wrong answer gets ITS reason and never the right answer', () => {
    expect(judge(TYPE, '6,4')).toMatchObject({ ok: true });
    expect(judge(TYPE, '27')).toEqual({ ok: false, why: 'Tu as soustrait.' });
    expect(judge(TYPE, '5')).toEqual({ ok: false, why: 'Pas encore.' });
    expect(judge(TYPE, '').empty).toBe(true);
    expect(judge(PICK, 1).ok).toBe(true);
    expect(judge(PICK, 0)).toEqual({ ok: false, why: 'Pas a.' });
    expect(judge(PICK, 2)).toEqual({ ok: false, why: 'Non.' });
    for (const value of ['27', '5']) expect(judge(TYPE, value).why).not.toMatch(/6[,.]4/);
  });

  it('deals the choices in a new order and keeps each one’s own index', () => {
    const dealt = deal(PICK, () => 0);
    expect(dealt.map((o) => o.index).sort()).toEqual([0, 1, 2]);
    expect(dealt.map((o) => o.index)).not.toEqual([0, 1, 2]);
    for (const o of dealt) expect(o.text).toBe(PICK.options[o.index]);
  });

  it('a card is in one tray at a time', () => {
    let piles = sortCard({ known: [], again: [] }, 'a:0', 'again');
    piles = sortCard(piles, 'a:0', 'known');
    expect(piles).toEqual({ known: ['a:0'], again: [] });
    const deck = prepareDeck({ stops: [{ id: 'a', cards: [{ kind: 'rule' }, { kind: 'trap' }] }] });
    expect(deck.cards.map((c) => c.id)).toEqual(['a:0', 'a:1']);
    expect(deckProgress(deck, piles)).toMatchObject({ known: 1, again: 0, total: 2 });
  });

  it('a lesson without its own deck gets one read from its revision page', () => {
    const deck = deckFromRevision({
      steps: [
        {
          id: 'lesson',
          blocks: [
            { kind: 'rule', tag: 'Règle', body: [{ p: 'Texte.' }, { formula: '$a$' }] },
            { kind: 'example', body: [{ p: 'Sujet.' }, { p: 'Copie.' }] },
          ],
        },
        { id: 'traps', blocks: [{ kind: 'trap', body: [{ p: 'Faux.' }, { p: 'Pourquoi.' }] }] },
      ],
      quiz: [{ q: 'Q ?', options: ['x', 'y'], correct: 0, why: 'Car.' }],
    });
    expect(deck.stops).toHaveLength(1);
    expect(deck.stops[0].cards.map((c) => c.kind)).toEqual(['rule', 'brevet', 'trap', 'pick']);
  });
});

describe('every lesson’s own deck', () => {
  it.each(OWN)('%s: stops in the rhythm, cards complete', async (lessonId) => {
    const own = await loadOwnDeck(lessonId);
    const deck = prepareDeck(own);
    expect(deck.stops.length).toBeGreaterThanOrEqual(3);
    for (const stop of deck.stops) {
      expect(stop.name.length, stop.id).toBeLessThanOrEqual(16);
      expect(stop.title, stop.id).toBeTruthy();
      // the rhythm of a stop: the rule, as on the brevet, the trap, then « à toi »
      expect(
        stop.cards.slice(0, 3).map((c) => c.kind),
        stop.id,
      ).toEqual(['rule', 'brevet', 'trap']);
      expect(stop.cards.slice(3).every((c) => !isTurned(c)) && stop.cards.length >= 4, stop.id).toBe(true);
    }
    for (const card of deck.cards) {
      expect(CARD_KINDS, card.id).toContain(card.kind);
      if (card.kind === 'brevet') {
        // a brevet subject: a situation, then 1) 2) 3); a copy of six lines at most (the card's height)
        expect(card.ask.filter((line) => /^\d\) /.test(line)).length, card.id).toBeGreaterThanOrEqual(3);
        expect(card.lines.length, card.id).toBeLessThanOrEqual(6);
      }
      if (card.kind === 'type') {
        expect(Number.isFinite(card.answer), card.id).toBe(true);
        expect(card.miss, card.id).toBeTruthy();
        for (const w of card.wrong ?? []) expect(w.is, card.id).not.toBe(card.answer);
        // no reason of a wrong answer gives the right one away
        const shown = String(card.answer).replace('.', '{,}');
        for (const why of [card.miss, ...(card.wrong ?? []).map((w) => w.why)])
          expect(why, card.id).not.toContain(`= ${shown}`);
      }
      if (card.kind === 'pick') {
        expect(card.options[card.correct], card.id).toBeTruthy();
        for (const k of Object.keys(card.wrong ?? {})) expect(Number(k), card.id).not.toBe(card.correct);
        expect(Object.keys(card.wrong ?? {}).length, card.id).toBe(card.options.length - 1);
      }
    }
  });
});
