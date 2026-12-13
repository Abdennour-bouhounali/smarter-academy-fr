/**
 * The brevet's date for the student, read where the server already gives it: `GET /student/parents/readiness` →
 * `readiness.exam = { date, daysLeft }` (BrevetReadinessService::exam(), config `family.brevet_date`). No second date is
 * written in the web. The answer is kept for the day on this device (the readiness is a heavy read; the date moves once a
 * day): a failure or no date configured → `null`, and the countdown is simply not drawn.
 */
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { apiRequest } from '../../services/apiClient';
import { scopedStorage } from '../../utils/storage';
import { TIME_ZONE } from '../../locale';

const KEY = 'smarter_brevet_exam_date';
const todayIso = () => new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date());

function cached() {
  try {
    const c = JSON.parse(scopedStorage.getItem(KEY) || 'null');
    return c && c.on === todayIso() ? c.exam : undefined;
  } catch {
    return undefined;
  }
}

let pending = null;
async function fetchExam(token) {
  const { ok, data } = await apiRequest('/student/parents/readiness', { headers: { Authorization: `Bearer ${token}` } });
  const exam = ok && data?.readiness?.exam?.date ? { date: data.readiness.exam.date, daysLeft: data.readiness.exam.daysLeft } : null;
  if (ok) {
    try {
      scopedStorage.setItem(KEY, JSON.stringify({ on: todayIso(), exam }));
    } catch {
      /* storage blocked */
    }
  }
  return exam;
}

/** `{ date, daysLeft }` or null (none yet, none configured, or the server did not answer). */
export function useExamDate() {
  const { token } = useContext(AuthContext) ?? {};
  const [exam, setExam] = useState(() => cached() ?? null);
  useEffect(() => {
    if (!token || cached() !== undefined) return undefined;
    let live = true;
    pending ??= fetchExam(token).finally(() => {
      pending = null;
    });
    pending.then(
      (e) => live && setExam(e),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [token]);
  return exam;
}
