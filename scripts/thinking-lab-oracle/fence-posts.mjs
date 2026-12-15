// ORACLE of « Les poteaux de la clôture » (#121, fence-posts). The answer is re-computed WITHOUT the content's formula:
// the gardener walks the straight side from its start, planting a post at every 3 m mark that is still on the side.
export const ORACLE = {
  'fence-posts': {
    answer: ({ l }) => {
      const posts = [];
      for (let at = 0; at <= l; at += 3) posts.push(at);
      if (posts.at(-1) !== l) throw new Error(`the side of ${l} m does not end on a post`);
      return posts.length;
    },
  },
};
