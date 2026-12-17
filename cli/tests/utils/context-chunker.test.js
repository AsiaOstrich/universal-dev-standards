import { describe, it, expect } from 'vitest';
import {
  estimateTokens
} from '../../src/utils/context-chunker.js';

describe('Context Chunker', () => {
    describe('estimateTokens', () => {
    it('should estimate tokens for a simple string', () => {
      // 4 characters per token, "hello" = 5 chars = 2 tokens (ceil)
      expect(estimateTokens('hello')).toBe(2);
    });

    it('should estimate tokens for longer text', () => {
      // 100 characters = 25 tokens
      const text = 'a'.repeat(100);
      expect(estimateTokens(text)).toBe(25);
    });

    it('should handle empty string', () => {
      expect(estimateTokens('')).toBe(0);
    });

    it('should handle null/undefined', () => {
      expect(estimateTokens(null)).toBe(0);
      expect(estimateTokens(undefined)).toBe(0);
    });

    it('should handle non-string input', () => {
      expect(estimateTokens(123)).toBe(0);
      expect(estimateTokens({})).toBe(0);
    });
  });

                });
