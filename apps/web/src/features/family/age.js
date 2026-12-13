/** Un code d'accès tel qu'il s'écrit : « K7M2-P9QX ». Ce qui est tapé est mis en forme au fil de la frappe. */
export function formatAccessCode(typed) {
  const raw = String(typed ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  return raw.length > 4 ? `${raw.slice(0, 4)}-${raw.slice(4)}` : raw;
}
