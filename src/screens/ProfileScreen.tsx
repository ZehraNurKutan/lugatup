import type { Course, Progress } from '../types'
import { Mascot } from '../components/Mascot'

type Props = {
  course: Course
  progress: Progress
}

export function ProfileScreen({ course, progress }: Props) {
  const learned = Object.values(progress.wordStats).filter((stat) => stat.correct > 0).length
  const goalPct = Math.min(100, Math.round((progress.todayXp / progress.dailyGoal) * 100))

  return (
    <div className="panel-screen">
      <div className="path-hero">
        <div>
          <p className="eyebrow">Profil</p>
          <h1>Lugat yolcusu</h1>
          <p>İlerlemen bu cihazda saklanır.</p>
        </div>
        <Mascot mood="happy" size={92} />
      </div>
      <div className="result-grid">
        <div>
          <span>Toplam XP</span>
          <strong>{progress.xp}</strong>
        </div>
        <div>
          <span>Seri</span>
          <strong>{progress.streak} gün</strong>
        </div>
        <div>
          <span>Ders</span>
          <strong>
            {progress.completedLessons.length}/{course.lessons.length}
          </strong>
        </div>
        <div>
          <span>Kelime</span>
          <strong>{learned}</strong>
        </div>
      </div>
      <div className="goal-meter">
        <div>
          <strong>Günlük hedef</strong>
          <span>
            {progress.todayXp} / {progress.dailyGoal} XP
          </span>
        </div>
        <div className="unit-meter">
          <i style={{ width: `${goalPct}%` }} />
        </div>
      </div>
    </div>
  )
}
