/**
 * A LESSON OF METHOD of « Le labo des énigmes » (THINKING_LAB.md « Lessons of method »; owner, 2026-12-14: « lessons
 * will be designed as interactive ones like the lessons of 3e with voice, animation »). One step of his SMART protocol,
 * LIVED on real exercises then STATED in a big window (experience first — owner, 2026-12-03), every sentence said by
 * Zéro. The lesson is a list of stages, each a script of beats on a scene family: `director.js` plays it, as it plays
 * a challenge. No gate, no answer judged by the server: a lesson teaches, the challenges test.
 *
 * The rail is the lesson's map (owner, 2026-12-07): he opens any stage he has already reached. Where he was: the
 * server keeps the highest stage reached; this device keeps the beat that was waiting for him inside it, and the
 * stage is replayed unseen up to that beat (`run(beats, { from })`).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fetchLessonClip } from '../../../services/thinkingLabService';
import { SCENES } from './scenes';
import { Hud, Notebook, RuleWindow, Zero, Zone, fx, place, usePlayer, useStage } from './core';

export default function VoicedLesson({ lesson, progress, token, onProgress }) {
  const { t } = useTranslation('thinking');
  const Scene = SCENES[lesson.scene.family];
  const last = lesson.stages.length - 1;
  const stageBox = useStage();
  const { root, box, isFullscreen } = stageBox;

  const [view, setView] = useState('cover'); // cover | play | won
  const [at, setAt] = useState(() => Math.min(progress.stage, last)); // the stage on screen
  const [reached, setReached] = useState(progress.stage);
  const placeKey = `lesson.${lesson.id}`;
  const cursor = useRef({ stage: at });

  const fetchClip = useCallback((line) => fetchLessonClip(token, lesson.id, line), [token, lesson.id]);
  const player = usePlayer({
    fetchClip,
    lines: lesson.lines,
    on: {
      card: () => {
        place.write(placeKey, null);
        setView('won');
        onProgress(last, true);
      },
      at: (i) => place.write(placeKey, { stage: cursor.current.stage, beat: i }),
    },
  });
  const { talking, notebook, rule, clips, hush, director, sceneRef, clear } = player;

  useEffect(() => {
    clips.preload(Object.keys(lesson.lines));
  }, [clips, lesson]);

  /** Play stage `i` from beat `from`, then the stages after it, to the card. */
  const play = useCallback(
    async (i, from = 0) => {
      setView('play');
      for (let s = i; s <= last; s += 1) {
        cursor.current.stage = s;
        setAt(s);
        setReached((r) => Math.max(r, s));
        if (s > 0) onProgress(s, false);
        clear();
        await sceneRef.current?.stop();
        const ended = await director.run(lesson.stages[s].beats, { from: s === i ? from : 0 });
        if (!ended) return;
        place.write(placeKey, { stage: s + 1, beat: 0 });
      }
    },
    [director, lesson, last, clear, sceneRef, onProgress, placeKey],
  );

  const start = (fresh) => {
    fx('tap');
    hush();
    const kept = fresh ? null : place.read(placeKey);
    if (fresh) place.write(placeKey, null);
    // The device's memory is trusted only inside what the server says he reached.
    const stage = kept && kept.stage <= Math.max(reached, progress.stage) && kept.stage <= last ? kept.stage : fresh ? 0 : Math.min(progress.stage, last);
    play(stage, kept && kept.stage === stage ? Math.min(kept.beat, lesson.stages[stage].beats.length - 1) : 0);
  };

  const open = (i) => {
    if (i > reached || i === at) return;
    fx('tap');
    hush();
    play(i, 0);
  };

  const began = progress.stage > 0 || place.read(placeKey) !== null;

  return (
    <div ref={root} className="tlp lesson" style={{ height: isFullscreen ? '100vh' : box.h }} data-tl-stage={view} data-tl-lesson-stage={at} data-tl-talking={talking ?? ''}>
      <div className="tlp-stage" style={{ transform: `translate(${box.x}px,${box.y}px) scale(${box.k})` }}>
        <Scene ref={sceneRef} props={lesson.scene.props} sandbox={null} say={player.speak} hush={hush} fx={fx} />

        <Hud t={t} back="/espace/enigmes/methode" backLabel={t('lesson.back')} chip={t('lesson.chip', { letter: lesson.letter, title: lesson.title })} player={player} stage={stageBox} />

        <div className="tlp-rail" data-tl-rail>
          {lesson.stages.map((s, i) =>
            i <= reached && i !== at && view === 'play' ? (
              <button key={s.title} type="button" data-tl-rail-stage={i} onClick={() => open(i)}>{s.title}</button>
            ) : (
              <span key={s.title} className={i === at && view !== 'cover' ? 'on' : i <= reached ? 'ok' : ''} title={i > reached ? t('lesson.stageLocked') : undefined}>{s.title}</span>
            ),
          )}
        </div>

        {view !== 'cover' && <Zero t={t} player={player} />}

        <div className="tlp-work">
          {view !== 'cover' && (
            <>
              <RuleWindow rule={rule} />
              {!rule && notebook.length > 0 && <Notebook title={t('lesson.notebook')} lines={notebook} />}
              <Zone t={t} player={player} />
            </>
          )}
        </div>

        {view === 'cover' && (
          <div className="tlp-over" data-tl-cover>
            <div>
              <h1 className="tlp-toon"><span className="bl">{lesson.letter}</span> · {lesson.title}</h1>
              <p><b>{lesson.tagline}</b><br />{t('lesson.coverA')} {t('lesson.coverB')}</p>
              <div className="row">
                {began && <button type="button" className="tlp-btn" data-tl-restart onClick={() => start(true)}>{t('lesson.restart')}</button>}
                <button type="button" className="tlp-btn y" data-tl-start style={{ height: 60, fontSize: 22, padding: '0 34px' }} onClick={() => start(false)}>{began ? t('lesson.resume') : t('lesson.start')}</button>
              </div>
            </div>
          </div>
        )}
        {view === 'won' && (
          <div className="tlp-over" data-tl-won>
            <div>
              <h1 className="tlp-toon" style={{ fontSize: 46, marginBottom: 18 }}>{t('lesson.wonA')} <span className="bl">{t('lesson.wonB')}</span></h1>
              <div className="tlp-mcard">
                <small>{t('voiced.tool')}</small>
                <b>{lesson.card.title}</b>
                <p>{lesson.card.text}</p>
              </div>
              <div className="row">
                <button type="button" className="tlp-btn" onClick={() => start(true)}>{t('lesson.again')}</button>
                <Link className="tlp-btn y" to="/espace/enigmes/methode">{t('lesson.backList')}</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
