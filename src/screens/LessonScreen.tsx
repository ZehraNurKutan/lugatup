import { useEffect, useMemo, useState } from 'react'
import type { Exercise } from '../types'
import { answersMatch, shuffle } from '../lib/normalize'
import { playCorrect, playTap, playWrong } from '../lib/sounds'
import { speakTurkish } from '../lib/speech'
import { IconClose, IconHeart, IconSpeaker } from '../components/Icons'
import { Mascot } from '../components/Mascot'

type Props = {
  title: string
  exercises: Exercise[]
  hearts: number
  practice: boolean
  onExit: () => void
  onAnswer: (wordId: string, correct: boolean) => void
  onFinish: (correct: number, total: number) => void
  onFail: () => void
}

type MatchState = {
  left: string | null
  matched: string[]
  wrong: string | null
}

export function LessonScreen({
  title,
  exercises,
  hearts,
  practice,
  onExit,
  onAnswer,
  onFinish,
  onFail,
}: Props) {
  const [queue, setQueue] = useState(exercises)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | boolean | null>(null)
  const [typed, setTyped] = useState('')
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [correctCount, setCorrectCount] = useState(0)
  const [asked, setAsked] = useState(0)
  const [match, setMatch] = useState<MatchState>({ left: null, matched: [], wrong: null })
  const [localHearts, setLocalHearts] = useState(hearts)
  const [revealListen, setRevealListen] = useState(false)

  const exercise = queue[index]
  const progressPct = queue.length === 0 ? 0 : Math.min(100, (index / queue.length) * 100)
  const matchRight = useMemo(
    () => (exercise?.type === 'match' ? shuffle(exercise.pairs) : []),
    [exercise],
  )

  useEffect(() => {
    setSelected(null)
    setTyped('')
    setStatus('idle')
    setMatch({ left: null, matched: [], wrong: null })
    setRevealListen(false)
    if (exercise?.type === 'listen') speakTurkish(exercise.word.kelime)
  }, [exercise])

  const canCheck = useMemo(() => {
    if (!exercise || status !== 'idle') return false
    if (exercise.type === 'type-word') return typed.trim().length > 0
    if (exercise.type === 'match') return match.matched.length === exercise.pairs.length
    return selected !== null
  }, [exercise, match.matched.length, selected, status, typed])

  if (!exercise) return null

  function grade(): boolean {
    if (exercise.type === 'choose-meaning' || exercise.type === 'choose-word' || exercise.type === 'listen') {
      return selected === exercise.answer
    }
    if (exercise.type === 'true-false') return selected === exercise.answer
    if (exercise.type === 'type-word') return answersMatch(typed, exercise.answer)
    return match.matched.length === exercise.pairs.length
  }

  function check() {
    if (!canCheck) return
    const ok = grade()
    setAsked((n) => n + 1)
    onAnswer(exercise.word.id, ok)
    if (ok) {
      playCorrect()
      setCorrectCount((n) => n + 1)
      setStatus('correct')
    } else {
      playWrong()
      setStatus('wrong')
      if (!practice) {
        const nextHearts = localHearts - 1
        setLocalHearts(nextHearts)
        if (nextHearts <= 0) {
          window.setTimeout(onFail, 700)
        }
      }
    }
  }

  function continueNext() {
    if (status === 'wrong' && !practice && localHearts <= 0) {
      onFail()
      return
    }
    const retry = status === 'wrong' ? [...queue, { ...exercise, id: `${exercise.id}-r${asked}` }] : queue
    const nextIndex = index + 1
    if (nextIndex >= retry.length) {
      onFinish(correctCount, asked)
      return
    }
    setQueue(retry)
    setIndex(nextIndex)
  }

  function choose(value: string | boolean) {
    if (status !== 'idle') return
    playTap()
    setSelected(value)
  }

  function tapMatch(side: 'left' | 'right', id: string) {
    if (status !== 'idle' || match.matched.includes(id)) return
    playTap()
    if (side === 'left') {
      setMatch((prev) => ({ ...prev, left: id, wrong: null }))
      return
    }
    if (!match.left) return
    if (match.left === id) {
      const matched = [...match.matched, id]
      setMatch({ left: null, matched, wrong: null })
      if (exercise.type === 'match' && matched.length === exercise.pairs.length) setSelected('matched')
    } else {
      setMatch((prev) => ({ ...prev, wrong: id, left: null }))
      window.setTimeout(() => setMatch((prev) => ({ ...prev, wrong: null })), 400)
    }
  }

  return (
    <div className="lesson-screen">
      <div className="lesson-top">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Çık">
          <IconClose />
        </button>
        <div className="lesson-progress">
          <i style={{ width: `${progressPct}%` }} />
        </div>
        {!practice && (
          <span className="pill heart">
            <IconHeart /> {localHearts}
          </span>
        )}
      </div>

      <p className="lesson-kicker">{title}</p>

      {exercise.type === 'choose-meaning' && (
        <section className="exercise">
          <h2>Bu kelimenin anlamı nedir?</h2>
          <div className="prompt-card">
            <button type="button" className="speak-btn" onClick={() => speakTurkish(exercise.word.kelime)}>
              <IconSpeaker />
            </button>
            <strong>{exercise.word.kelime}</strong>
          </div>
          <div className="option-list">
            {exercise.options.map((option) => (
              <button
                key={option}
                type="button"
                className={optionClass(selected === option, status, option === exercise.answer, selected === option)}
                onClick={() => choose(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </section>
      )}

      {exercise.type === 'choose-word' && (
        <section className="exercise">
          <h2>Bu anlam hangi kelimeye ait?</h2>
          <div className="prompt-card meaning">{exercise.word.kisa}</div>
          <div className="option-grid">
            {exercise.options.map((option) => (
              <button
                key={option}
                type="button"
                className={optionClass(selected === option, status, option === exercise.answer, selected === option)}
                onClick={() => choose(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </section>
      )}

      {exercise.type === 'listen' && (
        <section className="exercise">
          <h2>Duyduğun kelimenin anlamını seç</h2>
          <button type="button" className="listen-orb" onClick={() => speakTurkish(exercise.word.kelime)}>
            <IconSpeaker size={42} />
          </button>
          {revealListen ? (
            <div className="prompt-card">
              <strong>{exercise.word.kelime}</strong>
            </div>
          ) : (
            <button type="button" className="text-btn" onClick={() => setRevealListen(true)}>
              Dinleyemiyorum, kelimeyi göster
            </button>
          )}
          <div className="option-list">
            {exercise.options.map((option) => (
              <button
                key={option}
                type="button"
                className={optionClass(selected === option, status, option === exercise.answer, selected === option)}
                onClick={() => choose(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </section>
      )}

      {exercise.type === 'true-false' && (
        <section className="exercise">
          <h2>Bu ifade doğru mu?</h2>
          <div className="prompt-card">
            <strong>{exercise.word.kelime}</strong>
            <span>{exercise.shown}</span>
          </div>
          <div className="option-grid">
            <button
              type="button"
              className={optionClass(selected === true, status, exercise.answer === true, selected === true)}
              onClick={() => choose(true)}
            >
              Doğru
            </button>
            <button
              type="button"
              className={optionClass(selected === false, status, exercise.answer === false, selected === false)}
              onClick={() => choose(false)}
            >
              Yanlış
            </button>
          </div>
        </section>
      )}

      {exercise.type === 'type-word' && (
        <section className="exercise">
          <h2>Anlamı verilen kelimeyi yaz</h2>
          <div className="prompt-card meaning">{exercise.word.kisa}</div>
          <input
            className="type-input"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="Kelimeyi yaz"
            autoFocus
            disabled={status !== 'idle'}
          />
        </section>
      )}

      {exercise.type === 'match' && (
        <section className="exercise">
          <h2>Kelimeleri anlamlarıyla eşleştir</h2>
          <div className="match-grid">
            <div>
              {exercise.pairs.map((pair) => (
                <button
                  key={`l-${pair.id}`}
                  type="button"
                  className={matchClass(match, pair.id, 'left')}
                  onClick={() => tapMatch('left', pair.id)}
                >
                  {pair.kelime}
                </button>
              ))}
            </div>
            <div>
              {matchRight.map((pair) => (
                <button
                  key={`r-${pair.id}`}
                  type="button"
                  className={matchClass(match, pair.id, 'right')}
                  onClick={() => tapMatch('right', pair.id)}
                >
                  {pair.kisa}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className={`lesson-footer ${status}`}>
        {status === 'idle' ? (
          <button type="button" className="btn primary wide" disabled={!canCheck} onClick={check}>
            Kontrol et
          </button>
        ) : (
          <div className="feedback">
            <Mascot mood={status === 'correct' ? 'cheer' : 'sad'} size={72} />
            <div>
              <strong>{status === 'correct' ? 'Harika!' : 'Doğru cevap:'}</strong>
              {status === 'wrong' && <p>{feedbackText(exercise)}</p>}
            </div>
            <button type="button" className={status === 'correct' ? 'btn primary' : 'btn danger'} onClick={continueNext}>
              Devam
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function optionClass(selected: boolean, status: string, isAnswer: boolean, isPicked: boolean) {
  const bits = ['option']
  if (selected && status === 'idle') bits.push('selected')
  if (status !== 'idle' && isAnswer) bits.push('good')
  if (status === 'wrong' && isPicked && !isAnswer) bits.push('bad')
  return bits.join(' ')
}

function matchClass(match: MatchState, id: string, side: 'left' | 'right') {
  const bits = ['match-item']
  if (match.matched.includes(id)) bits.push('good')
  if (side === 'left' && match.left === id) bits.push('selected')
  if (match.wrong === id) bits.push('bad')
  return bits.join(' ')
}

function feedbackText(exercise: Exercise): string {
  if (exercise.type === 'true-false') return exercise.answer ? 'Doğru' : 'Yanlış'
  if (exercise.type === 'match') return 'Eşleştirmeyi tamamla'
  if (exercise.type === 'type-word') return exercise.answer
  return exercise.answer
}

