import { useContext, useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import { courseLevels, getUnitById } from '@smarter-academy/core';
import { AuthContext } from '../../context/AuthContext';
import { getLessonProgress } from '../../lessons/common/utils/progress/getLessonProgress';
import { getTotalModules } from '../../lessons/registry';
import { summaryLessons, unitSummaryPath } from '../../features/revision/unitSummary';
import { chapterToRevise } from '../../features/revision/street';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { usePayments } from '../../context/PaymentsContext';
import { isFeatureOn } from '../../config/features';
import { studentDoors } from '../../data/studentNavigation';
import { visibleDoors } from '../../data/doors';
import { useFeatureAccess } from '../../hooks/useFeatureAccess';
import { featureState, isToolVisible } from '../../features/access/featureAccess';
import { MATH_LAB_TOOLS } from '../../features/mathlab/toolRegistry';
import { LAB_SCOPES, toolsForScope } from '../../features/mathlab/labScope';
import { formatScore } from '../../features/madar/madarModel';
import HubTrain from '../../features/hub/HubTrain';
import { useHubScreen } from '../../features/hub/HubStage';
import { useGamesState } from '../../features/hub/useGamesState';

/**
 * The chapter whose summary « Je m'entraîne » opens (owner, 2026-12-10): among his class's chapters that have one, the
 * chapter of the lesson he played last, else the first of the year (`chapterToRevise`).
 */
function useChapterToRevise(gradeId) {
  return useMemo(() => {
    const grade = courseLevels.flatMap((level) => level.grades).find((g) => g.id === gradeId);
    const units = (grade?.chapters ?? [])
      .flatMap((chapter) => chapter.units ?? [])
      .map((u) => getUnitById(u.id))
      .filter(Boolean)
      .map((unit) => ({
        unit,
        summary: summaryLessons(unit).length > 0,
        last: Math.max(0, ...unit.lessons.map((l) => getLessonProgress(l.id, getTotalModules(l.id) ?? 0).lastVisitedAt || 0)),
      }));
    return chapterToRevise(units);
  }, [gradeId]);
}

/** The stands, with what the app knows of each: the server's games state, the tools the access rules leave visible. */
function TrainScreen({ pages }) {
  const { user } = useContext(AuthContext);
  const chapter = useChapterToRevise(user?.grade);
  const { state } = useGamesState();
  const { summary } = useFeatureAccess();
  const tools = MATH_LAB_TOOLS.filter((tool) => isToolVisible(summary, tool.id));
  const has = (path) => pages.some((page) => page.path === path);
  const open = (key) => featureState(summary, key).enabled;
  const nTools = toolsForScope(tools, LAB_SCOPES[0]).length;
  const count = state?.games?.length ?? 0;
  const activities = [
    has('/espace/jeux') && {
      id: 'games',
      name: 'Espace jeux',
      minutes: 5,
      to: '/espace/jeux',
      line: 'Calculer vite et juste.',
      // what the server holds of his games; a number that has not arrived is not shown
      fact: facts(
        state?.hearts != null && `${state.hearts} vie${state.hearts > 1 ? 's' : ''}`,
        count > 0 && `${count} jeu${count > 1 ? 'x' : ''}`,
        state?.best > 0 && `ton record : ${formatScore(state.best)}`,
      ),
    },
    isFeatureOn('dailyChallenge') && {
      id: 'challenge',
      name: 'Défi du jour',
      minutes: 5,
      to: '/espace/defi',
      line: 'Le même défi pour toute ta classe.',
    },
    has('/espace/atelier') && {
      id: 'atelier',
      name: 'L’atelier',
      minutes: 10,
      to: '/espace/atelier',
      line: 'Toucher les maths pour comprendre.',
      fact: nTools > 0 ? `${nTools} outil${nTools > 1 ? 's' : ''} pour toucher les maths` : null,
    },
    isFeatureOn('compass') && {
      id: 'compass',
      name: 'Ma boussole',
      minutes: 10,
      to: '/espace/boussole',
      line: 'Savoir quoi travailler en premier.',
    },
    isFeatureOn('thinkingLab') && {
      id: 'riddles',
      name: 'Labo des énigmes',
      minutes: 15,
      to: '/espace/enigmes',
      line: 'Raisonner sans se presser.',
    },
    open('test_eve') && {
      id: 'testEve',
      name: 'Contrôle demain',
      minutes: 15,
      to: '/espace/controle',
      line: 'Réviser un chapitre avant ton contrôle.',
    },
    open('brevet_blanc') && {
      id: 'brevet',
      name: 'Brevet blanc',
      minutes: 45,
      to: '/espace/brevet-blanc',
      line: 'Un vrai sujet, noté comme le vrai.',
    },
  ].filter(Boolean);
  return (
    <HubTrain
      activities={activities}
      summary={chapter ? { to: unitSummaryPath(chapter.id), title: chapter.title } : null}
    />
  );
}

/** « 5 vies · 6 jeux », or nothing when no fact has come. */
function facts(...known) {
  const said = known.filter(Boolean);
  return said.length ? said.join(' · ') : null;
}

/**
 * « Je m'entraîne » (`/espace/entrainement`) — the door's own game screen (owner, 2026-12-09; STUDENT_HUB.md): what fits
 * the minutes he has. It exists on a wide window only; a narrower one goes on to the door's first page, as its
 * menus do.
 */
export default function TrainHome() {
  useDocumentMeta('Je m’entraîne');
  const hubScreen = useHubScreen();
  const { paymentsOpen } = usePayments();
  const door = visibleDoors(studentDoors, { paymentsOpen }).find((item) => item.id === 'train');
  if (!door) return <Navigate to="/espace" replace />;
  if (!hubScreen) return <Navigate to={door.path} replace />;
  return <TrainScreen pages={door.pages} />;
}
