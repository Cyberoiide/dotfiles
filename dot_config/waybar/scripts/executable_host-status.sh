#!/bin/bash
# Sample CPU, memory, load, and uptime over one SSH connection.

host=$1
case "$host" in
    claude-host) icon='󰒋'; title='claude-host (EC2)' ;;
    surface) icon='󰌢'; title='Surface' ;;
    *) exit 2 ;;
esac

if out=$(timeout 8s ssh -o ConnectTimeout=4 -o BatchMode=yes "$host" 'LC_ALL=C bash -s' 2>/dev/null <<'EOF'
cpu=$( (grep '^cpu ' /proc/stat; sleep 0.5; grep '^cpu ' /proc/stat) | \
  awk '{t=$2+$3+$4+$5+$6+$7+$8; i=$5+$6} NR==1{t1=t;i1=i} NR==2 && t>t1{printf "%d", (1-(i-i1)/(t-t1))*100}')
mem=$(free -m | awk '/^Mem:/{printf "%d|%d|%d", $3/$2*100, $3, $2}')
load=$(cut -d' ' -f1-3 /proc/loadavg)
up=$(uptime -p | sed 's/^up //')
echo "$cpu|$mem|$load|$up"
EOF
); then
    IFS='|' read -r cpu mempct memused memtot load up <<< "$out"
fi

if [[ ! $cpu =~ ^[0-9]+$ || ! $mempct =~ ^[0-9]+$ ]]; then
    jq -cn --arg text "$icon offline" --arg tooltip "$title unreachable" \
        '{text: $text, class: "offline", tooltip: $tooltip}'
    exit 0
fi

if [[ $cpu -ge 90 || $mempct -ge 90 ]]; then
    class=critical
elif [[ $cpu -ge 70 || $mempct -ge 70 ]]; then
    class=warning
else
    class=healthy
fi

tooltip=$(printf '%s\nstatus: %s\ncpu: %s%%\nmem: %s/%s MB (%s%%)\nload: %s\nup: %s' \
    "$title" "$class" "$cpu" "$memused" "$memtot" "$mempct" "$load" "$up")
jq -cn --arg text "$icon $cpu% 󰍛 $mempct%" --arg class "$class" --arg tooltip "$tooltip" \
    '{text: $text, class: $class, tooltip: $tooltip}'
