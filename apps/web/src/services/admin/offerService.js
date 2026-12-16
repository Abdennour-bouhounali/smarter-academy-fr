import { call, get, send } from './adminClient';

/**
 * « Offres » : l'élève (son prix, sa période, ses prix de départ), le groupe d'élèves, le groupe de parents, le
 * parrainage. Chaque écriture rend la page entière, telle que le serveur l'a gardée.
 */
const save = (path) => (token, body) => call(`/admin/offers/${path}`, send('PUT', token, body), 'Impossible d’enregistrer cette offre.').then((d) => d.offers);

export const fetchOffers = (token) => call('/admin/offers', get(token), 'Impossible de charger les offres.').then((d) => d.offers);
export const saveStudentOffer = save('student');
export const saveReferralOffer = save('referral');
/** @param {'school'|'parents'} audience */
export const saveGroupOffer = (token, audience, body) => save(audience)(token, body);
