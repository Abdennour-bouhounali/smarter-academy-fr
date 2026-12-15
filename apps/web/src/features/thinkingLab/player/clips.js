/**
 * THE CLIPS OF A VOICED CHALLENGE. A sentence's voice is not a public file: the server hands a clip over only when its
 * sentence may be heard by THIS student, with HIS numbers (GET /thinking-lab/challenges/<id>/voice/<line>). So each
 * clip is fetched with his token, kept as a blob address for the time of the page, and played through the one sound
 * service (docs/architecture/SOUND.md). A clip that cannot be had (refused, missing, offline) is `null`: the sentence
 * is then read on screen for the time it takes to read, and the challenge goes on.
 */
export function createClips(fetchClip) {
  const urls = new Map();
  const url = (line) => {
    if (!line) return Promise.resolve(null);
    if (!urls.has(line)) {
      const p = fetchClip(line)
        .then((blob) => URL.createObjectURL(blob))
        .catch(() => {
          urls.delete(line); // refused now (a key not opened yet) may be allowed later
          return null;
        });
      urls.set(line, p);
    }
    return urls.get(line);
  };
  return {
    url,
    /** Ask for these now, so the first word does not wait for the network. */
    preload: (lines) => lines.forEach((l) => void url(l)),
    dispose: () => {
      for (const p of urls.values()) p.then((u) => u && URL.revokeObjectURL(u));
      urls.clear();
    },
  };
}

/** The time a sentence takes to READ, when no voice says it. */
export const readingTime = (text) => Math.max(1500, String(text).length * 58);
