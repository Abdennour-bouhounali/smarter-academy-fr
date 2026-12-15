/**
 * « LA RUE DU CHAPITRE » — the student's « Résumé du chapitre » (owner, 2026-12-10: proposition C, « the title of the
 * lesson is more important » than its story's name; REVISION_PAGE.md §5). A hub screen beside the nav bar, the whole
 * screen only on his click, nothing scrolls. One shop per lesson in the chapter's order: its sign the lesson's TITLE
 * (the story small under it), its windows the lesson's ideas READ from its knowledge sheets, each bordered by what HIS
 * deck's trays say. A window opens in place: the rule, the example, the trap, the way to remember, the method to put
 * back in order, and the doors of ITS lesson. « Trouve les intrus » deals an idea of another lesson into each shop.
 * A lesson not written yet, or one he may not open, is a shop with its shutter down. Nothing is sent.
 * The pure part (layout, states, deals) is `street.js`.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Maximize2, Minimize2, Printer, Volume2, VolumeX } from 'lucide-react';
import { getLessonPath } from '@smarter-academy/core';
import MathLabel from '../../lessons/common/components/MathLabel';
import MathText from '../../lessons/common/components/MathText';
import { toolPath, worldPath } from '../../lessons/lessonEntry';
import { lessonPackFlags } from '../../lessons/registry';
import { lessonHasTraining } from '../../lessons/common/gameworld/worldKinds';
import { useContentAvailability } from '../../context/ContentAvailabilityContext';
import { useGameFull } from '../../components/student/GameSpaceFrame';
import HubStage, { Art, Scene, prefersLessMotion } from '../hub/HubStage';
import { skyScene, zStand } from '../hub/doorArt';
import { examFacts } from '../hub/examFacts';
import { titleSize } from '../hub/titleSize';
import { useLessonState } from '../hub/useLessonState';
import { useStoryNames } from '../hub/useStoryName';
import { stepLine } from '../hub/hubData';
import '../hub/hubDoors.css';
import { revisionPath } from '../classSession/boardLessons';
import { readDeck } from './deck';
import { createDeckSound } from './deckSound';
import { loadDeck } from './useDeck';
import { useSoundPrefs } from '../../sound/useSound';
import { hasSheets, loadChapterIdeas } from './unitSummary';
import { useLabHome } from '../thinkingLab/space/useLabHome';
import {
  STALL,
  chapterChallenges,
  dealIntruders,
  ideaStates,
  methodSteps,
  pavement,
  shopKind,
  shuffled,
  stallChallenge,
  stopOfIdea,
  streetLayout,
} from './street';
import './chapterStreet.css';

const NB = ' ';
const L = {
  small: 'Résumé du chapitre',
  back: 'Le chapitre',
  print: 'Imprimer la fiche',
  sound: 'Le son',
  full: 'Plein écran',
  leave: 'Quitter le plein écran',
  today: (n) => `Aujourd’hui${NB}: ${n} idée${n > 1 ? 's' : ''} à revoir ›`,
  known: (n, of) => `Je sais${NB}: ${n} idée${n > 1 ? 's' : ''} sur ${of}`,
  soon: 'Bientôt',
  hidden: 'Masquée par ton professeur',
  closed: 'Fermée pour l’instant',
  brevet: 'Brevet',
  level: (n) => `niveau ${n}/5`,
  notStarted: 'pas commencé',
  finished: 'Finie',
  notPlayed: 'Pas encore jouée',
  state: { k: 'Je sais', a: 'À revoir', u: 'Pas encore vue' },
  idea: (k, n) => `idée ${k} sur ${n}`,
  example: 'Exemple',
  trap: 'Attention',
  hook: 'Pour t’en souvenir',
  exam: 'Comme au brevet',
  method: 'La méthode, en désordre : remets-la',
  methodWrong: 'Pas encore : avant cette étape, il en manque une.',
  methodDone: 'La méthode est en ordre. Bravo !',
  close: 'Fermer',
  doors: {
    cartes: 'Ses cartes',
    labo: 'Mon labo',
    entrainement: 'Espace brevet',
    jeu: 'Le jeu',
  },
  doorHint: {
    k: 'déjà sues',
    a: 'à revoir',
    u: 'à découvrir',
    labo: 'ses ateliers',
  },
  say: {
    revise: (n) => `${n > 1 ? `${n} idées` : 'Une idée'} à revoir dans le chapitre. Clique une vitrine pour l’ouvrir.`,
    fresh: 'Chaque vitrine est une idée du chapitre. Clique-la pour l’ouvrir : la règle, l’exemple, le piège.',
    none: 'Aucune leçon de ce chapitre n’a encore ses vitrines. Elles arrivent !',
    game: 'Dans chaque boutique, une vitrine vient d’une AUTRE leçon. Trouve-la !',
    found: (from) => `Trouvé ! Elle vient de la leçon ${from}.`,
    belongs: (hook) => `Elle est bien d’ici : « ${hook} ». Cherche une vitrine qui n’est pas de cette leçon.`,
    won: 'Tous les intrus sont trouvés. Bravo !',
  },
  play: '▶ Jeu : trouve les intrus',
  replay: 'Rejouer',
  stop: 'Fin du jeu',
  count: (n, of) => `Intrus trouvés${NB}: ${n} sur ${of}`,
  legend: { k: 'je sais', a: 'à revoir' },
  // « Le défi du chapitre »: the lab's programme problem of this chapter (the lab's own status words, thinkingSpace.json)
  stall: {
    kicker: 'Le défi du chapitre',
    others: (n) => `+${NB}${n} autre${n > 1 ? 's' : ''} au labo`,
    status: {
      open: 'À résoudre',
      trying: 'En cours',
      postponed: 'Mis de côté',
      solved: 'Résolu',
      learned: 'Appris grâce à la solution',
      locked: 'Pas encore ouvert',
    },
  },
};
const STALL_STATUS = Object.keys(L.stall.status);

// each shop its colour and its tint, in the chapter's order (the hub's colours)
const COLOURS = [
  ['#3b6cf6', '#dde5fb'],
  ['#19a3a8', '#cdeeee'],
  ['#7a6ff0', '#e6e3fd'],
  ['#e86fa3', '#fde4ee'],
  ['#f2b84b', '#fff3c4'],
  ['#2fbf71', '#dff5e6'],
];
const ZERO_W = 80;
const ZERO_TOP = 520;

/** A formula on ONE line: a formula wider than its box is set smaller; below `min` a window shows its title only. */
function useFit(dep) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const fit = () => {
      // a sign's title: as big as its box holds, measured (a long title on a narrow sign takes three lines)
      for (const node of root.querySelectorAll('[data-fit-box]')) {
        let size = Number(node.dataset.fitBox);
        node.style.fontSize = `${size}px`;
        while (node.scrollHeight > node.clientHeight + 1 && size > 13) {
          size -= 0.5;
          node.style.fontSize = `${size}px`;
        }
      }
      for (const node of root.querySelectorAll('[data-fit]')) {
        node.style.fontSize = '';
        node.classList.remove('hb-st-gone');
        const base = parseFloat(getComputedStyle(node).fontSize);
        const min = Number(node.dataset.fit) || 0;
        const room = node.clientWidth;
        const need = node.firstElementChild ? node.firstElementChild.offsetWidth : node.scrollWidth;
        if (need <= room + 1) continue;
        const size = base * (room / need);
        node.style.fontSize = `${Math.max(min || base * 0.55, size).toFixed(1)}px`;
        if (min && size < min) node.classList.add('hb-st-gone');
      }
    };
    fit();
    // KaTeX's fonts change the widths once they arrive
    let alive = true;
    document.fonts?.ready.then(() => alive && fit());
    const late = [400, 1200].map((ms) => window.setTimeout(fit, ms));
    return () => {
      alive = false;
      late.forEach((t) => window.clearTimeout(t));
    };
  }, [dep]);
  return ref;
}

const tex = (formula, small = false) => `$${small ? String(formula).replace(/\\dfrac/g, '\\tfrac') : formula}$`;

/** A window's state badge: ✓ he knows it, ↺ to see again, empty not seen yet. */
const Badge = ({ state }) => (
  <i className={`hb-st-badge hb-st-${state}`}>{state === 'k' ? '✓' : state === 'a' ? '↺' : ''}</i>
);

/** The method of an idea, dealt in a new order at each opening: he clicks its steps in order. */
function Method({ steps, play }) {
  const [order] = useState(() => shuffled(steps));
  const [done, setDone] = useState(0);
  const [bad, setBad] = useState(null);
  const placed = steps.slice(0, done);
  const left = order.filter((o) => o.index >= done);
  const pick = (index) => {
    if (index === done) {
      setDone(done + 1);
      setBad(null);
      play(done + 1 === steps.length ? 'win' : 'tick');
    } else {
      setBad(index);
      play('no');
    }
  };
  const over = done === steps.length;
  return (
    <div className="hb-st-method" data-street-method={over ? 'done' : done}>
      <span className="hb-st-lbl hb-st-lbl-m">{L.method}</span>
      {placed.map((step, k) => (
        <div key={k} className="hb-st-step hb-st-placed">
          <b>{k + 1}</b>
          <span>
            <MathText>{step}</MathText>
          </span>
        </div>
      ))}
      {left.map((o) => (
        <button
          type="button"
          key={o.index}
          className={`hb-st-step${bad === o.index ? ' hb-st-bad' : ''}`}
          onClick={() => pick(o.index)}
          data-method-step={o.index}
        >
          <b>?</b>
          <span>
            <MathText>{o.item}</MathText>
          </span>
        </button>
      ))}
      <p
        className={`hb-st-mline${over ? ' hb-st-yes' : bad !== null ? ' hb-st-no' : ''}`}
        aria-live="polite"
        key={`${done}:${bad}`}
      >
        {over ? L.methodDone : bad !== null ? L.methodWrong : NB}
      </p>
    </div>
  );
}

/** An idea opened in place: what it says, and the doors of ITS lesson. */
function Panel({ shop, k, play, onClose }) {
  const idea = shop.ideas[k];
  const state = shop.states[k];
  const steps = useMemo(() => methodSteps(idea.exam), [idea.exam]);
  const fit = useFit(`${shop.id}:${k}`);
  const stop = stopOfIdea(
    shop.ideas.map((i) => i.id),
    shop.deck,
    k,
  );
  const base = getLessonPath(shop.id);
  const training = lessonHasTraining(lessonPackFlags(shop.id));
  const doors = [
    shop.deck && {
      id: 'cartes',
      to: `${revisionPath(shop.id)}${stop ? `?arret=${stop}` : ''}`,
      hint: L.doorHint[state],
      go: true,
    },
    base && { id: 'labo', to: toolPath(base, 'labo'), hint: L.doorHint.labo },
    base &&
      training && {
        id: 'entrainement',
        to: toolPath(base, 'entrainement'),
        hint: shop.exam.started ? L.level(shop.exam.level) : L.notStarted,
      },
    base && { id: 'jeu', to: worldPath(base), hint: shop.line },
  ].filter(Boolean);
  return (
    <div
      className="hb-st-panel"
      style={{ '--c': shop.colour }}
      ref={fit}
      role="dialog"
      aria-modal="true"
      data-street-panel={`${shop.id}:${k}`}
    >
      <button
        type="button"
        className="hb-st-x"
        onClick={onClose}
        aria-label={L.close}
        title={L.close}
        data-street-close
      >
        ×
      </button>
      <div className="hb-st-top">
        <div className="hb-st-band">
          <i>{shop.number}</i>
          <span className="hb-st-bt">
            <MathLabel>{shop.title}</MathLabel>
          </span>
          <span>· {L.idea(k + 1, shop.ideas.length)}</span>
          <Badge state={state} />
          <span>{L.state[state]}</span>
        </div>
        <h3>
          <MathLabel>{idea.title}</MathLabel>
        </h3>
        <div className="hb-st-f" data-fit>
          <MathText>{tex(idea.rule)}</MathText>
        </div>
      </div>
      <div className="hb-st-pl">
        {idea.example && (
          <>
            <span className="hb-st-lbl">{L.example}</span>
            <div className="hb-st-ex" data-fit>
              <MathText>{tex(idea.example)}</MathText>
            </div>
          </>
        )}
        {idea.trap && (
          <>
            <span className="hb-st-lbl hb-st-lbl-p">{L.trap}</span>
            <p>
              <MathText>{idea.trap}</MathText>.
            </p>
          </>
        )}
        {idea.hook && (
          <>
            <span className="hb-st-lbl hb-st-lbl-h">{L.hook}</span>
            <p>
              « <MathText>{idea.hook}</MathText> »
            </p>
          </>
        )}
      </div>
      <div className="hb-st-pr">
        {steps ? (
          <Method key={`${shop.id}:${k}`} steps={steps} play={play} />
        ) : (
          idea.exam && (
            <div className="hb-st-method">
              <span className="hb-st-lbl hb-st-lbl-m">{L.exam}</span>
              <p className="hb-st-examline">
                <MathText>{idea.exam}</MathText>
              </p>
            </div>
          )
        )}
        <div className="hb-st-doors">
          {doors.map((door) => (
            <Link
              key={door.id}
              className={`hb-st-door${door.go ? ' hb-st-go' : ''}`}
              to={door.to}
              data-street-door={door.id}
            >
              {L.doors[door.id]}
              <small>{door.hint}</small>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * « Le défi du chapitre » — a stall on the pavement, apart from the shops: the chapter's programme problem of « Le labo
 * des énigmes », its title, its tagline, its state in words; it opens the problem (a locked one is not a link).
 */
function ChallengeStall({ stall, side }) {
  const { challenge, others } = stall;
  const status = STALL_STATUS.includes(challenge.status) ? challenge.status : 'open';
  const style = {
    top: STALL.top,
    width: STALL.w,
    height: STALL.h,
    ...(side === 'left' ? { left: STALL.edge } : { right: STALL.edge }),
  };
  const inner = (
    <>
      <span className="hb-st-kiosk-top">
        <b>{L.stall.kicker}</b>
        <span className={`hb-st-kiosk-st hb-st-ks-${status}`} data-street-challenge-status={status}>
          {L.stall.status[status]}
        </span>
      </span>
      <span className="hb-st-kiosk-row">
        <span className="hb-st-kiosk-title" title={challenge.title}>
          {challenge.title}
        </span>
        {others > 0 && <small data-street-challenge-others={others}>{L.stall.others(others)}</small>}
      </span>
      <span className="hb-st-kiosk-tag" title={challenge.tagline}>
        {challenge.tagline}
      </span>
    </>
  );
  const props = {
    className: `hb-st-kiosk${status === 'locked' ? ' hb-st-kiosk-lock' : ''}`,
    style,
    'data-street-challenge': challenge.id,
    'data-street-challenge-side': side,
  };
  return status === 'locked' ? (
    <div {...props}>{inner}</div>
  ) : (
    <Link to={`/espace/enigmes/${encodeURIComponent(challenge.id)}`} {...props}>
      {inner}
    </Link>
  );
}

/**
 * @param {object} unit  the chapter (`getUnitById`)
 */
export default function ChapterStreet({ unit }) {
  const [full, toggleFull] = useGameFull();
  const stateOf = useLessonState();
  const { isLessonLocked } = useContentAvailability();
  // the street's lessons: the chapter's
  const lessons = useMemo(() => unit?.lessons ?? [], [unit]);
  const ids = useMemo(() => lessons.map((l) => l.id), [lessons]);
  const stories = useStoryNames(ids);
  // the lab's problem of this chapter (null: lab off, loading, failed, or none — the street is then as it always was)
  const labHome = useLabHome();
  const stall = stallChallenge(chapterChallenges(labHome?.programme, unit));

  // what each shop is: open (whether he played the lesson or not, owner 2026-12-13), not written yet, hidden from him
  const base = lessons.map((lesson, i) => {
    const st = stateOf(lesson);
    const locked = isLessonLocked(lesson.id);
    const open = st.kind !== 'soon' && !locked;
    const kind = shopKind({ written: hasSheets(lesson), open, hidden: st.hidden || locked });
    return { lesson, i, st, kind, why: st.hidden ? L.hidden : L.closed };
  });
  const openIds = base.filter((s) => s.kind === 'open').map((s) => s.lesson.id);
  const openKey = openIds.join();

  // the ideas of the open shops and their decks, loaded once
  const [loaded, setLoaded] = useState({ key: null, byId: {} });
  useEffect(() => {
    let alive = true;
    const open = lessons.filter((l) => openIds.includes(l.id));
    Promise.all([loadChapterIdeas(open), Promise.all(open.map((l) => loadDeck(l.id).catch(() => null)))]).then(
      ([ideas, decks]) => {
        if (!alive) return;
        const byId = {};
        ideas.forEach((entry, k) => {
          byId[entry.id] = { ideas: entry.ideas, deck: decks[k] };
        });
        setLoaded({ key: openKey, byId });
      },
      () => alive && setLoaded({ key: openKey, byId: {} }),
    );
    return () => {
      alive = false;
    };
  }, [openKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const ready = loaded.key === openKey;

  // his trays, read again whenever he comes back to the street
  const [piles, setPiles] = useState(() => Object.fromEntries(ids.map((id) => [id, readDeck(id)])));
  useEffect(() => {
    const again = () => setPiles(Object.fromEntries(ids.map((id) => [id, readDeck(id)])));
    window.addEventListener('focus', again);
    return () => window.removeEventListener('focus', again);
  }, [ids]);

  const shops = base.map((s) => {
    const data = ready && s.kind === 'open' ? loaded.byId[s.lesson.id] : null;
    const ideas = data?.ideas ?? [];
    const deck = data?.deck ?? null;
    const lesson = s.lesson;
    const st = s.st;
    return {
      ...s,
      id: lesson.id,
      number: s.i + 1,
      title: lesson.title,
      story: stories[lesson.id] ?? null,
      colour: COLOURS[s.i % COLOURS.length][0],
      tint: COLOURS[s.i % COLOURS.length][1],
      ideas,
      deck,
      states: ideaStates(
        ideas.map((idea) => idea.id),
        deck,
        piles[lesson.id] ?? { known: [], again: [] },
      ),
      exam: examFacts(lesson.id),
      line: st.kind === 'done' ? L.finished : st.kind === 'now' ? stepLine(st.done, st.total) : L.notPlayed,
    };
  });
  const layout = useMemo(
    () => streetLayout(shops.map((s) => (s.kind === 'open' ? s.ideas.length : 0))),
    [shops.map((s) => (s.kind === 'open' ? s.ideas.length : 0)).join()], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const withIdeas = shops.filter((s) => s.kind === 'open' && s.ideas.length);
  const toRevise = withIdeas
    .flatMap((s) => s.states.map((state, k) => ({ s, k, state })))
    .filter((x) => x.state === 'a');
  const known = withIdeas.reduce((n, s) => n + s.states.filter((x) => x === 'k').length, 0);
  const allIdeas = withIdeas.reduce((n, s) => n + s.ideas.length, 0);

  // the effects switch of HIS account (SOUND.md)
  const [prefs, setPrefs] = useSoundPrefs();
  const sound = prefs.fx;
  const audio = useRef(null);
  const play = useCallback(
    (name) => {
      if (!sound) return;
      audio.current ??= createDeckSound();
      audio.current.play(name);
    },
    [sound],
  );
  useEffect(() => () => audio.current?.close(), []);

  // an idea opened in place, or the game
  const [open, setOpen] = useState(null); // [shopIndex, ideaIndex]
  const [game, setGame] = useState(null); // { deal, found: string[], said, bad }
  const close = useCallback(() => setOpen(null), []);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const startGame = () => {
    const deal = dealIntruders(withIdeas.map((s) => ({ id: s.id, ideas: s.ideas })));
    if (!Object.keys(deal).length) return;
    setOpen(null);
    setGame({ deal, found: [], said: L.say.game, ok: null, bad: null, n: Object.keys(deal).length });
    play('ride');
  };
  const canPlay = withIdeas.filter((s) => s.ideas.length >= 2).length >= 2;
  const hosts = game ? Object.keys(game.deal).length : 0;
  const won = game && game.found.length === hosts;
  useEffect(() => {
    if (won) play('win');
  }, [won, play]);

  const clickWindow = (shopIndex, k) => {
    const shop = shops[shopIndex];
    if (!game) {
      setOpen([shopIndex, k]);
      play('flip');
      return;
    }
    if (won || game.found.includes(shop.id)) return;
    const intruder = game.deal[shop.id];
    if (intruder && intruder.at === k) {
      const from = shops.find((s) => s.id === intruder.from);
      setGame({
        ...game,
        found: [...game.found, shop.id],
        said: L.say.found(from?.number ?? '?'),
        ok: true,
        bad: null,
      });
      play('ok');
    } else {
      // the reason HIS click is wrong: the idea he clicked belongs here — never which one is the intruder
      setGame({
        ...game,
        said: L.say.belongs(shop.ideas[k].hook ?? shop.ideas[k].title),
        ok: false,
        bad: `${shop.id}:${k}`,
      });
      play('no');
    }
  };

  // Zéro walks to the shop he is looking at: the one opened, else the lesson he plays now, else the first to revise
  const nowIndex = shops.findIndex((s) => s.kind === 'open' && s.st.kind === 'now');
  const target = open
    ? open[0]
    : toRevise.length
      ? shops.indexOf(toRevise[0].s)
      : nowIndex >= 0
        ? nowIndex
        : Math.max(
            0,
            shops.findIndex((s) => s.kind === 'open'),
          );
  const targetShop = layout.shops[target] ?? layout.shops[0];
  const zeroX = Math.round(targetShop.x + targetShop.w / 2 - ZERO_W / 2);
  const [walk, setWalk] = useState({ x: zeroX, moving: false, left: false });
  useEffect(() => {
    if (zeroX === walk.x) return undefined;
    if (prefersLessMotion()) {
      setWalk({ x: zeroX, moving: false, left: zeroX < walk.x });
      return undefined;
    }
    setWalk({ x: zeroX, moving: true, left: zeroX < walk.x });
    const timer = window.setTimeout(() => setWalk((w) => ({ ...w, moving: false })), 900);
    return () => window.clearTimeout(timer);
  }, [zeroX]); // eslint-disable-line react-hooks/exhaustive-deps
  const zeroArt = useMemo(() => zStand(walk.moving ? 'hb-walk' : won ? 'hb-cheer' : ''), [walk.moving, won]);

  const scene = useMemo(() => skyScene(layout.ground), [layout.ground]);
  const fit = useFit(
    `${ready}:${
      game
        ? Object.entries(game.deal)
            .map(([h, d]) => h + d.at + d.idea.id)
            .join()
        : ''
    }:${layout.shops.length}`,
  );

  const say = game
    ? game.said
    : !withIdeas.length
      ? ready
        ? L.say.none
        : NB
      : toRevise.length
        ? L.say.revise(toRevise.length)
        : L.say.fresh;
  // Zéro's bubble and the stall share the pavement: each keeps clear of the other (street.js › pavement)
  const ground = pavement(walk.x, Boolean(stall));
  const bubbleLeft = ground.bubble;
  const first = toRevise[0];
  // the lesson's title is what the sign says first (owner, 2026-12-10): as big as two lines of the sign allow

  return (
    <HubStage
      screen="rue"
      data-chapter-street={unit.id}
      data-street-ready={ready ? '1' : '0'}
      data-full={full ? '' : undefined}
    >
      <Scene html={scene} />
      <div className="hb-hud">
        <Link className="hb-btn" to={unit.path} data-street-back>
          ‹ {L.back}
        </Link>
        <div className="hb-st-h1">
          <small>{L.small}</small>
          <h1 className="hb-toon" style={{ fontSize: titleSize(unit.title, { max: 34, min: 22, width: 560 }) }}>
            <MathLabel>{unit.title}</MathLabel>
          </h1>
        </div>
        <span className="hb-sp" />
        {game ? (
          <span className="hb-chip" data-street-count>
            {L.count(game.found.length, hosts)}
          </span>
        ) : first ? (
          <Link
            className="hb-chip hb-st-today"
            to={`${revisionPath(first.s.id)}${(() => {
              const stop = stopOfIdea(
                first.s.ideas.map((i) => i.id),
                first.s.deck,
                first.k,
              );
              return stop ? `?arret=${stop}` : '';
            })()}`}
            data-street-today
          >
            {L.today(toRevise.length)}
          </Link>
        ) : (
          allIdeas > 0 && (
            <span className="hb-chip" data-street-known>
              {L.known(known, allIdeas)}
            </span>
          )
        )}
        <button
          type="button"
          className="hb-btn hb-sq"
          onClick={() => window.print()}
          aria-label={L.print}
          title={L.print}
          data-street-print
        >
          <Printer aria-hidden="true" />
        </button>
        <button
          type="button"
          className="hb-btn hb-sq"
          aria-pressed={sound}
          aria-label={L.sound}
          title={L.sound}
          onClick={() => setPrefs({ fx: !sound })}
          data-street-sound
        >
          {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        </button>
        <button
          type="button"
          className="hb-btn hb-sq"
          aria-pressed={full}
          aria-label={full ? L.leave : L.full}
          title={full ? L.leave : L.full}
          onClick={toggleFull}
          data-game-full-toggle
        >
          {full ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
        </button>
      </div>

      <div className="hb-st-street" ref={fit} data-street-shops={shops.length}>
        {shops.map((shop, i) => {
          const box = layout.shops[i];
          const shut = shop.kind === 'soon' || shop.kind === 'hidden';
          const dim = game && !game.deal[shop.id];
          const style = {
            left: box.x,
            top: layout.top,
            width: box.w,
            height: layout.height,
            '--c': shop.colour,
            '--t': shop.tint,
            '--d': 120 + i * 110,
          };
          return (
            <div
              key={shop.id}
              className={`hb-st-shop hb-st-rise${box.narrow ? ' hb-st-narrow' : ''}${shut ? ' hb-st-shut' : ''}${dim ? ' hb-st-dim' : ''}`}
              style={style}
              data-street-shop={shop.id}
              data-shop-kind={shop.kind}
            >
              <div className="hb-st-wall" />
              <div className="hb-st-sign">
                <i>{shop.number}</i>
                <b data-fit-box={22}>
                  <MathLabel>{shop.title}</MathLabel>
                </b>
                {shop.story && <em>{shop.story}</em>}
              </div>
              {shop.kind === 'open' &&
                shop.ideas.map((idea, k) => {
                  const win = box.windows[k];
                  if (!win) return null;
                  const swap = game?.deal[shop.id];
                  const shown = swap && swap.at === k ? swap.idea : idea;
                  const found = game?.found.includes(shop.id) && swap?.at === k;
                  const bad = game?.bad === `${shop.id}:${k}`;
                  const state = shop.states[k];
                  const on = open && open[0] === i && open[1] === k;
                  return (
                    <button
                      type="button"
                      key={`${idea.id}:${game ? 'g' : ''}`}
                      className={`hb-st-win${win.h < 70 ? ' hb-st-low' : ''}${game ? '' : ` hb-st-${state}`}${on ? ' hb-st-on' : ''}${bad ? ' hb-st-bad' : ''}${found ? ' hb-st-found' : ''}`}
                      style={{ left: win.x, top: win.y, width: win.w, height: win.h }}
                      onClick={() => clickWindow(i, k)}
                      data-street-window={`${shop.id}:${k}`}
                      data-idea-state={state}
                    >
                      <em>
                        <MathLabel>{shown.title}</MathLabel>
                      </em>
                      {shown.chip && (
                        <span className="hb-st-chip" data-fit={11}>
                          <MathText>{tex(shown.chip, true)}</MathText>
                        </span>
                      )}
                      {!game && <Badge state={state} />}
                    </button>
                  );
                })}
              {shut && (
                <div className="hb-st-shutter" data-street-shutter={shop.kind}>
                  <span>{shop.kind === 'hidden' ? shop.why : L.soon}</span>
                </div>
              )}
              {!shut && (
                <>
                  <span
                    className="hb-st-plate hb-st-pleft"
                    data-street-brevet={shop.exam.started ? shop.exam.level : 0}
                  >
                    {L.brevet}
                    <br />
                    {shop.exam.started ? L.level(shop.exam.level) : L.notStarted}
                  </span>
                  <Link
                    className="hb-st-door"
                    to={getLessonPath(shop.id) ?? unit.path}
                    aria-label={shop.title}
                    data-street-lesson={shop.id}
                  />
                  <span className="hb-st-plate hb-st-pright">{shop.line}</span>
                </>
              )}
              {shut && <span className="hb-st-door hb-st-door-shut" />}
            </div>
          );
        })}
      </div>

      <Art
        className={`hb-st-zero${walk.left ? ' hb-st-zl' : ''}`}
        style={{ left: walk.x, top: ZERO_TOP, width: ZERO_W }}
        html={zeroArt}
        aria-hidden="true"
        data-street-zero={target}
      />
      <div
        className={`hb-st-bub${game?.ok === false ? ' hb-no' : game?.ok ? ' hb-yes' : ''}`}
        style={{ left: bubbleLeft }}
        key={`${say}:${game?.bad ?? ''}`}
        aria-live="polite"
        data-street-say
      >
        <p>
          <MathText>{say}</MathText>
        </p>
        <div className="hb-st-row">
          {!game && canPlay && (
            <button type="button" className="hb-btn hb-y" onClick={startGame} data-street-game>
              {L.play}
            </button>
          )}
          {game && (
            <>
              {won && (
                <button type="button" className="hb-btn hb-y" onClick={startGame} data-street-replay>
                  {L.replay}
                </button>
              )}
              <button type="button" className="hb-btn" onClick={() => setGame(null)} data-street-stop>
                {L.stop}
              </button>
            </>
          )}
          {!game && allIdeas > 0 && (
            <span className="hb-st-legend">
              <Badge state="k" /> {L.legend.k}
              <Badge state="a" /> {L.legend.a}
            </span>
          )}
        </div>
      </div>

      {stall && <ChallengeStall stall={stall} side={ground.stall} />}

      {open && shops[open[0]]?.ideas[open[1]] && (
        <>
          <div className="hb-st-dimmer" onClick={close} aria-hidden="true" />
          <Panel key={`${open[0]}:${open[1]}`} shop={shops[open[0]]} k={open[1]} play={play} onClose={close} />
        </>
      )}
    </HubStage>
  );
}
