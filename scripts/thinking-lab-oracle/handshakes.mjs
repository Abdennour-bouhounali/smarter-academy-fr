// ORACLE of « Les poignées de main » (#122, 2026-12-14). The answer is re-computed WITHOUT the content's formula
// n(n − 1)/2: the club's members are given names (0 … n − 1), every member walks to every other one, and a handshake is
// recorded once in a set of unordered pairs — a second meeting of the same two hands adds nothing.
export const ORACLE = {
  handshakes: {
    answer: ({ n }) => {
      const shaken = new Set();
      for (let a = 0; a < n; a += 1) {
        for (let b = 0; b < n; b += 1) {
          if (a !== b) shaken.add([a, b].sort((x, y) => x - y).join('|'));
        }
      }
      return shaken.size;
    },
  },
};
