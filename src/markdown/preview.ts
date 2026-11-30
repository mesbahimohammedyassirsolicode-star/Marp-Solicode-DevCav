import * as vscode from 'vscode';
import * as path from 'path';
import { renderMarpDocument } from './marpPlugin';
import { getSettings } from '../configuration/settings';
import { isMarpDocument } from './frontmatter';

let currentPanel: vscode.WebviewPanel | undefined;

function getBaseDirs(doc: vscode.TextDocument): string[] {
  const dirs: string[] = [];
  if (doc.uri.scheme === 'file') {
    dirs.push(path.dirname(doc.uri.fsPath));
  }
  if (vscode.workspace.workspaceFolders) {
    for (const f of vscode.workspace.workspaceFolders) {
      dirs.push(f.uri.fsPath);
    }
  }
  return dirs;
}

function buildHtml(doc: vscode.TextDocument, webview: vscode.Webview): string {
  const text = doc.getText();
  if (!isMarpDocument(text)) {
    return `<!DOCTYPE html><html><body style="font-family:sans-serif;padding:2rem;">
      <h2>Marp is not enabled for this document</h2>
      <p>Add <code>marp: true</code> to your YAML front matter or click <strong>Toggle Marp</strong>.</p>
    </body></html>`;
  }

  const settings = getSettings(doc.uri);
  const baseDirs = getBaseDirs(doc);
  const { html, css } = renderMarpDocument(text, settings, baseDirs);

  // Rewrite relative image src attributes to webview URIs
  const docDir = doc.uri.scheme === 'file' ? path.dirname(doc.uri.fsPath) : undefined;
  const resolvedHtml = docDir
    ? html.replace(/(<img[^>]+src=["'])([^"']+)(["'])/gi, (match, prefix, src, suffix) => {
        if (/^(https?:|data:|vscode-webview-resource:)/i.test(src)) {
          return match;
        }
        const absPath = path.resolve(docDir, src);
        const uri = webview.asWebviewUri(vscode.Uri.file(absPath));
        return `${prefix}${uri.toString()}${suffix}`;
      })
    : html;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    body {
      margin: 0;
      padding: 24px 16px;
      background: #1e1e1e;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }
    div.marpit > svg {
      max-width: 100%;
      width: 960px;
      height: auto;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
      border-radius: 4px;
      margin-bottom: 20px;
      display: block;
    }
  </style>
  <style>${css}</style>
</head>
<body>
  ${resolvedHtml}
</body>
</html>`;
}

export function openMarpPreview(context: vscode.ExtensionContext): void {
  const editor = vscode.window.activeTextEditor;
  if (!editor || editor.document.languageId !== 'markdown') {
    vscode.window.showWarningMessage('Open a Markdown document to preview.');
    return;
  }

  const doc = editor.document;

  if (currentPanel) {
    currentPanel.reveal(vscode.ViewColumn.Beside);
    currentPanel.webview.html = buildHtml(doc, currentPanel.webview);
    return;
  }

  const localResourceRoots: vscode.Uri[] = [];
  if (vscode.workspace.workspaceFolders) {
    for (const f of vscode.workspace.workspaceFolders) {
      localResourceRoots.push(f.uri);
    }
  }
  if (doc.uri.scheme === 'file') {
    localResourceRoots.push(vscode.Uri.file(path.dirname(doc.uri.fsPath)));
  }

  currentPanel = vscode.window.createWebviewPanel(
    'marpSolicodePreview',
    `Marp Preview: ${path.basename(doc.fileName)}`,
    vscode.ViewColumn.Beside,
    {
      enableScripts: false,
      localResourceRoots,
    }
  );

  currentPanel.webview.html = buildHtml(doc, currentPanel.webview);

  const changeSub = vscode.workspace.onDidChangeTextDocument((e) => {
    if (currentPanel && e.document.uri.toString() === doc.uri.toString()) {
      currentPanel.webview.html = buildHtml(e.document, currentPanel.webview);
    }
  });

  currentPanel.onDidDispose(
    () => {
      currentPanel = undefined;
      changeSub.dispose();
    },
    null,
    context.subscriptions
  );
}
