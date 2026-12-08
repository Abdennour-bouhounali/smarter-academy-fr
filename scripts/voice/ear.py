"""
THE LOCAL EAR of `generate-voice.mjs` (2026-12-07): Whisper (OpenAI's open-source recogniser, MIT) through
faster-whisper, on the processor — free, no key. It replaced Google's transcription the day the owner's prepaid Google
credits ran out. Loaded ONCE for a whole batch.

stdin: a JSON list of audio files. stdout: a JSON object { file: what was heard }; with `EAR_WORDS=1`,
{ file: { text, words: [[word, start, end], …] } } — the time of each word in seconds, for the word-by-word highlight
of the lesson (owner, 2026-12-07: « add a highlight on the words being read one by one »).
Run with the Python of the Piper environment (`~/.local/share/piper/venv/bin/python`, where `pip install faster-whisper`).
`EAR_MODEL` picks the Whisper size (`small` by default; downloaded once into the Hugging Face cache).
"""

import json
import os
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel


def samples(path: str) -> np.ndarray:
    """16 kHz mono float samples, decoded by ffmpeg (faster-whisper's own reader breaks on the PyAV installed with it)."""
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def main() -> None:
    files = json.load(sys.stdin)
    model = WhisperModel(os.environ.get("EAR_MODEL", "small"), device="cpu", compute_type="int8")
    timed = os.environ.get("EAR_WORDS") == "1"
    heard = {}
    for f in files:
        segments, _ = model.transcribe(
            samples(f), language="fr", beam_size=5, vad_filter=False, word_timestamps=timed
        )
        segments = list(segments)
        text = " ".join(s.text.strip() for s in segments).strip()
        if timed:
            words = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segments for w in (s.words or [])]
            heard[f] = {"text": text, "words": words}
        else:
            heard[f] = text
    json.dump(heard, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
