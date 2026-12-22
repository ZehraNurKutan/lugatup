import type { Course, Lesson, Unit, Word } from '../types'

export const WORDS_PER_LESSON = 8
export const LESSONS_PER_UNIT = 4

export function buildCourse(words: Word[]): Course {
  const wordMap: Record<string, Word> = {}
  for (const word of words) wordMap[word.id] = word

  const lessons: Lesson[] = []
  const units: Unit[] = []
  const sections: string[] = []

  let lessonIndex = 0
  let unitIndex = 0

  for (let i = 0; i < words.length; i += WORDS_PER_LESSON) {
    const slice = words.slice(i, i + WORDS_PER_LESSON)
    if (slice.length < 4) break

    const section = slice[0].harf
    if (!sections.includes(section)) sections.push(section)

    const unitSlot = Math.floor(lessonIndex / LESSONS_PER_UNIT)
    const unitId = `u${unitSlot + 1}`
    if (!units[unitSlot]) {
      unitIndex = unitSlot + 1
      units[unitSlot] = {
        id: unitId,
        section,
        index: unitIndex,
        title: `${section} · Ünite ${unitIndex}`,
        lessonIds: [],
      }
    }

    lessonIndex += 1
    const lesson: Lesson = {
      id: `l${lessonIndex}`,
      unitId,
      index: lessonIndex,
      title: slice[0].kelime,
      wordIds: slice.map((w) => w.id),
    }
    lessons.push(lesson)
    units[unitSlot].lessonIds.push(lesson.id)
  }

  const lessonMap: Record<string, Lesson> = {}
  const unitMap: Record<string, Unit> = {}
  for (const lesson of lessons) lessonMap[lesson.id] = lesson
  for (const unit of units) unitMap[unit.id] = unit

  return { words, wordMap, lessons, lessonMap, units, unitMap, sections }
}

export function nextLessonId(course: Course, completed: string[]): string | null {
  const done = new Set(completed)
  return course.lessons.find((lesson) => !done.has(lesson.id))?.id ?? null
}

export function lessonWords(course: Course, lesson: Lesson): Word[] {
  return lesson.wordIds.map((id) => course.wordMap[id]).filter(Boolean)
}

export function unitProgress(unit: Unit, completed: string[]): number {
  if (unit.lessonIds.length === 0) return 0
  const done = unit.lessonIds.filter((id) => completed.includes(id)).length
  return done / unit.lessonIds.length
}
