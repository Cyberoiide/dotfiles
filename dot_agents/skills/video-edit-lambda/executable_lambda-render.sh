#!/usr/bin/env bash
# Render a Remotion composition on Remotion Lambda (AWS profile stratumn-shared-services, eu-west-3).
# Run from the Remotion project folder (the one with package.json; `edit/` in a vlog):
#   COMP=<composition> [FRAMES=0-59] [FPL=<frames per lambda>] [SITE=<name>] [ENTRY=src/index.ts] \
#     bash <video-edit-lambda skill>/lambda-render.sh <out.mp4> [scale]
#   COMP=<composition> STILL=<frame> bash <video-edit-lambda skill>/lambda-render.sh <out.png> [scale]
# FPL unset: Remotion picks it (at least 20 frames per Lambda, at most 200 Lambdas).
# SKIP_UPLOAD=1 reuses the site already on S3 (only when nothing changed since the last upload).
# Nothing stays on S3 afterwards: the render is deleted once downloaded, and the site when the
# script exits. A vlog (`edit/`) keeps its site; KEEP_S3_SITE=1 / KEEP_S3_RENDERS=1 keep them too.
# Prints Remotion's cost line and the project's total so far; every render adds a row to
# out/lambda-costs.tsv. The full log is <out>.log. See the video-edit-lambda skill.
set -euo pipefail
OUT=${1:?usage: COMP=<composition> lambda-render.sh <out.mp4|out.png> [scale]}; SCALE=${2:-1}
COMP=${COMP:?set COMP to the composition id (npx remotion compositions lists them)}
ENTRY=${ENTRY:-src/index.ts}
export AWS_PROFILE=${AWS_PROFILE:-stratumn-shared-services} REMOTION_AWS_REGION=${REMOTION_AWS_REGION:-eu-west-3}

[ -f package.json ] && [ -f "$ENTRY" ] || { echo "run from the Remotion project folder (no package.json or $ENTRY here)" >&2; exit 1; }
ver() { node -p "require('./node_modules/$1/package.json').version" 2>/dev/null || echo missing; }
rv=$(ver remotion) lv=$(ver @remotion/lambda)
# The Lambda function is built for one Remotion version; a different one fails the render.
[ "$rv" != missing ] || { echo "remotion is not installed here: run npm ci first" >&2; exit 1; }
[ "$rv" = "$lv" ] || { echo "remotion $rv but @remotion/lambda $lv: run npm install -E @remotion/lambda@$rv (see the video-edit-lambda skill)" >&2; exit 1; }
aws sts get-caller-identity >/dev/null 2>&1 || { echo "no AWS session for profile $AWS_PROFILE (expired, or aws/profile missing): see the video-edit-lambda skill, AWS login" >&2; exit 1; }
# Remotion's SDK cannot refresh a device-code SSO token ("Value not present for 'clientId'"): hand it the session keys.
creds=$(aws configure export-credentials --format env) || { echo "could not export AWS credentials for profile $AWS_PROFILE: see the video-edit-lambda skill, AWS login" >&2; exit 1; }
eval "$creds"; unset creds
export REMOTION_AWS_ACCESS_KEY_ID=$AWS_ACCESS_KEY_ID REMOTION_AWS_SECRET_ACCESS_KEY=$AWS_SECRET_ACCESS_KEY REMOTION_AWS_SESSION_TOKEN=${AWS_SESSION_TOKEN:-}
# Check before uploading public/ (GBs for a vlog): the account needs a function built for this Remotion version.
fn=$(aws lambda list-functions --region "$REMOTION_AWS_REGION" --output text \
  --query "Functions[?starts_with(FunctionName, 'remotion-render-${rv//./-}-')].FunctionName")
[ -n "$fn" ] || { echo "no Lambda function for Remotion $rv: upgrade the project to the function's version (see the video-edit-lambda skill, Set up a project once); never deploy one by hand" >&2; exit 1; }

# One S3 site per project, so two projects never overwrite each other's bundle.
# Every vlog's project folder is called edit/, so those take the trip folder's name.
SITE=${SITE:-$(basename "$PWD")}
[ "$SITE" != edit ] || SITE=$(basename "$(dirname "$PWD")")
mkdir -p "$(dirname "$OUT")" out; LOG="$OUT.log"; : >"$LOG"

# The site is public and holds the project's code and public/ (voice, sounds, footage): delete it
# when the script exits, whatever the outcome (cbosle, 14 Dec 2026: no trace of a video on AWS;
# the project and the render stay on the machine). Kept: a vlog's site (GBs to upload again), a
# SKIP_UPLOAD=1 run (it reuses the site), KEEP_S3_SITE=1, and a site that another render of this
# project still uses: each run holds a shared lock on it, and only a run that can take the lock
# alone deletes it. A custom SITE (not this folder's name) is kept too: it may be a vlog's.
# The commands below close fd 9 (9>&-), so a leftover child never holds the lock.
mkdir -p "$HOME/.cache"; exec 9>"$HOME/.cache/remotion-site-$SITE.lock"; flock -s 9
drop_site() {
  set +e
  [ "$SITE" = "$(basename "$PWD")" ] && [ "$SITE" != edit ] && [ "${SKIP_UPLOAD:-}" != 1 ] && [ "${KEEP_S3_SITE:-}" != 1 ] || return 0
  flock -x -n 9 || { echo "S3 site $SITE kept: another render of this project is running"; return 0; }
  local b; b=$(aws s3api list-buckets --output text --query "Buckets[?starts_with(Name, 'remotionlambda-${REMOTION_AWS_REGION//-/}-')].Name")
  [ -n "$b" ] && aws s3 rm "s3://$b/sites/$SITE/" --recursive --quiet && echo "deleted S3 site $SITE" ||
    echo "S3 site $SITE not deleted (expired session or network): rerun, or aws s3 rm s3://<bucket>/sites/$SITE/ --recursive" >&2
}
trap drop_site EXIT
[ "${SKIP_UPLOAD:-}" = 1 ] || npx remotion lambda sites create "$ENTRY" --site-name="$SITE" --privacy=no-acl -q >>"$LOG" 2>&1 9>&- || { tail -5 "$LOG"; exit 1; }
if [ -n "${STILL:-}" ]; then
  npx remotion lambda still "$SITE" "$COMP" "$OUT" --frame="$STILL" --privacy=no-acl --scale="$SCALE" >>"$LOG" 2>&1 9>&- || { tail -5 "$LOG"; exit 1; }
else
  npx remotion lambda render "$SITE" "$COMP" "$OUT" ${FPL:+--frames-per-lambda="$FPL"} --privacy=no-acl \
    --scale="$SCALE" ${FRAMES:+--frames="$FRAMES"} >>"$LOG" 2>&1 9>&- || { tail -5 "$LOG"; exit 1; }
fi

# Remotion's estimate covers Lambda compute only; S3 storage and transfer come on top (cents).
# The still command prints no estimate: a still is one Lambda for a few seconds, under $0.001.
cost=$(grep -aoE 'Estimated cost <?\$[0-9.]+' "$LOG" | tail -1 | grep -oE '<?\$[0-9.]+$' | tr -d '$' || true)
line=$(grep -aoE "[0-9]+ λ's used, [0-9.]+sec, Estimated cost <?\\\$[0-9.]+" "$LOG" | tail -1 || true)
COSTS=out/lambda-costs.tsv
[ -f "$COSTS" ] || printf 'date\toutput\tcomposition\tframes\tscale\tusd\n' >"$COSTS"
printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$(date -Is)" "$OUT" "$COMP" "${STILL:-${FRAMES:-all}}" "$SCALE" "${cost:-?}" >>"$COSTS"
total=$(awk -F'\t' 'NR>1 && $6!="?" {s+=$6} END {printf "%.4f", s}' "$COSTS")
[ -z "${STILL:-}" ] || line='still, Remotion prints no estimate (under $0.001)'
echo "rendered $OUT: ${line:-no cost line in $LOG}; project total \$$total"

# Delete this render from S3: it is downloaded. Older render folders go too, except those written
# in the last 30 min: another project may be rendering right now. Set KEEP_S3_RENDERS=1 to skip.
[ "${KEEP_S3_RENDERS:-}" = 1 ] && exit 0
# The render is done and downloaded: a failed cleanup (expired session, network) must not fail it.
trap 'echo "S3 cleanup failed; $OUT is rendered and downloaded" >&2; exit 0' ERR
rid=$(python3 -c 'import re,sys; t=re.sub(r"\x1b\][^\x07\x1b]*(\x07|\x1b\\)|\x1b\[[0-9;]*m","",open(sys.argv[1],errors="ignore").read()); m=re.findall(r"Render ID: ([a-z0-9]+)",t); print(m[-1] if m else "")' "$LOG")
bucket=$(aws s3api list-buckets --output text --query "Buckets[?starts_with(Name, 'remotionlambda-${REMOTION_AWS_REGION//-/}-')].Name")
[ -n "$bucket" ] || { echo "S3 cleanup skipped (no bucket)"; exit 0; }
old=$(aws s3api list-objects-v2 --bucket "$bucket" --prefix renders/ --output json --query 'Contents[].[Key,LastModified]' |
  python3 -c 'import json,sys,datetime as d
rows=json.load(sys.stdin) or []; mine=sys.argv[1]; now=d.datetime.now(d.timezone.utc); last={}
for k,t in rows:
    f=k.split("/")[1]; last[f]=max(last.get(f,t),t)
print(" ".join(f for f,t in last.items() if f==mine or now-d.datetime.fromisoformat(t.replace("Z","+00:00"))>d.timedelta(minutes=30)))' "$rid")
for f in $old; do aws s3 rm "s3://$bucket/renders/$f/" --recursive --quiet; done
n=$(wc -w <<<"$old"); [ "$n" = 0 ] || echo "deleted $n render(s) from S3"
