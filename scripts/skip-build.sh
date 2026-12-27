#!/bin/sh
# Vercel's Ignored Build Step ("ignoreCommand" in vercel.json, docs/runbook.md "Site builds").
# Exit 0 skips the build, exit 1 builds. Skips only when nothing but documents changed since the
# last version Vercel built on this branch. In any doubt it builds.

previous="$VERCEL_GIT_PREVIOUS_SHA"

# First build of a branch, or a manual redeploy of the same commit (for example after changing a variable).
[ -n "$previous" ] || exit 1
[ "$previous" != "$(git rev-parse HEAD)" ] || exit 1

# Vercel clones only the last commits, so the previous one can be missing: git then fails and we build.
if git diff --quiet "$previous" HEAD -- . ':(exclude)docs' ':(exclude,glob)**/*.md' ':(exclude).github'; then
  echo "Only documents changed since $previous: no build needed."
  exit 0
fi
exit 1
