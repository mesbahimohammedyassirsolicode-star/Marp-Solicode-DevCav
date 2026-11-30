import { Marp } from '@marp-team/marp-core'
import { extractSpeakerNotes } from './speakerNotes'

describe('Speaker Notes', () => {
  const sampleDeck = [
    '---',
    'marp: true',
    '---',
    '',
    '# Slide 1',
    '',
    'Welcome to SOLIWAYS 2027.',
    '',
    '<!--',
    '[notes]',
    'Welcome everyone.',
    'Introduce the event and explain its objectives.',
    '[/notes]',
    '-->',
    '',
    '---',
    '',
    '# Slide 2',
    '',
    'Our agenda.',
    '',
    '<!--',
    '[notes]',
    'Explain each section briefly.',
    'Mention the upcoming workshops.',
    '[/notes]',
    '-->',
    '',
    '---',
    '',
    '# Slide 3',
    '',
    'No notes here.',
  ].join('\n')

  it('extracts multiline notes per slide and handles slides without notes', () => {
    const notes = extractSpeakerNotes(sampleDeck)
    expect(notes).toHaveLength(3)
    expect(notes[0]).toEqual({
      slideIndex: 0,
      notes: 'Welcome everyone.\nIntroduce the event and explain its objectives.',
    })
    expect(notes[1]).toEqual({
      slideIndex: 1,
      notes: 'Explain each section briefly.\nMention the upcoming workshops.',
    })
    expect(notes[2]).toEqual({
      slideIndex: 2,
      notes: '',
    })
  })

  it('never exposes [notes] blocks in audience-facing Marp HTML', () => {
    const marp = new Marp({ inlineSVG: true })
    const { html } = marp.render(sampleDeck)
    expect(html).not.toContain('[notes]')
    expect(html).not.toContain('Welcome everyone.')
    expect(html).not.toContain('Explain each section briefly.')
  })
})
