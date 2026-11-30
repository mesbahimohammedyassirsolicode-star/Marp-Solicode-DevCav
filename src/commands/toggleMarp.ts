import * as vscode from 'vscode';
import { toggleMarpFrontmatter, isMarpDocument } from '../markdown/frontmatter';

export async function toggleMarpCommand(): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (!editor || editor.document.languageId !== 'markdown') {
    vscode.window.showWarningMessage('Open a Markdown document to toggle Marp.');
    return;
  }

  const doc = editor.document;
  const fullText = doc.getText();
  const updatedText = toggleMarpFrontmatter(fullText);

  const fullRange = new vscode.Range(
    doc.positionAt(0),
    doc.positionAt(fullText.length)
  );

  await editor.edit((editBuilder) => {
    editBuilder.replace(fullRange, updatedText);
  });

  const enabled = isMarpDocument(updatedText);
  vscode.window.setStatusBarMessage(
    `Marp Solicode: ${enabled ? 'Enabled' : 'Disabled'} for ${doc.fileName}`,
    3000
  );
}
