/**
 * « RÉVISION » — THE STUDENT'S DECK (owner, 2026-12-09: ONE mode, slides, nothing scrolls; his choice of 2026-12-10:
 * « mix of A and B »; REVISION_PAGE.md §4), drawn since 2026-12-17 on the desk of the lesson's console (« Le port »:
 * « redesign all the remaining pages »). One big card lies on its pile and TURNS; two real trays stand beside it —
 * « À revoir » on the left, « Je sais » on the right — where he sorts it; along the desk's edge the deck's stops, one
 * idea of the lesson each, with a small card per card. The rhythm of a stop: the rule, comme au brevet, the trap, à toi.
 * A card he answers turns only when he is right; a wrong answer gets its reason, never the right one. Arrow keys drive
 * everything. Nothing is sent: the piles stay in his browser.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Printer, Volume2, VolumeX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getLessonById, getLessonPath } from '@smarter-academy/core';
import MathLabel from '../../lessons/common/components/MathLabel';
import MathText from '../../lessons/common/components/MathText';
import { useGameFull } from '../../components/student/GameSpaceFrame';
import PortStage, { Draw, Scene, ZeroArt } from '../hub/PortStage';
import { PortHead } from '../hub/PortKit';
import { desk } from '../hub/portArt';
import { useHat } from '../hub/useHat';
import { deal, isTurned, judge, readDeck, sortCard, writeDeck } from './deck';
import { pileArt, trayArt } from './deckArt';
import { createDeckSound } from './deckSound';
import { useFitMath } from './useFitMath';
import { useSoundPrefs } from '../../sound/useSound';
import './revisionDeck.css';

const NB = '\u00a0';
// what a card is, and the colour of its band
const KIND = {
  rule: { tag: 'La règle', hue: 'var(--c4)' },
  brevet: { tag: 'Comme au brevet', hue: 'var(--c5)' },
  trap: { tag: 'Le piège', hue: 'var(--c3)' },
  type: { tag: 'À toi', hue: 'var(--c1)' },
  pick: { tag: 'À toi', hue: 'var(--c1)' },
};
const L = {
  title: 'Révision',
  back: 'La leçon',
  print: 'Imprimer la fiche',
  sound: 'Le son',
  full: 'Plein écran',
  leave: 'Quitter le plein écran',
  again: 'À revoir',
  known: 'Je sais',
  turn: 'Retourner la carte',
  check: 'Valider',
  next: 'Carte suivante',
  right: `Bonne réponse${NB}!`,
  count: (n, of) => `Carte ${n} sur ${of}`,
  say: {
    rule: 'Dis la règle dans ta tête, puis retourne la carte.',
    brevet: 'Cherche sur ta feuille, puis retourne la carte pour comparer.',
    trap: 'D’accord, pas d’accord ? Décide, puis retourne la carte.',
    type: 'Tape ta réponse, puis valide avec Entrée.',
    pick: 'Choisis une réponse.',
    sort: 'Tu la savais ? Range-la : « Je sais » ou « À revoir ».',
    again: 'Elle t’attend dans « À revoir ». On continue.',
  },
  keys: 'Au clavier : Espace retourne la carte, les flèches ← et → la rangent, ↑ et ↓ changent de carte.',
  endTitle: 'Tournée finie !',
  endAll: 'Toutes les cartes sont dans « Je sais ». Bravo.',
  endSome: (n) => `${n}${NB}carte${n > 1 ? 's' : ''} t’${n > 1 ? 'attendent' : 'attend'} dans « À revoir ».`,
  redo: (n) => `Refaire ${n > 1 ? `les ${n} cartes` : 'la carte'} à revoir`,
  restart: 'Refaire toute la tournée',
  home: 'Retour à la leçon',
  stopLine: (k, n) => `${k} sur ${n}`,
  cards: (n) => `${n}${NB}carte${n > 1 ? 's' : ''}`,
  ofAll: (n, of) => `${n} sur ${of}`,
};

const Lines = ({ lines, className }) =>
  [].concat(lines ?? []).map((line, k) => (
    <p key={k} className={className}>
      <MathText>{line}</MathText>
    </p>
  ));

/** A formula, or a line of the copy: one line, set smaller until it fits (useFitMath). */
const OneLine = ({ as: Tag = 'div', children, ...rest }) => (
  <Tag data-fit="17" {...rest}>
    <span>
      <MathText>{children}</MathText>
    </span>
  </Tag>
);

const ASK = { rule: 'pt-dk-ask', brevet: 'pt-dk-subject', trap: 'pt-dk-claim' };

function Front({ card, value, setValue, onCheck, options, tried, onPick, solved, inputRef }) {
  if (ASK[card.kind])
    return (
      <div className={ASK[card.kind]}>
        <Lines lines={card.ask} />
      </div>
    );
  if (card.kind === 'type')
    return (
      <>
        <div className="pt-dk-q">
          <Lines lines={card.ask} />
        </div>
        <form
          className="pt-dk-type"
          onSubmit={(event) => {
            event.preventDefault();
            onCheck();
          }}
        >
          {card.before && (
            <span>
              <MathText>{card.before}</MathText>
            </span>
          )}
          <input
            ref={inputRef}
            className="pt-in"
            inputMode="decimal"
            autoComplete="off"
            value={value}
            disabled={solved}
            onChange={(event) => setValue(event.target.value)}
            aria-label="Ta réponse"
            data-deck-input
          />
          {card.unit && (
            <span>
              <MathText>{card.unit}</MathText>
            </span>
          )}
          <button type="submit" className="pt-key pt-main" disabled={solved} data-deck-check>
            {L.check}
          </button>
        </form>
      </>
    );
  return (
    <>
      <div className="pt-dk-q">
        <Lines lines={card.ask} />
      </div>
      <div className="pt-dk-opts" data-deck-options>
        {options.map((option, k) => (
          <button
            type="button"
            key={option.index}
            className={`pt-dk-opt${tried.includes(option.index) ? ' pt-tried' : ''}`}
            disabled={solved || tried.includes(option.index)}
            onClick={() => onPick(option.index)}
            data-deck-option={option.index}
          >
            <kbd>{k + 1}</kbd>
            <OneLine as="span">{option.text}</OneLine>
          </button>
        ))}
      </div>
    </>
  );
}

function Back({ card, why }) {
  if (card.kind === 'rule')
    return (
      <>
        <Lines lines={card.body} className="pt-dk-rule" />
        {card.formula && <OneLine className="pt-dk-formula">{card.formula}</OneLine>}
      </>
    );
  if (card.kind === 'brevet')
    return (
      <div className="pt-dk-copy">
        {[].concat(card.lines).map((line, k) => (
          <OneLine as="p" key={k} style={{ '--dl': `${k * 0.35}s` }}>
            {line}
          </OneLine>
        ))}
      </div>
    );
  if (card.kind === 'trap') return <Lines lines={card.why} className="pt-dk-rule" />;
  return (
    <>
      {card.done && <OneLine className="pt-dk-formula">{card.done}</OneLine>}
      <p className="pt-dk-rule pt-dk-mid">
        <MathText>{why}</MathText>
      </p>
    </>
  );
}

/** A card's figure is on its BACK (on the front it would give the answer away), on both faces when it says `figFront`. */
const figOn = (card, side) => Boolean(card.fig) && (side === 'back' || Boolean(card.figFront));
/** What his trays say of a card: the colour of its small card on the desk's edge. */
const markOf = (piles, id) => (piles.known.includes(id) ? 'pt-k' : piles.again.includes(id) ? 'pt-a' : '');

export default function RevisionDeck({ lessonId, deck, startStop = null }) {
  const lesson = getLessonById(lessonId);
  const lessonPath = getLessonPath(lessonId);
  const [full, toggleFull] = useGameFull();
  const [hat] = useHat();
  const [piles, setPiles] = useState(() => readDeck(lessonId));
  const [round, setRound] = useState(() => deck.cards.map((card) => card.id));
  const [at, setAt] = useState(() => {
    // « Ses cartes » of an idea in the chapter's street opens the deck on that idea's stop (`?arret=`, 1-based)
    const asked = startStop ? deck.cards.findIndex((card) => card.stop === startStop - 1) : -1;
    if (asked >= 0) return asked;
    const start = readDeck(lessonId);
    const sorted = new Set([...start.known, ...start.again]);
    const first = deck.cards.findIndex((card) => !sorted.has(card.id));
    return first < 0 ? 0 : first;
  });
  const [turned, setTurned] = useState(false);
  const [solved, setSolved] = useState(false);
  const [value, setValue] = useState('');
  const [tried, setTried] = useState([]);
  const [fb, setFb] = useState(null); // { ok, text }
  const [shown, setShown] = useState(0); // counts the displays: a pick card is dealt anew at each
  // the STUDENT's effects switch (SOUND.md): this key and the nav bar's say the same thing
  const [prefs, setPrefs] = useSoundPrefs();
  const sound = prefs.fx;
  const audio = useRef(null);
  const inputRef = useRef(null);
  const play = useCallback(
    (name) => {
      if (!sound) return;
      audio.current ??= createDeckSound();
      audio.current.play(name);
    },
    [sound],
  );
  useEffect(() => () => audio.current?.close(), []);

  const byId = useMemo(() => new Map(deck.cards.map((card) => [card.id, card])), [deck]);
  const ended = at >= round.length;
  const card = ended ? null : byId.get(round[at]);
  const kind = card ? KIND[card.kind] : null;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- dealt anew at each DISPLAY of the card, not at each render
  const options = useMemo(() => (card?.kind === 'pick' ? deal(card) : []), [card?.id, shown]);

  const show = useCallback((index) => {
    setAt(index);
    setTurned(false);
    setSolved(false);
    setValue('');
    setTried([]);
    setFb(null);
    setShown((n) => n + 1);
  }, []);
  // a typed card takes the keyboard as it arrives
  useEffect(() => {
    if (card?.kind === 'type' && !solved) inputRef.current?.focus({ preventScroll: true });
  }, [card?.id, card?.kind, shown, solved]);
  useEffect(() => {
    if (ended) play('win');
  }, [ended, play]);

  const turn = () => {
    if (!card || turned || !isTurned(card)) return;
    setTurned(true);
    setFb({ ok: null, text: L.say.sort });
    play('flip');
  };
  const sort = (pile) => {
    if (!card) return;
    if (pile === 'known' && !turned) return;
    const next = sortCard(piles, card.id, pile);
    setPiles(next);
    writeDeck(lessonId, next);
    play(pile === 'known' ? 'known' : 'again');
    show(at + 1);
  };
  const answer = (given) => {
    if (!card || solved) return;
    const verdict = judge(card, given);
    if (verdict.ok) {
      setSolved(true);
      setTurned(true);
      setFb({ ok: true, text: verdict.why });
      play('ok');
      return;
    }
    if (card.kind === 'pick') setTried((list) => [...list, given]);
    setFb({ ok: false, text: verdict.why });
    if (!verdict.empty) play('no');
    if (card.kind === 'type') inputRef.current?.select();
  };

  const keys = useRef(null);
  keys.current = { card, turned, solved, ended, options, at, round };
  useEffect(() => {
    const onKey = (event) => {
      const k = keys.current;
      if (event.altKey || event.ctrlKey || event.metaKey || k.ended || !k.card) return;
      const typing = event.target?.tagName === 'INPUT' && !k.solved;
      const turnable = isTurned(k.card) && !k.turned;
      if (event.key === 'ArrowUp' && k.at > 0) show(k.at - 1);
      else if (event.key === 'ArrowDown') show(k.at + 1);
      else if ((event.key === ' ' || event.key === 'Enter') && turnable) turn();
      else if (event.key === 'Enter' && k.solved) sort('known');
      else if (typing) return;
      else if (event.key === 'ArrowRight') {
        if (turnable) turn();
        else if (k.turned) sort('known');
        else return;
      } else if (event.key === 'ArrowLeft') {
        if (turnable) return;
        sort('again');
      } else if (k.card.kind === 'pick' && /^[1-9]$/.test(event.key) && k.options[Number(event.key) - 1]) {
        const option = k.options[Number(event.key) - 1];
        if (!tried.includes(option.index)) answer(option.index);
      } else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const fit = useFitMath(`${card?.id}:${turned}:${shown}`);
  const allAgain = deck.cards.filter((c) => piles.again.includes(c.id)).map((c) => c.id);
  // right: the card's back says why, Zéro only says so
  const say = (fb?.ok ? L.right : fb?.text) ?? (card ? L.say[card.kind] : '');
  const restart = (ids) => {
    setRound(ids);
    show(0);
  };

  return (
    <PortStage
      screen="revision"
      data-revision-deck={lessonId}
      data-deck-at={ended ? 'end' : card.id}
      data-full={full ? '' : undefined}
    >
      <Scene aria-hidden="true">
        <Draw html={desk()} />
      </Scene>
      <PortHead
        back={lessonPath ? { to: lessonPath, label: <MathLabel>{lesson?.title ?? L.back}</MathLabel> } : null}
        title={L.title}
      >
        {!ended && (
          <span className="pt-dk-count" data-deck-count>
            {L.count(at + 1, round.length)}
          </span>
        )}
        <button
          type="button"
          className="pt-round pt-tool"
          onClick={() => window.print()}
          aria-label={L.print}
          title={L.print}
          data-revision-print
        >
          <Printer size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="pt-round pt-tool"
          aria-pressed={sound}
          aria-label={L.sound}
          title={L.sound}
          onClick={() => {
            setPrefs({ fx: !sound });
          }}
          data-deck-sound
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

      {/* the two trays: where a card goes once he has seen its back */}
      {['again', 'known'].map((pile) => {
        const n = deck.cards.filter((c) => piles[pile].includes(c.id)).length;
        const can = !ended && (pile === 'again' ? !(isTurned(card) && !turned) : turned);
        const line = pile === 'known' ? L.ofAll(n, deck.cards.length) : L.cards(n);
        return (
          <button
            type="button"
            key={pile}
            className={`pt-dk-tray pt-${pile}${can ? ' pt-can' : ''}`}
            disabled={!can}
            onClick={() => sort(pile)}
            aria-label={`${L[pile]}, ${line}`}
            data-deck-tray={pile}
            data-deck-pile={pile}
          >
            <svg
              viewBox="0 0 200 236"
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: trayArt(pile, n, L[pile], line, can) }}
            />
          </button>
        );
      })}

      {card && (
        <div className="pt-dk-table" ref={fit}>
          <svg
            className="pt-dk-pile"
            viewBox="0 0 740 380"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: pileArt(round.length - at - 1) }}
          />
          <div
            className={`pt-dk-card${turned ? ' pt-turned' : ''}${fb?.ok === false ? ' pt-miss' : ''}`}
            key={`${card.id}:${shown}`}
            style={{ '--c': kind.hue }}
            data-deck-card={card.id}
            data-deck-kind={card.kind}
            data-deck-turned={turned ? '1' : '0'}
          >
            {['front', 'back'].map((side) => (
              <section className={`pt-dk-face pt-${side}`} key={side} aria-hidden={(side === 'back') !== turned}>
                <header>
                  <b>{kind.tag}</b>
                  <span>
                    <MathText>{deck.stops[card.stop].title}</MathText>
                  </span>
                  <em>{L.stopLine(card.n + 1, deck.stops[card.stop].cards.length)}</em>
                </header>
                <div className={`pt-dk-body${figOn(card, side) ? ' pt-with-fig' : ''}`}>
                  <div className="pt-dk-text" data-fit-height>
                    {side === 'front' ? (
                      <Front
                        card={card}
                        value={value}
                        setValue={setValue}
                        onCheck={() => answer(value)}
                        options={options}
                        tried={tried}
                        onPick={answer}
                        solved={solved}
                        inputRef={inputRef}
                      />
                    ) : (
                      turned && <Back card={card} why={fb?.ok ? fb.text : ''} />
                    )}
                  </div>
                  {figOn(card, side) && <div className="pt-dk-fig" dangerouslySetInnerHTML={{ __html: card.fig }} />}
                </div>
              </section>
            ))}
          </div>
          <div className="pt-dk-foot">
            <ZeroArt pose={fb?.ok ? 'cheer' : 'hello'} hat={hat} className="pt-dk-zero" />
            <p
              className={`pt-dk-say${fb?.ok === false ? ' pt-no' : fb?.ok ? ' pt-yes' : ''}`}
              key={`${fb?.text}:${tried.length}`}
              aria-live="polite"
              data-deck-say
            >
              <MathText>{say}</MathText>
            </p>
            {isTurned(card) && !turned && (
              <button type="button" className="pt-go" onClick={turn} data-deck-turn>
                {L.turn}
              </button>
            )}
            {solved && (
              <button type="button" className="pt-go" onClick={() => sort('known')} data-deck-next>
                {L.next}
              </button>
            )}
          </div>
        </div>
      )}

      {ended && (
        <div className="pt-card pt-dk-end" data-deck-end>
          <ZeroArt pose="cheer" hat={hat} className="pt-dk-cheer" />
          <h2>{L.endTitle}</h2>
          <p>{allAgain.length ? L.endSome(allAgain.length) : L.endAll}</p>
          <ul className={deck.stops.length > 5 ? 'pt-two-cols' : undefined}>
            {deck.stops.map((stop) => {
              const known = stop.cards.filter((c) => piles.known.includes(c.id)).length;
              const again = stop.cards.filter((c) => piles.again.includes(c.id)).length;
              return (
                <li key={stop.id}>
                  <b>
                    <MathText>{deck.stops.length > 5 ? stop.name : stop.title}</MathText>
                  </b>
                  <span className="pt-dk-minis">
                    {stop.cards.map((c) => (
                      <i key={c.id} className={markOf(piles, c.id)} />
                    ))}
                  </span>
                  <em>
                    {again
                      ? `${again} à revoir`
                      : known === stop.cards.length
                        ? 'Tout su'
                        : `${known} sur ${stop.cards.length}`}
                  </em>
                </li>
              );
            })}
          </ul>
          <div className="pt-keys">
            {allAgain.length > 0 && (
              <button type="button" className="pt-go" onClick={() => restart(allAgain)} data-deck-redo>
                {L.redo(allAgain.length)}
              </button>
            )}
            <button
              type="button"
              className={allAgain.length > 0 ? 'pt-key' : 'pt-go'}
              onClick={() => restart(deck.cards.map((c) => c.id))}
              data-deck-restart
            >
              {L.restart}
            </button>
            {lessonPath && (
              <Link className="pt-link" to={lessonPath}>
                {L.home}
              </Link>
            )}
          </div>
        </div>
      )}

      {/* along the desk's edge: a stop per idea, a small card per card, where he is */}
      <div className="pt-dk-stops" data-deck-road>
        {deck.stops.map((stop) => (
          <button
            type="button"
            key={stop.id}
            className={`pt-dk-stop${card?.stop === stop.index ? ' pt-on' : ''}`}
            aria-current={card?.stop === stop.index ? 'true' : undefined}
            onClick={() => {
              const index = round.findIndex((id) => byId.get(id).stop === stop.index);
              if (index >= 0) show(index);
            }}
            data-deck-stop={stop.id}
          >
            <b>{stop.index + 1}</b>
            <span>{stop.name}</span>
            <span className="pt-dk-minis">
              {stop.cards.map((c) => (
                <i
                  key={c.id}
                  className={`${markOf(piles, c.id)}${card?.id === c.id ? ' pt-on' : ''}${round.includes(c.id) ? '' : ' pt-out'}`}
                />
              ))}
            </span>
          </button>
        ))}
      </div>
      <p className="pt-dk-keys">{L.keys}</p>
    </PortStage>
  );
}
