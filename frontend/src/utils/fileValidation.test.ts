import { describe, it, expect } from 'vitest';
import { validateFile, isSameFile, MAX_FILE_SIZE } from './fileValidation';

describe('validateFile', () => {
  it('accepts valid lowercase and uppercase DOCX and PDF files', () => {
    const validFiles = [
      new File(['content'], 'contract.pdf', { type: 'application/pdf' }),
      new File(['content'], 'contract.PDF', { type: 'application/pdf' }),
      new File(['content'], 'contract.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }),
      new File(['content'], 'contract.DOCX', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }),
    ];

    validFiles.forEach((file) => {
      expect(validateFile(file)).toBeNull();
    });
  });

  it('rejects files with unsupported extensions', () => {
    const invalidFiles = [
      new File(['content'], 'contract.txt', { type: 'text/plain' }),
      new File(['content'], 'image.png', { type: 'image/png' }),
      new File(['content'], 'script.exe', { type: 'application/x-msdownload' }),
    ];

    invalidFiles.forEach((file) => {
      expect(validateFile(file)).toBe('Only PDF and DOCX files are supported.');
    });
  });

  it('rejects files with missing extensions', () => {
    const file = new File(['content'], 'contract', { type: 'application/octet-stream' });
    expect(validateFile(file)).toBe('Only PDF and DOCX files are supported.');
  });

  it('rejects empty files', () => {
    const emptyFile = new File([], 'contract.pdf', { type: 'application/pdf' });
    expect(validateFile(emptyFile)).toBe('The file is empty.');
  });

  it('accepts files exactly at the 10 MB limit', () => {
    const exactLimitFile = new File(['a'.repeat(MAX_FILE_SIZE)], 'contract.pdf', { type: 'application/pdf' });
    expect(validateFile(exactLimitFile)).toBeNull();
  });

  it('rejects files exceeding the 10 MB limit', () => {
    const overLimitFile = new File(['a'.repeat(MAX_FILE_SIZE + 1)], 'contract.pdf', { type: 'application/pdf' });
    expect(validateFile(overLimitFile)).toBe('The file is too large. Maximum size is 10 MB.');
  });

  it('returns null when passed null', () => {
    expect(validateFile(null)).toBeNull();
  });
});

describe('isSameFile', () => {
  it('returns true when name, size, and lastModified match', () => {
    const file1 = new File(['content'], 'contract.pdf', { type: 'application/pdf', lastModified: 1000 });
    const file2 = new File(['content'], 'contract.pdf', { type: 'application/pdf', lastModified: 1000 });
    expect(isSameFile(file1, file2)).toBe(true);
  });

  it('returns false when any property differs or when either file is null', () => {
    const file1 = new File(['content A'], 'contract.pdf', { type: 'application/pdf', lastModified: 1000 });
    const file2 = new File(['different content'], 'contract.pdf', { type: 'application/pdf', lastModified: 1000 });
    const file3 = new File(['content A'], 'revised.pdf', { type: 'application/pdf', lastModified: 1000 });
    const file4 = new File(['content A'], 'contract.pdf', { type: 'application/pdf', lastModified: 2000 });

    expect(isSameFile(file1, file2)).toBe(false);
    expect(isSameFile(file1, file3)).toBe(false);
    expect(isSameFile(file1, file4)).toBe(false);
    expect(isSameFile(file1, null)).toBe(false);
    expect(isSameFile(null, file1)).toBe(false);
  });
});
