#!/usr/bin/env bash
# Build the public site into _site/: course/landing/ (minus docs/, scripts/, CLAUDE.md) + only the assets its HTML links to.
set -euo pipefail
cd "$(dirname "$0")/../../.."
rm -rf _site && mkdir _site
cp -r course/landing/. _site/ && rm -rf _site/docs _site/scripts _site/CLAUDE.md
grep -rhoE "/assets/[^\"')? ]+" --include='*.html' _site | sort -u | while read -r url; do
  path="$(python3 -c 'import sys, urllib.parse; print(urllib.parse.unquote(sys.argv[1]))' "${url#/}")"
  [[ -f "$path" ]] || { echo "missing: $path" >&2; continue; }
  mkdir -p "_site/$(dirname "$path")" && cp "$path" "_site/$path"
done
# Content fingerprint: unchanged → deploy skipped.
(cd _site && find . -type f ! -name site-hash.txt -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -d' ' -f1) > _site/site-hash.txt
