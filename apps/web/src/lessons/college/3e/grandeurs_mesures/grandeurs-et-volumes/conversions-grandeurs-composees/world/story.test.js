// The story of « Le service des eaux »: playable by kit2d, its numbers re-computed by an oracle of its own, its windows
// in order, its words in their place, its numbers apart from the chapter's other stories and from the bank, its voice
// clean.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../../common/gameworld/kit/authoring/test/bank';
import { holesOf } from '../../../../../../common/gameworld/kit2d/copy';
import { storyErrors } from '../../../../../../common/gameworld/kit2d/world2d';
import { HOOK, PISTE, POMPES, RESERVE, STORY } from './story';
import { spoken, unitsSpoken } from './voice';

const ID = 'conversions-grandeurs-composees';
const place = (id) => STORY.places.find((p) => p.id === id);
const right = (list) => list.filter((c) => c.right).map((c) => c.text);
// an oracle of its own: every conversion done by COUNTING in the smallest units (seconds, litres, millimetres), with
// integers only — no factor 3,6 or 10^k written anywhere below
const SEC = { s: 1, min: 60, h: 60 * 60 };
const MM = { mm: 1, cm: 10, dm: 100, m: 1000, km: 1000 * 1000 };
const near = (a, b) => Math.abs(a - b) < 1e-9;
/** A speed of `v` `dist`/`time` → `to` (`[dist, time]`): the millimetres of one second, then back. */
const speed = (v, [d1, t1], [d2, t2]) => ((v * MM[d1]) / SEC[t1] / MM[d2]) * SEC[t2];
/** Litres in a unit of volume, by counting cubes of a decimetre (1 L). */
const LITRES = { L: 1, 'm³': 10 * 10 * 10, 'cm³': 1 / (10 * 10 * 10), 'dm³': 1 };
const flow = (v, [u1, t1], [u2, t2]) => ((v * LITRES[u1]) / SEC[t1] / LITRES[u2]) * SEC[t2];
const unitOf = (u) => {
  const [vol, t] = u.split('/');
  return [vol, t];
};
/** How many small squares or cubes of `small` in one `big`: a side counted in mm, raised by hand. */
const pieces = (big, small, dirs) => {
  let n = 1;
  for (let k = 0; k < dirs; k += 1) n *= MM[big] / MM[small];
  return n;
};
const log10 = (n) => {
  let k = 0;
  let m = n;
  while (m >= 10) {
    m /= 10;
    k += 1;
  }
  return near(m, 1) ? k : null;
};

describe('the story', () => {
  it('holds everything a kit2d world needs', () => {
    expect(storyErrors(STORY)).toEqual([]);
  });
  it('three places, three windows in the order of the pack’s coach', () => {
    expect(STORY.places.map((p) => p.id)).toEqual(['piste', 'pompes', 'reserve']);
    expect(STORY.places.map((p) => p.module)).toEqual([1, 2, 3]);
    expect(Object.keys(STORY.windows)).toEqual(['vitesse', 'debit', 'puissance']);
    expect(STORY.places.map((p) => p.key)).toEqual(['vitesse', 'debit', 'puissance']);
    expect(Object.values(STORY.windows).map((w) => w.lab.kind)).toEqual(['bande', 'horloge', 'cube']);
    for (const p of STORY.places) expect(p.name.length, p.name).toBeLessThanOrEqual(18);
  });
  it('the opening question: 6 m/s → 21 600 m in an hour → 21,6 km/h > 20; the verdict flips with an hour of 60 s', () => {
    expect(HOOK.ms * SEC.h).toBe(21600);
    expect(near(speed(HOOK.ms, ['m', 's'], ['km', 'h']), 21.6)).toBe(true);
    expect(speed(HOOK.ms, ['m', 's'], ['km', 'h'])).toBeGreaterThan(HOOK.limit);
    // the mistake « an hour is 60 s »: 360 m, 0,36 km/h — under the limit
    expect(near((HOOK.ms * 60) / 1000, 0.36)).toBe(true);
    expect((HOOK.ms * 60) / 1000).toBeLessThan(HOOK.limit);
    expect(STORY.hook.right).toBe('oui');
    expect(holesOf(STORY.hook.problem)).toEqual(['21600', '21,6', 'dépasse']);
  });
  it('la piste: 43,2 km/h → 720 m a minute → 12 m/s; 84 m in 7 s; 3,5 m/s → 12,6 km/h; the predictions; the copy', () => {
    const S = place('piste').set;
    expect(S.truck * 1000).toBe(43200);
    expect((S.truck * 1000) / 60).toBe(720);
    expect(near(speed(S.truck, ['km', 'h'], ['m', 's']), 12)).toBe(true);
    expect(S.plan / 12).toBe(7);
    // the plan: 84 m at 10 px a metre is the 840 px of the strip; a minute's tick 840 / 60 = 14 px
    expect(S.plan * 10).toBe(840);
    expect(840 / 60).toBe(14);
    expect(near(S.bike * 60, 210)).toBe(true);
    expect(near(S.bike * 60 * 60, 12600)).toBe(true);
    expect(near(speed(S.bike, ['m', 's'], ['km', 'h']), 12.6)).toBe(true);
    expect(near(speed(1, ['m', 's'], ['km', 'h']), 3.6)).toBe(true);
    expect(near(43.2 / 1000, 0.0432)).toBe(true);
    expect(S.predict.map((v) => Math.round(speed(v, ['km', 'h'], ['m', 's']) * 1000) / 1000)).toEqual([
      17.5, 7.5, 22.5, 2.5,
    ]);
    // the eye estimate: a speed in m/s is always the smaller number
    for (const v of S.predict) expect(speed(v, ['km', 'h'], ['m', 's'])).toBeLessThan(v);
    expect(near(speed(S.drone, ['m', 's'], ['km', 'h']), 61.2)).toBe(true);
    expect(S.drone * 60).toBe(1020);
    expect(S.drone * 3600).toBe(61200);
    // the pace: 1 km every 5 min → 12 km in an hour; 18 km/h is 1 km in 200 s = 3 min 20 s
    expect(60 / S.pace).toBe(12);
    expect(near(S.pace * 3.6, 18)).toBe(true);
    expect(near(3600 / 18, 200)).toBe(true);
    expect([Math.floor(200 / 60), 200 % 60]).toEqual([3, 20]);
    // Bastien's piece: 720 m, 7 200 px, more than eight plans
    expect(Math.round((720 / S.plan) * 10) / 10).toBe(8.6);
    expect(720 / 60).toBe(12);
    // the copy: 64,8 km/h → 64 800 m → 18 m/s; the street of 180 m in 10 s
    expect(holesOf(S.copy)).toEqual(['64800', '3600', '18', '10', 'divise']);
    expect(near(PISTE.copy.kmh * 1000, 64800)).toBe(true);
    expect(near(speed(PISTE.copy.kmh, ['km', 'h'], ['m', 's']), 18)).toBe(true);
    expect(near(PISTE.copy.street / 18, 10)).toBe(true);
  });
  it('le banc des pompes: 450 L/min → 7,5 L/s; the bucket; 27 cages in an hour; the predictions; the copy', () => {
    const S = place('pompes').set;
    expect(near(flow(S.pump, ['L', 'min'], ['L', 's']), 7.5)).toBe(true);
    expect(near(S.bucket - 7.5, 2.5)).toBe(true);
    expect(Math.round((S.bucket / 7.5) * 10) / 10).toBe(1.3);
    expect(S.pump - S.bucket).toBe(440);
    expect(near(flow(S.pump, ['L', 'min'], ['m³', 'h']), 27)).toBe(true);
    expect(27 / 9).toBe(3);
    // the cages close at the minutes 3, 5, 7, 9, 12, 14 … (counted litre by litre)
    const closes = [];
    let poured = 0;
    for (let m = 1; m <= 60; m += 1) {
      poured += S.pump;
      while (poured >= (closes.length + 1) * 1000) closes.push(m);
    }
    expect(closes.slice(0, 6)).toEqual([3, 5, 7, 9, 12, 14]);
    expect(closes).toHaveLength(27);
    expect(near(450 / 100, 4.5)).toBe(true);
    for (const c of S.predict)
      expect(Math.round(flow(c.v, unitOf(c.from), unitOf(c.to)) * 1000) / 1000, `${c.v} ${c.from}`).toBe(c.right);
    expect(S.predict.map((c) => c.right)).toEqual([700, 550, 20, 46.8]);
    expect(near(flow(S.hydrant, ['L', 'min'], ['m³', 'h']), 60)).toBe(true);
    expect(Math.floor(60 / 9)).toBe(6); // 7 rows of 9: six full, the seventh holds 6
    expect(S.tank * 1000).toBe(3500);
    expect(Math.round((3500 / 60) * 10) / 10).toBe(58.3);
    expect(S.bastien * 1000).toBe(42000);
    expect(S.bastien * 60).toBe(2520);
    expect(holesOf(S.copy)).toEqual(['3300', '5', 'moins', '11']);
    expect(near(POMPES.copy.m3 * 1000, 3300)).toBe(true);
    expect(near((POMPES.copy.m3 * 1000) / POMPES.copy.perMin, 5)).toBe(true);
    expect(near(flow(POMPES.copy.perMin, ['L', 'min'], ['L', 's']), 11)).toBe(true);
  });
  it('la réserve: 10² dm² in a m², 10³ L in a m³, 10⁴ cm² and 10⁶ cm³; the predictions; the copy', () => {
    const S = place('reserve').set;
    expect(pieces('m', 'dm', 2)).toBe(100);
    expect(pieces('m', 'dm', 3)).toBe(1000);
    expect(log10(pieces('m', 'cm', 2))).toBe(4);
    expect(log10(pieces('m', 'cm', 3))).toBe(6);
    expect(log10(pieces('dm', 'cm', 3))).toBe(3);
    expect(10 - 8).toBe(2);
    const conv = {
      'm³': ['m', 3],
      'm²': ['m', 2],
      'dm³': ['dm', 3],
      'km²': ['km', 2],
      'cm³': ['cm', 3],
      'cm²': ['cm', 2],
    };
    for (const c of S.predict) {
      const [b, d] = conv[c.from];
      const [sm] = conv[c.to] ?? [c.to.replace(/[²³]/, ''), d];
      expect(Math.round(c.v * pieces(b, sm, d)), `${c.v} ${c.from}`).toBe(c.right);
      expect(log10(pieces(b, sm, d))).toBe(c.exp);
    }
    expect(S.predict[0].right).toBeLessThan(pieces('m', 'cm', 3));
    expect(near(S.tarp / pieces('m', 'cm', 2), 3.5)).toBe(true);
    expect(S.hose * pieces('m', 'cm', 1)).toBe(4000);
    expect(S.hose * pieces('m', 'cm', 2)).toBe(400000);
    expect(S.bastien * pieces('m', 'cm', 2)).toBe(40000);
    expect(S.bastien * pieces('m', 'cm', 1)).toBe(400);
    expect(holesOf(S.copy)).toEqual(['3', '175000', '4', 'multiplie', '700000']);
    expect(RESERVE.copy.m3 * pieces('m', 'dm', 3)).toBe(175000);
    expect(RESERVE.copy.m2 * pieces('m', 'cm', 2)).toBe(700000);
    expect(RESERVE.copy.m3 / RESERVE.copy.m2).toBe(2.5);
  });
  it('the windows, the check-up, the last round and the sort are right', () => {
    expect(near(64800 / 3600, 18)).toBe(true);
    expect(660 / 60).toBe(11);
    expect(175 * 1000).toBe(175000);
    // the check-up
    expect(SEC.h / SEC.min).toBe(60);
    expect(SEC.h).toBe(3600);
    expect(360 / 60).toBe(6);
    expect((7 * MM.km) / MM.m).toBe(7000);
    expect(70000 / 1000).toBe(70);
    expect(LITRES['m³']).toBe(1000);
    expect(10 * 10 * 10 * 10).toBe(10000);
    // the last round, right and wrong
    expect(near(speed(32.4, ['km', 'h'], ['m', 's']), 9)).toBe(true);
    expect(32400 / 60).toBe(540);
    expect(near(32.4 * 3.6, 116.64)).toBe(true);
    expect(near(speed(11, ['m', 's'], ['km', 'h']), 39.6)).toBe(true);
    expect([11 * 60, 11 * 3600]).toEqual([660, 39600]);
    expect(near(flow(390, ['L', 'min'], ['L', 's']), 6.5)).toBe(true);
    expect([390 * 60, 390 / 100]).toEqual([23400, 3.9]);
    expect(log10(pieces('m', 'cm', 3))).toBe(6);
    expect(2.5 * pieces('m', 'cm', 2)).toBe(25000);
    expect([2.5 * 100, 2.5 * 1e6]).toEqual([250, 2500000]);
    // the sort: the direction, then the number
    expect(near(speed(75.6, ['km', 'h'], ['m', 's']), 21)).toBe(true);
    expect(near(speed(14, ['m', 's'], ['km', 'h']), 50.4)).toBe(true);
    expect(flow(840, ['L', 'min'], ['L', 's'])).toBe(14);
    expect(near(0.8 * LITRES['m³'], 800)).toBe(true);
    expect(STORY.rush.sort.map((n) => right(n.choices)[0].split(' ')[0])).toEqual([
      'divise',
      'multiplie',
      'divise',
      'multiplie',
    ]);
  });
  it('every question has ONE right answer and two wrong ones, each with its reason, never the right one among them', () => {
    for (const q of [...STORY.check.questions, ...STORY.rush.questions]) {
      expect(q.wrong, q.q).toHaveLength(2);
      for (const [t, why] of q.wrong) {
        expect(t, q.q).not.toBe(q.right);
        expect(why.length, q.q).toBeGreaterThan(10);
      }
    }
    for (const p of STORY.places)
      for (const [k, v] of Object.entries(p.set))
        if (Array.isArray(v) && v[0]?.text) {
          expect(
            v.filter((c) => c.right),
            `${p.id}.${k}`,
          ).toHaveLength(1);
          const r = v.find((c) => c.right).text;
          for (const c of v.filter((x) => !x.right)) expect(c.text).not.toBe(r);
        }
  });
  it('no copy line prints the answer of another hole', () => {
    const copies = [STORY.hook.problem, ...STORY.places.map((p) => p.set.copy)];
    expect(copies).toHaveLength(4);
    for (const c of copies) {
      const holes = holesOf(c).filter((h) => /^[\d,−]+$/.test(h) && h.length > 1);
      for (const [i, l] of c.lines.entries()) {
        const printed = l.replace(/\[\[[^\]]*\]\]/g, ' ').replace(/\\,|\s|\{,\}/g, (m) => (m === '{,}' ? ',' : ''));
        for (const h of holes)
          if (!holesOf({ lines: [l] }).includes(h))
            expect(printed.includes(h), `line ${i} « ${l} » prints ${h}`).toBe(false);
      }
    }
  });
  it('« débit » is said from place 2 on, « puissance » and « exposant » from place 3 on', () => {
    const before = (key) => {
      const t = [STORY.hello, STORY.hook, STORY.check.intro, STORY.check.questions];
      const order = ['piste', 'pompes', 'reserve'];
      for (const id of order.slice(0, order.indexOf(key))) t.push(place(id).set, STORY.talk[id]);
      const texts = [];
      const walk = (v) => {
        if (typeof v === 'string') texts.push(v);
        else if (typeof v === 'function') texts.push(String(v(2, 3, 4)));
        else if (v && typeof v === 'object') Object.values(v).forEach(walk);
      };
      walk(t);
      return texts.join(' ').toLowerCase();
    };
    expect(before('pompes')).not.toMatch(/débit/);
    expect(before('reserve')).not.toMatch(/puissance|exposant/);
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

describe('its numbers stand apart', () => {
  const stories = storiesOf({ exceptId: ID });
  const bank = readBank(ID);
  // the design's rule D12: a pair of two numbers ≥ 10 the story plays never stands on one line of the bank or of the
  // chapter's other stories
  const pairs = [
    [21600, 20],
    [43.2, 43200],
    [43200, 720],
    [720, 12],
    [84, 12],
    [12600, 12.6],
    [210, 12600],
    [63, 17.5],
    [27, 7.5],
    [81, 22.5],
    [17, 61.2],
    [64.8, 64800],
    [180, 18],
    [64800, 18],
    [450, 7.5],
    [27000, 27],
    [42, 700],
    [33, 550],
    [1.2, 20],
    [13, 46.8],
    [1000, 60],
    [42, 42000],
    [42, 2520],
    [3.3, 3300],
    [3300, 660],
    [660, 11],
    [500000, 0.5],
    [70000, 7],
    [3.2, 3200],
    [35000, 3.5],
    [40, 4000],
    [40, 400000],
    [400, 40000],
    [175, 175000],
    [70, 700000],
    [16, 57.6],
    [28.8, 8],
    [125, 1000],
    [32.4, 540],
    [11, 39.6],
    [390, 6.5],
    [75.6, 21],
    [14, 50.4],
    [840, 14],
  ].filter((p) => p.every((n) => Math.abs(n) >= 10));
  it('compares with the chapter’s other stories only', () => {
    for (const s of stories) expect(s.file).toMatch(/grandeurs-et-volumes\//);
  });
  it('no pair of the world (both numbers ≥ 10) stands on one line of another story or of the bank', () => {
    expect(pairs.length).toBeGreaterThanOrEqual(20);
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
  it('every fixed sentence is voiced, read aloud without a formula sign or a written unit', () => {
    expect(lines.length).toBeGreaterThan(60);
    for (const [id, l] of lines) {
      expect(l.say, id).toBeTruthy();
      expect(l.say, id).not.toMatch(/[$\\{}=<>+×÷−€&_;²³^/]|TODO|undefined|\d-\d/);
      expect(l.say, id).not.toMatch(/\d\s?(km|m|cm|dm|mm|L|s|h|min)(?![\p{L}])/u);
      expect(l.screen, id).toBeTruthy();
    }
  });
  it('a unit and a formula are read the way they are said', () => {
    expect(unitsSpoken('43,2 km/h')).toBe('43,2 kilomètres par heure');
    expect(unitsSpoken('1 m/s')).toBe('1 mètre par seconde');
    expect(unitsSpoken('2 mètres et 4 m')).toBe('2 mètres et 4 mètres');
    expect(spoken('$450$ L/min')).toBe('450 litres par minute');
    expect(spoken('$27\\,000$ L en $1$ h')).toBe('27000 litres en 1 heure');
    expect(spoken('$1$ m³ $= 10^6$ cm³')).toBe('1 mètre cube égale dix puissance six centimètres cubes');
    expect(spoken('des m/s et des km/h')).toBe('des mètres par seconde et des kilomètres par heure');
    expect(spoken('$43{,}2 \\div 1\\,000 = 0{,}0432$')).toBe('43,2 divisé par 1000 égale 0,0432');
    expect(spoken('la pompe n° 3')).toBe('la pompe numéro 3');
    for (const l of Object.values(STORY.voice.lines)) expect(l.say).not.toMatch(/ètres?ètre|mètres? mètre/);
  });
});
