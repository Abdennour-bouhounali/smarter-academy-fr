/** Le prix affiché pour `raw` élèves, d'après les lignes du serveur ; null hors de ses bornes. Le serveur refait le calcul. */
export function groupQuote({ tiers, maxSeats }, raw) {
  const seats = Number(raw);
  const tier = tiers.filter((x) => x.min <= seats).at(-1);
  if (!Number.isInteger(seats) || !tier || seats > maxSeats) return null;
  return { seats, unitCents: tier.unitCents, totalCents: tier.unitCents * seats };
}

/** Un code né depuis moins de dix minutes : celui que l'acheteur attend en revenant de la page de paiement. */
export const justBought = (purchases, now = Date.now()) => purchases.some((p) => now - new Date(p.createdAt).getTime() < 600_000);
