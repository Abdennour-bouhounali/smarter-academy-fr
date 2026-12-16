/**
 * Le calcul PAR SIÈGES, côté client — pour l'aperçu immédiat seulement.
 *
 * La grille vient du serveur (plan.pricingTiers) ; le même calcul y est
 * refait et validé à la demande comme à l'activation : le client n'est
 * jamais l'autorité sur un prix. Aucun nombre ici — ni 5, ni 1000.
 */

/** Le palier qui couvre `seats`, ou null. */
export function applicableTier(tiers = [], seats) {
  const n = Number(seats);
  if (!Number.isInteger(n) || n < 1) return null;
  return tiers.find((t) => t.isActive !== false && n >= t.minStudents && (t.maxStudents === null || t.maxStudents === undefined || n <= t.maxStudents)) ?? null;
}

/**
 * Le devis d'affichage : { seats, tier, unitPriceCents, totalCents, currency, free }
 * ou null si aucun palier ne couvre le nombre.
 */
export function quoteSeats(tiers = [], seats) {
  const tier = applicableTier(tiers, seats);
  if (!tier) return null;
  const n = Number(seats);
  const unit = Number(tier.pricePerStudentCents ?? 0);
  return { seats: n, tier, unitPriceCents: unit, totalCents: unit * n, currency: tier.currency || 'EUR', free: unit === 0 };
}
