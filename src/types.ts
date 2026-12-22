export type Word = {
  id: string
  kelime: string
  anlam: string
  kisa: string
  harf: string
}

export type TabId = 'learn' | 'practice' | 'dictionary' | 'profile'

export type DailyGoal = 10 | 20 | 30 | 50
export type DailyWordCount = 5 | 8 | 10

export type WordStat = {
  seen: number
  correct: number
  wrong: number
}

export type Progress = {
  onboarded: boolean
  dailyGoal: DailyGoal
  xp: number
  todayXp: number
  todayDate: string
  streak: number
  lastStudyDate: string
  hearts: number
  heartsAt: number
  gems: number
  completedLessons: string[]
  wordStats: Record<string, WordStat>
  currentLessonId: string | null
  email: string
  emailEnabled: boolean
  dailyWordCount: DailyWordCount
}

export type Lesson = {
  id: string
  unitId: string
  index: number
  title: string
  wordIds: string[]
}

export type Unit = {
  id: string
  section: string
  index: number
  title: string
  lessonIds: string[]
}

export type Course = {
  words: Word[]
  wordMap: Record<string, Word>
  lessons: Lesson[]
  lessonMap: Record<string, Lesson>
  units: Unit[]
  unitMap: Record<string, Unit>
  sections: string[]
}

export type Exercise =
  | {
      id: string
      type: 'choose-meaning'
      word: Word
      options: string[]
      answer: string
    }
  | {
      id: string
      type: 'choose-word'
      word: Word
      options: string[]
      answer: string
    }
  | {
      id: string
      type: 'type-word'
      word: Word
      answer: string
    }
  | {
      id: string
      type: 'true-false'
      word: Word
      shown: string
      answer: boolean
    }
  | {
      id: string
      type: 'listen'
      word: Word
      options: string[]
      answer: string
    }
  | {
      id: string
      type: 'match'
      word: Word
      pairs: { id: string; kelime: string; kisa: string }[]
    }

export type LessonResult = {
  lessonId: string
  xp: number
  correct: number
  total: number
  perfect: boolean
  practice: boolean
}
