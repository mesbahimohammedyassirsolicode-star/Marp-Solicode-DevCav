import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { isMarpDocument, parseFrontmatter, toggleMarpFrontmatter } from '../src/markdown/frontmatter';
import { renderMarpDocument, extendMarkdownIt } from '../src/markdown/marpPlugin';
import { getAvailableThemes } from '../src/themes/themeManager';
import { exportPresentation } from '../src/export/exportManager';
import { MARP_DIRECTIVE_MAP } from '../src/markdown/directives';

describe('Frontmatter detection & toggling', () => {
  it('detects marp: true front matter', () => {
    const md = '---\nmarp: true\ntheme: default\n---\n\n# Slide 1';
    expect(isMarpDocument(md)).toBe(true);
    expect(parseFrontmatter(md)?.data.theme).toBe('default');
  });

  it('returns false for normal Markdown without marp: true', () => {
    const md = '# Normal Markdown\n\nJust text.';
    expect(isMarpDocument(md)).toBe(false);
    expect(isMarpDocument('---\nmarp: false\n---\n\n# Slide')).toBe(false);
  });

  it('toggles marp front matter on and off', () => {
    const plain = '# Hello';
    const enabled = toggleMarpFrontmatter(plain);
    expect(isMarpDocument(enabled)).toBe(true);
    const disabled = toggleMarpFrontmatter(enabled);
    expect(isMarpDocument(disabled)).toBe(false);
  });
});

describe('Marp rendering & normal Markdown isolation', () => {
  it('renders multiple slides, directives, speaker notes, and local images', () => {
    const md = [
      '---',
      'marp: true',
      'theme: gaia',
      'paginate: true',
      '---',
      '',
      '# Title Slide',
      '',
      '<!-- Speaker note 1 -->',
      '',
      '---',
      '',
      '<!-- _backgroundColor: #1e293b -->',
      '## Second Slide',
      '',
      '![alt](./assets/logo.png)',
    ].join('\n');

    const result = renderMarpDocument(md, { enableHtml: false, math: 'mathjax', themes: [] }, []);
    expect(result.html).toContain('<svg');
    expect(result.html).toContain('Title Slide');
    expect(result.html).toContain('Second Slide');
    expect(result.html).toContain('./assets/logo.png');
    expect(result.css).toContain('gaia');
    expect(result.comments[0]).toContain('Speaker note 1');
  });

  it('leaves normal Markdown untouched in extendMarkdownIt', () => {
    const fakeMd = {
      render: (src: string) => `<p>${src}</p>`,
    };
    extendMarkdownIt(fakeMd);
    expect(fakeMd.render('# Normal')).toBe('<p># Normal</p>');
    const marpOut = fakeMd.render('---\nmarp: true\n---\n\n# Slide');
    expect(marpOut).toContain('data-marp-solicode="true"');
  });
});

describe('Custom themes & directives', () => {
  it('loads custom CSS theme and renders with it', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'marp-solicode-theme-'));
    const themePath = path.join(tmpDir, 'solicode.css');
    fs.writeFileSync(themePath, '/* @theme solicode-custom */\nsection { background: #111827; color: #f9fafb; }', 'utf8');

    const themes = getAvailableThemes([themePath], [tmpDir]);
    expect(themes).toContain('solicode-custom');

    const md = '---\nmarp: true\ntheme: solicode-custom\n---\n\n# Custom Theme';
    const result = renderMarpDocument(md, { enableHtml: false, math: 'mathjax', themes: [themePath] }, [tmpDir]);
    expect(result.css).toContain('#111827');

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('includes standard Marp directives in dictionary', () => {
    expect(MARP_DIRECTIVE_MAP.has('paginate')).toBe(true);
    expect(MARP_DIRECTIVE_MAP.has('backgroundColor')).toBe(true);
    expect(MARP_DIRECTIVE_MAP.has('headingDivider')).toBe(true);
  });
});

describe('Marp CLI Export', () => {
  it('exports a Marp presentation to HTML', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'marp-solicode-export-'));
    const inputPath = path.join(tmpDir, 'deck.md');
    const outputPath = path.join(tmpDir, 'deck.html');
    fs.writeFileSync(inputPath, '---\nmarp: true\n---\n\n# Export Test\n\n---\n\n## Slide 2', 'utf8');

    const res = await exportPresentation({
      inputPath,
      outputPath,
      format: 'html',
      settings: {
        enableHtml: false,
        themes: [],
        defaultTheme: 'default',
        math: 'mathjax',
        defaultExportFormat: 'html',
        chromePath: '',
      },
      baseDirs: [tmpDir],
    });

    expect(res.success).toBe(true);
    expect(fs.existsSync(outputPath)).toBe(true);
    const html = fs.readFileSync(outputPath, 'utf8');
    expect(html).toContain('Export Test');
    expect(html).toContain('Slide 2');

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
});
