import * as vscode from 'vscode';
import { getSettings } from '../configuration/settings';

export async function createDocumentCommand(): Promise<void> {
  const settings = getSettings();
  const template = [
    '---',
    'marp: true',
    `theme: ${settings.defaultTheme || 'default'}`,
    'paginate: true',
    '---',
    '',
    '# Welcome to Marp Solicode DevCav',
    '',
    'Write your presentation in **Markdown**.',
    '',
    '---',
    '',
    '## Second Slide',
    '',
    '- Native VS Code preview',
    '- Live updates as you type',
    '- Export to PDF, HTML, PPTX, PNG, or JPEG',
    '',
  ].join('\n');

  const doc = await vscode.workspace.openTextDocument({
    language: 'markdown',
    content: template,
  });

  await vscode.window.showTextDocument(doc);
  await vscode.commands.executeCommand('markdown.showPreviewToSide');
}
