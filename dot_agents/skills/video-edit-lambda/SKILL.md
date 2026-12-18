---
name: video-edit-lambda
description: Render any of cbosle's Remotion videos (vlogs and shorts) on Remotion Lambda on AWS and report what each render cost. Covers the render script (videos, frame ranges, stills), project setup, the 4.0.548 version lock, limits for long vlogs, the Terraform-managed function, and the AWS SSO login. Use for every render, preview or still, since he wants nothing rendered on the agent machines; the jobs that can wait go to his idle ROG laptop (rog.md).
---

# Render on Lambda


Every render goes to Remotion Lambda: test clips, A/B shots, 540p previews, stills for overlay checks, title windows, the phone copy and the master. The exception is a job nobody is waiting for (overnight, or the least urgent reel of a batch) while his ROG laptop is free: it renders there for free, see [rog.md](rog.md). Do not render on dellpro, claude-host or the Surface with `npx remotion render`, `npx remotion still` or a local render script. Launch from the Studio host (the Surface), where the project now lives. Any machine with the project, Node and an AWS session also works. The script that does it ships with this skill: [`lambda-render.sh`](lambda-render.sh). It follows Remotion's own Lambda steps:
1. It checks that `remotion` and `@remotion/lambda` have the same version, that the AWS session is live, and that the account has a Lambda function for that version.
2. `npx remotion lambda sites create` uploads the bundle and `public/` to S3.
3. `npx remotion lambda render` renders on Lambda and downloads the MP4. With `STILL`, `npx remotion lambda still` downloads a PNG.

## Set up a project once

Do this the first time a project renders on Lambda. `toy-kit-studio` already has it. No vlog had it on 5 Dec 2026.

1. **Match the function's Remotion version.** The function is built for one version, 4.0.548. A project on another version fails the render. In the project folder, run `npx remotion upgrade --version=4.0.548`, then `npx remotion versions` to check that every Remotion package is on one version. Every vlog (`~/Videos` on dellpro, `~/videos/vlogs` on the Surface) was on 4.0.542. Upgrading is a code change: commit it, then check a few stills against the last render before the full render.
2. **Install the Lambda package:** `npx remotion add @remotion/lambda` installs it at the project's Remotion version. It does nothing if the package is already there at another version. In that case run `npm install -E @remotion/lambda@4.0.548`.
3. **Check the AWS session:** `aws sts get-caller-identity --profile stratumn-shared-services`. If it fails, see [AWS login](#aws-login).
4. **Check the upload size:** `du -sh public`. All of `public/` goes to S3. Japan's `edit/public` is about 6 GB, which takes a while on the first run. Later runs upload only changed files.
5. **Test with 1 to 2 s at 540p**, then look at the frames before the full render.

Remotion's generic Lambda setup (`remotion-saas`, `rendering.md`) is already done for this account. Skip its IAM user, `.env` keys and `functions deploy` steps. Its quota check still helps, with the profile and region set: `AWS_PROFILE=stratumn-shared-services REMOTION_AWS_REGION=eu-west-3 npx remotion lambda quotas`. On 5 Dec 2026 it showed a concurrency limit of 1000. Remotion prints "Increase recommended!", but 1000 is enough for a 200-Lambda render, so no increase is needed.

## Render

Run from the Remotion project folder: the project root for a short, `edit/` for a vlog. `SKILL_DIR` is this skill's folder (`~/.agents/skills/video-edit-lambda`, also linked from `~/.claude/skills`).

```bash
cd ~/videos/shorts/toy-kit-studio
COMP=PuppyStudio FRAMES=0-59 bash "$SKILL_DIR/lambda-render.sh" out/test.mp4 0.5   # test
COMP=PuppyStudio bash "$SKILL_DIR/lambda-render.sh" out/puppy-v3.mp4              # 1080p master
COMP=PuppyStudio bash "$SKILL_DIR/lambda-render.sh" out/puppy-v3-phone.mp4 0.5    # phone copy
COMP=PuppyStudio STILL=120 bash "$SKILL_DIR/lambda-render.sh" out/f120.png 0.5     # still
```

- **Cost.** It prints Remotion's cost line and the project's total so far, for example `rendered out/test.mp4: 3 λ's used, 33.40sec, Estimated cost $0.008; project total $0.0080` (a 30-frame test of the dog short at 540p, 40 s end to end). Tell him both after every render, in the same message as the video. Each render also adds a row to `out/lambda-costs.tsv` (date, output, composition, frames, scale, USD). That file is git-ignored and per machine: keep it when you clean old versions out of `out/`. A render that fails after Lambda started still costs a little and adds no row. The estimate covers Lambda compute only: S3 storage and transfer come on top and cost cents. The still command prints no estimate. A still uses one Lambda for a few seconds, under $0.001, and its row says `?`. The full log is `<out>.log`.
- `STILL=<frame>` renders one frame as a PNG instead of a video, about 40 s end to end. Use it for the overlay and title checks. To check many frames, render a short range at 540p and pull the frames out of it with ffmpeg, instead of one still each.
- `SKIP_UPLOAD=1` reuses the site already on S3 and saves the upload. Use it only when nothing in the code or `public/` changed since the last render, or the render shows the old edit. A site is deleted when its render ends (below), so this only works after a vlog's render or a run with `KEEP_S3_SITE=1`.
- `COMP` (required) is the composition id: `npx remotion compositions` lists them. `FRAMES` renders a range, and `ENTRY` changes the entry file (default `src/index.ts`).
- `SITE` is the S3 site name. The default is the folder name, or the trip folder's name for a vlog's `edit/`, so two projects never overwrite each other.
- Audio is AAC, Remotion's default. Never pass `--audio-codec=mp3`: phones, QuickTime and upload tools play MP3-in-MP4 silently. The faceless shorts found this; the script used MP3 until v4.0.0.
- `FPL` sets frames per Lambda. Unset, Remotion picks it: at least 20 frames per Lambda, never more than 200 Lambdas. Footage edits (vlogs, fast edits) keep the default. **3D faceless shorts (toy-kit) use `FPL=5`**: their frames are slow (three.js on CPU), so on 5 Dec 2026 the 25 s dog short took 197 s and $0.55 with the default (38 Lambdas), against 40 to 50 s and about $0.45 with `FPL=5` (147 Lambdas). `FPL=5` is only allowed up to 1000 frames (200 Lambdas).
- The script stops with a clear message, before uploading anything, if:
  - the folder is wrong or `node_modules` is missing;
  - `remotion` and `@remotion/lambda` differ;
  - there is no AWS session;
  - no function matches the project's Remotion version. The fix for that is to upgrade the project, not to deploy a function.
- Run a long render as a named unit, like any long job. The render runs on AWS, but the download and the log live in that unit. A user unit starts in `$HOME` with none of your variables, so pass both:

  ```bash
  systemd-run --user --unit=<trip>-lambda --same-dir -E COMP=<composition> \
    bash "$SKILL_DIR/lambda-render.sh" out/<trip>-<v>.mp4
  ```

- One project renders from one machine at a time: two machines share the project's S3 site, so they would overwrite each other's bundle, and the lock that keeps the site during a render only works on one machine: the first machine to finish deletes the site under the other's render.
- `toy-kit-studio` has an older copy of the script in `scripts/lambda-render.sh`. It runs from any folder, defaults to `COMP=PuppyStudio`, and has none of the checks above. Prefer the skill's script.

## Limits

- The 10 GB function disk limits a render to about 2 h 40 min of 1080p, so a 46-min vlog fits.
- Each Lambda may run 240 s. For a short video, a smaller `FPL` spreads the work over more Lambdas. A long vlog cannot do that: with at most 200 Lambdas, a 46-min vlog (82,800 frames) needs at least 414 frames per Lambda. If those time out, the fix is a function with a longer timeout (up to 900 s). See below.
- If chunks of a long vlog time out before the function gets a longer timeout, render it in ranges with `FRAMES` (for example 5-min ranges of 9,000 frames) and join them with ffmpeg by stream copy. This has not been tried yet: check the seams.
- Loudness: check the downloaded master for -14 LUFS. If it is off, fix the audio with ffmpeg `loudnorm` and copy the video stream unchanged. That is a fix to the file, not a new render.
- Timestamps: check that every video timestamp of the downloaded file is unique, with `ffprobe -v error -select_streams v:0 -show_entries packet=pts -of csv=p=0 <file> | sort -n | uniq -d` (it prints nothing on a good file). Lambda's final chunk can repeat the last frames' timestamps, as on Night Shift 007 v3, and a frame-count or flash check does not see it. Re-time and re-encode the video track, keep the audio, and check again: `ffmpeg -i <file> -vf setpts=N/FRAME_RATE/TB -fps_mode passthrough -c:v libx264 -crf 16 -c:a copy <fixed>`.
- If Lambda cannot render (no AWS session, function error, timeout), render on the ROG when [`rog-check.ps1`](rog-check.ps1) says it is free ([rog.md](rog.md); a standing permission he gave on 17 Dec). Otherwise keep editing in Studio, tell him the error, and send him the [AWS login](#aws-login) link if that is the cause. Render on dellpro, claude-host or the Surface only if he says yes for that render. The local tools are kept for that case: Rendering in `pipeline.md` of the `video-edit-vlog` skill, and `incremental.md` of the `video-edit-shorts` skill.

## The AWS side

- **Never in a Heka account.** Nothing of his lives in code-assist or any other `heka` SSO account. The stack was there until 7 Dec 2026, when he had it deleted at once ("surtout pas sur un compte AWS de Heka"). Anything Remotion (bucket, function, sites, renders) stays out of code-assist. Bedrock is the one exception: it may go through code-assist, but only with a role or key that already exists there (claude-host's instance role, `opencode-ci`), never a new one. Terraform `renovate/` pins `allowed_account_ids` to shared-services so it cannot apply anywhere else.
- Account: **shared-services-stratumn** (718636497313), profile `stratumn-shared-services` (SSO session `stratumn`), region `eu-west-3`. The function is `remotion-render-4-0-548-mem10240mb-disk10240mb-240sec`, with a `remotionlambda-euwest3-*` bucket. The CLI finds both by these names.
- Terraform manages all of it: GitLab repo `clement.bosle/terraform`, stack `renovate/`. CI signs in to shared-services with the OIDC roles `terraform-ci-plan`/`terraform-ci-apply` from `hermes-ec2/modules/ci_access`. The plan role only reads what it is allowed to: a new resource type in `renovate/` needs read rights there first. It follows Remotion's Terraform guide. Sites are not in Terraform: the script uploads them.
- A new Remotion version, a longer timeout, or more memory is a change to `remotion_version`, `timeout_seconds` or `memory_size_mb` in `renovate/variables.tf`. Make it through a merge request: CI validates and plans it. After the merge, someone starts the manual `apply` job for `renovate` in the `main` pipeline. Ask him first. Changing `remotion_version` replaces the function, so projects still on the old version stop rendering until they are upgraded. Never run `npx remotion lambda functions deploy` by hand: a function made outside Terraform drifts from the code.
- **Nothing of a video stays on AWS** (cbosle, 14 Dec 2026: "the final product and the project bundle can just sit on the Surface"). S3 only holds them while Lambda renders:
  - After the download, the script deletes this render's folder from the bucket, and any render folder older than 30 min (`deleted N render(s) from S3`). Newer folders stay, because another project may be rendering. `KEEP_S3_RENDERS=1` keeps them. The 7-day expiry (`render_retention_days`) is only the backstop.
  - When the script exits, rendered or failed, it deletes the project's site (`deleted S3 site <name>`). Every render uploads it again, so this costs nothing. It stays for a vlog (`edit/`, GBs to upload), for a `SKIP_UPLOAD=1` run, with `KEEP_S3_SITE=1`, for a custom `SITE` (it may be a vlog's), and while another render of the same project runs on this machine (`S3 site <name> kept: another render of this project is running`): each run holds a shared `flock` on `~/.cache/remotion-site-<name>.lock`, and the last one out deletes it.
  - Stop a render only once it has failed or finished: after Ctrl-C or `systemctl stop`, Lambda keeps rendering, but the site it reads from is gone, so that render fails on AWS and is still billed.
  - A site of a project rendered from an older copy of the script stays until that project's next render. To delete one by hand: `aws s3 rm s3://<bucket>/sites/<name>/ --recursive --profile stratumn-shared-services`.
- **When something on AWS is replaced, delete the old one without asking**, once the new one has worked: an old function, bucket, role, log group or test site. Look at it first, then delete it and say what went. On 5 Dec 2026 the CLI-made test setup in `stratumn-shared-services` (function, bucket with 251 files, role, log group) was deleted this way after the Terraform stack rendered.
- Local renders follow the same rule: once a new version of a video is checked and sent, delete the older versions, tests and drafts in `out/` without asking. Keep the newest version, its comparison sheet and `out/lambda-costs.tsv`.
- The bucket's `sites/` is public (bucket policy), and the script uploads all of `public/` there: a vlog's friends' footage too. Never put secrets in a project, and tell him before uploading footage he has not said may leave his machines.
- ACLs are disabled on the bucket, so every `remotion lambda` upload or render needs `--privacy=no-acl` (the script passes it), or it fails with AccessDenied.
- Never create or change the function, bucket or role by CLI (`remotion lambda functions deploy`, `remotion lambda policies role`). Change the Terraform instead.

## AWS login

Check first with `aws sts get-caller-identity --profile stratumn-shared-services`. If the session expired, renders fail until someone logs in again. The token is a secret: never print it or the cache file.

1. Start the login as a unit, so it outlives your session:

   ```bash
   systemd-run --user --unit=aws-sso-login -p StandardOutput=file:/tmp/aws-sso.log \
     -p StandardError=file:/tmp/aws-sso.log \
     aws sso login --profile stratumn-shared-services --use-device-code --no-browser
   ```

2. Send him the `user_code=` link from `/tmp/aws-sso.log`. The code expires after 10 minutes, so send it only when he is around. Never a plain `aws sso login` over ssh: its link calls back to `127.0.0.1` on the Surface, which his browser cannot reach. The session lasts about an hour, so a batch of renders needs a second login.
   After a device-code login, Remotion's SDK fails with "Value not present for 'clientId' in SSO Token" even though `aws sts get-caller-identity` works. `lambda-render.sh` handles it (since v5.13.0) by passing the session keys as `REMOTION_AWS_ACCESS_KEY_ID`, `REMOTION_AWS_SECRET_ACCESS_KEY` and `REMOTION_AWS_SESSION_TOKEN`. To stop a stuck login, kill it by process id: `pkill -f "aws sso login"` over ssh also matches the ssh command's own shell.
3. On 5 Dec 2026 three codes expired at night. What worked instead: dellpro had a live `heka` session, and its file in `~/.aws/sso/cache/` was copied to the Surface with mode 600. Both machines then use the same session. If one refreshes it and the other stops working, log in again. The session file is named after the SHA-1 of the session name: `43367d33aade350f1e306d2cef9a026f41417c99.json` for `stratumn`. Copy that one, not simply the newest file.
