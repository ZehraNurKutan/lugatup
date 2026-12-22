import type { Course, Exercise, Lesson, Word } from '../types'
import { lessonWords } from './course'
import { pickRandom, shuffle } from './normalize'

function uniqueOptions(correct: string, pool: string[], count = 4): string[] {
  const options = [correct]
  for (const item of shuffle(pool)) {
    if (options.length >= count) break
    if (!options.includes(item)) options.push(item)
  }
  return shuffle(options)
}

function distractorMeanings(course: Course, word: Word): string[] {
  const same = course.words.filter((w) => w.id !== word.id && w.harf === word.harf).map((w) => w.kisa)
  const rest = course.words.filter((w) => w.id !== word.id).map((w) => w.kisa)
  return [...same, ...rest]
}

function distractorWords(course: Course, word: Word): string[] {
  const same = course.words.filter((w) => w.id !== word.id && w.harf === word.harf).map((w) => w.kelime)
  const rest = course.words.filter((w) => w.id !== word.id).map((w) => w.kelime)
  return [...same, ...rest]
}

export function buildLessonExercises(course: Course, lesson: Lesson): Exercise[] {
  const words = lessonWords(course, lesson)
  const exercises: Exercise[] = []
  let n = 0
  const nextId = () => `${lesson.id}-e${(n += 1)}`

  for (const word of words.slice(0, 5)) {
    exercises.push({
      id: nextId(),
      type: 'choose-meaning',
      word,
      options: uniqueOptions(word.kisa, distractorMeanings(course, word)),
      answer: word.kisa,
    })
  }

  for (const word of words.slice(2, 5)) {
    exercises.push({
      id: nextId(),
      type: 'choose-word',
      word,
      options: uniqueOptions(word.kelime, distractorWords(course, word)),
      answer: word.kelime,
    })
  }

  for (const word of words.slice(5, 7)) {
    exercises.push({
      id: nextId(),
      type: 'type-word',
      word,
      answer: word.kelime,
    })
  }

  for (const word of words.slice(0, 2)) {
    const truth = Math.random() > 0.45
    const other = pickRandom(course.words, 1, (w) => w.id === word.id || w.kisa === word.kisa)[0]
    exercises.push({
      id: nextId(),
      type: 'true-false',
      word,
      shown: truth ? word.kisa : other?.kisa ?? word.anlam,
      answer: truth,
    })
  }

  if (words[7] || words[0]) {
    const word = words[7] ?? words[0]
    exercises.push({
      id: nextId(),
      type: 'listen',
      word,
      options: uniqueOptions(word.kisa, distractorMeanings(course, word)),
      answer: word.kisa,
    })
  }

  const matchWords = words.slice(0, Math.min(5, words.length))
  exercises.push({
    id: nextId(),
    type: 'match',
    word: matchWords[0],
    pairs: matchWords.map((w) => ({ id: w.id, kelime: w.kelime, kisa: w.kisa })),
  })

  const match = exercises.pop()
  const mixed = shuffle(exercises)
  if (match) mixed.splice(Math.min(6, mixed.length), 0, match)
  return mixed
}

export function buildPracticeExercises(course: Course, wordIds: string[]): Exercise[] {
  const words = wordIds.map((id) => course.wordMap[id]).filter(Boolean).slice(0, 8)
  if (words.length === 0) return []
  const fakeLesson: Lesson = {
    id: 'practice',
    unitId: 'practice',
    index: 0,
    title: 'Pratik',
    wordIds: words.map((w) => w.id),
  }
  return buildLessonExercises(course, fakeLesson)
}

export function weakWordIds(
  course: Course,
  stats: Record<string, { seen: number; wrong: number; correct: number }>,
): string[] {
  const ranked = course.words
    .map((word) => {
      const stat = stats[word.id]
      const score = stat ? stat.wrong * 3 - stat.correct : 0
      return { id: word.id, score, seen: stat?.seen ?? 0 }
    })
    .filter((item) => item.seen > 0)
    .sort((a, b) => b.score - a.score)

  if (ranked.length >= 6) return ranked.slice(0, 8).map((item) => item.id)
  return course.lessons[0]?.wordIds ?? course.words.slice(0, 8).map((w) => w.id)
}
