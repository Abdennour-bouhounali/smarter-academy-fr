import { describe, expect, it } from 'vitest';
import { MATH_LAB_TOOLS } from '../../mathlab/toolRegistry';
import {
  centsOf, confirmFor, exercisesState, isDirty, isRestrictive, puzzleGroups, sharedMode, toDraft, toPayload, toolLabelKey, toolDescriptionKey,
} from './accessPolicies';

const notebook = {
  key: 'notebook', hasQuota: true, enabled: true, period: 'month',
  free: { allowed: true, unlimited: false, limit: 50 },
  premium: { allowed: true, unlimited: true, limit: null },
};
const tool = {
  key: 'math_lab.tool.logic', hasQuota: false, enabled: true, period: 'month',
  free: { allowed: false, unlimited: null, limit: null },
  premium: { allowed: true, unlimited: null, limit: null },
};

describe('accessPolicies — éditeur « Accès et limites »', () => {
  it('nomme chaque instrument par la convention du catalogue mathlab', () => {
    for (const t of MATH_LAB_TOOLS) {
      expect(t.labelKey).toBe(toolLabelKey(t.id));
      expect(t.descriptionKey).toBe(toolDescriptionKey(t.id));
    }
  });

  it('fait l’aller-retour ligne → brouillon → corps, « illimité » explicite', () => {
    const { body, errorKey } = toPayload(notebook, toDraft(notebook));
    expect(errorKey).toBeNull();
    expect(body).toEqual({
      enabled: true,
      free: { allowed: true, unlimited: false, limit: 50 },
      premium: { allowed: true, unlimited: true },
      period: 'month',
    });
    expect(toPayload(tool, toDraft(tool)).body).toEqual({ enabled: true, free: { allowed: false }, premium: { allowed: true } });
  });

  it('refuse une limite négative, vide ou décimale avant d’envoyer', () => {
    for (const limit of ['-1', '', '2.5', 'abc']) {
      const draft = toDraft(notebook);
      draft.free.limit = limit;
      expect(toPayload(notebook, draft).errorKey).toBe('access.errors.limitInvalid');
    }
  });

  it('demande confirmation pour ce qui ferme, pas pour ce qui ouvre', () => {
    const lower = toDraft(notebook); lower.free.limit = '10';
    const raise = toDraft(notebook); raise.free.limit = '80';
    const capPremium = toDraft(notebook); capPremium.premium = { allowed: true, unlimited: false, limit: '500' };
    const lifetime = toDraft(notebook); lifetime.period = 'lifetime';
    const off = toDraft(tool); off.enabled = false;
    const open = toDraft(tool); open.free.allowed = true;

    expect(isRestrictive(notebook, lower)).toBe(true);
    expect(isRestrictive(notebook, raise)).toBe(false);
    expect(isRestrictive(notebook, capPremium)).toBe(true);
    expect(isRestrictive(notebook, lifetime)).toBe(true);
    expect(isRestrictive(tool, off)).toBe(true);
    expect(isRestrictive(tool, open)).toBe(false);
    expect(isDirty(tool, open)).toBe(true);
    expect(isDirty(tool, toDraft(tool))).toBe(false);
  });
});

describe('gratuit, payant, fermé', () => {
  it('une liste a un état commun, ou aucun quand elle est mélangée', () => {
    expect(sharedMode(['paid', 'paid'])).toBe('paid');
    expect(sharedMode(['paid', 'free'])).toBeNull();
    expect(sharedMode([])).toBeNull();
  });

  it('fermer se confirme toujours ; rendre payant, seulement si cela retire quelque chose maintenant', () => {
    expect(confirmFor(['free'], 'closed', false)).toBe('closed');
    expect(confirmFor(['closed'], 'closed', true)).toBeNull();
    expect(confirmFor(['free', 'paid'], 'paid', true)).toBe('paid');
    expect(confirmFor(['free'], 'paid', false)).toBeNull();
    expect(confirmFor(['closed'], 'paid', true)).toBeNull();
    expect(confirmFor(['paid', 'closed'], 'free', true)).toBeNull();
  });

  it('dit ce que portent les exercices d’une leçon', () => {
    expect(exercisesState({ inherit: 50, free: 0, premium: 0 })).toBe('inherit');
    expect(exercisesState({ inherit: 0, free: 50, premium: 0 })).toBe('free');
    expect(exercisesState({ inherit: 0, free: 0, premium: 50 })).toBe('premium');
    expect(exercisesState({ inherit: 49, free: 1, premium: 0 })).toBe('mixed');
    expect(exercisesState({ inherit: 0, free: 0, premium: 0 })).toBeNull();
  });

  it('range les énigmes : les méthodes, l’échelle par niveau, le programme', () => {
    const row = (key, kind, level = null) => ({ key, puzzle: { kind, level } });
    const groups = puzzleGroups([row('b', 'ladder', 2), row('p', 'programme'), row('a', 'ladder', 1), row('m', 'lesson'), { key: 'compass', puzzle: null }]);
    expect(groups.map((g) => [g.id, g.rows.map((r) => r.key).join()])).toEqual([['lesson', 'm'], ['level-1', 'a'], ['level-2', 'b'], ['programme', 'p']]);
  });

  it('lit un prix tapé en français, et refuse le reste', () => {
    expect(centsOf('35')).toBe(3500);
    expect(centsOf('4,90')).toBe(490);
    expect(centsOf('19.9 €')).toBe(1990);
    for (const bad of ['', '0', '0,99', '1001', '3,999', 'abc', '-5']) expect(centsOf(bad), bad).toBeNull();
  });
});
