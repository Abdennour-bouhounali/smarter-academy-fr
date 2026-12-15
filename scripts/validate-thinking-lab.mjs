#!/usr/bin/env node
/**
 * Porte de validation du contenu du « labo des énigmes » (l'échelle des défis).
 * Copie du principe de validate-exercises.mjs : un contrat est un script qui échoue.
 *
 * Ce que le schéma ne peut pas dire et qui se vérifie ici :
 *   — la réponse est lisible par le vrai juge (checkAnswer) et s'accepte elle-même,
 *     pour CHAQUE tuple de `params` ;
 *   — chaque erreur déclarée est REFUSÉE et reconnue comme elle-même ;
 *   — rien de ce que l'élève voit AVANT la porte (clés, réponses « Pas encore », exemple)
 *     ne contient la réponse, ni comme texte ni comme valeur ;
 *   — la tranche cachée suit le numéro, les sommets sont les multiples de 25 ;
 *   — une relecture de ≥ 6 pas a une pause « Explique-toi » ;
 *   — numéros et ids uniques, nom de fichier = NNNN-id.json ;
 *   — un défi RACONTÉ (`voiced`) : ses battements ont un verbe connu, ses phrases existent, rien d'avant la porte
 *     ne dit la réponse, sa scène existe ; en --strict, chaque phrase de chaque tuple a son clip à jour ;
 *   — mots interdits (règles de contenu de la France, FRENCH_LANGUAGE_CONTRACT.md §9) ;
 *   — en --strict : aucun défi `draft`, index généré à jour, ≥ 1 défi sur 5 montre une impasse.
 *
 *   node scripts/validate-thinking-lab.mjs [--strict] [--json]
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateAgainstSchema } from './lib/jsonSchemaSubset.mjs';
import { readChallenges, readLessons, indexIsFresh, CONTENT_ROOT, repoRoot } from './build-thinking-lab-index.mjs';
import { checkAnswer, mistakeExpression, expressionOptions, exactValue } from '../packages/core/thinkingLab/checkAnswer.js';
import { parseExpression, equivalentExpressions, evaluateExpression, closeEnough } from '../packages/core/thinkingLab/expression.js';
import { allTuples, fillChallenge } from '../packages/core/thinkingLab/params.js';
import { voiceProblems, lessonVoiceProblems } from './thinking-lab-voice.mjs';

/** A chapter of the curriculum, by grade and code (a programme problem names its chapter). */
const UNIT_FILES = new Map();
function curriculumUnit(grade, code) {
  if (!UNIT_FILES.has(grade)) {
    const dir = join(repoRoot, 'packages/core/curriculum/fr');
    const file = readdirSync(dir).find((f) => f.startsWith(`units_${grade}_`) && f.endsWith('.json'));
    UNIT_FILES.set(grade, file ? JSON.parse(readFileSync(join(dir, file), 'utf8')).units : []);
  }
  return UNIT_FILES.get(grade).find((u) => u.code === code) ?? null;
}

const FIGURES_DIR = join(repoRoot, 'apps/web/src/features/thinkingLab/figures');
const SCENES_DIR = join(repoRoot, 'apps/web/src/features/thinkingLab/player/scenes');
const SCHEMA = JSON.parse(readFileSync(join(CONTENT_ROOT, '_schema/challenge.schema.json'), 'utf-8'));
const LESSON_SCHEMA = JSON.parse(readFileSync(join(CONTENT_ROOT, '_schema/lesson.schema.json'), 'utf-8'));

/** Tranches cachées (THINKING_LAB.md §5 ; banque §1). */
export const BANDS = [
  { band: 'primary', from: 1, to: 120 },
  { band: 'middle', from: 121, to: 260 },
  { band: 'secondary', from: 261, to: 420 },
  { band: 'university', from: 421, to: 9000 },
  // « Les défis du programme »: off the ladder (`track`), the same gate as the middle band.
  { band: 'programme', from: 9001, to: 9999 },
];
export const bandOf = (number) => BANDS.find((b) => number >= b.from && number <= b.to)?.band;

/* Règles de contenu de la France (FRENCH_LANGUAGE_CONTRACT.md §9, plan §7bis) — portage de la règle culturelle
   algérienne : jamais d'alcool, de tabac, de pari, de casino, de jeu d'argent ni de cartes à jouer ; aucune religion
   ni fête religieuse. Un DÉ, une pièce, une urne, une roue sont le matériel du brevet : permis comme EXPÉRIENCE
   (le dé était interdit en Algérie, il ne l'est plus). Les intérêts d'un prêt sont un contexte de pourcentages en
   France : retirés de la liste. Le porc reste interdit (« un contexte qui n'exclut personne » ❓ — à confirmer par le
   propriétaire, plan §7 ligne 7).
   Mots entiers, insensibles à la casse et aux élisions (« l'alcool », « d'alcool ») ; « Paris » (la ville) n'est pas
   « paris » (des paris) : seules les formes du verbe et « paris sportifs » sont cherchées. */
const FORBIDDEN_FR = [
  'alcool', 'alcools', 'alcoolisé', 'alcoolisée', 'alcoolisés', 'alcoolisées', 'vin', 'vins', 'bière', 'bières',
  'apéritif', 'apéritifs', 'champagne', 'whisky', 'vodka', 'rhum', 'cidre',
  'tabac', 'cigarette', 'cigarettes', 'cigare', 'cigares', 'vapoteuse',
  'pari', 'parier', 'parie', 'parient', 'pariez', 'parions', 'parieur', 'parieurs', 'casino', 'casinos', 'loto',
  'loterie', 'loteries', 'tombola', 'tiercé', 'poker', 'roulette', 'belote', 'tarot', 'blackjack',
  'porc', 'porcs', 'jambon', 'lardons', 'saucisson',
  'noël', 'pâques', 'halloween', 'ramadan', 'aïd', 'hanoucca', 'église', 'mosquée', 'synagogue', 'prière', 'bible', 'coran',
];
const FORBIDDEN_PHRASES_FR = ['paris sportifs', 'jeu d’argent', 'jeux d’argent', 'jeu de cartes', 'jeux de cartes', 'cartes à jouer', 'carte à jouer', 'jeu de 32 cartes', 'jeu de 52 cartes', 'machine à sous', 'ticket à gratter'];
const FORBIDDEN_EN = /\b(pigs?|pork|wine|beer|alcohol|casino|lottery|gambl\w*|betting|poker|usury|playing cards?)\b/i;
// 🎲 a die is allowed (an experiment); 🃏 a playing card is not; 🚬 tobacco.
const FORBIDDEN_EMOJI = /[🐷🐖🐗🍷🍺🍻🥂🍸🍹🥓🌭🎰🃏🚬🎄🎅⛪✝🕍🔯🕌]/u;
const normalize = (s) => String(s).toLowerCase().replace(/['’]/g, '’');
const wordPattern = (w) => new RegExp(`(?<!\\p{L})${w}(?!\\p{L})`, 'u');
const FORBIDDEN_WORD_PATTERNS = FORBIDDEN_FR.map((w) => [w, wordPattern(w)]);

export function forbiddenIn(text) {
  const s = normalize(text);
  for (const [w, re] of FORBIDDEN_WORD_PATTERNS) if (re.test(s)) return w;
  for (const p of FORBIDDEN_PHRASES_FR) if (s.includes(p)) return p;
  const en = FORBIDDEN_EN.exec(s);
  if (en) return en[0];
  const emoji = FORBIDDEN_EMOJI.exec(String(text));
  return emoji ? emoji[0] : null;
}

function* strings(node, path = '') {
  if (typeof node === 'string') yield [path, node];
  else if (Array.isArray(node)) for (const [i, v] of node.entries()) yield* strings(v, `${path}[${i}]`);
  else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) yield* strings(v, path ? `${path}.${k}` : k);
}

/** Les noms de fonctions et de constantes qu'une formule écrit en lettres latines. */
const MATH_WORDS = new Set(['sqrt', 'pi', 'sin', 'cos', 'tan', 'ln', 'log', 'exp', 'abs']);

/**
 * Les morceaux « mathématiques » d'un texte FRANÇAIS : suites de chiffres, de lettres isolées (les variables),
 * de noms de fonctions et d'opérateurs. Un mot de prose (deux lettres ou plus, ou une lettre accentuée) coupe la
 * suite — en arabe, toute lettre latine était des mathématiques ; en français, « Réponse » n'en est pas (plan §8bis).
 * Chaque suite est aussi proposée sans ses lettres isolées de bord (« a 0,3 » → « 0,3 » : « a » est le verbe).
 */
export function mathCandidates(text) {
  const out = new Set();
  const add = (piece) => {
    const c = piece.trim().replace(/[.,:;]+$/, '').replace(/^[.,]+/, '').trim();
    if (/[0-9A-Za-zπ√]/.test(c)) out.add(c);
  };
  const tokens = String(text).match(/\p{L}+|\d+(?:[.,]\d+)*|\s+|./gsu) ?? [];
  const isLetter = (t) => /^[A-Za-zπ]$/.test(t);
  const mathy = (t) =>
    /^\d/.test(t) || /^\s+$/.test(t) || /^[π√²³⁴+\-−*/×·÷^().,|=:;<>⩽⩾≤≥]$/u.test(t) || isLetter(t) || MATH_WORDS.has(t.toLowerCase());
  const runs = [[]];
  for (const t of tokens) {
    if (mathy(t)) runs.at(-1).push(t);
    else runs.push([]);
  }
  for (const run of runs) {
    for (const piece of run.join('').split(/[=:;]/)) add(piece);
    // The same run without an isolated letter at either end, standing apart (the French « a », « y » next to a number).
    const t = [...run];
    const trimSpaces = () => {
      while (t.length && /^\s+$/.test(t[0])) t.shift();
      while (t.length && /^\s+$/.test(t.at(-1))) t.pop();
    };
    trimSpaces();
    let cut = false;
    while (t.length > 2 && isLetter(t[0]) && /^\s+$/.test(t[1])) { t.splice(0, 2); cut = true; trimSpaces(); }
    while (t.length > 2 && isLetter(t.at(-1)) && /^\s+$/.test(t.at(-2))) { t.splice(-2, 2); cut = true; trimSpaces(); }
    if (cut) for (const piece of t.join('').split(/[=:;]/)) add(piece);
  }
  return [...out];
}

/** Le texte `text` divulgue-t-il la réponse `spec` ? (chaîne ou valeur) */
export function leaksAnswer(text, spec) {
  if (spec.check === 'choice') {
    const correct = (spec.choices ?? []).find((c) => c.id === spec.value);
    return Boolean(correct && correct.text.length > 2 && String(text).includes(correct.text));
  }
  for (const cand of mathCandidates(text)) {
    if (spec.check === 'expression') {
      const opts = expressionOptions(spec);
      if (!parseExpression(cand, opts.vars).ok) continue;
      if (equivalentExpressions(cand, String(spec.value), opts).equivalent) return cand;
    } else {
      const v = evaluateExpression(cand, {}, []);
      const expected = evaluateExpression(String(spec.value), {}, []);
      if (v !== null && expected !== null && closeEnough(v, expected, 1e-9, 1e-12)) return cand;
    }
  }
  return null;
}

/** Ce que l'élève voit AVANT que la porte s'ouvre (l'énoncé exclu : il porte les données). */
function beforeGateTexts(c) {
  const texts = [];
  (c.keys ?? []).forEach((k, i) => texts.push([`keys[${i}]`, k.text]));
  (c.mistakes ?? []).forEach((m, i) => texts.push([`mistakes[${i}].reply`, m.reply]));
  if (c.example) {
    texts.push(['example.statement', c.example.statement]);
    c.example.steps.forEach((s, i) => texts.push([`example.steps[${i}]`, s]));
  }
  if (c.voiced) {
    // A voiced challenge: everything outside `after` is seen and HEARD before the gate.
    const { after: _after, ...before } = c.voiced;
    for (const [path, text] of strings(before, 'voiced')) texts.push([path, text]);
  }
  return texts;
}


/** The verbs of a beat (THINKING_LAB.md « Voiced challenges »): one per beat. `with` rides beside `say`. */
const BEAT_VERBS = ['say', 'scene', 'wait', 'thought', 'jot', 'strike', 'next', 'press', 'choose', 'type', 'act', 'card', 'statement', 'search', 'rule', 'reveal'];
/** Which verbs a script may use, by the place it is played in. */
const ALLOWED = {
  presentation: new Set(['say', 'scene', 'wait', 'next', 'press', 'statement', 'search']),
  copy: new Set(['say', 'scene', 'wait', 'choose', 'type', 'act']),
  session: new Set(['say', 'scene', 'wait', 'thought', 'jot', 'strike', 'next', 'press', 'choose', 'type', 'act', 'card', 'rule', 'reveal']),
  lesson: new Set(['say', 'scene', 'wait', 'jot', 'strike', 'next', 'press', 'choose', 'type', 'act', 'card', 'rule', 'reveal']),
};
const PLACE_NAME = { presentation: 'la présentation', copy: 'une question de la copie', session: 'la séance guidée', lesson: 'une leçon' };
/** What the schema cannot say about a voiced challenge. `known` = the line ids a script may say. */
function checkBeats(beats, where, { known, place, thoughts = 0 }, err) {
  const session = place !== 'presentation' && place !== 'copy';
  const jots = new Set();
  const walk = (list, path) =>
    list.forEach((b, i) => {
      const at = `${path}[${i}]`;
      const verbs = BEAT_VERBS.filter((v) => v in b);
      if (verbs.length !== 1) return err(at, `un battement a UN verbe parmi ${BEAT_VERBS.join(', ')} (trouvé : ${verbs.join(', ') || 'aucun'})`);
      const verb = verbs[0];
      const extra = Object.keys(b).filter((k) => ![verb, 'with', 'mood', 'args', 'as', 'tone'].includes(k));
      if (extra.length) err(at, `champ inconnu « ${extra[0]} »`);
      if (!ALLOWED[place].has(verb)) err(at, `« ${verb} » n'existe pas dans ${PLACE_NAME[place]}`);
      const line = (id, w) => {
        if (typeof id !== 'string' || !known.has(id)) err(w, `la phrase « ${id} » n'existe pas${session ? '' : ' dans les phrases d\'avant la porte'}`);
      };
      if (verb === 'say') line(b.say, at);
      if (b.with && verb !== 'say') err(at, '« with » accompagne une phrase (say)');
      if (b.with) walk(b.with, `${at}.with`);
      if (verb === 'wait' && !(Number.isFinite(b.wait) && b.wait >= 0 && b.wait <= 8000)) err(at, 'wait : des millisecondes, 8000 au plus');
      if (verb === 'thought' && !(Number.isInteger(b.thought) && b.thought >= 0 && b.thought < thoughts)) err(at, 'thought : hors des pensées déclarées');
      if (verb === 'jot' && b.as) jots.add(b.as);
      if (verb === 'strike' && !jots.has(b.strike)) err(at, `strike : aucune ligne du carnet nommée « ${b.strike} » avant`);
      if (verb === 'choose') {
        if (!Array.isArray(b.choose) || b.choose.length < 2) return err(at, 'choose : au moins deux choix');
        if (b.choose.filter((o) => o.ok).length !== 1) err(at, 'choose : exactement un choix juste');
        b.choose.forEach((o, k) => line(o.say, `${at}.choose[${k}].say`));
      }
      if (verb === 'type') {
        if (!/^-?\d+$/.test(String(b.type?.answer ?? ''))) err(at, `type : la réponse est un entier (lu : « ${b.type?.answer} »)`);
        line(b.type?.wrong, `${at}.type.wrong`);
        line(b.type?.right, `${at}.type.right`);
        (b.type?.wrongs ?? []).forEach((w, k) => {
          if (!/^-?\d+$/.test(String(w.is))) err(`${at}.type.wrongs[${k}].is`, `« ${w.is} » n'est pas un entier`);
          if (String(w.is) === String(b.type?.answer)) err(`${at}.type.wrongs[${k}]`, 'la bonne réponse ne peut pas avoir une phrase d\'erreur');
          line(w.say, `${at}.type.wrongs[${k}].say`);
        });
      }
      if (verb === 'rule' && b.rule !== null && !(typeof b.rule?.title === 'string' && Array.isArray(b.rule?.items) && b.rule.items.length >= 1 && b.rule.items.length <= 4)) err(at, 'rule : { title, items } avec 1 à 4 lignes, ou null pour fermer');
      if (verb === 'reveal' && !Number.isInteger(b.reveal)) err(at, 'reveal : le rang d\'une ligne de la règle');
      if (verb === 'act') for (const [k, v] of Object.entries(b.args ?? {})) if (['low', 'high', 'right', 'wrong', 'equal'].includes(k)) line(v, `${at}.args.${k}`);
      // A scene's act may name one line per thing he can touch: args.say = { <thing>: <line id> }.
      if (verb === 'act' && b.args?.say && typeof b.args.say === 'object') for (const [k, v] of Object.entries(b.args.say)) line(v, `${at}.args.say.${k}`);
    });
  walk(beats, where);
}

/** A voiced challenge, filled for one tuple. */
function checkVoiced(f, tag, err, { strict }) {
  const v = f.voiced;
  if (!existsSync(join(SCENES_DIR, `${v.scene.family}.jsx`))) err('voiced.scene.family', `aucune scène ${v.scene.family}.jsx dans apps/web/src/features/thinkingLab/player/scenes/`);
  for (const [path, text] of strings(v, 'voiced')) {
    // Outside a formula ($…$ may hold LaTeX braces), no brace survives the filling.
    if (/\{=/.test(text) || /\{[a-zA-Z][a-zA-Z0-9_]*\}/.test(text.replace(/\$[^$]*\$/g, ''))) err(`${path}${tag}`, 'un {nom} ou un {=calcul} non rempli (variable absente, ou résultat non entier)');
  }
  const before = new Set(Object.keys(v.lines));
  const all = new Set([...before, ...Object.keys(v.after.lines)]);
  for (const id of before) if (id in v.after.lines) err(`voiced.after.lines.${id}`, 'ce nom de phrase existe déjà avant la porte');
  for (const id of all) if (!/^[a-z0-9]+$/.test(id) ) err(`voiced.lines.${id}`, 'un nom de phrase : lettres minuscules et chiffres');
  checkBeats(v.presentation, 'voiced.presentation', { known: before, place: 'presentation' }, err);
  (v.search.copy ?? []).forEach((q, i) => checkBeats(q.beats, `voiced.search.copy[${i}].beats`, { known: before, place: 'copy' }, err));
  if (!v.presentation.some((b) => 'search' in b)) err('voiced.presentation', 'la présentation ouvre la recherche (un battement « search »)');
  checkBeats(v.after.session, 'voiced.after.session', { known: all, place: 'session', thoughts: v.after.thoughts.length }, err);
  if (!('card' in (v.after.session.at(-1) ?? {}))) err('voiced.after.session', 'la séance finit sur la carte gagnée (un battement « card »)');
  for (const [k, id] of Object.entries(v.search.replies)) if (!before.has(id)) err(`voiced.search.replies.${k}`, `la phrase « ${id} » n'existe pas avant la porte`);
  if (v.search.sandbox?.done && !before.has(v.search.sandbox.done)) err('voiced.search.sandbox.done', `la phrase « ${v.search.sandbox.done} » n'existe pas avant la porte`);
  if (!Object.hasOwn(v.after.lines, v.after.solved)) err('voiced.after.solved', `la phrase « ${v.after.solved} » n'existe pas`);
  // The session's own typed answers and choices are re-read by a person; the validator only proves they are well formed.
  if (strict) for (const problem of voiceProblems(f, tag)) err('voiced › voix', problem);
}

function checkAnswerSpec(spec, where, err) {
  if (spec.check === 'choice' && !(spec.choices ?? []).some((c) => c.id === spec.value)) {
    err(where, `la réponse « ${spec.value} » n'est pas un des choix`);
    return false;
  }
  try {
    // integer/rational : la valeur attendue peut être une expression constante remplie par params ;
    // l'élève, lui, écrit le nombre — c'est ce nombre exact que l'on soumet.
    const asTyped = ['integer', 'rational'].includes(spec.check) ? exactValue(String(spec.value))?.toString() ?? String(spec.value) : String(spec.value);
    const self = checkAnswer(spec, asTyped);
    if (!self.correct) err(where, `la réponse ne s'accepte pas elle-même (${self.outcome})`);
    return self.correct;
  } catch (e) {
    err(where, e.message);
    return false;
  }
}

/**
 * @param {{file: string, data?: object, error?: string}[]} entries
 * @returns {{errors: string[], warnings: string[]}}
 */
export function validateThinkingLab(entries, { strict = false } = {}) {
  const errors = [];
  const warnings = [];
  const ids = new Map();
  const numbers = new Map();
  const knownIds = new Set(entries.map((e) => e.data?.id).filter(Boolean));
  let withDeadEnd = 0;
  let valid = 0;

  for (const { file, data: c, error } of entries) {
    const err = (where, msg) => errors.push(`${file}${where ? ` › ${where}` : ''} : ${msg}`);
    const warn = (where, msg) => warnings.push(`${file}${where ? ` › ${where}` : ''} : ${msg}`);
    if (error) {
      err('', error);
      continue;
    }
    const schemaErrors = validateAgainstSchema(c, SCHEMA);
    if (schemaErrors.length) {
      for (const e of schemaErrors) err('schéma', e);
      continue;
    }
    valid++;

    const expectedFile = `${String(c.number).padStart(4, '0')}-${c.id}.json`;
    if (file !== expectedFile) err('', `le fichier doit s'appeler ${expectedFile}`);
    if (ids.has(c.id)) err('id', `« ${c.id} » déjà pris par ${ids.get(c.id)}`);
    ids.set(c.id, file);
    if (numbers.has(c.number)) err('number', `${c.number} déjà pris par ${numbers.get(c.number)}`);
    numbers.set(c.number, file);

    if (bandOf(c.number) !== c.band) err('band', `le numéro ${c.number} est dans la tranche « ${bandOf(c.number)} », pas « ${c.band} »`);
    const isSummit = c.number % 25 === 0 && c.band !== 'programme';
    if (c.summit !== isSummit) err('summit', `summit doit valoir ${isSummit} pour le numéro ${c.number}`);
    if ((c.band === 'programme') !== (c.track?.kind === 'programme')) err('track', 'un problème du programme a `track` ET un numéro à partir de 9001 (tranche `programme`) ; une pierre de l\'échelle n\'a ni l\'un ni l\'autre');
    if (c.track && !c.voiced) err('track', 'un problème du programme est raconté (`voiced`)');
    if (c.track?.unitCode) {
      const unit = curriculumUnit(c.track.grade, c.track.unitCode);
      if (!unit) err('track.unitCode', `aucun chapitre ${c.track.unitCode} dans le programme de ${c.track.grade}`);
      else if (unit.title !== c.track.unit) err('track.unit', `le chapitre ${c.track.unitCode} s'appelle « ${unit.title} »`);
    }
    if (c.id.startsWith('lesson-')) err('id', '« lesson- » est réservé aux leçons de méthode (le dossier de leurs voix)');
    if (c.band === 'primary' && !c.example) err('example', 'la tranche primaire montre un exemple résolu AVANT l\'essai');
    if (c.band !== 'primary' && c.example) err('example', 'seule la tranche primaire a un exemple avant l\'essai');
    if (c.status === 'published' && c.keys.length !== 3) err('keys', `un défi publié a 3 clés (S → 👁 → R), il en a ${c.keys.length}`);
    if (strict && c.status !== 'published') err('status', 'rien de généré ne reste `draft` (règle du propriétaire)');

    if (c.replay.length >= 6 && !c.replay.some((s) => s.ask)) err('replay', 'une relecture de ≥ 6 pas a une pause « Explique-toi » (ask)');
    c.replay.forEach((s, i) => {
      if (s.ask && s.ask.correct >= s.ask.options.length) err(`replay[${i}].ask.correct`, 'indice hors des options');
    });
    if (c.replay.some((s) => s.phase === 'B')) withDeadEnd++;

    if (c.figure && !existsSync(join(FIGURES_DIR, `${c.figure.component}.jsx`))) err('figure.component', `aucune figure ${c.figure.component}.jsx dans apps/web/src/features/thinkingLab/figures/`);
    if (c.twin && !knownIds.has(c.twin)) warn('twin', `le jumeau « ${c.twin} » n'existe pas encore`);
    if (c.twin === c.id) err('twin', 'un défi n\'est pas son propre jumeau');

    for (const [path, text] of strings(c)) {
      const bad = forbiddenIn(text);
      if (bad) err(path, `mot interdit « ${bad} » (règles de contenu, FRENCH_LANGUAGE_CONTRACT.md §9)`);
    }

    for (const values of allTuples(c.params)) {
      const f = fillChallenge(c, values);
      const tag = Object.keys(values).length ? ` [${JSON.stringify(values)}]` : '';
      for (const [path, text] of strings({ statement: f.statement, keys: f.keys, replay: f.replay })) {
        if (/\{[a-zA-Z][a-zA-Z0-9_]*\}/.test(text)) err(`${path}${tag}`, 'un {nom} non rempli (variable absente de params)');
      }
      if (!checkAnswerSpec(f.answer, `answer${tag}`, err)) continue;
      f.mistakes.forEach((m, i) => {
        try {
          const typed = ['integer', 'rational'].includes(f.answer.check) && !m.outside ? exactValue(String(m.value))?.toString() ?? String(m.value) : mistakeExpression(m);
          const r = checkAnswer(f.answer, typed, { mistakes: f.mistakes });
          if (r.outcome === 'syntax_error') err(`mistakes[${i}]${tag}`, `valeur illisible « ${m.value} »`);
          else if (r.correct) err(`mistakes[${i}]${tag}`, 'l\'erreur déclarée est ACCEPTÉE comme juste');
          else if (r.mistakeIndex !== i) err(`mistakes[${i}]${tag}`, `l'erreur n'est pas reconnue comme elle-même (reconnue : ${r.mistakeIndex})`);
        } catch (e) {
          err(`mistakes[${i}]${tag}`, e.message);
        }
      });
      for (const [where, text] of beforeGateTexts(f)) {
        const leak = leaksAnswer(text, f.answer);
        if (leak) err(`${where}${tag}`, `divulgue la réponse avant la porte (« ${leak} »)`);
      }
      if (f.voiced) checkVoiced(f, tag, err, { strict });
      (f.parts ?? []).forEach((p, i) => checkAnswerSpec(p.answer, `parts[${i}].answer${tag}`, err));
      if (f.ceiling) checkAnswerSpec(f.ceiling.answer, `ceiling.answer${tag}`, err);
    }
  }

  if (strict) {
    if (!indexIsFresh(entries)) errors.push('index.generated.json : périmé — relance `npm run build:thinking-lab-index`');
    if (valid > 0 && withDeadEnd * 5 < valid) errors.push(`banque : ${withDeadEnd} défi(s) sur ${valid} montrent une impasse « ↩ » (il en faut au moins un sur cinq)`);
  }
  return { errors, warnings };
}

/**
 * The lessons of method (THINKING_LAB.md « Lessons of method »): no answer, no gate — a well-formed script, a scene
 * that exists, the content rules, and in --strict a clip for every sentence.
 * @param {{file: string, data?: object, error?: string}[]} entries
 */
export function validateLessons(entries, { strict = false } = {}) {
  const errors = [];
  const ids = new Set();
  for (const { file, data: l, error } of entries) {
    const err = (where, msg) => errors.push(`lessons/${file}${where ? ` › ${where}` : ''} : ${msg}`);
    if (error) {
      err('', error);
      continue;
    }
    const schemaErrors = validateAgainstSchema(l, LESSON_SCHEMA);
    if (schemaErrors.length) {
      for (const e of schemaErrors) err('schéma', e);
      continue;
    }
    if (file !== `${l.order}-${l.id}.json`) err('', `le fichier doit s'appeler ${l.order}-${l.id}.json`);
    if (ids.has(l.id)) err('id', `« ${l.id} » existe déjà`);
    ids.add(l.id);
    if (strict && l.status !== 'published') err('status', 'rien de généré ne reste `draft` (règle du propriétaire)');
    if (!existsSync(join(SCENES_DIR, `${l.scene.family}.jsx`))) err('scene.family', `aucune scène ${l.scene.family}.jsx dans apps/web/src/features/thinkingLab/player/scenes/`);
    for (const [path, text] of strings(l)) {
      const bad = forbiddenIn(text);
      if (bad) err(path, `mot interdit « ${bad} » (règles de contenu, FRENCH_LANGUAGE_CONTRACT.md §9)`);
    }
    const known = new Set(Object.keys(l.lines));
    for (const id of known) if (!/^[a-z0-9]+$/.test(id)) err(`lines.${id}`, 'un nom de phrase : lettres minuscules et chiffres');
    const said = new Set();
    l.stages.forEach((st, i) => {
      checkBeats(st.beats, `stages[${i}].beats`, { known, place: 'lesson' }, err);
      for (const m of JSON.stringify(st.beats).matchAll(/"([a-z0-9]+)"/g)) if (known.has(m[1])) said.add(m[1]);
      const cards = st.beats.filter((b) => 'card' in b).length;
      if (i < l.stages.length - 1 ? cards : cards !== 1 || !('card' in st.beats.at(-1))) err(`stages[${i}]`, 'la carte se gagne une fois, au dernier battement de la dernière étape');
    });
    for (const id of known) if (!said.has(id)) err(`lines.${id}`, 'cette phrase n\'est dite nulle part');
    if (strict) for (const problem of lessonVoiceProblems(l)) err('voix', problem);
  }
  return { errors };
}

function main() {
  const argv = process.argv.slice(2);
  const strict = argv.includes('--strict');
  const entries = readChallenges();
  const { errors, warnings } = validateThinkingLab(entries, { strict });
  const lessons = readLessons();
  errors.push(...validateLessons(lessons, { strict }).errors);
  if (argv.includes('--json')) {
    console.log(JSON.stringify({ files: entries.length, errors, warnings }, null, 2));
  } else {
    console.log(`validate-thinking-lab: ${entries.length} défi(s) lu(s), ${lessons.length} leçon(s)${strict ? ' [strict]' : ''}`);
    if (warnings.length) {
      console.warn(`\n${warnings.length} avertissement(s) :`);
      for (const w of warnings) console.warn(`  - ${w}`);
    }
    if (errors.length) {
      console.error(`\n${errors.length} erreur(s) :`);
      for (const e of errors) console.error(`  - ${e}`);
    } else {
      console.log('Validation passed');
    }
  }
  return errors.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main());
