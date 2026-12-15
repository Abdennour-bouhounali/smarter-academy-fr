// ORACLE of « L’ombre du grand peuplier » (#9002, a problem of the programme). The answer is re-computed by a path that
// does NOT read the content's formula: in centimetres, the stick is planted so that its shadow ends where the tree's
// ends (the origin); the sun's ray is the line through the origin and the stick's top (−300, 200). Every whole height
// in metres is tried for the tree standing at x = −L × 100, and the one whose top lies ON that ray (a zero cross
// product, integers only) is kept.
export const ORACLE = {
  'tree-shadow': {
    answer: ({ L }) => {
      const stick = { x: -300, y: 200 }; // the stick's top, cm (its shadow: 3 m; its height: 200 cm)
      const foot = -L * 100; // the tree's foot, cm from the common tip
      const found = [];
      for (let h = 1; h <= 200; h += 1) {
        const top = { x: foot, y: h * 100 };
        if (stick.x * top.y - stick.y * top.x === 0) found.push(h);
      }
      if (found.length !== 1) throw new Error(`no single height on the ray (${found.join(', ')})`);
      return found[0];
    },
  },
};
