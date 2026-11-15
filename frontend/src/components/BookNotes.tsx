import MDEditor from '@uiw/react-md-editor'
import '@uiw/react-md-editor/markdown-editor.css'
import { useRef } from 'react'
import type { NoteSection } from '../api/types'

export const NOTE_PROMPTS = ['О чём книга', 'Главный посыл', 'Основные герои'] as const

const KIND_TITLES: Record<string, string> = {
  about: 'О чём книга',
  message: 'Главный посыл',
  characters: 'Основные герои',
}

/** Merge legacy multi-section notes into one markdown document. */
export function notesToMarkdown(notes: NoteSection[]): string {
  if (!notes.length) return ''
  if (notes.length === 1 && notes[0].kind === 'free') {
    return notes[0].markdown
  }

  const parts: string[] = []
  for (const n of notes) {
    const body = n.markdown.trim()
    if (!body) continue
    const title = n.title || KIND_TITLES[n.kind] || ''
    if (title && !/^#\s/m.test(body)) {
      parts.push(`# ${title}\n\n${body}`)
    } else {
      parts.push(body)
    }
  }
  return parts.join('\n\n')
}

export function notesPayload(markdown: string) {
  return [
    {
      kind: 'free' as const,
      title: 'Заметки',
      markdown,
      sort_order: 0,
    },
  ]
}

type FieldProps = {
  value: string
  onChange: (value: string) => void
  rows?: number
  prompts?: readonly string[]
  placeholder?: string
}

/** Raw markdown editor; optional prompt chips insert `# Heading` lines. */
export function BookNotesField({
  value,
  onChange,
  rows = 14,
  prompts = NOTE_PROMPTS,
  placeholder = 'Пишите в Markdown…\n\n# Заголовок\nтекст',
}: FieldProps) {
  const ref = useRef<HTMLTextAreaElement>(null)

  function insertHeading(title: string) {
    const block = `# ${title}\n\n`
    const el = ref.current
    if (!el) {
      onChange(value.trim() ? `${value.replace(/\s*$/, '')}\n\n${block}` : block)
      return
    }

    const start = el.selectionStart
    const end = el.selectionEnd
    const before = value.slice(0, start)
    const after = value.slice(end)
    const padBefore =
      before.length === 0 || before.endsWith('\n\n')
        ? ''
        : before.endsWith('\n')
          ? '\n'
          : '\n\n'
    const next = `${before}${padBefore}${block}${after}`
    const cursor = before.length + padBefore.length + block.length
    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(cursor, cursor)
    })
  }

  return (
    <div className="space-y-3">
      {prompts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {prompts.map((title) => (
            <button
              key={title}
              type="button"
              onClick={() => insertHeading(title)}
              className="border border-dashed border-cobalt/50 px-3 py-1 text-sm font-medium text-cobalt transition hover:border-navy hover:text-navy"
            >
              {title}
            </button>
          ))}
        </div>
      )}
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        spellCheck
        placeholder={placeholder}
        className="notes-editor w-full resize-y border-2 border-gold/40 bg-paper px-3 py-3 font-mono text-sm leading-relaxed text-ink outline-none focus:border-gold"
      />
    </div>
  )
}

export function BookNotesView({
  markdown,
  empty = 'Пока нет заметок',
}: {
  markdown: string
  empty?: string
}) {
  if (!markdown.trim()) {
    return <p className="text-base italic text-navy/40">{empty}</p>
  }

  return (
    <div data-color-mode="light" className="notes-preview">
      <MDEditor.Markdown source={markdown} />
    </div>
  )
}
