import { describe, expect, it } from 'vitest';
import { opensWorldNow, teacherInWorld } from './lessonEntry';

const q = (s) => new URLSearchParams(s);

describe('teacherInWorld — a teacher or an admin in the world plays the preview (owner, 2026-12-08)', () => {
  it('« Essayer comme un élève » and the world’s own address both open the preview', () => {
    expect(teacherInWorld(true, q('?apercu=eleve'))).toBe(true);
    expect(teacherInWorld(true, q('?monde=1'))).toBe(true);
  });

  it('his plain lesson address stays his card', () => {
    expect(teacherInWorld(true, q(''))).toBe(false);
    expect(teacherInWorld(true, q('?outil=fiche'))).toBe(false);
  });

  it('a student is never in the preview, whatever the address says', () => {
    expect(teacherInWorld(false, q('?apercu=eleve'))).toBe(false);
    expect(teacherInWorld(false, q('?monde=1'))).toBe(false);
    expect(opensWorldNow(q('?monde=1'))).toBe(true);
  });

  it('a lesson has one world: no word opens a former version', () => {
    expect(opensWorldNow(q('?monde=zoom'))).toBe(false);
    expect(teacherInWorld(true, q('?monde=reglable'))).toBe(false);
  });
});
