// The story of « Le samedi des jeux »: playable by kit2d, its numbers re-computed by an oracle of its own, its windows
// in order, its words born where the lesson names them, its numbers apart from the chapter's, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import atelierSrc from '../../../../../../common/gameworld/gamesSaturday/places/atelier.js?raw';
import aventureSrc from '../../../../../../common/gameworld/gamesSaturday/places/aventure.js?raw';
import motsSrc from '../../../../../../common/gameworld/gamesSaturday/places/mots.js?raw';
import {
  ANIMALS3,
  ANIMALS4,
  ATELIER_PREDICT,
  AVENTURE_PREDICT,
  BLOCK,
  BRIDGE,
  DIE321,
  DRAGON,
  FORD,
  GEMS,
  MOTS_PREDICT,
  NOAM_BAG,
  OPENING,
  RACK21,
  STORY,
  WORD1,
  WORD2,
} from './story';
import { spoken } from './voice';

const ID = 'probabilite-une-epreuve';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
// AN ORACLE OF ITS OWN, without the world's functions
const VOWEL = 'AEIOUY';
const letters = (w) => w.replace(/ /g, '').split('');
const count = (w, ok) => letters(w).filter(ok).length;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const same = (a, b, c, d) => a * d === b * c;
const near = (x, y) => Math.abs(x - y) < 1e-9;
/** Every way to share n faces among m animals, each on at least one face (counted by hand, unsorted). */
const shares = (n, m) => {
  if (m === 1) return n >= 1 ? [[n]] : [];
  const out = [];
  for (let a = 1; a <= n - (m - 1); a += 1) for (const rest of shares(n - a, m - 1)) out.push([a, ...rest]);
  return out;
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
    expect(STORY.places.map((p) => p.id)).toEqual(['atelier', 'mots', 'aventure']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['issues', 'compter', 'contraire']);
    expect(STORY.places.map((p) => p.key)).toEqual(['issues', 'compter', 'contraire']);
    expect(Object.values(STORY.windows).map((w) => w.lab.kind)).toEqual(['etabli', 'chevalet', 'anneau']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(14);
  });
  it('the opening question: Clara 21 of 32 = 63 of 96, Ewen 8 of 12 = 64 of 96 — Ewen', () => {
    const { tiles, vowels, faces, atLeast } = OPENING;
    const clara = tiles - vowels;
    const ewen = faces - (atLeast - 1);
    expect([clara, ewen]).toEqual([21, 8]);
    const common = (tiles * faces) / gcd(tiles, faces);
    expect(common).toBe(96);
    expect([(clara * common) / tiles, (ewen * common) / faces]).toEqual([63, 64]);
    expect(clara / tiles).toBeLessThan(ewen / faces);
    expect(STORY.hook.right).toBe('ewen');
    // the trap of the opening: Clara HAS more good tiles than Ewen good numbers (21 > 8), and still less chance
    expect(clara).toBeGreaterThan(ewen);
    expect(holesOf(STORY.hook.problem)).toEqual(['21', '4', '8', '63', '64', 'Ewen']);
    expect(STORY.hook.proved).toBe('$\\dfrac{64}{96} > \\dfrac{63}{96}$');
  });
  it('the workshop: 2 + 2 + 2 is the only fair sharing of six faces among three; none among four; 2 × 4 on eight', () => {
    const S = place('atelier').set;
    expect(S.animals3).toEqual(ANIMALS3);
    expect(shares(6, 3).filter((s) => s.every((c) => c === s[0]))).toEqual([[2, 2, 2]]);
    expect(shares(6, 4).filter((s) => s.every((c) => c === s[0]))).toEqual([]);
    expect(shares(8, 4).filter((s) => s.every((c) => c === s[0]))).toEqual([[2, 2, 2, 2]]);
    expect(ANIMALS4).toHaveLength(4);
    // the die of DIRE: 3 + 2 + 1 = 6, not equally likely
    expect(DIE321.reduce((a, b) => a + b, 0)).toBe(6);
    expect(right(S.dire1)[0]).toContain('3 faces');
    // the predictions: 3, 5, 3, 3 outcomes; equally likely: no, yes, yes, no
    expect(ATELIER_PREDICT.map((c) => c.counts.reduce((a, b) => a + b, 0))).toEqual(ATELIER_PREDICT.map((c) => c.n));
    expect(ATELIER_PREDICT.map((c) => c.counts.length)).toEqual([3, 5, 3, 3]);
    expect(ATELIER_PREDICT.map((c) => c.counts.every((k) => k === c.counts[0]))).toEqual([false, true, true, false]);
    for (const c of ATELIER_PREDICT) {
      expect(c.animals).toHaveLength(c.counts.length);
      expect(c.counts.length, `${c.n}`).not.toBe(c.n); // the number of faces is never the number of outcomes
    }
    // the reverse: 12 faces for 4 animals
    expect(S.reverse.n / S.reverse.m).toBe(3);
    // the block 2 × 3 × 5: faces of 6, 10 and 15 cm²; it tips at 22° and 56°, a true die at 45°
    const [a, b, c] = BLOCK;
    expect([a * b, a * c, b * c]).toEqual([6, 10, 15]);
    const tip = (w, h) => Math.round((Math.atan(w / h) * 180) / Math.PI);
    expect([tip(2, 5), tip(3, 2), tip(1, 1)]).toEqual([22, 56, 45]);
    expect(STORY.talk.atelier.trapOk).toContain('6, 10 et 15 cm²');
    // BALLON: 6 tiles, 5 letters, L twice
    expect([letters(S.word).length, new Set(letters(S.word)).size]).toEqual([6, 5]);
    expect(count(S.word, (x) => x === 'L')).toBe(2);
    // the copy: 4 stars, 3 moons, 1 sun on 8 faces
    expect(4 + 3 + 1).toBe(8);
    expect(holesOf(S.copy)).toEqual(['3', 'ne sont pas', '4', '8', 'équilibré']);
  });
  it('the word table: 5 of 11, 4 then 5 of 13, the predictions, 9 of 21, 7 vowels, 9 of 23', () => {
    const S = place('mots').set;
    expect(WORD1).toBe('MEDIATHEQUE');
    const n1 = letters(WORD1).length;
    const c1 = count(WORD1, (x) => !VOWEL.includes(x));
    expect([c1, n1]).toEqual([5, 11]);
    expect(n1 - c1).toBe(6); // the 5/6 of the trap
    expect(new Set(letters(WORD1)).size).toBe(9); // the 5/9 of the trap
    const n2 = letters(WORD2).length;
    expect(n2).toBe(13);
    expect(count(WORD2, (x) => x === 'E')).toBe(4);
    expect(count(WORD2, (x) => x === 'E' || x === 'S')).toBe(5);
    expect(count(WORD2, (x) => VOWEL.includes(x))).toBe(7);
    // the predictions
    const fav = (c) => count(c.word, (x) => (c.event === 'consonne' ? !VOWEL.includes(x) : x === c.event));
    expect(MOTS_PREDICT.map((c) => [fav(c), letters(c.word).length])).toEqual([
      [2, 7],
      [3, 11],
      [8, 11],
      [3, 7],
    ]);
    // the reverse: 3/7 of 21 is 9
    expect((RACK21.n * RACK21.p[0]) / RACK21.p[1]).toBe(9);
    expect(same(9, 21, 3, 7)).toBe(true);
    // Noam: 9 vowels of 23 tiles, he wrote 9/14
    expect(NOAM_BAG.n - NOAM_BAG.vowels).toBe(14);
    expect(STORY.talk.mots.noam).toContain('\\dfrac{9}{14}');
    expect(S.noam).toEqual(NOAM_BAG);
    // the copy: 14 tiles, 5 vowels of which two A
    expect(holesOf(S.copy)).toEqual(['indiscernables au toucher', '5', '14', '2', '14', '1', '7']);
    expect(same(2, 14, 1, 7)).toBe(true);
  });
  it('the role-play room: 6 of 20 and 14 of 20; 0,3 and 0,7; the cards; the ford; 19 of 29 gems', () => {
    const S = place('aventure').set;
    const fall = BRIDGE.need - 1;
    expect([fall, BRIDGE.n - fall]).toEqual([6, 14]);
    expect(fall + (BRIDGE.n - fall)).toBe(BRIDGE.n);
    expect(near(DRAGON, 6 / 20)).toBe(true); // « le même partage que le pont »
    expect(near(1 - DRAGON, 0.7)).toBe(true);
    expect(STORY.talk.aventure.same).toContain('\\dfrac{6}{20}');
    // 13 of 20 forgets the face 7; 14 over 6 divides by the faces that make him fall
    expect(BRIDGE.n - BRIDGE.need).toBe(13);
    expect(STORY.talk.aventure.crossEdge).toMatch(/Ton 13 .*la face 7 /);
    // every face that crosses, named in the talk, starts at the bridge's need (a design number left behind is caught)
    expect(STORY.talk.aventure.idea).toContain(`de ${BRIDGE.need} à ${BRIDGE.n}`);
    expect(STORY.talk.aventure.first).toContain(`au moins ${BRIDGE.need}`);
    expect(STORY.talk.aventure.crossOnFall).toMatch(/^Ton 6 /);
    expect(STORY.talk.aventure.closed).toContain('\\dfrac{6}{20} + \\dfrac{14}{20} = \\dfrac{20}{20}');
    // the cards: 19/20, 11/17, 0,58
    expect(AVENTURE_PREDICT.map((c) => (c.dec ? Math.round((1 - c.dec) * 100) / 100 : [c.n - c.a, c.n]))).toEqual([
      [19, 20],
      [11, 17],
      0.58,
    ]);
    // the ford: 0,9 to cross on 20 faces → 2 make him fall, and he crosses with at least 3
    expect(Math.round(BRIDGE.n * (1 - FORD))).toBe(2);
    expect(STORY.talk.aventure.reverseOk).toContain('au moins 3');
    // « plus de 10 »: its contrary holds 1 to 10
    const plus10 = Array.from({ length: 20 }, (_, i) => i + 1).filter((f) => f > 10);
    expect(20 - plus10.length).toBe(10);
    expect(right(S.trap)).toEqual(['obtenir $10$ ou moins']);
    // the gems: 29, 10 rubies → 19 of 29; Noam's 10/19
    expect(GEMS.n - GEMS.rubies).toBe(19);
    expect(STORY.talk.aventure.noam).toContain('\\dfrac{10}{19}');
    expect(STORY.talk.aventure.fixOk).toContain('19 gemmes sur 29');
    // the copy: 5 rubies of 18 gems
    expect(5 + 9 + 4).toBe(18);
    expect(holesOf(S.copy)).toEqual(['5', '18', 'ne pas tirer un rubis', '13', '18']);
  });
  it('the windows’ formulas and examples are right', () => {
    expect(STORY.windows.compter.formula).toContain('\\dfrac{5}{11}');
    expect(STORY.windows.contraire.formula).toBe('p(\\text{non } A) = 1 - \\dfrac{6}{20} = \\dfrac{14}{20}');
    expect(STORY.windows.contraire.exam.answer[1]).toContain('\\dfrac{13}{18}');
    expect(STORY.windows.compter.exam.answer[1]).toContain('\\dfrac{5}{14}');
    // the last round: 8 of 19; 0,6; 2 multiples of 7 on 16 faces
    expect(Array.from({ length: 16 }, (_, i) => i + 1).filter((v) => v % 7 === 0)).toHaveLength(2);
    expect(Math.round((1 - 0.4) * 10) / 10).toBe(0.6);
    expect(STORY.rush.questions[2].right).toBe('$0{,}6$');
    expect(19 - 8).toBe(11);
    // the check-up: 15/25 = 3/5; 1 − 4/13 = 9/13; 7/11 > 3/5 (35 > 33 on 55)
    expect(same(15, 25, 3, 5)).toBe(true);
    expect(13 - 4).toBe(9);
    expect([7 * 5, 3 * 11]).toEqual([35, 33]);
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
  it('the words are born in order: « équiprobable » at the workshop’s DIRE, « favorables » and p(…) at the table’s, « contraire » at the room’s', () => {
    const before = (talk, key) => {
      const ks = Object.keys(talk);
      return Object.fromEntries(ks.slice(0, ks.indexOf(key)).map((k) => [k, talk[k]]));
    };
    const early = [STORY.hello, STORY.hook.ask, STORY.hook.after, ...textsOf(STORY.check)];
    const A = STORY.talk.atelier;
    for (const t of [...early, ...textsOf(before(A, 'named1')), ...textsOf(place('atelier').set.dire1)])
      expect(t, t).not.toMatch(/équiprobable/i);
    expect(A.named1).toMatch(/équiprobables/);
    const M = STORY.talk.mots;
    for (const t of [...early, ...textsOf(A), ...textsOf(before(M, 'named1'))])
      expect(t, t).not.toMatch(/favorables?|possibles\b|p\(/);
    expect(M.named1).toMatch(/favorables/);
    const V = STORY.talk.aventure;
    for (const t of [...early, ...textsOf(A), ...textsOf(M), ...textsOf(before(V, 'named1'))])
      expect(t, t).not.toMatch(/contraire|non \$?A/);
    expect(V.named1).toMatch(/contraire/);
  });
  it('every sentence of a place’s talk is used by the place, and the place asks for none that is not written', () => {
    for (const [id, src] of [
      ['atelier', atelierSrc],
      ['mots', motsSrc],
      ['aventure', aventureSrc],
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
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    for (const t of textsOf({ ...STORY, voice: null })) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+/);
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
});

describe('its numbers stand apart from the chapter’s', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  it('compares with the chapter’s other stories only', () => {
    for (const s of stories) expect(s.file).toMatch(/statistiques-et-probabilites\//);
    expect(storiesOf({ unitOf: ID }).some((s) => s.file.includes(`/${ID}/world/`))).toBe(true);
  });
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const pairs = [
      [OPENING.tiles, OPENING.vowels],
      [OPENING.tiles, OPENING.tiles - OPENING.vowels],
      [63, 96],
      [64, 96],
      [BRIDGE.n - BRIDGE.need + 1, BRIDGE.n],
      [19, 20],
      [11, 17],
      [GEMS.n, GEMS.rubies],
      [GEMS.n, GEMS.n - GEMS.rubies],
      [GEMS.rubies, GEMS.n - GEMS.rubies],
      [13, 18],
      [RACK21.n, 9],
      [NOAM_BAG.n, NOAM_BAG.n - NOAM_BAG.vowels],
    ].filter((p) => p.every((n) => Math.abs(n) >= 10));
    expect(pairs.length).toBeGreaterThanOrEqual(10);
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
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^[\]°]|TODO|undefined|\d-\d|\bMme\b|cm\b|%/);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('what the console only SHOWS has no line: a question, its how-to, a goal, a button, the rule plate', () => {
    const ids = lines.map(([id]) => id);
    for (const id of ['at-stickHow', 'at-countQ', 'at-goalFair', 'at-rule', 'at-foldBtn', 'mo-pinBtn', 'av-fallSmall'])
      expect(ids).not.toContain(id);
    expect(ids).toEqual(expect.arrayContaining(['at-hello', 'mo-fracOk', 'av-closed', 'rush-copy', 'hook']));
  });
  it('a formula is read the way it is said', () => {
    expect(spoken('$p(\\text{non } A) = 1 - p(A)$')).toBe('p de non A égale 1 moins p de A');
    expect(spoken('$\\dfrac{7}{20} + \\dfrac{13}{20} = 1$')).toBe('7 sur 20 plus 13 sur 20 égale 1');
    expect(spoken('$p(\\text{consonne}) = \\dfrac{5}{11}$')).toBe('p de consonne égale 5 sur 11');
    expect(spoken('$0{,}35$')).toBe('0,35');
    expect(spoken('Reviens au sac MEDIATHEQUE.')).toBe('Reviens au sac médiathèque.');
    expect(spoken('Ses faces : 6, 10 et 15 cm².')).toBe('Ses faces: 6, 10 et 15 centimètres carrés.');
    expect(spoken('Un pavé de 2 cm sur 3 cm, et 5 cmètres')).toBe(
      'Un pavé de 2 centimètres sur 3 centimètres, et 5 cmètres',
    );
    expect(spoken('Il bascule à 22°.')).toBe('Il bascule à 22 degrés.');
    expect(spoken('Mme Delorme répare. 1) Combien ? 2) Calcule.')).toBe(
      'Madame Delorme répare. Un: Combien? Deux: Calcule.',
    );
  });
});
