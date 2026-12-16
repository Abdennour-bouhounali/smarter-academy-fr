import { describe, it, expect } from 'vitest';
import { getAllGrades } from '@smarter-academy/core';
import { getAllGradesSummary } from './gradeSummary';

describe('gradeSummary (virtual:grade-summary) = ce que le catalogue complet répond', () => {
  it('liste les mêmes classes que getAllGrades()', () => {
    expect(getAllGradesSummary()).toEqual(getAllGrades());
  });
});
