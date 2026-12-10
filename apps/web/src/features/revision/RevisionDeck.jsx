/**
 * « RÉVISION » — THE STUDENT'S DECK (owner, 2026-12-09: ONE mode, slides, nothing scrolls, « a huge innovation and
 * creativity »; his choice of 2026-12-10: « mix of A and B »; REVISION_PAGE.md §4). A hub screen beside the nav bar,
 * the whole screen only on his click. The round of « La tournée »: a road of stops under the table, one idea of the
 * lesson per stop, Zéro riding from card to card. The cards of « Les cartes »: one big card on the table that TURNS,
 * and two trays — « À revoir » on the left, « Je sais » on the right — where he sorts it. The rhythm of a stop: the
 * rule, comme au brevet, the trap, à toi. A card he answers turns only when he is right; a wrong answer gets its
 * reason, never the right one. Arrow keys drive everything. Nothing is sent: the piles stay in his browser.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Maximize2, Minimize2, Printer, Volume2, VolumeX } from 'lucide-react';
import { getLessonById, getLessonPath } from '@smarter-academy/core';
import MathLabel from '../../lessons/common/components/MathLabel';
import MathText from '../../lessons/common/components/MathText';
import { useGameFull } from '../../components/student/GameSpaceFrame';
import HubStage, { Art, Scene, Zero, prefersLessMotion } from '../hub/HubStage';
import { skyScene, zFace, zStand } from '../hub/doorArt';
import '../hub/hubDoors.css';
import { deal, isTurned, judge, readDeck, sortCard, writeDeck } from './deck';
import { createDeckSound } from './deckSound';
import { useSoundPrefs } from '../../sound/useSound';
import './revisionDeck.css';

const NB = ' ';
const KIND = {
  rule: { tag: 'La règle', c: '#3b6cf6', bg: '#dde5fb' },
  brevet: { tag: 'Comme au brevet', c: '#19a3a8', bg: '#cdeeee' },
  trap: { tag: 'Le piège', c: '#e86fa3', bg: '#fde4ee' },
  type: { tag: 'À toi', c: '#f2b84b', bg: '#fff3c4' },
  pick: { tag: 'À toi', c: '#f2b84b', bg: '#fff3c4' },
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
  typeHint: '⌨ tape le nombre',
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
  keys: '← À revoir · → Je sais · Espace : retourner · ↑ ↓ : carte d’avant, d’après',
  endTitle: 'Tournée finie !',
  endAll: 'Toutes les cartes sont dans « Je sais ». Bravo.',
  endSome: (n) => `${n}${NB}carte${n > 1 ? 's' : ''} t’${n > 1 ? 'attendent' : 'attend'} dans « À revoir ».`,
  redo: (n) => `Refaire ${n > 1 ? `les ${n} cartes` : 'la carte'} à revoir`,
  restart: 'Refaire toute la tournée',
  home: 'Retour à la leçon',
  stopLine: (k, n) => `${k} sur ${n}`,
};

/** « A formula is one line »: one wider than its box is set smaller until it fits. */
function useFit(dep) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    for (const node of el.querySelectorAll('[data-fit]')) {
      node.style.fontSize = '';
      const room = node.clientWidth;
      const need = node.scrollWidth;
      // in pixels of ITS OWN size: a percentage would count from its parent's
      if (need > room + 1)
        node.style.fontSize = `${(parseFloat(getComputedStyle(node).fontSize) * Math.max(0.6, room / need)).toFixed(1)}px`;
    }
  }, [dep]);
  return ref;
}

const Lines = ({ lines, className }) =>
  [].concat(lines ?? []).map((line, k) => (
    <p key={k} className={className}>
      <MathText>{line}</MathText>
    </p>
  ));

function Front({ card, value, setValue, onCheck, options, tried, onPick, solved, inputRef }) {
  if (card.kind === 'rule')
    return (
      <p className="hb-dk-ask">
        <MathText>{card.ask}</MathText>
      </p>
    );
  if (card.kind === 'brevet')
    return (
      <div className="hb-dk-subject">
        <Lines lines={card.ask} />
      </div>
    );
  if (card.kind === 'trap')
    return (
      <div className="hb-dk-claim">
        <Lines lines={card.ask} />
      </div>
    );
  if (card.kind === 'type')
    return (
      <>
        <div className="hb-dk-q">
          <Lines lines={card.ask} />
        </div>
        <form
          className="hb-dk-type"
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
          <label>
            <input
              ref={inputRef}
              inputMode="decimal"
              autoComplete="off"
              value={value}
              disabled={solved}
              onChange={(event) => setValue(event.target.value)}
              aria-label="Ta réponse"
              data-deck-input
            />
            <small>{L.typeHint}</small>
          </label>
          {card.unit && (
            <span>
              <MathText>{card.unit}</MathText>
            </span>
          )}
          <button type="submit" className="hb-btn hb-y" disabled={solved} data-deck-check>
            {L.check}
          </button>
        </form>
      </>
    );
  return (
    <>
      <div className="hb-dk-q">
        <Lines lines={card.ask} />
      </div>
      <div className="hb-dk-opts" data-deck-options>
        {options.map((option, k) => (
          <button
            type="button"
            key={option.index}
            className={`hb-dk-opt${tried.includes(option.index) ? ' hb-tried' : ''}`}
            disabled={solved || tried.includes(option.index)}
            onClick={() => onPick(option.index)}
            data-deck-option={option.index}
          >
            <kbd>{k + 1}</kbd>
            <span data-fit>
              <MathText>{option.text}</MathText>
            </span>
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
        <Lines lines={card.body} className="hb-dk-rule" />
        {card.formula && (
          <div className="hb-dk-formula" data-fit>
            <MathText>{card.formula}</MathText>
          </div>
        )}
      </>
    );
  if (card.kind === 'brevet')
    return (
      <div className="hb-dk-copy">
        {[].concat(card.lines).map((line, k) => (
          <p key={k} style={{ '--dl': `${k * 0.35}s` }} data-fit>
            <MathText>{line}</MathText>
          </p>
        ))}
      </div>
    );
  if (card.kind === 'trap') return <Lines lines={card.why} className="hb-dk-rule" />;
  return (
    <>
      <p className="hb-dk-right">Bonne réponse{NB}!</p>
      {card.done && (
        <div className="hb-dk-formula" data-fit>
          <MathText>{card.done}</MathText>
        </div>
      )}
      <p className="hb-dk-rule">
        <MathText>{why}</MathText>
      </p>
    </>
  );
}

/** A card's figure is on its BACK (on the front it would give the answer away), on both faces when it says `figFront`. */
const figOn = (card, side) => Boolean(card.fig) && (side === 'back' || Boolean(card.figFront));

// the road under the table: from x = 150 to 1230, the flag after it
const X0 = 150;
const X1 = 1230;
const stopX = (s, n) => X0 + (s * (X1 - X0)) / n + 22;
const cardX = (card, n) => stopX(card.stop, n) + 40 + card.n * 20;

export default function RevisionDeck({ lessonId, deck, startStop = null }) {
  const lesson = getLessonById(lessonId);
  const lessonPath = getLessonPath(lessonId);
  const [full, toggleFull] = useGameFull();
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
  const [moving, setMoving] = useState(false);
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
  const nStops = deck.stops.length;

  const show = useCallback((index) => {
    setAt(index);
    setTurned(false);
    setSolved(false);
    setValue('');
    setTried([]);
    setFb(null);
    setShown((n) => n + 1);
    setMoving(true);
  }, []);
  useEffect(() => {
    if (!moving) return undefined;
    const timer = window.setTimeout(() => setMoving(false), 700);
    return () => window.clearTimeout(timer);
  }, [moving, at]);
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

  const scene = useMemo(() => skyScene(626), []);
  const face = useMemo(() => zFace(), []);
  const cheer = useMemo(() => zStand('hb-cheer'), []);
  const fit = useFit(`${card?.id}:${turned}:${shown}`);
  const againIds = round.filter((id) => piles.again.includes(id));
  const allAgain = deck.cards.filter((c) => piles.again.includes(c.id)).map((c) => c.id);
  const knownCount = deck.cards.filter((c) => piles.known.includes(c.id)).length;
  const zeroX = ended ? X1 + 44 : cardX(card, nStops);
  const say = fb?.text ?? (card ? L.say[card.kind] : '');
  const restart = (ids) => {
    setRound(ids);
    show(0);
  };

  return (
    <HubStage
      screen="revision"
      data-revision-deck={lessonId}
      data-deck-at={ended ? 'end' : card.id}
      data-full={full ? '' : undefined}
    >
      <Scene html={scene} />
      <div className="hb-hud">
        {lessonPath && (
          <Link className="hb-btn" to={lessonPath} data-deck-home>
            ‹ {L.back}
          </Link>
        )}
        <h1 className="hb-toon hb-dk-title">{L.title}</h1>
        <span className="hb-chip hb-dk-lesson">
          <MathLabel>{lesson?.title ?? lessonId}</MathLabel>
        </span>
        <span className="hb-sp" />
        {!ended && (
          <span className="hb-chip" data-deck-count>
            {L.count(at + 1, round.length)}
          </span>
        )}
        <button
          type="button"
          className="hb-btn hb-sq"
          onClick={() => window.print()}
          aria-label={L.print}
          title={L.print}
          data-revision-print
        >
          <Printer aria-hidden="true" />
        </button>
        <button
          type="button"
          className="hb-btn hb-sq"
          aria-pressed={sound}
          aria-label={L.sound}
          title={L.sound}
          onClick={() => {
            setPrefs({ fx: !sound });
          }}
          data-deck-sound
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

      {/* the two trays: where a card goes once he has seen its back */}
      {['again', 'known'].map((pile) => {
        const n = deck.cards.filter((c) => piles[pile].includes(c.id)).length;
        const can = !ended && (pile === 'again' ? !(isTurned(card) && !turned) : turned);
        return (
          <button
            type="button"
            key={pile}
            className={`hb-dk-tray hb-${pile}${can ? ' hb-can' : ''}`}
            disabled={!can}
            onClick={() => sort(pile)}
            data-deck-tray={pile}
          >
            <span className="hb-dk-pile" aria-hidden="true">
              {Array.from({ length: Math.min(n, 6) }, (_, k) => (
                <i key={k} style={{ '--k': k }} />
              ))}
            </span>
            <b>{pile === 'again' ? `← ${L.again}` : `${L.known} →`}</b>
            <small data-deck-pile={pile}>{n}</small>
          </button>
        );
      })}

      {card && (
        <div className="hb-dk-table" ref={fit}>
          <div
            className={`hb-dk-card${turned ? ' hb-turned' : ''}${fb?.ok === false ? ' hb-miss' : ''}`}
            key={`${card.id}:${shown}`}
            style={{ '--c': kind.c, '--bg': kind.bg }}
            data-deck-card={card.id}
            data-deck-kind={card.kind}
            data-deck-turned={turned ? '1' : '0'}
          >
            {['front', 'back'].map((side) => (
              <section className={`hb-dk-face hb-${side}`} key={side} aria-hidden={(side === 'back') !== turned}>
                <header>
                  <i>{kind.tag}</i>
                  <span>
                    <MathText>{deck.stops[card.stop].title}</MathText>
                  </span>
                  <em>{L.stopLine(card.n + 1, deck.stops[card.stop].cards.length)}</em>
                </header>
                <div className={`hb-dk-body${figOn(card, side) ? ' hb-with-fig' : ''}`}>
                  <div className="hb-dk-text">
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
                  {figOn(card, side) && <Art className="hb-dk-fig" html={card.fig} />}
                </div>
              </section>
            ))}
          </div>
          <div className="hb-dk-foot">
            <Art className="hb-dk-zs" html={face} />
            <div
              className={`hb-bub${fb?.ok === false ? ' hb-no' : fb?.ok ? ' hb-yes' : ''}`}
              key={`${fb?.text}:${tried.length}`}
              aria-live="polite"
              data-deck-say
            >
              <MathText>{say}</MathText>
            </div>
            {isTurned(card) && !turned && (
              <button type="button" className="hb-btn hb-y" onClick={turn} data-deck-turn>
                {L.turn}
              </button>
            )}
            {solved && (
              <button type="button" className="hb-btn hb-y" onClick={() => sort('known')} data-deck-next>
                {L.next} →
              </button>
            )}
          </div>
        </div>
      )}

      {ended && (
        <div className="hb-dk-end hb-pop" data-deck-end>
          <Art className="hb-dk-cheer" html={cheer} />
          <h2 className="hb-toon">{L.endTitle}</h2>
          <p>{allAgain.length ? L.endSome(allAgain.length) : L.endAll}</p>
          <ul>
            {deck.stops.map((stop) => {
              const known = stop.cards.filter((c) => piles.known.includes(c.id)).length;
              const again = stop.cards.filter((c) => piles.again.includes(c.id)).length;
              return (
                <li key={stop.id}>
                  <b>
                    <MathText>{stop.title}</MathText>
                  </b>
                  <span className="hb-dk-bar">
                    {stop.cards.map((c) => (
                      <i
                        key={c.id}
                        className={piles.known.includes(c.id) ? 'hb-k' : piles.again.includes(c.id) ? 'hb-a' : ''}
                      />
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
          <div className="hb-dk-endkeys">
            {allAgain.length > 0 && (
              <button type="button" className="hb-btn hb-y" onClick={() => restart(allAgain)} data-deck-redo>
                {L.redo(allAgain.length)}
              </button>
            )}
            <button
              type="button"
              className="hb-btn"
              onClick={() => restart(deck.cards.map((c) => c.id))}
              data-deck-restart
            >
              {L.restart}
            </button>
            {lessonPath && (
              <Link className="hb-btn" to={lessonPath}>
                {L.home}
              </Link>
            )}
          </div>
        </div>
      )}

      {/* the road: a stop per idea, a dot per card, Zéro where he is */}
      <div className="hb-dk-road" data-deck-road>
        <span className="hb-dk-line" />
        {deck.stops.map((stop) => (
          <button
            type="button"
            key={stop.id}
            className={`hb-dk-stop${card?.stop === stop.index ? ' hb-on' : ''}`}
            style={{ left: stopX(stop.index, nStops) }}
            onClick={() => {
              const index = round.findIndex((id) => byId.get(id).stop === stop.index);
              if (index >= 0) show(index);
            }}
            data-deck-stop={stop.id}
          >
            <i>{stop.index + 1}</i>
            <span>{stop.name}</span>
          </button>
        ))}
        {deck.cards.map((c) => (
          <u
            key={c.id}
            className={`${piles.known.includes(c.id) ? 'hb-k' : piles.again.includes(c.id) ? 'hb-a' : ''}${card?.id === c.id ? ' hb-on' : ''}${round.includes(c.id) ? '' : ' hb-out'}`}
            style={{ left: cardX(c, nStops) }}
          />
        ))}
        <span className="hb-dk-flag" style={{ left: X1 + 40 }} aria-hidden="true" />
        <div className={`hb-dk-z${moving && !prefersLessMotion() ? ' hb-rev' : ''}`} style={{ left: zeroX - 104 }}>
          <Zero />
        </div>
        <p className="hb-dk-keys">{L.keys}</p>
        <span className="hb-dk-score" data-deck-known>
          {`${knownCount}${NB}/${NB}${deck.cards.length}`}
          {againIds.length > 0 && <small> · {againIds.length} à revoir</small>}
        </span>
      </div>
    </HubStage>
  );
}
