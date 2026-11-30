import * as vscode from 'vscode';

class Logger {
  private channel: vscode.OutputChannel | undefined;

  private getChannel(): vscode.OutputChannel {
    if (!this.channel) {
      this.channel = vscode.window.createOutputChannel('Marp Solicode DevCav');
    }
    return this.channel;
  }

  info(message: string): void {
    const timestamp = new Date().toISOString();
    this.getChannel().appendLine(`[INFO ${timestamp}] ${message}`);
  }

  warn(message: string): void {
    const timestamp = new Date().toISOString();
    this.getChannel().appendLine(`[WARN ${timestamp}] ${message}`);
  }

  error(message: string, err?: unknown): void {
    const timestamp = new Date().toISOString();
    const detail = err instanceof Error ? err.stack || err.message : err ? String(err) : '';
    this.getChannel().appendLine(`[ERROR ${timestamp}] ${message}${detail ? `\n${detail}` : ''}`);
  }

  show(): void {
    this.getChannel().show(true);
  }

  dispose(): void {
    this.channel?.dispose();
    this.channel = undefined;
  }
}

export const logger = new Logger();
