// Oracle of the bank « probabilite-une-epreuve » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from what is read in the sheet's text: the outcomes are listed (1 … n, the
// days of the week, the letters of a word), those of the event are COUNTED one by one, and a probability is that count
// over the number of equally likely outcomes — or 1 less the probability of the opposite event.
import { R, q, nums, named, mentioned, eventCount, upTo, oracleOf } from './helpers.mjs';

const total = (items) => items.reduce((s, it) => s + it.n, 0);
const count = (items, ask) => {
  const hit = mentioned(items, ask);
  if (!hit.length) throw new Error(`nothing named in « ${ask} »`);
  return total(hit);
};
const prob = (part, whole) => R(q(part).div(whole));
const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
/** the last number of « numérotés de 1 à n » */
const lastNumber = (text) => nums(/de \$1\$ à \$\d+\$/.exec(text)[0])[1];

export const ORACLE = oracleOf('probabilite-une-epreuve', {
  'Lister les issues': ({ text, asks }) => {
    if (/jour de la semaine/.test(text)) {
      const letter = /lettre (\p{L})/u.exec(asks[1])[1].toLowerCase();
      return [R(DAYS.length), R(DAYS.filter((d) => d.startsWith(letter)).length)];
    }
    if (/lettre du mot/.test(text)) {
      const word = /«\s*(\p{L}+)\s*»/u.exec(text)[1].toLowerCase();
      if (!/voyelle/.test(asks[1])) throw new Error(asks[1]);
      return [R(word.length), R([...word].filter((c) => 'aeiouy'.includes(c)).length)];
    }
    const n = lastNumber(text);
    return [R(n), R(eventCount(upTo(n), asks[1]))];
  },
  // the colours, then the equal parts
  'Couleurs ou parts égales': ({ text }) => [R(named(text).length), R(total(named(text)))],
  'Une boule dans une urne': ({ text, asks }) => [R(total(named(text))), prob(count(named(text), asks[1]), total(named(text)))],
  'Des jetons numérotés': ({ S: [n], asks }) => {
    const k = eventCount(upTo(n), asks[0]);
    return [R(k), prob(k, n)];
  },
  'Un événement, deux couleurs': ({ text, asks }) => {
    const items = named(text.split('On en prend')[0]);
    const k = count(items, asks[0]);
    return [R(k), prob(k, total(items))];
  },
  // two probabilities a/b and c/d : those of the opposite events
  "L'événement contraire": ({ S: [a, b, c, d] }) => [R(q(1).sub(q(a).div(b))), R(q(1).sub(q(c).div(d)))],
  'Une roue de couleurs': ({ text, asks, S: [parts] }) => {
    const items = named(text.split(':')[1]);
    if (total(items) !== Number(parts)) throw new Error('Une roue de couleurs: parts');
    return asks.map((ask) => prob(count(items, ask), parts));
  },
  // an event among 1 … n, then its opposite
  'Passer par le contraire': ({ S: [n], asks }) => {
    const k = eventCount(upTo(n), asks[0]);
    return [prob(k, n), R(q(1).sub(q(k).div(n)))];
  },
  // n things, a probability a/b : how many are of the kind, how many are not
  'Retrouver un effectif': ({ S: [n, a, b] }) => {
    const k = q(n).mul(a).div(b);
    return [R(k), R(q(n).sub(k))];
  },
  // « A or B », then « not A »
  'Un membre choisi au hasard': ({ text, asks }) => {
    const items = named(text.split(':')[1]);
    const all = total(items);
    return [prob(count(items, asks[0]), all), prob(all - count(items, asks[1]), all)];
  },
});
