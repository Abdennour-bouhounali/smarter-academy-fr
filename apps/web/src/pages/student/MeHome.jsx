import { useContext, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { usePayments } from '../../context/PaymentsContext';
import { useStudyContext } from '../../context/StudyContextContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { studentDoors } from '../../data/studentNavigation';
import { visibleDoors } from '../../data/doors';
import { useProgressionData } from '../../features/progression/useProgressionData';
import { fetchMyReport } from '../../services/familyService';
import { fetchNotes } from '../../services/practiceService';
import { splitDuration, weekdayOf } from '../../features/family/format';
import HubMe from '../../features/hub/HubMe';
import { useHubScreen } from '../../features/hub/HubStage';
import { isFeatureOn } from '../../config/features';
import { usePlan } from '../../features/plan/usePlan';
import { useLabHome } from '../../features/thinkingLab/space/useLabHome';

const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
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
          days: time.days.map((day) => ({
            date: day.date,
            worked: day.studySeconds > 0,
            time: timeSpent(day.studySeconds),
            ahead: day.date >= now,
          })),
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
  const { token } = useContext(AuthContext);
  const { studyContext } = useStudyContext();
  const { gradeLabel, activity, tree } = useProgressionData();
  const week = useWeek(token);
  const notes = useNoteCounts(token);
  // the lab's cards: only while the lab is on and its home has come (null otherwise: no block)
  const labHome = useLabHome();
  const labCards = Array.isArray(labHome?.cards) ? labHome.cards.filter((card) => card && card.title) : null;
  const classroom = studyContext.mode === 'classroom' ? (studyContext.primary ?? studyContext.classrooms[0] ?? null) : null;

  // the days of his week, each with one sentence: what he did, or the session his plan keeps for it
  const { plan } = usePlan(token, isFeatureOn('compass'));
  const days = useMemo(() => {
    const planned = new Map((plan?.week?.sessions ?? []).filter((x) => x.state !== 'done').map((x) => [x.date, x.unit?.title]));
    return week?.days.map(({ date, worked, time, ahead }) => {
      const name = DAYS[weekdayOf(date)];
      const session = ahead && planned.has(date);
      const state = worked ? 'worked' : session ? 'planned' : ahead ? 'ahead' : 'off';
      const say = {
        worked: time ? `${name} : ${time} de travail.` : `${name} : tu es venu travailler.`,
        planned: `${name} : séance prévue${planned.get(date) ? `, ${planned.get(date)}` : ''}.`,
        ahead: `${name} : rien de prévu.`,
        off: `${name} : pas de séance.`,
      }[state];
      return { id: date, letter: name[0], name, state, say };
    });
  }, [week, plan]);

  const counts = tree.agg.counts;
  const tags = {
    cahier: notes
      ? `${notes.all} note${plural(notes.all)}${notes.review > 0 ? `, ${notes.review} à revoir` : ''}`
      : null,
    classe: classroom
      ? classroom.teacherName
        ? `${classroom.name}, avec ${classroom.teacherName}`
        : classroom.name
      : 'Pas encore de classe',
    compte: gradeLabel ? `${gradeLabel}, ton lien parent, tes réglages` : null,
  };

  return (
    <HubMe
      counts={{
        done: activity.completedCount,
        total: tree.lessonCount,
        mastered: counts.mastered,
        toWork: counts.reinforce + counts.gap,
      }}
      week={week && { ...week, days }}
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
