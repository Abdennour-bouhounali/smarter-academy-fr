// Oracle of the bank « se-reperer-sur-une-sphere » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what the sheet's text says, never from its key: a circle is great when the text gives
// it the sphere's centre (the equator, a meridian made whole, « de centre O »); a coordinate is read from the words
// « au nord / au sud », « à l’est / à l’ouest »; a code from the « Écris $n$ pour « … » » list of its question; a gap of
// longitudes is walked here as signed degrees (+ E, − O), the short way round; an arc is its share of the whole circle.
import { R, oracleOf } from './helpers.mjs';

const num = (s) => Number(String(s).replace(/\\,/g, '').replace('{,}', '.'));
/** The code a question gives a word: « Écris $1$ pour « oui », $2$ pour « non » » → { oui: 1, non: 2 }. */
const codes = (ask) => {
  const out = {};
  for (const m of ask.matchAll(/\$(\d)\$ pour «\s*([^»]+?)\s*»/g)) out[m[2]] = Number(m[1]);
  for (const m of ask.matchAll(/\$(\d)\$ pour \$([A-D])\$/g)) out[m[2]] = Number(m[1]);
  return out;
};
const code = (ask, word) => {
  const c = codes(ask)[word];
  if (!c) throw new Error(`oracle: no code for « ${word} » in « ${ask} »`);
  return R(String(c));
};
/** Every coordinate « $34^\circ\,\text{N}$ » of a text, in order: { v, l }. */
const coords = (text) =>
  [...text.matchAll(/(\d+)\^\\circ\\,\\text\{([NSEO])\}/g)].map((m) => ({ v: Number(m[1]), l: m[2] }));
const signed = ({ v, l }) => (l === 'S' || l === 'O' ? -v : v);
/** The short way round between two longitudes (signed degrees). */
const gap = (a, b) => {
  let d = Math.abs(a - b) % 360;
  if (d > 180) d = 360 - d;
  return d;
};
const one = (list, what) => {
  if (list.length !== 1) throw new Error(`oracle: ${list.length} ${what}, one expected`);
  return list[0];
};
/** A point described in words: its latitude and its longitude, with letters. */
const describedPoint = (text) => {
  const lat = /à \$(\d+)\^\\circ\$ au (nord|sud) de l’équateur/.exec(text);
  const lon = /à \$(\d+)\^\\circ\$ à l’(est|ouest) du méridien de Greenwich/.exec(text);
  if (!lat || !lon) throw new Error(`oracle: no point described in « ${text} »`);
  return {
    la: Number(lat[1]),
    ns: lat[2] === 'nord' ? 'N' : 'S',
    lo: Number(lon[1]),
    eo: lon[2] === 'est' ? 'E' : 'O',
  };
};

export const ORACLE = oracleOf('se-reperer-sur-une-sphere', {
  // great when the centre is O: the equator, a meridian prolonged through both poles, « de centre $O$ »
  'Grand cercle ou petit cercle': ({ text, asks }) => {
    const R0 = num(
      one(
        [...text.matchAll(/rayon de \$([\d\\,]+)\$ cm/g)].map((m) => m[1]),
        'radius',
      ),
    );
    const drawn = text.split('On trace sur elle')[1];
    const great = /l’équateur|deux pôles|de centre \$O\$/.test(drawn) && !/centre est à/.test(drawn);
    return [code(asks[0], great ? 'oui' : 'non'), R(String(R0))];
  },
  'La latitude d’un point': ({ text, asks }) => {
    const p = describedPoint(text);
    return [R(String(p.la)), code(asks[1], p.ns)];
  },
  'La longitude d’un point': ({ text, asks }) => {
    const p = describedPoint(text);
    return [R(String(p.lo)), code(asks[1], p.eo)];
  },
  // the two lengths read; the shorter one, and by how much
  'Le plus court chemin': ({ text, asks }) => {
    const along = num(/suivre ce parallèle\s*:\s*environ \$([\d\\,]+)\$ km/.exec(text)[1]);
    const great = num(/grand cercle qui passe par \$A\$ et \$B\$\s*:\s*environ \$([\d\\,]+)\$ km/.exec(text)[1]);
    return [
      code(asks[0], great < along ? 'l’arc de grand cercle' : 'le parallèle'),
      R(String(Math.abs(along - great))),
    ];
  },
  // each pin's parallel and meridian read; the pin whose four parts match the asked coordinates
  'Placer un point': ({ text, asks }) => {
    const pins = {};
    for (const m of text.matchAll(/\$([A-D])\$ est au croisement du parallèle ([^ ]+) et du méridien ([^ .]+)/g))
      pins[m[1]] = [...coords(m[2]), ...coords(m[3])].map((c) => `${c.v}${c.l}`).join(' ');
    return asks.map((ask) => {
      const want = coords(ask.split('?')[0])
        .map((c) => `${c.v}${c.l}`)
        .join(' ');
      const hit = Object.entries(pins).filter(([, p]) => p === want);
      return code(ask, one(hit, `pins at ${want}`)[0]);
    });
  },
  'Deux points d’un même parallèle': ({ text, asks }) => {
    const [la1, lo1, la2, lo2] = coords(text);
    if (signed(la1) !== signed(la2)) throw new Error('oracle: not one latitude');
    return [code(asks[0], 'le même parallèle'), R(String(gap(signed(lo1), signed(lo2))))];
  },
  'Deux points d’un même méridien': ({ text, asks }) => {
    const [la1, lo1, la2, lo2] = coords(text);
    if (signed(lo1) !== signed(lo2)) throw new Error('oracle: not one longitude');
    return [code(asks[0], 'le même méridien'), R(String(Math.abs(signed(la1) - signed(la2))))];
  },
  // the point through the centre: the opposite vector, (−φ ; λ ± 180°)
  'Le point diamétralement opposé': ({ text, asks }) => {
    const [la, lo] = coords(text);
    const lat = -signed(la);
    let lon = signed(lo) + 180;
    if (lon > 180) lon -= 360;
    return [
      R(String(Math.abs(lat))),
      code(asks[1], lat < 0 ? 'S' : 'N'),
      R(String(Math.abs(lon))),
      code(asks[3], lon < 0 ? 'O' : 'E'),
    ];
  },
  // an arc is its share of the whole equator (360°)
  'Un arc de l’équateur': ({ text }) => {
    const whole = num(/mesure \$([\d\\,]+)\$ km/.exec(text)[1]);
    const [a, b] = coords(text);
    const g = gap(signed(a), signed(b));
    return [R(String(g)), R(String((g * whole) / 360))];
  },
  // a meridian from pole to pole is 180°: the arc to the equator, the arc to the pole of the hemisphere
  'Un arc de méridien': ({ text }) => {
    const half = num(/mesure \$([\d\\,]+)\$ km du pôle Nord au pôle Sud/.exec(text)[1]);
    const [la] = coords(text);
    return [R(String((la.v * half) / 180)), R(String(((90 - la.v) * half) / 180))];
  },
});
