/**
 * A LESSON'S HOME IS A CONSOLE ON A DESK (founder, 2026-12-17: « Lesson home: D »; « make it universal design, no need to
 * use images from inside the chapter or lesson ») — the same for every lesson: the cartridge carries the lesson's number in
 * its chapter, a lamp per step lights when the step is done, the big key on the screen plays it. Beside the console the
 * other rooms of the lesson, each a thing on the desk with what the app knows of it: the cards of « Révision », the flask
 * of « Mon labo », the copy of « Espace brevet ». Every handle of the walks is kept (`data-lesson-home*`).
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getUnitOfLesson } from '@smarter-academy/core';
import MathLabel from '../../lessons/common/components/MathLabel';
import { benchToolsFor } from '../../lessons/common/lessonlab/workbench/tools';
import { fx } from '../../sound/service';
import { deckProgress, readDeck } from '../revision/deck';
import { useDeck } from '../revision/useDeck';
import PortStage, { Draw, Scene } from './PortStage';
import { ROOM, console8, desk } from './portArt';
import { zeroAt } from './portZero';
import { examFacts } from './examFacts';
import { lessonsOfUnit, stepLine, titleSize } from './hubData';
import { useHat } from './useHat';
import { useLaunch } from './useLaunch';
import { useStoryName } from './useStoryName';

const NB = ' ';
const plural = (n, one, many) => `${n}${NB}${n > 1 ? many : one}`;
const T = {
  play: 'Jouer',
  resume: 'Continuer',
  again: 'Rejouer',
  playSay: { Jouer: 'Jouer la leçon', Continuer: 'Continuer la leçon', Rejouer: 'Rejouer la leçon' },
  skills: 'Ce que tu sauras',
  mastered: (n, of) => `Savoir-faire maîtrisés${NB}: ${n} sur ${of}`,
  chapter: 'Le chapitre',
  rooms: { revision: 'Révision', labo: 'Mon labo', entrainement: 'Espace brevet' },
};
const ORDER = ['revision', 'labo', 'entrainement'];

export default function HubLesson({ config, chapterTo, enterTo, started, steps, doneSteps, mastered, points, doors }) {
  const { launching, launch } = useLaunch();
  const [hat] = useHat();
  const story = useStoryName(config.id);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const shown = ORDER.map((id) => doors.find((door) => door.id === id)).filter(Boolean);
  const has = (id) => shown.some((door) => door.id === id);
  const deck = useDeck(has('revision') ? config.id : null);
  const cards = useMemo(() => (deck ? deckProgress(deck, readDeck(config.id)) : null), [deck, config.id]);
  const tools = useMemo(() => {
    const bench = benchToolsFor(config.id);
    return bench.mine.length + bench.useful.length;
  }, [config.id]);
  const exam = useMemo(() => examFacts(config.id), [config.id]);
  const k = useMemo(
    () => Math.max(0, lessonsOfUnit(getUnitOfLesson(config.id)).findIndex((lesson) => lesson.id === config.id)),
    [config.id],
  );

  const finished = steps > 0 && doneSteps >= steps;
  const label = finished ? T.again : started ? T.resume : T.play;
  const line = stepLine(started ? doneSteps : 0, steps);
  // the launch card, and the loading screen after it, say the story's name: it is the first thing the lesson shows
  const title = story ?? config.title;
  const facts = {
    revision: !cards
      ? 'La leçon en cartes'
      : cards.again > 0
        ? `${plural(cards.again, 'carte', 'cartes')} à revoir`
        : cards.known > 0
          ? `${plural(cards.known, 'carte sue', 'cartes sues')} sur ${cards.total}`
          : `${plural(cards.total, 'carte', 'cartes')} à retourner`,
    labo: tools > 0 ? `${plural(tools, 'atelier', 'ateliers')} pour essayer` : 'Des ateliers pour essayer',
    entrainement: exam.mark ? `Dernière note${NB}: ${exam.mark.replace('/', ' sur ')}` : `Niveau ${exam.level} sur 5`,
  };

  return (
    <PortStage
      screen="lecon"
      iris={[629, 284]}
      launching={launching}
      card={{ title, line }}
      data-lesson-home={config.id}
    >
      <Scene>
        <Draw html={desk()} aria-hidden="true" />
        <Link
          to={enterTo}
          className="pt-hot pt-console"
          aria-label={`${T.playSay[label]}. ${line}`}
          onClick={(event) => {
            fx('press');
            launch(event, enterTo, config.id, title);
          }}
          data-lesson-home-enter
          data-lesson-home-world
        >
          <Draw
            html={console8({ k, number: k + 1, steps, done: doneSteps, label, line })}
            aria-hidden="true"
            data-lesson-home-status={started ? '' : undefined}
          />
        </Link>
        <Draw html={zeroAt('hello', hat, 196, 354, 92)} aria-hidden="true" />
        <g data-lesson-home-doors>
          {shown.map((door) => (
            <Link
              key={door.id}
              to={door.to}
              className="pt-hot"
              aria-label={`${T.rooms[door.id]}. ${facts[door.id]}`}
              onClick={() => fx('open')}
              data-lesson-home-door={door.id}
            >
              <Draw html={ROOM[door.id](facts[door.id])} aria-hidden="true" />
            </Link>
          ))}
        </g>
      </Scene>
      <header className="pt-head">
        <Link className="pt-link" to={chapterTo} data-lesson-home-back>
          {config.unitTitle ?? T.chapter}
        </Link>
        <h1 style={{ fontSize: titleSize(config.title, { max: 42, min: 26, width: 1060 }) }}>
          <MathLabel>{config.title}</MathLabel>
        </h1>
        {config.skills?.length > 0 && (
          <button
            type="button"
            className="pt-knob"
            aria-expanded={skillsOpen}
            aria-controls="pt-skills"
            onClick={() => {
              fx(skillsOpen ? 'close' : 'open');
              setSkillsOpen(!skillsOpen);
            }}
          >
            {T.skills}
          </button>
        )}
      </header>
      {config.skills?.length > 0 && (
        <div className="pt-card pt-skills" id="pt-skills" hidden={!skillsOpen} data-lesson-home-skills>
          <h2>{T.skills}</h2>
          <ul>
            {config.skills.map((skill) => (
              <li key={skill}>
                <MathLabel>{skill}</MathLabel>
              </li>
            ))}
          </ul>
          {mastered > 0 && <p>{T.mastered(mastered, points)}</p>}
        </div>
      )}
    </PortStage>
  );
}
