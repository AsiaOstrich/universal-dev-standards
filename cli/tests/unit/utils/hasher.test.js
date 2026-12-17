import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'fs';
import { createHash } from 'crypto';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import {
  computeFileHash,
  compareFileHash,
  hasFileHashes,
  computeDirectoryHashes,
  computeIntegrationBlockHash,
  normalizeLineEndings,
  isBinaryContent
} from '../../../src/utils/hasher.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const TEST_DIR = join(__dirname, '../../temp/hasher-test');

describe('Hasher Utils', () => {
  beforeEach(() => {
    if (existsSync(TEST_DIR)) {
      rmSync(TEST_DIR, { recursive: true, force: true });
    }
    mkdirSync(TEST_DIR, { recursive: true });
  });

  afterEach(() => {
    if (existsSync(TEST_DIR)) {
      rmSync(TEST_DIR, { recursive: true, force: true });
    }
  });

  describe('computeFileHash', () => {
    it('should compute SHA-256 hash for a file', () => {
      const filePath = join(TEST_DIR, 'test.txt');
      writeFileSync(filePath, 'Hello, World!');

      const result = computeFileHash(filePath);

      expect(result).not.toBeNull();
      expect(result.hash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(result.size).toBe(13); // 'Hello, World!' is 13 bytes
    });

    it('should return consistent hash for same content', () => {
      const file1 = join(TEST_DIR, 'test1.txt');
      const file2 = join(TEST_DIR, 'test2.txt');
      writeFileSync(file1, 'Same content');
      writeFileSync(file2, 'Same content');

      const hash1 = computeFileHash(file1);
      const hash2 = computeFileHash(file2);

      expect(hash1.hash).toBe(hash2.hash);
      expect(hash1.size).toBe(hash2.size);
    });

    it('should return different hash for different content', () => {
      const file1 = join(TEST_DIR, 'test1.txt');
      const file2 = join(TEST_DIR, 'test2.txt');
      writeFileSync(file1, 'Content A');
      writeFileSync(file2, 'Content B');

      const hash1 = computeFileHash(file1);
      const hash2 = computeFileHash(file2);

      expect(hash1.hash).not.toBe(hash2.hash);
    });

    it('should return null for non-existent file', () => {
      const result = computeFileHash(join(TEST_DIR, 'nonexistent.txt'));
      expect(result).toBeNull();
    });
  });

  describe('compareFileHash', () => {
    it('should return unchanged for identical file', () => {
      const filePath = join(TEST_DIR, 'test.txt');
      writeFileSync(filePath, 'Hello, World!');

      const hashInfo = computeFileHash(filePath);
      const result = compareFileHash(filePath, hashInfo);

      expect(result).toBe('unchanged');
    });

    it('should return modified for changed content', () => {
      const filePath = join(TEST_DIR, 'test.txt');
      writeFileSync(filePath, 'Original content');

      const hashInfo = computeFileHash(filePath);
      writeFileSync(filePath, 'Modified content');

      const result = compareFileHash(filePath, hashInfo);

      expect(result).toBe('modified');
    });

    it('should return modified for same length but different content', () => {
      const filePath = join(TEST_DIR, 'test.txt');
      writeFileSync(filePath, 'AAAA');

      const hashInfo = computeFileHash(filePath);
      writeFileSync(filePath, 'BBBB');

      const result = compareFileHash(filePath, hashInfo);

      expect(result).toBe('modified');
    });

    it('should return missing for deleted file', () => {
      const filePath = join(TEST_DIR, 'test.txt');
      writeFileSync(filePath, 'Hello');

      const hashInfo = computeFileHash(filePath);
      rmSync(filePath);

      const result = compareFileHash(filePath, hashInfo);

      expect(result).toBe('missing');
    });

    it('should return missing for non-existent file', () => {
      const hashInfo = { hash: 'sha256:abc123', size: 100 };
      const result = compareFileHash(join(TEST_DIR, 'nonexistent.txt'), hashInfo);

      expect(result).toBe('missing');
    });
  });

    describe('hasFileHashes', () => {
    it('should return true for manifest with fileHashes', () => {
      const manifest = {
        fileHashes: {
          '.standards/test.md': { hash: 'sha256:abc', size: 100 }
        }
      };

      expect(hasFileHashes(manifest)).toBe(true);
    });

    it('should return false for empty fileHashes', () => {
      const manifest = { fileHashes: {} };
      expect(hasFileHashes(manifest)).toBe(false);
    });

    it('should return false for missing fileHashes', () => {
      const manifest = { version: '1.0.0' };
      expect(hasFileHashes(manifest)).toBe(false);
    });

    it('should return false for null fileHashes', () => {
      const manifest = { fileHashes: null };
      expect(hasFileHashes(manifest)).toBe(false);
    });
  });

      // XSPEC-343 R2. `scanDirectory` derived relative paths with
  // `fullPath.slice(basePath.length + 1)`, which silently assumed basePath had no
  // trailing separator. Three agent skill paths do carry one
  // (`.claude/skills/`, `.opencode/skill/`, `.cursor/skills/`), so every entry
  // lost its first character and the rebuilt absolute path pointed at nothing —
  // 115 files scanned, 2 hashed. `manifest.skillHashes` was therefore never
  // populated and every `uds update` re-installed all 55 skill directories.
  describe('computeDirectoryHashes — trailing separator in basePath', () => {
    const DIR = join(TEST_DIR, 'skills-root');

    beforeEach(() => {
      mkdirSync(join(DIR, 'ac-coverage'), { recursive: true });
      mkdirSync(join(DIR, 'adr-assistant'), { recursive: true });
      writeFileSync(join(DIR, 'ac-coverage', 'SKILL.md'), 'a');
      writeFileSync(join(DIR, 'adr-assistant', 'SKILL.md'), 'b');
      writeFileSync(join(DIR, '.manifest.json'), '{}');
    });

    it('produces identical results with and without a trailing separator', () => {
      const withSep = computeDirectoryHashes(`${DIR}/`, 'claude-code/project');
      const without = computeDirectoryHashes(DIR, 'claude-code/project');

      expect(Object.keys(withSep).sort()).toEqual(Object.keys(without).sort());
      expect(Object.keys(withSep)).toHaveLength(3);
    });

    it('keeps the first character of every name', () => {
      const hashes = computeDirectoryHashes(`${DIR}/`, 'claude-code/project');

      expect(hashes['claude-code/project/ac-coverage/SKILL.md']).toBeDefined();
      expect(hashes['claude-code/project/adr-assistant/SKILL.md']).toBeDefined();
      expect(hashes['claude-code/project/.manifest.json']).toBeDefined();
      // The mangled forms the old arithmetic produced.
      expect(hashes['claude-code/project/c-coverage/SKILL.md']).toBeUndefined();
      expect(hashes['claude-code/project/manifest.json']).toBeUndefined();
    });
  });

  // GitHub issue #155. `core.autocrlf=true` (the common Windows git default)
  // rewrites LF to CRLF on checkout. `.standards/*` files are stored as LF
  // blobs (confirmed in the issue with `file` on a checked-out repo), so a
  // Windows working tree — content `git status` calls clean — hashed to a
  // different value than the manifest's LF-computed hash, and every file
  // reported "modified".
  describe('CRLF normalization (GitHub issue #155)', () => {
    describe('normalizeLineEndings', () => {
      it('converts CRLF to LF', () => {
        expect(normalizeLineEndings('line1\r\nline2\r\n')).toBe('line1\nline2\n');
      });

      it('converts a lone CR to LF', () => {
        expect(normalizeLineEndings('line1\rline2')).toBe('line1\nline2');
      });

      it('leaves LF-only content unchanged', () => {
        expect(normalizeLineEndings('line1\nline2\n')).toBe('line1\nline2\n');
      });
    });

    describe('isBinaryContent', () => {
      it('treats a buffer with a NUL byte as binary', () => {
        expect(isBinaryContent(Buffer.from([0x89, 0x50, 0x4e, 0x00, 0x47]))).toBe(true);
      });

      it('treats plain text as non-binary', () => {
        expect(isBinaryContent(Buffer.from('Hello, World!\r\n', 'utf-8'))).toBe(false);
      });
    });

    describe('computeFileHash', () => {
      // Positive: same logical content, LF vs CRLF, must hash identically —
      // this is the false-positive the issue reports.
      it('hashes LF and CRLF versions of the same content identically', () => {
        const lfPath = join(TEST_DIR, 'lf.md');
        const crlfPath = join(TEST_DIR, 'crlf.md');
        const lfContent = '# Title\nline one\nline two\n';
        writeFileSync(lfPath, lfContent);
        writeFileSync(crlfPath, Buffer.from(lfContent.replace(/\n/g, '\r\n'), 'utf-8'));

        const lfHash = computeFileHash(lfPath);
        const crlfHash = computeFileHash(crlfPath);

        expect(lfHash.hash).toBe(crlfHash.hash);
        expect(lfHash.size).toBe(crlfHash.size);
      });

      // Negative control: content that is genuinely different must still hash
      // differently after normalization. Without this, an implementation that
      // always returns the same hash (e.g. hashing an empty normalized string)
      // would pass the positive test above for the wrong reason.
      it('still hashes genuinely different content differently after normalization', () => {
        const pathA = join(TEST_DIR, 'a.md');
        const pathB = join(TEST_DIR, 'b.md');
        writeFileSync(pathA, Buffer.from('line one\r\nline two\r\n', 'utf-8'));
        writeFileSync(pathB, Buffer.from('line one\r\nline THREE\r\n', 'utf-8'));

        const hashA = computeFileHash(pathA);
        const hashB = computeFileHash(pathB);

        expect(hashA.hash).not.toBe(hashB.hash);
      });

      // A real line-ending-only change is, by design, invisible to this hash
      // (see the module-level comment in hasher.js for why that is the
      // intended behavior, not a gap).
      it('does not distinguish an LF file from the same file re-saved as CRLF', () => {
        const filePath = join(TEST_DIR, 'converted.md');
        writeFileSync(filePath, 'unchanged text\nsecond line\n');
        const before = computeFileHash(filePath);

        // Simulate "someone ran dos2unix in reverse" — same text, CRLF now.
        writeFileSync(filePath, Buffer.from('unchanged text\r\nsecond line\r\n', 'utf-8'));
        const after = computeFileHash(filePath);

        expect(after.hash).toBe(before.hash);
      });

      // Binary content must never be normalized — a NUL-containing buffer's
      // \r\n bytes are data, not line endings.
      it('does not normalize binary content', () => {
        const filePath = join(TEST_DIR, 'binary.bin');
        const binaryContent = Buffer.from([0x00, 0x0d, 0x0a, 0x01, 0x0d, 0x0a]);
        writeFileSync(filePath, binaryContent);

        const result = computeFileHash(filePath);

        expect(result.size).toBe(binaryContent.length);
        expect(result.hash).toBe(`sha256:${createHash('sha256').update(binaryContent).digest('hex')}`);
      });
    });

    describe('compareFileHash', () => {
      it('reports unchanged when a manifest hash (from LF content) is compared against a CRLF checkout', () => {
        const filePath = join(TEST_DIR, 'standard.md');
        const lfContent = '# Standard\n\nSome rule.\n';

        // Simulate manifest generation on Linux/macOS: hash computed from LF.
        writeFileSync(filePath, lfContent);
        const storedInfo = computeFileHash(filePath);

        // Simulate the same file after a Windows `core.autocrlf=true` checkout.
        writeFileSync(filePath, Buffer.from(lfContent.replace(/\n/g, '\r\n'), 'utf-8'));

        expect(compareFileHash(filePath, storedInfo)).toBe('unchanged');
      });

      // Negative control: a real content change on a CRLF checkout must still
      // be reported as modified.
      it('still reports modified for a real content change on a CRLF checkout', () => {
        const filePath = join(TEST_DIR, 'standard2.md');
        const lfContent = '# Standard\n\nOriginal rule.\n';
        writeFileSync(filePath, lfContent);
        const storedInfo = computeFileHash(filePath);

        writeFileSync(filePath, Buffer.from('# Standard\r\n\r\nActually different rule.\r\n', 'utf-8'));

        expect(compareFileHash(filePath, storedInfo)).toBe('modified');
      });
    });

    describe('computeIntegrationBlockHash', () => {
      const START = '<!-- UDS:STANDARDS:START -->';
      const END = '<!-- UDS:STANDARDS:END -->';

      it('hashes the UDS block identically whether the file is LF or CRLF', () => {
        const lfPath = join(TEST_DIR, 'CLAUDE.md');
        const crlfPath = join(TEST_DIR, 'CLAUDE-crlf.md');
        const lfContent = `# Project\n\n${START}\nRule one.\nRule two.\n${END}\n\nCustom section.\n`;
        writeFileSync(lfPath, lfContent);
        writeFileSync(crlfPath, Buffer.from(lfContent.replace(/\n/g, '\r\n'), 'utf-8'));

        const lfResult = computeIntegrationBlockHash(lfPath);
        const crlfResult = computeIntegrationBlockHash(crlfPath);

        expect(lfResult).not.toBeNull();
        expect(lfResult.blockHash).toBe(crlfResult.blockHash);
        expect(lfResult.blockSize).toBe(crlfResult.blockSize);
        expect(lfResult.fullHash).toBe(crlfResult.fullHash);
        expect(lfResult.fullSize).toBe(crlfResult.fullSize);
      });

      // Negative control: a real change inside the block must still change
      // the block hash after normalization.
      it('still detects a real change inside the UDS block', () => {
        const pathA = join(TEST_DIR, 'CLAUDE-a.md');
        const pathB = join(TEST_DIR, 'CLAUDE-b.md');
        writeFileSync(pathA, Buffer.from(`${START}\r\nRule one.\r\n${END}\r\n`, 'utf-8'));
        writeFileSync(pathB, Buffer.from(`${START}\r\nRule ONE CHANGED.\r\n${END}\r\n`, 'utf-8'));

        const resultA = computeIntegrationBlockHash(pathA);
        const resultB = computeIntegrationBlockHash(pathB);

        expect(resultA.blockHash).not.toBe(resultB.blockHash);
      });

      // XSPEC adopter-report Q5: a sentence mentioning the marker text must
      // not be mistaken for the real boundary. Reproduces UDS's own
      // CLAUDE.md, which explains the marker syntax by quoting it verbatim
      // ahead of the real block.
      it('ignores a prose mention of the marker and hashes only the real block', () => {
        const mentionPath = join(TEST_DIR, 'CLAUDE-mention.md');
        const plainPath = join(TEST_DIR, 'CLAUDE-plain.md');
        const mentionContent =
          `那段文字提到 \`${START}\` 這個標記的用途。\n\n` +
          `${START}\nRule one.\n${END}\n`;
        const plainContent = `${START}\nRule one.\n${END}\n`;
        writeFileSync(mentionPath, mentionContent);
        writeFileSync(plainPath, plainContent);

        const mentionResult = computeIntegrationBlockHash(mentionPath);
        const plainResult = computeIntegrationBlockHash(plainPath);

        expect(mentionResult).not.toBeNull();
        // Same block content → same block hash, regardless of the prose
        // mention sitting before it. Before the fix, the prose mention's
        // indexOf hit was used as startIdx, so the "block" incorrectly
        // spanned from the mention through to the real END marker.
        expect(mentionResult.blockHash).toBe(plainResult.blockHash);
      });

      it('throws AmbiguousMarkerError, naming both lines, when the file has two real marker pairs', () => {
        const filePath = join(TEST_DIR, 'CLAUDE-ambiguous.md');
        const content = [START, 'first', END, 'gap', START, 'second', END].join('\n');
        writeFileSync(filePath, content);

        expect(() => computeIntegrationBlockHash(filePath)).toThrow(/Found 2 standalone occurrences/);
        expect(() => computeIntegrationBlockHash(filePath)).toThrow(/line\(s\) 1, 5/);
      });
    });
  });
});
