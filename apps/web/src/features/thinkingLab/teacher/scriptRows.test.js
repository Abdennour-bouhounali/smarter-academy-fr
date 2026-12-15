import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { actReplies, beatsToRows, gateSentence, groupChallenges, lineOf, plainSheetText } from './scriptRows';

const lines = {
  p1: { who: 'z', text: 'Le puits fait 10 mètres.' },
  s1: { who: 's', text: 'Je lis : $10$, 3 et 2.' },
  ok: { who: 'z', text: 'Exactement.' },
  a: { who: 'z', text: 'Regarde encore.' },
  no: { who: 'z', text: 'Compte encore.' },
  card: { who: 'z', text: 'Tu as tapé la carte seule.' },
  low: { who: 'z', text: 'Trop bas.' },
  right: { who: 'z', text: 'Oui ! 7 mètres.' },
};

describe('beatsToRows — the script as the teacher reads it', () => {
  it('keeps the sentences in order, with who says them, and drops the beats without words', () => {
    const rows = beatsToRows([{ wait: 400 }, { say: 'p1', with: [{ scene: 'climb' }] }, { scene: 'reset' }, { next: true }, { statement: true }, { say: 's1' }, { search: true }], lines);
    expect(rows).toEqual([
      { kind: 'say', who: 'z', text: 'Le puits fait 10 mètres.' },
      { kind: 'statement' },
      { kind: 'say', who: 's', text: 'Je lis : $10$, 3 et 2.' },
      { kind: 'search' },
    ]);
  });

  it('says what the student does: he chooses, he types, he acts, he presses — with every reply', () => {
    const rows = beatsToRows([
      { choose: [{ text: 'Il ne glisse plus.', ok: true, say: 'ok' }, { text: 'Il monte plus vite.', say: 'a' }] },
      { type: { label: 'Le jour n°', answer: 8, wrong: 'no', right: 'ok', wrongs: [{ is: '24', say: 'card' }] } },
      { act: 'pick', args: { answer: '7', low: 'low', right: 'right' } },
      { press: '▶ Faire passer les jours' },
    ], lines);
    expect(rows[0]).toEqual({
      kind: 'choose',
      options: [
        { text: 'Il ne glisse plus.', ok: true, reply: lines.ok },
        { text: 'Il monte plus vite.', ok: false, reply: lines.a },
      ],
    });
    expect(rows[1]).toEqual({ kind: 'type', label: 'Le jour n°', answer: '8', right: lines.ok, wrong: lines.no, wrongs: [{ is: '24', reply: lines.card }] });
    expect(rows[2]).toEqual({ kind: 'act', name: 'pick', hint: null, replies: [{ ...lines.right, ok: true }, { ...lines.low, ok: false }] });
    expect(rows[3]).toEqual({ kind: 'press', label: '▶ Faire passer les jours' });
  });

  it('writes and strikes the notebook, opens the rule window, shows a lesson’s sheet once, ends on the card', () => {
    const sheets = { ex1: { title: 'Exercice 1', statement: 'On pose $A$.', questions: ['[[dev|Développer]] $A$.', '!!Attention!! ici.'] } };
    const rows = beatsToRows([
      { scene: 'show', args: { sheet: 'ex1' } },
      { scene: 'show', args: { sheet: 'ex1', open: 'all' } },
      { jot: '$10 \\div 1 = 10$ jours ?', as: 'first' },
      { strike: 'first' },
      { rule: { title: 'Scan', items: ['Lis tout.'] } },
      { reveal: 0 },
      { rule: null },
      { card: true },
    ], lines, { sheets });
    expect(rows).toEqual([
      { kind: 'sheet', id: 'ex1', title: 'Exercice 1', statement: 'On pose $A$.', questions: ['Développer $A$.', 'Attention ici.'] },
      { kind: 'jot', text: '$10 \\div 1 = 10$ jours ?', tone: null },
      { kind: 'strike', text: '$10 \\div 1 = 10$ jours ?' },
      { kind: 'rule', title: 'Scan', items: ['Lis tout.'] },
      { kind: 'card' },
    ]);
  });

  it('an unknown line gives no sentence, never a crash', () => {
    expect(beatsToRows([{ say: 'nope' }], lines)).toEqual([]);
    expect(lineOf(lines, undefined)).toBeNull();
  });

  it('marks the expected gesture among a lesson act’s replies', () => {
    expect(actReplies({ hint: 'Touche…', good: ['rect'], say: { montrer: 'a', rect: 'ok' } }, lines)).toEqual([
      { ...lines.a, ok: false },
      { ...lines.ok, ok: true },
    ]);
  });

  it('reads every real voiced challenge and lesson of method without losing a sentence', () => {
    const root = path.resolve(__dirname, '../../../../../../content/thinking-lab');
    const says = (beats) => (beats ?? []).reduce((n, b) => n + (typeof b.say === 'string' ? 1 : 0) + says(b.with), 0);
    for (const f of fs.readdirSync(path.join(root, 'lessons')).filter((n) => n.endsWith('.json'))) {
      const l = JSON.parse(fs.readFileSync(path.join(root, 'lessons', f), 'utf8'));
      for (const s of l.stages) {
        const rows = beatsToRows(s.beats, l.lines, { sheets: l.scene?.props?.sheets });
        expect(rows.filter((r) => r.kind === 'say').length).toBe(says(s.beats));
      }
    }
    for (const f of fs.readdirSync(path.join(root, 'challenges')).filter((n) => n.endsWith('.json'))) {
      const c = JSON.parse(fs.readFileSync(path.join(root, 'challenges', f), 'utf8'));
      if (!c.voiced) continue;
      const all = { ...c.voiced.lines, ...c.voiced.after.lines };
      for (const beats of [c.voiced.presentation, c.voiced.after.session, ...(c.voiced.search.copy ?? []).map((q) => q.beats)]) {
        expect(beatsToRows(beats, all).filter((r) => r.kind === 'say').length).toBe(says(beats));
      }
      expect(beatsToRows(c.voiced.after.session, all).at(-1)).toEqual({ kind: 'card' });
    }
  });
});

describe('gateSentence and groupChallenges', () => {
  it('says the gate in one sentence: a day, some hours, or no wait', () => {
    expect(gateSentence({ tries: 3, hours: 24 })).toEqual(['teacherScript.gateDay', { tries: 3 }]);
    expect(gateSentence({ tries: 3, hours: 0 })).toEqual(['teacherScript.gateNow', { tries: 3 }]);
    expect(gateSentence({ tries: 3, hours: 12 })).toEqual(['teacherScript.gateHours', { tries: 3, hours: 12 }]);
  });

  it('puts the programme problems apart, by chapter, and keeps the ladder in its order', () => {
    const g = groupChallenges([
      { id: 'a', number: 5, track: null },
      { id: 'p1', number: 9001, track: { kind: 'programme', grade: '3e', unit: 'Fonctions' } },
      { id: 'b', number: 124 },
      { id: 'p2', number: 9002, track: { kind: 'programme', grade: '3e', unit: 'Fonctions' } },
    ]);
    expect(g.ladder.map((c) => c.id)).toEqual(['a', 'b']);
    expect(g.programme).toEqual([{ grade: '3e', unit: 'Fonctions', challenges: [expect.objectContaining({ id: 'p1' }), expect.objectContaining({ id: 'p2' })] }]);
  });
});

describe('plainSheetText', () => {
  it('reads the sheet’s markup as plain words', () => {
    expect(plainSheetText('[[mq|Montrer que]] $x$ et !!attention!!')).toBe('Montrer que $x$ et attention');
  });
});
