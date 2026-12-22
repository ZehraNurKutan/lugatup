import type { Course, Word } from '../types'

function todayKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function hashSeed(text: string) {
  let hash = 2166136261
  for (const ch of text) {
    hash ^= ch.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function shuffle(items: Word[], seedText: string) {
  const arr = [...items]
  let seed = hashSeed(seedText) || 1
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 16807) % 2147483647
    const j = seed % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function pickLocalDailyWords(course: Course, count: number, wordStats: Record<string, { seen: number; correct: number; wrong: number }>) {
  const date = todayKey()
  const unseen: Word[] = []
  const weak: Word[] = []
  const rest: Word[] = []

  for (const word of course.words) {
    const stat = wordStats[word.id]
    if (!stat || stat.seen === 0) unseen.push(word)
    else if (stat.wrong > stat.correct) weak.push(word)
    else rest.push(word)
  }

  return [...shuffle(unseen, `${date}-unseen`), ...shuffle(weak, `${date}-weak`), ...shuffle(rest, `${date}-rest`)].slice(
    0,
    count,
  )
}
