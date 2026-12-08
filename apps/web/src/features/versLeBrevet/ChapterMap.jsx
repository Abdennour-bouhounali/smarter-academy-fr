import { useState } from 'react';
import { Bar, Confetti, Key, Rich } from './parts';
import { T } from './text';

/**
 * « Vers le brevet » — THE CHAPTER ON ONE SCREEN. One tile per lesson, joined by what one lesson gives the next
 * (« je relie ce que j'ai appris »). A tile shows its rule in one line and its key words; touched, it opens the lesson's
 * revision screen. Free order, nothing to pass: a rapid revision, not a lesson (owner, 2026-11-26). Where each tile
 * stands and where each line runs is the unit's (`unit.map`); a tile's colour is its rank (`data-tone`).
 */
export function ChapterMap({ unit, seen, onOpen, onNext }) {
  const all = seen.length === unit.lessons.length;
  return (
    <>
      <div className="vb-main vb-main--one">
        <div className="vb-map">
          <svg className="vb-map__lines" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
            {unit.map.links.map((l) => (
              <path key={l.id} d={l.d} />
            ))}
          </svg>
          {unit.map.links.map((l) => (
            <span key={l.id} className="vb-map__link" style={{ left: l.left, top: l.top }}>
              {unit.links[l.id]}
            </span>
          ))}
          {unit.lessons.map((lesson, i) => (
            <button
              type="button"
              key={lesson.id}
              className={`vb-tile${seen.includes(lesson.id) ? ' is-seen' : ''}`}
              data-lesson={lesson.id}
              data-tone={i}
              style={unit.map.tiles[lesson.id]}
              onClick={() => onOpen(lesson.id)}
            >
              <span className="vb-tile__n">{i + 1}</span>
              <b>{lesson.title}</b>
              <span className="vb-tile__rule">
                <Rich>{lesson.short}</Rich>
              </span>
              <span className="vb-chips">
                {lesson.words.slice(0, 3).map((word) => (
                  <i key={word.w}>{word.w}</i>
                ))}
              </span>
            </button>
          ))}
          <div className="vb-map__then" style={unit.map.then}>
            <b>{T.mapSeen(seen.length, unit.lessons.length)}</b>
            <span>{T.mapThen}</span>
          </div>
        </div>
      </div>
      <Bar mood={all ? 'win' : 'idle'} say={all ? T.mapAll(unit.lessons.length) : T.mapIntro}>
        <Key kind={all ? 'go' : 'main'} onClick={onNext}>
          {T.toSolved}
        </Key>
      </Bar>
    </>
  );
}

/**
 * One lesson's revision: the idea, the rule with its example, the trap, the words — and the rule done once with the
 * unit's own manipulation (`lesson.Manip`, given `{ tell, win, theme, sound }`). A manipulation that holds an engine only
 * one copy may hold (`lesson.oneAtATime`) waits, while `live` is false, behind a « Jouer » key (`onPlay`).
 */
export function LessonBody({ lesson, tell, win, look, live = true, onPlay, note = null }) {
  const [word, setWord] = useState(null);
  const { Manip } = lesson;
  const waits = lesson.oneAtATime && !live;
  return (
    <div className="vb-main">
      <div className="vb-col">
        <div className="vb-panel vb-idea">
          <h4>{T.idea}</h4>
          <p>
            <Rich>{lesson.idea}</Rich>
          </p>
        </div>
        <div className="vb-panel vb-rule">
          <h4>{T.rule}</h4>
          <p>
            <Rich>{lesson.rule}</Rich>
          </p>
          <p className="vb-example">
            <Rich>{lesson.example}</Rich>
          </p>
        </div>
        <div className="vb-panel vb-trap">
          <h4>{T.trap}</h4>
          <p>
            <Rich>{lesson.trap}</Rich>
          </p>
        </div>
        <div className="vb-words">
          <h4>{T.words}</h4>
          <div className="vb-chips">
            {lesson.words.map((item, k) => (
              <button
                type="button"
                key={item.w}
                aria-pressed={word === k}
                onClick={() => setWord(word === k ? null : k)}
              >
                {item.w}
              </button>
            ))}
          </div>
          <p className="vb-def">{word === null ? T.wordHint : lesson.words[word].d}</p>
        </div>
      </div>
      <div className="vb-panel vb-stage">
        <h4>{T.yourTurn}</h4>
        {waits ? (
          <div className="vb-manip vb-manip--wait">
            <p className="vb-wait">
              <Rich>{lesson.manip}</Rich>
            </p>
            <div className="vb-keys">
              <Key kind="go" data-vb-play={lesson.id} onClick={onPlay}>
                {T.play}
              </Key>
            </div>
            <p className="vb-wait__one">{T.playOne}</p>
          </div>
        ) : (
          <Manip tell={tell} win={win} theme={look.theme} sound={look.sound} />
        )}
        {!waits && note}
      </div>
    </div>
  );
}

/** One lesson on ONE screen (the presentation by screens). */
export function LessonSheet({ lesson, look, play, onPoints, onClose }) {
  const [say, setSay] = useState(lesson.manip);
  const [mood, setMood] = useState('idle');
  const [burst, setBurst] = useState(0);

  const tell = (text, face = 'idle', sound = null) => {
    setSay(text);
    setMood(face);
    if (sound) play(sound);
  };
  // `quiet`: the manipulation sounded its own success
  const win = (text, { quiet = false } = {}) => {
    tell(text, 'win', quiet ? null : 'win');
    if (!burst) onPoints(10);
    setBurst((b) => b + 1);
  };

  return (
    <>
      <LessonBody lesson={lesson} tell={tell} win={win} look={look} />
      <Bar mood={mood} say={say}>
        <Key kind="go" onClick={onClose}>
          {T.backToMap}
        </Key>
      </Bar>
      <Confetti run={burst} />
    </>
  );
}
