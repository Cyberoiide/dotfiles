#!/bin/sh
# Self-check for the lead-subagent hook: sh tests/lead-subagent-guard.sh
H="$(dirname "$0")/../dot_claude/hooks/executable_lead-subagent-guard.sh"
fail=0
check() { # <MAGPIE_LEAD> <deny|allow> <tool_input json>
    out=$(printf '{"tool_input":%s}' "$3" | MAGPIE_LEAD=$1 sh "$H")
    case "$2:$out" in
        deny:*'"deny"'* | allow:) ;;
        *) echo "FAIL lead=$1 want=$2 input=$3 got=$out"; fail=1 ;;
    esac
}
check 1 deny '{"prompt":"x"}'
check 1 deny '{"subagent_type":"general-purpose"}'
check 1 deny '{"subagent_type":"Plan"}'
check 1 deny '{"subagent_type":"feature-dev:code-explorer"}'
check 1 deny '{"subagent_type":"executor","model":"sonnet"}'
check 1 allow '{"subagent_type":"executor"}'
check 1 allow '{"subagent_type":"runner","model":""}'
check 1 allow '{"subagent_type":"editor"}'
check 1 allow '{"subagent_type":"senior-gpt"}'
check 1 allow '{"subagent_type":"executor-gpt"}'
check 1 allow '{"subagent_type":"reviewer-gpt"}'
check 1 deny '{"subagent_type":"runner-gpt"}'
check 1 deny '{"subagent_type":"reviewer-gpt","model":"opus"}'
check '' allow '{"subagent_type":"general-purpose","model":"opus"}'
[ $fail = 0 ] && echo "lead-subagent-guard: ok"
exit $fail
