import * as vscode from 'vscode';
import * as path from 'path';
import { getSettings, ExportFormat } from '../configuration/settings';
import { exportPresentation } from '../export/exportManager';
import { isMarpDocument } from '../markdown/frontmatter';

const FORMAT_ITEMS: Array<{ label: string; format: ExportFormat; description: string }> = [
  { label: 'PDF', format: 'pdf', description: 'Export slides as a PDF document' },
  { label: 'HTML', format: 'html', description: 'Export self-contained HTML presentation' },
  { label: 'PPTX', format: 'pptx', description: 'Export PowerPoint presentation' },
  { label: 'PNG', format: 'png', description: 'Export slides as PNG images' },
  { label: 'JPEG', format: 'jpeg', description: 'Export slides as JPEG images' },
];

export async function exportDeckCommand(): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (!editor || editor.document.languageId !== 'markdown') {
    vscode.window.showWarningMessage('Open a Markdown document to export.');
    return;
  }

  const doc = editor.document;
  if (doc.isUntitled) {
    vscode.window.showWarningMessage('Please save the Markdown file before exporting.');
    return;
  }

  if (!isMarpDocument(doc.getText())) {
    const choice = await vscode.window.showWarningMessage(
      'This document does not have "marp: true" in its front matter. Export anyway?',
      'Export Anyway',
      'Cancel'
    );
    if (choice !== 'Export Anyway') {
      return;
    }
  }

  if (doc.isDirty) {
    await doc.save();
  }

  const picked = await vscode.window.showQuickPick(FORMAT_ITEMS, {
    placeHolder: 'Select export format',
  });
  if (!picked) {
    return;
  }

  const inputPath = doc.uri.fsPath;
  const parsed = path.parse(inputPath);
  const defaultUri = vscode.Uri.file(path.join(parsed.dir, `${parsed.name}.${picked.format}`));

  const targetUri = await vscode.window.showSaveDialog({
    defaultUri,
    filters: { [picked.label]: [picked.format] },
    saveLabel: `Export ${picked.label}`,
  });

  if (!targetUri) {
    return;
  }

  const settings = getSettings(doc.uri);
  const baseDirs: string[] = [path.dirname(inputPath)];
  if (vscode.workspace.workspaceFolders) {
    for (const f of vscode.workspace.workspaceFolders) {
      baseDirs.push(f.uri.fsPath);
    }
  }

  const result = await vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: `Marp Solicode: Exporting to ${picked.label}...`,
      cancellable: false,
    },
    () =>
      exportPresentation({
        inputPath,
        outputPath: targetUri.fsPath,
        format: picked.format,
        settings,
        baseDirs,
      })
  );

  if (result.success) {
    const action = await vscode.window.showInformationMessage(
      `Exported presentation to ${path.basename(result.outputPath)}`,
      'Open File'
    );
    if (action === 'Open File') {
      await vscode.env.openExternal(vscode.Uri.file(result.outputPath));
    }
  } else {
    vscode.window.showErrorMessage(result.errorMessage || 'Export failed.');
  }
}
