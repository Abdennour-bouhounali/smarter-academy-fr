/**
 * « JE M'ENTRAÎNE » IS THE GYM OF ZÉRO'S BRAIN (owner, 2026-12-15: « each machine represents a space; it is a gym of the
 * brain of Zéro »; « le labo des énigmes has the same weight as the game space and the math lab »). Three machines of
 * one size — the treadmill before a game, the rack of maths tools, the climbing wall of the riddles —, each a link with
 * its placard: its name, the part of the brain it works, what the app knows of it. Zéro trains on the machine the
 * student points at (he jumps from one to the other) and that part of his brain lights on the wall. The coach's board is
 * the « Résumé du chapitre » of the chapter he played last (REVISION_PAGE.md §5); the daily challenge is the wall's
 * timer, « Bientôt » while its feature is off (`config/features.js`). A number that has not arrived is not shown.
 */
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MathLabel from '../../lessons/common/components/MathLabel';
import HubStage, { Scene, prefersLessMotion } from './HubStage';
import { GYM, gymBar, gymBrain, gymMachine, gymScene, gymZero } from './gymArt';
import './hubPages.css';

const T = {
  title: 'Je m’entraîne',
  lead: 'Chaque machine muscle une partie du cerveau.',
  soon: 'Bientôt',
  muscle: 'Muscle :',
  challenge: 'Défi du jour',
  lives: (n) => `${n} vie${n > 1 ? 's' : ''}`,
  gamesCount: (n) => `${n} jeu${n > 1 ? 'x' : ''}`,
  best: (score) => `Ton record : ${score}`,
  tools: (n) => `${n} outil${n > 1 ? 's' : ''}`,
  whiteboard: 'Tableau blanc',
  summary: 'Résumé du chapitre',
};
// a machine: the space it opens, its colour, the part of the brain it works (words of the programme's competences)
const MACHINE = {
  games: { name: 'Espace jeux', c: '#c9427f', muscle: 'calculer' },
  atelier: { name: 'L’atelier', c: '#1a8049', muscle: 'représenter' },
  riddles: { name: 'Le labo des énigmes', c: '#6a5ee0', muscle: 'raisonner' },
};
const put = ([x, y]) => `translate(${x}px, ${y}px)`;

/** Zéro on the machine `at`: when it changes he jumps there, then trains. `room` carries `data-fly` while he is in the air. */
function GymZero({ at, room }) {
  const body = useRef(null);
  const from = useRef(null);
  const poses = useMemo(() => gymZero(), []);
  useLayoutEffect(() => {
    const el = body.current;
    const gym = room.current;
    const to = GYM[at].feet;
    const start = from.current;
    el.style.transform = put(to);
    from.current = to;
    if (!gym || !start || start === to || typeof el.animate !== 'function' || prefersLessMotion()) return undefined;
    gym.dataset.fly = to[0] < start[0] ? 'left' : 'right';
    const top = [(start[0] + to[0]) / 2, Math.min(start[1], to[1]) - 74];
    const jump = el.animate(
      [
        { transform: put(start), easing: 'cubic-bezier(.2,.5,.5,1)' },
        { transform: put(top), easing: 'cubic-bezier(.5,0,.8,.5)' },
        { transform: put(to) },
      ],
      { duration: 560 },
    );
    jump.onfinish = () => delete gym.dataset.fly;
    return () => {
      // pointed at another machine while he is in the air: the next jump starts from where he is
      if (jump.playState === 'running') {
        const now = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        from.current = [now.e, now.f];
      }
      jump.onfinish = null;
      jump.cancel();
      delete gym.dataset.fly;
    };
  }, [at, room]);
  return (
    <div className="hb-gz" ref={body} aria-hidden="true">
      {Object.entries(poses).map(([pose, frames]) => (
        <div key={pose} data-pose={pose}>
          {frames.map((html, k) => (
            <i key={k} style={{ '--k': k }} dangerouslySetInnerHTML={{ __html: html }} />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * @param {{ to: string, hearts?: number, count?: number, best?: string }|null} games   the treadmill
 * @param {{ to: string, tools?: number, whiteboard?: boolean }|null} atelier           the rack
 * @param {{ id: 'challenge'|'riddles', to: string|null }[]} extras  the riddles and the daily challenge; `to: null` — not open yet
 * @param {{ to: string, title: string }|null} summary  the coach's board (absent: no chapter has a summary)
 */
export default function HubTrain({ games, atelier, extras = [], summary = null }) {
  const room = useRef(null);
  const riddles = extras.find((extra) => extra.id === 'riddles');
  const challenge = extras.find((extra) => extra.id === 'challenge');
  const known = (...facts) => facts.filter(Boolean).join(' · ');
  const machines = [
    games && {
      id: 'games',
      to: games.to,
      line: known(games.hearts != null && T.lives(games.hearts), games.count > 0 && T.gamesCount(games.count)) || 'Des maths en jouant',
      small: games.best ? T.best(games.best) : 'Adaptés à ton niveau',
    },
    atelier && {
      id: 'atelier',
      to: atelier.to,
      line: known(atelier.tools > 0 && T.tools(atelier.tools), atelier.whiteboard && T.whiteboard) || 'Des outils libres',
      small: '',
    },
    riddles && { id: 'riddles', to: riddles.to, line: 'Cherche sans te presser', small: '' },
  ].filter(Boolean);
  const idList = machines.map((machine) => machine.id).join();
  const ids = idList.split(',');
  const [pointed, setPointed] = useState(null);
  const at = ids.includes(pointed) ? pointed : ids[0];

  const scene = useMemo(() => gymScene(), []);
  const brain = useMemo(() => gymBrain(idList.split(',')), [idList]);
  const bar = useMemo(() => gymBar(), []);
  const drawings = useMemo(() => Object.fromEntries(Object.keys(MACHINE).map((id) => [id, gymMachine(id)])), []);

  const clock = (
    <>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M15 4h10M20 4v5" stroke="var(--line)" strokeWidth="4" strokeLinecap="round" />
        <circle cx="20" cy="23" r="14" fill="#fff" stroke="var(--line)" strokeWidth="4" />
        <path d="M20 23V15M20 23l6 4" stroke="var(--line)" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
      {T.challenge}
    </>
  );

  return (
    <HubStage screen="entraine">
      <Scene html={scene} />
      <div className="hb-gym" data-at={at} ref={room}>
        <svg className="hb-gym-brain" viewBox="0 0 1366 732" aria-hidden="true" dangerouslySetInnerHTML={{ __html: brain }} />

        {machines.map((machine, k) => {
          const look = MACHINE[machine.id];
          const point = () => setPointed(machine.id);
          const inner = (
            <>
              <svg className="hb-gym-a" viewBox="0 0 380 320" aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawings[machine.id] }} />
              <span className="hb-gym-p">
                <span className="hb-gym-t">
                  <b>{look.name}</b>
                  <em>
                    {T.muscle} {look.muscle}
                  </em>
                  <span className="hb-s3">
                    {machine.line}
                    {machine.small && <small className="hb-s1">{machine.small}</small>}
                  </span>
                </span>
                {machine.to ? (
                  <span className="hb-go" aria-hidden="true">
                    ›
                  </span>
                ) : (
                  <span className="hb-gym-soon">{T.soon}</span>
                )}
              </span>
            </>
          );
          const props = {
            className: 'hb-gym-m hb-pop',
            style: { left: GYM[machine.id].left, top: GYM[machine.id].top, '--d': 120 + k * 110, '--c': look.c },
            'data-hub-stand': machine.id,
            onMouseEnter: point,
            onFocus: point,
          };
          return machine.to ? (
            <Link key={machine.id} to={machine.to} {...props}>
              {inner}
            </Link>
          ) : (
            <div key={machine.id} {...props} data-soon>
              {inner}
            </div>
          );
        })}

        {machines.length > 0 && <GymZero at={at} room={room} />}
        {atelier && (
          <svg className="hb-gym-bar" style={{ left: GYM.atelier.left, top: GYM.atelier.top }} viewBox="0 0 380 320" aria-hidden="true" dangerouslySetInnerHTML={{ __html: bar }} />
        )}
      </div>

      <div className="hb-hud">
        <h1 className="hb-toon">{T.title}</h1>
      </div>
      <p className="hb-lead hb-pop" style={{ left: 36, '--d': 120 }}>
        {T.lead}
      </p>
      {challenge &&
        (challenge.to ? (
          <Link to={challenge.to} className="hb-chip hb-gym-clock" data-hub-stand="challenge">
            {clock}
          </Link>
        ) : (
          <div className="hb-chip hb-gym-clock hb-s4" data-hub-stand="challenge" data-soon>
            {clock}
            <em>{T.soon}</em>
          </div>
        ))}
      {summary && (
        <Link to={summary.to} className="hb-gym-board hb-pop" style={{ '--d': 460 }} data-hub-stand="summary">
          <span>
            <small>{T.summary}</small>
            <b>
              <MathLabel>{summary.title}</MathLabel>
            </b>
          </span>
          <span className="hb-go" aria-hidden="true">
            ›
          </span>
        </Link>
      )}
    </HubStage>
  );
}
