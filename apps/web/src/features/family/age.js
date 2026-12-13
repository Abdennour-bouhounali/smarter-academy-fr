/**
 * L'âge qui demande l'accord d'un parent (docs/architecture/PARENT_SPACE.md §2quater) : avant 15 ans en France. Le
 * SERVEUR décide (`Minority::needsGuardian`) ; ce calcul ne sert qu'à montrer le champ « adresse de ton parent » au
 * bon moment, sans aller-retour.
 */
const CONSENT_AGE = 15;

/** L'âge en années révolues, ou `null` si la date n'est pas une date `AAAA-MM-JJ` passée. */
export function ageOn(birthDate, today = new Date()) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(birthDate ?? ''));
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const birth = new Date(year, month - 1, day);
  if (birth.getFullYear() !== year || birth.getMonth() !== month - 1 || birth.getDate() !== day) return null;
  if (birth > today) return null;
  const hadBirthday = today.getMonth() > birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
  return today.getFullYear() - year - (hadBirthday ? 0 : 1);
}

export function needsGuardian(birthDate, today = new Date()) {
  const age = ageOn(birthDate, today);
  return age !== null && age < CONSENT_AGE;
}

/** Un code d'accès tel qu'il s'écrit : « K7M2-P9QX ». Ce qui est tapé est mis en forme au fil de la frappe. */
export function formatAccessCode(typed) {
  const raw = String(typed ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  return raw.length > 4 ? `${raw.slice(0, 4)}-${raw.slice(4)}` : raw;
}
