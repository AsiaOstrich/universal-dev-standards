/**
 * Context Chunker Utility (RLM-inspired)
 *
 * Provides intelligent chunking of code and text content for large context handling.
 * Based on RLM (Recursive Language Model) principles for optimal AI processing.
 *
 * Key features:
 * - Semantic-aware chunking (preserves code structure)
 * - Configurable overlap for context continuity
 * - Metadata generation for chunk tracking
 *
 * @version 1.0.0
 */

/**
 * Token estimation ratio (characters to tokens)
 * Average ratio for code is ~4 characters per token
 */
const CHARS_PER_TOKEN = 4;

/**
 * Estimate token count for a string
 * @param {string} text - Text to estimate
 * @returns {number} Estimated token count
 */
export function estimateTokens(text) {
  if (!text || typeof text !== 'string') {
    return 0;
  }
  return Math.ceil(text.length / CHARS_PER_TOKEN);
}

export default {
  estimateTokens,
};
