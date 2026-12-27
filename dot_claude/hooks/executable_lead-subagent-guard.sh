#!/bin/sh
# PreToolUse on Agent/Task. In magpie lead threads (claude-t3 sets MAGPIE_LEAD),
# only the tier subagents may run: any other type (general-purpose, Plan, fork,
# plugin agents) runs on the lead's own model, and a named model skips the tier
# groups (MYS-398). Fails open: if jq breaks, the call goes through.
[ -n "${MAGPIE_LEAD:-}" ] || exit 0
exec jq -c '.tool_input as $i | ($i.subagent_type // "general-purpose") as $t
  | if ($i.model // "") != "" then
      "Leave out the model field: each subagent already has its tier, and a model you name replaces it. Dispatch again without it."
    elif ($t | IN("runner", "executor", "senior", "reviewer", "editor", "senior-gpt", "executor-gpt", "reviewer-gpt") | not) then
      "\($t) runs on your own, most expensive model. Use runner (mechanical), executor (well-specified step), senior (hard step) or reviewer; in a Bedrock thread also their -gpt twins; in a video thread, editor or runner."
    else empty end
  | {hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: .}}'
