import * as vscode from 'vscode';
import { extendMarkdownIt } from './markdown/marpPlugin';
import { openMarpPreview } from './markdown/preview';
import { toggleMarpCommand } from './commands/toggleMarp';
import { createDocumentCommand } from './commands/createDocument';
import { exportDeckCommand } from './commands/exportDeck';
import { selectThemeCommand } from './commands/selectTheme';
import {
  MarpDirectiveCompletionProvider,
  MarpDirectiveHoverProvider,
} from './completion/directiveCompletion';
import { registerDiagnostics } from './diagnostics/diagnosticsProvider';
import { CONFIG_SECTION } from './configuration/settings';
import { logger } from './utils/logger';

export function activate(context: vscode.ExtensionContext) {
  logger.info('Activating Marp Solicode DevCav');

  context.subscriptions.push(
    vscode.commands.registerCommand('marp-solicode.openPreview', () =>
      openMarpPreview(context)
    ),
    vscode.commands.registerCommand('marp-solicode.toggleMarp', toggleMarpCommand),
    vscode.commands.registerCommand('marp-solicode.createDocument', createDocumentCommand),
    vscode.commands.registerCommand('marp-solicode.exportDeck', exportDeckCommand),
    vscode.commands.registerCommand('marp-solicode.selectTheme', selectThemeCommand)
  );

  context.subscriptions.push(
    vscode.languages.registerCompletionItemProvider(
      { language: 'markdown' },
      new MarpDirectiveCompletionProvider(),
      ':',
      ' '
    ),
    vscode.languages.registerHoverProvider(
      { language: 'markdown' },
      new MarpDirectiveHoverProvider()
    )
  );

  registerDiagnostics(context);

  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration(CONFIG_SECTION)) {
        vscode.commands.executeCommand('markdown.preview.refresh');
      }
    })
  );

  return {
    extendMarkdownIt,
  };
}

export function deactivate(): void {
  logger.dispose();
}
