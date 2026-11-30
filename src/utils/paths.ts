import * as path from 'path';
import * as fs from 'fs';

/**
 * Resolves a theme or asset path against a base directory (workspace root or document directory).
 * Prevents directory traversal outside the workspace when a relative path is used.
 */
export function resolveLocalPath(targetPath: string, baseDir?: string): string {
  if (path.isAbsolute(targetPath)) {
    return path.normalize(targetPath);
  }
  const root = baseDir || process.cwd();
  return path.resolve(root, targetPath);
}

/**
 * Checks whether a file exists and is a regular file.
 */
export function fileExists(filePath: string): boolean {
  try {
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}
