import * as vscode from 'vscode';
import * as path from 'path';
import { Marp } from '@marp-team/marp-core';
import { isMarpDocument } from './frontmatter';
import { getSettings, MarpSolicodeSettings } from '../configuration/settings';
import { loadCustomThemes } from '../themes/themeManager';
import { logger } from '../utils/logger';

export interface MarpRenderResult {
  html: string;
  css: string;
  comments: string[][];
}

export function createMarpInstance(
  settings: Pick<MarpSolicodeSettings, 'enableHtml' | 'math' | 'themes'>,
  baseDirs: string[]
): Marp {
  const marp = new Marp({
    html: settings.enableHtml,
    math: settings.math === 'false' ? false : settings.math,
    inlineSVG: true,
  });

  if (settings.themes.length > 0) {
    loadCustomThemes(marp, settings.themes, baseDirs);
  }

  return marp;
}

export function renderMarpDocument(
  markdown: string,
  settings: Pick<MarpSolicodeSettings, 'enableHtml' | 'math' | 'themes'>,
  baseDirs: string[]
): MarpRenderResult {
  const marp = createMarpInstance(settings, baseDirs);
  return marp.render(markdown);
}

interface MarkdownItLike {
  render: (src: string, env?: unknown) => string;
  parse?: (src: string, env?: unknown) => Array<{ type: string; content: string; [key: string]: unknown }>;
}

function getWorkspaceBaseDirs(): string[] {
  const dirs: string[] = [];
  if (vscode.workspace.workspaceFolders) {
    for (const folder of vscode.workspace.workspaceFolders) {
      dirs.push(folder.uri.fsPath);
    }
  }
  const activeEditor = vscode.window.activeTextEditor;
  if (activeEditor && activeEditor.document.uri.scheme === 'file') {
    dirs.unshift(path.dirname(activeEditor.document.uri.fsPath));
  }
  return dirs;
}

/**
 * Extends VS Code's built-in markdown-it instance.
 * Leaves non-Marp Markdown documents completely untouched.
 */
export function extendMarkdownIt<T extends MarkdownItLike>(md: T): T {
  const originalRender = md.render.bind(md);
  const originalParse = md.parse ? md.parse.bind(md) : undefined;

  const renderMarpHtml = (src: string): string | undefined => {
    if (!isMarpDocument(src)) {
      return undefined;
    }
    try {
      const settings = getSettings();
      const baseDirs = getWorkspaceBaseDirs();
      const { html, css } = renderMarpDocument(src, settings, baseDirs);
      return `<div class="marp-solicode-deck" data-marp-solicode="true">\n<style>${css}</style>\n${html}\n</div>`;
    } catch (err) {
      logger.error('Failed to render Marp document in preview', err);
      return undefined;
    }
  };

  md.render = (src: string, env?: unknown): string => {
    const marpHtml = renderMarpHtml(src);
    if (marpHtml !== undefined) {
      return marpHtml;
    }
    return originalRender(src, env);
  };

  if (originalParse) {
    md.parse = (src: string, env?: unknown) => {
      const marpHtml = renderMarpHtml(src);
      if (marpHtml !== undefined) {
        return [
          {
            type: 'html_block',
            tag: '',
            attrs: null,
            map: null,
            nesting: 0,
            level: 0,
            children: null,
            content: marpHtml,
            markup: '',
            info: '',
            meta: null,
            block: true,
            hidden: false,
          },
        ];
      }
      return originalParse(src, env);
    };
  }

  return md;
}
