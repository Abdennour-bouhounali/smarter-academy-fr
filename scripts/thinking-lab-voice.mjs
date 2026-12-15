#!/usr/bin/env node
/**
 * THE VOICE OF A VOICED CHALLENGE of « Le labo des énigmes » (THINKING_LAB.md « Voiced challenges », 2026-12-14).
 *
 * A voiced challenge is told by Zéro and thought aloud by Sophie, and each student has HIS numbers: a sentence exists
 * once per tuple of `params`. A clip's address is the hash of WHO speaks and WHAT is spoken:
 *
 *   content/thinking-lab/voice/<challenge id>/<z|s>/<sha1(who + "\n" + spoken), 16 hex>.mp3
 *
 * so two tuples that say the same sentence share one clip, a sentence that changes loses its clip by itself (the
 * validator's --strict then fails until it is made again), and the SERVER finds a clip without any list: it fills the
 * sentence with the student's numbers and hashes it (apps/api … ThinkingLab/VoicedChallenge.php, the same rule). The
 * clips never sit in the web's public folder: the server hands one over only when its sentence may be heard.
 *
 *   node scripts/thinking-lab-voice.mjs                 every published voiced challenge: the clips that are missing
 *   node scripts/thinking-lab-voice.mjs --count         nothing made: what WOULD be sent, and its characters (the cost)
 *   node scripts/thinking-lab-voice.mjs snail-in-well   one challenge
 *
 * The speech itself is made by scripts/voice/generate-voice.mjs (Google Cloud TTS, Chirp 3 HD; the key stays in the
 * environment). Run it through scripts/voice-slot.sh like every voice job.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readChallenges, readLessons, CONTENT_ROOT, repoRoot } from './build-thinking-lab-index.mjs';
import { allTuples, fillChallenge } from '../packages/core/thinkingLab/params.js';

export const VOICE_ROOT = join(CONTENT_ROOT, 'voice');
/** Who speaks with which voice (owner, 2026-12-07: Zéro is Puck; 2026-12-14: Sophie, the thinker, is Aoede). */
export const VOICES = { z: 'fr-FR-Chirp3-HD-Puck', s: 'fr-FR-Chirp3-HD-Aoede' };

export const clipHash = (who, spoken) => createHash('sha1').update(`${who}\n${spoken}`, 'utf8').digest('hex').slice(0, 16);

/**
 * Every sentence a FILLED voiced challenge can say: its lines before and after the gate, its three keys (`key-1`…)
 * and the reply of each declared mistake (`mistake-0`…), all Zéro's.
 * @returns {{id: string, who: 'z'|'s', spoken: string, hash: string}[]}
 */
export function voiceLines(filled) {
  const v = filled.voiced;
  if (!v) return [];
  const out = [];
  const add = (id, who, spoken) => out.push({ id, who, spoken, hash: clipHash(who, spoken) });
  for (const [id, l] of Object.entries({ ...v.lines, ...v.after.lines })) add(id, l.who, l.say ?? l.text);
  filled.keys.forEach((k, i) => add(`key-${i + 1}`, 'z', k.text));
  filled.mistakes.forEach((m, i) => add(`mistake-${i}`, 'z', m.reply));
  return out;
}

/** A lesson of method says its `lines`, nothing else; its clips live under `lesson-<id>`. */
export const lessonVoiceId = (lessonId) => `lesson-${lessonId}`;
export const lessonVoiceLines = (lesson) => Object.entries(lesson.lines).map(([id, l]) => ({ id, who: l.who, spoken: l.say ?? l.text, hash: clipHash(l.who, l.say ?? l.text) }));
export const lessonVoiceProblems = (lesson) =>
  lessonVoiceLines(lesson)
    .filter((l) => !existsSync(clipPath(lessonVoiceId(lesson.id), l.who, l.hash)))
    .map((l) => `la phrase « ${l.id} » n'a pas de clip — relance \`node scripts/thinking-lab-voice.mjs ${lessonVoiceId(lesson.id)}\``);

export const clipPath = (challengeId, who, hash) => join(VOICE_ROOT, challengeId, who, `${hash}.mp3`);

/** The sentences of this filled challenge that have no clip (the validator's --strict). */
export function voiceProblems(filled, tag = '') {
  return voiceLines(filled)
    .filter((l) => !existsSync(clipPath(filled.id, l.who, l.hash)))
    .map((l) => `la phrase « ${l.id} »${tag} n'a pas de clip — relance \`node scripts/thinking-lab-voice.mjs ${filled.id}\``);
}

function main() {
  const args = process.argv.slice(2);
  const only = args.filter((a) => !a.startsWith('--'));
  const count = args.includes('--count');
  const list = readChallenges()
    .map((e) => e.data)
    .filter((c) => c?.status === 'published' && c.voiced && (!only.length || only.includes(c.id)));
  const lessons = readLessons()
    .map((e) => e.data)
    .filter((l) => l?.status === 'published' && (!only.length || only.includes(lessonVoiceId(l.id))));
  if (!list.length && !lessons.length) return console.log('thinking-lab voice: aucun défi raconté ni leçon à traiter');
  const work = mkdtempSync(join(tmpdir(), 'tl-voice-'));
  let doubts = 0;
  const jobs = [
    ...list.map((c) => ({ id: c.id, said: allTuples(c.params).flatMap((values) => voiceLines(fillChallenge(c, values))) })),
    ...lessons.map((l) => ({ id: lessonVoiceId(l.id), said: lessonVoiceLines(l) })),
  ];
  for (const c of jobs) {
    const lines = { z: {}, s: {} };
    for (const l of c.said) lines[l.who][l.hash] = { say: l.spoken };
    for (const who of ['z', 's']) {
      const n = Object.keys(lines[who]).length;
      if (!n) continue;
      const chars = Object.values(lines[who]).reduce((a, l) => a + l.say.length, 0);
      console.log(`\n${c.id} · ${who === 'z' ? 'Zéro' : 'Sophie'} : ${n} phrase(s), ${chars} caractères en tout`);
      const script = join(work, `${c.id}-${who}.mjs`);
      writeFileSync(script, `export const VOICE = ${JSON.stringify({ model: 'cloud-tts', voice: VOICES[who], style: '', lines: lines[who] }, null, 1)};\n`);
      const out = join(VOICE_ROOT, c.id, who);
      mkdirSync(out, { recursive: true });
      try {
        execFileSync('node', [join(repoRoot, 'scripts/voice/generate-voice.mjs'), '--script', script, '--out', out, ...(count ? ['--count'] : [])], { stdio: 'inherit' });
      } catch {
        // The generator ends on 1 when its ear doubts a clip (often a homophone) or a line failed: the other voice is
        // still made, and the run ends on 1 so that somebody reads what was printed above.
        doubts += 1;
      }
    }
  }
  if (doubts) {
    console.error(`\nthinking-lab voice: ${doubts} voix à relire ci-dessus (un doute de l'oreille, ou une phrase qui a échoué)`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
