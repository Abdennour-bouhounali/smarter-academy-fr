#!/usr/bin/env node
/**
 * A lesson's VOICE, generated OFFLINE with Google's speech model (owner, 2026-12-07: « use it to generate speech for
 * the lesson »). The key is read from the environment or from ~/.env (`GEMINI_API_KEY`) and goes nowhere else: it is
 * never written, never logged, never shipped — the lesson only plays the mp3 files this script leaves behind.
 *
 *   node scripts/voice/generate-voice.mjs --script <voice.js> --out <dir>          every line whose text changed
 *   node scripts/voice/generate-voice.mjs --script <voice.js> --out <dir> --only a,b
 *   node scripts/voice/generate-voice.mjs --script <voice.js> --out <dir> --jobs 3  (lines at the same time; 3)
 *   node scripts/voice/generate-voice.mjs --sample "<text>" --voices Puck,Achird --style "<style>" --out <dir>
 *
 *   node scripts/voice/generate-voice.mjs --script <voice.js> --out <dir> --count  (nothing made: the lines that WOULD be
 *                                                                                  sent and their characters — the cost)
 *   … --missing   only the lines the lesson cannot play (no clip, or timings of other words); `--list` prints them
 * Ligne Express: `--script <lesson>/world/express.js --out apps/web/public/sounds/ligne-express/voice/<voice.dir>`.
 * A world on kit2d: `--script <lesson>/world/story.js --out apps/web/public/sounds/<world>/voice/<voice.dir>`.
 * `<voice.js>` exports `VOICE = { model, voice, style, lines: { id: { say, screen? } } }` — or a lesson's content module
 * whose `EXPRESS.voice` or `STORY.voice` (kit2d) is that object (bundled first by esbuild). `say` is what is SPOKEN (the
 * maths written as it is read aloud), `screen` the exact text Zéro's card shows, when the card shows it. Each clip is
 * `<out>/<id>.mp3` (mono, 48 kb/s, silences trimmed, peak −3 dB); `<out>/manifest.json` keeps a hash of (model, voice,
 * style, say) per id — only a changed line is generated again — and its duration. `<out>/timings.json` keeps each
 * clip's word times, its hash and the TEXT it speaks (`say`, 2026-12-08): the engine (kit2d/voice.js `clipStale`)
 * never plays a clip whose text is not the line's any more.
 */
import { createHash } from 'node:crypto';
import { setDefaultResultOrder } from 'node:dns';
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// this machine has no IPv6 route, and Node's default 250 ms per address gave up on Google (seen 2026-12-07)
setDefaultResultOrder('ipv4first');
setDefaultAutoSelectFamilyAttemptTimeout(5000);

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : null;
};

/** A key from the environment, else the LAST `NAME=` line of ~/.env. Never printed. */
function envKey(name) {
  if (process.env[name]) return process.env[name].trim();
  const file = join(homedir(), '.env');
  if (!existsSync(file)) return null;
  let key = null;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(new RegExp(`^\\s*(?:export\\s+)?${name}\\s*=\\s*(.*)$`));
    if (m) key = m[1].trim().replace(/^["']|["']$/g, '');
  }
  return key;
}
const apiKey = () => envKey('GEMINI_API_KEY');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * One spoken line → raw PCM (16-bit, mono), with retries on a rate limit or a server hiccup. The style is a SHORT
 * direction joined by a colon (« Say cheerfully: … »): a paragraph before the text is read aloud (seen 2026-12-07).
 */
async function speak(key, { model, voice, style, say }) {
  if (model === 'piper') return speakPiper(voice, say);
  if (model === 'cloud-tts') return speakCloud(voice, say);
  const body = {
    contents: [{ parts: [{ text: style ? `${style}: ${say}` : say }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
    },
  };
  for (let attempt = 1; ; attempt += 1) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const data = await res.json();
      const part = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      if (part) return { pcm: Buffer.from(part.inlineData.data, 'base64'), mime: part.inlineData.mimeType };
      if (attempt >= 4) throw new Error(`no audio returned (${data.candidates?.[0]?.finishReason ?? 'unknown'})`);
    } else if (![429, 500, 502, 503, 504].includes(res.status) || attempt >= 6) {
      throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
    }
    await sleep(Math.min(60000, 2000 * 2 ** attempt));
  }
}

/**
 * PIPER (owner, 2026-12-07: « install Piper and use it », the voice siwis): a local, free, open-source speech engine —
 * no key, no quota, on the processor (about half a second a line). Installed outside the repository:
 * `python3 -m venv ~/.local/share/piper/venv && ~/.local/share/piper/venv/bin/pip install piper-tts`, then
 * `~/.local/share/piper/venv/bin/python -m piper.download_voices --data-dir ~/.local/share/piper/voices fr_FR-siwis-medium`
 * (`PIPER_HOME` to put it elsewhere). `voice`: the model's name, with `#<speaker id>` for a voice of several speakers
 * (`fr_FR-upmc-medium#1`). It writes a WAV, which `encode` reads as a WAV.
 */
function speakPiper(voice, say) {
  const home = process.env.PIPER_HOME ?? join(homedir(), '.local/share/piper');
  const [name, speaker = '0'] = voice.split('#');
  const model = join(home, 'voices', `${name}.onnx`);
  if (!existsSync(model)) throw new Error(`piper: no voice ${model} (see the comment of speakPiper)`);
  const wav = execFileSync(join(home, 'venv/bin/piper'), ['-m', model, '-s', speaker, '-f', '-'], {
    input: say,
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['pipe', 'pipe', 'ignore'],
  });
  return { pcm: wav, mime: 'audio/wav' };
}

/**
 * GOOGLE CLOUD TEXT-TO-SPEECH (owner, 2026-12-07: « use Puck from google text to speech », after hearing it beside
 * Piper, Kokoro and four other Chirp 3 HD voices). NOT the Gemini key: a Cloud key of its own, `GOOGLE_TTS_API_KEY`
 * (environment or ~/.env), restricted in the Cloud console to the Cloud Text-to-Speech API. `voice`: a full Cloud voice
 * name (`fr-FR-Chirp3-HD-Puck`). It answers a WAV (LINEAR16, 24 kHz), which `encode` reads as a WAV.
 */
async function speakCloud(voice, say) {
  const key = envKey('GOOGLE_TTS_API_KEY');
  if (!key) throw new Error('GOOGLE_TTS_API_KEY not found (environment or ~/.env)');
  const body = {
    input: { text: say },
    voice: { languageCode: voice.split('-').slice(0, 2).join('-'), name: voice },
    audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000 },
  };
  for (let attempt = 1; ; attempt += 1) {
    const res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
    });
    if (res.ok) return { pcm: Buffer.from((await res.json()).audioContent, 'base64'), mime: 'audio/wav' };
    if (![429, 500, 502, 503, 504].includes(res.status) || attempt >= 6) {
      throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
    }
    await sleep(Math.min(60000, 2000 * 2 ** attempt));
  }
}

/** ffmpeg's report (it writes it on stderr). */
function report(argv) {
  try {
    return execFileSync('ffmpeg', ['-hide_banner', ...argv], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (e) {
    return String(e.stderr ?? '');
  }
}

let encoded = 0;
/** PCM → mp3: mono, 48 kb/s, the silence at both ends trimmed, peak at −3 dB. Returns the duration in seconds. */
function encode(pcm, mime, out) {
  const rate = Number(/rate=(\d+)/.exec(mime ?? '')?.[1] ?? 24000);
  // one name per clip: with --jobs, several clips are encoded in turn while others are being spoken
  const tag = `${process.pid}-${(encoded += 1)}`;
  // Google sends either bare samples (`audio/L16;…;rate=24000`) or, since 2026-12, a whole WAV file — its `data`
  // chunk then a 7.7 KB `C2PA` chunk (the provenance label of AI-made media). Read as bare samples, that label played
  // as a 0.16 s burst of noise at the end of every clip (owner, 2026-12-07: « at the end of each speech there is a
  // noise »): a WAV is handed to ffmpeg as a WAV, which reads its `data` chunk only.
  const isWav = pcm.subarray(0, 4).toString('latin1') === 'RIFF';
  const raw = join(tmpdir(), `voice-${tag}.${isWav ? 'wav' : 'pcm'}`);
  const wav = join(tmpdir(), `voice-${tag}-trim.wav`);
  writeFileSync(raw, pcm);
  const trim =
    'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse';
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    ...(isWav ? [] : ['-f', 's16le', '-ar', String(rate), '-ac', '1']),
    '-i',
    raw,
    '-ac',
    '1',
    '-af',
    trim,
    wav,
  ]);
  const peak = Number(
    /max_volume: (-?[\d.]+) dB/.exec(report(['-i', wav, '-af', 'volumedetect', '-f', 'null', '-']))?.[1] ?? 0,
  );
  const gain = (-3 - peak).toFixed(1);
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-i',
    wav,
    '-af',
    `volume=${gain}dB`,
    '-c:a',
    'libmp3lame',
    '-b:a',
    '48k',
    out,
  ]);
  rmSync(raw, { force: true });
  rmSync(wav, { force: true });
  const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], {
    encoding: 'utf8',
  });
  return Math.round(Number(dur.trim()) * 100) / 100;
}

/**
 * The voice script: a lesson's module bundled by esbuild (its imports have no extension, as Vite allows), then read —
 * `VOICE`, or the content's `EXPRESS.voice` (a lesson's `world/express.js`), or `STORY.voice` (a kit2d lesson's
 * `world/story.js`).
 */
async function loadVoice(file) {
  const require = createRequire(import.meta.url);
  const esbuild = require('esbuild');
  const built = join(tmpdir(), `voice-script-${process.pid}.mjs`);
  // Styles, fonts, pictures and sounds a component may import are nothing to a voice script.
  const assets = ['.css', '.woff', '.woff2', '.ttf', '.png', '.jpg', '.jpeg', '.svg', '.webp', '.mp3', '.wav', '.glb'];
  await esbuild.build({
    entryPoints: [file],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: built,
    logLevel: 'error',
    loader: { ...Object.fromEntries(assets.map((e) => [e, 'empty'])), '.js': 'jsx' },
    jsx: 'automatic',
  });
  try {
    const mod = await import(pathToFileURL(built).href);
    const v = mod.VOICE ?? mod.EXPRESS?.voice ?? mod.STORY?.voice;
    if (!v?.lines) throw new Error(`${file}: no VOICE, no EXPRESS.voice and no STORY.voice`);
    return v;
  } finally {
    rmSync(built, { force: true });
  }
}

/** Bumped when a clip's making changes: every clip made before is made again (2: a WAV read as a WAV, no end noise). */
const ENCODER = 2;
const hashOf = (o) => createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 16);

/**
 * THE EAR: another Gemini model transcribes the clip, and it is compared with what it had to say — the voice can read
 * its direction aloud, or mangle a phrase (« et tes acquis » heard « Hé Thézaki », 2026-12-07). Numbers are left out
 * of the comparison (« trois » may come back « 3 »). Returns { ok, heard, recall, stretch }.
 */
const NUMBER_WORDS = new Set(
  'zero un une deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize vingt trente quarante cinquante soixante cent cents mille et pour cent virgule'.split(
    ' ',
  ),
);
const words = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/(\d)([a-z])|([a-z])(\d)/g, '$1$3 $2$4') // « 4x », « d2x » written in one piece
    .split(' ')
    .filter((w) => w && !/^\d+$/.test(w) && !NUMBER_WORDS.has(w));
/**
 * Words that SOUND the same are the same to the ear: the silent endings of French dropped (droite / droits, Lou / Loup,
 * louche / louches; trouvé / trouvez / trouver), « g » for grammes, « x » for « fois » (Whisper writes « 4 x 15 »),
 * ces / ses, quel / quelle.
 */
const SAME = { g: 'grammes', fois: 'x', ces: 'ses' };
const fold = (w) => SAME[w] ?? (w.length > 3 ? w.replace(/(ez|er|es|e|s|t|p|x)$/, '').replace(/ll$/, 'l') : w);

async function listen(key, file, say, style = '') {
  const body = {
    contents: [
      {
        parts: [
          { inline_data: { mime_type: 'audio/mpeg', data: readFileSync(file).toString('base64') } },
          {
            text: 'Transcris exactement ce qui est dit dans cet audio, mot pour mot, en français. Réponds seulement par la transcription.',
          },
        ],
      },
    ],
  };
  let res = null;
  for (let attempt = 1; ; attempt += 1) {
    res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
    });
    if (res.ok) break;
    // 402 came and went on 2026-12-07 with several clips sent at once: retried like a rate limit
    if (![402, 429, 500, 502, 503, 504].includes(res.status) || attempt >= 6)
      throw new Error(`listen: HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    await sleep(Math.min(60000, 2000 * 2 ** attempt));
  }
  const heard = (await res.json()).candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
  return judge(say, heard, style);
}

/** What was heard against what had to be said (symbols spelled out first: Whisper writes « 6 € », « 12 % »). */
function judge(say, heard, style = '') {
  const want = words(say).map(fold);
  const got = words(
    heard
      .replace(/€/g, ' euros ')
      .replace(/%/g, ' pour cent ')
      .replace(/\bkm\b/g, ' kilomètres ')
      .replace(/\bm\b(?= par seconde)/g, ' mètres '),
  ).map(fold);
  const pool = new Map();
  got.forEach((w) => pool.set(w, (pool.get(w) ?? 0) + 1));
  const found = want.filter((w) => (pool.get(w) ?? 0) > 0 && pool.set(w, pool.get(w) - 1)).length;
  const recall = want.length ? found / want.length : 1;
  // one word of slack: in a line of two words, a number heard as a word (« sept » as « cette ») is not a stretch
  const stretch = want.length ? (got.length - 1) / want.length : 1;
  // the direction read aloud: half of its words or more among the first words heard (and not in the text itself)
  const direction = words(style).filter((w) => w.length > 2 && !want.includes(w));
  const head = new Set(got.slice(0, direction.length + 3));
  const readDirection = direction.length > 0 && direction.filter((w) => head.has(w)).length >= direction.length / 2;
  return { ok: recall >= 0.9 && stretch <= 1.25 && !readDirection, heard, recall, stretch, readDirection };
}

/**
 * A burst at the very end, after a true silence: what the WAV's provenance chunk sounded like when it was read as
 * samples (2026-12-07). Loudness per 20 ms of the last 0.8 s; a burst = the clip's last loud stretch is shorter than
 * 0.22 s and louder than −25 dB, right after 0.14 s or more under −60 dB.
 */
function tailNoise(file) {
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 's16le', '-ac', '1', '-ar', '24000', '-'], {
    maxBuffer: 64 * 1024 * 1024,
  });
  const n = 480;
  const db = [];
  for (let i = 0; i + 2 <= pcm.length; i += n * 2) {
    let sum = 0;
    let c = 0;
    for (let j = i; j + 2 <= Math.min(pcm.length, i + n * 2); j += 2) {
      const v = pcm.readInt16LE(j);
      sum += v * v;
      c += 1;
    }
    db.push(20 * Math.log10(Math.max(1, Math.sqrt(sum / Math.max(1, c))) / 32768));
  }
  const tail = db.slice(-40);
  let k = tail.length;
  while (k > 0 && tail[k - 1] > -60) k -= 1; // the last sounding stretch
  const burst = tail.slice(k);
  let quiet = 0;
  while (k - quiet - 1 >= 0 && tail[k - quiet - 1] <= -60) quiet += 1;
  return burst.length > 0 && burst.length <= 11 && Math.max(...burst) > -25 && quiet >= 7;
}

/**
 * THE LOCAL EAR (Whisper, `scripts/voice/ear.py`), for a whole batch: { file: heard }. Used with Piper — free, no key
 * (the owner's prepaid Google credits ran out on 2026-12-07, Google's ear with them).
 */
function listenLocal(files, model, timed = false) {
  if (!files.length) return {};
  const home = process.env.PIPER_HOME ?? join(homedir(), '.local/share/piper');
  // its stderr is kept: a failure says why (it said nothing on 2026-12-07, a PyAV mismatch)
  const out = execFileSync(join(home, 'venv/bin/python'), [join(import.meta.dirname, 'ear.py')], {
    input: JSON.stringify(files),
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['pipe', 'pipe', 'pipe'],
    env: { ...process.env, ...(model ? { EAR_MODEL: model } : {}), ...(timed ? { EAR_WORDS: '1' } : {}) },
  });
  return JSON.parse(out);
}

/**
 * THE TIME OF EACH WORD of `say` in its clip (owner, 2026-12-07: « add a highlight on the words being read one by
 * one »): `say` cut at its spaces — the engine cuts it the same way — and each piece given [start, end] in seconds.
 * The words Whisper heard (with their times) are matched in order to the pieces of `say` (same `fold` as the judge);
 * a piece the ear wrote otherwise (« quinze » heard « 15 ») shares the time between its two matched neighbours, by its
 * length.
 */
const token = (w) =>
  fold(
    w
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/’/g, "'")
      .replace(/[^a-z0-9']+/g, ''),
  );
function timesOf(say, heardWords, dur) {
  const pieces = say.split(/\s+/).filter(Boolean);
  const want = pieces.map(token);
  const at = pieces.map(() => null);
  let j = 0;
  want.forEach((w, i) => {
    if (!w) return;
    for (let k = j; k < Math.min(heardWords.length, j + 6); k += 1) {
      if (token(heardWords[k][0]) === w) {
        at[i] = [heardWords[k][1], heardWords[k][2]];
        j = k + 1;
        return;
      }
    }
  });
  // the gaps: between the end of the last anchor and the start of the next, shared by length
  const weight = (i) => Math.max(1, pieces[i].replace(/[^\p{L}\p{N}]/gu, '').length);
  const first = heardWords[0]?.[1] ?? 0;
  const last = Math.min(dur, heardWords.at(-1)?.[2] ?? dur);
  let i = 0;
  while (i < pieces.length) {
    if (at[i]) {
      i += 1;
      continue;
    }
    let b = i;
    while (b < pieces.length && !at[b]) b += 1;
    const from = i > 0 ? at[i - 1][1] : first;
    const to = b < pieces.length ? at[b][0] : last;
    const span = Math.max(0.05 * (b - i), to - from);
    const total = Array.from({ length: b - i }, (_, n) => weight(i + n)).reduce((s, x) => s + x, 0);
    let t = from;
    for (let n = i; n < b; n += 1) {
      const d = (span * weight(n)) / total;
      at[n] = [t, t + d];
      t += d;
    }
    i = b;
  }
  return at.map(([s, e]) => [Math.round(s * 100) / 100, Math.round(e * 100) / 100]);
}

/** Piper: speak and encode, the noise guard; the ear listens afterwards to the whole batch (Piper says a text always the same way). */
async function makeLocal(line, file) {
  const { pcm, mime } = await speak(null, line);
  const dur = encode(pcm, mime, file);
  return { dur, noise: tailNoise(file) };
}

/** Speak, encode, listen; a clip the ear refuses, or that ends on a burst of noise, is made again, twice at most. */
async function make(key, line, file) {
  let last = null;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const { pcm, mime } = await speak(key, line);
    const dur = encode(pcm, mime, file);
    if (tailNoise(file)) {
      last = { dur, ok: false, heard: '(a burst of noise at the end)', recall: 0, stretch: 0 };
      continue;
    }
    last = { dur, ...(await listen(key, file, line.say, line.style)) };
    if (last.ok) return last;
  }
  return last;
}

async function main() {
  const out = resolve(opt('out') ?? '.');
  mkdirSync(out, { recursive: true });

  if (opt('sample')) {
    const key = apiKey();
    if (!key) throw new Error('GEMINI_API_KEY not found (environment or ~/.env)');
    const model = opt('model') ?? 'gemini-3.8-flash-tts';
    for (const voice of (opt('voices') ?? 'Puck').split(',')) {
      const file = join(out, `sample-${voice}.mp3`);
      const r = await make(key, { model, voice, style: opt('style') ?? '', say: opt('sample') }, file);
      console.log(
        `${file}  ${r.dur} s  ${r.ok ? 'heard right' : 'HEARD WRONG'} (${r.recall.toFixed(2)}, ×${r.stretch.toFixed(2)})`,
      );
      console.log(`   heard: ${r.heard}`);
    }
    return;
  }

  const { model, voice, style, lines, pronounce = [] } = await loadVoice(resolve(opt('script')));
  const spoken = (say) => pronounce.reduce((s, [from, to]) => s.split(from).join(to), say);
  // Piper and Google Cloud TTS: every clip made, then the LOCAL ear over the whole batch (no Gemini key needed)
  const local = model === 'piper' || model === 'cloud-tts';
  const key = local ? null : apiKey();
  if (!local && !key) throw new Error('GEMINI_API_KEY not found (environment or ~/.env)');
  const only = opt('only')?.split(',');
  const manifestFile = join(out, 'manifest.json');
  const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : {};
  const save = () => writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 1)}\n`);
  // `--missing`: only the lines the lesson cannot play (no mp3, no manifest entry, or timings of other words — the
  // engine's `clipStale`); a clip the ear judged « WRONG » but that exists is kept (apps/web/src/sound/lessonVoice.test.js)
  const timingsNow = existsSync(join(out, 'timings.json')) ? JSON.parse(readFileSync(join(out, 'timings.json'), 'utf8')) : {};
  const unplayable = (id, line) =>
    !existsSync(join(out, `${id}.mp3`)) ||
    !manifest[id] ||
    !timingsNow[id] ||
    (timingsNow[id].say !== undefined && timingsNow[id].say !== line.say);
  let made = 0;
  let kept = 0;
  const refused = [];
  const todo = [];
  for (const [id, line] of Object.entries(lines)) {
    if (only && !only.includes(id)) continue;
    if (args.includes('--missing') && !unplayable(id, line)) {
      kept += 1;
      continue;
    }
    const hash = hashOf({ model, voice, style, say: spoken(line.say), enc: ENCODER });
    const file = join(out, `${id}.mp3`);
    // a clip the ear refused is made again (and its report says what was heard)
    if (manifest[id]?.hash === hash && manifest[id].heard === 'right' && existsSync(file)) kept += 1;
    else todo.push({ id, line, hash, file });
  }
  if (args.includes('--count')) {
    // nothing is made: what WOULD be sent, for the cost report (Cloud TTS counts the characters of `say`)
    const chars = todo.reduce((n, t) => n + spoken(t.line.say).length, 0);
    const all = Object.values(lines).reduce((n, l) => n + spoken(l.say).length, 0);
    console.log(
      `${Object.keys(lines).length} lines, ${all} characters in all; to make now: ${todo.length} lines, ${chars} characters (${kept} kept)`,
    );
    if (args.includes('--list')) for (const t of todo) console.log(`  ${t.id}  « ${t.line.say} »`);
    return;
  }
  // `--jobs N` (3 by default): N lines spoken and heard at the same time; the manifest is saved after each clip
  const jobs = Math.max(1, Number(opt('jobs') ?? 3));
  if (local) {
    // Piper: every clip made (half a second each), then ONE pass of the local ear over them all
    const made2 = [];
    for (const t of todo) {
      const r = await makeLocal({ model, voice, style, say: spoken(t.line.say) }, t.file);
      made2.push({ ...t, ...r });
    }
    const heard = listenLocal(made2.filter((t) => !t.noise).map((t) => t.file));
    const first = (t) =>
      t.noise ? { ok: false, heard: '(a burst of noise at the end)' } : judge(t.line.say, heard[t.file] ?? '');
    // a SECOND, finer ear (Whisper large-v3, slow) for what the quick one refused: on 2026-12-07 `small` misheard
    // « Lou lance », « m de x », « cinquante » where large-v3 heard them right, and it caught the two real slips
    const doubt = made2.filter((t) => !t.noise && !first(t).ok);
    const heard2 = listenLocal(
      doubt.map((t) => t.file),
      opt('ear2') ?? 'large-v3',
    );
    for (const t of made2) {
      let r = first(t);
      if (!r.ok && heard2[t.file] !== undefined) r = judge(t.line.say, heard2[t.file]);
      manifest[t.id] = { hash: t.hash, dur: t.dur, heard: r.ok ? 'right' : 'WRONG' };
      made += 1;
      if (!r.ok) refused.push(`${t.id} — said « ${t.line.say} »\n      heard « ${r.heard} »`);
      console.log(`${t.id}  ${t.dur} s  ${r.ok ? 'heard right' : 'HEARD WRONG'}`);
    }
    save();
    todo.length = 0;
  }
  const worker = async () => {
    for (let t = todo.shift(); t; t = todo.shift()) {
      const r = await make(key, { model, voice, style, say: spoken(t.line.say) }, t.file);
      manifest[t.id] = { hash: t.hash, dur: r.dur, heard: r.ok ? 'right' : 'WRONG' };
      save();
      made += 1;
      if (!r.ok) refused.push(`${t.id} — heard « ${r.heard} »`);
      console.log(`${t.id}  ${r.dur} s  ${r.ok ? 'heard right' : 'HEARD WRONG'}`);
    }
  };
  await Promise.all(Array.from({ length: jobs }, worker));
  // a line removed from the script leaves the manifest (its file stays until removed by hand)
  for (const id of Object.keys(manifest)) if (!(id in lines)) delete manifest[id];
  save();
  // the time of each word (`timings.json`, read by the engine for the highlight): made again for every clip whose
  // hash changed — the local ear only, nothing is spoken again, nothing is paid
  const timingsFile = join(out, 'timings.json');
  const timings = existsSync(timingsFile) ? JSON.parse(readFileSync(timingsFile, 'utf8')) : {};
  const stale = Object.keys(manifest).filter(
    (id) => existsSync(join(out, `${id}.mp3`)) && timings[id]?.hash !== manifest[id].hash,
  );
  if (stale.length) {
    console.log(`voice: timing the words of ${stale.length} clip(s)…`);
    const heardT = listenLocal(
      stale.map((id) => join(out, `${id}.mp3`)),
      opt('ear') ?? 'small',
      true,
    );
    for (const id of stale) {
      const h = heardT[join(out, `${id}.mp3`)];
      if (h)
        timings[id] = {
          hash: manifest[id].hash,
          say: lines[id].say, // the text the clip speaks: the engine never plays it once the line's text differs
          words: timesOf(lines[id].say, h.words, manifest[id].dur),
        };
    }
  }
  // every entry names the text its clip speaks (`say`): a clip whose hash is the line's CURRENT one speaks that text
  // (only symbols the voice never reads may differ), so its `say` is written again — the engine refuses the others
  for (const [id, line] of Object.entries(lines)) {
    const now = hashOf({ model, voice, style, say: spoken(line.say), enc: ENCODER });
    if (timings[id] && timings[id].hash === now && manifest[id]?.hash === now) timings[id].say = line.say;
  }
  for (const id of Object.keys(timings)) if (!(id in manifest)) delete timings[id];
  writeFileSync(timingsFile, `${JSON.stringify(timings)}\n`);
  console.log(`voice: ${made} generated, ${kept} unchanged, ${Object.keys(manifest).length} in all`);
  if (refused.length) {
    console.log(`voice: ${refused.length} clip(s) the ear refused — listen to them, rewrite their « say » if needed:`);
    refused.forEach((r) => console.log(`  ${r}`));
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(`voice: ${e.message}`);
  process.exit(1);
});
