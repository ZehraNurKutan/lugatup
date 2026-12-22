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
  const grouped = new Map<string, Word[]>()
  for (const word of words) {
    const list = grouped.get(word.harf) ?? []
    list.push(word)
    grouped.set(word.harf, list)
  }

  for (const section of sectionLetterOrder([...grouped.keys()])) {
    const sectionWords = grouped.get(section) ?? []
    if (sectionWords.length === 0) continue
    sections.push(section)

    let sectionLessonCount = 0
    for (let i = 0; i < sectionWords.length; i += WORDS_PER_LESSON) {
      const slice = sectionWords.slice(i, i + WORDS_PER_LESSON)
      if (slice.length === 0) break

      if (sectionLessonCount % LESSONS_PER_UNIT === 0) {
        unitIndex += 1
        units.push({
          id: `u${unitIndex}`,
          section,
          index: unitIndex,
          title: `${section} · Ünite ${unitIndex}`,
          lessonIds: [],
        })
      }

      lessonIndex += 1
      sectionLessonCount += 1
      const unit = units[units.length - 1]
      const lesson: Lesson = {
        id: `l${lessonIndex}`,
        unitId: unit.id,
        index: lessonIndex,
        title: slice[0].kelime,
        wordIds: slice.map((w) => w.id),
      }
      lessons.push(lesson)
      unit.lessonIds.push(lesson.id)
    }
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

export function sectionLetterOrder(sections: string[]): string[] {
  const order = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVWXYZ'.split('')
  return [...sections].sort((a, b) => {
    const ai = order.indexOf(a)
    const bi = order.indexOf(b)
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
  })
}

export function firstLessonIdOfSection(course: Course, section: string): string | null {
  return course.units.find((unit) => unit.section === section)?.lessonIds[0] ?? null
}

export function nextLessonIdInSection(course: Course, section: string, completed: string[]): string | null {
  const done = new Set(completed)
  for (const unit of course.units) {
    if (unit.section !== section) continue
    const next = unit.lessonIds.find((id) => !done.has(id))
    if (next) return next
  }
  return null
}

export function isLessonUnlocked(course: Course, lesson: Lesson, completed: string[]): boolean {
  if (completed.includes(lesson.id)) return true
  const firstId = firstLessonIdOfSection(course, course.unitMap[lesson.unitId].section)
  if (lesson.id === firstId) return true
  const previous = course.lessons[lesson.index - 2]
  return Boolean(previous && completed.includes(previous.id))
}

export function lessonWords(course: Course, lesson: Lesson): Word[] {
  return lesson.wordIds.map((id) => course.wordMap[id]).filter(Boolean)
}

export function unitProgress(unit: Unit, completed: string[]): number {
  if (unit.lessonIds.length === 0) return 0
  const done = unit.lessonIds.filter((id) => completed.includes(id)).length
  return done / unit.lessonIds.length
}
