# Places the sound effects of scripts/sfx.json: writes "sfx" in scripts/cuts.json (the ambience bed first). Run cut.py after it.
# "hits": [shot key, frame in the shot where the hit is HEARD, clip, volume, max length in frames (optional)].
# The clip starts early by its own transient, read from public/sfx/SOURCES.md (| clip.mp3 | length | transient frame | ...),
# so the loud part lands on that exact frame. A clip with no row there starts on the frame itself.
import json, math, pathlib, re, subprocess
c = json.load(open("scripts/cuts.json")); v = json.load(open("src/voice.json")); S = json.load(open("scripts/sfx.json"))
at = {s["shot"]: (s["at"], s.get("offset", 0)) for s in c["shots"]}
src = pathlib.Path("public/sfx/SOURCES.md")
tr = {m[0]: int(m[1]) for m in re.findall(r"\| ([\w-]+)\.mp3 \| [\d.]+ \| (\d+) \|", src.read_text())} if src.exists() else {}
fr = lambda i: 0 if i == 0 else round(v["chunks"][i]["startMs"] / 1000 * 30)
total = round((v["durationMs"] / 1000 + 1.3) * 30)
out = [{"at": 0, "to": "end", "file": "sfx/amb.mp3", "volume": 1}] if S.get("beds") else []
for key, f, name, vol, *mx in S["hits"]:
    if name not in tr:
        print(f"note: {name}.mp3 has no transient in SOURCES.md, placed from its first frame")
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"public/sfx/{name}.mp3"]))
    a, shift = at[key]; o = shift + f - tr.get(name, 0); n = min(math.ceil(d * 30), mx[0] if mx else 10**6, total - fr(a) - o)
    assert fr(a) + o >= 0 and n > 0, f"{name} in {key} falls outside the video"
    out.append({"at": a, "offset": o, "to": a, "toOffset": o + n, "file": f"sfx/{name}.mp3", "volume": vol})
c["sfx"] = out
json.dump(c, open("scripts/cuts.json", "w"), indent=1)
print(len(out), "clips")
