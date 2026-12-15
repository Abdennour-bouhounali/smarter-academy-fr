// ORACLE of « Les soldes du skate-shop » (#9006, a problem of the programme). The answer is re-computed by a path that
// does NOT read the content's formula: the price is kept in CENTS (integers only), each discount is applied as the shop
// does — the discount in cents is taken from the price of the moment, then subtracted —, and the total decrease is the
// cents lost, compared with the price of departure, found by counting whole percents up from 0.
const PRICE_CENTS = 200 * 100;
const FIRST = 20;

/** One discount of `rate` % on a price in cents, as a till does it (the discount must be a whole number of cents). */
function discount(cents, rate) {
  const off = (cents * rate) / 100;
  if (!Number.isInteger(off)) throw new Error(`a discount of ${rate} % on ${cents} cents is not a whole number of cents`);
  return cents - off;
}

export const ORACLE = {
  'two-discounts': {
    answer: ({ p }) => {
      const after = discount(discount(PRICE_CENTS, FIRST), Number(p));
      const lost = PRICE_CENTS - after;
      for (let percent = 0; percent <= 100; percent += 1) {
        // percent % of the price of departure, in cents, against the cents lost
        if (PRICE_CENTS * percent === lost * 100) return percent;
      }
      throw new Error('the total decrease is not a whole percent');
    },
  },
};
