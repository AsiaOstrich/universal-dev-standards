import { describe, it, expect, vi } from 'vitest';
import {
  ERROR_CODES,
  createResult,
  success,
  failure
} from '../../../src/core/errors.js';

describe('ERROR_CODES', () => {
  it('should have manifest error codes', () => {
    expect(ERROR_CODES.MANIFEST_NOT_FOUND).toBe('MANIFEST_NOT_FOUND');
    expect(ERROR_CODES.MANIFEST_INVALID).toBe('MANIFEST_INVALID');
    expect(ERROR_CODES.MANIFEST_MIGRATION_FAILED).toBe('MANIFEST_MIGRATION_FAILED');
  });

  it('should have file error codes', () => {
    expect(ERROR_CODES.FILE_NOT_FOUND).toBe('FILE_NOT_FOUND');
    expect(ERROR_CODES.FILE_COPY_FAILED).toBe('FILE_COPY_FAILED');
    expect(ERROR_CODES.DIR_CREATE_FAILED).toBe('DIR_CREATE_FAILED');
  });

  it('should have network error codes', () => {
    expect(ERROR_CODES.DOWNLOAD_FAILED).toBe('DOWNLOAD_FAILED');
    expect(ERROR_CODES.NETWORK_TIMEOUT).toBe('NETWORK_TIMEOUT');
    expect(ERROR_CODES.NETWORK_OFFLINE).toBe('NETWORK_OFFLINE');
  });

  it('should have user error codes', () => {
    expect(ERROR_CODES.USER_CANCELLED).toBe('USER_CANCELLED');
    expect(ERROR_CODES.USER_INPUT_INVALID).toBe('USER_INPUT_INVALID');
    expect(ERROR_CODES.PROJECT_NOT_INITIALIZED).toBe('PROJECT_NOT_INITIALIZED');
  });
});

describe('Result Functions', () => {
  describe('createResult', () => {
    it('should create success result with data', () => {
      const result = createResult(true, { key: 'value' });

      expect(result.success).toBe(true);
      expect(result.data).toEqual({ key: 'value' });
      expect(result.error).toBeNull();
    });

    it('should create failure result with error', () => {
      const result = createResult(false, null, 'Error message', { code: 'ERR' });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Error message');
      expect(result.details.code).toBe('ERR');
    });

    it('should not include data on success with null data', () => {
      const result = createResult(true, null);

      expect(result.success).toBe(true);
      expect('data' in result).toBe(false);
    });
  });

  describe('success', () => {
    it('should create success result', () => {
      const result = success('test data');

      expect(result.success).toBe(true);
      expect(result.data).toBe('test data');
      expect(result.error).toBeNull();
    });

    it('should create success result with details', () => {
      const result = success('data', { meta: 'info' });

      expect(result.details.meta).toBe('info');
    });

    it('should create success result without data', () => {
      const result = success();

      expect(result.success).toBe(true);
      expect('data' in result).toBe(false);
    });
  });

  describe('failure', () => {
    it('should create failure result', () => {
      const result = failure('Something went wrong');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Something went wrong');
      expect(result.details.code).toBe('OPERATION_FAILED');
    });

    it('should create failure result with custom code', () => {
      const result = failure('Error', 'CUSTOM_CODE');

      expect(result.details.code).toBe('CUSTOM_CODE');
    });

    it('should create failure result with additional details', () => {
      const result = failure('Error', 'CODE', { file: 'test.js', line: 42 });

      expect(result.details.file).toBe('test.js');
      expect(result.details.line).toBe(42);
    });
  });
});
