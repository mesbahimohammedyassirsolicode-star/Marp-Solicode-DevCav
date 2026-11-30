import * as fs from 'fs';
import * as path from 'path';
import type { Marp } from '@marp-team/marp-core';
import { resolveLocalPath, fileExists } from '../utils/paths';
import { logger } from '../utils/logger';

export const BUILTIN_THEMES = ['default', 'gaia', 'uncover'] as const;

export interface LoadedTheme {
  name: string;
  css: string;
  filePath: string;
}

/**
 * Loads custom CSS themes from configured file paths and registers them on a Marp instance.
 */
export function loadCustomThemes(
  marp: Marp,
  themePaths: string[],
  baseDirs: string[]
): LoadedTheme[] {
  const loaded: LoadedTheme[] = [];

  for (const rawPath of themePaths) {
    if (!rawPath || typeof rawPath !== 'string') {
      continue;
    }

    let resolved: string | undefined;
    if (path.isAbsolute(rawPath)) {
      if (fileExists(rawPath)) {
        resolved = rawPath;
      }
    } else {
      for (const base of baseDirs) {
        const candidate = resolveLocalPath(rawPath, base);
        if (fileExists(candidate)) {
          resolved = candidate;
          break;
        }
      }
    }

    if (!resolved) {
      logger.warn(`Custom theme file not found: ${rawPath}`);
      continue;
    }

    try {
      const css = fs.readFileSync(resolved, 'utf8');
      const theme = marp.themeSet.add(css);
      loaded.push({
        name: theme.name,
        css,
        filePath: resolved,
      });
    } catch (err) {
      logger.error(`Failed to load custom theme "${resolved}"`, err);
    }
  }

  return loaded;
}

/**
 * Returns all available theme names (built-in + custom).
 */
export function getAvailableThemes(
  themePaths: string[],
  baseDirs: string[]
): string[] {
  const names = new Set<string>(BUILTIN_THEMES);
  for (const rawPath of themePaths) {
    for (const base of baseDirs.length > 0 ? baseDirs : [process.cwd()]) {
      const candidate = resolveLocalPath(rawPath, base);
      if (fileExists(candidate)) {
        try {
          const css = fs.readFileSync(candidate, 'utf8');
          const match = /@theme\s+([^\s*;]+)/.exec(css);
          if (match?.[1]) {
            names.add(match[1].trim());
          }
        } catch {
          // Ignore unreadable theme
        }
        break;
      }
    }
  }
  return Array.from(names);
}
