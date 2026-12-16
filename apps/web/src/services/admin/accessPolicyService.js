import { call, get, query, send } from './adminClient';

/** « Accès et limites » : réglages par palier et consommation. */
export function fetchAccessPolicies(token) {
  return call('/admin/access-policies', get(token), 'Impossible de charger les réglages d’accès.');
}

export function updateAccessPolicy(token, key, body) {
  return call(`/admin/access-policies/${encodeURIComponent(key)}`, send('PUT', token, body), 'Impossible d’enregistrer le réglage.').then((d) => d.feature);
}

export function fetchAccessUsage(token) {
  return call('/admin/access-usage', get(token), 'Impossible de charger la consommation.').then((d) => d.usage);
}

export function fetchUserFeatureUsage(token, userId) {
  return call(`/admin/users/${encodeURIComponent(userId)}/feature-usage`, get(token), 'Impossible de charger la consommation du compte.').then((d) => d.usage);
}

/** Gratuit, payant ou fermé, pour une clé ou pour toute une liste. Rend les lignes réglées. */
export function setAccessMode(token, keys, mode) {
  return call('/admin/access-policies/mode', send('POST', token, { keys, mode }), 'Impossible de changer l’accès.').then((d) => d.features);
}

/** Les leçons publiées d'un niveau, par chapitre, avec leur palier : `{ grade, grades, units }`. */
export function fetchAccessLessons(token, grade) {
  return call(`/admin/access-lessons${query({ grade })}`, get(token), 'Impossible de charger les leçons.');
}

/** Le prix de l'accès complet, celui des pages des visiteurs : `{ price, paymentsOpen, subscribers, matchesProvider }`. */
export function fetchAccessPrice(token) {
  return call('/admin/access-price', get(token), 'Impossible de lire le prix.').then((d) => d.accessPrice);
}

export function updateAccessPrice(token, amountCents, interval) {
  return call('/admin/access-price', send('PATCH', token, { amountCents, interval }), 'Impossible de changer le prix.').then((d) => d.accessPrice);
}
