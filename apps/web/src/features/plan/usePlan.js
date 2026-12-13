/**
 * The student's plan, read once (`GET /plan`) — `status`: `loading`, `ready`, `error`, `off` (not asked: the flag is off
 * or no token). A failed request NEVER breaks the page that asked: it gets `error` and draws without the board.
 */
import { useCallback, useEffect, useState } from 'react';
import { getLessonById, getUnitById } from '@smarter-academy/core';
import { worldPath } from '../../lessons/lessonEntry';
import { lessonPackFlags } from '../../lessons/registry';
import { fetchPlan } from '../../services/planService';
import { summaryLessons, unitSummaryPath } from '../revision/unitSummary';
import { sessionKey } from './planModel';

export function usePlan(token, on = true) {
  const [plan, setPlan] = useState(null);
  const [status, setStatus] = useState(on && token ? 'loading' : 'off');
  const load = useCallback(() => {
    if (!on || !token) {
      setStatus('off');
      return () => {};
    }
    let alive = true;
    setStatus('loading');
    fetchPlan(token)
      .then((p) => {
        if (!alive) return;
        setPlan(p);
        setStatus(p ? 'ready' : 'error');
      })
      .catch(() => alive && setStatus('error'));
    return () => {
      alive = false;
    };
  }, [token, on]);
  useEffect(() => load(), [load]);
  return { plan, setPlan, status, reload: load };
}

/* ---------- the session's ticks, kept for the day in the tab (sessionStorage) ---------- */

const store = () => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};
/** `{ started, ticked: number[] }` of a day. */
export function readSession(date) {
  try {
    const v = JSON.parse(store()?.getItem(sessionKey(date)) ?? 'null');
    return { started: Boolean(v?.started), ticked: Array.isArray(v?.ticked) ? v.ticked : [] };
  } catch {
    return { started: false, ticked: [] };
  }
}
export function writeSession(date, value) {
  try {
    store()?.setItem(sessionKey(date), JSON.stringify(value));
  } catch {
    /* a private window: the session still works for this page */
  }
}

/* ---------- where a step of the session sends him ---------- */

/** The lesson of a step: its own, else the first published lesson of the chapter. */
function lessonOf(step, unitCode) {
  const own = step?.lesson?.code ? getLessonById(step.lesson.code) : null;
  if (own?.status === 'available') return own;
  return (getUnitById(unitCode)?.lessons ?? []).find((l) => l.status === 'available') ?? null;
}

/**
 * The address of a step: `lesson` → the lesson's world (as « Continuer » launches it: `worldPath` when it has one),
 * `practice` → the practice page of that lesson, `point` → « Ma boussole » on that chapter (it comes back to
 * `/espace/plan?fait=1`), `game` → « Espace jeux », `revision` (a test's session) → « La rue du chapitre » when the
 * chapter has its summary, else the lesson's deck.
 */
export function stepTarget(step, unitCode) {
  if (step?.kind === 'game') return '/espace/jeux';
  if (step?.kind === 'point')
    return `/espace/boussole?point=${encodeURIComponent(unitCode ?? '')}&n=${Number(step.count) || 2}`;
  if (step?.kind === 'revision' && summaryLessons(getUnitById(unitCode)).length > 0) return unitSummaryPath(unitCode);
  const lesson = lessonOf(step, unitCode);
  if (!lesson) return '/espace/cours';
  if (step?.kind === 'revision') return `/espace/revision/${encodeURIComponent(lesson.id)}`;
  if (step?.kind === 'practice') return `/espace/pratique/${encodeURIComponent(lesson.id)}`;
  return lessonPackFlags(lesson.id).world ? worldPath(lesson.path) : lesson.path;
}
