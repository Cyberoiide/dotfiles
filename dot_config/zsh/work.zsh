# Work shell helpers (GitLab, AWS SSO, bastion tunnels). Shared: the laptop's
# ~/.zshrc and surface's ~/.zshenv both source this. Tokens come from secrets.zsh.

hekagit () {
  export GITLAB_HOST="git.sia-partners.com"           # glab: hostname only
  export GITLAB_URL="https://git.sia-partners.com"    # giphon / python-gitlab: full URL w/ scheme
  export GITLAB_BASE_URL="https://git.sia-partners.com/api/v4"  # terraform gitlab provider
  export GITLAB_ACCESS_TOKEN="$HEKA_GITLAB_TOKEN"
  export GITLAB_TOKEN="$HEKA_GITLAB_TOKEN"
  export GITLAB_USERNAME="clement.bosle"
}

stratumngit () {
  export GITLAB_HOST="git.sia.partners"
  export GITLAB_URL="https://git.sia.partners"
  export GITLAB_BASE_URL="https://git.sia.partners/api/v4"
  export GITLAB_USERNAME="clement.bosle"
  export GITLAB_TOKEN="$STRATUMN_GITLAB_TOKEN"
  export GITLAB_ACCESS_TOKEN="$STRATUMN_GITLAB_TOKEN"
}

gitlab () {
    case "$1" in
        strat|stratumn)
            stratumngit && glab auth login --hostname git.sia.partners --stdin <<< "$GITLAB_TOKEN"
            ;;
        heka)
            hekagit && glab auth login --hostname git.sia-partners.com --stdin <<< "$GITLAB_TOKEN"
            ;;
        *)
            echo "Usage: gitlab {strat|stratumn|heka}" >&2
            return 1
            ;;
    esac
}

setup-helm () { # setup-helm prefix-dev heka or setup-helm stratumn-staging stratumn
    export AWS_PROFILE="$1"
    export AWS_REGION="eu-west-1"

    case "$2" in
        strat|stratumn)
            gitlab stratumn
            export CI_API_V4_URL="https://git.sia.partners/api/v4"
            ;;
        heka)
            gitlab heka
            export CI_API_V4_URL="https://git.sia-partners.com/api/v4"
            ;;
        *)
            echo "configured for gitlab {strat|stratumn|heka}" >&2
            return 1
            ;;
    esac
}

getme () {
    case "$1" in
        strat|stratumn)
            aws sso login --sso-session stratumn
            ;;
        heka)
            aws sso login --sso-session heka
            ;;
        *)
            echo "using aws sso for {strat|stratumn|heka}" >&2
            return 1
            ;;
    esac
}

stratumn() {                    # internal CLI; use `stratumn kube` for private EKS access
  (
    # STRATUMN_CLI_DIR: surface runs a snapshot outside the repo (the CLI is not on master)
    cd "${STRATUMN_CLI_DIR:-$HOME/stratumn/stratumn/platform/stratumn/tooling/cli}" || return
    bun run src/index.ts "$@"
  )
}
bastion-sia() {                # tunnel to sia-common-tooling bastion (frees :8888, then ktx sia-common-tooling)
  pkill -f 'ssh.*-L8888:localhost:8888' 2>/dev/null
  gcloud beta compute ssh common-tooling-bastion --project=sia-devops --zone=europe-west1-b -- -4 -L8888:localhost:8888 -N -f
}
bastion() {                    # tunnel to a bastion via SSM; usage: bastion <ctx|release-us>
  local port profile region id
  case "$1" in
    ctx)
      port=1234; profile=stratumn-monitoring; region=eu-west-1
      id=$(aws autoscaling describe-auto-scaling-groups \
        --region "$region" --profile "$profile" \
        --auto-scaling-group-names ctx-bastion-asg \
        --query 'AutoScalingGroups[0].Instances[0].InstanceId' --output text)
      ;;
    release-us)
      port=1234; profile=stratumn-release-us; region=us-east-1
      # by tag, like CI: the id changes every time the bastion is replaced
      id=$(aws ec2 describe-instances --region "$region" --profile "$profile" \
        --filters Name=tag:Name,Values=bastionhost Name=instance-state-name,Values=running \
        --query 'Reservations[0].Instances[0].InstanceId' --output text)
      ;;
    *)
      echo "usage: bastion <ctx|release-us>"; return 1
      ;;
  esac
  pkill -f "ssm start-session.*localPortNumber.*${port}" 2>/dev/null
  { [ -z "$id" ] || [ "$id" = "None" ]; } && { echo "no bastion instance found (sso expired? run: aws sso login --profile $profile)"; return 1; }
  aws ssm start-session --target "$id" \
    --document-name AWS-StartPortForwardingSession \
    --parameters "{\"portNumber\":[\"3128\"],\"localPortNumber\":[\"${port}\"]}" \
    --region "$region" --profile "$profile" >/dev/null 2>&1 &
  echo "tunnel starting on :${port} (bastion $id)"
}
