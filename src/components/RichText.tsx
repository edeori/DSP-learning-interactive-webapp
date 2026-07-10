import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { glossary } from '../content/glossary'

const TOKEN_REGEX = /\{\{(term|ref):([^}|]+)(?:\|([^}]+))?\}\}/g
const GLOSSARY_TERM_KEYS = Object.keys(glossary).sort((a, b) => b.length - a.length)
const GLOSSARY_TERM_MAP = new Map(GLOSSARY_TERM_KEYS.map((term) => [term.toLocaleLowerCase('hu-HU'), term]))
const ESCAPED_TERMS = GLOSSARY_TERM_KEYS.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
const AUTO_TERM_REGEX = new RegExp(`(^|[^\\p{L}\\p{N}])(${ESCAPED_TERMS.join('|')})(?=$|[^\\p{L}\\p{N}])`, 'giu')

function GlossaryTooltip({
  anchorRect,
  definition,
  lessonId,
  lessonLabel,
  onSelectLesson,
}: {
  anchorRect: DOMRect
  definition: string
  lessonId?: string
  lessonLabel?: string
  onSelectLesson: (id: string) => void
}) {
  const top = Math.max(12, anchorRect.top - 12)
  const left = Math.min(anchorRect.left, window.innerWidth - 320)

  return createPortal(
    <div
      className="glossary-tooltip"
      style={{
        top,
        left,
        transform: 'translateY(-100%)',
      }}
    >
      <div>{definition}</div>
      {lessonId ? (
        <button type="button" className="inline-ref" onMouseDown={(event) => event.preventDefault()} onClick={() => onSelectLesson(lessonId)}>
          {lessonLabel ?? 'Részletes lecke'}
        </button>
      ) : null}
    </div>,
    document.body,
  )
}

function GlossaryTerm({ term, label, onSelectLesson }: { term: string; label?: string; onSelectLesson: (id: string) => void }) {
  const entry = glossary[term]
  const definition = entry?.definition ?? 'Ehhez a fogalomhoz adj meg egy magyarázatot a fogalomtárban.'
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null)

  const updateRect = () => {
    if (triggerRef.current) {
      setAnchorRect(triggerRef.current.getBoundingClientRect())
    }
  }

  useLayoutEffect(() => {
    if (!anchorRect) return

    const handle = () => updateRect()
    window.addEventListener('scroll', handle, true)
    window.addEventListener('resize', handle)
    return () => {
      window.removeEventListener('scroll', handle, true)
      window.removeEventListener('resize', handle)
    }
  }, [anchorRect])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="glossary-term"
        onMouseEnter={updateRect}
        onMouseLeave={() => setAnchorRect(null)}
        onFocus={updateRect}
        onBlur={() => setAnchorRect(null)}
      >
        <span className="glossary-term__label">{label ?? term}</span>
      </button>
      {anchorRect ? (
        <GlossaryTooltip
          anchorRect={anchorRect}
          definition={definition}
          lessonId={entry?.lessonId}
          lessonLabel={entry?.lessonLabel}
          onSelectLesson={onSelectLesson}
        />
      ) : null}
    </>
  )
}

function LessonRef({
  lessonId,
  label,
  onSelectLesson,
}: {
  lessonId: string
  label?: string
  onSelectLesson: (id: string) => void
}) {
  return (
    <button
      type="button"
      className="inline-ref"
      onClick={() => onSelectLesson(lessonId)}
    >
      {label ?? lessonId}
    </button>
  )
}

function renderAutoGlossaryText(text: string, onSelectLesson: (id: string) => void, keyPrefix: string) {
  const parts: ReactNode[] = []
  let lastIndex = 0

  for (const match of text.matchAll(AUTO_TERM_REGEX)) {
    const index = match.index ?? 0
    const fullMatch = match[0]
    const prefix = match[1] ?? ''
    const rawTerm = match[2] ?? ''
    const canonicalTerm = GLOSSARY_TERM_MAP.get(rawTerm.toLocaleLowerCase('hu-HU'))

    if (!canonicalTerm) continue

    if (index > lastIndex) {
      parts.push(<span key={`${keyPrefix}-text-${index}`}>{text.slice(lastIndex, index)}</span>)
    }

    if (prefix) {
      parts.push(<span key={`${keyPrefix}-prefix-${index}`}>{prefix}</span>)
    }

    parts.push(
      <GlossaryTerm
        key={`${keyPrefix}-term-${index}`}
        term={canonicalTerm}
        label={rawTerm}
        onSelectLesson={onSelectLesson}
      />,
    )

    lastIndex = index + fullMatch.length
  }

  if (lastIndex < text.length) {
    parts.push(<span key={`${keyPrefix}-tail`}>{text.slice(lastIndex)}</span>)
  }

  return parts.length ? parts : [<span key={`${keyPrefix}-plain`}>{text}</span>]
}

export function renderRichText(text: string, onSelectLesson: (id: string) => void) {
  const parts: Array<string | { kind: 'term' | 'ref'; target: string; label?: string }> = []
  let lastIndex = 0

  for (const match of text.matchAll(TOKEN_REGEX)) {
    const fullMatch = match[0]
    const kind = match[1] as 'term' | 'ref'
    const target = match[2]
    const label = match[3]
    const index = match.index ?? 0

    if (index > lastIndex) {
      parts.push(text.slice(lastIndex, index))
    }

    parts.push({ kind, target, label })
    lastIndex = index + fullMatch.length
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return parts.map((part, index): ReactNode => {
    if (typeof part === 'string') {
      return <span key={`${part}-${index}`}>{renderAutoGlossaryText(part, onSelectLesson, `auto-${index}`)}</span>
    }

    if (part.kind === 'term') {
      return <GlossaryTerm key={`${part.target}-${index}`} term={part.target} label={part.label} onSelectLesson={onSelectLesson} />
    }

    return (
      <LessonRef
        key={`${part.target}-${index}`}
        lessonId={part.target}
        label={part.label}
        onSelectLesson={onSelectLesson}
      />
    )
  })
}

export function RichParagraph({
  text,
  onSelectLesson,
}: {
  text: string
  onSelectLesson: (id: string) => void
}) {
  return <p>{renderRichText(text, onSelectLesson)}</p>
}
