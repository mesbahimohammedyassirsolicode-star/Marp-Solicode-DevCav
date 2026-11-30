import * as vscode from 'vscode';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { getSettings } from '../configuration/settings';
import { getAvailableThemes } from '../themes/themeManager';
import { parseFrontmatter } from '../markdown/frontmatter';

export async function selectThemeCommand(): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (!editor || editor.document.languageId !== 'markdown') {
    vscode.window.showWarningMessage('Open a Markdown document to select a Marp theme.');
    return;
  }

  const settings = getSettings(editor.document.uri);
  const baseDirs: string[] = [];
  if (editor.document.uri.scheme === 'file') {
    baseDirs.push(path.dirname(editor.document.uri.fsPath));
  }
  if (vscode.workspace.workspaceFolders) {
    for (const f of vscode.workspace.workspaceFolders) {
      baseDirs.push(f.uri.fsPath);
    }
  }

  const themes = getAvailableThemes(settings.themes, baseDirs);
  const selected = await vscode.window.showQuickPick(themes, {
    placeHolder: 'Select a Marp theme for this presentation',
  });

  if (!selected) {
    return;
  }

  const doc = editor.document;
  const text = doc.getText();
  const fm = parseFrontmatter(text);
  const eol = text.includes('\r\n') ? '\r\n' : '\n';

  let updatedText: string;
  if (!fm) {
    updatedText = `---${eol}marp: true${eol}theme: ${selected}${eol}---${eol}${eol}${text}`;
  } else {
    const updatedData = { ...fm.data, marp: true, theme: selected };
    const dumped = yaml.dump(updatedData, { lineWidth: -1 }).trimEnd();
    updatedText = `---${eol}${dumped}${eol}---${eol}${text.slice(fm.endIndex)}`;
  }

  const fullRange = new vscode.Range(doc.positionAt(0), doc.positionAt(text.length));
  await editor.edit((editBuilder) => {
    editBuilder.replace(fullRange, updatedText);
  });
}
