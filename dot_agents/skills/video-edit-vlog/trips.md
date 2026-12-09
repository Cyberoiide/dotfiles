# Trips

Names of the people in each vlog are kept in the trip folder (`analysis/names.json`, `edit/public/people/`), not here. Use they/them for everyone.

## Japan (`~/Videos/japan-vlog`)

- 10 to 25 Sept 2026, two people. Samsung footage + iPhone library + a shared album from the friend.
- Phone on Paris time: JST = file name + 7 h.
- Composition and port: Japan's render uses port 3001. Units `vlog-*`.
- v7 (27 Nov 2026) = 46 min, 366 clips, iPhone and friend clips added. Outputs in `edit/out/japan-vlog-v7{,-phone}.mp4`.
- Style: chiller than the Sickos trips. FR white + EN yellow subtitles.
- Has `PLAYBOOK.md` (the first write-up of the recipe) and the Shotcut round trip.
- Hanoi (27 Sept) is left out on purpose: Vietnam is for a later vlog.
- Open: his answers in `QUESTIONS.md` (names, places without GPS, music, title).

## Albania (`~/Videos/albania-vlog`)

- 2 to 6 Apr 2026, four people. 249 Samsung videos, no GPS, no clock offset.
- Composition `AlbaniaVlog`, port 3011, units `albania-*`.
- Chapters: Vlorë, Apollonia, Berat, Tirana, Mirupafshim.
- **v4 is delivered and final.** v5 and v6 (b-roll) were rejected.
- `STYLE.md` is the Sickos style spec. `tools/demo.py` builds a demo of the kit.
- Gotcha: `faces.npz` `t` is keyframe index × 2, not a timestamp. Replay the same ffmpeg pipeline to get the frame.

## Taiwan (`~/Videos/taiwan-vlog`)

- 13 Feb to 15 Jul 2024. iPhone only, from iCloud: 1255 videos Feb to Aug 2024 downloaded, 367 kept as Taiwan by GPS (1.3 h).
- Footage and cutting on claude-host, Whisper + agents + render on dellpro.
- Composition `TaiwanVlog`, port 3021, units `taiwan-*`.
- v1 (16 Nov 2026) = 24:16, Sickos + nostalgia kit. Subtitles in three languages (fr / en / zh), translation in yellow.
- Open for v2: `QUESTIONS.md` (who is who, personal clips, Feb + Mar take 14 of 24 min, 3 min of late-night interviews).

## Not edited yet (footage already downloaded with Taiwan)

Korea (Apr 2024, about 150 clips), Vietnam (Jun to Jul 2024, about 200 clips), Iceland + France (Jul to Aug 2024).
