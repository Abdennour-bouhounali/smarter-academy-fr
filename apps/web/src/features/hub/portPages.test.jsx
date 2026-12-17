import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { courseLevels } from '@smarter-academy/core';
import HubTrain, { bestFor } from './HubTrain';
import HubMe from './HubMe';
import HubMap from './HubMap';
import HubChapter from './HubChapter';
import HubLesson from './HubLesson';
import { HATS } from './portZero';
import * as art from './portArt';
import { lessonsOfUnit, unitsOfGrade } from './hubData';

/** THE SIX SCREENS OF THE PORT (founder, 2026-12-17) as HTML. What moves is looked at in a browser. */
const states = vi.hoisted(() => ({ of: () => ({ kind: 'todo', percent: 0, done: 0, total: 6 }) }));
vi.mock('./useLessonState', () => ({ useLessonState: () => states.of }));

const draw = (node) => renderToString(<MemoryRouter>{node}</MemoryRouter>);
/** The opening tag that carries `mark`, whatever the order of its attributes. */
const tagWith = (html, mark) => html.match(new RegExp(`<[a-z]+\\b[^>]*${mark.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}[^>]*>`))?.[0] ?? '';
const grades = courseLevels.flatMap((level) => level.grades);
const grade = (id) => grades.find((g) => g.id === id);

beforeEach(() => {
  const kept = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (k) => kept.get(k) ?? null,
    setItem: (k, v) => kept.set(k, String(v)),
    removeItem: (k) => kept.delete(k),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('the drawings of the port', () => {
  it('a title is cut at its spaces, and a line never starts with « : » or « ? »', () => {
    for (const title of ['Enquêter et compter : effectifs et fréquences', 'Pourquoi 180° ? La somme des angles', 'Lancer vingt fois : fréquences'])
      for (let chars = 6; chars < 40; chars++) {
        const lines = art.wrapText(title, chars);
        for (const line of lines) expect(line).not.toMatch(/^[:?!;»]/);
        expect(lines.join(' ').replace(/ /g, ' ')).toBe(title);
      }
  });

  it('a title takes the biggest size that holds in its sign, never under the floor', () => {
    expect(art.fitText('Court', 200, 2).size).toBe(21);
    expect(art.fitText('Un titre de leçon beaucoup plus long que les autres', 120, 3).size).toBeLessThan(21);
    expect(art.fitText('x'.repeat(300), 60, 2).size).toBe(13);
  });

  it('every class of the catalogue has its islands apart, every chapter its houses on the quay, none on another', () => {
    for (const g of grades) {
      const units = unitsOfGrade(g);
      for (let k = 1; k < units.length; k++) expect(art.isleAt(k)[0] - art.isleAt(k - 1)[0]).toBeGreaterThan(440);
      for (const unit of units) {
        const places = art.quayLayout(lessonsOfUnit(unit).length);
        expect(places).toHaveLength(lessonsOfUnit(unit).length);
        places.forEach((p, k) => {
          expect(p.x).toBeGreaterThanOrEqual(0);
          expect(p.x + p.w).toBeLessThan(art.LIGHTHOUSE_X);
          if (k) expect(p.x).toBeGreaterThanOrEqual(places[k - 1].x + places[k - 1].w);
        });
      }
    }
  });

  it('every page of « Moi » and every activity has its icon', () => {
    for (const icon of [...['cahier', 'classe', 'compte'].map(art.pageIcon), ...['games', 'challenge', 'atelier', 'compass', 'riddles', 'testEve', 'brevet'].map(art.activityIcon)]) {
      expect(icon.length).toBeGreaterThan(40);
      expect(icon).not.toMatch(/undefined|NaN/);
    }
  });
});

describe('« Mes leçons », the archipelago', () => {
  it('an island per chapter, each a link to it; the boat waits at the chapter of the lesson to continue', () => {
    const g = grade('3e');
    const units = unitsOfGrade(g);
    const resume = { course: lessonsOfUnit(units[2])[0] };
    const html = draw(<HubMap gradeData={g} gradeLabel="3e" mine resume={resume} islesTo="/iles" />);
    expect(html.match(/data-hub-place="/g)).toHaveLength(units.length);
    for (const unit of units) expect(tagWith(html, `data-hub-place="${unit.id}"`)).toContain(`href="${unit.path}"`);
    expect(tagWith(html, `data-hub-place="${units[2].id}"`)).toContain('data-hub-place-state="now"');
    expect(tagWith(html, 'data-hub-continue')).toContain(`href="${units[2].path}"`);
    expect(tagWith(html, 'data-hub-isles')).toContain('href="/iles"');
    expect(html).toContain('Ton archipel');
  });

  it('a chapter whose lessons are all to come says « Bientôt »', () => {
    const was = states.of;
    states.of = () => ({ kind: 'soon', percent: 0, done: 0, total: 0 });
    const html = draw(<HubMap gradeData={grade('6e')} gradeLabel="6e" mine={false} islesTo="/iles" />);
    states.of = was;
    expect(html).not.toContain('data-hub-place-state="todo"');
    expect(html).toContain('Bientôt');
  });
});

describe('a chapter, the port', () => {
  const unit = unitsOfGrade(grade('3e'))[1];
  const lessons = lessonsOfUnit(unit);

  it('a house per lesson: open ones are links, one to come is not; the count is what is finished', () => {
    const was = states.of;
    states.of = (lesson) => ({ kind: ['done', 'now', 'todo', 'soon'][lessons.indexOf(lesson)] ?? 'todo', percent: 50, done: 3, total: 6 });
    const html = draw(<HubChapter unit={unit} backTo="/lecons" backLabel="Les leçons de 3e" summaryTo="/resume" />);
    states.of = was;
    const said = [...html.matchAll(/aria-label="(Leçon [^"]*)"/g)].map((m) => m[1]);
    expect(said).toHaveLength(lessons.length);
    expect(said[0]).toMatch(/, finie$/);
    expect(said[1]).toMatch(/, en cours$/);
    expect(said[3]).toMatch(/, bientôt$/);
    for (const k of [0, 1, 2]) expect(html).toContain(`href="${lessons[k].path}"`);
    expect(html).not.toContain(`href="${lessons[3].path}"`);
    expect(html).toContain('href="/resume"');
    expect(html).toContain(`1 leçon finie sur ${lessons.length}`);
  });

  it('no summary, no door on the lighthouse', () => {
    expect(draw(<HubChapter unit={unit} backTo="/lecons" backLabel="Retour" />)).not.toContain('href="/resume"');
  });
});

describe('a lesson’s home, the console', () => {
  const config = lessonsOfUnit(unitsOfGrade(grade('3e'))[1])[2];
  const doors = [
    { id: 'revision', to: '/rev' },
    { id: 'labo', to: '/labo' },
    { id: 'entrainement', to: '/brevet' },
  ];
  const props = { config, chapterTo: '/chapitre', enterTo: '/jouer', steps: 7, mastered: 0, points: ['Savoir une chose'], doors };

  it('the key says what it does: play, continue, play again', () => {
    expect(draw(<HubLesson {...props} started={false} doneSteps={0} />)).toContain('Jouer');
    const going = draw(<HubLesson {...props} started doneSteps={3} />);
    expect(going).toContain('Continuer');
    expect(going).toContain('Étape 4 sur 7');
    expect(draw(<HubLesson {...props} started doneSteps={7} />)).toContain('Rejouer');
  });

  it('three rooms at most, only those the lesson has', () => {
    const html = draw(<HubLesson {...props} started={false} doneSteps={0} />);
    for (const door of doors) expect(html).toContain(`href="${door.to}"`);
    const two = draw(<HubLesson {...props} doors={doors.slice(1)} started={false} doneSteps={0} />);
    expect(two).not.toContain('Révision');
    expect(two).toContain('Mon labo');
  });
});

describe('« Je m’entraîne », the time he has', () => {
  const activities = [
    { id: 'games', name: 'Espace jeux', line: 'Des parties courtes.', minutes: 5, to: '/espace/jeux' },
    { id: 'atelier', name: 'L’atelier', line: 'Tes outils.', minutes: 10, to: '/espace/atelier' },
    { id: 'riddles', name: 'Labo des énigmes', line: 'Une énigme.', fact: '2 énigmes trouvées', minutes: 15, to: '/espace/enigmes' },
    { id: 'brevet', name: 'Brevet blanc', line: 'Un vrai sujet.', minutes: 45, to: '/espace/brevet' },
  ];

  it('the activity chosen is the longest that holds in the time; the one already at the pointer stays', () => {
    expect(bestFor(activities, 5, 0)).toBe(0);
    expect(bestFor(activities, 30, 0)).toBe(2);
    expect(bestFor(activities, 45, 0)).toBe(3);
    const twins = [...activities.slice(0, 2), { ...activities[1], id: 'compass' }];
    expect(bestFor(twins, 10, 2)).toBe(2);
    // nothing so short: the shortest there is
    expect(bestFor(activities.slice(1), 5, 2)).toBe(0);
  });

  it('a slice per activity open to him, a card for the one at the pointer, with what the app knows of it', () => {
    const html = draw(<HubTrain activities={activities} summary={{ to: '/resume', title: 'Le chapitre' }} />);
    for (const a of activities) expect(html).toContain(`data-hub-stand="${a.id}"`);
    expect(html).toContain('2 énigmes trouvées');
    expect(html).toContain('href="/espace/enigmes"');
    expect(html).toContain('href="/resume"');
    expect(html).not.toContain('Bientôt');
  });
});

describe('« Moi »', () => {
  const props = {
    counts: { done: 2, total: 47, mastered: 5, toWork: 3 },
    week: {
      activeDays: 3,
      time: '1 h 50',
      days: ['lundi', 'mardi', 'mercredi'].map((name, k) => ({ id: `d${k}`, letter: name[0].toUpperCase(), name, state: k === 1 ? 'off' : 'worked', say: `${name} : dit` })),
    },
    doors: [
      { id: 'progression', to: '/espace/progression' },
      { id: 'cahier', to: '/espace/cahier' },
      { id: 'classe', to: '/espace/classe', tag: '3e A' },
      { id: 'compte', to: '/espace/profil' },
    ],
  };

  it('his lessons out of the class’s, what he masters and what is to work, both a way to his progress', () => {
    const html = draw(<HubMe {...props} />).replace(/<!-- -->/g, '');
    expect(html).toContain('<b>2</b> leçons sur 47');
    expect(html).toContain('savoir-faire maîtrisés');
    expect(html.match(/href="\/espace\/progression"/g)).toHaveLength(2);
    expect(html).not.toMatch(/étoile|Niveau/i);
  });

  it('his three pages are wide doors with their name and one line', () => {
    const html = draw(<HubMe {...props} />);
    for (const [id, name] of [['cahier', 'Mon cahier'], ['classe', 'Ma classe'], ['compte', 'Mon compte']]) {
      expect(tagWith(html, `data-hub-door="${id}"`)).toContain(`href="${props.doors.find((d) => d.id === id).to}"`);
      expect(html).toContain(name);
    }
    expect(html).toContain('3e A');
  });

  it('a button per day of the week; no week from the server, no week at all', () => {
    const html = draw(<HubMe {...props} />);
    expect(html).toContain('3 jours travaillés, 1 h 50.');
    expect(html).toContain('aria-label="mardi : dit"');
    expect(draw(<HubMe {...props} week={null} />)).not.toContain('Cette semaine');
  });

  it('a hat per drawing, none worn at first; the hat kept is worn', () => {
    const html = draw(<HubMe {...props} />);
    expect(html.match(/data-hub-hat="/g)).toHaveLength(Object.keys(HATS).length);
    expect(html.match(/aria-pressed="true"[^>]*data-hub-hat|data-hub-hat[^>]*aria-pressed="true"/g)).toHaveLength(1);
  });

  it('the cards of « Le labo des énigmes » only while the lab is on', () => {
    expect(draw(<HubMe {...props} />)).not.toContain('data-hub-lab-cards');
    expect(draw(<HubMe {...props} cards={[]} />)).toContain('Gagne ta première carte au labo des énigmes');
    expect(draw(<HubMe {...props} cards={[{ title: 'a' }, { title: 'b' }]} />)).toContain('Tes cartes du mathématicien : 2');
  });
});
