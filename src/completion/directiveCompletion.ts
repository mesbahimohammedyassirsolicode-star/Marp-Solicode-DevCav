import * as vscode from 'vscode';
import { MARP_DIRECTIVES, MARP_DIRECTIVE_MAP } from '../markdown/directives';
import { parseFrontmatter, isMarpDocument } from '../markdown/frontmatter';

function isInsideFrontmatter(document: vscode.TextDocument, position: vscode.Position): boolean {
  const fm = parseFrontmatter(document.getText());
  if (!fm) {
    return false;
  }
  const offset = document.offsetAt(position);
  return offset > fm.startIndex && offset < fm.endIndex;
}

function isInsideHtmlComment(document: vscode.TextDocument, position: vscode.Position): boolean {
  const line = document.lineAt(position.line).text;
  const before = line.slice(0, position.character);
  return before.includes('<!--') && !before.includes('-->');
}

export class MarpDirectiveCompletionProvider implements vscode.CompletionItemProvider {
  provideCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position
  ): vscode.CompletionItem[] | undefined {
    const inFm = isInsideFrontmatter(document, position);
    const inComment = isInsideHtmlComment(document, position);

    if (!inFm && !inComment) {
      return undefined;
    }

    if (inComment && !isMarpDocument(document.getText())) {
      return undefined;
    }

    const linePrefix = document.lineAt(position.line).text.slice(0, position.character);

    // Value completion after `directive:`
    const valueMatch = /^\s*(?:<!--\s*)?([a-zA-Z_][a-zA-Z0-9_]*)\s*:\s*([^:]*)$/.exec(linePrefix);
    if (valueMatch) {
      const directiveName = valueMatch[1].replace(/^_/, '');
      const def = MARP_DIRECTIVE_MAP.get(directiveName);
      if (def?.values) {
        return def.values.map((val) => {
          const item = new vscode.CompletionItem(val, vscode.CompletionItemKind.Value);
          item.detail = `Marp ${def.name} value`;
          return item;
        });
      }
      return undefined;
    }

    // Directive key completion
    return MARP_DIRECTIVES.filter((d) => inFm || d.scope !== 'global').map((d) => {
      const item = new vscode.CompletionItem(d.name, vscode.CompletionItemKind.Property);
      item.detail = `Marp ${d.scope} directive`;
      item.documentation = new vscode.MarkdownString(`${d.description}\n\n\`\`\`yaml\n${d.example}\n\`\`\``);
      item.insertText = new vscode.SnippetString(`${d.name}: $0`);
      return item;
    });
  }
}

export class MarpDirectiveHoverProvider implements vscode.HoverProvider {
  provideHover(
    document: vscode.TextDocument,
    position: vscode.Position
  ): vscode.Hover | undefined {
    const inFm = isInsideFrontmatter(document, position);
    const inComment = isInsideHtmlComment(document, position) && isMarpDocument(document.getText());
    if (!inFm && !inComment) {
      return undefined;
    }

    const wordRange = document.getWordRangeAtPosition(position, /[a-zA-Z_][a-zA-Z0-9_]*/);
    if (!wordRange) {
      return undefined;
    }

    const word = document.getText(wordRange).replace(/^_/, '');
    const def = MARP_DIRECTIVE_MAP.get(word);
    if (!def) {
      return undefined;
    }

    const md = new vscode.MarkdownString();
    md.appendMarkdown(`**Marp Directive \`${def.name}\`** (*${def.scope}*)\n\n`);
    md.appendMarkdown(`${def.description}\n\n`);
    md.appendCodeblock(def.example, 'yaml');
    return new vscode.Hover(md, wordRange);
  }
}
