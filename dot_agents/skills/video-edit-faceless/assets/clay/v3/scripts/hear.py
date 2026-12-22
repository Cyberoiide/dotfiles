# Hears the words in an audio or video file: ffmpeg decodes to 16 kHz mono (PyAV fails on paths here), faster-whisper transcribes.
# uv run -q --with faster-whisper --with numpy python scripts/hear.py <file> [model]
import subprocess, sys, numpy as np
from faster_whisper import WhisperModel
raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", sys.argv[1], "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
m = WhisperModel(sys.argv[2] if len(sys.argv) > 2 else "small.en", device="cpu", compute_type="int8")
segs, _ = m.transcribe(np.frombuffer(raw, np.float32), beam_size=5, word_timestamps=True)
print(" ".join(w.word.strip() for s in segs for w in s.words))
