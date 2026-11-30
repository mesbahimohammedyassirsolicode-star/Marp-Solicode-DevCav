import {
  commands,
  ExtensionContext,
  TextDocument,
  ViewColumn,
  WebviewPanel,
  window,
  workspace,
} from 'vscode'
import * as path from 'path'
import { extractSpeakerNotes, SlideNotes } from '../notes/speakerNotes'

export const command = 'marp-solicode.presenterMode'

let presenterPanel: WebviewPanel | undefined

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildPresenterHtml(
  doc: TextDocument,
  slides: SlideNotes[],
  activeIndex: number
): string {
  const total = Math.max(slides.length, 1)
  const clamped = Math.max(0, Math.min(activeIndex, total - 1))
  const current = slides[clamped] ?? { slideIndex: clamped, notes: '' }
  const notesHtml = current.notes
    ? `<pre class="notes-text">${escapeHtml(current.notes)}</pre>`
    : `<p class="empty-state">No speaker notes for this slide.</p>`

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body {
      font-family: var(--vscode-font-family, sans-serif);
      color: var(--vscode-editor-foreground);
      background: var(--vscode-editor-background);
      margin: 0;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--vscode-panel-border, #333);
      padding-bottom: 12px;
    }
    .nav {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    button {
      background: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      border: none;
      padding: 6px 12px;
      border-radius: 4px;
      cursor: pointer;
    }
    button:disabled {
      opacity: 0.45;
      cursor: default;
    }
    .notes-panel {
      background: var(--vscode-sideBar-background, rgba(127,127,127,0.08));
      border: 1px solid var(--vscode-panel-border, #333);
      border-radius: 6px;
      padding: 16px;
      min-height: 160px;
    }
    .notes-text {
      white-space: pre-wrap;
      font-family: inherit;
      font-size: 1.05rem;
      line-height: 1.55;
      margin: 0;
    }
    .empty-state {
      opacity: 0.65;
      font-style: italic;
      margin: 0;
    }
  </style>
</head>
<body>
  <div class="header">
    <strong>Presenter Mode — ${escapeHtml(path.basename(doc.fileName))}</strong>
    <div class="nav">
      <button id="prev" ${clamped <= 0 ? 'disabled' : ''}>Previous</button>
      <span>Slide ${clamped + 1} / ${total}</span>
      <button id="next" ${clamped >= total - 1 ? 'disabled' : ''}>Next</button>
    </div>
  </div>
  <div class="notes-panel">
    <h3>Speaker Notes</h3>
    ${notesHtml}
  </div>
  <script>
    const vscode = acquireVsCodeApi();
    document.getElementById('prev').addEventListener('click', () => vscode.postMessage({ type: 'prev' }));
    document.getElementById('next').addEventListener('click', () => vscode.postMessage({ type: 'next' }));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') vscode.postMessage({ type: 'prev' });
      if (e.key === 'ArrowRight') vscode.postMessage({ type: 'next' });
    });
  </script>
</body>
</html>`
}

export function registerPresenterMode(context: ExtensionContext) {
  let activeSlideIndex = 0
  let currentDocUri: string | undefined

  const refresh = (doc: TextDocument) => {
    if (!presenterPanel) return
    const slides = extractSpeakerNotes(doc.getText())
    presenterPanel.webview.html = buildPresenterHtml(doc, slides, activeSlideIndex)
  }

  context.subscriptions.push(
    commands.registerCommand(command, () => {
      const editor = window.activeTextEditor
      if (!editor || editor.document.languageId !== 'markdown') {
        window.showWarningMessage('Open a Markdown presentation to start Presenter Mode.')
        return
      }

      const doc = editor.document
      currentDocUri = doc.uri.toString()

      if (presenterPanel) {
        presenterPanel.reveal(ViewColumn.Beside)
        refresh(doc)
        return
      }

      presenterPanel = window.createWebviewPanel(
        'marpSolicodePresenter',
        `Presenter Mode: ${path.basename(doc.fileName)}`,
        ViewColumn.Beside,
        { enableScripts: true }
      )

      refresh(doc)

      const msgSub = presenterPanel.webview.onDidReceiveMessage((msg) => {
        const targetDoc = workspace.textDocuments.find(
          (d) => d.uri.toString() === currentDocUri
        )
        if (!targetDoc) return
        const total = extractSpeakerNotes(targetDoc.getText()).length
        if (msg.type === 'prev' && activeSlideIndex > 0) {
          activeSlideIndex -= 1
          refresh(targetDoc)
        } else if (msg.type === 'next' && activeSlideIndex < total - 1) {
          activeSlideIndex += 1
          refresh(targetDoc)
        }
      })

      const changeSub = workspace.onDidChangeTextDocument((e) => {
        if (e.document.uri.toString() === currentDocUri) {
          refresh(e.document)
        }
      })

      presenterPanel.onDidDispose(
        () => {
          presenterPanel = undefined
          msgSub.dispose()
          changeSub.dispose()
        },
        null,
        context.subscriptions
      )
    })
  )
}
