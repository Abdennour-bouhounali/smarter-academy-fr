/**
 * Every sound file on disk is accounted for (docs/architecture/SOUND.md §4, owner 2026-12-10: real recordings from open
 * sources, never AI, a record beside the files): a recording has its line in its folder's SOURCES.md — page, author,
 * licence, date taken, what was changed; a voice clip is listed in its folder's manifest.json and its world's SOURCES.md
 * says what the voice is.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../public');
const AUDIO = /\.(mp3|ogg|wav|m4a|aac|flac|opus|webm)$/i;

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = walk(ROOT).filter((f) => AUDIO.test(f));

describe('every sound file has its source', () => {
  it('all sound files live under public/sounds/', () => {
    expect(files.filter((f) => !relative(ROOT, f).startsWith('sounds/'))).toEqual([]);
  });

  const recordings = files.filter((f) => !relative(ROOT, f).split('/').includes('voice'));
  it('finds the recordings', () => expect(recordings.length).toBeGreaterThan(20));

  it.each(recordings.map((f) => [relative(ROOT, f)]))('%s has its line in SOURCES.md', (rel) => {
    const src = join(ROOT, dirname(rel), 'SOURCES.md');
    expect(existsSync(src), `${dirname(rel)}/SOURCES.md is missing`).toBe(true);
    const name = rel.split('/').pop();
    const line = readFileSync(src, 'utf8')
      .split('\n')
      .find((l) => l.startsWith(`| ${name} |`));
    expect(line, `no line for ${name}`).toBeTruthy();
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    expect(cells, `${name}: file, used for, page, author, licence, taken, changed`).toHaveLength(7);
    const [, used, page, author, licence, taken, changed] = cells;
    expect(used && author && changed, name).toBeTruthy();
    expect(page, `${name}: the page it came from`).toMatch(/^https:\/\/|owner/);
    expect(licence, `${name}: its licence`).toMatch(/CC0|owner confirmed/);
    expect(taken, `${name}: the date taken`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  const voiceDirs = [...new Set(files.filter((f) => relative(ROOT, f).split('/').includes('voice')).map(dirname))];
  it.each(voiceDirs.map((d) => [relative(ROOT, d)]))('%s: every clip is in its manifest, its world says what the voice is', (rel) => {
    const dir = join(ROOT, rel);
    const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
    const clips = readdirSync(dir).filter((f) => AUDIO.test(f));
    expect(clips.filter((c) => !(c.replace(AUDIO, '') in manifest))).toEqual([]);
    const world = rel.replace(/\/voice(\/.*)?$/, ''); // <world>/voice/<lesson> or <place>/voice
    expect(readFileSync(join(ROOT, world, 'SOURCES.md'), 'utf8')).toMatch(/Chirp3-HD-Puck/);
  });
});
