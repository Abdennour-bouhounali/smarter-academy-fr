/**
 * READS WHAT A PUPIL TYPES: « 11/12 », « 420,3 », « x² − 36 », « 2²×3×7 », « 7 et -7 ». A small calculator, never `eval`.
 * An answer of the content says what is right: `frac` (that fraction, irreducible), `num`, `expr` (developed and reduced),
 * `primes` (a product of primes), `set` (every value, in any order), `order` (the values in that order), `factor` (a
 * product of brackets), `pi` (an exact multiple of π), `such` (any whole number that fits), `name` (the letters of a figure,
 * in any order), `turns` (the centre of rotations and their angles), `pick` + `ok` (a choice). `letter`: the one of the
 * expression, when it is not x.
 */
const clean = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[−–]/g, '-')
    .replace(/[×·⋅]/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\bpi\b|(?<=\d)pi\b/g, 'π')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\s+/g, ' ')
    .trim();

const wrong = () => {
  throw new SyntaxError('not a calculation');
};

/** The value of a written calculation; `x` for the letter x. Throws when it is not one. */
function calc(source, x = NaN) {
  const t = source.replace(/ /g, '');
  let i = 0;
  const atom = () => {
    if (t[i] === '(') {
      i++;
      const v = sum();
      if (t[i++] !== ')') wrong();
      return v;
    }
    if (t[i] === 'x') {
      i++;
      return x;
    }
    if (t[i] === 'π') {
      i++;
      return Math.PI;
    }
    const m = /^\d+(\.\d+)?/.exec(t.slice(i)) ?? wrong();
    i += m[0].length;
    return Number(m[0]);
  };
  const power = () => {
    const base = atom();
    if (t[i] !== '^') return base;
    i++;
    const negative = t[i] === '-';
    if (negative) i++;
    const exponent = atom();
    return base ** (negative ? -exponent : exponent);
  };
  const signed = () => {
    if (t[i] === '-') {
      i++;
      return -signed();
    }
    if (t[i] === '+') {
      i++;
      return signed();
    }
    return power();
  };
  const product = () => {
    let v = signed();
    for (;;) {
      if (t[i] === '*') {
        i++;
        v *= signed();
      } else if (t[i] === '/') {
        i++;
        v /= signed();
      } else if (i < t.length && /[xπ(]/.test(t[i])) v *= power();
      else return v;
    }
  };
  function sum() {
    let v = product();
    while (t[i] === '+' || t[i] === '-') {
      const minus = t[i++] === '-';
      const next = product();
      v = minus ? v - next : v + next;
    }
    return v;
  }
  const v = sum();
  if (i < t.length) wrong();
  return v;
}

const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
const signs = (s) => (s.match(/[+-]/g) ?? []).length;
const isPrime = (n) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};

const READ = {
  frac(want, s) {
    const m = /^(-?\d+) ?\/ ?(\d+)$/.exec(s);
    return Boolean(m) && Number(m[1]) === want[0] && Number(m[2]) === want[1];
  },
  num(want, s) {
    const bare = s
      .replace(/^[a-z]+ ?= ?/, '')
      .replace(
        / ?(€|euros?|%|km\/h|[ckm]?m(\^[23])?|min|minutes?|h|heures?|m?l|litres?|°|degr[ée]s?|pas|séances?)\.?$/,
        '',
      );
    return near(calc(bare), want);
  },
  expr(want, s) {
    if (/[()]/.test(s)) return false; // not developed
    const first = s[0] === '-' && want[0] !== '-' ? 1 : 0;
    if (signs(s) > signs(want) + first) return false; // not reduced
    return [1.7, -2.3, 5, 0.4].every((x) => near(calc(s, x), calc(want, x)));
  },
  primes(want, s) {
    let product = 1;
    const all = s
      .replace(/^\d+ ?= ?/, '')
      .split('*')
      .every((part) => {
        const m = /^(\d+)(?:\^(\d+))?$/.exec(part.trim());
        if (!m || !isPrime(Number(m[1]))) return false;
        product *= Number(m[1]) ** Number(m[2] ?? 1);
        return true;
      });
    return all && product === want;
  },
  set(want, s) {
    const values = s
      .replace(/x ?= ?/g, '')
      .split(/ ?(?:et|ou|;| ) ?/)
      .filter(Boolean)
      .map((v) => calc(v));
    return values.length === want.length && want.every((w) => values.some((v) => near(v, w)));
  },
  order(want, s) {
    const values = s.split(/[<;]/).map((v) => calc(v.trim()));
    return values.length === want.length && want.every((w, i) => near(values[i], w));
  },
  factor(want, s) {
    const t = s.replace(/[ *]/g, '');
    if (!/^-?\d*x?(\([^()]+\)){1,2}(\^2)?$/.test(t)) return false; // not a product
    return [1.7, -2.3, 5, 0.4].every((x) => near(calc(t, x), calc(want, x)));
  },
  pi: (want, s) => s.includes('π') && near(calc(s.replace(/ ?[cm]?m$/, '')), want * Math.PI),
  such({ digits, by, end }, s) {
    const t = s.replace(/ /g, '');
    return /^[1-9]\d*$/.test(t) && t.length === digits && Number(t) % by === 0 && t.endsWith(String(end));
  },
  /** « centre B, 120° et 240° » : that centre and no other, these angles and no other. */
  turns({ center, angles }, s) {
    const words = s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\b(deux|2|les) rotations?/g, '');
    const letters = words.match(/\b[a-z]\b(?!['’])/g)?.filter((l) => l !== 'a' || !/\ba \d/.test(words)) ?? [];
    const turned = (words.match(/\d+(\.\d+)?/g) ?? []).map(Number);
    return (
      letters.length > 0 &&
      letters.every((l) => l === center) &&
      turned.length > 0 &&
      turned.every((v) => angles.includes(v))
    );
  },
  name: (want, s) => [...s.replace(/triangle|[^a-z]/g, '')].sort().join('') === [...want.toLowerCase()].sort().join(''),
};

/** Whether `given` (what was typed, or the index of the choice) is the answer. */
export function isRight(answer, given) {
  if (answer.pick) return given === answer.ok;
  const s = clean(given ?? '');
  const kind = Object.keys(READ).find((k) => answer[k] !== undefined);
  if (!s || !kind) return false;
  try {
    const asX = (text) => (answer.letter ? text.replaceAll(answer.letter, 'x') : text);
    return READ[kind](asX(answer[kind]), asX(s));
  } catch {
    return false; // not something that can be read as an answer
  }
}

export const isEmpty = (answer, given) => (answer.pick ? given === undefined : !String(given ?? '').trim());
