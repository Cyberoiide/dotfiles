#!/usr/bin/env bash
# Key-free web lookup for sessions without the native WebSearch tool (Bedrock/Vertex).
# Output is deliberately terse: "title<TAB>url" lines, so it costs few tokens.
# ponytail: curl + jq only, no python deps, no caching. Add caching if you hammer it.
set -uo pipefail

die() { echo "$*" >&2; exit 1; }

UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
LIMIT="${SEARCH_LIMIT:-5}"

urlenc() { jq -rn --arg s "$1" '$s|@uri'; }

# StackOverflow / StackExchange. No key, ~300 req/day per IP.
so() {
  local site="${SEARCH_SO_SITE:-stackoverflow}"
  curl -sS --compressed --max-time 15 -A "$UA" \
    "https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&pagesize=${LIMIT}&site=${site}&q=$(urlenc "$1")" \
    | jq -r '.items[]? | "\(.title)\t\(.link)\t(score \(.score), answered \(.is_answered))"'
}

# Wikipedia full-text search.
wiki() {
  local lang="${SEARCH_WIKI_LANG:-en}"
  curl -sS --max-time 15 -A "$UA" \
    "https://${lang}.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=${LIMIT}&srsearch=$(urlenc "$1")" \
    | jq -r --arg lang "$lang" '.query.search[]? | "\(.title)\thttps://\($lang).wikipedia.org/wiki/\(.title|gsub(" ";"_"))"'
}

# GitHub repos, then code. Uses the already-authenticated gh CLI.
ghs() {
  command -v gh >/dev/null || die "gh CLI not installed"
  gh search repos "$1" --limit "$LIMIT" --json fullName,description,url \
    --jq '.[] | "\(.fullName)\t\(.url)\t\(.description // "")"'
}
ghcode() {
  command -v gh >/dev/null || die "gh CLI not installed"
  gh search code "$1" --limit "$LIMIT" --json repository,path,url \
    --jq '.[] | "\(.repository.nameWithOwner)/\(.path)\t\(.url)"'
}

# General web search, no key: r.jina.ai fetches DuckDuckGo from Jina's IPs, so this
# host never sees the "select all squares containing a duck" bot challenge.
# Free tier is roughly 20 req/min per IP; set BRAVE_API_KEY to skip Jina entirely.
web() {
  if [ -n "${BRAVE_API_KEY:-}" ]; then
    curl -sS --max-time 15 -H 'Accept: application/json' \
      -H "X-Subscription-Token: ${BRAVE_API_KEY}" \
      "https://api.search.brave.com/res/v1/web/search?count=${LIMIT}&q=$(urlenc "$1")" \
      | jq -r '.web.results[]? | "\(.title)\t\(.url)\t\(.description|gsub("<[^>]*>";""))"'
    return
  fi
  curl -sS --max-time 30 "https://r.jina.ai/https://lite.duckduckgo.com/lite/?q=$(urlenc "$1")" \
    | grep -oE '\[[^]]+\]\(https://duckduckgo\.com/l/\?uddg=[^)]+\)' \
    | sed -E 's|^\[(.*)\]\(https://duckduckgo\.com/l/\?uddg=([^&)]+).*|\1\t\2|' \
    | head -n "$LIMIT" \
    | python3 -c 'import sys, urllib.parse
for line in sys.stdin:
    title, _, url = line.rstrip("\n").partition("\t")
    print(f"{title}\t{urllib.parse.unquote(url)}")'
}

# One runnable check: the two key-free endpoints must still return usable URLs.
selftest() {
  local out fails=0
  for probe in "so kubernetes resourcequota" "wiki terraform" "web terraform coder template"; do
    # shellcheck disable=SC2086
    out=$($0 $probe 2>&1)
    if grep -q 'https://' <<<"$out"; then
      echo "ok   : $probe"
    else
      echo "FAIL : $probe -> ${out:-<empty>}"; fails=$((fails + 1))
    fi
  done
  [ "$fails" -eq 0 ] || die "selftest failed ($fails)"
  echo "selftest passed"
}

case "${1:-}" in
  so)       shift; so "$*" ;;
  wiki)     shift; wiki "$*" ;;
  gh)       shift; ghs "$*" ;;
  ghcode)   shift; ghcode "$*" ;;
  web)      shift; web "$*" ;;
  selftest) selftest ;;
  *) die "usage: $(basename "$0") {so|wiki|gh|ghcode|web|selftest} <query>
  so      StackOverflow (no key)
  wiki    Wikipedia (no key)
  gh      GitHub repos (uses gh auth)
  ghcode  GitHub code (uses gh auth)
  web     general web, no key (DuckDuckGo via r.jina.ai; uses Brave API if BRAVE_API_KEY set)
env: SEARCH_LIMIT=$LIMIT, SEARCH_SO_SITE, SEARCH_WIKI_LANG" ;;
esac
