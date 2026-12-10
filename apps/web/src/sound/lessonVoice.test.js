/**
 * EVERY SENTENCE ZÉRO SHOWS IS SPOKEN (founder, 2026-12-10: in the check-up « Zéro shows a sentence after each answer …
 * and nothing is spoken »; SOUND.md §7). For every lesson that plays in its own kit2d world (`world/story.js` with
 * `STORY.voice`):
 *   1. every FIXED sentence the kit itself puts on Zéro's card (the title's hello, the opening question and what follows
 *      it, the check-up's intro, every answer's reason of the check-up and of the last round, the brevet copy's opening,
 *      the kit's own feedback « Bonne réponse ! On repart. »…) is a line of the voice — by its id, or by its `screen`,
 *      which is how `frame.js` › `say` finds a line;
 *   2. every line of the voice has its CLIP: the mp3, its manifest entry, and timings made for this very text
 *      (`clipStale` would refuse to play it otherwise). A line declared and never generated is as silent as no line —
 *      that is what was found on 2026-12-10 (the reasons declared on 2026-12-09, never made).
 * The places' sentences built on his own numbers have no line by design; the walks list what a place showed with no
 * line (`voice().misses`).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { KIT_SAY, feedbackTexts } from '../lessons/common/gameworld/kit2d/feedback';
import { clipStale } from '../lessons/common/gameworld/kit2d/voice';

const SOUNDS = join(dirname(fileURLToPath(import.meta.url)), '../../public/sounds');
const stories = import.meta.glob('../lessons/college/**/world/story.js', { eager: true });

const lessons = Object.entries(stories)
  .map(([path, m]) => [path.split('/').at(-3), m.STORY])
  .filter(([, X]) => X?.voice?.lines);

/** The folder of a lesson's clips: `public/sounds/<world>/voice/<dir>`. */
const clipDir = (dir) => {
  const world = readdirSync(SOUNDS).find((w) => existsSync(join(SOUNDS, w, 'voice', dir)));
  return world ? join(SOUNDS, world, 'voice', dir) : null;
};

/** The fixed sentences the KIT shows on Zéro's card for a story: [where, text, the id that may name it]. */
function kitSentences(X) {
  const out = [];
  const add = (where, text, id) => typeof text === 'string' && text.trim() && out.push([where, text, id]);
  add('the title card', X.hello, 'hello');
  add('the opening question', X.hook?.say ?? X.hook?.ask, 'hook');
  add('after the opening question', X.hook?.after ?? KIT_SAY.hookAfter);
  add('the check-up', X.check?.intro, 'check-intro');
  add('the brevet copy', X.hook?.closeSay, 'rush-copy');
  for (const part of ['check', 'rush'])
    (X[part]?.questions ?? []).forEach((q, i) =>
      (q.wrong ?? []).forEach(([, why], k) => add(`${part} question ${i + 1}, wrong answer ${k + 1}`, why)),
    );
  for (const [k, t] of Object.entries(KIT_SAY)) if (k !== 'hookAfter') add(`the kit's « ${k} »`, t);
  feedbackTexts(X).forEach((t) => add('a reason of the story', t));
  return out;
}

describe('every sentence Zéro shows in a kit2d lesson is spoken', () => {
  it('finds the kit2d lessons', () => expect(lessons.length).toBeGreaterThanOrEqual(10));

  describe.each(lessons)('%s', (_, X) => {
    const { lines } = X.voice;
    const screens = new Set(Object.values(lines).map((l) => l.screen));

    it('every fixed sentence the kit shows has its line', () => {
      const silent = kitSentences(X)
        .filter(([, text, id]) => !(id && lines[id]) && !screens.has(text))
        .map(([where, text]) => `${where}: « ${text} »`);
      expect(silent).toEqual([]);
    });

    it('every line has a clip made for its text', () => {
      const dir = clipDir(X.voice.dir);
      expect(dir, `no folder public/sounds/<world>/voice/${X.voice.dir}`).toBeTruthy();
      const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
      const timings = existsSync(join(dir, 'timings.json'))
        ? JSON.parse(readFileSync(join(dir, 'timings.json'), 'utf8'))
        : {};
      const silent = Object.entries(lines)
        .filter(
          ([id, line]) => !existsSync(join(dir, `${id}.mp3`)) || !manifest[id] || clipStale(line, timings[id], true),
        )
        .map(([id, line]) => `${id}: « ${line.say} »`);
      expect(silent).toEqual([]);
    });
  });
});
