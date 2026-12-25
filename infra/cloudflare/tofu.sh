#!/usr/bin/env bash
# Runs OpenTofu for Parley's Cloudflare tokens with encrypted state.
#   mise run tofu init | plan | apply
#   mise run tofu save      store the created tokens in the sops files
# Admin credentials are decrypted from the salir checkout for this process only.
set -euo pipefail

root=$(cd "$(dirname "$0")/../.." && pwd)
cd "$root/infra/cloudflare"
source_file="${SALIR_DIR:-$root/../salir}/.env.secrets.json"
export SOPS_AGE_KEY_FILE="$root/.secrets/mise-age.txt"

secret() {
  local value
  if ! value=$(sops decrypt --extract "[\"$1\"]" "$source_file") || [ -z "$value" ]; then
    echo "Cannot read $1 from $source_file" >&2
    exit 1
  fi
  printf %s "$value"
}

# Escapes a value for a quoted HCL string, where ${ and %{ would start a template.
hcl_escape() {
  local value=$1
  value=${value//\\/\\\\}
  value=${value//\"/\\\"}
  value=${value//\$\{/\$\$\{}
  value=${value//%\{/%%\{}
  printf %s "$value"
}

AWS_ACCESS_KEY_ID=$(secret TFSTATE_S3_ACCESS_KEY_ID)
AWS_SECRET_ACCESS_KEY=$(secret TFSTATE_S3_SECRET_ACCESS_KEY)
TF_VAR_cloudflare_token_admin=$(secret CLOUDFLARE_MASTER_API_TOKEN)
passphrase=$(secret TFSTATE_ENCRYPTION_PASSPHRASE)
export AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY TF_VAR_cloudflare_token_admin AWS_REGION=auto
passphrase=$(hcl_escape "$passphrase")
export TF_ENCRYPTION="key_provider \"pbkdf2\" \"state\" {
  passphrase = \"$passphrase\"
}
method \"aes_gcm\" \"state\" {
  keys = key_provider.pbkdf2.state
}
state {
  method   = method.aes_gcm.state
  enforced = true
}
plan {
  method   = method.aes_gcm.state
  enforced = true
}"
unset CLOUDFLARE_API_TOKEN

if [ "${1:-}" != save ]; then
  exec tofu "$@"
fi

tokens=$(tofu output -json tokens)
for target in staging:one production:se; do
  environment=${target%%:*}
  secrets_file=".env.salir-${target##*:}.json"
  printf %s "$tokens" | python3 -I -c 'import json,sys; v=json.load(sys.stdin)[sys.argv[1]]; assert v; print(json.dumps(v))' "$environment" |
    sops set --value-stdin "$root/$secrets_file" '["CLOUDFLARE_API_TOKEN"]'
  echo "Saved the $environment token in $secrets_file"
done
