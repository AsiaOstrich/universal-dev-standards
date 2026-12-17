/**
 * UDS Error Handling System
 * Provides standardized error classes and utilities for the UDS CLI
 */

/**
 * Base UDS Error class
 */
export class UDSError extends Error {
  /**
   * @param {string} code - Error code (e.g., 'MANIFEST_NOT_FOUND')
   * @param {string} message - Human-readable error message
   * @param {Object} details - Additional error details
   * @param {string} category - Error category (system, user, network, etc.)
   */
  constructor(code, message, details = {}, category = 'system') {
    super(message);
    this.name = 'UDSError';
    this.code = code;
    this.details = details;
    this.category = category;
    this.timestamp = new Date().toISOString();
  }

  /**
   * Convert error to result object
   * @returns {Object} Result object with success=false
   */
  toResult() {
    return {
      success: false,
      error: this.message,
      code: this.code,
      details: this.details,
      category: this.category
    };
  }

  /**
   * Convert error to JSON
   * @returns {Object} JSON representation
   */
  toJSON() {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      details: this.details,
      category: this.category,
      timestamp: this.timestamp,
      stack: this.stack
    };
  }

  /**
   * Get user-friendly message
   * @returns {string} User-friendly error message
   */
  getUserMessage() {
    if (this.category === 'user') {
      return this.message;
    }
    return `An error occurred: ${this.message} (Code: ${this.code})`;
  }
}

/**
 * Error codes registry
 */
export const ERROR_CODES = {
  // Manifest errors
  MANIFEST_NOT_FOUND: 'MANIFEST_NOT_FOUND',
  MANIFEST_INVALID: 'MANIFEST_INVALID',
  MANIFEST_MIGRATION_FAILED: 'MANIFEST_MIGRATION_FAILED',
  MANIFEST_VERSION_MISMATCH: 'MANIFEST_VERSION_MISMATCH',
  
  // File errors
  FILE_NOT_FOUND: 'FILE_NOT_FOUND',
  FILE_NOT_ACCESSIBLE: 'FILE_NOT_ACCESSIBLE',
  FILE_COPY_FAILED: 'FILE_COPY_FAILED',
  FILE_DELETE_FAILED: 'FILE_DELETE_FAILED',
  FILE_PARSE_FAILED: 'FILE_PARSE_FAILED',
  DIR_CREATE_FAILED: 'DIR_CREATE_FAILED',
  
  // Network errors
  DOWNLOAD_FAILED: 'DOWNLOAD_FAILED',
  NETWORK_TIMEOUT: 'NETWORK_TIMEOUT',
  NETWORK_OFFLINE: 'NETWORK_OFFLINE',
  RATE_LIMITED: 'RATE_LIMITED',
  INVALID_URL: 'INVALID_URL',
  
  // Validation errors
  INVALID_INPUT: 'INVALID_INPUT',
  INVALID_CONFIG: 'INVALID_CONFIG',
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  
  // AI errors
  AI_TOOL_NOT_SUPPORTED: 'AI_TOOL_NOT_SUPPORTED',
  AI_CONFIG_INVALID: 'AI_CONFIG_INVALID',
  AI_INSTALL_FAILED: 'AI_INSTALL_FAILED',
  
  // System errors
  PROCESS_FAILED: 'PROCESS_FAILED',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  DISK_SPACE_INSUFFICIENT: 'DISK_SPACE_INSUFFICIENT',
  
  // User errors
  USER_CANCELLED: 'USER_CANCELLED',
  USER_INPUT_INVALID: 'USER_INPUT_INVALID',
  PROJECT_NOT_INITIALIZED: 'PROJECT_NOT_INITIALIZED'
};

/**
 * Create a consistent result object
 * @param {boolean} success - Whether operation succeeded
 * @param {any} data - Result data if successful
 * @param {string} error - Error message if failed
 * @param {Object} details - Additional details
 * @returns {Object} Result object
 */
export function createResult(success, data = null, error = null, details = {}) {
  const result = {
    success,
    error,
    details
  };
  
  if (success && data !== null) {
    result.data = data;
  }
  
  return result;
}

/**
 * Create success result
 * @param {any} data - Result data
 * @param {Object} details - Additional details
 * @returns {Object} Success result
 */
export function success(data = null, details = {}) {
  return createResult(true, data, null, details);
}

/**
 * Create error result
 * @param {string} error - Error message
 * @param {string} code - Error code
 * @param {Object} details - Additional details
 * @returns {Object} Error result
 */
export function failure(error, code = 'OPERATION_FAILED', details = {}) {
  return createResult(false, null, error, { code, ...details });
}

