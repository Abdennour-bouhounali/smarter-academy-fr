// ORACLE of « Les grues et les tortues » (#127, a puzzle of the world: the Japanese tsurukamezan). The answer is
// re-computed WITHOUT the content's formula: every split of the 18 animals into cranes and turtles is tried, and the
// only one whose legs make p is kept.
const HEADS = 18;

export const ORACLE = {
  'cranes-and-turtles': {
    answer: ({ p }) => {
      const found = [];
      for (let turtles = 0; turtles <= HEADS; turtles += 1) {
        const cranes = HEADS - turtles;
        if (cranes * 2 + turtles * 4 === p) found.push(turtles);
      }
      if (found.length !== 1) throw new Error(`cranes-and-turtles: ${found.length} solutions for p = ${p}`);
      if (found[0] === 0 || found[0] === HEADS) throw new Error('cranes-and-turtles: one kind is missing');
      return found[0];
    },
  },
};
