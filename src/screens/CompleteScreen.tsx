import { Mascot } from '../components/Mascot'
import type { LessonResult } from '../types'

type Props = {
  result: LessonResult
  onContinue: () => void
}

export function CompleteScreen({ result, onContinue }: Props) {
  const accuracy = result.total === 0 ? 100 : Math.round((result.correct / result.total) * 100)
  return (
    <div className="complete-screen">
      <Mascot mood="cheer" size={150} />
      <h1>{result.practice ? 'Pratik bitti!' : 'Ders tamamlandı!'}</h1>
      <p>{result.perfect ? 'Kusursuz bir tur. Serin yanıyor.' : 'Bir adım daha yaklaştın.'}</p>
      <div className="result-grid">
        <div>
          <span>XP</span>
          <strong>+{result.xp}</strong>
        </div>
        <div>
          <span>İsabet</span>
          <strong>%{accuracy}</strong>
        </div>
        <div>
          <span>Doğru</span>
          <strong>
            {result.correct}/{result.total}
          </strong>
        </div>
      </div>
      <button type="button" className="btn primary wide" onClick={onContinue}>
        Devam et
      </button>
    </div>
  )
}
