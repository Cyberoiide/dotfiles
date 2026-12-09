---
name: web-search
description: Search the web when the native WebSearch tool is unavailable (Bedrock/Vertex sessions — WebSearch is an Anthropic first-party server tool and does not exist there). Use whenever you need information not in the repo or in training data: current events, error messages from unknown tools, "what's the latest version of X", release notes, blog posts, StackOverflow answers, GitHub repos or code examples, or verifying a claim. Also use when a WebSearch call fails or the tool is missing. Do NOT use for library/framework/API documentation — use ctx7 (find-docs skill) for that.
---

# Web search without the WebSearch tool

`CLAUDE_CODE_USE_BEDROCK=1` in this environment. WebSearch is served by the Anthropic
first-party API only, so the tool never loads even though `settings.json` allows it.
Scraping search engines directly from this host also fails — DuckDuckGo, Mojeek,
searx.be, priv.au and search.inetol.net all return bot challenges or 429.

## Fastest path: WebFetch through the Jina reader

`r.jina.ai` fetches a page from Jina's own IPs and returns markdown, so DuckDuckGo
never shows this host a captcha. No key, no setup — one WebFetch call:

```
WebFetch(
  url: "https://r.jina.ai/https://lite.duckduckgo.com/lite/?q=<url+encoded+query>",
  prompt: "List each result: title, the real destination URL (decode the uddg= parameter
           from the duckduckgo.com/l/ redirect wrapper), and the snippet."
)
```

That returns ~10 titles + real URLs + snippets in one call. Then WebFetch the URL you want.
Free tier is roughly 20 requests/minute — fine for interactive use.

Use `search.sh` (below) when you want tab-separated lines to pipe in the shell, or when
a targeted API beats general search.

## Route the question first

| Question is about | Use |
|---|---|
| Library / framework / SDK / CLI docs, API syntax, config options | `ctx7` (find-docs skill) — better than any search |
| An error message, "how do I", debugging | `search.sh so` |
| Finding a repo, a tool, an implementation example | `search.sh gh` / `search.sh ghcode` |
| Background, definitions, history | `search.sh wiki` |
| Anything else (news, blog posts, release notes, general web) | WebFetch via `r.jina.ai` above, or `search.sh web` |
| A page whose URL you already have | `WebFetch` directly |

## Commands

```bash
S=~/.claude/skills/web-search/search.sh

$S so "kubernetes resourcequota blocks pod creation"   # StackOverflow, no key
$S wiki "terraform"                                    # Wikipedia, no key
$S gh "coder workspace template"                       # GitHub repos, uses gh auth
$S ghcode "coder_agent"                                # GitHub code, single term works best
$S web "coder v2 release notes"                        # general web, no key (DDG via r.jina.ai)
$S selftest                                            # verify all three key-free paths still work
```

Output is `title<TAB>url<TAB>extra`, one result per line. Default 5 results;
`SEARCH_LIMIT=10` to widen. Other env: `SEARCH_SO_SITE` (e.g. `serverfault`,
`devops`), `SEARCH_WIKI_LANG`.

Then read the promising hit:

```
WebFetch(url: "<url from above>", prompt: "<what you need from this page>")
```

## Optional upgrade

If `r.jina.ai` rate-limits or goes down, `$S web` switches to the Brave Search API as
soon as `BRAVE_API_KEY` exists: get a free key at https://brave.com/search/api/
(2000 queries/month, no card), then add `"BRAVE_API_KEY": "<key>"` to the `"env"` block
of `~/.claude/settings.json`. No other change needed.

## Gotchas

- `ghcode` is GitHub code search: multi-word queries mean "all these terms in one file"
  and usually return nothing. Search one distinctive symbol.
- StackExchange API is throttled to roughly 300 requests/day per IP without a key.
- `WebFetch` returns cross-host redirects instead of following them — call it again
  with the redirect URL it hands back.
- DuckDuckGo result links are wrapped as `duckduckgo.com/l/?uddg=<urlencoded>`. Decode
  before fetching; `$S web` does this for you.
- Do not put credentials or sensitive text in a query — it goes to Jina and DuckDuckGo.
- `WebFetch` caches per URL for 15 minutes, so an identical query returns stale results
  within that window. Vary the wording to force a fresh fetch.
