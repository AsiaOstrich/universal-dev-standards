#!/usr/bin/env bats
#
# Tests for scripts/check-translation-sync.sh — source_hash integrity layer
# scripts/check-translation-sync.sh 的 source_hash 完整性層測試
#
# Scope:
#   Verifies the source_hash drift-detection layer added on top of the existing
#   version comparison (XSPEC-072 bundle-parity applied to translations).
#   驗證疊加於版號比對之上的 source_hash 漂移偵測層。
#
# Design: each test builds a SELF-CONTAINED sandbox (a copy of the script plus a
# tiny locales/ tree) so it never depends on the repo's ~800 real locale files.
# `git hash-object` works on file content without needing a git repo, so no
# `git init` is required. bats itself needs no node/npm.
#
# Cases:
#   (a) source_hash matches source content        -> [CURRENT]
#   (b) source_hash mismatches (declared lie)      -> [DRIFT] detected
#   (c) no source_hash field                       -> advisory [NO HASH], not a failure
#   (d) git unavailable                            -> graceful skip, no crash

setup() {
  REPO_ROOT="$(cd "$BATS_TEST_DIRNAME/../.." && pwd)"
  REAL_SCRIPT="$REPO_ROOT/scripts/check-translation-sync.sh"

  # Self-contained sandbox: <sandbox>/scripts/<script> + <sandbox>/locales/...
  SANDBOX="$BATS_TEST_TMPDIR/sandbox"
  mkdir -p "$SANDBOX/scripts" "$SANDBOX/locales/zz-test"
  cp "$REAL_SCRIPT" "$SANDBOX/scripts/check-translation-sync.sh"
  SCRIPT="$SANDBOX/scripts/check-translation-sync.sh"

  # Source file WITHOUT a parseable version line — mirrors the real-world case
  # where the version check passes vacuously and source_hash is the only signal.
  SRC="$SANDBOX/src.md"
  printf '# Source Doc\n\nOriginal body content.\n' > "$SRC"
  GOOD_HASH="$(git hash-object "$SRC" | cut -c1-12)"

  TRANS="$SANDBOX/locales/zz-test/doc.md"
}

teardown() {
  # BATS_TEST_TMPDIR is auto-removed by bats; explicit cleanup for safety.
  rm -rf "$SANDBOX"
}

# Write a translation file with the given source_hash line (pass empty to omit).
_write_trans() {
  local hash_line="$1"
  {
    echo "---"
    echo "source: src.md"
    echo "source_version: 1.0.0"
    echo "translation_version: 1.0.0"
    [ -n "$hash_line" ] && echo "source_hash: $hash_line"
    echo "status: current"
    echo "---"
    echo ""
    echo "# 來源文件"
    echo ""
    echo "翻譯內容。"
  } > "$TRANS"
}

@test "script exists and is executable" {
  [ -f "$REAL_SCRIPT" ]
  [ -x "$REAL_SCRIPT" ]
}

@test "(a) matching source_hash -> CURRENT, no drift" {
  _write_trans "$GOOD_HASH"
  # --verbose: the per-file [CURRENT] line this case asserts on is a routine
  # pass line, and those are quiet by default. Without the flag the assertion
  # tests output the script never emits.
  run bash "$SCRIPT" zz-test --verbose
  [ "$status" -eq 0 ]
  doc_line="$(printf '%s\n' "$output" | grep 'doc.md' | head -1)"
  [[ "$doc_line" == *"[CURRENT]"* ]] || false
  [[ "$doc_line" != *"[DRIFT]"* ]] || false
  [[ "$output" == *"Content drift:"*"0"* ]] || false
}

@test "(b) mismatched source_hash -> DRIFT detected (the anti-lie check)" {
  _write_trans "deadbeef0000"
  run bash "$SCRIPT" zz-test
  # Drift is advisory: run still succeeds, but the drift is surfaced.
  [ "$status" -eq 0 ]
  [[ "$output" == *"[DRIFT]"*"doc.md"* ]] || false
  [[ "$output" == *"content drift"* ]] || false
  [[ "$output" == *"deadbeef0000"* ]] || false
  [[ "$output" == *"$GOOD_HASH"* ]] || false
}

@test "(b2) a lie cannot masquerade as CURRENT" {
  # Same frontmatter that passed version check, but wrong hash: must NOT be CURRENT.
  _write_trans "deadbeef0000"
  run bash "$SCRIPT" zz-test
  # The doc.md line must be DRIFT, never a green CURRENT.
  drift_line="$(printf '%s\n' "$output" | grep 'doc.md' | head -1)"
  [[ "$drift_line" == *"[DRIFT]"* ]] || false
  [[ "$drift_line" != *"[CURRENT]"* ]] || false
}

@test "(c) missing source_hash -> advisory NO HASH, not a failure" {
  _write_trans ""
  # --verbose: see (a). The "no source_hash" advisory rides on the per-file
  # [CURRENT] line, which is quiet by default.
  run bash "$SCRIPT" zz-test --verbose
  [ "$status" -eq 0 ]
  [[ "$output" == *"no source_hash"* ]] || false
  [[ "$output" == *"No source_hash:"*"1"* ]] || false
  doc_line="$(printf '%s\n' "$output" | grep 'doc.md' | head -1)"
  [[ "$doc_line" != *"[DRIFT]"* ]] || false
}

@test "(d) git unavailable -> graceful skip, no crash" {
  # Shadow git with a stub that always fails, so the availability probe reports
  # git as unusable and hash validation is skipped without crashing.
  mkdir -p "$SANDBOX/fakebin"
  printf '#!/bin/sh\nexit 1\n' > "$SANDBOX/fakebin/git"
  chmod +x "$SANDBOX/fakebin/git"
  _write_trans "deadbeef0000"
  run env PATH="$SANDBOX/fakebin:$PATH" bash "$SCRIPT" zz-test
  [ "$status" -eq 0 ]
  [[ "$output" == *"SKIPPED"* ]] || false
  # With hash validation skipped, the lie is NOT flagged as drift.
  doc_line="$(printf '%s\n' "$output" | grep 'doc.md' | head -1)"
  [[ "$doc_line" != *"[DRIFT]"* ]] || false
}

@test "(e) example frontmatter in a body code fence is not mistaken for the real one" {
  # Real bug found 2026-07-09 on locales/zh-TW/core/documentation-writing-standards.md:
  # a ```yaml fenced example ~640 lines into the body illustrating frontmatter
  # syntax happened to contain a `source_hash: abc123` line. The old
  # get_yaml_value() did a plain `grep "^${key}:" "$file"` over the WHOLE file,
  # so it picked up that example instead of correctly seeing no source_hash
  # field in the real (leading) frontmatter block — producing a false [DRIFT].
  {
    echo "---"
    echo "source: src.md"
    echo "source_version: 1.0.0"
    echo "translation_version: 1.0.0"
    echo "status: current"
    echo "---"
    echo ""
    echo "# 文件撰寫範例"
    echo ""
    echo "以下範例展示 frontmatter 應有的格式："
    echo ""
    echo '```yaml'
    echo "---"
    echo "source_version: 1.0.0"
    echo "source_hash: abc123"
    echo "---"
    echo '```'
  } > "$TRANS"
  # --verbose: see (a).
  run bash "$SCRIPT" zz-test --verbose
  [ "$status" -eq 0 ]
  doc_line="$(printf '%s\n' "$output" | grep 'doc.md' | head -1)"
  [[ "$doc_line" == *"[CURRENT]"* ]] || false
  [[ "$doc_line" != *"[DRIFT]"* ]] || false
  [[ "$output" != *"abc123"* ]] || false
}

@test "source-not-found still handled (does not crash new hash layer)" {
  # Point at a nonexistent source; hash layer must not run and script continues.
  {
    echo "---"
    echo "source: does-not-exist.md"
    echo "source_version: 1.0.0"
    echo "source_hash: deadbeef0000"
    echo "status: current"
    echo "---"
    echo "body"
  } > "$TRANS"
  run bash "$SCRIPT" zz-test
  [[ "$output" == *"[MISSING]"*"doc.md"* ]] || false
}

# ── Decision 1155A: translation_status is read before the legacy status field ──
# 決策 1155甲：先讀 translation_status，沒有才讀舊的 status（舊欄位保留到 8.0）。
# The legacy status field also carries skill maturity in English sources, and
# translators copied it into translation metadata (15 real files had
# `status: experimental|stable|Approved` and were reported as [CHECK]).

# Write a translation with explicit status / translation_status lines (empty = omit).
_write_trans_status() {
  local legacy="$1" ts="$2"
  {
    echo "---"
    echo "source: src.md"
    echo "source_version: 1.0.0"
    echo "translation_version: 1.0.0"
    echo "source_hash: $GOOD_HASH"
    [ -n "$legacy" ] && echo "status: $legacy"
    [ -n "$ts" ] && echo "translation_status: $ts"
    echo "---"
    echo ""
    echo "翻譯內容。"
  } > "$TRANS"
}

@test "(h) translation_status wins over a legacy status of current" {
  _write_trans_status "current" "needs_update"
  run bash "$SCRIPT" zz-test --verbose
  doc_line="$(printf '%s\n' "$output" | grep -A1 'doc.md' | tr '\n' ' ')"
  [[ "$doc_line" == *"[CHECK]"* ]] || false
  [[ "$doc_line" == *"Status: needs_update"* ]] || false
}

@test "(i) a copied maturity value in status no longer flags a current translation" {
  _write_trans_status "experimental" "current"
  run bash "$SCRIPT" zz-test --verbose
  doc_line="$(printf '%s\n' "$output" | grep 'doc.md' | head -1)"
  [[ "$doc_line" == *"[CURRENT]"* ]] || false
  [[ "$output" != *"Status: experimental"* ]] || false
}

@test "(j) legacy status alone still works until 8.0" {
  _write_trans_status "current" ""
  run bash "$SCRIPT" zz-test --verbose
  doc_line="$(printf '%s\n' "$output" | grep 'doc.md' | head -1)"
  [[ "$doc_line" == *"[CURRENT]"* ]] || false
}
