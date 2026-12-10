/**
 * THE HOME OF A LESSON: « LE QUARTIER » (owner, 2026-12-09: the lesson home keeps THREE doors — « Révision », « Mon
 * labo », « Espace brevet » — and « the current ui ux need a huge innovation and creativity »; his choice among three
 * directions, 2026-12-10: « C le quartier »). The lesson seen from above as a small district: the depot in the middle
 * is the lesson's game (« Jouer la leçon », the hero), a cinema, a workshop and an exam house are its three doors,
 * one street lamp per step of the lesson, Zéro riding the loop. Each door hangs a billboard over its building that
 * shows something ALIVE of this lesson — a real card of its revision deck, an atelier of its lab, a brevet question
 * being answered — and where he is on it. Every handle of the walks is kept (`data-lesson-home*`).
 * STUDENT_HUB.md §1quater.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MathLabel from '../../lessons/common/components/MathLabel';
import MathText from '../../lessons/common/components/MathText';
import { benchToolsFor } from '../../lessons/common/lessonlab/workbench/tools';
import { deckProgress, readDeck } from '../revision/deck';
import { useDeck } from '../revision/useDeck';
import HubStage, { Art, LaunchCard, Scene, Zero, prefersLessMotion } from './HubStage';
import {
  QUARTIER_ROOF,
  gear,
  quartierBuildings,
  quartierGround,
  quartierLamps,
  quartierLoop,
  quartierRope,
  skyScene,
  zFace,
} from './doorArt';
import { examFacts } from './examFacts';
import { stepLine } from './hubData';
import { useLaunch } from './useLaunch';
import { useStoryName } from './useStoryName';
import './hubDoors.css';

const NB = ' ';
const plural = (n, one, many) => `${n}${NB}${n > 1 ? many : one}`;
const T = {
  play: 'Jouer la leçon',
  resume: 'Continuer la leçon',
  again: 'Rejouer la leçon',
  skills: 'Ce que tu sauras faire',
  mastered: (n, of) => `Savoir-faire maîtrisés${NB}: ${n} sur ${of}`,
  zeroNew: 'Tout est prêt. On y va ?',
  zeroBack: 'On y retourne ?',
  zeroDone: 'On la rejoue ?',
  lamps: (n) => `${n} lampadaires sur le tour${NB}: un par étape de la leçon.`,
};
// a door: its name, its colour, where its billboard hangs and where its rope leaves it
const DOOR = {
  revision: { name: 'Révision', c: '#19a3a8', left: 36, top: 150, rope: [290, 262] },
  labo: { name: 'Mon labo', c: '#2fbf71', left: 1076, top: 150, rope: [1076, 262] },
  entrainement: { name: 'Espace brevet', c: '#7a6ff0', left: 1076, top: 438, rope: [1076, 548] },
};
const ORDER = ['revision', 'labo', 'entrainement'];
const SLIDE_MS = 3600;

/** A real card of the lesson's deck, a stop at a time: the rule's title, its formula. */
function SlidePreview({ deck, n }) {
  const stops = deck?.stops ?? [];
  if (!stops.length)
    return (
      <div className="hb-pv hb-pvs">
        <div className="hb-pv-wait" />
      </div>
    );
  const j = n % stops.length;
  const rule = stops[j].cards.find((card) => card.kind === 'rule');
  return (
    <div className="hb-pv hb-pvs" key={j}>
      <div className="hb-ph">
        <i>La règle</i>
        <span>
          <MathText>{stops[j].title}</MathText>
        </span>
      </div>
      <div className="hb-pfm">
        <MathText>{rule?.formula ?? rule?.body?.[0] ?? stops[j].title}</MathText>
      </div>
      <div className="hb-pdots">
        {stops.map((stop, k) => (
          <u key={stop.id} className={k === j ? 'hb-on' : ''} />
        ))}
      </div>
    </div>
  );
}

/** One atelier of the lesson's lab at a time, on its bench: its picture, its name, a gear that turns. */
function LabPreview({ tools, n }) {
  const tool = tools.length ? tools[n % tools.length] : null;
  const bench = useMemo(
    () =>
      `<svg viewBox="0 0 320 180"><rect x="8" y="140" width="304" height="12" rx="6" fill="#c9cfe0"/>${gear(62, 92, 22)}${gear(258, 100, 16, 8, '#8fd3a9')}<rect x="104" y="52" width="112" height="90" rx="16" fill="#dff5e6" stroke="#3b6cf6" stroke-width="4"/><path d="M126 152v14M194 152v14" stroke="#3b6cf6" stroke-width="5" stroke-linecap="round"/></svg>`,
    [],
  );
  return (
    <div className="hb-pv hb-pvl">
      <Art html={bench} />
      <span className="hb-pcap" key={`n${tool?.id}`}>
        {tool?.name ?? 'Mon labo'}
      </span>
      <span className="hb-pico" key={`i${tool?.id}`} aria-hidden="true">
        {tool?.icon ?? '🧪'}
      </span>
    </div>
  );
}

/** A brevet question of the lesson being answered on a copy; his best mark stamped on it. */
function CopyPreview({ deck, n, mark }) {
  const cards = (deck?.cards ?? []).filter((card) => card.kind === 'brevet');
  const card = cards.length ? cards[n % cards.length] : null;
  const ask = card ? [].concat(card.ask).at(-1) : 'Justifier, calculer, conclure avec l’unité.';
  return (
    <div className="hb-pv hb-pvc" key={card?.id ?? 'none'}>
      <div className="hb-ch1">Comme au brevet</div>
      <p className="hb-pq">
        <MathText>{ask}</MathText>
      </p>
      {(card?.lines ?? []).slice(0, 2).map((line, k) => (
        <p className="hb-hw" style={{ '--dl': `${0.3 + k * 1.3}s` }} key={k}>
          <MathText>{line}</MathText>
        </p>
      ))}
      {mark && <span className="hb-mk">{mark}</span>}
    </div>
  );
}

export default function HubLesson({ config, chapterTo, enterTo, started, steps, doneSteps, mastered, points, doors }) {
  const navigate = useNavigate();
  const { launching, launch } = useLaunch();
  const story = useStoryName(config.id);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const [hot, setHot] = useState(null);
  const [tick, setTick] = useState(0);
  const shown = ORDER.map((id) => doors.find((door) => door.id === id)).filter(Boolean);
  const ids = shown.map((door) => door.id);
  const has = (id) => ids.includes(id);
  const deck = useDeck(has('revision') || has('entrainement') ? config.id : null);
  const lab = useMemo(() => {
    const bench = benchToolsFor(config.id);
    return [...bench.mine, ...bench.useful];
  }, [config.id]);
  const exam = useMemo(() => examFacts(config.id), [config.id]);
  const cards = useMemo(() => (deck ? deckProgress(deck, readDeck(config.id)) : null), [deck, config.id]);

  const finished = steps > 0 && doneSteps >= steps;
  const title = story ?? config.title;
  const line = stepLine(started ? doneSteps : 0, steps);
  const go = (event) => launch(event, enterTo, config.id, title);

  // the billboards' pictures change together, every few seconds
  useEffect(() => {
    if (prefersLessMotion()) return undefined;
    const timer = window.setInterval(() => setTick((n) => n + 1), SLIDE_MS);
    return () => window.clearInterval(timer);
  }, []);

  const scene = useMemo(() => skyScene(760), []);
  const ground = useMemo(() => quartierGround(), []);
  const builds = useMemo(() => quartierBuildings(ids), [ids.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const lamps = useMemo(
    () =>
      quartierLamps(steps, doneSteps, started) +
      shown.map((door) => quartierRope(...DOOR[door.id].rope, QUARTIER_ROOF[door.id])).join('') +
      `<path d="M683 188V${QUARTIER_ROOF.depot[1].toFixed(0)}" stroke="#3b6cf6" stroke-width="3.5" stroke-dasharray="1 8" stroke-linecap="round"/>`,
    [steps, doneSteps, started, ids.join()], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const face = useMemo(() => zFace(), []);

  // Zéro rides the loop: in front of the buildings on the two near sides, behind them on the two far ones
  const rider = useRef(null);
  useEffect(() => {
    const el = rider.current;
    const sides = quartierLoop();
    if (!el) return undefined;
    el.style.transform = sides[0].from;
    if (typeof el.animate !== 'function' || prefersLessMotion()) return undefined;
    const frames = [];
    sides.forEach((side, k) => {
      frames.push({ transform: side.from, offset: k / 4 + (k ? 0.001 : 0) });
      frames.push({ transform: side.to, offset: (k + 1) / 4 });
    });
    const run = el.animate(frames, { duration: 36000, iterations: Infinity });
    return () => run.cancel();
  }, []);

  const facts = {
    revision: cards
      ? cards.known + cards.again > 0
        ? [`${plural(cards.known, 'carte sue', 'cartes sues')} sur ${cards.total}`, cards.again ? `${plural(cards.again, 'carte', 'cartes')} à revoir` : 'Rien à revoir pour l’instant']
        : [`${plural(cards.total, 'carte', 'cartes')}, ${plural(deck.stops.length, 'arrêt', 'arrêts')}`, 'Tu les retournes, tu les tries']
      : ['La leçon en cartes', 'Tu les retournes, tu les tries'],
    labo: [
      lab.length ? `${plural(lab.length, 'atelier', 'ateliers')} pour cette leçon` : 'Des ateliers pour essayer',
      'Rien n’est noté : essaie tout',
    ],
    entrainement: [
      `Niveau ${exam.level} sur 5`,
      exam.mark ? `Dernière note${NB}: ${exam.mark.replace('/', ' sur ')}` : 'Des sujets comme au brevet',
    ],
  };
  const says = {
    revision: cards?.again ? 'Des cartes t’attendent dans « À revoir ».' : 'Toute la leçon en cartes à retourner.',
    labo: 'Ici, on essaie tout : rien n’est noté.',
    entrainement: `Niveau ${exam.level} : un sujet de brevet t’attend.`,
    depot: finished ? T.zeroDone : started ? T.zeroBack : T.zeroNew,
  };
  const bubble = says[hot] ?? says.depot;

  // a building is a way in too: a click on it opens its door (the billboards are the links a keyboard reaches)
  const onBuilding = (event) => {
    const id = event.target.closest?.('[data-q]')?.getAttribute('data-q');
    if (!id) return;
    if (id === 'depot') {
      if (prefersLessMotion()) navigate(enterTo);
      else go(event);
      return;
    }
    const door = shown.find((d) => d.id === id);
    if (door) navigate(door.to);
  };
  const overBuilding = (event) => setHot(event.target.closest?.('[data-q]')?.getAttribute('data-q') ?? null);

  return (
    <HubStage
      screen="lecon"
      iris={[683, 300]}
      launching={launching}
      data-lesson-home={config.id}
      data-hot={hot ?? undefined}
      after={<LaunchCard title={title} line={line} shown={launching} />}
    >
      <Scene html={scene} />
      <svg className="hb-q-lay" style={{ zIndex: 1 }} viewBox="0 0 1366 732" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ground }} />
      <div className="hb-q-z" ref={rider}>
        <Zero riding />
      </div>
      <svg
        className="hb-q-lay"
        style={{ zIndex: 3 }}
        viewBox="0 0 1366 732"
        aria-hidden="true"
        onClick={onBuilding}
        onMouseOver={overBuilding}
        onMouseLeave={() => setHot(null)}
        dangerouslySetInnerHTML={{ __html: builds }}
      />
      <svg className="hb-q-lay" style={{ zIndex: 5 }} viewBox="0 0 1366 732" aria-hidden="true" dangerouslySetInnerHTML={{ __html: lamps }} />

      <div className="hb-hud">
        <Link className="hb-btn" to={chapterTo} data-lesson-home-back>
          ‹ {config.unitTitle ?? 'Chapitre'}
        </Link>
        <h1 className="hb-toon hb-q-title">
          <MathLabel>{title}</MathLabel>
        </h1>
        {story && (
          <span className="hb-chip hb-q-notion">
            <MathLabel>{config.title}</MathLabel>
          </span>
        )}
        <span className="hb-sp" />
        {config.skills?.length > 0 && (
          <button
            type="button"
            className="hb-btn"
            aria-expanded={skillsOpen}
            aria-controls="hb-lesson-skills"
            onClick={() => setSkillsOpen((open) => !open)}
          >
            {T.skills}
          </button>
        )}
        <span className="hb-chip">{config.grade}</span>
      </div>
      {config.skills?.length > 0 && (
        <div className="hb-panel" id="hb-lesson-skills" hidden={!skillsOpen} data-lesson-home-skills>
          <h3>{T.skills}</h3>
          <ul>
            {config.skills.map((skill) => (
              <li key={skill}>
                <span>
                  <MathLabel>{skill}</MathLabel>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="hb-playwrap hb-q-play hb-pop" style={{ '--d': 300 }} data-lesson-home-world>
        <Link
          className="hb-play"
          to={enterTo}
          onClick={go}
          onMouseEnter={() => setHot('depot')}
          onFocus={() => setHot('depot')}
          data-lesson-home-enter
        >
          <i />
          {finished ? T.again : started ? T.resume : T.play}
        </Link>
      </div>

      <div data-lesson-home-doors>
        {shown.map((door, k) => {
          const look = DOOR[door.id];
          const [main, small] = facts[door.id];
          return (
            <Link
              key={door.id}
              to={door.to}
              className={`hb-q-bb hb-pop${hot === door.id ? ' hb-hot' : ''}`}
              style={{ left: look.left, top: look.top, '--d': 420 + k * 100, '--c': look.c }}
              onMouseEnter={() => setHot(door.id)}
              onMouseLeave={() => setHot(null)}
              onFocus={() => setHot(door.id)}
              onBlur={() => setHot(null)}
              data-lesson-home-door={door.id}
            >
              <span className="hb-bw" aria-hidden="true">
                {door.id === 'revision' && <SlidePreview deck={deck} n={tick} />}
                {door.id === 'labo' && <LabPreview tools={lab} n={tick} />}
                {door.id === 'entrainement' && <CopyPreview deck={deck} n={tick} mark={exam.mark} />}
              </span>
              <b className="hb-n">
                <i />
                {look.name}
                <span className="hb-go" aria-hidden="true">
                  ›
                </span>
              </b>
              <span className="hb-p">
                {main}
                <small>{small}</small>
              </span>
            </Link>
          );
        })}
      </div>

      <div className="hb-q-radio hb-pop" style={{ '--d': 700 }}>
        <div className="hb-q-say">
          <Art html={face} />
          <div className="hb-bub" aria-live="polite">
            {bubble}
          </div>
        </div>
        {steps > 0 && (
          <span className="hb-chip" data-lesson-home-status={started ? '' : undefined}>
            {steps <= 10 && (
              <span className="hb-steps">
                {Array.from({ length: steps }, (_, k) => (
                  <span key={k} className={k < doneSteps ? 'hb-ok' : k === doneSteps && started ? 'hb-now' : ''} />
                ))}
              </span>
            )}
            {line}
          </span>
        )}
        <p>{mastered > 0 ? T.mastered(mastered, points) : steps > 0 && steps <= 12 ? T.lamps(steps) : ''}</p>
      </div>
    </HubStage>
  );
}
