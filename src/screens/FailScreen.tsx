import { Mascot } from '../components/Mascot'

type Props = {
  gems: number
  onPractice: () => void
  onBuy: () => void
  onExit: () => void
}

export function FailScreen({ gems, onPractice, onBuy, onExit }: Props) {
  return (
    <div className="complete-screen">
      <Mascot mood="sad" size={150} />
      <h1>Canların bitti</h1>
      <p>Biraz pratik yaparak can kazanabilir veya 20 elmasla bir can alabilirsin.</p>
      <button type="button" className="btn primary wide" onClick={onPractice}>
        Pratik yap
      </button>
      <button type="button" className="btn ghost wide" disabled={gems < 20} onClick={onBuy}>
        20 elmas ile can al
      </button>
      <button type="button" className="text-btn" onClick={onExit}>
        Yola dön
      </button>
    </div>
  )
}
