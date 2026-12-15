// KIT2D GESTURES S4b — core/a11y.js: French value texts, roles, the focus mark, the live text on commit only (§5.9).
import { describe, expect, it } from 'vitest';
import { ROLES, attachA11y, plural, sliderAria, valueText } from '../core/a11y';
import { attachKeys } from '../core/keys';
import { createHand } from '../core/session';

function bareHand(opts) {
  const announced = [];
  const svg = {
    isConnected: true,
    addEventListener() {},
    removeEventListener() {},
    classList: { add() {}, remove() {} },
  };
  const env = {
    kind: 'place',
    prefix: 'ay',
    svg,
    tape: null,
    units: () => null,
    toSvg: (e) => [e.clientX, e.clientY],
    on: () => () => {},
    later: () => {},
    replaying: () => false,
    sfx: {},
    touch() {},
    layer() {},
    announce: (t) => announced.push(t),
    dispose() {},
  };
  return { h: createHand(env, opts), announced };
}

describe('a11y — the French reading of a value', () => {
  it('angles: degrees and the sense, the singular below 2', () => {
    expect(valueText(45, { kind: 'angle' })).toBe('45 degrés, sens inverse des aiguilles');
    expect(valueText(-30, { kind: 'angle' })).toBe('30 degrés, sens des aiguilles');
    expect(valueText(0, { kind: 'angle' })).toBe('0 degré');
    expect(valueText(1.5, { kind: 'angle' })).toBe('1,5 degré, sens inverse des aiguilles');
    expect(valueText(-2, { kind: 'angle' })).toBe('2 degrés, sens des aiguilles');
  });

  it('numbers with a unit, French commas and the true minus', () => {
    expect(valueText(12.5, { unit: 'cm' })).toBe('12,5 cm');
    expect(valueText(-3)).toBe('−3');
    expect(valueText(1234.567, { digits: 1 })).toBe('1\u202f234,6'); // fr's narrow no-break space
    expect(valueText(0.1 + 0.2)).toBe('0,3');
  });

  it('percent, fraction, count, the world’s own words', () => {
    expect(valueText(25, { kind: 'percent' })).toBe('25 %');
    expect(valueText(0.75, { kind: 'fraction', exact: { n: 3, d: 4 } })).toBe('3 sur 4');
    expect(valueText(2, { kind: 'fraction', exact: { n: 2, d: 1 } })).toBe('2');
    expect(valueText(0.75, { kind: 'fraction' })).toBe('0,75');
    expect(valueText(1, { kind: 'count', unit: ['cube', 'cubes'] })).toBe('1 cube');
    expect(valueText(3, { kind: 'count', unit: ['cube', 'cubes'] })).toBe('3 cubes');
    expect(valueText(3, { format: (v) => `${v} parts sur 8` })).toBe('3 parts sur 8');
    expect(valueText(null)).toBe('aucune valeur');
    expect(valueText(Number.NaN)).toBe('aucune valeur');
  });

  it('plural: the singular below 2 in size; a bare unit stays', () => {
    expect(plural(1.9, ['litre', 'litres'])).toBe('litre');
    expect(plural(2, ['litre', 'litres'])).toBe('litres');
    expect(plural(-5, ['cube'])).toBe('cubes');
    expect(plural(5, 'km')).toBe('km');
    expect(plural(5, undefined)).toBe('');
  });

  it('sliderAria reads function bounds and drops what is not a number', () => {
    expect(sliderAria({ value: 3, min: 0, max: () => 12, text: '3 cm' })).toEqual({
      valuenow: 3,
      valuemin: 0,
      valuemax: 12,
      valuetext: '3 cm',
    });
    expect(sliderAria({ value: undefined, min: -Infinity })).toEqual({
      valuenow: undefined,
      valuemin: undefined,
      valuemax: undefined,
      valuetext: undefined,
    });
  });
});

describe('a11y — on a session', () => {
  it('attrs: the family’s default role, pressed / checked, the role description, in French', () => {
    const { h } = bareHand();
    attachA11y(h);
    h.register({
      id: 'stop',
      family: 'value',
      label: 'Butée',
      aria: () => sliderAria({ value: 4, min: 1, max: 9, text: '4 cm' }),
    });
    h.register({ id: 'lamp', family: 'toggle', pressed: (arg) => arg === 'on', roleText: 'interrupteur' });
    h.register({ id: 'pick', family: 'choice', checked: (arg) => arg === '2' });
    h.register({ id: 'own', family: 'value', role: 'spinbutton' });
    const stop = h.attrs('stop');
    expect(stop).toContain('data-ay-hand="stop"');
    expect(stop).toContain('role="slider"');
    expect(stop).toContain('aria-label="Butée"');
    expect(stop).toContain('aria-valuenow="4"');
    expect(stop).toContain('aria-valuetext="4 cm"');
    expect(h.attrs('lamp', 'on')).toContain('aria-pressed="true"');
    expect(h.attrs('lamp', 'off')).toContain('aria-pressed="false"');
    expect(h.attrs('lamp', 'on')).toContain('aria-roledescription="interrupteur"');
    expect(h.attrs('lamp', 'on')).toContain('role="switch"');
    expect(h.attrs('pick', '2')).toContain('aria-checked="true"');
    expect(h.attrs('pick', '1')).toContain('aria-checked="false"');
    expect(h.attrs('own')).toContain('role="spinbutton"');
    expect(h.attrs('own')).not.toContain('role="slider"');
    expect(ROLES.piece).toBe('button');
  });

  it('the focus mark follows the focused gesture, and with keys’ item the focused piece only', () => {
    const { h } = bareHand();
    h.register({ id: 'a', items: () => ['p1', 'p2'] });
    h.register({ id: 'b' });
    const k = attachKeys(h);
    attachA11y(h, { focus: k.item });
    expect(h.attrs('a', 'p1')).not.toContain('data-ay-focus');
    k.focus('a', 'p2');
    expect(h.attrs('a', 'p2')).toContain('data-ay-focus="true"');
    expect(h.attrs('a', 'p1')).not.toContain('data-ay-focus');
    expect(h.attrs('b')).not.toContain('data-ay-focus');
    const { h: h2 } = bareHand();
    h2.register({ id: 'x' });
    attachA11y(h2);
    h2.focus('x');
    expect(h2.attrs('x', 'any')).toContain('data-ay-focus="true"');
  });

  it('the live text is written on commit only, through the world’s node; never a structure change', () => {
    const { h, announced } = bareHand();
    h.register({ id: 'paper', label: 'Calque' });
    const a = attachA11y(h);
    a.say('paper', 90, { kind: 'angle' });
    a.commit('');
    a.commit(null);
    a.commit('Posé.');
    a.commit('Posé.');
    expect(announced).toEqual(['Calque : 90 degrés, sens inverse des aiguilles', 'Posé.', 'Posé.']);
    a.say('nobody', 3, { unit: 'cm' });
    expect(announced.at(-1)).toBe('3 cm');
  });

  it('dispose removes the attrs hook', () => {
    const { h } = bareHand();
    h.register({ id: 'v', family: 'value' });
    const a = attachA11y(h);
    expect(h.attrs('v')).toContain('role="slider"');
    a.dispose();
    expect(h.attrs('v')).not.toContain('role=');
  });
});
