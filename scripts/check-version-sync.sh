#!/bin/bash
#
# Version Sync Checker
# 版本同步檢查器
#
# This script checks if version numbers in standards-registry.json
# are synchronized with package.json.
#
# Usage: ./scripts/check-version-sync.sh
#

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
CLI_DIR="$ROOT_DIR/cli"

PACKAGE_JSON="$CLI_DIR/package.json"
PACKAGE_LOCK_JSON="$CLI_DIR/package-lock.json"
REGISTRY_JSON="$CLI_DIR/standards-registry.json"
PLUGIN_JSON="$ROOT_DIR/.claude-plugin/plugin.json"
MARKETPLACE_JSON="$ROOT_DIR/.claude-plugin/marketplace.json"
SKILLS_PLUGIN_JSON="$ROOT_DIR/skills/.claude-plugin/plugin.json"
MANIFEST_JSON="$ROOT_DIR/uds-manifest.json"

echo ""
echo "=========================================="
echo "  Version Sync Checker"
echo "  版本同步檢查器"
echo "=========================================="
echo ""

# Check if files exist
if [ ! -f "$PACKAGE_JSON" ]; then
    echo -e "${RED}Error:${NC} package.json not found: $PACKAGE_JSON"
    exit 1
fi

if [ ! -f "$REGISTRY_JSON" ]; then
    echo -e "${RED}Error:${NC} standards-registry.json not found: $REGISTRY_JSON"
    exit 1
fi

# Extract version from package.json
# Using grep and sed for portability (no jq dependency)
PACKAGE_VERSION=$(grep '"version"' "$PACKAGE_JSON" | head -1 | sed 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/')

if [ -z "$PACKAGE_VERSION" ]; then
    echo -e "${RED}Error:${NC} Could not extract version from package.json"
    exit 1
fi

echo -e "${BLUE}package.json version:${NC} $PACKAGE_VERSION"
echo ""

# Counters
ERRORS=0

echo "----------------------------------------"
echo "Checking cli/package-lock.json..."
echo "----------------------------------------"
echo ""

# cli/package-lock.json carries the version in two places: the top-level
# `version` field and `packages[""].version` (the lockfile's self-entry for
# this package, npm lockfileVersion 3). bump-version.mjs writes both (step 1b)
# but nothing verified either one, so `bump-version.sh` (the documented
# release Step 0, before it became a wrapper around the .mjs) could leave
# this file pinned at the previous version with this checker still reporting
# "All versions are in sync!".
if [ -f "$PACKAGE_LOCK_JSON" ]; then
    LOCK_ROOT_VERSION=$(grep '"version"' "$PACKAGE_LOCK_JSON" | head -1 | sed 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/')
    if [ "$LOCK_ROOT_VERSION" = "$PACKAGE_VERSION" ]; then
        echo -e "${GREEN}[OK]${NC}     package-lock.json root version: $LOCK_ROOT_VERSION"
    else
        echo -e "${RED}[MISMATCH]${NC} package-lock.json root version: $LOCK_ROOT_VERSION (expected: $PACKAGE_VERSION)"
        ERRORS=$((ERRORS + 1))
    fi

    LOCK_SELF_VERSION=$(grep -A3 '^    "": {' "$PACKAGE_LOCK_JSON" | grep '"version"' | head -1 | sed 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/')
    if [ "$LOCK_SELF_VERSION" = "$PACKAGE_VERSION" ]; then
        echo -e "${GREEN}[OK]${NC}     package-lock.json packages[\"\"].version: $LOCK_SELF_VERSION"
    else
        echo -e "${RED}[MISMATCH]${NC} package-lock.json packages[\"\"].version: $LOCK_SELF_VERSION (expected: $PACKAGE_VERSION)"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo -e "${YELLOW}[SKIP]${NC}  cli/package-lock.json not found"
fi

echo ""
echo "----------------------------------------"
echo "Checking standards-registry.json..."
echo "----------------------------------------"
echo ""

# Check root version field (line 3)
ROOT_VERSION=$(grep '"version"' "$REGISTRY_JSON" | head -1 | sed 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/')
if [ "$ROOT_VERSION" = "$PACKAGE_VERSION" ]; then
    echo -e "${GREEN}[OK]${NC}     Root version: $ROOT_VERSION"
else
    echo -e "${RED}[MISMATCH]${NC} Root version: $ROOT_VERSION (expected: $PACKAGE_VERSION)"
    ERRORS=$((ERRORS + 1))
fi

# Check repositories.standards.version
# This is trickier - we need to find the version under repositories.standards
STANDARDS_VERSION=$(grep -A5 '"standards"' "$REGISTRY_JSON" | grep '"version"' | head -1 | sed 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/')
if [ "$STANDARDS_VERSION" = "$PACKAGE_VERSION" ]; then
    echo -e "${GREEN}[OK]${NC}     repositories.standards.version: $STANDARDS_VERSION"
else
    echo -e "${RED}[MISMATCH]${NC} repositories.standards.version: $STANDARDS_VERSION (expected: $PACKAGE_VERSION)"
    ERRORS=$((ERRORS + 1))
fi

# Check repositories.skills.version
SKILLS_VERSION=$(grep -A10 '"skills"' "$REGISTRY_JSON" | grep '"version"' | head -1 | sed 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/')
if [ "$SKILLS_VERSION" = "$PACKAGE_VERSION" ]; then
    echo -e "${GREEN}[OK]${NC}     repositories.skills.version: $SKILLS_VERSION"
else
    echo -e "${RED}[MISMATCH]${NC} repositories.skills.version: $SKILLS_VERSION (expected: $PACKAGE_VERSION)"
    ERRORS=$((ERRORS + 1))
fi

echo ""
echo "----------------------------------------"
echo "Checking .claude-plugin/ files..."
echo "----------------------------------------"
echo ""

# Check if this is a pre-release version (contains -alpha, -beta, or -rc)
IS_PRERELEASE=false
if [[ "$PACKAGE_VERSION" =~ -(alpha|beta|rc)\. ]]; then
    IS_PRERELEASE=true
    echo -e "${YELLOW}[INFO]${NC}  Pre-release version detected: $PACKAGE_VERSION"
    echo -e "${YELLOW}[INFO]${NC}  Marketplace files should keep stable version (not required to match)"
    echo ""
fi

# Check .claude-plugin/plugin.json
if [ -f "$PLUGIN_JSON" ]; then
    PLUGIN_VERSION=$(grep '"version"' "$PLUGIN_JSON" | head -1 | sed 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/')
    if [ "$IS_PRERELEASE" = true ]; then
        # For pre-release, just show info (marketplace should NOT match)
        if [[ "$PLUGIN_VERSION" =~ -(alpha|beta|rc)\. ]]; then
            echo -e "${YELLOW}[WARN]${NC}  plugin.json version: $PLUGIN_VERSION (should be stable, not pre-release)"
        else
            echo -e "${GREEN}[OK]${NC}     plugin.json version: $PLUGIN_VERSION (stable - correct for marketplace)"
        fi
    else
        # For stable release, must match
        if [ "$PLUGIN_VERSION" = "$PACKAGE_VERSION" ]; then
            echo -e "${GREEN}[OK]${NC}     plugin.json version: $PLUGIN_VERSION"
        else
            echo -e "${RED}[MISMATCH]${NC} plugin.json version: $PLUGIN_VERSION (expected: $PACKAGE_VERSION)"
            ERRORS=$((ERRORS + 1))
        fi
    fi
else
    echo -e "${YELLOW}[SKIP]${NC}  plugin.json not found"
fi

# Check skills/.claude-plugin/plugin.json — the manifest a marketplace install reads (plugin root is skills/).
# It must carry the same version as .claude-plugin/plugin.json, in pre-release and stable alike.
if [ -f "$SKILLS_PLUGIN_JSON" ]; then
    SKILLS_PLUGIN_VERSION=$(grep '"version"' "$SKILLS_PLUGIN_JSON" | head -1 | sed 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/')
    if [ "$SKILLS_PLUGIN_VERSION" = "$PLUGIN_VERSION" ]; then
        echo -e "${GREEN}[OK]${NC}     skills/.claude-plugin/plugin.json version: $SKILLS_PLUGIN_VERSION (same as .claude-plugin/plugin.json)"
    else
        echo -e "${RED}[MISMATCH]${NC} skills/.claude-plugin/plugin.json version: $SKILLS_PLUGIN_VERSION (expected: $PLUGIN_VERSION, the .claude-plugin/plugin.json version)"
        ERRORS=$((ERRORS + 1))
    fi
fi

# Check .claude-plugin/marketplace.json
if [ -f "$MARKETPLACE_JSON" ]; then
    MARKETPLACE_VERSION=$(grep -A20 '"plugins"' "$MARKETPLACE_JSON" | grep '"version"' | head -1 | sed 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/')
    if [ "$IS_PRERELEASE" = true ]; then
        # For pre-release, just show info (marketplace should NOT match)
        if [[ "$MARKETPLACE_VERSION" =~ -(alpha|beta|rc)\. ]]; then
            echo -e "${YELLOW}[WARN]${NC}  marketplace.json version: $MARKETPLACE_VERSION (should be stable, not pre-release)"
        else
            echo -e "${GREEN}[OK]${NC}     marketplace.json version: $MARKETPLACE_VERSION (stable - correct for marketplace)"
        fi
    else
        # For stable release, must match
        if [ "$MARKETPLACE_VERSION" = "$PACKAGE_VERSION" ]; then
            echo -e "${GREEN}[OK]${NC}     marketplace.json version: $MARKETPLACE_VERSION"
        else
            echo -e "${RED}[MISMATCH]${NC} marketplace.json version: $MARKETPLACE_VERSION (expected: $PACKAGE_VERSION)"
            ERRORS=$((ERRORS + 1))
        fi
    fi
    # The tag a plugin install reads must be the tag of the version the listing names, pre-release and stable alike.
    MARKETPLACE_REF=$(grep '"ref"' "$MARKETPLACE_JSON" | head -1 | sed 's/.*"ref"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/')
    if [ "$MARKETPLACE_REF" = "v$MARKETPLACE_VERSION" ]; then
        echo -e "${GREEN}[OK]${NC}     marketplace.json release tag: $MARKETPLACE_REF"
    else
        echo -e "${RED}[MISMATCH]${NC} marketplace.json release tag: ${MARKETPLACE_REF:-none} (expected: v$MARKETPLACE_VERSION)"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo -e "${YELLOW}[SKIP]${NC}  marketplace.json not found"
fi

echo ""
echo "----------------------------------------"
echo "Checking uds-manifest.json..."
echo "----------------------------------------"
echo ""

if [ -f "$MANIFEST_JSON" ]; then
    MANIFEST_VERSION=$(grep '"version"' "$MANIFEST_JSON" | head -1 | sed 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/')
    if [ "$MANIFEST_VERSION" = "$PACKAGE_VERSION" ]; then
        echo -e "${GREEN}[OK]${NC}     uds-manifest.json version: $MANIFEST_VERSION"
    else
        echo -e "${RED}[MISMATCH]${NC} uds-manifest.json version: $MANIFEST_VERSION (expected: $PACKAGE_VERSION)"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo -e "${YELLOW}[SKIP]${NC}  uds-manifest.json not found"
fi

echo ""
echo "----------------------------------------"
echo "Checking README files..."
echo "----------------------------------------"
echo ""

# Define README files to check: path|version_label|date_label
README_FILES=(
    "README.md|Version|Released"
    "locales/zh-TW/README.md|版本|發布日期"
    "locales/zh-CN/README.md|版本|发布日期"
)

for readme_info in "${README_FILES[@]}"; do
    IFS='|' read -r readme_path version_label date_label <<< "$readme_info"
    readme_full="$ROOT_DIR/$readme_path"

    if [ -f "$readme_full" ]; then
        # Extract version from **Version**: X.Y.Z or **版本**: X.Y.Z pattern
        README_VERSION=$(grep -E "\*\*${version_label}\*\*:" "$readme_full" | head -1 | sed "s/.*\*\*${version_label}\*\*:[[:space:]]*//" | sed 's/[[:space:]]*|.*//' | sed 's/[[:space:]]*$//')

        # Strip trailing " (Pre-release)" label for comparison
        README_VERSION_CLEAN=$(echo "$README_VERSION" | sed 's/ *(Pre-release)$//')

        # README must always match package.json (docs:sync auto-updates)
        if [ "$README_VERSION_CLEAN" = "$PACKAGE_VERSION" ]; then
            echo -e "${GREEN}[OK]${NC}     $readme_path version: $README_VERSION"
        else
            echo -e "${RED}[MISMATCH]${NC} $readme_path version: $README_VERSION (expected: $PACKAGE_VERSION)"
            echo -e "           ${YELLOW}Run 'npm run docs:sync' to fix automatically${NC}"
            ERRORS=$((ERRORS + 1))
        fi
    else
        echo -e "${YELLOW}[SKIP]${NC}  $readme_path not found"
    fi
done

echo ""
echo "----------------------------------------"
echo "Checking SECURITY.md files..."
echo "----------------------------------------"
echo ""

# SECURITY.md's "Supported Versions" table is regenerated by `npm run
# docs:generate` (part of docs:sync) from cli/package.json — same mechanism
# and same failure mode as the README check above — but nothing verified it,
# so a release that skipped `docs:sync` could ship a stale "Latest stable"
# row with this checker still reporting success.
SECURITY_FILES=(
    "SECURITY.md"
    "locales/zh-TW/SECURITY.md"
    "locales/zh-CN/SECURITY.md"
)

for security_path in "${SECURITY_FILES[@]}"; do
    security_full="$ROOT_DIR/$security_path"

    if [ -f "$security_full" ]; then
        # First data row inside the UDS_SUPPORTED_VERSIONS marker block is
        # whichever row should carry the CURRENT version: the "Pre-release"
        # row when one exists (header + separator + this row = -A3), or the
        # "Latest stable" row when it doesn't (stable-only, 2-row table).
        SECURITY_VERSION=$(grep -A3 'UDS_SUPPORTED_VERSIONS_START' "$security_full" | tail -1 | sed 's/^| *//' | sed 's/ *|.*//')

        if [ "$SECURITY_VERSION" = "$PACKAGE_VERSION" ]; then
            echo -e "${GREEN}[OK]${NC}     $security_path version: $SECURITY_VERSION"
        else
            echo -e "${RED}[MISMATCH]${NC} $security_path version: $SECURITY_VERSION (expected: $PACKAGE_VERSION)"
            echo -e "           ${YELLOW}Run 'npm run docs:sync' to fix automatically${NC}"
            ERRORS=$((ERRORS + 1))
        fi

        # Label-aware check (2026-09-26, 6.13.0-beta.2 incident): the check
        # above only compares POSITION (first data row) against
        # package.json's version. That happened to catch the actual incident
        # (the stale pre-release row no longer matched), but it never looks
        # at the LABEL itself — so a bug that got the row position right and
        # the label wrong (e.g. a "Latest stable" row holding a
        # pre-release-looking version, however it got there) would pass this
        # check silently. Walk every data row in the block and cross-check
        # its label against its own version's shape instead of relying on
        # position alone.
        SECURITY_BLOCK=$(sed -n '/UDS_SUPPORTED_VERSIONS_START/,/UDS_SUPPORTED_VERSIONS_END/p' "$security_full")
        while IFS= read -r row; do
            ROW_VERSION=$(echo "$row" | sed 's/^| *//' | sed 's/ *|.*//')
            # Only real version rows start with a digit — skips the header,
            # the separator, the "< X.0.0" end-of-life row, and the marker
            # comment lines themselves.
            [[ "$ROW_VERSION" =~ ^[0-9] ]] || continue

            if echo "$row" | grep -qE 'Latest stable|最新正式版'; then
                if [[ "$ROW_VERSION" == *-* ]]; then
                    echo -e "${RED}[MISMATCH]${NC} $security_path: row labeled Latest stable/最新正式版 holds a pre-release-looking version: $ROW_VERSION"
                    ERRORS=$((ERRORS + 1))
                fi
            fi
            if echo "$row" | grep -qE 'Pre-release|預發布版本|预发布版本'; then
                if [[ "$ROW_VERSION" != *-* ]]; then
                    echo -e "${RED}[MISMATCH]${NC} $security_path: row labeled Pre-release/預發布版本 holds a version with no pre-release suffix: $ROW_VERSION"
                    ERRORS=$((ERRORS + 1))
                fi
            fi
        done <<< "$SECURITY_BLOCK"
    else
        echo -e "${YELLOW}[SKIP]${NC}  $security_path not found"
    fi
done

echo ""
echo "----------------------------------------"
echo "Checking locale CHANGELOG.md frontmatter..."
echo "----------------------------------------"
echo ""

# bump-version.mjs step 7 writes source_version/translation_version in the
# locale CHANGELOG.md YAML frontmatter directly (not via docs:sync). Neither
# this checker nor check-translation-sync.sh (which walks locales/*/core/*.md,
# not locales/*/CHANGELOG.md) verified these two fields.
CHANGELOG_LOCALES=(
    "locales/zh-TW/CHANGELOG.md"
    "locales/zh-CN/CHANGELOG.md"
)

for changelog_path in "${CHANGELOG_LOCALES[@]}"; do
    changelog_full="$ROOT_DIR/$changelog_path"

    if [ -f "$changelog_full" ]; then
        CL_SOURCE_VERSION=$(grep '^source_version:' "$changelog_full" | head -1 | sed 's/^source_version:[[:space:]]*//' | sed 's/[[:space:]]*$//')
        CL_TRANSLATION_VERSION=$(grep '^translation_version:' "$changelog_full" | head -1 | sed 's/^translation_version:[[:space:]]*//' | sed 's/[[:space:]]*$//')

        if [ "$CL_SOURCE_VERSION" = "$PACKAGE_VERSION" ]; then
            echo -e "${GREEN}[OK]${NC}     $changelog_path source_version: $CL_SOURCE_VERSION"
        else
            echo -e "${RED}[MISMATCH]${NC} $changelog_path source_version: $CL_SOURCE_VERSION (expected: $PACKAGE_VERSION)"
            ERRORS=$((ERRORS + 1))
        fi

        if [ "$CL_TRANSLATION_VERSION" = "$PACKAGE_VERSION" ]; then
            echo -e "${GREEN}[OK]${NC}     $changelog_path translation_version: $CL_TRANSLATION_VERSION"
        else
            echo -e "${RED}[MISMATCH]${NC} $changelog_path translation_version: $CL_TRANSLATION_VERSION (expected: $PACKAGE_VERSION)"
            ERRORS=$((ERRORS + 1))
        fi
    else
        echo -e "${YELLOW}[SKIP]${NC}  $changelog_path not found"
    fi
done

echo ""
echo "=========================================="
echo "  Summary | 摘要"
echo "=========================================="
echo ""

if [ $ERRORS -gt 0 ]; then
    echo -e "${RED}Found $ERRORS version mismatch(es)!${NC}"
    echo ""
    echo "To fix:"
    echo "  1. Run 'npm run docs:sync' to auto-fix README and manifest versions"
    echo "  2. Manually update: $REGISTRY_JSON"
    echo ""
    echo "All version fields should match package.json: $PACKAGE_VERSION"
    echo ""
    exit 1
else
    echo -e "${GREEN}All versions are in sync!${NC}"
    echo ""
    exit 0
fi
