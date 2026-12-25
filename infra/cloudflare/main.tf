# Deploy tokens that belong to Parley alone, one per environment.
# Run through `mise run tofu`, never bare `tofu`: see tofu.sh.
#
# Unlike salir's imported tokens, these are CREATED here, so their values are in state.
# State encryption is therefore enforced, and the bucket is private.
terraform {
  required_version = "~> 1.10"
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.7"
    }
  }
  # Same private R2 bucket as salir, separate state file.
  backend "s3" {
    bucket                      = "salir-tfstate"
    key                         = "cloudflare/parley-tokens.tfstate"
    region                      = "auto"
    skip_credentials_validation = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_metadata_api_check     = true
    skip_s3_checksum            = true
    use_path_style              = true
    use_lockfile                = true
    endpoints                   = { s3 = "https://d8b075b339931566e0dd70a5e11c5bac.r2.cloudflarestorage.com" }
  }
}

variable "cloudflare_token_admin" {
  description = "Salir's mint-only master token, supplied by tofu.sh."
  type        = string
  sensitive   = true
}

provider "cloudflare" {
  api_token = var.cloudflare_token_admin
}

locals {
  account_id = "d8b075b339931566e0dd70a5e11c5bac"
  environments = {
    staging    = { domain = "salir.one", zone_id = "37393a3292e1546c43869ada21dc3fe2" }
    production = { domain = "salir.se", zone_id = "7bfbb006d7f4fe63408db203691f6d86" }
  }
  # A literal date: bumping it is the renewal.
  expires_on = "2027-12-24T00:00:00Z"

  # IDs match salir's infra/cloudflare/modules/token-set/permissions.tf.
  account_grants = {
    workers_scripts_write = "e086da7e2179491d91ee5f35b3ca210a" # wrangler deploy
    account_settings_read = "c1fde68c7bcc44588cbb6ddbc16d6480" # every wrangler command
    d1_write              = one(data.cloudflare_account_api_token_permission_groups_list.d1.result).id
  }
  zone_grants = {
    zone_read            = "c8fed203ed3043cba015a93ad1616f1f"
    workers_routes_write = "28f4b596e7d643029c524985477ae49a" # attach the custom domain
  }
}

# salir has no D1 grant to copy, so look the ID up by its exact name.
data "cloudflare_account_api_token_permission_groups_list" "d1" {
  account_id = local.account_id
  name       = "D1%20Write"
}

resource "cloudflare_account_token" "parley" {
  for_each   = local.environments
  account_id = local.account_id
  name       = "[tofu] parley ${each.key} - ${each.value.domain} - deploy"
  expires_on = local.expires_on
  policies = [
    {
      # Cloudflare cannot narrow this to one Worker or database: it covers the whole account.
      effect            = "allow"
      permission_groups = [for id in values(local.account_grants) : { id = id }]
      resources         = jsonencode({ "com.cloudflare.api.account.${local.account_id}" = "*" })
    },
    {
      effect            = "allow"
      permission_groups = [for id in values(local.zone_grants) : { id = id }]
      resources         = jsonencode({ "com.cloudflare.api.account.zone.${each.value.zone_id}" = "*" })
    },
  ]
  lifecycle {
    # Replacing a token invalidates the stored value. Make that deliberate.
    prevent_destroy = true
  }
}

output "tokens" {
  value     = { for env, t in cloudflare_account_token.parley : env => t.value }
  sensitive = true
}
