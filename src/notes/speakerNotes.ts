export interface SlideNotes {
  slideIndex: number
  notes: string
}

const FRONTMATTER_REGEX = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/
const SLIDE_SEPARATOR_REGEX = /\r?\n---\r?\n/
const NOTES_BLOCK_REGEX = /<!--[\s\S]*?\[notes\]([\s\S]*?)\[\/notes\][\s\S]*?-->/gi

/**
 * Extracts private `[notes]...[/notes]` blocks per slide from a Marp Markdown document.
 * Notes are indexed by 0-based slide index and are never exposed in audience slides or exports.
 */
export function extractSpeakerNotes(markdown: string): SlideNotes[] {
  const withoutFrontmatter = markdown.replace(FRONTMATTER_REGEX, '')
  const rawSlides = withoutFrontmatter.split(SLIDE_SEPARATOR_REGEX)

  return rawSlides.map((slideContent, slideIndex) => {
    const collected: string[] = []
    let match: RegExpExecArray | null

    NOTES_BLOCK_REGEX.lastIndex = 0
    while ((match = NOTES_BLOCK_REGEX.exec(slideContent)) !== null) {
      const text = match[1].trim()
      if (text) {
        collected.push(text)
      }
    }

    return {
      slideIndex,
      notes: collected.join('\n\n'),
    }
  })
}
