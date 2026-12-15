// ORACLE of « Le concert du collège » (#9005, a problem of the programme). The answer is re-computed by a path that
// does NOT read the content's formula nor solve its equation: every split of the 150 seats is tried — a seats at the
// adult price, the others at the pupil price —, the evening's takings are added up seat by seat as a till would, and
// the one split that gives the real takings is kept (it must be unique).
const SEATS = 150;
const PUPIL = 5;
const ADULT = 7;

export const ORACLE = {
  'concert-seats': {
    answer: ({ r }) => {
      const takings = Number(r);
      const found = [];
      for (let adults = 0; adults <= SEATS; adults += 1) {
        let till = 0;
        for (let seat = 0; seat < SEATS; seat += 1) till += seat < adults ? ADULT : PUPIL;
        if (till === takings) found.push(adults);
      }
      if (found.length !== 1) throw new Error(`${found.length} splits give ${takings} €`);
      return found[0];
    },
  },
};
