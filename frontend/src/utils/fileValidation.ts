export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export function getFileExtension(filename: string): string {
  const lastDotIndex = filename.lastIndexOf(".");
  if (lastDotIndex === -1) return "";
  return filename.slice(lastDotIndex).toLowerCase();
}

export function validateFile(file: File | null): string | null {
  if (!file) return null;

  const extension = getFileExtension(file.name);

  if (![".docx", ".pdf"].includes(extension)) {
    return "Only PDF and DOCX files are supported.";
  }

  if (file.size === 0) {
    return "The file is empty.";
  }

  if (file.size > MAX_FILE_SIZE) {
    return "The file is too large. Maximum size is 10 MB.";
  }

  return null; // No errors
}

export function isSameFile(file1: File | null, file2: File | null): boolean {
  if (!file1 || !file2) return false;
  return (
    file1.name === file2.name &&
    file1.size === file2.size &&
    file1.lastModified === file2.lastModified
  );
}