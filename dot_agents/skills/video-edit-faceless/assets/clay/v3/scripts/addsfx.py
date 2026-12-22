# Levels one new clip into public/sfx/ and writes its row (length, transient frame, peak, source) in public/sfx/SOURCES.md.
#   python3 scripts/addsfx.py <name> <downloaded file> --url <source url> --what "one plate breaking" --licence "Mixkit free licence" \
#     [--start 0.4] [--len 1.2] [--fade 0.2] [--meme]
# Trims leading silence, loudnorm I=-17 TP=-3, mono 44.1 kHz mp3, peak at -2 dBFS or lower. --meme adds the GRIT blend, no bitcrush.
import argparse, array, pathlib, re, subprocess
GRIT = "volume=14dB,asoftclip=type=atan,acompressor=threshold=-20dB:ratio=6:attack=3:release=80:makeup=2,highpass=f=220,lowpass=f=5200"
p = argparse.ArgumentParser()
p.add_argument("name"); p.add_argument("source")
for k in ("url", "what", "licence"): p.add_argument("--" + k, required=True)
for k in ("start", "len", "fade"): p.add_argument("--" + k, type=float, default=0)
p.add_argument("--meme", action="store_true")
a = p.parse_args()
assert re.fullmatch(r"[\w-]+", a.name), "name: letters, digits, _ and - only"
out, src = pathlib.Path(f"public/sfx/{a.name}.mp3"), pathlib.Path("public/sfx/SOURCES.md")
assert not out.exists(), f"{out} exists: pick another name or delete it first"
out.parent.mkdir(parents=True, exist_ok=True)

ff = lambda *x: subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-y", *x], capture_output=True, check=True)
peak = lambda f: float(re.search(rb"max_volume: (\S+) dB", ff("-i", f, "-af", "volumedetect", "-f", "null", "-").stderr)[1])
pcm = lambda f, r: array.array("f", ff("-i", f, "-ac", "1", "-ar", str(r), "-f", "f32le", "-").stdout)
wav = str(out.with_suffix(".tmp.wav"))
pre = "silenceremove=start_periods=1:start_threshold=-50dB" + ("," + GRIT if a.meme else "")
ff("-ss", str(a.start), *(["-t", str(a.len)] if a.len else []), "-i", a.source, "-af", pre, "-ac", "1", "-ar", "44100", wav)
length = len(pcm(wav, 44100)) / 44100
# apad keeps loudnorm sane on sub-second clips; atrim takes the padding off again
chain = [f"afade=t=out:st={max(0, length - a.fade):.3f}:d={a.fade}"] if a.fade else []
chain += ["apad=whole_dur=3", "loudnorm=I=-17:TP=-3", f"atrim=0:{length:.4f}"]
gain = 0.0
for _ in range(4):  # the mp3 encode overshoots: measure the encoded file and correct its gain
    ff("-i", wav, "-af", ",".join(chain + [f"volume={gain:.2f}dB"]), "-ac", "1", "-ar", "44100", "-b:a", "160k", str(out))
    top = peak(str(out))
    if top <= -2:
        break
    gain += -2.5 - top
pathlib.Path(wav).unlink()
assert top <= -2, f"peak still {top} dBFS"
x = pcm(str(out), 8000)  # the transient: the first 5 ms window that reaches half of the loudest one
rms = [(sum(v * v for v in x[i:i + 40]) / 40) ** 0.5 for i in range(0, len(x) - 39, 40)]
hit = int(next(i for i, v in enumerate(rms) if v >= max(rms) / 2) * 40 / 8000 * 30)
if not src.exists():
    src.write_text("| clip | length s | transient frame | peak dBFS | what it is | source | licence |\n|---|---|---|---|---|---|---|\n")
row = f"| {a.name}.mp3 | {len(x) / 8000:.2f} | {hit} | {top} | {a.what} | {a.url} | {a.licence} |"
src.write_text(src.read_text().rstrip("\n") + "\n" + row + "\n")
print(row)
