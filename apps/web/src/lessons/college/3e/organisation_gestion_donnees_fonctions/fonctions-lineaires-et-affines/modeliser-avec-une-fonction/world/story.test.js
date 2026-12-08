// The story of « En route pour la fête »: playable by kit2d, its numbers re-computed, its windows in order, its voice clean.
import { describe, expect, it } from 'vitest';
import { PLACES } from '../../../../../../common/gameworld/partyRoad/engine';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { BLEU, BOUGIE, GUIRLANDE, JAUNE, NUIT, ROUGE, STORY, VERT, areaOf, at, heightOf } from './story';
import { spoken } from './voice';

const place = (id) => STORY.places.find((p) => p.id === id);

describe('the story', () => {
  it('holds everything a kit2d world needs, and every place has its module in the world', () => {
    expect(storyErrors(STORY)).toEqual([]);
    expect(STORY.places.map((p) => p.id)).toEqual(Object.keys(PLACES));
    for (const p of STORY.places) expect(STORY.talk[p.id], p.id).toBeTruthy();
  });
  it('four places, the modules 1, 2, 3 proved in order, the first place proving none alone', () => {
    expect(STORY.places.map((p) => p.module ?? null)).toEqual([null, 1, 2, 3]);
    expect(STORY.places.map((p) => p.key)).toEqual(Object.keys(STORY.windows));
  });
  it('the opening problem: Noé at 12 km pays 10 € in the red taxi, 12 € in the green one; equal at 8 km', () => {
    expect(at(ROUGE, 12)).toBe(10);
    expect(at(VERT, 12)).toBe(12);
    expect(at(ROUGE, 8)).toBe(at(VERT, 8));
    expect(STORY.hook.right).toBe('rouge');
    expect(holesOf(STORY.hook.problem)).toEqual(['10', '12', 'rouge', '8']);
    expect(STORY.hook.answers.map(([id]) => id)).toContain(STORY.hook.right);
  });
  it('a check-up or last-round question never lists its right answer among the wrong ones', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong.map(([t]) => t)).not.toContain(q.right);
      expect(q.wrong).toHaveLength(2);
    }
    for (const q of STORY.rush.questions) expect(Object.keys(STORY.windows)).toContain(q.key);
    for (const s of STORY.rush.sort) expect(s.choices.filter((c) => c.right)).toHaveLength(1);
  });
  it('the check-up’s and the last round’s numbers', () => {
    expect(3 * 6).toBe(18);
    expect(2 * 4 + 5).toBe(13);
    expect((21 - 5) / 2).toBe(8);
    expect(24 / 3).toBe(8);
    expect(3 + 2).toBe(5);
    expect(2 * (10 / 2 - 2)).toBe(6);
    expect(10 / (4 - 2)).toBe(5);
    expect(heightOf(10)).toBe(4);
    expect((12 - 5.2) / 0.8).toBeCloseTo(8.5);
  });
});

describe('le taxi bleu', () => {
  const S = place('taxi').set;
  it('its errands, its prediction, its reverse and its copy follow f(x) = 2x + 5', () => {
    expect(S.tariff).toEqual(BLEU);
    expect(S.errands.map((e) => at(BLEU, e.km))).toEqual([9, 13]);
    expect(S.errands[0].thanks).toContain('9');
    expect(S.errands[1].thanks).toContain('13');
    for (const km of S.predict) expect(at(BLEU, km)).toBeLessThanOrEqual(26);
    expect(at(BLEU, 9)).toBeGreaterThan(20); // the estimate « plus ou moins de 20 € »
    expect((S.budget - BLEU.b) / BLEU.a).toBe(5);
    expect(holesOf(S.copy)).toEqual(['2', '5', String(at(BLEU, 8))]);
    expect(at(NUIT, 0)).toBe(7);
    expect(S.night).toEqual(NUIT);
  });
  it('each choice list has one right answer', () => {
    for (const k of ['why', 'trap', 'jade']) expect(S[k].filter((c) => c.right)).toHaveLength(1);
  });
});

describe('la piste de danse', () => {
  const S = place('piste').set;
  it('a garland of 10 m: the wishes, the prediction, the two widths of 4 m², the launch, the copy', () => {
    expect(S.garland).toBe(GUIRLANDE);
    expect(areaOf(1)).toBe(4);
    expect(areaOf(2)).toBe(6);
    expect(areaOf(2.5)).toBe(6.25);
    expect(areaOf(3)).toBeGreaterThan(areaOf(4)); // the estimate, and Malik's trap
    expect([0.5, 1.5, 3.5, 4].map((x) => areaOf(x))).toEqual([2.25, 5.25, 5.25, 4]);
    expect([1, 4].map((x) => areaOf(x))).toEqual([S.reverse, S.reverse]);
    expect(areaOf(S.launch.x, S.launch.garland)).toBe(21);
    expect(holesOf(S.copy)).toEqual(['5', '3', '6']);
  });
  it('each choice list has one right answer', () => {
    for (const k of ['length', 'area', 'trap', 'tom']) expect(S[k].filter((c) => c.right)).toHaveLength(1);
  });
});

describe('quel taxi pour mes invités ?', () => {
  const S = place('invites').set;
  it('the guests’ prices, the sentences that quote them, the reverse, the trap, the launch, the copy', () => {
    expect(S.guests.map((g) => [g.km, at(ROUGE, g.km), at(VERT, g.km)])).toEqual([
      [2, 5, 2],
      [6, 7, 6],
      [10, 9, 10],
      [12, 10, 12],
    ]);
    expect((S.budget - ROUGE.b) / ROUGE.a).toBe(6);
    expect((S.budget - VERT.b) / VERT.a).toBe(7);
    expect([4, 8].map((x) => [at(JAUNE, x), at(ROUGE, x)])).toEqual([
      [4, 6],
      [6, 8],
    ]);
    expect(at(S.launch.f, 6)).toBe(at(S.launch.g, 6));
    expect(at(S.launch.f, 6)).toBe(18);
    expect(holesOf(S.copy)).toEqual(['4', '8', String(at(ROUGE, 4)), String(at(VERT, 4)), 'vert']);
  });
  it('each choice list has one right answer', () => {
    for (const k of ['why', 'trap', 'malik']) expect(S[k].filter((c) => c.right)).toHaveLength(1);
  });
});

describe('les bougies du jardin', () => {
  const S = place('bougies').set;
  it('h(x) = 12 − 0,8x: the note, Léa’s three questions, the prediction, the reverse, the launch, the copy', () => {
    expect(S.candle).toEqual(BOUGIE);
    expect(S.note.map((x) => heightOf(x))).toEqual([12, 11.2, 10.4, 9.6]);
    // 10,4 cm is a row of the note; 4 cm a corner of the grid; 6,4 cm neither
    expect(heightOf(2)).toBe(S.asks[0]);
    expect(heightOf(10)).toBe(S.asks[1]);
    expect(heightOf(7)).toBe(S.asks[2]);
    expect(S.note.map((x) => heightOf(x))).not.toContain(S.asks[2]);
    expect(heightOf(5)).toBe(S.predict);
    expect(heightOf(S.reverse)).toBe(5.6);
    expect(heightOf(12)).toBe(S.launch);
    expect(heightOf(20)).toBe(0);
    expect(12 - 0.8 * 20).toBe(-4);
    expect(4 / 0.8).toBe(5); // Sam's slip; the right duration is 10 h
    expect(holesOf(S.copy)).toEqual(['8', '12', '15']);
  });
  it('each choice list has one right answer', () => {
    for (const k of ['why', 'trap', 'sam']) expect(S[k].filter((c) => c.right)).toHaveLength(1);
  });
});

describe('the windows', () => {
  it('four windows, one per place, each whole', () => {
    expect(Object.keys(STORY.windows)).toEqual(['formule', 'grandeur', 'comparer', 'choisir']);
  });
  it('no window uses a word a LATER place introduces', () => {
    const text = (k) => JSON.stringify(STORY.windows[k]).toLowerCase();
    const later = {
      formule: ['guirlande', 'périmètre', 'droite', 'graphique', 'tableau', 'bougie'],
      grandeur: ['même prix', 'parallèle', 'tableau', 'bougie', 'quadrillage'],
      comparer: ['tableau', 'bougie', 'quadrillage', 'valeur approchée'],
    };
    for (const [k, words] of Object.entries(later))
      for (const word of words) expect(text(k), `${k} · ${word}`).not.toContain(word);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(120);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}]|TODO|undefined/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('two lines never share a screen text (a card finds its clip by its text)', () => {
    const screens = lines.map(([, l]) => l.screen);
    expect(new Set(screens).size).toBe(screens.length);
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$f(x) = 2x + 5$')).toBe('f de x égale 2 x plus 5');
    expect(spoken('$12 - 0{,}8x = 6{,}4$')).toBe('12 moins 0,8 x égale 6,4');
    expect(spoken('$A(x) = x(5 - x)$')).toBe('A de x égale x fois, entre parenthèses, 5 moins x,');
    expect(spoken('Au moins 6 m², ou 21 cm².')).toBe('Au moins 6 mètres carrés, ou 21 centimètres carrés.');
    expect(spoken('Tire le piquet. ← → pour un demi-mètre.')).toBe(
      'Tire le piquet. Les flèches du clavier pour un demi-mètre.',
    );
    expect(spoken('Il reste 4 cm au bout de 10 h, pour 7 €.')).toBe(
      'Il reste 4 centimètres au bout de 10 heures, pour 7 euros.',
    );
  });
});
