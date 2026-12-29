#!/usr/bin/env bats
# check-shipped-stamp-consistency.ts where many changes arrive as one commit (the published repository), and in the
# development repository, which tracks internal/ and keeps the exact rule. The real script in a throwaway repository.
#
# Wire that makes the first test red when cut (one line of source):
#   scripts/check-shipped-stamp-consistency.ts   result.stampedBeforePublication++;

setup() {
  REPO_ROOT="$(cd "$BATS_TEST_DIRNAME/../.." && pwd)"
  WORK="$(mktemp -d)"
  mkdir -p "$WORK/scripts" "$WORK/cli/scripts/lib" "$WORK/core" "$WORK/ai/standards"
  cp "$REPO_ROOT/scripts/check-shipped-stamp-consistency.ts" "$WORK/scripts/"
  cp "$REPO_ROOT"/cli/scripts/lib/*.mjs "$WORK/cli/scripts/lib/"
  echo '{"type":"module"}' > "$WORK/package.json"
  cd "$WORK"
  git init -q
  source_and_stamp one 2026-01-05
  commit 2026-01-05
}

teardown() { cd / && rm -rf "${WORK:?}"; }

source_and_stamp() {
  echo "$1" > core/a.md
  printf '# Source: core/a.md\nmeta:\n  updated: "%s"\n' "$2" > ai/standards/a.ai.yaml
}
commit() {
  git add -A
  GIT_AUTHOR_DATE="$1T12:00:00Z" GIT_COMMITTER_DATE="$1T12:00:00Z" \
    git -c user.name=T -c user.email=t@example.invalid -c commit.gpgsign=false commit -q -m "$1"
}
check() { run node "$REPO_ROOT/node_modules/tsx/dist/cli.mjs" scripts/check-shipped-stamp-consistency.ts; }

@test "published: a stamp made before the one commit that brought it passes, and is counted" {
  source_and_stamp two 2026-02-01
  commit 2026-02-09
  check
  [ "$status" -eq 0 ]
  [[ "$output" == *"1 of them carry an earlier day than the published commit"* ]] || false
}

@test "published: a source changed without a new stamp fails" {
  echo two > core/a.md
  commit 2026-02-09
  check
  [ "$status" -eq 1 ]
  [[ "$output" == *"shipped: 2026-01-05  actual (git log): 2026-02-09"* ]] || false
}

@test "published: a stamp that goes back, or lies after the commit, fails" {
  source_and_stamp two 2026-01-01
  commit 2026-02-09
  check
  [ "$status" -eq 1 ]
  source_and_stamp three 2026-03-01
  commit 2026-02-10
  check
  [ "$status" -eq 1 ]
}

@test "published: a clone without the earlier commit is not a pass" {
  source_and_stamp two 2026-02-01
  commit 2026-02-09
  git clone -q --depth 1 "file://$WORK" "$WORK/shallow"
  cd "$WORK/shallow"
  check
  [ "$status" -eq 1 ]
}

@test "development repository: the days must be equal" {
  mkdir internal && echo note > internal/note.md
  source_and_stamp two 2026-02-01
  commit 2026-02-09
  check
  [ "$status" -eq 1 ]
}
