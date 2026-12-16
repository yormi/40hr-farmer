#!/usr/bin/env bash
# Build the public site into _site/: course/landing/ minus docs/, scripts/, CLAUDE.md.
set -euo pipefail
cd "$(dirname "$0")/../../.."
rm -rf _site && mkdir _site
cp -r course/landing/. _site/ && rm -rf _site/docs _site/scripts _site/CLAUDE.md
# Content fingerprint: unchanged → deploy skipped.
(cd _site && find . -type f ! -name site-hash.txt -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -d' ' -f1) > _site/site-hash.txt
