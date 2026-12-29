#!/bin/bash
# check-usage-docs-sync.sh
# Check that the generated usage documentation says what its sources say now.
#
# It compares CONTENT, not file times: git gives every file in a fresh clone
# whatever time it was written, so comparing times reported up-to-date
# documents as stale.
#
# Usage:
#   ./scripts/check-usage-docs-sync.sh         # Check sync status
#   ./scripts/check-usage-docs-sync.sh --fix   # Regenerate if needed
#
# Exit codes:
#   0 - All documents are up to date
#   1 - Documents need regeneration

set -e

cd "$(dirname "${BASH_SOURCE[0]}")/.."

if [ "${1:-}" = "-h" ] || [ "${1:-}" = "--help" ]; then
  echo "Usage: $0 [--fix]"
  echo "  --fix   Regenerate the documents if they are out of date"
  exit 0
fi

if node scripts/generate-usage-docs.mjs --check; then
  echo "✓ Usage documentation sync check passed"
  exit 0
fi

if [ "${1:-}" = "--fix" ]; then
  node scripts/generate-usage-docs.mjs
  exit 0
fi

echo "Run with --fix to regenerate, or run: node scripts/generate-usage-docs.mjs"
exit 1
