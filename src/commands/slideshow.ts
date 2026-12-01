import { Marp } from '@marp-team/marp-core'
import * as path from 'path'
import {
  commands,
  ConfigurationTarget,
  ExtensionContext,
  TextDocument,
  Uri,
  ViewColumn,
  Webview,
  WebviewPanel,
  window,
  workspace,
} from 'vscode'
import { extractSpeakerNotes, SlideNotes } from '../notes/speakerNotes'
import { marpCoreOptionForPreview } from '../option'
import { detectMarpDocument } from '../utils'

export const startSlideshowCommand = 'marp-solicode.startSlideshow'
export const startSlideshowWithNotesCommand =
  'marp-solicode.startSlideshowWithNotes'

let slideshowPanel: WebviewPanel | undefined
let zenModeActive = false
let prevCenterLayout: boolean | undefined
let prevShowTabs: string | undefined

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

async function enterFullscreenPresentationLayout() {
  if (!zenModeActive) {
    zenModeActive = true
    const zenConfig = workspace.getConfiguration('zenMode')
    prevCenterLayout = zenConfig.inspect<boolean>('centerLayout')?.globalValue
    prevShowTabs = zenConfig.inspect<string>('showTabs')?.globalValue
    await zenConfig.update('centerLayout', false, ConfigurationTarget.Global)
    await zenConfig.update('showTabs', 'none', ConfigurationTarget.Global)

    await commands.executeCommand('workbench.action.closeSidebar')
    await commands.executeCommand('workbench.action.closeAuxiliaryBar')
    await commands.executeCommand('workbench.action.closePanel')
    await commands.executeCommand('workbench.action.toggleZenMode')
  }
}

async function exitFullscreenPresentationLayout() {
  if (zenModeActive) {
    zenModeActive = false
    await commands.executeCommand('workbench.action.toggleZenMode')
    const zenConfig = workspace.getConfiguration('zenMode')
    await zenConfig.update(
      'centerLayout',
      prevCenterLayout,
      ConfigurationTarget.Global
    )
    await zenConfig.update('showTabs', prevShowTabs, ConfigurationTarget.Global)
  }
}

function buildSlideshowHtml(
  doc: TextDocument,
  withNotes: boolean,
  webview: Webview
): string {
  const markdown = doc.getText()
  const marp = new Marp({ inlineSVG: true })
  const { html: rawHtml, css } = marp.render(markdown)
  const docDir = path.dirname(doc.fileName)
  const html = rawHtml.replace(
    /(<img\b[^>]*?\bsrc=)(["'])([^"']+)\2/gi,
    (match, prefix, quote, src) => {
      if (/^(https?:|data:|vscode-webview-resource:)/i.test(src)) {
        return match
      }
      const resolved = path.resolve(docDir, src)
      const webviewUri = webview.asWebviewUri(Uri.file(resolved)).toString()
      return `${prefix}${quote}${webviewUri}${quote}`
    }
  )
  const notes: SlideNotes[] = withNotes ? extractSpeakerNotes(markdown) : []
  const notesJson = JSON.stringify(notes.map((n) => n.notes))

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style id="marp-css">${css}</style>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    html, body {
      width: 100vw;
      height: 100vh;
      overflow: hidden;
      background: #000000;
      display: flex;
      align-items: center;
      justify-content: center;
      user-select: none;
    }
    #slideshow-stage {
      position: relative;
      width: 100vw;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      background: #000000;
      outline: none;
    }
    .marpit {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .marpit > svg[data-marpit-svg],
    .marpit > section {
      width: min(100vw, calc(100vh * 16 / 9));
      height: min(100vh, calc(100vw * 9 / 16));
      max-width: 100vw;
      max-height: 100vh;
      box-shadow: none;
      margin: 0;
    }
    #notes-overlay {
      display: none;
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      max-width: min(80vw, 960px);
      background: rgba(15, 15, 15, 0.85);
      color: #f5f5f5;
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 8px;
      padding: 12px 18px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 16px;
      line-height: 1.45;
      white-space: pre-wrap;
      z-index: 1000;
      pointer-events: none;
    }
    #notes-overlay.visible {
      display: block;
    }
  </style>
</head>
<body>
  <div id="slideshow-stage" tabindex="-1">
    ${html}
  </div>
  ${withNotes ? '<div id="notes-overlay"></div>' : ''}
  <script>
    (function () {
      const vscode = acquireVsCodeApi();
      const slides = Array.from(
        document.querySelectorAll('.marpit > svg[data-marpit-svg], .marpit > section')
      );
      const notes = ${withNotes ? notesJson : '[]'};
      const notesOverlay = document.getElementById('notes-overlay');
      let currentIndex = 0;

      function renderSlide(index) {
        if (slides.length === 0) return;
        currentIndex = Math.max(0, Math.min(index, slides.length - 1));
        slides.forEach((slide, i) => {
          slide.style.display = i === currentIndex ? 'block' : 'none';
        });

        if (notesOverlay) {
          const noteText = (notes[currentIndex] || '').trim();
          if (noteText) {
            notesOverlay.textContent = noteText;
            notesOverlay.classList.add('visible');
          } else {
            notesOverlay.textContent = '';
            notesOverlay.classList.remove('visible');
          }
        }
      }

      window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
          e.preventDefault();
          renderSlide(currentIndex + 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault();
          renderSlide(currentIndex - 1);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          vscode.postMessage({ type: 'exit' });
        }
      }, true);

      window.addEventListener('wheel', (e) => {
        e.preventDefault();
      }, { passive: false });

      renderSlide(0);

      const stage = document.getElementById('slideshow-stage');
      function focusStage() {
        window.focus();
        if (stage) stage.focus();
      }
      focusStage();
      setTimeout(focusStage, 100);
      window.addEventListener('click', focusStage);
    })();
  </script>
</body>
</html>`
}

async function openSlideshow(withNotes: boolean) {
  const editor = window.activeTextEditor
  if (!editor || !detectMarpDocument(editor.document)) {
    window.showInformationMessage(
      'Open a Marp Markdown file to start the slideshow.'
    )
    return
  }

  const doc = editor.document

  if (slideshowPanel) {
    slideshowPanel.dispose()
  }

  await enterFullscreenPresentationLayout()

  const docDir = Uri.file(path.dirname(doc.fileName))
  const workspaceRoots =
    workspace.workspaceFolders?.map((folder) => folder.uri) ?? []

  slideshowPanel = window.createWebviewPanel(
    'marpSolicodeSlideshow',
    withNotes ? 'Slideshow (With Notes)' : 'Slideshow',
    ViewColumn.Active,
    {
      enableScripts: true,
      retainContextWhenHidden: true,
      localResourceRoots: [docDir, ...workspaceRoots],
    }
  )

  slideshowPanel.webview.html = buildSlideshowHtml(
    doc,
    withNotes,
    slideshowPanel.webview
  )
  slideshowPanel.reveal(ViewColumn.Active, false)

  slideshowPanel.webview.onDidReceiveMessage(async (msg) => {
    if (msg?.type === 'exit') {
      slideshowPanel?.dispose()
    }
  })

  slideshowPanel.onDidDispose(async () => {
    slideshowPanel = undefined
    await exitFullscreenPresentationLayout()
  })
}

export function registerSlideshow(context: ExtensionContext) {
  context.subscriptions.push(
    commands.registerCommand(startSlideshowCommand, () => openSlideshow(false)),
    commands.registerCommand(startSlideshowWithNotesCommand, () =>
      openSlideshow(true)
    )
  )
}
