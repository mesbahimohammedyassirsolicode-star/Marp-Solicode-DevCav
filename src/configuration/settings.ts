import * as vscode from 'vscode';

export type MathOption = 'mathjax' | 'katex' | 'false';
export type ExportFormat = 'pdf' | 'html' | 'pptx' | 'png' | 'jpeg';

export interface MarpSolicodeSettings {
  enableHtml: boolean;
  themes: string[];
  defaultTheme: string;
  math: MathOption;
  defaultExportFormat: ExportFormat;
  chromePath: string;
}

export const CONFIG_SECTION = 'marp-solicode';

export function getSettings(scope?: vscode.ConfigurationScope): MarpSolicodeSettings {
  const config = vscode.workspace.getConfiguration(CONFIG_SECTION, scope);
  return {
    enableHtml: config.get<boolean>('enableHtml', false),
    themes: config.get<string[]>('themes', []),
    defaultTheme: config.get<string>('defaultTheme', 'default'),
    math: config.get<MathOption>('math', 'mathjax'),
    defaultExportFormat: config.get<ExportFormat>('export.defaultFormat', 'pdf'),
    chromePath: config.get<string>('chromePath', ''),
  };
}
