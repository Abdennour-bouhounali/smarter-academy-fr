import { afterEach, describe, expect, it, vi } from 'vitest';
import { livePart, onLivePart, setLivePart } from './livePart';
import { deviceOf, placeFor, placeKey, placeOfKey } from './usagePlace';

const of = (path, live) => {
  const [pathname, search = ''] = path.split('?');
  return placeKey(placeFor(pathname, search && `?${search}`, live));
};
const LESSON = '/courses/college/3e/fonctions/fonction-lineaire';

describe('placeFor', () => {
  it('says where in a lesson the student is', () => {
    expect(of(LESSON)).toBe('lesson|fonction-lineaire|accueil');
    expect(of(`${LESSON}?outil=labo`)).toBe('lesson|fonction-lineaire|labo');
    expect(of(`${LESSON}?outil=entrainement`)).toBe('lesson|fonction-lineaire|entrainement');
    expect(of(`${LESSON}?monde=1`)).toBe('lesson|fonction-lineaire|monde');
    expect(of(`${LESSON}?monde=1`, 'borne')).toBe('lesson|fonction-lineaire|borne');
    expect(of(`${LESSON}?monde=1&jouer=0:1`, 'borne')).toBe('lesson|fonction-lineaire|niveau');
    // une étape annoncée ne vaut que dans le monde
    expect(of(LESSON, 'borne')).toBe('lesson|fonction-lineaire|accueil');
  });

  it('names the games, riddles, tools and pages of the student space', () => {
    expect(of('/espace')).toBe('home||');
    expect(of('/espace/cours')).toBe('catalogue||');
    expect(of('/courses/college/3e/fonctions/units/u1')).toBe('catalogue||');
    expect(of('/espace/pratique/fonction-lineaire/session/12')).toBe('practice|fonction-lineaire|');
    expect(of('/espace/revision/fonction-lineaire')).toBe('revision|fonction-lineaire|');
    expect(of('/espace/revision/unite/u1')).toBe('revision||');
    expect(of('/espace/jeux/orbit')).toBe('game|orbit|');
    expect(of('/espace/jeux')).toBe('game||');
    expect(of('/espace/enigmes/fence-posts')).toBe('riddle|fence-posts|');
    expect(of('/espace/enigmes/methode/draw-it')).toBe('riddle|methode-draw-it|');
    expect(of('/espace/enigmes/echelle/niveau/3')).toBe('riddle||');
    expect(of('/espace/atelier/grapher/55')).toBe('lab|grapher|');
    expect(of('/espace/boussole')).toBe('compass||');
    expect(of('/espace/brevet-blanc')).toBe('exam|brevet-blanc|');
    expect(of('/espace/cahier/4')).toBe('notebook||');
    expect(of('/espace/profil/parent')).toBe('me||');
    expect(of('/espace/activation')).toBe('other||');
  });

  it('counts nothing outside the learning space, and drops a code that is not one', () => {
    for (const path of ['/', '/parents', '/admin/eleves', '/enseignant']) expect(placeFor(path)).toBeNull();
    expect(of('/espace/jeux/%3Cscript%3E')).toBe('game||');
  });

  it('goes to the clock and back', () => {
    const place = { space: 'lesson', item: 'x', part: '' };
    expect(placeOfKey(placeKey(place))).toEqual(place);
  });

  it('tells a screen by its width', () => {
    expect([390, 800, 1366].map(deviceOf)).toEqual(['phone', 'tablet', 'computer']);
  });
});

describe('livePart', () => {
  afterEach(() => setLivePart(null));

  it('warns before the change, so that the time goes to the stage he leaves', () => {
    setLivePart('borne');
    const seen = vi.fn(() => livePart());
    const off = onLivePart(seen);
    setLivePart('gps');
    expect(seen.mock.results[0].value).toBe('borne');
    setLivePart('gps');
    expect(seen).toHaveBeenCalledTimes(1);
    off();
    setLivePart('not an id !');
    expect(livePart()).toBeNull();
    expect(seen).toHaveBeenCalledTimes(1);
  });
});
