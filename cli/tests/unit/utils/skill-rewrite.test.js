/**
 * Unit tests for the rewrite gate (XSPEC-500 R4, R5). The entry-point proof is
 * tests/e2e/xspec-500-skill-rewrite.test.js; these cover the parsing and the edge cases the CLI test does not
 * need to repeat. Expected values are literals written here.
 */
import { describe, it, expect } from 'vitest';
import { parseCandidate, parseMeasurements, judgeRewrite, renderOverlay, percent } from '../../../src/utils/skill-rewrite.js';
import { splitLayerFile } from '../../../src/utils/capability-layers.js';

const good = {
  tier: 'fast',
  model: 'made-up-7b',
  measured_at: '2026-12-02',
  original: 0.5,
  rewritten: 0.7,
  sections: { a: { before: 0.5, after: 0.6 } }
};

describe('parseCandidate', () => {
  it('splits on level-2 headings only and ignores headings inside a code fence', () => {
    const { sections, stray, duplicates } = parseCandidate('## one\n\ntext one\n\n```md\n## not a heading\n```\n\n### sub\n\nstill one\n\n## two\n\ntext two\n');
    expect(sections.map((s) => s.id)).toEqual(['one', 'two']);
    expect(sections[0].text).toContain('## not a heading');
    expect(sections[0].text).toContain('### sub');
    expect(stray).toBe(false);
    expect(duplicates).toEqual([]);
  });

  it('reports text before the first heading and repeated headings', () => {
    const r = parseCandidate('loose text\n\n## a\n\nx\n\n## a\n\ny\n');
    expect(r.stray).toBe(true);
    expect(r.duplicates).toEqual(['a']);
  });

  it('drops a front matter block from the candidate', () => {
    expect(parseCandidate('---\nevidence: []\n---\n## a\n\nx\n').sections.map((s) => s.id)).toEqual(['a']);
  });
});

describe('parseMeasurements', () => {
  it('accepts the documented shape, from JSON or YAML', () => {
    expect(parseMeasurements(JSON.stringify(good)).errors).toEqual([]);
    expect(parseMeasurements('tier: fast\nmodel: m\nmeasured_at: 2026-12-02\noriginal: 0.5\nrewritten: 0.7\nsections:\n  a: {before: 0.5, after: 0.6}\n').data.measuredAt).toBe('2026-12-02');
  });

  it('names every field that is wrong', () => {
    const { data, errors } = parseMeasurements(JSON.stringify({ tier: 'huge', original: 2, sections: { a: { before: 0.1 } } }));
    expect(data).toBeNull();
    expect(errors.join('\n')).toContain('"tier"');
    expect(errors.join('\n')).toContain('"model"');
    expect(errors.join('\n')).toContain('"measured_at"');
    expect(errors.join('\n')).toContain('"original"');
    expect(errors.join('\n')).toContain('"rewritten"');
    expect(errors.join('\n')).toContain('section "a"');
  });
});

describe('judgeRewrite', () => {
  const sections = [{ id: 'a', text: 'x' }];
  const m = parseMeasurements(JSON.stringify(good)).data;

  it('adopts when the whole and every section rose', () => {
    expect(judgeRewrite({ sections, measurements: m })).toEqual({ adopt: true, reasons: [] });
  });

  it('reports a measurement record that names no section of the candidate', () => {
    const withExtra = { ...m, sections: { ...m.sections, ghost: { before: 0.1, after: 0.9 } } };
    expect(judgeRewrite({ sections, measurements: withExtra }).reasons).toEqual([{ code: 'record-without-section', section: 'ghost' }]);
  });

  it('counts a gain only above --min-gain', () => {
    expect(judgeRewrite({ sections, measurements: m, minGain: 0.2 }).reasons.map((r) => r.code)).toEqual(['no-gain', 'section-no-gain']);
  });

  it('does not let float noise turn 0.6 -> 0.7 into a loss', () => {
    const tricky = { ...m, original: 0.6, rewritten: 0.7, sections: { a: { before: 0.6, after: 0.7 } } };
    expect(judgeRewrite({ sections, measurements: tricky }).adopt).toBe(true);
  });
});

describe('renderOverlay', () => {
  it('writes front matter the installer cuts off, then the sections', () => {
    const m = parseMeasurements(JSON.stringify(good)).data;
    const text = renderOverlay([{ id: 'a', text: 'do x' }], m);
    const { body, meta } = splitLayerFile(text);
    expect(body.trim()).toBe('## a\n\ndo x');
    expect(meta.evidence).toEqual([{ section: 'a', tier: 'fast', model: 'made-up-7b', before: 0.5, after: 0.6, measured_at: '2026-12-02' }]);
  });
});

describe('percent', () => {
  it('prints a score as a percentage', () => {
    expect(percent(0.85)).toBe('85%');
    expect(percent(0.9)).toBe('90%');
    expect(percent(0.855)).toBe('85.5%');
  });
});
