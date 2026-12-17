/**
 * THE EXERCISES OF A LESSON, DRAWN (founder, 2026-12-17; docs/architecture/STUDENT_HUB.md §0bis) — five boats at anchor,
 * one per level; the advised one flies a flag and its green hull is the key of the page. His medals and what he has shown
 * stand on the quay, each opens a sheet. The student's page only, on a wide window: the teacher and a narrow window keep
 * the plain page (PracticeHub.jsx, which holds every request and hands everything down).
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PortStage, { Draw, Icon, Scene } from '../hub/PortStage';
import { Pager, Sheet, usePages } from '../hub/PortKit';
import { fitText } from '../hub/portArt';
import SettingsButton from '../settings/SettingsButton';
import MathLabel from '../../lessons/common/components/MathLabel';
import { resolveMasteryState, reasonLabel, freshnessLabel } from '../../lessons/common/components/LearningPointMastery';
import { fx } from '../../sound/service';
import { useExamCounts } from './exam/ExamLevelCards';
import { rankFor } from './exam/medals';
import { STAR_COUNT, masteryStage, practiceRatios } from './learningPointProgress';
import { anchorage, levelBoat, medalArt, moorings, quayThing } from './practiceArt';
import './portPractice.css';

const MEDALS = ['gold', 'silver', 'bronze'];

/** One medal, anywhere in a page of the port. */
export const PortMedal = ({ medal, ...props }) => (
  <svg className="pt-medal" viewBox="0 0 80 104" aria-hidden="true" {...props} dangerouslySetInnerHTML={{ __html: medalArt(medal) }} />
);

/** The stars of a savoir-faire: lit as far as the state the server gave. */
function PortStars({ stage }) {
  return (
    <span className="pt-stars" aria-hidden="true">
      {Array.from({ length: STAR_COUNT }, (_, k) => (
        <svg key={k} viewBox="0 0 24 24" className={k < stage ? 'pt-lit' : undefined}>
          <path d="M12 2.8l2.8 5.9 6.4.9-4.7 4.5 1.2 6.4L12 17.4l-5.7 3.1 1.2-6.4L2.8 9.6l6.4-.9Z" />
        </svg>
      ))}
    </span>
  );
}

/** What he has shown on one savoir-faire: its stars, its state, why, and what he has done of it. */
export function PortPoint({ point }) {
  const { t } = useTranslation('student');
  const state = resolveMasteryState(point);
  const stage = masteryStage(point);
  const reason = state === 'reinforce' ? reasonLabel(point, t) : '';
  const freshness = state === 'mastered' && point.freshness && point.freshness !== 'fresh' ? freshnessLabel(point, t) : '';
  const { exercises, questions } = practiceRatios(point.practice);
  return (
    <li className="pt-point" data-mastery-state={state} data-learning-point={point.code} data-mastery-stage={stage}>
      <h3>
        <MathLabel>{point.title || t('practice.lp.untitled')}</MathLabel>
      </h3>
      <p className="pt-point-state" role="img" aria-label={t('practice.lp.starsAria', { state: t(`mastery.${state}`), stage, total: STAR_COUNT })}>
        <PortStars stage={stage} />
        <b>{t(`mastery.${state}`)}</b>
      </p>
      {point.practice && (
        <p className="pt-mut">
          <span className="pt-nb">
            {exercises.done}&nbsp;/&nbsp;{exercises.total} {t('practice.lp.exercises')}
          </span>{' '}
          <span className="pt-nb">
            {questions.done}&nbsp;/&nbsp;{questions.total} {t('practice.lp.questions')}
          </span>
        </p>
      )}
      {reason && <p>{reason}</p>}
      {freshness && <p>{freshness}</p>}
    </li>
  );
}

/** Why the page cannot open, or that it is on its way. */
export function PortPracticeNotice({ error, back, children }) {
  return (
    <PortStage screen="exos">
      <Scene aria-hidden="true">
        <Draw html={anchorage()} />
      </Scene>
      <div className="pt-card pt-note">
        <p role={error ? 'alert' : 'status'}>{error}</p>
        <Link className="pt-key pt-main" to={back}>
          {children}
        </Link>
      </div>
    </PortStage>
  );
}

/**
 * @param {object} lesson, levels, recommendedLevel, openSession, learningPoints  the server's overview
 * @param {object|null} medals  what he won in this lesson (exam lessons only)
 * @param {(level: number) => void} onStart   @param {number|null} busyLevel  the level being opened
 */
export default function PortPracticeHub({ lessonCode, lesson, levels, recommendedLevel, openSession, learningPoints, medals, lessonPath, coursesPath, onStart, busyLevel, error }) {
  const { t } = useTranslation('student');
  const [sheet, setSheet] = useState(null);
  const examCounts = useExamCounts(lessonCode, levels);
  const points = usePages(learningPoints, 3);
  const sorted = [...(levels ?? [])].sort((a, b) => a.level - b.level);
  const spots = moorings(sorted.length);
  const total = medals?.total ?? { gold: 0, silver: 0, bronze: 0, points: 0 };
  const rank = rankFor(total.points);
  const size = fitText(lesson.title, 1010, 1, 42, 28).size;

  const open = (id) => {
    fx('open');
    setSheet(id);
  };
  const close = () => {
    fx('close');
    setSheet(null);
  };
  const press = (act) => ({
    role: 'button',
    tabIndex: 0,
    onClick: act,
    onKeyDown: (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      act();
    },
  });

  const boats = sorted.map((level, k) => {
    const name = t(`practice.levelNames.${level.level}`, { defaultValue: t('practice.levelLabel', { level: level.level }) });
    const done = level.exerciseCount > 0 && level.completedCount >= level.exerciseCount;
    const advised = level.unlocked && level.level === recommendedLevel;
    // a session waits: « Reprendre » is then the green key of the page
    const look = !level.unlocked ? 'locked' : advised && !openSession ? 'next' : done ? 'done' : 'open';
    const why = k > 0 ? t('practice.levelLockedAfter', { level: sorted[k - 1].level }) : t('practice.levelLockedHint');
    const exam = examCounts[level.level] ?? 0;
    const note = exam > 0 ? t('practice.exam.hub.bemCount', { count: exam }) : '';
    const word = busyLevel === level.level ? t('practice.levelOpening') : done ? t('practice.levelAgain') : t('practice.levelStart');
    const won = medals?.levels?.[level.level] ?? null;
    const art = levelBoat({ ...spots[k], k, number: level.level, name, look, why, note, medals: won, keyWord: level.unlocked ? word : '', count: level.exerciseCount ? [level.completedCount, level.exerciseCount] : null, sub: level.exerciseCount ? t('practice.lp.exercises') : t('practice.levelExerciseNone') }); // prettier-ignore
    const label = `${t('practice.levelLabel', { level: level.level })}. ${name}.`;
    if (!level.unlocked)
      return (
        <g key={level.level} role="img" aria-label={`${label} ${why}`} data-practice-level={level.level} data-locked="true" data-lock-reason={level.reason ?? ''}>
          <Draw html={art} />
        </g>
      );
    const said = [
      advised && t('practice.levelRecommended'),
      done && t('practice.levelDone'),
      `${level.completedCount}\u00a0/\u00a0${level.exerciseCount} ${t('practice.lp.exercises')}`,
      note,
      won && t('practice.medals.trayLabel', won),
      word,
    ].filter(Boolean);
    return (
      <g
        key={level.level}
        className="pt-hot pt-level"
        aria-label={`${label} ${said.join('. ')}`}
        aria-disabled={busyLevel != null || undefined}
        {...press(() => {
          if (busyLevel != null) return;
          fx('press');
          onStart(level.level);
        })}
        data-practice-level={level.level}
      >
        <Draw html={art} aria-hidden="true" />
      </g>
    );
  });
  const advisedAt = openSession ? -1 : sorted.findIndex((level) => level.unlocked && level.level === recommendedLevel);
  const rankName = t(`practice.medals.rank.${rank.rank}`);

  return (
    <PortStage screen="exos" data-practice-hub-exam={medals ? '' : undefined}>
      <Scene>
        <Draw html={anchorage()} aria-hidden="true" />
        <g data-level-path>{boats}</g>
        {medals && (
          <g
            className="pt-hot"
            aria-label={`${t('practice.medals.cabinet.title')}. ${t('practice.medals.cabinet.rankIs')} ${rankName}. ${t('practice.medals.trayLabel', total)}`}
            {...press(() => open('medals'))}
            data-hub-open="medals"
          >
            <Draw
              html={quayThing({ x: 44, name: t('practice.medals.cabinet.title'), line: `${t('practice.medals.cabinet.rankIs')} ${rankName}`, art: 'medals', counts: total, w: 330 })} // prettier-ignore
              aria-hidden="true"
            />
          </g>
        )}
        {learningPoints.length > 0 && (
          <g className="pt-hot" aria-label={t('practice.whatYouShowed')} {...press(() => open('points'))} data-hub-open="points" data-practice-hub-lps-open>
            <Draw
              html={quayThing({ x: medals ? 680 : 380, name: t('practice.whatYouShowed'), line: t('practice.exam.hub.points', { count: learningPoints.length }), art: 'glass', w: 400 })} // prettier-ignore
              aria-hidden="true"
            />
          </g>
        )}
      </Scene>

      <header className="pt-head" data-practice-hub-header>
        <p className="pt-ways">
          <Link className="pt-link" to={coursesPath} onClick={() => fx('press')} data-hub-back>
            {t('practice.breadcrumbMyCourses')}
          </Link>
          {lessonPath && (
            <Link className="pt-link" to={lessonPath} onClick={() => fx('press')}>
              {t('practice.reviewLesson')}
            </Link>
          )}
        </p>
        <h1 style={{ fontSize: size }}>
          <MathLabel>{lesson.title}</MathLabel>
        </h1>
        {error ? (
          <p className="pt-err" role="alert">
            {error}
          </p>
        ) : openSession ? (
          <p className="pt-waiting" data-open-session>
            {t('practice.openSession', { level: openSession.level })}
            <Link className="pt-key pt-main" to={`/espace/pratique/${lessonCode}/session/${openSession.sessionId}`} onClick={() => fx('press')}>
              <Icon id="play" />
              {t('practice.resume')}
            </Link>
          </p>
        ) : (
          <p className="pt-sub">{t('practice.hubSubtitle')}</p>
        )}
        <div className="pt-right">
          <SettingsButton className="pt-round pt-gearkey" iconOnly iconSize={24} testId="hub" />
        </div>
      </header>
      {advisedAt >= 0 && (
        <p className="pt-advised" style={{ left: spots[advisedAt].c + 70 }} aria-hidden="true">
          {t('practice.levelRecommended')}
        </p>
      )}

      {medals && (
        <Sheet open={sheet === 'medals'} onClose={close} title={t('practice.medals.cabinet.title')} data-medal-cabinet>
          <p className="pt-rank">
            {t('practice.medals.cabinet.rankIs')} <b data-rank={rank.rank}>{rankName}</b>
          </p>
          <p className="pt-mut">
            {total.points} {t('practice.medals.points')}
          </p>
          <span className="pt-bar" aria-hidden="true">
            <i style={{ width: `${Math.round(rank.progress * 100)}%` }} />
          </span>
          <p>{rank.next ? t('practice.medals.cabinet.toNext', { count: rank.toNext, next: t(`practice.medals.rank.${rank.next}`) }) : t('practice.medals.cabinet.top')}</p>
          <ul className="pt-metals">
            {MEDALS.map((medal) => (
              <li key={medal}>
                <PortMedal medal={medal} />
                <b data-cabinet-count={medal}>{total[medal]}</b>
                <span>{t(`practice.medals.rules.${medal}`)}</span>
              </li>
            ))}
          </ul>
          <p className="pt-mut">{t('practice.medals.rules.note')}</p>
        </Sheet>
      )}
      <Sheet open={sheet === 'points'} onClose={close} title={t('practice.whatYouShowed')} data-practice-hub-lps>
        <p className="pt-mut">{t('practice.whatYouShowedHint')}</p>
        <ul className="pt-points">
          {points.shown.map((point) => (
            <PortPoint key={point.code} point={point} />
          ))}
        </ul>
        <Pager {...points} />
      </Sheet>
    </PortStage>
  );
}
