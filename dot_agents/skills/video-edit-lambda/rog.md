# Render on the ROG when the job can wait

Lambda is fast and costs cents per render; his ROG G15 laptop (RTX 3070 Ti) is a little slower and free. On 18 Dec, after the ROG rendered *House Call · Pier 47* in 54 s against 31 s and $0.093 on Lambda, he asked every video edit to use the ROG when nobody is in a hurry, to save Lambda cost: "imagine it's like I'm telling you that I'm going to sleep and you have to generate all the videos overnight ... you can generate them on the ROG", and in a busy batch "it's fine if there's one reel who's like generating like slower than the other one because I have so much of them to review". Never at the cost of his own use of the laptop: "if nothing is like running on it, if I'm not using it".

## Which jobs go there

| Job | Where |
|---|---|
| He is waiting for it: a preview he just asked for, a fix in the thread he is watching, the only reel in review | Lambda |
| Overnight, "I'm going to sleep", or no deadline | the ROG, one job at a time, in queue order; Lambda for whatever the ROG cannot reach in time |
| Several reels in flight at once | the ROG takes the least urgent reel not started yet (the one he will review last), the rest go to Lambda at the same time |
| Lambda cannot render (SSO expired, function error) | the ROG without asking, if it is free (a standing permission he gave on 17 Dec); if it is busy too, ask him for the AWS device-code login |

Tested there: Remotion 4.0.548 with three.js (WebGL through ANGLE on Direct3D 11). A HyperFrames reel has not rendered on the ROG yet, so it stays on its Lambda stack until a first test render there passes and is written here. Unknown means Lambda: if the ROG does not answer or the check fails, render on Lambda.

## Check that it is free, before every job

Run [`rog-check.ps1`](rog-check.ps1) on the ROG; it changes nothing and prints `free` or `busy: <reasons>`. It answers `free` only when all of these hold:

- **Nobody at the screen:** the console session is locked or nobody is signed in. SSH runs in session 0 and the screen is session 1, so `GetLastInputInfo` over SSH, `quser` (Windows Home has none), LogonUI alone, a quiet GPU alone or an empty `MainWindowTitle` say nothing about him. Windows reports the console's last input time as 0 (checked 18 Dec), so an unlocked laptop counts as in use (if Windows ever reports it, 15 min without input counts as away), unless he said in the thread that the ROG is free for this batch ("I'm going to sleep"): then prepend `$GoAhead=1;` to the script.
- **Nothing else running:** CPU under 20 % (`Win32_Processor` `LoadPercentage`), GPU under 10 % (`nvidia-smi`), and no game or heavy app of his (Steam, Epic, Riot, Xbox games, Ableton, OBS). The load figures catch the ones the list misses.
- **The slot is free** (below).

Anything it cannot read counts as busy: no console session (also seen during a user switch), a GPU figure that is not a number, an error. Keep the script short: Windows' command line stops at 8191 characters, and the encoded script is about 6800 with both prefixes.

The ROG key is on dellpro. From dellpro:

```bash
pre=''   # or '$GoAhead=1;', and '$InJob=1;' added for rechecks during your render
b64=$({ printf '%s' "$pre"; cat "$SKILL_DIR/rog-check.ps1"; } | iconv -f UTF-8 -t UTF-16LE | base64 -w0)
ssh -i ~/.ssh/id_ed25519_rog -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=7 cleme@100.82.76.85 powershell -NoProfile -EncodedCommand "$b64"
```

From the Surface or claude-host, build `b64` there and run the same `ssh` line through dellpro (`ssh claude-host ssh dellpro '...'` from the Surface, as `~/videos/shorts/toy-kit-studio/ref/harbor/rog/run.py` does).

## One slot for every thread

The ROG renders one job at a time, whichever thread or machine sends it. Take the slot before copying anything, in one PowerShell call: `New-Item -ItemType Directory ~\video-render\slot -ErrorAction Stop` fails when another thread holds it, and then the job goes to Lambda. Write your thread link and the start time into `~\video-render\slot\owner.txt`, and free the slot when the job ends, rendered or not, in a `finally`, after checking that `owner.txt` still names your thread. Never remove another thread's slot, however old: its copy or download may still be running. A slot that looks abandoned goes to cbosle in your final message. Creating `~\video-render` the first time is a change on the ROG: log it in the AFFiNE ROG doc, as every change there is.

## Render there

1. Copy the project (sources, lock file, `public/`) into `~\video-render\<job>\`, and install with a portable Node 22 kept in that folder, so his own setup stays untouched (the test used Node 22.16.0).
2. `npx remotion render <Comp> out\<name>.mp4 --gl=angle --concurrency=6`. Six workers beat ten (54 s against 61 s).
3. During the render, recheck every 15 s with `$InJob=1;` prepended (keep `$GoAhead=1;` too if the job started with it): that mode leaves out the load and slot tests, which would see your own render, and keeps the screen and app tests. If he unlocks the laptop or starts a game, stop your render by its PID, free the slot and finish that job on Lambda. A laptop left unlocked under `$GoAhead` cannot show his return, which is why that needs his word.
4. Copy the MP4 back through dellpro, run the same checks as for a Lambda render, delete the job folder, free the slot.
5. Report it as `$0 (ROG, <seconds> s)` with the project total.

The test (one run each, setup and transfer left out) is in `~/videos/shorts/toy-kit-studio/ref/harbor/rog/results.txt` on the Surface.
