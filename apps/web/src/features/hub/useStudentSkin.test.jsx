import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { holdSkin } from './useStudentSkin';
import Modal from '../../components/admin/ui/Modal';

describe("the student's skin", () => {
  it('marks the body while a holder has it, and only then', () => {
    const body = { dataset: {} };
    const release = holdSkin(body);
    expect(body.dataset.studentSkin).toBe('game');
    release();
    expect(body.dataset.studentSkin).toBeUndefined();
  });

  it('stays while one of two holders is left (a change of page overlaps them)', () => {
    const body = { dataset: {} };
    const a = holdSkin(body);
    const b = holdSkin(body);
    a();
    expect(body.dataset.studentSkin).toBe('game');
    b();
    expect(body.dataset.studentSkin).toBeUndefined();
  });

  it('a dialog carries the marks the skin dresses: veil, window, head, foot', () => {
    const html = renderToString(
      <Modal open onClose={() => {}} title="Réglages" closeLabel="Fermer" footer={<button type="button">OK</button>}>
        <p>…</p>
      </Modal>,
    );
    expect(html).toMatch(/data-skin-veil[^>]*><div[^>]*role="dialog"[^>]*data-skin-window="dialog"/);
    expect(html).toContain('data-skin-head');
    expect(html).toContain('data-skin-foot');
  });
});
