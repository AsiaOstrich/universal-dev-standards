import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import {
  CURRENT_SCHEMA_VERSION,
  DEFAULT_MANIFEST,
  SUPPORTED_CONTENT_MODES,
  normalizeContentMode,
  getManifestPath,
  manifestExists,
  readManifest,
  writeManifest,
  validateManifest,
  createManifest,
  migrateManifest,
  migrateStandardsPathsToIds,
  needsMigration,
  mergeInstalledNames,
  MARKETPLACE_NAMES_SENTINEL
} from '../../../src/core/manifest.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const TEST_DIR = join(__dirname, '../../temp/manifest-test');

// Helper to create a valid manifest with all required fields
const createValidManifest = (overrides = {}) => ({
  version: CURRENT_SCHEMA_VERSION,
  upstream: {
    repo: 'AsiaOstrich/universal-dev-standards',
    version: null,
    installed: new Date().toISOString()
  },
  format: 'ai',
  contentMode: 'index',
  standards: [],
  extensions: [],
  integrations: [],
  integrationConfigs: {},
  options: {},
  aiTools: [],
  skills: { installed: false, location: 'marketplace', names: [], version: null, installations: [] },
  commands: { installed: false, names: [], installations: [] },
  methodology: null,
  fileHashes: {},
  skillHashes: {},
  commandHashes: {},
  integrationBlockHashes: {},
  ...overrides
});

describe('Schema Constants', () => {
    describe('CURRENT_SCHEMA_VERSION', () => {
    it('should be the latest version', () => {
      expect(CURRENT_SCHEMA_VERSION).toBe('3.4.0');
    });
  });

  describe('DEFAULT_MANIFEST', () => {
    it('should have all required fields', () => {
      expect(DEFAULT_MANIFEST.version).toBe(CURRENT_SCHEMA_VERSION);
      expect(DEFAULT_MANIFEST.upstream).toBeDefined();
      expect(DEFAULT_MANIFEST.format).toBe('ai');
      expect(DEFAULT_MANIFEST.contentMode).toBe('index');
    });

    it('should not have removed level or standardsScope fields', () => {
      expect(DEFAULT_MANIFEST).not.toHaveProperty('level');
      expect(DEFAULT_MANIFEST).not.toHaveProperty('standardsScope');
    });

    it('should have all hash tracking fields', () => {
      expect(DEFAULT_MANIFEST.fileHashes).toEqual({});
      expect(DEFAULT_MANIFEST.skillHashes).toEqual({});
      expect(DEFAULT_MANIFEST.commandHashes).toEqual({});
      expect(DEFAULT_MANIFEST.integrationBlockHashes).toEqual({});
    });

    it('should have skills and commands config', () => {
      expect(DEFAULT_MANIFEST.skills.installed).toBe(false);
      expect(DEFAULT_MANIFEST.skills.location).toBe('marketplace');
      expect(DEFAULT_MANIFEST.commands.installed).toBe(false);
    });
  });
});

describe('Manifest Path Functions', () => {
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

  describe('getManifestPath', () => {
    it('should return correct manifest path', () => {
      const path = getManifestPath(TEST_DIR);
      expect(path).toBe(join(TEST_DIR, '.standards', 'manifest.json'));
    });
  });

  describe('manifestExists', () => {
    it('should return false when manifest does not exist', () => {
      expect(manifestExists(TEST_DIR)).toBe(false);
    });

    it('should return true when manifest exists', () => {
      mkdirSync(join(TEST_DIR, '.standards'), { recursive: true });
      writeFileSync(
        join(TEST_DIR, '.standards', 'manifest.json'),
        '{}'
      );
      expect(manifestExists(TEST_DIR)).toBe(true);
    });
  });
});

describe('Manifest CRUD Operations', () => {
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

  describe('readManifest', () => {
    it('should return null when manifest does not exist', () => {
      expect(readManifest(TEST_DIR)).toBeNull();
    });

    it('should return null for corrupted JSON', () => {
      mkdirSync(join(TEST_DIR, '.standards'), { recursive: true });
      writeFileSync(
        join(TEST_DIR, '.standards', 'manifest.json'),
        'invalid json'
      );
      expect(readManifest(TEST_DIR)).toBeNull();
    });

    it('should return null for invalid manifest structure', () => {
      mkdirSync(join(TEST_DIR, '.standards'), { recursive: true });
      writeFileSync(
        join(TEST_DIR, '.standards', 'manifest.json'),
        JSON.stringify({ invalid: 'structure' })
      );
      expect(readManifest(TEST_DIR)).toBeNull();
    });

    it('should read valid manifest', () => {
      const manifest = createValidManifest();
      mkdirSync(join(TEST_DIR, '.standards'), { recursive: true });
      writeFileSync(
        join(TEST_DIR, '.standards', 'manifest.json'),
        JSON.stringify(manifest)
      );

      const result = readManifest(TEST_DIR);
      expect(result).not.toBeNull();
      expect(result.version).toBe(CURRENT_SCHEMA_VERSION);
    });
  });

  describe('writeManifest', () => {
    it('should create .standards directory if not exists', () => {
      const manifest = createValidManifest();
      writeManifest(manifest, TEST_DIR);

      expect(existsSync(join(TEST_DIR, '.standards'))).toBe(true);
    });

    it('should write manifest as JSON', () => {
      const manifest = createValidManifest({ format: 'human' });
      const path = writeManifest(manifest, TEST_DIR);

      expect(existsSync(path)).toBe(true);
      const content = JSON.parse(readFileSync(path, 'utf-8'));
      expect(content.format).toBe('human');
    });

    it('should throw for invalid manifest', () => {
      expect(() => writeManifest({ invalid: 'data' }, TEST_DIR)).toThrow();
    });
  });
});

describe('Manifest Validation', () => {
  describe('validateManifest', () => {
    it('should return false for null', () => {
      expect(validateManifest(null)).toBe(false);
    });

    it('should return false for non-object', () => {
      expect(validateManifest('string')).toBe(false);
      expect(validateManifest(123)).toBe(false);
    });

    it('should return false for missing required fields', () => {
      expect(validateManifest({})).toBe(false);
      expect(validateManifest({ version: '3.3.0' })).toBe(false);
    });

    it('should return false for invalid version format', () => {
      const manifest = createValidManifest({ version: 'invalid' });
      expect(validateManifest(manifest)).toBe(false);
    });

    it('should return false for invalid format', () => {
      const manifest = createValidManifest({ format: 'invalid' });
      expect(validateManifest(manifest)).toBe(false);
    });

    it('should return false for invalid contentMode', () => {
      const manifest = createValidManifest({ contentMode: 'invalid' });
      expect(validateManifest(manifest)).toBe(false);
    });

    it('should return false for invalid upstream type', () => {
      const manifest = createValidManifest({ upstream: 'string' });
      expect(validateManifest(manifest)).toBe(false);
    });

    it('should return true for valid manifest', () => {
      const manifest = createValidManifest();
      expect(validateManifest(manifest)).toBe(true);
    });

    it('should pass validation for manifests with legacy level/standardsScope fields (backward compat)', () => {
      expect(validateManifest(createValidManifest({ level: 1 }))).toBe(true);
      expect(validateManifest(createValidManifest({ level: 5 }))).toBe(true);
      expect(validateManifest(createValidManifest({ standardsScope: 'minimal' }))).toBe(true);
      expect(validateManifest(createValidManifest({ standardsScope: 'anything' }))).toBe(true);
      expect(validateManifest(createValidManifest({ level: 2, standardsScope: 'full' }))).toBe(true);
    });

    it('should accept all valid formats', () => {
      expect(validateManifest(createValidManifest({ format: 'ai' }))).toBe(true);
      expect(validateManifest(createValidManifest({ format: 'human' }))).toBe(true);
      expect(validateManifest(createValidManifest({ format: 'both' }))).toBe(true);
    });

    it('should accept all valid content modes', () => {
      expect(validateManifest(createValidManifest({ contentMode: 'minimal' }))).toBe(true);
      expect(validateManifest(createValidManifest({ contentMode: 'index' }))).toBe(true);
    });

    // XSPEC-357 R7. `full` is retired; the schema no longer accepts it, and
    // `readManifest` rewrites a stored one to `index` before validation.
    it('should no longer accept the retired "full" content mode', () => {
      expect(validateManifest(createValidManifest({ contentMode: 'full' }))).toBe(false);
    });
  });
});

describe('Retired content mode "full" (XSPEC-357 R7)', () => {
  it('lists only the modes that actually behave differently', () => {
    expect(SUPPORTED_CONTENT_MODES).toEqual(['minimal', 'index']);
  });

  it('resolves a retired mode to its replacement and says where it came from', () => {
    expect(normalizeContentMode('full')).toEqual({ mode: 'index', migratedFrom: 'full', unrecognized: null });
  });

  it('passes supported modes through untouched', () => {
    expect(normalizeContentMode('index')).toEqual({ mode: 'index', migratedFrom: null, unrecognized: null });
    expect(normalizeContentMode('minimal')).toEqual({ mode: 'minimal', migratedFrom: null, unrecognized: null });
  });

  // An unknown mode must never be substituted *silently*: `--content-mode indx`
  // would otherwise be a normal-looking run with nothing reporting the swap.
  // In 6.x it resolves to the fallback (what 6.8.0 generated) and names the bad
  // value so the caller warns; throwing is deferred to 7.0.0 per core/versioning.md.
  it('flags an unknown mode and resolves it to the fallback instead of throwing (6.x)', () => {
    expect(normalizeContentMode('indx')).toEqual({ mode: 'index', migratedFrom: null, unrecognized: 'indx' });
    expect(normalizeContentMode('indx', 'minimal')).toEqual({ mode: 'minimal', migratedFrom: null, unrecognized: 'indx' });
  });

  it('rewrites a stored "full" when an old manifest is migrated', () => {
    const migrated = migrateManifest({
      version: '3.2.0',
      upstream: { repo: 'x', version: '1.0.0' },
      format: 'ai',
      contentMode: 'full'
    });
    expect(migrated.contentMode).toBe('index');
  });
});

describe('Manifest Creation and Merging', () => {
  describe('createManifest', () => {
    it('should create manifest with defaults', () => {
      const manifest = createManifest();

      expect(manifest.version).toBe(CURRENT_SCHEMA_VERSION);
      expect(manifest.format).toBe('ai');
      expect(manifest).not.toHaveProperty('level');
      expect(manifest).not.toHaveProperty('standardsScope');
    });

    it('should allow overriding fields', () => {
      const manifest = createManifest({ format: 'human', contentMode: 'minimal' });

      expect(manifest.format).toBe('human');
      expect(manifest.contentMode).toBe('minimal');
    });

    it('should merge nested objects', () => {
      const manifest = createManifest({
        upstream: { version: '1.0.0' },
        skills: { installed: true }
      });

      expect(manifest.upstream.repo).toBe('AsiaOstrich/universal-dev-standards');
      expect(manifest.upstream.version).toBe('1.0.0');
      expect(manifest.skills.installed).toBe(true);
    });
  });

  });

describe('Manifest Migration', () => {
  describe('needsMigration', () => {
    it('should return true for null manifest', () => {
      expect(needsMigration(null)).toBe(true);
    });

    it('should return true for old version', () => {
      expect(needsMigration({ version: '3.0.0' })).toBe(true);
      expect(needsMigration({ version: '3.1.0' })).toBe(true);
      expect(needsMigration({ version: '3.2.0' })).toBe(true);
    });

    it('should return false for current version', () => {
      expect(needsMigration({ version: CURRENT_SCHEMA_VERSION })).toBe(false);
    });
  });

  describe('migrateManifest', () => {
    it('should create manifest if null', () => {
      const migrated = migrateManifest(null);

      expect(migrated.version).toBe(CURRENT_SCHEMA_VERSION);
    });

    it('should return manifest unchanged if already current', () => {
      const manifest = createValidManifest();
      const migrated = migrateManifest(manifest);

      expect(migrated.version).toBe(CURRENT_SCHEMA_VERSION);
    });

    it('should migrate from 3.0.0', () => {
      const oldManifest = {
        version: '3.0.0',
        upstream: { repo: 'test/repo' },
        format: 'ai',
        contentMode: 'index'
      };

      const migrated = migrateManifest(oldManifest);

      expect(migrated.version).toBe(CURRENT_SCHEMA_VERSION);
      expect(migrated.fileHashes).toEqual({});
      expect(migrated.skillHashes).toEqual({});
    });

    it('should migrate from 3.1.0', () => {
      const oldManifest = {
        version: '3.1.0',
        upstream: { repo: 'test/repo' },
        format: 'ai',
        contentMode: 'index',
        fileHashes: { 'test.md': { hash: 'sha256:abc' } }
      };

      const migrated = migrateManifest(oldManifest);

      expect(migrated.version).toBe(CURRENT_SCHEMA_VERSION);
      expect(migrated.fileHashes['test.md'].hash).toBe('sha256:abc');
      expect(migrated.skillHashes).toEqual({});
    });

    it('should migrate from 3.2.0', () => {
      const oldManifest = {
        version: '3.2.0',
        upstream: { repo: 'test/repo' },
        format: 'ai',
        contentMode: 'full',
        fileHashes: {}
      };

      const migrated = migrateManifest(oldManifest);

      expect(migrated.version).toBe(CURRENT_SCHEMA_VERSION);
      expect(migrated.skillHashes).toEqual({});
      expect(migrated.commandHashes).toEqual({});
      expect(migrated.integrationBlockHashes).toEqual({});
    });

    it('should preserve existing data during migration', () => {
      const oldManifest = {
        version: '3.0.0',
        upstream: { repo: 'custom/repo', version: '1.0.0' },
        format: 'human',
        contentMode: 'index',
        aiTools: ['claude-code', 'cursor'],
        // Use real registry path that maps to a known ID
        standards: ['ai/standards/commit-message.ai.yaml']
      };

      const migrated = migrateManifest(oldManifest);

      expect(migrated.upstream.repo).toBe('custom/repo');
      expect(migrated.aiTools).toContain('claude-code');
      // v3.4.0: path format converted to ID
      expect(migrated.standards).toContain('commit-message');
    });

    it('should preserve legacy level/standardsScope fields during migration', () => {
      const oldManifest = {
        version: '3.0.0',
        upstream: { repo: 'test/repo' },
        level: 3,
        format: 'ai',
        standardsScope: 'full',
        contentMode: 'index'
      };

      const migrated = migrateManifest(oldManifest);

      // Legacy fields are carried through (not stripped), but not required
      expect(migrated.version).toBe(CURRENT_SCHEMA_VERSION);
      expect(migrated.level).toBe(3);
      expect(migrated.standardsScope).toBe('full');
    });

    it('v3.3.0 with path-format standards should convert to ID format', () => {
      const manifest = {
        version: '3.3.0',
        upstream: { repo: 'test/repo' },
        format: 'ai',
        contentMode: 'index',
        standards: ['ai/standards/commit-message.ai.yaml', 'ai/standards/testing.ai.yaml'],
        skillHashes: {},
        commandHashes: {},
        integrationBlockHashes: {}
      };

      const migrated = migrateManifest(manifest);

      expect(migrated.version).toBe(CURRENT_SCHEMA_VERSION);
      expect(migrated.standards).toContain('commit-message');
      expect(migrated.standards).toContain('testing');
      // Should not contain path-format entries
      expect(migrated.standards.every(s => !s.includes('/'))).toBe(true);
    });

    it('v3.4.0 with path-format standards (edge case) should still convert via ensureRequiredFields', () => {
      const manifest = {
        version: '3.4.0',
        upstream: { repo: 'test/repo' },
        format: 'ai',
        contentMode: 'index',
        standards: ['ai/standards/commit-message.ai.yaml'],
        skillHashes: {},
        commandHashes: {},
        integrationBlockHashes: {}
      };

      const migrated = migrateManifest(manifest);

      expect(migrated.standards).toContain('commit-message');
      expect(migrated.standards.every(s => !s.includes('/'))).toBe(true);
    });
  });
});

describe('migrateStandardsPathsToIds', () => {
  it('should return empty array for empty input', () => {
    expect(migrateStandardsPathsToIds([])).toEqual([]);
    expect(migrateStandardsPathsToIds(null)).toEqual([]);
    expect(migrateStandardsPathsToIds(undefined)).toEqual([]);
  });

  it('should return unchanged array when all entries are already IDs', () => {
    const ids = ['commit-message', 'testing', 'anti-hallucination'];
    const result = migrateStandardsPathsToIds(ids);
    expect(result).toEqual(ids);
  });

  it('should convert ai/ path format to registry IDs', () => {
    const paths = ['ai/standards/commit-message.ai.yaml', 'ai/standards/testing.ai.yaml'];
    const result = migrateStandardsPathsToIds(paths);
    expect(result).toContain('commit-message');
    expect(result).toContain('testing');
    expect(result.every(s => !s.includes('/'))).toBe(true);
  });

  it('should convert core/ path format (human format) to registry IDs', () => {
    // Actual human source path for commit-message is core/commit-message-guide.md
    const paths = ['core/commit-message-guide.md'];
    const result = migrateStandardsPathsToIds(paths);
    expect(result).toContain('commit-message');
  });

  it('should deduplicate when ai/ and human/ paths refer to the same standard', () => {
    const paths = [
      'ai/standards/commit-message.ai.yaml',
      'core/commit-message-guide.md'
    ];
    const result = migrateStandardsPathsToIds(paths);
    expect(result.filter(s => s === 'commit-message').length).toBe(1);
  });

  it('should drop paths that match no registry standard', () => {
    const paths = ['ai/standards/nonexistent-fake.ai.yaml', 'commit-message'];
    const result = migrateStandardsPathsToIds(paths);
    expect(result).not.toContain('nonexistent-fake');
    expect(result).toContain('commit-message');
  });

  it('should handle mixed ID and path format input', () => {
    const mixed = ['commit-message', 'ai/standards/testing.ai.yaml'];
    const result = migrateStandardsPathsToIds(mixed);
    expect(result).toContain('commit-message');
    expect(result).toContain('testing');
    expect(result.every(s => !s.includes('/'))).toBe(true);
  });

  it('should return sorted results', () => {
    const paths = ['ai/standards/testing.ai.yaml', 'ai/standards/commit-message.ai.yaml'];
    const result = migrateStandardsPathsToIds(paths);
    const sorted = [...result].sort();
    expect(result).toEqual(sorted);
  });
});

describe('Manifest Query Helpers', () => {
          // XSPEC-343 R2. `names` was written by `init` and by nothing else, so it froze
  // on the day a project was set up while the shipped set kept growing. Every
  // install path now merges through this helper.
  describe('mergeInstalledNames', () => {
    const resultWith = (...perAgent) => ({
      installations: perAgent.map(installed => ({ installed }))
    });

    it('should add names installed this run to the existing list', () => {
      expect(mergeInstalledNames(['tdd-assistant'], resultWith(['bdd-assistant'])))
        .toEqual(['bdd-assistant', 'tdd-assistant']);
    });

    it('should union across agents without duplicating', () => {
      const merged = mergeInstalledNames(
        ['tdd-assistant'],
        resultWith(['tdd-assistant', 'push'], ['push', 'sweep'])
      );
      expect(merged).toEqual(['push', 'sweep', 'tdd-assistant']);
    });

    it('should never drop a name that is already recorded', () => {
      expect(mergeInstalledNames(['legacy-skill'], resultWith(['push'])))
        .toEqual(['legacy-skill', 'push']);
    });

    it('should leave the marketplace sentinel untouched', () => {
      expect(mergeInstalledNames([MARKETPLACE_NAMES_SENTINEL], resultWith(['push'])))
        .toEqual([MARKETPLACE_NAMES_SENTINEL]);
    });

    it('should tolerate a missing list and a malformed result', () => {
      expect(mergeInstalledNames(undefined, resultWith(['push']))).toEqual(['push']);
      expect(mergeInstalledNames(['push'], undefined)).toEqual(['push']);
      expect(mergeInstalledNames(['push'], {})).toEqual(['push']);
      expect(mergeInstalledNames(['push'], { installations: [null, {}] })).toEqual(['push']);
    });
  });
});
