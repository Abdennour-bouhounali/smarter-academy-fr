// The lab's Stepper is TYPED when it is wide: what he typed becomes a number (French comma, a real minus), lands on the
// stepper's own grid and stays within its range.
import { describe, expect, it } from 'vitest';
import { snapTyped, TYPED_FROM, typedNumber } from './labKit';

describe('the lab kit: a wide stepper is typed', () => {
  it('reads what he typed as a number, the French way', () => {
    expect(typedNumber('150')).toBe(150);
    expect(typedNumber(' 1 250 ')).toBe(1250);
    expect(typedNumber('1 250')).toBe(1250);
    expect(typedNumber('2,5')).toBe(2.5);
    expect(typedNumber('2.5')).toBe(2.5);
    expect(typedNumber('-12')).toBe(-12);
    expect(typedNumber('−12')).toBe(-12);
  });

  it('what is not a number changes nothing', () => {
    for (const text of ['', '   ', '-', 'douze', '1,2,3', '3x', '--4', null, undefined])
      expect(typedNumber(text), String(text)).toBe(null);
  });

  it('lands on the stepper’s own grid, within its range', () => {
    // steps of 1 from 0 to 400
    expect(snapTyped(150, { value: 0, min: 0, max: 400, step: 1 })).toBe(150);
    expect(snapTyped(999, { value: 0, min: 0, max: 400, step: 1 })).toBe(400);
    expect(snapTyped(-5, { value: 7, min: 1, max: 400, step: 1 })).toBe(1);
    // steps of 5: the grid is the one the value is on
    expect(snapTyped(152, { value: 20, min: 5, max: 400, step: 5 })).toBe(150);
    expect(snapTyped(153, { value: 20, min: 5, max: 400, step: 5 })).toBe(155);
    // steps of 0,5 and of 0,1: no float dust
    expect(snapTyped(7.3, { value: 2, min: 0.5, max: 24, step: 0.5 })).toBe(7.5);
    expect(snapTyped(2.37, { value: 0.1, min: 0.1, max: 12, step: 0.1 })).toBe(2.4);
    // no range given
    expect(snapTyped(-60, { value: 3 })).toBe(-60);
  });

  it('a stepper of a dozen presses is not a field; a wider one is', () => {
    expect(TYPED_FROM).toBe(12);
  });
});
