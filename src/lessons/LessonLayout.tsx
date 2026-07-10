import { useState } from 'react'
import { FormulaBox } from '../components/FormulaBox'
import { RichParagraph } from '../components/RichText'
import { TakeawayBox } from '../components/TakeawayBox'
import { lessonBlockRegistry } from '../lesson-blocks/registry'
import type { LearningMode, LessonDefinition } from '../types/dsp'

type LessonLayoutProps = {
  lessons: LessonDefinition[]
  selectedLesson: LessonDefinition
  onSelectLesson: (id: string) => void
  collapsedSections: string[]
  onToggleSection: (section: string) => void
  showFormula: boolean
  onToggleFormula: () => void
  mode: LearningMode
  onToggleMode: () => void
}

export function LessonLayout({
  lessons,
  selectedLesson,
  onSelectLesson,
  collapsedSections,
  onToggleSection,
  showFormula,
  onToggleFormula,
  mode,
  onToggleMode,
}: LessonLayoutProps) {
  const [tabletSidebarCollapsed, setTabletSidebarCollapsed] = useState(false)
  const text = mode === 'beginner' ? selectedLesson.beginnerText : selectedLesson.mathText
  const sectionGroups = lessons.reduce<Array<{ section: string; lessons: LessonDefinition[] }>>((groups, lesson) => {
    const section = lesson.section ?? 'Egyéb'
    const existing = groups[groups.length - 1]
    if (existing && existing.section === section) {
      existing.lessons.push(lesson)
      return groups
    }
    groups.push({ section, lessons: [lesson] })
    return groups
  }, [])

  return (
    <div className={tabletSidebarCollapsed ? 'app-shell is-tabletSidebarCollapsed' : 'app-shell'}>
      <aside className={tabletSidebarCollapsed ? 'sidebar is-collapsed' : 'sidebar'}>
        <div className="sidebar__header">
          {!tabletSidebarCollapsed ? (
            <div>
              <p className="eyebrow">DSP Learning Lab</p>
              <h1>Audio plugin DSP tananyag</h1>
            </div>
          ) : <div />}
          <button
            type="button"
            className="sidebar__toggle"
            onClick={() => setTabletSidebarCollapsed((value) => !value)}
            aria-label={tabletSidebarCollapsed ? 'Oldalsó menü kinyitása' : 'Oldalsó menü összecsukása'}
          >
            {tabletSidebarCollapsed ? '»' : '«'}
          </button>
        </div>
        <nav className={tabletSidebarCollapsed ? 'lesson-nav is-hidden' : 'lesson-nav'}>
          {sectionGroups.map((group) => {
            const collapsed = collapsedSections.includes(group.section)

            return (
              <div key={group.section} className="lesson-nav__group">
                <button
                  type="button"
                  className="lesson-nav__sectionToggle"
                  onClick={() => onToggleSection(group.section)}
                >
                  <span>{group.section}</span>
                  <span>{collapsed ? '+' : '-'}</span>
                </button>
                {!collapsed ? group.lessons.map((lesson) => {
                  const lessonIndex = lessons.findIndex((item) => item.id === lesson.id)
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      className={lesson.id === selectedLesson.id ? 'lesson-nav__item is-active' : 'lesson-nav__item'}
                      onClick={() => onSelectLesson(lesson.id)}
                    >
                      <span>{lessonIndex + 1}. {lesson.shortTitle}</span>
                    </button>
                  )
                }) : null}
              </div>
            )
          })}
        </nav>
      </aside>
      <main className="content">
        <header className="toolbar">
          <div>
            <p className="eyebrow">Lecke</p>
            <h2>{selectedLesson.title}</h2>
            <p className="summary">{selectedLesson.summary}</p>
          </div>
          <div className="toolbar__controls">
            <button type="button" className="toolbar__button" onClick={onToggleFormula}>
              {showFormula ? 'Képlet elrejtése' : 'Mutasd a képletet'}
            </button>
            <button type="button" className="toolbar__button" onClick={onToggleMode}>
              {mode === 'beginner' ? 'Részletes mód' : 'Áttekintő mód'}
            </button>
          </div>
        </header>
        <section className="lesson-grid">
          <div className="visual-panel">
            {selectedLesson.blocks.map((block, index) => {
              const Renderer = lessonBlockRegistry[block.type]
              return <Renderer key={`${block.type}-${index}`} block={block} showFormula={showFormula} mode={mode} onSelectLesson={onSelectLesson} />
            })}
          </div>
          <aside className="info-panel">
            <FormulaBox formula={selectedLesson.formula} visible={showFormula} />
            <div className="panel">
              <div className="panel__title">{mode === 'beginner' ? 'Magyarázat' : 'Technikai nézet'}</div>
              {text.map((paragraph) => (
                <RichParagraph key={paragraph} text={paragraph} onSelectLesson={onSelectLesson} />
              ))}
            </div>
            <TakeawayBox text={selectedLesson.takeaway} />
            {selectedLesson.sources?.length ? (
              <div className="panel">
                <div className="panel__title">Források</div>
                {selectedLesson.sources.map((source) => (
                  <p key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer" className="source-link">
                      {source.label}
                    </a>
                  </p>
                ))}
              </div>
            ) : null}
            <div className="panel">
              <div className="panel__title">Ellenőrző kérdések</div>
              {selectedLesson.quiz.map((question, index) => (
                <div key={question.prompt} className="quiz-item">
                  <strong>{index + 1}. {question.prompt}</strong>
                  <p>{question.answer}</p>
                </div>
              ))}
            </div>
          </aside>
        </section>
      </main>
    </div>
  )
}
