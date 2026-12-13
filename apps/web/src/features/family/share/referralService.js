import { call, get } from '../../../services/teacher/teacherClient';

/** « Inviter une famille » : son code, son lien, le nombre de familles venues (GET /parent/referral). */
export const fetchReferral = (token) => call('/parent/referral', get(token), 'family');

/** Le code « parrain » gardé par la page /parents (sessionStorage['sa:parrain']) ; null s'il n'y en a pas. */
export function storedParrain() {
  try {
    const code = sessionStorage.getItem('sa:parrain');
    return code ? String(code).slice(0, 32) : null;
  } catch {
    return null;
  }
}
