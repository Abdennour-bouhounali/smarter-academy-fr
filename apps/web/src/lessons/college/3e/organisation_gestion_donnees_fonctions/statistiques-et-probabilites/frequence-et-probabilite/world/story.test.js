// The story of « Le fablab du collège »: playable by kit2d, its numbers re-computed by an oracle of its own (no
// function of the world), its windows in order, its words born where the lesson names them, its voice clean, its
// numbers not those of another lesson of the chapter.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import desSrc from '../../../../../../common/gameworld/schoolFablab/places/des.js?raw';
import sacSrc from '../../../../../../common/gameworld/schoolFablab/places/sac.js?raw';
import tableurSrc from '../../../../../../common/gameworld/schoolFablab/places/tableur.js?raw';
import {
  ASKED,
  BAG,
  BAG25_RUN,
  BLUE,
  BUNDLES,
  CARDS,
  COPY1,
  COPY2,
  COPY3,
  DIE,
  DOME,
  HAND,
  LEVER,
  LOOP,
  OPENING,
  PER_CARD,
  PREDICT1,
  PREDICT2,
  PREDICT3,
  PROGRAM9,
  RED,
  RED3,
  SEALED,
  STORY,
  TRAP1,
  WHEEL12,
  WHEEL9_RUN,
  YELLOW,
} from './story';
import { spoken } from './voice';

const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
// AN ORACLE OF ITS OWN
const sum = (list) => {
  let s = 0;
  for (const v of list) s += v;
  return s;
};
const pct = (k, n) => (100 * k) / n;
const far = (tally, e) => {
  let g = 0;
  for (const c of tally) g = Math.max(g, Math.abs(c - e));
  return g;
};
/** Every text of a part of the story (a function is called on plain numbers). */
const textsOf = (part) => {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (typeof v === 'function') out.push(String(v(2, 3, 4, 5)));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
  };
  walk(part);
  return out;
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['tableur', 'sac', 'des']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['simuler', 'stabiliser', 'juger']);
    expect(STORY.places.map((p) => p.key)).toEqual(['simuler', 'stabiliser', 'juger']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the opening question: 12 throws with no 6 say nothing; 1 800 throws expect 300 per face', () => {
    expect(OPENING.firstThrows).toHaveLength(OPENING.first);
    expect(OPENING.firstThrows).not.toContain(6);
    for (const v of OPENING.firstThrows) expect(v >= 1 && v <= 6).toBe(true);
    expect(STORY.hook.sheet).toEqual(OPENING.firstThrows);
    expect(sum(OPENING.tally)).toBe(OPENING.throws);
    expect(OPENING.throws / 6).toBe(300);
    expect(far(OPENING.tally, 300)).toBeLessThanOrEqual(12);
    expect(pct(OPENING.tally[5], OPENING.throws)).toBe(16);
    expect(STORY.hook.right).toBe('attendre');
    expect(holesOf(STORY.hook.problem)).toEqual([
      '300',
      '16',
      'petits',
      'sans doute équilibré',
      'trop peu pour conclure',
    ]);
  });
  it('the spreadsheet: the die’s bounds, the wheel of 12, the predictions, the program, the trap, the loop', () => {
    const S = place('tableur').set;
    // Bastien's draft 0…6: seven numbers, the 0 on no face, met among the first four draws
    expect(DIE.draft[1] - DIE.draft[0] + 1).toBe(7);
    expect(DIE.firstDraws).toContain(0);
    expect(sum(DIE.tally)).toBe(60);
    expect(DIE.tally).toHaveLength(DIE.faces);
    // the wheel of 12, 5 orange: 97 of 240, near 5/12
    expect(Math.abs(pct(WHEEL12.hits, WHEEL12.draws) - pct(WHEEL12.k, WHEEL12.parts))).toBeLessThan(3);
    expect(WHEEL12.tryCut).not.toBe(WHEEL12.k);
    // each prediction's run lands near k ÷ parts; a dealt wheel is never the opening one
    for (const c of PREDICT1) {
      expect(Math.abs(pct(c.hits, c.draws) - pct(c.k, c.parts)), `${c.k}/${c.parts}`).toBeLessThan(4);
      expect(c.k).toBeLessThan(c.parts);
    }
    expect(PREDICT1[0]).toMatchObject({ parts: 18, k: 7 });
    // the program 1…9, green if n ⩽ 4: 131 of 300 near 4/9; his wheel of k green parts lands near 300 k ÷ 9
    expect(Math.abs(pct(PROGRAM9.hits, PROGRAM9.draws) - pct(4, 9))).toBeLessThan(3);
    expect(WHEEL9_RUN).toHaveLength(10);
    WHEEL9_RUN.forEach((v, k) => expect(Math.abs(v - (300 * k) / 9), `k = ${k}`).toBeLessThan(6));
    expect(Math.abs(WHEEL9_RUN[4] - PROGRAM9.hits)).toBeLessThan(Math.abs(WHEEL9_RUN[3] - PROGRAM9.hits));
    expect(Math.abs(WHEEL9_RUN[4] - PROGRAM9.hits)).toBeLessThan(Math.abs(WHEEL9_RUN[5] - PROGRAM9.hits));
    // the trap: one number per colour gives thirds; cut in quarters the red takes half
    expect(sum(TRAP1.bastien)).toBe(TRAP1.draws);
    expect(sum(TRAP1.cut)).toBe(TRAP1.draws);
    expect(far(TRAP1.bastien, TRAP1.draws / 3)).toBeLessThan(5);
    expect(Math.abs(TRAP1.cut[0] - TRAP1.draws / 2)).toBeLessThan(5);
    // the loop: 1…4, the counter grows if n ⩽ 2: half of 700
    expect(LOOP.reps * (LOOP.k / LOOP.parts)).toBe(350);
    expect(Math.abs(LOOP.counter - 350)).toBeLessThan(10);
    expect(right(S.trapWhy)).toHaveLength(1);
    // the copy: 16 parts, 7 red, 9 yellow; 0…16 is seventeen numbers
    expect(COPY1.red + COPY1.yellow).toBe(COPY1.parts);
    expect(holesOf(S.copy)).toEqual(['16', '7', '17', 'aucune part']);
  });
  it('the gold bag: 7 of 10 is 70 %; the pile 52, 34, 38 then 35,5, 36, 35,5; 3 594 of 10 000', () => {
    const S = place('sac').set;
    expect(pct(HAND.gold, HAND.draws)).toBe(70);
    expect(pct(BAG.gold, BAG.tokens)).toBe(36);
    expect(CARDS).toHaveLength(24);
    expect(sum(BUNDLES)).toBe(CARDS.length);
    // the pile: bundle after bundle, its frequency
    const rows = [];
    let cards = 0;
    for (const b of BUNDLES) {
      cards += b;
      rows.push(pct(sum(CARDS.slice(0, cards)), PER_CARD * cards));
    }
    expect(rows).toEqual([52, 34, 38, 35.5, 36, 35.5]);
    // « chaque fiche »: 16 % to 56 %
    expect([pct(Math.min(...CARDS), PER_CARD), pct(Math.max(...CARDS), PER_CARD)]).toEqual([16, 56]);
    expect(STORY.talk.sac.settled).toContain('16 % à 56 %');
    expect(pct(LEVER.gold, LEVER.draws)).toBe(35.94);
    // the predictions: each bag's run lands near its share; none is a « k % » or a 50 %
    expect(PREDICT2.map((b) => pct(b.k, b.tokens))).toEqual([25, 38, 62.5]);
    for (const b of PREDICT2) {
      expect(Math.abs(pct(b.hits, 10000) - pct(b.k, b.tokens))).toBeLessThan(1);
      expect(pct(b.k, b.tokens)).not.toBe(b.k);
    }
    // the sealed bag: 1 207 of 10 000 → 3 of 25; HIS bag of k violets lands near 400 k
    expect(Math.abs(pct(SEALED.hits, 10000) - pct(SEALED.k, SEALED.tokens))).toBeLessThan(0.5);
    expect(BAG25_RUN).toHaveLength(26);
    BAG25_RUN.forEach((v, k) => expect(Math.abs(v - 400 * k), `k = ${k}`).toBeLessThan(60));
    expect(Math.abs(BAG25_RUN[3] - SEALED.hits)).toBeLessThan(Math.abs(BAG25_RUN[2] - SEALED.hits));
    expect(Math.abs(BAG25_RUN[3] - SEALED.hits)).toBeLessThan(Math.abs(BAG25_RUN[4] - SEALED.hits));
    // the dome: 28 pupils × 50 = 1 400 flips, three bundles of 1, 3 and 24 pupils; about 32 %, never 50 %
    const pool = DOME.pool;
    expect(pool[2][1]).toBe(DOME.pupils * DOME.flips);
    const pupils = pool.map(([, n], i) => (n - (i ? pool[i - 1][1] : 0)) / DOME.flips);
    expect(pupils).toEqual([1, 3, 24]);
    expect(pool.map(([g, n]) => pct(g, n))).toEqual([34, 30.5, 32]);
    expect(right(S.domeWhy)[0]).toContain('32 %');
    // the copy: 26 × 50 = 1 300; 481 of 1 300 is 37 %; 9/25 is 36 %
    expect(COPY2.pupils * COPY2.draws).toBe(1300);
    expect(pct(COPY2.gold, 1300)).toBe(37);
    expect(holesOf(S.copy)).toEqual(['1300', '37', '36', 'proche']);
  });
  it('the dice: blue 300 throws near 50 each, red’s 6 at 88; the predictions; three red faces; 70 each; yellow', () => {
    const S = place('des').set;
    expect(sum(BLUE.tally)).toBe(BLUE.throws);
    expect(BLUE.throws / 6).toBe(50);
    expect(far(BLUE.tally, 50)).toBe(5);
    expect(BLUE.tally[4]).toBe(55); // Bastien's note: « 5 : 55 fois »
    expect(Math.min(...BLUE.tally)).toBe(46);
    expect(Math.max(...BLUE.tally)).toBe(55);
    expect(sum(RED.tally)).toBe(RED.throws);
    expect(RED.tally[5]).toBe(88);
    expect(far(RED.tally.slice(0, 5), 50)).toBeLessThan(15);
    for (const c of PREDICT3) {
      expect(sum(c.tally), c.color).toBe(c.throws);
      expect(c.tally).toHaveLength(c.faces);
      expect(Number.isInteger(c.throws / c.faces), c.color).toBe(true);
      expect(far(c.tally, c.throws / c.faces), c.color).toBeLessThan(0.2 * (c.throws / c.faces));
    }
    expect(PREDICT3.map((c) => c.throws / c.faces)).toEqual([230, 60, 30, 35]);
    // the estimate: 230 per face is more than 100
    expect(PREDICT3[0].throws / 6).toBeGreaterThan(100);
    expect(S.estimate.map(([id]) => id)).toEqual(['plus', 'moins']);
    // three red faces of ten, 1 100 throws: 330 expected, 337 seen; one face alone is 110
    expect((RED3.red / RED3.faces) * RED3.throws).toBeCloseTo(330, 10);
    expect(RED3.throws / RED3.faces).toBe(110);
    expect(Math.abs(RED3.seen - 330)).toBeLessThan(10);
    // 70 per face: 420 throws
    expect(ASKED.each * 6).toBe(ASKED.throws);
    expect(sum(ASKED.tally)).toBe(ASKED.throws);
    // the yellow die: 30 throws, its 6 at 9 for 5 expected; then 900, about 150 each
    expect(sum(YELLOW.tally)).toBe(YELLOW.throws);
    expect(YELLOW.tally[5]).toBe(9);
    expect(YELLOW.throws / 6).toBe(5);
    expect(sum(YELLOW.moreTally)).toBe(YELLOW.more);
    expect(far(YELLOW.moreTally, 150)).toBeLessThan(10);
    // the copy: 8 faces, 640 throws: 80 each; the 5 at 144, 22,5 %; 1/8 is 12,5 %
    expect(sum(COPY3.tally)).toBe(COPY3.throws);
    expect(COPY3.throws / COPY3.faces).toBe(80);
    expect(pct(COPY3.tally[4], COPY3.throws)).toBe(22.5);
    expect(pct(1, 8)).toBe(12.5);
    expect(holesOf(S.copy)).toEqual(['80', '22,5', '12,5', 'grand', 'n’est sans doute pas équilibré']);
  });
  it('the windows’ examples and the labs are right', () => {
    const W = STORY.windows;
    expect(pct(212, 400)).toBe(53);
    expect(900 / 6).toBe(150);
    expect([W.simuler.lab.kind, W.stabiliser.lab.kind, W.juger.lab.kind]).toEqual(['simuler', 'stabiliser', 'juger']);
    expect(W.stabiliser.lab).toMatchObject({ tokens: BAG.tokens, k: BAG.gold });
  });
  it('every question has ONE right answer and two wrong ones, each with its reason', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong, q.q).toHaveLength(2);
      for (const [t, why] of q.wrong) {
        expect(t, q.q).not.toBe(q.right);
        expect(why.length, q.q).toBeGreaterThan(10);
      }
    }
    const lists = [
      ...STORY.rush.sort.map((s) => [s.text, s.choices]),
      ...STORY.places.flatMap((p) =>
        Object.entries(p.set)
          .filter(([, v]) => Array.isArray(v) && v[0]?.text)
          .map(([k, v]) => [`${p.id}.${k}`, v]),
      ),
    ];
    expect(lists.length).toBeGreaterThan(12);
    for (const [name, list] of lists) {
      expect(right(list), name).toHaveLength(1);
      for (const c of list.filter((x) => !x.right)) expect(c.why.length, `${name}: ${c.text}`).toBeGreaterThan(10);
    }
    for (const [name, list] of lists)
      for (const c of list) if (c.family) expect(Object.keys(STORY.families), name).toContain(c.family);
  });
  it('« simuler » and « modèle » are born in their windows: not before them', () => {
    const before = [STORY.hello, STORY.hook.ask, STORY.hook.after, ...textsOf(STORY.check)];
    // the place's sentences BEFORE the one that names « simuler » (the talk is written in the order it is said)
    const keys = Object.keys(STORY.talk.tableur);
    const talk = Object.entries(STORY.talk.tableur).slice(0, keys.indexOf('simuler'));
    expect(talk.length).toBeGreaterThan(10);
    expect(STORY.talk.tableur.simuler).toMatch(/simuler/);
    for (const t of [...before, ...textsOf(Object.fromEntries(talk))]) expect(t, t).not.toMatch(/simul|modèle/i);
    expect(STORY.windows.simuler.idea).toMatch(/Simuler/);
    expect(STORY.windows.juger.idea).toMatch(/modèle/);
  });
  it('every sentence of a place’s talk is used by the place, and the place asks for none that is not written', () => {
    for (const [id, src] of [
      ['tableur', tableurSrc],
      ['sac', sacSrc],
      ['des', desSrc],
    ]) {
      const used = new Set([...src.matchAll(/\bT\.([A-Za-z0-9]+)/g)].map((m) => m[1]));
      const written = Object.keys(STORY.talk[id]);
      expect(
        written.filter((k) => !used.has(k)),
        `${id}: written, never said`,
      ).toEqual([]);
      expect(
        [...used].filter((k) => !written.includes(k)),
        `${id}: said, never written`,
      ).toEqual([]);
    }
  });
  it('the places never draw by chance outside the tape, nor wait on a clock of their own', () => {
    for (const src of [tableurSrc, sacSrc, desSrc])
      expect(src).not.toMatch(/Math\.random|setTimeout|setInterval|performance\.now|Date\.now|transitionend|clientX/);
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    for (const t of textsOf({ ...STORY, voice: null })) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+|⩽|≤/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux »; no money, no bet', () => {
    const all = JSON.stringify({ ...STORY, voice: null });
    expect(/\bfaux\b|\bfausse\b/i.test(all)).toBe(false);
    expect(all).not.toMatch(/€|euro|\bprix\b|payer|argent|\bpari\b|\bmise\b|tombola|loterie/i);
  });
  it('a card is four lines at most: no fixed sentence Zéro says is longer than 150 characters', () => {
    for (const talk of Object.values(STORY.talk))
      for (const [k, t] of Object.entries(talk))
        if (typeof t === 'string') expect(t.length, k).toBeLessThanOrEqual(150);
  });
  it('its numbers are not another lesson’s of the chapter (D12)', () => {
    const bank = readBank('frequence-et-probabilite');
    const stories = storiesOf({ exceptId: 'frequence-et-probabilite' });
    expect(stories.length).toBeGreaterThan(2); // the chapter's other lessons
    const pairs = [
      [OPENING.throws, 300],
      [WHEEL12.draws, WHEEL12.hits],
      [PROGRAM9.draws, PROGRAM9.hits],
      [BAG.tokens, BAG.gold],
      [LEVER.draws, LEVER.gold],
      [SEALED.hits, SEALED.k],
      [DOME.pool[2][1], DOME.pool[2][0]],
      [BLUE.throws, 50],
      [RED3.throws, 330],
      [ASKED.throws, ASKED.each],
      [COPY2.gold, 1300],
      [COPY3.throws, 80],
    ];
    const hit = pairs
      .map((p) => ({ p, c: collisions(bank, p, { stories }) }))
      .filter(({ c }) => c.storyLines.length || c.bankLines.length || c.named)
      .map(
        ({ p, c }) =>
          `${p.join(' & ')}: ${[...c.storyLines, ...c.bankLines].slice(0, 2).join(' | ')}${c.named ? ' (named)' : ''}`,
      );
    expect(hit).toEqual([]);
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('every fixed sentence is voiced, read aloud without a formula sign', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^[\]]|TODO|undefined|\d-\d|\bMme\b|%|ALEA/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('what the console only SHOWS has no line: a question, its how-to, a goal, a button', () => {
    const ids = lines.map(([id]) => id);
    for (const id of ['ta-dieQ', 'ta-dieHow', 'ta-goalDie', 'sa-handQ', 'sa-handSmall', 'de-startBtn', 'de-predBtn'])
      expect(ids).not.toContain(id);
    expect(ids).toEqual(expect.arrayContaining(['ta-hello', 'sa-leverDone', 'de-redCut', 'rush-copy', 'hook']));
  });
  it('a formula is read the way it is said; a name of a class or a key is never cut inside a word', () => {
    expect(spoken('$\\dfrac{1}{6} \\times 1\\,800 = 300$')).toBe('un sixième multiplié par 1 800 égale 300');
    expect(spoken('$n \\leqslant 4$')).toBe('n inférieur ou égal à 4');
    expect(spoken('=ALEA.ENTRE.BORNES(1;16)')).toBe('la formule qui tire un nombre entre 1 et 16');
    expect(spoken('$\\dfrac{9}{25} = 36\\,\\%$')).toBe('9 sur 25 égale 36 pour cent');
    expect(spoken('Mme Ferrand et la 3eB.')).toBe('Madame Ferrand et la troisième B.');
    expect(spoken('le kit des 5e')).toBe('le kit des cinquième');
    expect(spoken('Appuie sur F9.')).toBe('Appuie sur F 9.');
    // (?!\p{L}): a letter after the abbreviation keeps the word whole, an accented one too
    expect(spoken('Mmeé')).toBe('Mmeé');
    expect(spoken('5eé')).toBe('5eé');
    expect(spoken('F9x')).toBe('F9x');
  });
});
