/** Which comments the comment rule is about. */
import { describe, it, expect } from 'vitest';
import { findComments } from '../../../src/utils/comment-rule.js';

const texts = (code, file = 'a.js') => findComments(code, file).map((c) => c.text);

describe('findComments', () => {
  it.each([
    ['one per run of lines', '// a\n// b\nx();\n// c\n', ['a', 'c']],
    ['a block comment', '/* why\n * so */\nx();\n', ['why']],
    ['a word that is also a tool', '// webpack needs this\n// types are checked later\n', ['webpack needs this']],
    ['not documentation', '/** What it does. */\n/// <reference types="node" />\n', []],
    ['not instructions to tools', '// eslint-disable-next-line\n// @ts-expect-error\n/* istanbul ignore next */\n// prettier-ignore\n// falls through\n', []],
    ['not a licence notice', '// Copyright 2026 Someone\n// All rights reserved\n/* SPDX-License-Identifier: MIT */\n', []],
    ['not a trailing comment or a URL', 'x(); // y\nconst u = "https://x";\n', []],
    ['not text in a template literal', 'const s = `\n// text\n`;\n// real\n', ['real']]
  ])('should_find_%s', (_name, code, expected) => {
    expect(texts(code)).toEqual(expected);
  });

  it('should_know_python_and_leave_other_languages_alone', () => {
    const code = '#!/usr/bin/env python\n# -*- coding: utf-8 -*-\n# why\nx = 1  # noqa\n# type: ignore\n"""\n# text\n"""\n# end\n';
    expect(texts(code, 'a.py')).toEqual(['why', 'end']);
    expect(texts('// a\n', 'a.go')).toEqual([]);
  });
});
