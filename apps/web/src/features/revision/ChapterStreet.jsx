/**
 * « LA RUE DU CHAPITRE » — the student's « Résumé du chapitre » (owner, 2026-12-10: proposition C, « the title of the
 * lesson is more important » than its story's name; REVISION_PAGE.md §5), drawn since 2026-12-17 as the quay of the
 * chapter's own page (« Le port »). One house per lesson in the chapter's order, its shop window open: its sign the
 * lesson's TITLE, its plates the lesson's ideas READ from its knowledge sheets, each marked by what HIS deck's trays say.
 * A plate opens its sheet: the rule, the example, the trap, the way to remember, the method to put back in order, and the
 * doors of ITS lesson. « Trouve les intrus » deals an idea of another lesson into each window. A lesson not written yet,
 * or one he may not open, is a house with its shutter down. Nothing is sent.
 * The pure part (layout, states, deals) is `street.js`, the drawings `streetArt.js`.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import PortStage, { Draw, Scene } from '../hub/PortStage';
import { PortHead, Sheet } from '../hub/PortKit';
import { cloud, harbour, lighthouse } from '../hub/portArt';
import { useHat } from '../hub/useHat';
import { examFacts } from '../hub/examFacts';
import { useLessonState } from '../hub/useLessonState';
import { stepLine } from '../hub/hubData';
import { revisionPath } from '../classSession/boardLessons';
import { readDeck } from './deck';
import { createDeckSound } from './deckSound';
import { loadDeck } from './useDeck';
import { useSoundPrefs } from '../../sound/useSound';
import { hasSheets, loadChapterIdeas } from './unitSummary';
import { useFitMath } from './useFitMath';
import { rowing, shopArt } from './streetArt';
import { useLabHome } from '../thinkingLab/space/useLabHome';
import {
  BUBBLE_W,
  SHOP,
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
  print: 'Imprimer la fiche',
  sound: 'Le son',
  full: 'Plein écran',
  leave: 'Quitter le plein écran',
  today: (n) => `Aujourd’hui${NB}: ${n} idée${n > 1 ? 's' : ''} à revoir`,
  known: (n, of) => `Je sais${NB}: ${n} idée${n > 1 ? 's' : ''} sur ${of}`,
  soon: 'Bientôt',
  hidden: 'Masquée par ton professeur',
  closed: 'Fermée pour l’instant',
  level: (n) => `niveau ${n} sur 5`,
  notStarted: 'pas commencé',
  brevetAt: (n) => `Brevet${NB}: ${n} sur 5`,
  finished: 'Finie',
  notPlayed: 'Pas encore jouée',
  state: { k: 'Je sais', a: 'À revoir', u: 'Pas encore vue' },
  idea: (k, n) => `Idée ${k} sur ${n}`,
  example: 'Exemple',
  trap: 'Attention',
  hook: 'Pour t’en souvenir',
  exam: 'Comme au brevet',
  method: 'La méthode, en désordre : remets-la',
  methodWrong: 'Pas encore : avant cette étape, il en manque une.',
  methodDone: 'La méthode est en ordre. Bravo !',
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
  play: 'Trouve les intrus',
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

/** A title never starts a line with « : » or « ? ». */
const glued = (title) =>
  String(title)
    .replace(/ ([:?!;»])/g, `${NB}$1`)
    .replace(/« /g, `«${NB}`);
const tex = (formula, small = false) => `$${small ? String(formula).replace(/\\dfrac/g, '\\tfrac') : formula}$`;

const MARK = { k: 'M6 12.5 10.5 17 18 8', a: 'M17.5 9A6.5 6.5 0 1 0 18.5 13M18 4.5V9.5H13' };
/** What his trays say of an idea: a tick, « he knows it »; a turning arrow, « to see again »; nothing, not seen yet. */
const Badge = ({ state }) =>
  MARK[state] ? (
    <i className={`pt-st-badge pt-${state}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={MARK[state]} />
      </svg>
    </i>
  ) : null;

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
    <div className="pt-st-method" data-street-method={over ? 'done' : done}>
      <h3>{L.method}</h3>
      {placed.map((step, k) => (
        <div key={k} className="pt-st-step pt-placed">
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
          className={`pt-st-step${bad === o.index ? ' pt-bad' : ''}`}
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
        className={`pt-st-mline${over ? ' pt-yes' : bad !== null ? ' pt-no' : ''}`}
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
  const fit = useFitMath(`${shop.id}:${k}`);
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
    <Sheet
      open
      onClose={onClose}
      title={<MathLabel>{glued(idea.title)}</MathLabel>}
      data-street-panel={`${shop.id}:${k}`}
    >
      <p className="pt-st-band">
        <b>{shop.number}</b>
        <span>
          <MathLabel>{glued(shop.title)}</MathLabel>
        </span>
        <em>{L.idea(k + 1, shop.ideas.length)}</em>
        <span className={`pt-chip${state === 'k' ? ' pt-h1' : state === 'a' ? ' pt-h3' : ''}`}>{L.state[state]}</span>
      </p>
      <div ref={fit} className="pt-st-sheet">
        <div className="pt-st-f" data-fit="16">
          <span>
            <MathText>{tex(idea.rule)}</MathText>
          </span>
        </div>
        {idea.example && (
          <section>
            <h3>{L.example}</h3>
            <div className="pt-st-ex" data-fit="15">
              <span>
                <MathText>{tex(idea.example)}</MathText>
              </span>
            </div>
          </section>
        )}
        <div className="pt-st-cols">
          <div className="pt-st-say">
            {idea.trap && (
              <section className="pt-st-trap">
                <h3>{L.trap}</h3>
                <p>
                  <MathText>{idea.trap}</MathText>.
                </p>
              </section>
            )}
            {idea.hook && (
              <section>
                <h3>{L.hook}</h3>
                <p>
                  «{NB}
                  <MathText>{idea.hook}</MathText>
                  {NB}»
                </p>
              </section>
            )}
          </div>
          {steps ? (
            <Method key={`${shop.id}:${k}`} steps={steps} play={play} />
          ) : (
            idea.exam && (
              <div className="pt-st-method">
                <h3>{L.exam}</h3>
                <p>
                  <MathText>{idea.exam}</MathText>
                </p>
              </div>
            )
          )}
        </div>
      </div>
      <div className="pt-st-doors">
        {doors.map((door) => (
          <Link key={door.id} className={`pt-key${door.go ? ' pt-main' : ''}`} to={door.to} data-street-door={door.id}>
            {L.doors[door.id]}
            <small>{door.hint}</small>
          </Link>
        ))}
      </div>
    </Sheet>
  );
}

/**
 * « Le défi du chapitre » — a raft on the water, apart from the shops: the chapter's programme problem of « Le labo
 * des énigmes », its title, its state in words; it opens the problem (a locked one is not a link).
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
      <span className="pt-st-raft-top">
        <b>{L.stall.kicker}</b>
        {others > 0 && <small data-street-challenge-others={others}>{L.stall.others(others)}</small>}
        <span
          className={`pt-chip${status === 'solved' || status === 'learned' ? ' pt-h1' : ''}`}
          data-street-challenge-status={status}
        >
          {L.stall.status[status]}
        </span>
      </span>
      <span className="pt-st-raft-name pt-one" title={`${challenge.title}. ${challenge.tagline}`}>
        {challenge.title}
      </span>
    </>
  );
  const props = {
    className: `pt-card pt-st-raft${status === 'locked' ? ' pt-locked' : ''}`,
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
  const [hat] = useHat();
  const stateOf = useLessonState();
  const { isLessonLocked } = useContentAvailability();
  // the street's lessons: the chapter's
  const lessons = useMemo(() => unit?.lessons ?? [], [unit]);
  const ids = useMemo(() => lessons.map((l) => l.id), [lessons]);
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

  // Zéro rows to the shop he is looking at: the one opened, else the lesson he plays now, else the first to revise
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
  const zeroX = Math.round(targetShop.x + targetShop.w / 2);
  const fit = useFitMath(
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
  // Zéro's words and the stall share the water: each keeps clear of the other (street.js › pavement)
  const ground = pavement(zeroX, Boolean(stall));
  const first = toRevise[0];
  const firstStop = first
    ? stopOfIdea(
        first.s.ideas.map((i) => i.id),
        first.s.deck,
        first.k,
      )
    : null;

  return (
    <PortStage
      screen="rue"
      data-chapter-street={unit.id}
      data-street-ready={ready ? '1' : '0'}
      data-full={full ? '' : undefined}
    >
      <Scene aria-hidden="true">
        <Draw html={cloud(612, 84, 0.5) + harbour() + (layout.light ? lighthouse(null) : '')} />
      </Scene>
      <PortHead back={{ to: unit.path, label: <MathLabel>{unit.title}</MathLabel> }} title={L.small}>
        {game ? (
          <>
            <span className="pt-st-count" data-street-count>
              {L.count(game.found.length, hosts)}
            </span>
            {won && (
              <button type="button" className="pt-knob" onClick={startGame} data-street-replay>
                {L.replay}
              </button>
            )}
            <button type="button" className="pt-knob" onClick={() => setGame(null)} data-street-stop>
              {L.stop}
            </button>
          </>
        ) : (
          canPlay && (
            <button type="button" className="pt-knob" onClick={startGame} data-street-game>
              {L.play}
            </button>
          )
        )}
        <button
          type="button"
          className="pt-round pt-tool"
          onClick={() => window.print()}
          aria-label={L.print}
          title={L.print}
          data-street-print
        >
          <Printer size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="pt-round pt-tool"
          aria-pressed={sound}
          aria-label={L.sound}
          title={L.sound}
          onClick={() => setPrefs({ fx: !sound })}
          data-street-sound
        >
          {sound ? <Volume2 size={22} aria-hidden="true" /> : <VolumeX size={22} aria-hidden="true" />}
        </button>
        <button
          type="button"
          className="pt-round pt-tool"
          aria-pressed={full}
          aria-label={full ? L.leave : L.full}
          title={full ? L.leave : L.full}
          onClick={toggleFull}
          data-game-full-toggle
        >
          {full ? <Minimize2 size={22} aria-hidden="true" /> : <Maximize2 size={22} aria-hidden="true" />}
        </button>
      </PortHead>
      {!game && allIdeas > 0 && (
        <p className="pt-st-legend">
          {first ? (
            <Link
              className="pt-link"
              to={`${revisionPath(first.s.id)}${firstStop ? `?arret=${firstStop}` : ''}`}
              data-street-today
            >
              {L.today(toRevise.length)}
            </Link>
          ) : (
            <b data-street-known>{L.known(known, allIdeas)}</b>
          )}
          <span>
            <Badge state="k" /> {L.legend.k}
          </span>
          <span>
            <Badge state="a" /> {L.legend.a}
          </span>
        </p>
      )}

      <div ref={fit} data-street-shops={shops.length}>
        {shops.map((shop, i) => {
          const box = layout.shops[i];
          const shut = shop.kind === 'soon' || shop.kind === 'hidden';
          const dim = game && !game.deal[shop.id];
          return (
            <div
              key={shop.id}
              className={`pt-st-shop${box.narrow ? ' pt-narrow' : ''}${dim ? ' pt-dim' : ''}`}
              style={{ left: box.x, top: layout.top, width: box.w, height: layout.height }}
              data-street-shop={shop.id}
              data-shop-kind={shop.kind}
            >
              <svg
                className="pt-scene pt-st-house"
                viewBox={`0 0 ${box.w} ${layout.height}`}
                aria-hidden="true"
                dangerouslySetInnerHTML={{
                  __html: shopArt({
                    k: i,
                    w: box.w,
                    number: shop.number,
                    shut,
                    done: shop.st.kind === 'done' && !shut,
                  }),
                }}
              />
              <div className="pt-st-sign" style={{ top: SHOP.sign.top, height: SHOP.sign.height }}>
                <b data-fit-box={20}>
                  <MathLabel>{glued(shop.title)}</MathLabel>
                </b>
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
                  return (
                    <button
                      type="button"
                      key={`${idea.id}:${game ? 'g' : ''}`}
                      className={`pt-st-win${win.h > 80 ? ' pt-tall' : ''}${game || state === 'u' ? '' : ` pt-${state}`}${bad ? ' pt-bad' : ''}${found ? ' pt-found' : ''}`}
                      style={{ left: win.x, top: win.y, width: win.w, height: win.h }}
                      onClick={() => clickWindow(i, k)}
                      data-street-window={`${shop.id}:${k}`}
                      data-idea-state={state}
                      aria-label={game ? undefined : `${shown.title}. ${L.state[state]}`}
                    >
                      <em data-fit-box={16}>
                        <MathLabel>{glued(shown.title)}</MathLabel>
                      </em>
                      {shown.chip && (
                        <span className="pt-st-chip" data-fit="14">
                          <span>
                            <MathText>{tex(shown.chip, true)}</MathText>
                          </span>
                        </span>
                      )}
                      {!game && <Badge state={state} />}
                      {found && <Badge state="k" />}
                    </button>
                  );
                })}
              {shut ? (
                <p className="pt-card pt-st-shutter" data-street-shutter={shop.kind}>
                  {shop.kind === 'hidden' ? shop.why : L.soon}
                </p>
              ) : (
                <Link
                  className="pt-st-door"
                  to={getLessonPath(shop.id) ?? unit.path}
                  aria-label={`${shop.title}, ${shop.line}`}
                  data-street-lesson={shop.id}
                >
                  <span>{shop.line}</span>
                  {shop.exam.started && <span data-street-brevet={shop.exam.level}>{L.brevetAt(shop.exam.level)}</span>}
                </Link>
              )}
            </div>
          );
        })}
      </div>

      <Scene className="pt-scene pt-st-water" aria-hidden="true">
        <g className="pt-boat" style={{ transform: `translate(${zeroX}px, 672px)` }} data-street-zero={target}>
          <Draw className="pt-bob" html={rowing(hat, won)} />
        </g>
      </Scene>
      <p
        className={`pt-card pt-st-bub${game?.ok === false ? ' pt-no' : game?.ok ? ' pt-yes' : ''}`}
        style={{ left: ground.bubble, width: BUBBLE_W }}
        key={`${say}:${game?.bad ?? ''}`}
        aria-live="polite"
        data-street-say
      >
        <span>
          <MathText>{say}</MathText>
        </span>
      </p>

      {stall && <ChallengeStall stall={stall} side={ground.stall} />}

      {open && shops[open[0]]?.ideas[open[1]] && (
        <Panel key={`${open[0]}:${open[1]}`} shop={shops[open[0]]} k={open[1]} play={play} onClose={close} />
      )}
    </PortStage>
  );
}
