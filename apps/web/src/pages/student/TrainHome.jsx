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
import { isToolVisible } from '../../features/access/featureAccess';
import { MATH_LAB_TOOLS } from '../../features/mathlab/toolRegistry';
import { LAB_SCOPES, commonTools, toolsForScope } from '../../features/mathlab/labScope';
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
  return (
    <HubTrain
      games={
        has('/espace/jeux')
          ? {
              to: '/espace/jeux',
              hearts: state?.hearts,
              count: state?.games?.length,
              best: state?.best > 0 ? formatScore(state.best) : null,
            }
          : null
      }
      atelier={
        has('/espace/atelier')
          ? { to: '/espace/atelier', tools: toolsForScope(tools, LAB_SCOPES[0]).length, whiteboard: commonTools(tools).length > 0 }
          : null
      }
      summary={chapter ? { to: unitSummaryPath(chapter.id), title: chapter.title } : null}
      extras={[
        { id: 'challenge', to: isFeatureOn('dailyChallenge') ? '/espace/defi' : null },
        { id: 'riddles', to: isFeatureOn('thinkingLab') ? '/espace/enigmes' : null },
      ]}
    />
  );
}

/**
 * « Je m'entraîne » (`/espace/entrainement`) — the door's own game screen (owner, 2026-12-09; STUDENT_HUB.md): a stand
 * per page behind the door. It exists on a wide window only; a narrower one goes on to the door's first page, as its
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
