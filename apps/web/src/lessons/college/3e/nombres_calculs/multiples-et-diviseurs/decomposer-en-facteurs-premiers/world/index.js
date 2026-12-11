/**
 * THE CONTENT of lesson `decomposer-en-facteurs-premiers` for its flat world « La récolte du rucher » (`honey-harvest`,
 * kit2d): everything the platform reads of the lesson's world content, in ONE object (`lesson`). The world plays
 * `story` (`world/story.js`, the kit2d STORY); the shell and the kit's pages read the rest — the keys and their tablets,
 * the modules each key completes, the practice ladder and its map (« Espace d’entraînement », `training: true` in the
 * pack), the exam sittings, the road, the evidence, the knowledge sheets and their cards, the names of the levels.
 * Named in the lesson's pack (`lesson.pack.js`).
 */
import { evidence, trainerEvidence } from './evidence';
import { KEYS, journey } from './journey';
import { MODULE_KEYS, TABLETS } from './keys';
import { CARDS, KNOWLEDGE } from './knowledge';
import { ladder, PRACTICE_MAP } from './practice';
import { sittings } from './sitting';
import { STORY } from './story';
import { TEXT } from './text';
import { trainer } from './trainer';

export const lesson = {
  /** The rules of the lesson, in the order the story gives them. */
  keys: KEYS,
  /** The tablet of each rule: { icon, title, lines, math, notes }. */
  rules: TABLETS,
  /** The keys the lesson's own progress proves: those the modules he completed teach (`MODULE_KEYS`). */
  keysFromModules(done = []) {
    const proved = new Set(done.flatMap((m) => MODULE_KEYS[Number(m)] ?? []));
    return KEYS.filter((k) => proved.has(k));
  },
  /** The story the world plays (kit2d): the opening question, the check-up, the four places, the windows, the last round. */
  story: STORY,
  ladder,
  /** The practice hub: { root, positions, edges }. */
  practiceMap: PRACTICE_MAP,
  sittings,
  /** « S’entraîner » : its questions, how they are judged, and which of their answers are evidence. */
  trainer: { ...trainer, evidenceOf: trainerEvidence },
  journey,
  evidence,
  /** Which card of the knowledge map trains what a sitting missed (`knowledge.js › CARDS`). */
  cards: CARDS,
  /** « La carte des connaissances » : { graph, modules, positions }. */
  knowledge: KNOWLEDGE,
  text: TEXT,
  // the class board tells the plank story of its own: its bridges are drawn whatever the student's world
  // (`features/classSession/lessonScripts.js › boardAskOf`)
  boardAsk: 'bridge',
};
