import { call, get, send } from '../../../services/teacher/teacherClient';

/**
 * Transport des codes d'association : l'administrateur (création, liste, fiche, arrêt) et le parent (« J'ai un code »).
 * Le motif clos `reason` voyage sur l'erreur (invalid, full, expired, guardian_pending) ; un 429 porte `status`.
 */
const KEY = 'family';

export const fetchAssociationCodes = (token) => call('/admin/association-codes', get(token), KEY);
export const createAssociationCode = (token, body) => call('/admin/association-codes', send('POST', token, body), KEY);
export const fetchAssociationCode = (token, id) => call(`/admin/association-codes/${encodeURIComponent(id)}`, get(token), KEY);
export const stopAssociationCode = (token, id) =>
  call(`/admin/association-codes/${encodeURIComponent(id)}/stop`, send('POST', token), KEY);

export const redeemAssociationCode = (token, code, studentId) =>
  call('/parent/association-codes/redeem', send('POST', token, { code, studentId }), KEY);
