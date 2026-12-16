/* Reads what a pupil types: « 11/12 », « 420,3 », « x² − 36 », « 2²×3×7 », « 7 et -7 ». No eval. */
const clean = (s) => String(s).toLowerCase().replace(/[−–]/g, '-').replace(/[×·⋅]/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3').replace(/(\d),(\d)/g, '$1.$2').replace(/\s+/g, ' ').trim();
function calc(src, x = NaN) { const t = src.replace(/ /g, ''); let i = 0; const fail = () => { throw 0; };
  const atom = () => { if (t[i] === '(') { i++; const v = sum(); if (t[i++] !== ')') fail(); return v; } if (t[i] === 'x') { i++; return x; } const m = /^\d+(\.\d+)?/.exec(t.slice(i)); if (!m) fail(); i += m[0].length; return +m[0]; };
  const pow = () => { const b = atom(); if (t[i] !== '^') return b; i++; const neg = t[i] === '-' && ++i; const e = atom(); return b ** (neg ? -e : e); };
  const sign = () => (t[i] === '-' ? (i++, -sign()) : t[i] === '+' ? (i++, sign()) : pow());
  const prod = () => { let v = sign(); for (;;) { if (t[i] === '*') { i++; v *= sign(); } else if (t[i] === '/') { i++; v /= sign(); } else if (i < t.length && /[x(]/.test(t[i])) v *= pow(); else return v; } };
  const sum = () => { let v = prod(); while (t[i] === '+' || t[i] === '-') { const o = t[i++], w = prod(); v = o === '+' ? v + w : v - w; } return v; };
  const v = sum(); if (i < t.length) fail(); return v; }
const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
function right(a, typed) { let s = clean(typed); if (!s) return false; try {
  if (a.frac) { const m = /^(-?\d+) ?\/ ?(\d+)$/.exec(s); return !!m && +m[1] === a.frac[0] && +m[2] === a.frac[1]; }
  if (a.num !== undefined) { s = s.replace(/^[a-z]+ ?= ?/, '').replace(/ ?(€|euros?|cm|min|minutes|m|°|degr[ée]s?)\.?$/, ''); return near(calc(s), a.num); }
  if (a.expr) { if (/[()]/.test(s)) return false; if ((s.match(/[+-]/g) || []).length > (a.expr.match(/[+-]/g) || []).length + (s[0] === '-' && a.expr[0] !== '-' ? 1 : 0)) return false; return [1.7, -2.3, 5, .4].every((x) => near(calc(s, x), calc(a.expr, x))); }
  if (a.primes) { s = s.replace(/^84 ?= ?/, ''); let v = 1; const ok = s.split('*').every((f) => { const m = /^(\d+)(?:\^(\d+))?$/.exec(f.trim()); if (!m) return false; const b = +m[1]; if (b < 2) return false; for (let d = 2; d * d <= b; d++) if (b % d === 0) return false; v *= b ** (m[2] ?? 1); return true; }); return ok && v === a.primes; }
  if (a.set) { const v = s.replace(/x ?= ?/g, '').split(/ ?(?:et|ou|;| ) ?/).filter(Boolean).map((q) => calc(q)); return v.length === a.set.length && a.set.every((w) => v.some((q) => near(q, w))); }
} catch { return false; } return false; }
export { right, calc };
