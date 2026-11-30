import * as path from 'path';
import { marpCli } from '@marp-team/marp-cli';
import { ExportFormat, MarpSolicodeSettings } from '../configuration/settings';
import { resolveLocalPath, fileExists } from '../utils/paths';
import { logger } from '../utils/logger';

export interface ExportOptions {
  inputPath: string;
  outputPath: string;
  format: ExportFormat;
  settings: MarpSolicodeSettings;
  baseDirs: string[];
}

export interface ExportResult {
  success: boolean;
  outputPath: string;
  errorMessage?: string;
}

export function buildMarpCliArgs(options: ExportOptions): string[] {
  const args: string[] = [
    options.inputPath,
    '--output',
    options.outputPath,
    '--allow-local-files',
  ];

  if (options.format === 'html') {
    args.push('--html');
  } else if (options.format === 'pdf') {
    args.push('--pdf');
  } else if (options.format === 'pptx') {
    args.push('--pptx');
  } else if (options.format === 'png') {
    args.push('--images', 'png');
  } else if (options.format === 'jpeg') {
    args.push('--images', 'jpeg');
  }

  if (options.settings.enableHtml) {
    args.push('--html');
  }

  for (const themePath of options.settings.themes) {
    for (const base of options.baseDirs.length > 0 ? options.baseDirs : [path.dirname(options.inputPath)]) {
      const resolved = resolveLocalPath(themePath, base);
      if (fileExists(resolved)) {
        args.push('--theme-set', resolved);
        break;
      }
    }
  }

  return args;
}

export async function exportPresentation(options: ExportOptions): Promise<ExportResult> {
  const args = buildMarpCliArgs(options);
  logger.info(`Running Marp CLI export: ${args.join(' ')}`);

  const prevChromePath = process.env.CHROME_PATH;
  if (options.settings.chromePath) {
    process.env.CHROME_PATH = options.settings.chromePath;
  }

  try {
    const exitCode = await marpCli(args);

    if (exitCode !== 0) {
      return {
        success: false,
        outputPath: options.outputPath,
        errorMessage: `Marp CLI exited with code ${exitCode}. For PDF/PPTX/image export, ensure Chrome, Edge, or Chromium is installed (or set marp-solicode.chromePath).`,
      };
    }

    return {
      success: true,
      outputPath: options.outputPath,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    logger.error('Marp CLI export failed', err);
    return {
      success: false,
      outputPath: options.outputPath,
      errorMessage: msg.includes('browser') || msg.includes('Chrome') || msg.includes('Executable')
        ? `Browser dependency not found for ${options.format.toUpperCase()} export. Install Chrome/Edge/Chromium or configure "marp-solicode.chromePath". (${msg})`
        : `Export failed: ${msg}`,
    };
  } finally {
    if (options.settings.chromePath) {
      if (prevChromePath === undefined) {
        delete process.env.CHROME_PATH;
      } else {
        process.env.CHROME_PATH = prevChromePath;
      }
    }
  }
}
