#!/bin/sh
# Release check (checklist H8): a tag is released only when it is on the merge commit of a
# pull request into main, or into main_v<major> for an older major line.
#
# Input, from the environment:
#   TAG       the tag being released, for example v0.41.0
#   REPO      owner/name of the repository
#   GH_TOKEN  a token that can read contents and pull requests
#
# Exit 0 and say which pull request it is, or exit 1 and say why nothing is released.
set -eu
sha="$(gh api "repos/$REPO/commits/$TAG" --jq .sha)"
major="${TAG#v}"
major="${major%%.*}"
ok=""
for base in main "main_v$major"; do
  gh api "repos/$REPO/branches/$base" > /dev/null 2>&1 || continue
  pr="$(gh api "repos/$REPO/commits/$sha/pulls" \
    --jq ".[] | select(.merge_commit_sha == \"$sha\" and .base.ref == \"$base\") | .number" | head -n 1)"
  [ -n "$pr" ] || continue
  # The merge commit must also be in the history of the base branch: behind or identical.
  case "$(gh api "repos/$REPO/compare/$base...$sha" --jq .status)" in
    behind | identical) ok="pull request #$pr into $base"; break ;;
  esac
done
if [ -z "$ok" ]; then
  echo "$TAG ($sha) is not the merge commit of a pull request into main or main_v$major. Nothing is released."
  exit 1
fi
echo "$TAG is the merge commit of $ok."
