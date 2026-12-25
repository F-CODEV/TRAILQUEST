#!/usr/bin/env bash
# Protects main: changes need a pull request, a green CI and the owner's approval.
# Run it once, after making the repository public. Needs `gh` signed in as the owner.
set -euo pipefail

repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
existing=$(gh api "repos/$repo/rulesets" --jq '.[] | select(.name == "main") | .id')

# Role 5 is the repository admin. The bypass exists because GitHub does not let
# anyone approve their own pull request, and only works from a pull request.
rules=$(cat <<'JSON'
{
  "name": "main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "bypass_actors": [
    { "actor_id": 5, "actor_type": "RepositoryRole", "bypass_mode": "pull_request" }
  ],
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "required_linear_history" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 1,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false,
        "allowed_merge_methods": ["squash"]
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [{ "context": "ci-ok" }]
      }
    }
  ]
}
JSON
)

if [ -n "$existing" ]; then
  gh api --method PUT "repos/$repo/rulesets/$existing" --input - --silent <<<"$rules"
else
  gh api --method POST "repos/$repo/rulesets" --input - --silent <<<"$rules"
fi
gh api --method PATCH "repos/$repo" --silent \
  -F delete_branch_on_merge=true -F allow_squash_merge=true \
  -F allow_merge_commit=false -F allow_rebase_merge=false \
  -f squash_merge_commit_title=PR_TITLE -f squash_merge_commit_message=PR_BODY
gh api --method PUT "repos/$repo/actions/permissions/workflow" --silent \
  -f default_workflow_permissions=read -F can_approve_pull_request_reviews=false

echo "main is protected in $repo"
