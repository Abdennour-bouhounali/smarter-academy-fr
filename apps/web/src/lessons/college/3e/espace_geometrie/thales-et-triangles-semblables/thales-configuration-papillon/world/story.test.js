// The story of « La course d'orientation »: playable by kit2d, its numbers re-computed by an oracle of its own (the law
// of cosines, the fourth proportional written out, a length cut at the vertex), its windows in the order of the places,
// its words born where the lesson names them, its cards short, its voice clean, its number pairs its own in the chapter.
import { describe, expect, it } from 'vitest';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import cheneSrc from '../../../../../../common/gameworld/orienteeringRace/places/chene.js?raw';
import kiosqueSrc from '../../../../../../common/gameworld/orienteeringRace/places/kiosque.js?raw';
import prairieSrc from '../../../../../../common/gameworld/orienteeringRace/places/prairie.js?raw';
import { K, MODULE_KEYS } from './keys';
import {
  BALISES,
  BENCH_I,
  COPY_1,
  COPY_2,
  COPY_3,
  ELBOW,
  HAZEL,
  HOOK,
  KIOSK,
  OAK,
  OAK_PREDICT,
  OAK_REVERSE,
  PARTNER,
  POST,
  STORY,
  TAPE,
  WELL,
  WELL_PREDICT,
  WELL_REVERSE,
  WOOD,
} from './story';
import { spoken } from './voice';

// ── AN ORACLE OF ITS OWN: plain arithmetic, nothing of the world's or the lesson's code ──
/** x such that a / b = c / x. */
const fourth = (a, b, c) => (c * b) / a;
/** Are a / b and c / d equal, by the cross product? */
const same = (a, b, c, d) => a * d === b * c;
/** The angle at the vertex, in degrees, of a triangle of sides a, b (around it) and c (in front). */
const angle = (a, b, c) => (Math.acos((a * a + b * b - c * c) / (2 * a * b)) * 180) / Math.PI;
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
const place = (id) => STORY.places.find((p) => p.id === id);
/** Every text of a part of the story (a function is called on plain values). */
const textsOf = (part) => {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') out.push(v);
    else if (typeof v === 'function') out.push(String(v('OA′', 'OE', 'OA', 'OE')));
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'formula' && walk(x));
  };
  walk(part);
  return out;
};
const talkBefore = (id, key) => {
  const entries = Object.entries(STORY.talk[id]);
  return Object.fromEntries(
    entries.slice(
      0,
      entries.findIndex(([k]) => k === key),
    ),
  );
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in their order; the modules 1, 2, 3; the keys of the modules', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['kiosque', 'chene', 'prairie']);
    expect(STORY.places.map((p) => p.key)).toEqual([K.papillon, PARTNER, K.calcul]);
    expect(Object.keys(STORY.windows)).toEqual([K.papillon, PARTNER, K.calcul]);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(MODULE_KEYS[1]).toEqual([K.papillon]);
    for (const p of STORY.places) expect([...p.name].length, p.name).toBeLessThanOrEqual(16);
  });
  it('the opening question: 48 × 85 ÷ 51 = 80 m of path, 70 m of tape: 10 m are missing', () => {
    expect(fourth(HOOK.OA, HOOK.OE, HOOK.AB)).toBe(HOOK.EF);
    expect(same(HOOK.OA, HOOK.OE, HOOK.OB, HOOK.OF)).toBe(true);
    expect(HOOK.EF - HOOK.tape).toBe(10);
    expect(STORY.hook.right).toBe('non');
    expect(STORY.hook.proved).toContain('10 m');
    expect(STORY.hook.problem.lines.join(' ')).toContain('[[80]]');
    expect(STORY.hook.problem.lines.join(' ')).toContain('[[10]]');
    // the map's triangle exists
    expect(angle(HOOK.OA, HOOK.OB, HOOK.AB)).toBeGreaterThan(20);
  });

  it('le kiosque: 36/90 = 48/120 = 30/75 = 0,4; the bench I; the balises; the hazel path; Timéo; the copy', () => {
    const M = KIOSK;
    expect([M.OA / M.OE, M.OB / M.OF, M.AB / M.EF]).toEqual([0.4, 0.4, 0.4]);
    expect(angle(M.OA, M.OB, M.AB)).toBeCloseTo(38.62, 1);
    // the wrong parts: inverted (2,5), the gap (54)
    expect(M.OE / M.OA).toBe(2.5);
    expect(M.OE - M.OA).toBe(54);
    for (const c of BENCH_I) expect(same(c.IK, c.IP, c.IL, c.IQ), JSON.stringify(c)).toBe(true);
    // four crossings, four ratios: a new one after a miss is a new number
    expect(new Set(BENCH_I.map((c) => c.IK / c.IP)).size).toBe(4);
    expect(same(M.OA, BALISES.a.far, M.OB, BALISES.b.far)).toBe(true);
    expect(M.OA / BALISES.a.far).toBe(0.4);
    expect([M.OA / BALISES.a.near, M.OB / BALISES.b.near]).toEqual([0.75, 0.75]);
    expect(same(M.OA, HAZEL.OC, M.OB, HAZEL.OD)).toBe(false);
    expect(M.OA / HAZEL.OC).toBe(0.4);
    expect(Math.round((M.OB / HAZEL.OD) * 100) / 100).toBe(0.44);
    // Timéo: OA with OF
    expect([M.OA / M.OF, M.AB / M.EF]).toEqual([0.3, 0.4]);
    const C = COPY_1;
    expect([C.OR / C.OU, C.OS / C.OV]).toEqual([0.6, 0.6]);
    expect(place('kiosque').set.copy.lines.join(' ')).toContain('[[0,6]]');
  });

  it('le vieux chêne: the 6e 0,6; the tape 0,5; the predictions; 78/130; the bent alley; the copy 0,6 and 0,4', () => {
    const M = OAK;
    expect([M.OA / M.OE, M.OB / M.OF, M.AB / M.EF]).toEqual([0.6, 0.6, 0.6]);
    expect(angle(M.OA, M.OB, M.AB)).toBeCloseTo(39.4, 1);
    expect([TAPE.OM / M.OE, TAPE.ON / M.OF, TAPE.MN / M.EF]).toEqual([0.5, 0.5, 0.5]);
    expect(STORY.talk.chene.threeOk).toContain('0,5');
    expect(OAK_PREDICT.map(([d]) => d / M.OE)).toEqual([0.3, 0.8, 0.45, 0.9]);
    // the predictions are four different ratios, none of them the tape's
    expect(new Set(OAK_PREDICT.map(([d]) => d)).size).toBe(4);
    expect(OAK_PREDICT.map(([d]) => d)).not.toContain(TAPE.OM);
    expect(OAK_REVERSE).toEqual([M.OB, M.OF]);
    // the trap of the « traverse »: AE is 48 longer than OE
    expect(M.OA + M.OE - M.OE).toBe(48);
    expect([(M.OA / (M.OA + M.OE)) * 1000, (M.OB / (M.OB + M.OF)) * 1000].map(Math.round)).toEqual([375, 375]);
    expect([ELBOW.OB / ELBOW.OF, ELBOW.AB / ELBOW.EF]).toEqual([0.6, 0.85]);
    expect([COPY_2.OM / COPY_2.OE, COPY_2.OA / COPY_2.OE]).toEqual([0.6, 0.4]);
  });

  it('la prairie fermée: EF = 50; 90, 32, 57; PQ = 60 (90, 15); the predictions; OE = 119; GK = 64; Timéo 32; the copy', () => {
    const M = WELL;
    expect(fourth(M.OA, M.OE, M.AB)).toBe(M.EF);
    expect(fourth(M.OB, M.OF, M.AB)).toBe(M.EF);
    expect(same(M.OA, M.OE, M.OB, M.OF)).toBe(true);
    expect(fourth(M.OA, M.OA + M.OE, M.AB)).toBe(90);
    expect(fourth(M.OE, M.OA, M.AB)).toBe(32);
    expect(M.AB + (M.OE - M.OA)).toBe(57);
    const P = POST;
    const OP = P.KP - P.OK;
    expect(OP).toBe(72);
    expect(same(P.OK, OP, P.OL, P.OQ)).toBe(true);
    expect(fourth(P.OK, OP, P.KL)).toBe(60);
    expect(fourth(P.OK, P.KP, P.KL)).toBe(90);
    expect(fourth(OP, P.OK, P.KL)).toBe(15);
    expect(angle(P.OK, P.OL, P.KL)).toBeGreaterThan(20);
    expect(WELL_PREDICT.map((c) => fourth(c.OR, c.OU, c.RS))).toEqual([24, 35, 21, 48]);
    // each triangle of the predictions exists (drawn isosceles: OS = OR)
    for (const c of WELL_PREDICT) expect(c.RS).toBeLessThan(2 * c.OR);
    expect(fourth(M.AB, WELL_REVERSE.leg, M.OA)).toBe(119);
    const W = WOOD;
    expect(fourth(W.GH, W.KL, W.OG)).toBe(40);
    expect(W.OG + fourth(W.GH, W.KL, W.OG)).toBe(64);
    expect(fourth(M.OE, M.OA, M.AB)).toBe(32);
    const C = COPY_3;
    expect(C.GK - C.OG).toBe(63);
    expect(fourth(C.OG, C.GK - C.OG, C.GH)).toBe(54);
  });

  it('the check-up, the windows and the last round compute', () => {
    expect(18 / 24).toBe(0.75);
    expect(fourth(40, 25, 32)).toBe(20);
    expect((25 * 40) / 32).toBe(31.25);
    expect(fourth(14, 35, 12)).toBe(30);
    expect(fourth(16, 40, 14)).toBe(35);
    expect((14 * 16) / 40).toBe(5.6);
    expect(33 - 9).toBe(24);
    expect(0.6 * 45).toBe(27);
    expect(153 - 68).toBe(85);
    expect((40 * 85) / 68).toBe(50);
    expect(STORY.windows[K.calcul].formula).toContain('153 - 68 = 85');
  });

  it('no pair of the story stands in the bank or on a line of another story of the chapter', () => {
    const groups = {
      hook: [HOOK.OA, HOOK.OE, HOOK.OB, HOOK.OF, HOOK.AB, HOOK.EF],
      kiosk: [KIOSK.OA, KIOSK.OE, KIOSK.OB, KIOSK.OF, KIOSK.AB, KIOSK.EF],
      bench: BENCH_I.flatMap((c) => [c.IK, c.IP, c.IL, c.IQ]),
      balises: [BALISES.a.near, BALISES.b.near],
      hazel: [HAZEL.OC, HAZEL.OD],
      copy1: Object.values(COPY_1),
      oak: [OAK.OA, OAK.OE, OAK.OB, OAK.OF, OAK.AB, OAK.EF],
      tape: Object.values(TAPE),
      copy2: Object.values(COPY_2),
      well: [WELL.OA, WELL.OE, WELL.OB, WELL.OF, WELL.AB, WELL.EF, WELL.OA + WELL.OE],
      post: [POST.OK, POST.KP, POST.KL, POST.KP - POST.OK],
      predict: WELL_PREDICT.flatMap((c) => [c.OR, c.OU, c.RS]),
      wood: Object.values(WOOD),
      copy3: Object.values(COPY_3),
    };
    // the pairs a sentence of the story writes together: each ratio and each calculation
    const pairs = [
      ...[
        [HOOK.OA, HOOK.OE],
        [HOOK.OB, HOOK.OF],
        [HOOK.AB, HOOK.EF],
        [KIOSK.OA, KIOSK.OE],
        [KIOSK.OB, KIOSK.OF],
        [KIOSK.AB, KIOSK.EF],
        [OAK.OA, OAK.OE],
        [OAK.OB, OAK.OF],
        [OAK.AB, OAK.EF],
        [TAPE.OM, OAK.OE],
        [TAPE.ON, OAK.OF],
        [TAPE.MN, OAK.EF],
        [WELL.OA, WELL.OE],
        [WELL.AB, WELL.EF],
        [WELL.OA, WELL.OA + WELL.OE],
        [POST.OK, POST.KP],
        [WELL.AB, WELL_REVERSE.leg],
        [COPY_1.OR, COPY_1.OU],
        [COPY_1.OS, COPY_1.OV],
        [COPY_2.OM, COPY_2.OE],
        [COPY_2.OA, COPY_2.OE],
        [COPY_3.OG, COPY_3.GK],
        [COPY_3.OG, COPY_3.GH],
        [HAZEL.OC, HAZEL.OD],
        [18, 24],
        [33, 9],
        [14, 35],
        [16, 40],
      ],
      ...BENCH_I.flatMap((c) => [
        [c.IK, c.IP],
        [c.IL, c.IQ],
      ]),
      ...WELL_PREDICT.flatMap((c) => [
        [c.OR, c.OU],
        [c.RS, fourth(c.OR, c.OU, c.RS)],
      ]),
    ];
    expect(Object.values(groups).flat().length).toBeGreaterThan(50);
    const stories = storiesOf({ exceptId: 'thales-configuration-papillon' });
    expect(stories.length).toBeGreaterThanOrEqual(1);
    const bank = readBank('thales-configuration-papillon');
    for (const p of pairs) {
      // a line where two small numbers meet is everywhere: the lines are read for pairs with a number ≥ 10
      if (Math.max(...p) < 10) continue;
      expect(collisions(bank, p, { stories }).clear, p.join(' ; ')).toBe(true);
    }
  });

  it('every question has ONE right answer and two wrong ones, each with its reason; every family is met', () => {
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
    expect(lists.length).toBeGreaterThanOrEqual(14);
    for (const [name, list] of lists) {
      expect(right(list), name).toHaveLength(1);
      expect(list.length, name).toBe(3);
      for (const c of list.filter((x) => !x.right)) expect(c.why.length, `${name}: ${c.text}`).toBeGreaterThan(10);
      for (const c of list) if (c.family) expect(Object.keys(STORY.families), name).toContain(c.family);
    }
    const met = new Set(lists.flatMap(([, list]) => list.map((c) => c.family)).filter(Boolean));
    const sources = kiosqueSrc + cheneSrc + prairieSrc;
    for (const f of Object.keys(STORY.families)) expect(met.has(f) || sources.includes(`'${f}'`), f).toBe(true);
  });

  it('« papillon » is born at the end of the kiosk, « partenaire » at the end of the oak', () => {
    const before = [STORY.hello, STORY.hook.ask, STORY.hook.after, ...textsOf(STORY.check)];
    const kiosk = [...before, ...textsOf(talkBefore('kiosque', 'word')), ...textsOf(place('kiosque').set)];
    for (const t of kiosk.filter((x) => !/^La 3e|copy/.test(x))) expect(t, t).not.toMatch(/papillon/i);
    expect(STORY.talk.kiosque.word).toMatch(/configuration en papillon/);
    for (const t of textsOf(talkBefore('chene', 'word'))) expect(t, t).not.toMatch(/partenaire/);
    expect(STORY.talk.chene.word).toMatch(/partenaire/);
  });

  it('every sentence of a place’s talk is used by the place, and the place asks for none that is not written', () => {
    for (const [id, src] of [
      ['kiosque', kiosqueSrc],
      ['chene', cheneSrc],
      ['prairie', prairieSrc],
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
      expect(plain, t).not.toMatch(/\d\s*[=×÷]\s*\d|\d\s+[-+]\s+\d|\\[a-z]+|∥/);
      expect(t.split('$').length % 2, t).toBe(1);
    }
  });
  it('never the word « faux »', () => {
    expect(/\bfaux\b|\bfausse\b/i.test(JSON.stringify({ ...STORY, voice: null }))).toBe(false);
  });
  it('a card is four lines at most: ≤ 150 characters, Zéro’s ≤ 100, and a formula of his card is short with one « = »', () => {
    for (const talk of Object.values(STORY.talk))
      for (const [k, v] of Object.entries(talk)) {
        const t = typeof v === 'function' ? String(v('A′B′', 'EF', 'AB', 'EF')) : v;
        expect(t.length, k).toBeLessThanOrEqual(150);
        if (/Q$/.test(k)) continue;
        // a fraction is as wide as its longer term
        const shownOf = (f) =>
          f
            .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, (m, a, b) => (a.length > b.length ? a : b))
            .replace(/\\times/g, '×')
            .replace(/\\[a-z]+|[{}^]/g, '')
            .replace(/\s+/g, ' ');
        if (!/(How|Small|Btn)$|^goal/.test(k))
          expect(t.replace(/\$([^$]*)\$/g, (m, f) => shownOf(f)).length, k).toBeLessThanOrEqual(100);
        for (const [, f] of t.matchAll(/\$([^$]*)\$/g)) {
          expect((f.match(/=/g) ?? []).length, `${k}: ${f}`).toBeLessThanOrEqual(1);
          expect(shownOf(f).length, `${k}: ${f}`).toBeLessThanOrEqual(18);
        }
      }
  });
  it('a copy prints none of its holes’ answers outside its holes', () => {
    for (const copy of [STORY.hook.problem, ...STORY.places.map((p) => p.set.copy)]) {
      const holes = holesOf(copy);
      const printed = copy.lines.map((l) => l.replace(/\[\[[^\]]*\]\]/g, ' ')).join(' ');
      for (const h of new Set(holes)) {
        if (!/^\d/.test(h)) continue;
        expect(printed, `${h}`).not.toMatch(new RegExp(`(?<![0-9,])${h.replace(',', '[,.]|\\{,\\}')}(?![0-9])`));
      }
    }
  });
  it('French typography: a no-break space before « : », « ? », « ! » outside the formulas', () => {
    for (const t of textsOf({ ...STORY, voice: null })) {
      const plain = t.split(/\$[^$]*\$/).join(' ');
      expect(plain, t).not.toMatch(/ [:?!;]/);
    }
  });
});

describe('the voice', () => {
  const lines = Object.entries(STORY.voice.lines);
  it('reads the letters one by one, the fractions « sur », never a sign or a dollar', () => {
    expect(spoken('$\\dfrac{OA}{OE} = \\dfrac{OB}{OF}$')).toBe('O A sur O E est égal à O B sur O F');
    expect(spoken('$[EF]$ et $(AE)$')).toBe('le segment E F et la droite A E');
    expect(spoken('$A′$')).toBe('A prime');
    expect(spoken('Un chemin parallèle à $[AB]$, puis le chemin $[EF]$.')).toBe(
      'Un chemin parallèle au segment A B, puis le chemin E F.',
    );
    expect(spoken('Les allées $(AE)$ et $(BF)$ des 6e.')).toBe('Les allées A E et B F des sixièmes.');
    expect(spoken('$(AB) \\parallel (EF)$')).toBe('la droite A B est parallèle à la droite E F');
    expect(spoken('Mme Garnier a 70 m de rubalise.')).toBe('Madame Garnier a 70 mètres de rubalise.');
    for (const [id, l] of lines) {
      expect(l.say, id).not.toMatch(/[$\\{}=×÷∥′]|\p{Extended_Pictographic}/u);
      expect(l.say.length, id).toBeGreaterThan(1);
    }
  });
  it('voices every fixed sentence of a place, never a question’s text, its how-to or a goal', () => {
    for (const [place, talk] of Object.entries(STORY.talk))
      for (const [k, v] of Object.entries(talk)) {
        const short = { kiosque: 'ki', chene: 'ch', prairie: 'pr' }[place];
        const voiced = Boolean(STORY.voice.lines[`${short}-${k}`]);
        if (typeof v !== 'string' || /(Q|How|Small|Btn)$|^goal/.test(k)) expect(voiced, k).toBe(false);
        else expect(voiced, k).toBe(true);
      }
    expect(STORY.voice.dir).toBe('thales-configuration-papillon');
  });
});
