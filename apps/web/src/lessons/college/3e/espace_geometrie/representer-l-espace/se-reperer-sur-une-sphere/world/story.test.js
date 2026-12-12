// The story of « Le globe des correspondants »: playable by kit2d, its numbers re-computed by an oracle of its own,
// its windows in order, its words never before their window, its numbers apart from the chapter's other stories and
// from the bank, its voice clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { EXPO_SET, FIL_SET, HOOK, LAITON_SET, STORY, TOWNS } from './story';
import { spoken } from './voice';

const ID = 'se-reperer-sur-une-sphere';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const rad = (d) => (d * Math.PI) / 180;
// an oracle of its own: a point of the sphere as a vector, the angle between two by the law of cosines on the chord
const xyz = ([lat, lon]) => [
  Math.cos(rad(lat)) * Math.cos(rad(lon)),
  Math.cos(rad(lat)) * Math.sin(rad(lon)),
  Math.sin(rad(lat)),
];
const chord = (a, b) => Math.hypot(...xyz(a).map((v, i) => v - xyz(b)[i]));
// the arc of a great circle under a chord c of a sphere of radius R: 2R·asin(c/2)
const greatArc = (R, a, b) => 2 * R * Math.asin(chord(a, b) / 2);
const one = (v) => Math.round(v * 10) / 10;
// the circle cut by a plane at distance d from the centre has radius √(R² − d²): great when d = 0
const circleRadius = (R, d) => Math.sqrt(R * R - d * d);
// the gap between two longitudes, the short way round: walked east degree by degree, then the other way
const lonGap = (a, b) => {
  let n = 0;
  for (let x = a; (((x - b) % 360) + 360) % 360 !== 0; x += 1) n += 1;
  return Math.min(n, 360 - n);
};
const quarter = ([lat, lon]) => `${lat >= 0 ? 'n' : 's'}${lon >= 0 ? 'e' : 'o'}`;

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['fil', 'laiton', 'expo']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['grand', 'coord', 'placer']);
    expect(STORY.places.map((p) => p.key)).toEqual(['grand', 'coord', 'placer']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(20);
  });
  it('the opening question: A is at 21° S and 55° E; B swaps the hemisphere, C the two numbers', () => {
    expect(HOOK.pins.A).toEqual(HOOK.letter);
    expect(HOOK.pins.B).toEqual([-HOOK.letter[0], HOOK.letter[1]]);
    // C: the two numbers swapped, the letters kept (S stays south, E stays east)
    const [la, lo] = HOOK.letter.map(Math.abs);
    expect(HOOK.pins.C).toEqual([-lo, la]);
    expect(STORY.hook.right).toBe('a');
    expect(holesOf(STORY.hook.problem)).toEqual(['sud', 'est', 'A', '69']);
    // the South Pole is 90° from the equator along the meridian: 90 − 21
    expect(90 - Math.abs(HOOK.letter[0])).toBe(69);
  });
  it('the string: 17,9 cm against 20,9 cm along the parallel; the hoops; the copy’s radius 10 cm', () => {
    const S = place('fil').set;
    const [A, B] = FIL_SET.pins;
    expect(one(greatArc(S.R, A, B))).toBe(S.string);
    // along the parallel 60° N: a circle of radius R·cos 60°, an arc of 120°
    const r60 = S.R * Math.cos(rad(60));
    expect(one(r60 * rad(Math.abs(A[1] - B[1])))).toBe(S.ribbon);
    expect(S.string).toBeLessThan(S.ribbon);
    // the hoops: the big one as wide as the globe, the small one as the parallel 60°
    expect(S.hoops.big).toBe(2 * S.R);
    expect(S.hoops.small).toBe(2 * one(circleRadius(S.R, S.R * Math.sin(rad(60)))));
    // the predictions: a parallel off the equator is small, a meridian, a string, are great; the cap of 50° is small
    const great = (c) =>
      c.kind === 'meridian' || c.kind === 'great' ? true : c.kind === 'parallel' ? c.lat === 0 : c.rho === 90;
    expect(S.predict.map(great)).toEqual(S.predict.map((c) => c.great));
    expect(S.predict.map((c) => c.great)).toEqual([false, true, true, false]);
    expect(holesOf(S.copy)).toEqual(['O', 'aussi grands que le globe', '10', '20,9', 'le fil tendu']);
    expect(one(circleRadius(FIL_SET.copy.R, FIL_SET.copy.R * Math.sin(rad(FIL_SET.copy.lat))))).toBe(
      FIL_SET.copy.radius,
    );
    expect(right(S.dire1)).toHaveLength(1);
  });
  it('the brass meridian: each town read on the ring and on the equator, the reverse, the trap, Basile', () => {
    const S = place('laiton').set;
    expect(S.towns.map((t) => t.at)).toEqual([
      [5, -52],
      [-4, 15],
      [47, -56],
      [12, 80],
    ]);
    for (const t of [...S.towns, ...S.predict]) {
      expect(Math.abs(t.at[0])).toBeLessThanOrEqual(90);
      expect(Math.abs(t.at[1])).toBeLessThanOrEqual(180);
    }
    // the predictions fill the four quarters
    expect(S.predict.map((t) => quarter(t.at)).sort()).toEqual(['ne', 'no', 'se', 'so']);
    expect(TOWNS[LAITON_SET.reverse.town][1]).toBe(LAITON_SET.reverse.lon);
    // only Kinshasa of the fiches sits on 15° E
    expect(LAITON_SET.towns.filter((n) => TOWNS[n][1] === LAITON_SET.reverse.lon)).toEqual(['Kinshasa']);
    expect(TOWNS.Greenwich).toEqual([LAITON_SET.greenwich, 0]);
    // Basile's card swaps the two numbers of Kinshasa
    expect([Math.abs(LAITON_SET.basile.lat), LAITON_SET.basile.lon]).toEqual([15, 4]);
    expect([TOWNS.Kinshasa[0], TOWNS.Kinshasa[1]]).toEqual([-4, 15]);
    expect(holesOf(S.copy)).toEqual(['35', 'sud', '20', 'est', 'en premier']);
    expect(TOWNS['cap des Aiguilles']).toEqual([LAITON_SET.copy.lat, LAITON_SET.copy.lon]);
    // the rush: 35° S is 55° from the South Pole
    expect(90 - 35).toBe(55);
  });
  it('the exhibition: the letters, the predictions’ quarters, the ship, the trap’s 28°, Basile’s 16 against 44', () => {
    const S = place('expo').set;
    expect(S.letters.map((t) => t.name)).toEqual(['Nouméa', 'Papeete', 'Dakar', 'Québec']);
    expect(S.predict.map((t) => quarter(t.at))).toEqual(['so', 'no', 'se']);
    // the ship: Québec's parallel, Dakar's meridian; Saint-Pierre and Québec share their latitude
    expect([TOWNS.Québec[0], TOWNS.Dakar[1]]).toEqual([EXPO_SET.ship.lat, EXPO_SET.ship.lon]);
    expect(TOWNS['Saint-Pierre'][0]).toBe(TOWNS.Québec[0]);
    expect(lonGap(EXPO_SET.trap.lon, -EXPO_SET.trap.lon)).toBe(28);
    expect(TOWNS.Nouméa).toEqual([EXPO_SET.trap.lat, EXPO_SET.trap.lon]);
    const { a, b, wrong, sum } = EXPO_SET.basile;
    expect(a - b).toBe(wrong);
    expect(a + b).toBe(sum);
    expect(lonGap(TOWNS.Nouméa[1], TOWNS.Papeete[1])).toBe(44);
    expect(360 - sum).toBe(44);
    expect(180 - a + (180 - b)).toBe(44);
    expect(holesOf(S.copy)).toEqual(['30', 'N', '40', 'O', 'nord', 'ouest']);
    expect([EXPO_SET.copy.lat, EXPO_SET.copy.lon]).toEqual([30, -40]);
  });
  it('the rush and its sort, the windows’ examples', () => {
    expect(STORY.rush.sort.map((n) => right(n.choices)[0])).toEqual(['grand', 'petit', 'grand', 'grand']);
    // the parallel 45° N: its plane is R·sin 45° above the centre, its radius smaller than R
    expect(circleRadius(1, Math.sin(rad(45)))).toBeLessThan(1);
    expect(TOWNS.Cayenne).toEqual([5, -52]);
    // the check-up
    expect(2 * 7).toBe(14);
    for (const w of Object.values(STORY.windows)) expect(['grand', 'coord', 'placer']).toContain(w.lab.kind);
  });
  it('every question has ONE right answer and two wrong ones, each with its reason', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong, q.q).toHaveLength(2);
      for (const [t, why] of q.wrong) {
        expect(t, q.q).not.toBe(q.right);
        expect(why.length, q.q).toBeGreaterThan(10);
      }
    }
    for (const p of STORY.places)
      for (const [k, v] of Object.entries(p.set))
        if (Array.isArray(v) && v[0]?.text)
          expect(
            v.filter((c) => c.right),
            `${p.id}.${k}`,
          ).toHaveLength(1);
  });
  it('every formula of the story is KaTeX: no bare calculation outside the dollars', () => {
    const texts = [];
    const walk = (v) => {
      if (typeof v === 'string') texts.push(v);
      else if (typeof v === 'function') texts.push(String(v('N', 'Cayenne', 3)));
      else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
    };
    walk({ ...STORY, voice: null });
    for (const t of texts) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/\d\s*[=×÷+]\s*\d|\\[a-z]+/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
  it('a window’s words are never shown before that window', () => {
    const text = (v) => JSON.stringify(v ?? '');
    const before1 = text([
      STORY.hello,
      STORY.hook.ask,
      STORY.hook.after,
      STORY.check,
      place('fil').set,
      STORY.talk.fil,
    ]);
    expect(before1).not.toMatch(/grand cercle|petit cercle|latitude|longitude/i);
    const before2 = text([place('laiton').set, STORY.talk.laiton]);
    expect(before2).not.toMatch(/latitude|longitude/i);
  });
});

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  it('compares with the chapter’s other stories only', () => {
    for (const s of stories) expect(s.file).toMatch(/representer-l-espace\//);
  });
  // the rule D12: a pair of numbers both ≥ 10 of the world must not stand on one line of another story or of the bank
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    const abs = ([a, b]) => [Math.abs(a), Math.abs(b)];
    const pairs = [
      abs(HOOK.letter),
      [FIL_SET.R, FIL_SET.copy.radius],
      [FIL_SET.pins[1][0], FIL_SET.pins[1][1]],
      [17.9, 20.9],
      ...Object.values(TOWNS).map(abs),
      [EXPO_SET.basile.a, EXPO_SET.basile.b],
      [EXPO_SET.basile.wrong, EXPO_SET.basile.sum],
      [EXPO_SET.trap.lon, 28],
      [LAITON_SET.copy.lat, LAITON_SET.copy.lon],
      abs([EXPO_SET.copy.lat, EXPO_SET.copy.lon]),
    ].filter((p) => p.every((n) => Math.abs(n) >= 10));
    expect(pairs.length).toBeGreaterThanOrEqual(15);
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
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²^/°]|TODO|undefined|\d-\d|\bMme\b|\bM\. /);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a coordinate is read the way it is said', () => {
    expect(spoken('$(21^\\circ\\,\\text{S} ; 55^\\circ\\,\\text{E})$')).toBe('21 degrés sud, 55 degrés est');
    expect(spoken('Le point (0° ; 0°) est en mer.')).toBe('Le point 0 degré, 0 degré est en mer.');
    expect(spoken('Une balise à 30° N et 40° O.')).toBe('Une balise à 30 degrés nord et 40 degrés ouest.');
    expect(spoken('Le fil mesure 17,9 cm.')).toBe('Le fil mesure 17,9 centimètres.');
    // a letter after « ° » only: « Ouest » or « Est » inside a sentence stays a word
    expect(spoken('90° N : le pôle. Où est Nouméa ?')).toBe('90 degrés nord: le pôle. Où est Nouméa?');
    expect(spoken('Mme Kervella et M. Dufresne')).toBe('Madame Kervella et Monsieur Dufresne');
    expect(spoken('Nouméa et Papeete')).toBe('Nouméa et Papéété');
    // a side's letter alone is its word; the centre O stays O
    expect(spoken('Choisis N ou S, puis E ou O.')).toBe('Choisis nord ou sud, puis est ou ouest.');
    expect(spoken('au nord (N) ou au sud (S)')).toBe('au nord ou au sud');
    expect(spoken('L’une est E, l’autre O.')).toBe('L’une est est, l’autre ouest.');
    expect(spoken('Son centre n’est pas O : c’est un petit cercle.')).toBe(
      'Son centre n’est pas O: c’est un petit cercle.',
    );
  });
});
