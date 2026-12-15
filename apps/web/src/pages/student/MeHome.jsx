import { useContext, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getUnitOfLesson } from '@smarter-academy/core';
import { AuthContext } from '../../context/AuthContext';
import { usePayments } from '../../context/PaymentsContext';
import { useStudyContext } from '../../context/StudyContextContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { studentDoors } from '../../data/studentNavigation';
import { visibleDoors } from '../../data/doors';
import { getFullName } from '../../utils/userDisplay';
import { lessonPackFlags } from '../../lessons/registry';
import { useProgressionData } from '../../features/progression/useProgressionData';
import { fetchMyReport } from '../../services/familyService';
import { fetchNotes } from '../../services/practiceService';
import { splitDuration, weekdayOf } from '../../features/family/format';
import HubMe from '../../features/hub/HubMe';
import { useHubScreen } from '../../features/hub/HubStage';
import { lessonIcon } from '../../features/hub/hubData';
import { useLabHome } from '../../features/thinkingLab/space/useLabHome';

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const DOOR_OF = { '/espace/progression': 'progression', '/espace/cahier': 'cahier', '/espace/classe': 'classe', '/espace/profil': 'compte' };
const plural = (n) => (n > 1 ? 's' : '');
const today = () => new Date().toISOString().slice(0, 10);

/** « 1 h 50 », « 50 min », or nothing under a minute. */
function timeSpent(seconds) {
  const { h, m } = splitDuration(seconds);
  if (h > 0) return m > 0 ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
  return m > 0 ? `${m} min` : '';
}

/** The week as the parent's report tells it (the student reads the same report: PARENT_SPACE.md §4). */
function useWeek(token) {
  const [week, setWeek] = useState(null);
  useEffect(() => {
    let alive = true;
    fetchMyReport(token, 0)
      .then((d) => {
        const time = d?.report?.time;
        if (!alive || !Array.isArray(time?.days) || time.days.length === 0) return;
        const now = today();
        setWeek({
          activeDays: time.activeDays ?? 0,
          time: timeSpent(time.studySeconds),
          days: time.days.map((day) => ({ label: DAYS[weekdayOf(day.date)], worked: day.studySeconds > 0, ahead: day.date >= now })),
        });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [token]);
  return week;
}

/** How many notes his notebook holds, and how many wait for a review. */
function useNoteCounts(token) {
  const [counts, setCounts] = useState(null);
  useEffect(() => {
    let alive = true;
    fetchNotes(token, { view: 'all', page: 1, perPage: 1 })
      .then((d) => alive && d?.counts && setCounts(d.counts))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [token]);
  return counts;
}

function MeScreen({ pages }) {
  const { user, token } = useContext(AuthContext);
  const { studyContext } = useStudyContext();
  const { gradeLabel, activity, tree } = useProgressionData();
  const week = useWeek(token);
  const notes = useNoteCounts(token);
  // the lab's cards: only while the lab is on and its home has come (null otherwise: no block)
  const labHome = useLabHome();
  const labCards = Array.isArray(labHome?.cards) ? labHome.cards.filter((card) => card && card.title) : null;
  const classroom = studyContext.mode === 'classroom' ? (studyContext.primary ?? studyContext.classrooms[0] ?? null) : null;

  // a medal per lesson finished, the most recent first; then the lessons he is in, greyed until they are finished
  const medals = useMemo(() => {
    const started = activity.recentlyActive.map((row) => ({
      icon: lessonIcon(row.lesson, lessonPackFlags(row.lesson.id).world, getUnitOfLesson(row.lesson.id)),
      title: String(row.lesson.title ?? '').replace(/\$/g, ''),
      done: row.progressPercent >= 100,
    }));
    return [...started.filter((m) => m.done), ...started.filter((m) => !m.done)];
  }, [activity]);

  const counts = tree.agg.counts;
  const tags = {
    progression:
      tree.lessonCount > 0
        ? `${activity.completedCount} leçon${plural(activity.completedCount)} finie${plural(activity.completedCount)} sur ${tree.lessonCount}`
        : null,
    cahier: notes
      ? `${notes.all} note${plural(notes.all)}${notes.review > 0 ? `, ${notes.review} à revoir` : ''}`
      : null,
    classe: classroom ? classroom.name : 'Pas encore de classe',
    compte: gradeLabel,
  };

  return (
    <HubMe
      name={getFullName(user)}
      classLine={
        classroom ? (classroom.teacherName ? `${classroom.name}, avec ${classroom.teacherName}` : classroom.name) : gradeLabel
      }
      xp={activity.totalXp}
      counts={{
        done: activity.completedCount,
        doing: activity.inProgressCount,
        mastered: counts.mastered,
        toWork: counts.reinforce + counts.gap,
      }}
      medals={medals}
      week={week}
      cards={labCards}
      doors={pages.filter((page) => DOOR_OF[page.path]).map((page) => ({ id: DOOR_OF[page.path], to: page.path, tag: tags[DOOR_OF[page.path]] }))}
    />
  );
}

/**
 * « Moi » (`/espace/moi`) — the door's own game screen (owner, 2026-12-09; STUDENT_HUB.md): the player's card and a
 * door per page behind « Moi ». It exists on a wide window only; a narrower one goes on to the door's first page.
 */
export default function MeHome() {
  useDocumentMeta('Moi');
  const hubScreen = useHubScreen();
  const { paymentsOpen } = usePayments();
  const door = visibleDoors(studentDoors, { paymentsOpen }).find((item) => item.id === 'me');
  if (!door) return <Navigate to="/espace" replace />;
  if (!hubScreen) return <Navigate to={door.path} replace />;
  return <MeScreen pages={door.pages} />;
}
