---
name: video-edit-footage
description: Get cbosle's raw phone footage onto the right machine for a vlog or a fast edit. Covers the Samsung Galaxy S10e over USB, iPhone 13 iCloud Photos with icloudpd, iCloud shared albums, sorting a mixed library by place, and which machine (dellpro, claude-host, the Surface) holds which footage and tools.
---

# Getting the footage

Always **copy** footage into `~/Videos/<trip>-vlog/footage/`. Never symlink to the phone.

## Samsung Galaxy S10e (SM-G970F, Android 12)

Plug it in by USB and unlock it. It mounts over MTP (gvfs), no adb needed:

```
/run/user/1000/gvfs/mtp:host=SAMSUNG_SAMSUNG_Android_R58MC0YJSKH/Internal storage/DCIM/Camera
```

1. On the phone, leave **"Transcode exported videos" OFF**, or it re-encodes on the way out.
2. List the camera folder and keep the trip's dates. Files are named `YYYYMMDD_HHMMSS.mp4`. Write `size<TAB>name` lines to `analysis/trip.tsv`.
3. Run the trip's `pull.sh` as a systemd unit (`<trip>-pull`). It uses `gio copy`, retries 3 times, writes to `.part` first, and skips files already copied at full size, so it is safe to rerun.

Facts about these files:
- **No GPS** (location tagging was off). Places come from transcripts, signs and his answers.
- The phone clock stays on **Paris time**. Japan: local time = file name + 7 h. Albania: same time zone, no offset.

## iPhone 13 (iCloud Photos) with icloudpd

`icloudpd` 1.33 is installed with `uv tool install icloudpd`. Always call it by full path: `~/.local/bin/icloudpd`. The Apple ID is the `-u` value; the session cookies are in `~/.config/icloudpd` and the 2FA trust lasts about 2 months.

**Log in (only when the session expired).** He is usually on his phone, and no password goes in the chat:

```bash
systemd-run --user --unit=<trip>-icloud-auth -E PYTHONUNBUFFERED=1 \
  ~/.local/bin/icloudpd -u <apple-id> --cookie-directory ~/.config/icloudpd \
  --password-provider webui --mfa-provider webui --auth-only
```

The web page binds `0.0.0.0:8080`. Give him `http://100.82.154.21:8080` (dellpro's Netbird address; the Netbird interface is trusted by the firewall, Wi-Fi blocks 8080). The Apple ID is `clement_bosle@icloud.com`.

**Download a date range, videos only:**

```bash
systemd-run --user --unit=<trip>-icloud-dl -E PYTHONUNBUFFERED=1 \
  ~/.local/bin/icloudpd -u <apple-id> --cookie-directory ~/.config/icloudpd \
  --password-provider keyring --mfa-provider console \
  -d ~/Videos/<trip>-vlog/footage --skip-photos \
  --skip-created-before 2024-02-10 --skip-created-after 2024-08-05
```

Files land in `YYYY/MM/DD/`. iPhone files **do have GPS**.

Gotchas:
- Without `-u` it exits at once and the web page never starts.
- `signin/init` 400 `-900007` plus `KeyError: 'salt'` is Apple throttling before it even checks the password. Wait a minute and retry **once**. Do not loop.
- Without `PYTHONUNBUFFERED=1` the log stays empty under systemd.
- The library is big (about 48,850 videos). Listing takes a while; the date filter does the work.
- Whisper crashes (PyAV `IndexError`) on some iPhone MOVs. Extract a wav with ffmpeg first.

## iCloud shared albums

icloudpd cannot read shared albums. Use `tools/shared_album.py` (Japan folder) with the album's **public link token**:

```bash
python3 tools/shared_album.py <token>            # list only
python3 tools/shared_album.py <token> iphone/shared
```

The token is not stored in this repo. It is the part after `#` in the album's public link; ask him for the link. Shared copies are 720p, so when the same clip is also in his library, keep the library one.

`tools/import_iphone.py` (Japan) links iPhone and shared clips into `footage/` under the Samsung naming scheme in Paris time, with a suffix: `_ip` = his iPhone library, `_sa` = shared album, his own clips, `_rc` = a friend's phone.

## Sorting a mixed library by place

Taiwan's `tools/inventory.py` keeps a clip when its GPS is inside the country's bounding box, or when it has no GPS but the nearest clip with GPS (under 36 h away) is inside. It then links the kept clips into `clips/<YYYYMMDD_HHMMSS>_<name>`. Reuse it for the next trip cut out of the same library (Korea Apr 2024, Vietnam Jun to Jul 2024, Iceland + France Jul to Aug 2024 are all in that download).

## Machines

| Machine | Cores | Used for |
|---|---|---|
| dellpro (laptop, user `cbosle`) | 14, 30 GB | Whisper, logger agents, local Remotion render (only with his OK). Japan and Albania live here in full. |
| claude-host (cloud, user `claude`, `100.82.25.208`) | 4 | Taiwan footage (31 GB), inventory, strips, audio wavs, faces, `cut.py` |
| surface (home server, user `bosle`, `ssh surface`) | 8, 15 GB | Remotion Studio and the Lambda renders. `~/videos` holds every project's code in git, and each project's `public/` media outside git, copied from the footage machine. No raw footage. See the `video-edit-studio` and `video-edit-lambda` skills |

Same project path on dellpro and claude-host; the Surface uses `~/videos` instead. Sync with `rsync -e "ssh -i ~/.ssh/dellpro.pem" ... claude@100.82.25.208:...`. From dellpro, `tools/frame.sh <clip> <seconds>` grabs one frame of a clip that lives on claude-host.

Changes to the EC2 itself (disk size, instance) go through its Terraform repo as a merge request, never by hand. Copying files, skills and Python environments onto it by hand is fine; he said so.

Whisper python: dellpro `~/Developer/MoneyPrinterTurbo/.venv/bin/python`, claude-host `~/Videos/.whisper-venv/bin/python` (needs `av<14`).
