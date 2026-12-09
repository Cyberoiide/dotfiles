#!/usr/bin/env python3
"""Render the TripEdit hard-cut composition in reusable frame ranges."""
import argparse
import fcntl
from fractions import Fraction
from functools import lru_cache
from hashlib import sha256
import json
import os
import shutil
from pathlib import Path
import subprocess
import tempfile


FPS = 30
VIDEO_CACHE_VERSION = 1
AUDIO_CACHE_VERSION = 1


def digest(data):
    return sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()


@lru_cache(maxsize=None)
def file_digest(path):
    checksum = sha256()
    with path.open("rb") as file:
        for block in iter(lambda: file.read(1024 * 1024), b""):
            checksum.update(block)
    return checksum.hexdigest()


def files(root):
    if root.is_file():
        return {root.name: file_digest(root)}
    if not root.is_dir():
        raise ValueError(f"Missing input: {root}")
    return {str(p.relative_to(root)): file_digest(p)
            for p in sorted(root.rglob("*")) if p.is_file()}


def run(*args, capture=False):
    return subprocess.run(args, check=True, text=True, capture_output=capture).stdout


def probe(path, *args):
    return json.loads(run("ffprobe", "-v", "error", *args, "-of", "json", str(path), capture=True))


def plan_ranges(edl, common, public):
    items = edl["items"]
    total = edl["total"]
    if not items or not isinstance(total, int) or total <= 0 or edl["fps"] != FPS:
        raise ValueError("Expected a nonempty 30 fps TripEdit timeline")
    cursor = 0
    boundaries = {0, total}
    inputs = []
    for index, shot in enumerate(items):
        start, duration = shot["from"], shot["dur"]
        if start != cursor or not isinstance(duration, int) or duration <= 0:
            raise ValueError(f"Non-contiguous timeline or invalid duration at shot {index}")
        cursor = start + duration
        media = files(public / shot["src"])
        if shot.get("fg"):
            matte = files(public / shot["fg"])
            count = shot.get("fgn", duration)
            expected = {f"{frame:03d}.webp" for frame in range(min(count, duration))}
            expected.update(f"hero_{frame:03d}.webp" for frame in range(count - 2, count))
            if count < 2 or duration < 2 or not expected.issubset(matte):
                raise ValueError(f"Missing matte frames for shot {index} ({shot.get('title', shot['src'])})")
            media.update(matte)
        inputs.append((index, shot, media))
        if shot.get("title"):
            boundaries.update((start, cursor))
    if cursor != total:
        raise ValueError("The last shot must end at the declared composition duration")

    ordered = sorted(boundaries)
    ranges = []
    for start, end in zip(ordered, ordered[1:]):
        included = [item for item in inputs if start <= item[1]["from"] < end]
        # Absolute frame and shot indices affect grain and seeded motion. The last
        # shot start also controls the HUD and outro outside the shot component.
        key = digest([common, start, end, total, items[-1]["from"], edl["drop"],
                      edl["beat"], edl.get("intro"), edl.get("outro"), included])
        ranges.append((start, end, key))
    return ranges


def stream(path, kind):
    streams = probe(path, "-show_streams", "-show_data_hash", "sha256")["streams"]
    if len(streams) != 1 or streams[0]["codec_type"] != kind:
        raise ValueError(f"Expected one {kind} stream in {path}")
    return streams[0]


def video_format(path, frames):
    video = stream(path, "video")
    if (video["codec_name"] != "h264" or int(video["nb_frames"]) != frames
            or Fraction(video["r_frame_rate"]) != FPS):
        raise ValueError(f"Unexpected codec, frame count or fps in {path}")
    first = probe(path, "-read_intervals", "%+#1", "-show_packets", "-show_entries", "packet=flags")
    if "K" not in first["packets"][0]["flags"]:
        raise ValueError(f"First packet is not independently decodable in {path}")
    fields = ("codec_name", "profile", "width", "height", "pix_fmt", "sample_aspect_ratio",
              "time_base", "has_b_frames", "color_space", "color_transfer", "color_primaries", "extradata_hash")
    return tuple(video.get(field) for field in fields)


def check_audio(audio, total):
    if audio["codec_name"] != "aac":
        raise ValueError("Missing continuous AAC mix")
    if abs(float(audio["duration"]) - total / FPS) > 1 / FPS:
        raise ValueError("Audio and video durations differ by more than one frame")
    return audio


def check_export(path, total):
    packets = probe(path, "-select_streams", "v:0", "-show_packets", "-show_streams",
                    "-show_entries", "packet=pts,dts:stream=time_base")
    base = Fraction(packets["streams"][0]["time_base"])
    timestamps = sorted(int(packet["pts"]) * base for packet in packets["packets"])
    decode = [int(packet["dts"]) * base for packet in packets["packets"]]
    if (timestamps != [Fraction(i, FPS) for i in range(total)]
            or any(b - a != Fraction(1, FPS) for a, b in zip(decode, decode[1:]))):
        raise ValueError("Joined video has missing frames or discontinuous timestamps")
    audio = probe(path, "-select_streams", "a:0", "-show_streams")["streams"]
    if len(audio) != 1:
        raise ValueError("Expected one continuous audio stream")
    check_audio(audio[0], total)


def cached(destination, validator):
    if destination.is_file():
        try:
            return validator(destination)
        except (ValueError, KeyError, IndexError, subprocess.CalledProcessError):
            print(f"Regenerating invalid cache entry {destination.name}", flush=True)
    return None


def cache_render(destination, validator, make, work):
    with tempfile.TemporaryDirectory(dir=work) as directory:
        temp = Path(directory) / destination.name
        make(temp)
        result = validator(temp)
        temp.replace(destination)
        return result


def audio_cues(edl):
    return [(shot["from"], shot["dur"]) for shot in edl["items"]
            if {"whip", "zoomblur"}.intersection(shot.get("fx", []))]


def export(args, edit, cache):
    public = edit / "public"
    remotion = edit / "node_modules/.bin/remotion"
    edl = json.loads((public / "edl.json").read_text())
    source = [files(edit / name) for name in ("src", "remotion.config.ts", "tsconfig.json", "package.json")]
    source += [files(p) for p in sorted(edit.glob("*lock*")) if p.is_file()]
    source += [files(edit / "node_modules/remotion/package.json")]
    shared = {p.name: files(p) for p in public.iterdir()
              if p.name not in {"edl.json", "sample.json", "seg", "fg", "music", "sfx"}}
    common = digest([VIDEO_CACHE_VERSION, source, shared, args.scale, args.crf])
    ranges = plan_ranges(edl, common, public)

    audio_key = digest([AUDIO_CACHE_VERSION, source, edl["total"], edl["music"],
                        files(public / edl["music"]), files(public / "sfx"), audio_cues(edl)])
    audio_path = cache / f"{audio_key}.m4a"

    def audio_format(path):
        return check_audio(stream(path, "audio"), edl["total"])

    audio = cached(audio_path, audio_format)
    formats_by_range = {
        key: cached(cache / f"{key}.mp4", lambda path: video_format(path, end - start))
        for start, end, key in ranges
    }
    missing = [(a, b) for a, b, key in ranges if formats_by_range[key] is None]
    print(f"{len(missing)}/{len(ranges)} video ranges to render, "
          f"{sum(b - a for a, b in missing)}/{edl['total']} frames; "
          f"audio {'hit' if audio is not None else 'miss'}", flush=True)
    if args.dry_run:
        return

    work = cache / ".work"
    if work.exists():
        shutil.rmtree(work)
    work.mkdir()
    try:
        bundle = work / "bundle"
        if missing or audio is None:
            run(str(remotion), "bundle", "src/index.ts", f"--out-dir={bundle}")

        def render(path, *options):
            run(str(remotion), "render", str(bundle), "TripEdit", str(path),
                f"--concurrency={args.concurrency}", f"--port={args.port}",
                "--timeout=120000", "--log=error", *options)

        parts = []
        formats = set()
        for start, end, key in ranges:
            path = cache / f"{key}.mp4"
            fmt = formats_by_range[key]
            print(f"{start}–{end - 1} {'render' if fmt is None else 'hit'}", flush=True)
            if fmt is None:
                fmt = cache_render(
                    path, lambda candidate: video_format(candidate, end - start),
                    lambda temp: render(temp, "--muted", "--codec=h264", "--x264-preset=veryfast",
                                        f"--scale={args.scale}", f"--crf={args.crf}",
                                        f"--frames={start}-{end - 1}"), work)
            parts.append(path)
            formats.add(fmt)
        if len(formats) != 1:
            raise ValueError("Rendered video ranges have incompatible stream metadata")

        if audio is None:
            cache_render(audio_path, audio_format,
                         lambda temp: render(temp, "--codec=aac", "--audio-bitrate=256k"), work)

        listing = work / "parts.ffconcat"
        with listing.open("w") as file:
            for (start, end, _), path in zip(ranges, parts):
                # Quantize absolute endpoints so rounding error cannot accumulate.
                duration = round(end * 1_000_000 / FPS) - round(start * 1_000_000 / FPS)
                file.write(f"file '../{path.name}'\nduration {duration / 1_000_000:.6f}\n")
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=args.output.parent) as publish:
            assembled = Path(publish) / "assembled.mp4"
            run("ffmpeg", "-nostdin", "-v", "error", "-f", "concat", "-safe", "0",
                "-i", str(listing), "-i", str(audio_path), "-map", "0:v:0", "-map", "1:a:0",
                "-c", "copy", "-movflags", "+faststart", str(assembled))
            check_export(assembled, edl["total"])
            assembled.replace(args.output)
        print(f"Published {args.output}", flush=True)
    finally:
        shutil.rmtree(work)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("edit", type=Path, help="TripEdit directory with src/ and public/edl.json")
    parser.add_argument("output", type=Path, help="MP4 filename")
    parser.add_argument("--scale", type=float, default=1)
    parser.add_argument("--crf", type=int, default=17)
    parser.add_argument("--concurrency", type=int, default=2)
    parser.add_argument("--port", type=int, default=3041)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    args.edit = args.edit.resolve()
    args.output = args.output.resolve()
    if args.output.suffix != ".mp4":
        parser.error("output must end in .mp4")
    cache = args.edit / "out/.trip-render-cache"
    if args.output.is_relative_to(cache):
        parser.error("output must be outside the cache")
    cache.mkdir(parents=True, exist_ok=True)
    os.chdir(args.edit)
    with (cache / ".lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        export(args, args.edit, cache)


if __name__ == "__main__":
    main()
