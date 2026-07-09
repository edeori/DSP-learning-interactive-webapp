import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { glossary } from '../content/glossary'

const TOKEN_REGEX = /\{\{(term|ref):([^}|]+)(?:\|([^}]+))?\}\}/g

function GlossaryTooltip({
  anchorRect,
  definition,
}: {
  anchorRect: DOMRect
  definition: string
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
      {definition}
    </div>,
    document.body,
  )
}

function GlossaryTerm({ term, label }: { term: string; label?: string }) {
  const definition = glossary[term] ?? 'Ehhez a fogalomhoz megadasz egy magyarázatot a fogalomtárban.'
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
      {anchorRect ? <GlossaryTooltip anchorRect={anchorRect} definition={definition} /> : null}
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
      return <span key={`${part}-${index}`}>{part}</span>
    }

    if (part.kind === 'term') {
      return <GlossaryTerm key={`${part.target}-${index}`} term={part.target} label={part.label} />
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
