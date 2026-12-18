#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
repo=kanishkfinds/SalesPulse-Pro
gh_bin=${GH_BIN:-gh}
if ! command -v "$gh_bin" >/dev/null && [[ -x /tmp/gh ]]; then gh_bin=/tmp/gh; fi
account=$("$gh_bin" api user --jq .login)
[[ "$account" == kanishkfinds ]] || { echo "Sign in as kanishkfinds first"; exit 1; }
[[ "$(git remote get-url origin)" == "https://github.com/$repo.git" ]]
npm test
npm run build
if ! "$gh_bin" repo view "$repo" --json name >/dev/null 2>&1; then
 "$gh_bin" repo create "$repo" --public --description 'Retail analytics, demand forecasting and inventory planning with React and Python'
fi
if ! "$gh_bin" api "repos/$repo/pages" >/dev/null 2>&1; then
 "$gh_bin" api -X POST "repos/$repo/pages" -f build_type=workflow
fi
git -c credential.helper= -c "credential.helper=!$gh_bin auth git-credential" push -u origin main
