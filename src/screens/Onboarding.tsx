import { useState } from 'react'
import type { DailyGoal } from '../types'
import { Mascot } from '../components/Mascot'

const GOALS: { value: DailyGoal; label: string; hint: string }[] = [
  { value: 10, label: 'Rahat', hint: 'Günde 10 XP' },
  { value: 20, label: 'Normal', hint: 'Günde 20 XP' },
  { value: 30, label: 'Ciddi', hint: 'Günde 30 XP' },
  { value: 50, label: 'Yoğun', hint: 'Günde 50 XP' },
]

type Props = {
  onDone: (goal: DailyGoal, email: string) => void
}

export function Onboarding({ onDone }: Props) {
  const [step, setStep] = useState(0)
  const [goal, setGoal] = useState<DailyGoal>(20)
  const [email, setEmail] = useState('')

  return (
    <div className="onboarding">
      {step === 0 ? (
        <img className="cover-photo" src="./cover.png" alt="Yeni Lügat kapak" />
      ) : (
        <Mascot mood="happy" size={140} />
      )}
      {step === 0 ? (
        <>
          <h1>LugatUp’a hoş geldin</h1>
          <p>Eski ve unutulmuş kelimeleri Duolingo temposuyla öğren. Kısa dersler, canlar, seri ve XP seni bekliyor.</p>
          <button type="button" className="btn primary wide" onClick={() => setStep(1)}>
            Başla
          </button>
        </>
      ) : step === 1 ? (
        <>
          <h1>Günlük hedefin ne olsun?</h1>
          <p>Her gün küçük bir hedef, uzun bir seri demektir.</p>
          <div className="goal-list">
            {GOALS.map((item) => (
              <button
                key={item.value}
                type="button"
                className={goal === item.value ? 'goal-card selected' : 'goal-card'}
                onClick={() => setGoal(item.value)}
              >
                <strong>{item.label}</strong>
                <span>{item.hint}</span>
              </button>
            ))}
          </div>
          <button type="button" className="btn primary wide" onClick={() => setStep(2)}>
            Devam
          </button>
        </>
      ) : (
        <>
          <h1>Günlük kelimeler mailine gelsin</h1>
          <p>Her sabah ezber listen e-posta adresine düşer. İstersen şimdilik atlayabilirsin.</p>
          <input
            className="type-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@mail.com"
          />
          <button type="button" className="btn primary wide" onClick={() => onDone(goal, email.trim())}>
            {email.trim() ? 'Kaydet ve başla' : 'Şimdilik atla'}
          </button>
        </>
      )}
    </div>
  )
}
