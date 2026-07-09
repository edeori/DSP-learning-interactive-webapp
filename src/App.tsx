import { useMemo, useState } from 'react'
import { LessonLayout } from './lessons/LessonLayout'
import { lessons } from './lessons/lessons'
import './styles/global.css'

function App() {
  const [selectedLessonId, setSelectedLessonId] = useState(lessons[0].id)
  const [showFormula, setShowFormula] = useState(true)
  const [mode, setMode] = useState<'beginner' | 'math'>('beginner')
  const [collapsedSections, setCollapsedSections] = useState<string[]>(() => {
    const selectedSection = lessons[0].section
    const sections = Array.from(
      new Set(lessons.map((lesson) => lesson.section).filter(Boolean)),
    ) as string[]

    return sections.filter((section) => section !== selectedSection)
  })

  const selectedLesson = useMemo(
    () => lessons.find((lesson) => lesson.id === selectedLessonId) ?? lessons[0],
    [selectedLessonId],
  )

  return (
    <LessonLayout
      lessons={lessons}
      selectedLesson={selectedLesson}
      onSelectLesson={setSelectedLessonId}
      collapsedSections={collapsedSections}
      onToggleSection={(section) =>
        setCollapsedSections((current) =>
          current.includes(section)
            ? current.filter((item) => item !== section)
            : [...current, section],
        )
      }
      showFormula={showFormula}
      onToggleFormula={() => setShowFormula((value) => !value)}
      mode={mode}
      onToggleMode={() =>
        setMode((value) => (value === 'beginner' ? 'math' : 'beginner'))
      }
    />
  )
}

export default App
