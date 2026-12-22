import { useMemo, useState } from 'react'
import type { Course } from '../types'
import { speakTurkish } from '../lib/speech'
import { IconSpeaker } from '../components/Icons'

type Props = {
  course: Course
}

export function DictionaryScreen({ course }: Props) {
  const [query, setQuery] = useState('')
  const [letter, setLetter] = useState('Tümü')

  const letters = useMemo(() => {
    const order = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ'.split('')
    return [...course.sections].sort((a, b) => order.indexOf(a) - order.indexOf(b))
  }, [course.sections])

  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR')
    return course.words
      .filter((word) => (letter === 'Tümü' ? true : word.harf === letter))
      .filter((word) => {
        if (!q) return true
        return (
          word.kelime.toLocaleLowerCase('tr-TR').includes(q) ||
          word.anlam.toLocaleLowerCase('tr-TR').includes(q)
        )
      })
      .slice(0, 80)
  }, [course.words, letter, query])

  return (
    <div className="panel-screen">
      <p className="eyebrow">Sözlük</p>
      <h1>Kelime ara</h1>
      <input
        className="type-input"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Kelime veya anlam yaz"
      />
      <div className="letter-row">
        {['Tümü', ...letters].map((item) => (
          <button
            key={item}
            type="button"
            className={letter === item ? 'letter-chip active' : 'letter-chip'}
            onClick={() => setLetter(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="dict-list">
        {results.map((word) => (
          <article key={word.id} className="dict-card">
            <div>
              <strong>{word.kelime}</strong>
              <p>{word.anlam}</p>
            </div>
            <button type="button" className="speak-btn" onClick={() => speakTurkish(word.kelime)}>
              <IconSpeaker />
            </button>
          </article>
        ))}
      </div>
    </div>
  )
}
