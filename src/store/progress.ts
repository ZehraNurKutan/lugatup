import type { DailyGoal, DailyWordCount, Progress, WordStat } from '../types'
import { todayKey, yesterdayKey } from '../lib/normalize'

const KEY = 'lugatup-progress'
export const MAX_HEARTS = 5
export const HEART_MS = 30 * 60 * 1000

export function defaultProgress(): Progress {
  return {
    onboarded: false,
    dailyGoal: 20,
    xp: 0,
    todayXp: 0,
    todayDate: todayKey(),
    streak: 0,
    lastStudyDate: '',
    hearts: MAX_HEARTS,
    heartsAt: Date.now(),
    gems: 50,
    completedLessons: [],
    wordStats: {},
    currentLessonId: null,
    email: '',
    emailEnabled: false,
    dailyWordCount: 8,
  }
}

export function refillHearts(progress: Progress, now = Date.now()): Progress {
  if (progress.hearts >= MAX_HEARTS) {
    return { ...progress, hearts: MAX_HEARTS, heartsAt: now }
  }
  const gained = Math.floor((now - progress.heartsAt) / HEART_MS)
  if (gained <= 0) return progress
  const hearts = Math.min(MAX_HEARTS, progress.hearts + gained)
  return {
    ...progress,
    hearts,
    heartsAt: hearts >= MAX_HEARTS ? now : progress.heartsAt + gained * HEART_MS,
  }
}

export function refreshDay(progress: Progress): Progress {
  const today = todayKey()
  if (progress.todayDate === today) return progress
  return { ...progress, todayDate: today, todayXp: 0 }
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultProgress()
    const parsed = { ...defaultProgress(), ...JSON.parse(raw) } as Progress
    return refillHearts(refreshDay(parsed))
  } catch {
    return defaultProgress()
  }
}

export function saveProgress(progress: Progress) {
  localStorage.setItem(KEY, JSON.stringify(progress))
}

export function setDailyGoal(progress: Progress, dailyGoal: DailyGoal): Progress {
  return { ...progress, dailyGoal, onboarded: true }
}

export function setEmailPrefs(
  progress: Progress,
  prefs: { email: string; emailEnabled: boolean; dailyWordCount: DailyWordCount },
): Progress {
  return { ...progress, ...prefs }
}

function bumpStat(stats: Record<string, WordStat>, wordId: string, correct: boolean): Record<string, WordStat> {
  const prev = stats[wordId] ?? { seen: 0, correct: 0, wrong: 0 }
  return {
    ...stats,
    [wordId]: {
      seen: prev.seen + 1,
      correct: prev.correct + (correct ? 1 : 0),
      wrong: prev.wrong + (correct ? 0 : 1),
    },
  }
}

export function recordAnswer(progress: Progress, wordId: string, correct: boolean): Progress {
  const next = refillHearts(refreshDay(progress))
  return {
    ...next,
    hearts: correct ? next.hearts : Math.max(0, next.hearts - 1),
    wordStats: bumpStat(next.wordStats, wordId, correct),
  }
}

export function recordPracticeAnswer(progress: Progress, wordId: string, correct: boolean): Progress {
  const next = refreshDay(progress)
  return {
    ...next,
    wordStats: bumpStat(next.wordStats, wordId, correct),
  }
}

export function applyStudyRewards(
  progress: Progress,
  xpGain: number,
  lessonId: string | null,
  practice: boolean,
): Progress {
  const today = todayKey()
  let streak = progress.streak
  if (progress.lastStudyDate !== today) {
    streak = progress.lastStudyDate === yesterdayKey() ? progress.streak + 1 : 1
  }

  const completedLessons =
    !practice && lessonId && !progress.completedLessons.includes(lessonId)
      ? [...progress.completedLessons, lessonId]
      : progress.completedLessons

  const gems = progress.gems + (practice ? 2 : 5)

  return {
    ...refreshDay(progress),
    xp: progress.xp + xpGain,
    todayXp: (progress.todayDate === today ? progress.todayXp : 0) + xpGain,
    todayDate: today,
    streak,
    lastStudyDate: today,
    gems,
    completedLessons,
    currentLessonId: lessonId,
    hearts: practice ? Math.min(MAX_HEARTS, progress.hearts + 1) : progress.hearts,
  }
}

export function restoreHeartWithGems(progress: Progress): Progress | null {
  const next = refillHearts(progress)
  if (next.hearts >= MAX_HEARTS || next.gems < 20) return null
  return { ...next, hearts: next.hearts + 1, gems: next.gems - 20 }
}
