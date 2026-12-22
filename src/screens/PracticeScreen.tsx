import type { Course, Progress } from '../types'
import { weakWordIds } from '../lib/exercises'
import { Mascot } from '../components/Mascot'

type Props = {
  course: Course
  progress: Progress
  onStart: () => void
}

export function PracticeScreen({ course, progress, onStart }: Props) {
  const ids = weakWordIds(course, progress.wordStats)
  const words = ids.map((id) => course.wordMap[id]).filter(Boolean)

  return (
    <div className="panel-screen">
      <div className="path-hero">
        <div>
          <p className="eyebrow">Tekrar</p>
          <h1>Zayıf kelimeler</h1>
          <p>Yanlış yaptığın kelimeler burada toplanır. Pratik can da kazandırır.</p>
        </div>
        <Mascot mood="think" size={92} />
      </div>
      <div className="chip-wrap">
        {words.map((word) => (
          <span key={word.id} className="word-chip">
            {word.kelime}
          </span>
        ))}
      </div>
      <button type="button" className="btn primary wide" onClick={onStart}>
        Pratiğe başla
      </button>
    </div>
  )
}
