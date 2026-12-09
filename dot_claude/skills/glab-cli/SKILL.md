---
name: glab-cli
description: Use when working with GitLab via the glab CLI on the self-hosted instance git.sia-partners.com — auth, merge requests, issues, CI/CD pipelines, repos, releases, API calls. Triggers on "glab", "gitlab cli", "check gitlab auth", "log into gitlab", "hekagit", "gitlab MR/issue/pipeline".
---

# glab CLI (self-hosted: git.sia-partners.com)

Host is **git.sia-partners.com**, not gitlab.com. glab 1.105.0. Auth via `GITLAB_TOKEN` env (PAT, `read_api` scope). The `hekagit` function in `~/.zshrc` exports it; env token wins over config/keyring.

For any subcommand's exact flags, run `glab <group> <cmd> --help` — don't guess flags.

## Auth

```bash
glab auth status                                                              # check login
echo "$GITLAB_TOKEN" | glab auth login --hostname git.sia-partners.com --stdin  # log in
glab auth logout --hostname git.sia-partners.com
```
Healthy: `✓ Logged in to git.sia-partners.com as <user> (GITLAB_TOKEN)`. The `WARNING: ...GITLAB_TOKEN is set` line is normal, not an error.

Other auth subcmds: `configure-docker`, `docker-helper`, `dpop-gen`.

## Token scope reminder
PAT is `read_api` (read-only). Read/list/clone/view work. **Write actions fail**: creating/merging MRs, pushing, setting variables, creating releases. For those, need a token with `api`/`write_repository` scope.

## Merge requests — `glab mr`
```
list  view  create  update  merge  close  reopen  delete
diff  checkout  approve  approvers  revoke  rebase
note  subscribe  unsubscribe  todo  for  issues
```
Common:
```bash
glab mr list --assignee=@me
glab mr view <id|branch> --web
glab mr create --fill --target-branch main
glab mr checkout <id>
glab mr diff <id>
glab mr merge <id>
```

## Issues — `glab issue`
```
list  view  create  update  close  reopen  delete
note  subscribe  unsubscribe  board
```
```bash
glab issue list --label bug
glab issue view <id>
glab issue create --title "x" --description "y"
```

## CI/CD pipelines — `glab ci`
```
list  get  status  view  run  run-trig  retry  cancel  delete
trace  trigger  artifact  lint  config
```
```bash
glab ci list
glab ci status                              # current branch pipeline
glab ci view                                # interactive pipeline UI
glab ci trace <job-id|job-name>             # live job log
glab ci lint                                # validate .gitlab-ci.yml
glab ci artifact <ref> <jobName>            # download artifacts
```
Also `glab job <command>` for job-level ops.

## Repos / projects — `glab repo`
```
clone  view  list  search  create  fork  delete  update  transfer
archive  contributors  members  mirror  prune  publish  remote
```
```bash
glab repo clone <group>/<project>
glab repo clone -g <group>                  # clone whole group
glab repo list                              # your projects
glab repo view <path> --web
glab repo search --search <term>
```

## Releases — `glab release`
`list  view  create  download  upload  delete`
```bash
glab release list
glab release download <tag>
glab release view <tag>
```

## Labels — `glab label`
`list  get  create  edit  delete`

## CI/CD variables — `glab variable`
`list  get  set  update  delete  export`  (set/update/delete need write scope)

## API passthrough — `glab api`
Direct REST/GraphQL when no subcommand fits:
```bash
glab api projects/:id                       # :id resolves to current project
glab api /groups/<group>/projects --paginate
glab api user
```

## Other command groups
`alias  changelog  check-update  cluster  completion  config  container-registry  deploy-key  duo  gpg-key  incident  iteration  milestone  packages  runner  schedule  search  securefile  snippet  ssh-key  stack  todo  token  user  whatsnew  work-items  mcp  opentofu`
Run `glab <group> --help` for these — used rarely; not expanded here to keep this skill lean.
