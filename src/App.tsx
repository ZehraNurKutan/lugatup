import { useEffect, useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { TopBar } from './components/TopBar'
import { buildCourse, lessonWords } from './lib/course'
import { buildLessonExercises, buildPracticeExercises, weakWordIds } from './lib/exercises'
import { playComplete } from './lib/sounds'
import { CompleteScreen } from './screens/CompleteScreen'
import { DictionaryScreen } from './screens/DictionaryScreen'
import { FailScreen } from './screens/FailScreen'
import { LearnPath } from './screens/LearnPath'
import { LessonScreen } from './screens/LessonScreen'
import { Onboarding } from './screens/Onboarding'
import { PracticeScreen } from './screens/PracticeScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { subscribeEmail } from './lib/api'
import {
  applyStudyRewards,
  loadProgress,
  recordAnswer,
  recordPracticeAnswer,
  restoreHeartWithGems,
  saveProgress,
  setDailyGoal,
  setEmailPrefs,
} from './store/progress'
import type { Course, DailyGoal, DailyWordCount, Exercise, LessonResult, Progress, TabId, Word } from './types'

type Mode = 'home' | 'lesson' | 'complete' | 'fail'

export default function App() {
  const [course, setCourse] = useState<Course | null>(null)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  const [tab, setTab] = useState<TabId>('learn')
  const [mode, setMode] = useState<Mode>('home')
  const [practice, setPractice] = useState(false)
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null)
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [result, setResult] = useState<LessonResult | null>(null)

  useEffect(() => {
    fetch('./data/words.json')
      .then((res) => {
        if (!res.ok) throw new Error('Kelime listesi yüklenemedi')
        return res.json() as Promise<Word[]>
      })
      .then((words) => setCourse(buildCourse(words)))
      .catch((err: Error) => setError(err.message))
    window.speechSynthesis?.getVoices()
  }, [])

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  function update(next: Progress | ((prev: Progress) => Progress)) {
    setProgress(next)
  }

  function startLesson(lessonId: string) {
    if (!course) return
    if (progress.hearts <= 0) {
      setMode('fail')
      return
    }
    const lesson = course.lessonMap[lessonId]
    setPractice(false)
    setActiveLessonId(lessonId)
    setExercises(buildLessonExercises(course, lesson))
    setMode('lesson')
  }

  function startPractice() {
    if (!course) return
    const ids = weakWordIds(course, progress.wordStats)
    setPractice(true)
    setActiveLessonId(null)
    setExercises(buildPracticeExercises(course, ids))
    setMode('lesson')
  }

  function finishLesson(correct: number, total: number) {
    const perfect = total > 0 && correct === total
    const xp = practice ? 8 : perfect ? 15 : 10
    setProgress((prev) => applyStudyRewards(prev, xp, activeLessonId, practice))
    playComplete()
    setResult({
      lessonId: activeLessonId ?? 'practice',
      xp,
      correct,
      total,
      perfect,
      practice,
    })
    setMode('complete')
  }

  if (error) {
    return <div className="boot-screen">Bir sorun oluştu: {error}</div>
  }

  if (!course) {
    return (
      <div className="boot-screen cover-boot">
        <img className="cover-photo" src="./cover.png" alt="Yeni Lügat kapak" />
        <p>LugatUp hazırlanıyor…</p>
      </div>
    )
  }

  if (!progress.onboarded) {
    return (
      <Onboarding
        onDone={(goal: DailyGoal, email: string) => {
          const next = setEmailPrefs(setDailyGoal(progress, goal), {
            email,
            emailEnabled: Boolean(email),
            dailyWordCount: 8,
          })
          update(next)
          if (email) {
            subscribeEmail({
              email,
              enabled: true,
              wordCount: 8,
              wordStats: next.wordStats,
              completedLessons: next.completedLessons,
            }).catch(() => undefined)
          }
        }}
      />
    )
  }

  if (mode === 'lesson') {
    const lesson = activeLessonId ? course.lessonMap[activeLessonId] : null
    const title = practice ? 'Pratik' : lesson ? `${lesson.title} dersi` : 'Ders'
    return (
      <LessonScreen
        title={title}
        exercises={exercises}
        hearts={progress.hearts}
        practice={practice}
        onExit={() => setMode('home')}
        onAnswer={(wordId, correct) => {
          setProgress((prev) =>
            practice ? recordPracticeAnswer(prev, wordId, correct) : recordAnswer(prev, wordId, correct),
          )
        }}
        onFinish={finishLesson}
        onFail={() => setMode('fail')}
      />
    )
  }

  if (mode === 'complete' && result) {
    return (
      <CompleteScreen
        result={result}
        onContinue={() => {
          setMode('home')
          setTab(result.practice ? 'practice' : 'learn')
        }}
      />
    )
  }

  if (mode === 'fail') {
    return (
      <FailScreen
        gems={progress.gems}
        onPractice={() => {
          setMode('home')
          setTab('practice')
        }}
        onBuy={() => {
          const next = restoreHeartWithGems(progress)
          if (next) {
            update(next)
            setMode('home')
          }
        }}
        onExit={() => setMode('home')}
      />
    )
  }

  return (
    <div className="app-shell">
      <div className="app-main">
        <TopBar progress={progress} />
        <main className="app-content">
          {tab === 'learn' && (
            <LearnPath course={course} progress={progress} onStart={startLesson} />
          )}
          {tab === 'practice' && (
            <PracticeScreen course={course} progress={progress} onStart={startPractice} />
          )}
          {tab === 'dictionary' && <DictionaryScreen course={course} />}
          {tab === 'profile' && (
            <ProfileScreen
              course={course}
              progress={progress}
              onSaveEmail={(prefs: { email: string; emailEnabled: boolean; dailyWordCount: DailyWordCount }) => {
                update(setEmailPrefs(progress, prefs))
              }}
            />
          )}
        </main>
        <BottomNav tab={tab} onChange={setTab} />
      </div>
      <span className="sr-only">
        {course.lessons.length} ders, {lessonWords(course, course.lessons[0]).length} kelimelik turlar
      </span>
    </div>
  )
}
