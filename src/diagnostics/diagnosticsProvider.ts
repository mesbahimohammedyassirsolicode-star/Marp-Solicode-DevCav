import * as vscode from 'vscode';
import { parseFrontmatter, isMarpDocument } from '../markdown/frontmatter';
import { MARP_DIRECTIVE_MAP } from '../markdown/directives';

export function validateMarpDocument(document: vscode.TextDocument): vscode.Diagnostic[] {
  if (document.languageId !== 'markdown') {
    return [];
  }

  const text = document.getText();
  if (!isMarpDocument(text)) {
    return [];
  }

  const fm = parseFrontmatter(text);
  if (!fm) {
    return [];
  }

  const diagnostics: vscode.Diagnostic[] = [];
  const lines = fm.raw.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = /^([a-zA-Z_][a-zA-Z0-9_]*)\s*:\s*(.*)$/.exec(line.trim());
    if (!match) {
      continue;
    }

    const rawKey = match[1];
    const key = rawKey.replace(/^_/, '');
    const val = match[2].trim();
    const lineNum = i + 1; // +1 for opening ---

    const def = MARP_DIRECTIVE_MAP.get(key);
    if (!def) {
      const range = new vscode.Range(lineNum, 0, lineNum, line.length);
      const diag = new vscode.Diagnostic(
        range,
        `Unknown Marp directive "${rawKey}".`,
        vscode.DiagnosticSeverity.Warning
      );
      diag.source = 'Marp Solicode';
      diagnostics.push(diag);
      continue;
    }

    if (key === 'headingDivider') {
      const num = Number(val);
      if (val && (Number.isNaN(num) || num < 1 || num > 6)) {
        const range = new vscode.Range(lineNum, 0, lineNum, line.length);
        const diag = new vscode.Diagnostic(
          range,
          `Invalid headingDivider value "${val}". Expected a number between 1 and 6.`,
          vscode.DiagnosticSeverity.Error
        );
        diag.source = 'Marp Solicode';
        diagnostics.push(diag);
      }
    }
  }

  return diagnostics;
}

export function registerDiagnostics(context: vscode.ExtensionContext): void {
  const collection = vscode.languages.createDiagnosticCollection('marp-solicode');
  context.subscriptions.push(collection);

  const update = (doc: vscode.TextDocument) => {
    if (doc.languageId === 'markdown') {
      collection.set(doc.uri, validateMarpDocument(doc));
    }
  };

  if (vscode.window.activeTextEditor) {
    update(vscode.window.activeTextEditor.document);
  }

  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(update),
    vscode.workspace.onDidChangeTextDocument((e) => update(e.document)),
    vscode.workspace.onDidCloseTextDocument((doc) => collection.delete(doc.uri))
  );
}
