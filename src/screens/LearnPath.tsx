import { useMemo, useState } from 'react'
import type { Course, Progress } from '../types'
import { nextLessonId, unitProgress } from '../lib/course'
import { IconLock, IconStar } from '../components/Icons'
import { Mascot } from '../components/Mascot'

type Props = {
  course: Course
  progress: Progress
  onStart: (lessonId: string) => void
}

export function LearnPath({ course, progress, onStart }: Props) {
  const currentId = nextLessonId(course, progress.completedLessons)
  const currentLesson = currentId ? course.lessonMap[currentId] : course.lessons[course.lessons.length - 1]
  const currentUnit = currentLesson ? course.unitMap[currentLesson.unitId] : course.units[0]
  const [section, setSection] = useState(currentUnit?.section ?? course.sections[0])

  const units = useMemo(
    () => course.units.filter((unit) => unit.section === section),
    [course.units, section],
  )
  const letters = useMemo(() => {
    const order = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'.split('')
    return [...course.sections].sort((a, b) => order.indexOf(a) - order.indexOf(b))
  }, [course.sections])

  const completedCount = progress.completedLessons.length
  const total = course.lessons.length

  return (
    <div className="learn-path">
      <div className="path-hero">
        <div>
          <p className="eyebrow">Sözlük yolu</p>
          <h1>{section} harfi</h1>
          <p>
            {completedCount} / {total} ders tamamlandı
          </p>
        </div>
        <Mascot mood="happy" size={92} />
      </div>

      <div className="letter-row">
        {letters.map((letter) => (
          <button
            key={letter}
            type="button"
            className={letter === section ? 'letter-chip active' : 'letter-chip'}
            onClick={() => setSection(letter)}
          >
            {letter}
          </button>
        ))}
      </div>

      {units.map((unit) => {
        const ratio = unitProgress(unit, progress.completedLessons)
        return (
          <section key={unit.id} className="unit-block">
            <div className="unit-banner">
              <div>
                <strong>{unit.title}</strong>
                <span>{Math.round(ratio * 100)}% tamam</span>
              </div>
              <div className="unit-meter">
                <i style={{ width: `${ratio * 100}%` }} />
              </div>
            </div>
            <div className="node-col">
              {unit.lessonIds.map((lessonId, idx) => {
                const lesson = course.lessonMap[lessonId]
                const done = progress.completedLessons.includes(lessonId)
                const unlocked =
                  done ||
                  lessonId === currentId ||
                  progress.completedLessons.includes(course.lessons[lesson.index - 2]?.id ?? '')
                const current = lessonId === currentId
                const offset = idx % 2 === 0 ? 'left' : 'right'
                return (
                  <div key={lessonId} className={`node-wrap ${offset}`}>
                    <button
                      type="button"
                      className={`path-node ${done ? 'done' : ''} ${current ? 'current' : ''} ${unlocked ? '' : 'locked'}`}
                      disabled={!unlocked}
                      onClick={() => unlocked && onStart(lessonId)}
                    >
                      {done ? <IconStar /> : unlocked ? lesson.index : <IconLock />}
                    </button>
                    <span className="node-label">{lesson.title}</span>
                    {current && (
                      <button type="button" className="btn primary start-bubble" onClick={() => onStart(lessonId)}>
                        Başla
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
