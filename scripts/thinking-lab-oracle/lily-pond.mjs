// ORACLE of « Les nénuphars de l'étang » (#126). The answer is re-computed by a path that does NOT read the content's
// formula: for every candidate day, the lilies of a quarter of the pond are let grow day by day (doubling) and the day
// the pond is full is compared with the statement's day d.
export const ORACLE = {
  'lily-pond': {
    answer: ({ d }) => {
      const POND = 1024; // the pond, in small squares; a quarter is 256
      for (let day = 1; day <= d; day += 1) {
        let covered = POND / 4;
        let today = day;
        while (covered < POND) {
          covered *= 2;
          today += 1;
        }
        if (covered === POND && today === d) return day;
      }
      throw new Error('no day is a quarter');
    },
  },
};
