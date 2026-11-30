import { describe, it, expect } from 'vitest';
import horizon from './horizon_2027.json';
import horizon2028 from './horizon_2028.json';
import net from './learning_net_college.json';
import * as delivered from './learningNet.js';

// What the 2026 programme adds to 4e from 2027-2028: kept beside the live net, never loaded by it.
describe('horizon 2027 (not in the live net)', () => {
  const ids = new Set(horizon.items.map((i) => i.id));

  it('holds .x<n> items of the 2026 programme, each attached to a 4e lesson that exists, or to a new lesson it names', () => {
    expect(horizon.items).toHaveLength(44);
    expect(ids.size).toBe(horizon.items.length);
    for (const i of horizon.items) {
      expect(i.id, i.id).toMatch(/^4e\.m\d+\.x\d+$/);
      expect(i).toMatchObject({ grade: '4e', horizon: '2027', origin: 'programme-2026', verified: false });
      expect(Number.isInteger(i.page), i.id).toBe(true);
      expect(delivered.getSegment(i.segment), i.id).not.toBeNull();
      expect(i.horizonNote?.length, i.id).toBeGreaterThan(10);
      if (i.attachesTo === null) {
        expect(i.horizonNote, i.id).toMatch(/new lesson/i);
      } else {
        const target = delivered.getLesson(i.attachesTo);
        expect(target, `${i.id} attachesTo ${i.attachesTo}`).not.toBeNull();
        expect(target.grade, i.id).toBe('4e');
      }
    }
  });

  it('never collides with a live id, nor with a horizon-2028 id', () => {
    const ids2028 = new Set(horizon2028.items.map((i) => i.id));
    for (const id of ids) {
      expect(delivered.getItem(id), id).toBeNull();
      expect(delivered.getLesson(id), id).toBeNull();
      expect(ids2028.has(id), id).toBe(false);
    }
  });

  it('keeps its links pointing INTO horizon items, from live or horizon items, and its threads among the live ones', () => {
    for (const k of horizon.links) {
      expect(ids.has(k.to), `${k.from} → ${k.to}`).toBe(true);
      expect(ids.has(k.from) || delivered.getItem(k.from) !== null, `${k.from} → ${k.to}`).toBe(true);
      expect(['core', 'support'], `${k.from} → ${k.to}`).toContain(k.weight);
    }
    // No live link touches a horizon item: a 2026-2027 item never depends on what is taught from 2027-2028.
    for (const k of delivered.LINKS) expect(ids.has(k.from) || ids.has(k.to), `${k.from} → ${k.to}`).toBe(false);
    const threadIds = new Set(net.threads.map((t) => t.id));
    const placed = Object.entries(horizon.threads).flatMap(([t, list]) => {
      expect(threadIds.has(t), t).toBe(true);
      return list;
    });
    expect(placed).toHaveLength(ids.size);
    expect(new Set(placed)).toEqual(ids);
  });
});
