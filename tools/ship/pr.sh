#!/bin/bash
# pr.sh "Title" <body file> : push this branch, open a PR into master, merge it, and deploy master to main.
set -e
cd "$(dirname "$0")/../.."
R=repos/$(git remote get-url origin | sed -E 's#.*[:/]([^/]+/[^/.]+)(\.git)?$#\1#')
b=$(git branch --show-current)
[ "$b" != master ] && [ -z "$(git status --porcelain)" ]
git push -q -u origin "$b"
n=$(gh api "$R/pulls" -f title="$1" -f head="$b" -f base=master -F body=@"$2" --jq .number)
gh api -X PUT "$R/pulls/$n/merge" -f merge_method=merge --jq .message
git checkout -q master && git pull -q origin master && git push -q origin master:main
echo "merged PR $n: $(git rev-parse --short HEAD) is on its way to the site"
