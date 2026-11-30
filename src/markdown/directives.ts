export interface DirectiveDefinition {
  name: string;
  scope: 'global' | 'local' | 'both';
  description: string;
  values?: string[];
  example: string;
}

export const MARP_DIRECTIVES: DirectiveDefinition[] = [
  {
    name: 'marp',
    scope: 'global',
    description: 'Enable or disable Marp slide rendering for this Markdown document.',
    values: ['true', 'false'],
    example: 'marp: true',
  },
  {
    name: 'theme',
    scope: 'global',
    description: 'Select the Marp theme for the presentation (built-in: default, gaia, uncover, or a custom theme name).',
    values: ['default', 'gaia', 'uncover'],
    example: 'theme: default',
  },
  {
    name: 'style',
    scope: 'global',
    description: 'Inline CSS rules to customize the presentation styling.',
    example: 'style: |\n  section { background-color: #f8fafc; }',
  },
  {
    name: 'size',
    scope: 'global',
    description: 'Slide aspect ratio / size preset (e.g. 16:9, 4:3).',
    values: ['16:9', '4:3'],
    example: 'size: 16:9',
  },
  {
    name: 'headingDivider',
    scope: 'global',
    description: 'Automatically split slides at headings of the specified level (1-6) or higher.',
    values: ['1', '2', '3', '4', '5', '6'],
    example: 'headingDivider: 2',
  },
  {
    name: 'math',
    scope: 'global',
    description: 'Choose math typesetting engine (mathjax, katex, or false).',
    values: ['mathjax', 'katex', 'false'],
    example: 'math: mathjax',
  },
  {
    name: 'title',
    scope: 'global',
    description: 'Document title metadata for exported HTML/PDF.',
    example: 'title: My Presentation',
  },
  {
    name: 'author',
    scope: 'global',
    description: 'Author metadata for exported HTML/PDF.',
    example: 'author: SOLICODE',
  },
  {
    name: 'description',
    scope: 'global',
    description: 'Description metadata for exported HTML/PDF.',
    example: 'description: Technical overview',
  },
  {
    name: 'keywords',
    scope: 'global',
    description: 'Keywords metadata for exported HTML/PDF.',
    example: 'keywords: marp, slides, solicode',
  },
  {
    name: 'url',
    scope: 'global',
    description: 'Canonical URL metadata for exported HTML.',
    example: 'url: https://example.com/slides',
  },
  {
    name: 'image',
    scope: 'global',
    description: 'Open Graph image URL for exported HTML.',
    example: 'image: https://example.com/cover.png',
  },
  {
    name: 'paginate',
    scope: 'local',
    description: 'Show page numbers on slides.',
    values: ['true', 'false'],
    example: 'paginate: true',
  },
  {
    name: 'header',
    scope: 'local',
    description: 'Header text or Markdown displayed at the top of slides.',
    example: 'header: "SOLICODE DevCav"',
  },
  {
    name: 'footer',
    scope: 'local',
    description: 'Footer text or Markdown displayed at the bottom of slides.',
    example: 'footer: "© 2026 SOLICODE"',
  },
  {
    name: 'class',
    scope: 'local',
    description: 'CSS class(es) applied to the slide `<section>` element (e.g. lead, invert).',
    values: ['lead', 'invert'],
    example: 'class: lead',
  },
  {
    name: 'backgroundColor',
    scope: 'local',
    description: 'Background color of the slide (any valid CSS color).',
    example: 'backgroundColor: "#0f172a"',
  },
  {
    name: 'backgroundImage',
    scope: 'local',
    description: 'Background image CSS value (e.g. url("./bg.png") or gradient).',
    example: 'backgroundImage: url("./assets/bg.png")',
  },
  {
    name: 'backgroundPosition',
    scope: 'local',
    description: 'CSS background-position for the slide background image.',
    example: 'backgroundPosition: center',
  },
  {
    name: 'backgroundRepeat',
    scope: 'local',
    description: 'CSS background-repeat for the slide background image.',
    values: ['no-repeat', 'repeat', 'repeat-x', 'repeat-y'],
    example: 'backgroundRepeat: no-repeat',
  },
  {
    name: 'backgroundSize',
    scope: 'local',
    description: 'CSS background-size for the slide background image.',
    values: ['cover', 'contain', 'auto'],
    example: 'backgroundSize: cover',
  },
  {
    name: 'color',
    scope: 'local',
    description: 'Text color of the slide (any valid CSS color).',
    example: 'color: "#ffffff"',
  },
  {
    name: 'transition',
    scope: 'local',
    description: 'Slide transition effect (e.g. fade, slide, none).',
    example: 'transition: fade',
  },
];

export const MARP_DIRECTIVE_MAP = new Map<string, DirectiveDefinition>(
  MARP_DIRECTIVES.map((d) => [d.name, d])
);
