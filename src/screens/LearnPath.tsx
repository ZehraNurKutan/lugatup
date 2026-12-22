import { useMemo, useState } from 'react'
import type { Course, Progress } from '../types'
import {
  isLessonUnlocked,
  nextLessonIdInSection,
  sectionLetterOrder,
  unitProgress,
} from '../lib/course'
import { IconLock, IconStar } from '../components/Icons'
import { Mascot } from '../components/Mascot'

type Props = {
  course: Course
  progress: Progress
  onStart: (lessonId: string) => void
}

export function LearnPath({ course, progress, onStart }: Props) {
  const letters = useMemo(() => sectionLetterOrder(course.sections), [course.sections])
  const [section, setSection] = useState(letters[0] ?? 'A')

  const units = useMemo(
    () => course.units.filter((unit) => unit.section === section),
    [course.units, section],
  )
  const sectionNextId = nextLessonIdInSection(course, section, progress.completedLessons)
  const sectionWordCount = course.words.filter((word) => word.harf === section).length
  const completedCount = progress.completedLessons.length
  const total = course.lessons.length

  return (
    <div className="learn-path">
      <div className="path-hero">
        <div>
          <p className="eyebrow">Sözlük yolu</p>
          <h1>{section} harfi</h1>
          <p>
            {sectionWordCount} kelime · {completedCount} / {total} ders tamamlandı
          </p>
        </div>
        <Mascot mood="happy" size={92} />
      </div>

      <p className="section-hint">Tüm harfler açık. Bir harf seçerek o bölümün derslerine geçebilirsin.</p>
      <div className="letter-grid">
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

      {units.map((unit, unitIndex) => {
        const ratio = unitProgress(unit, progress.completedLessons)
        return (
          <section key={unit.id} className="unit-block">
            <div className="unit-banner">
              <div>
                <strong>
                  {unit.section} · Ünite {unitIndex + 1}
                </strong>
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
                const unlocked = isLessonUnlocked(course, lesson, progress.completedLessons)
                const current = lessonId === sectionNextId
                const offset = idx % 2 === 0 ? 'left' : 'right'
                return (
                  <div key={lessonId} className={`node-wrap ${offset}`}>
                    <button
                      type="button"
                      className={`path-node ${done ? 'done' : ''} ${current ? 'current' : ''} ${unlocked ? '' : 'locked'}`}
                      disabled={!unlocked}
                      onClick={() => unlocked && onStart(lessonId)}
                    >
                      {done ? <IconStar /> : unlocked ? idx + 1 : <IconLock />}
                    </button>
                    <span className="node-label">{lesson.title}</span>
                    {current && unlocked && (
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
