import { useEffect, useState } from 'react'
import type { Course, DailyWordCount, Progress } from '../types'
import { Mascot } from '../components/Mascot'
import { fetchMailStatus, fetchTodayWords, sendDailyEmailNow, subscribeEmail, type DailyWord } from '../lib/api'
import { pickLocalDailyWords } from '../lib/dailyLocal'
import { isNativeApp } from '../lib/native'

const COUNTS: DailyWordCount[] = [5, 8, 10]

type Props = {
  course: Course
  progress: Progress
  onSaveEmail: (prefs: { email: string; emailEnabled: boolean; dailyWordCount: DailyWordCount }) => void
}

export function ProfileScreen({ course, progress, onSaveEmail }: Props) {
  const learned = Object.values(progress.wordStats).filter((stat) => stat.correct > 0).length
  const goalPct = Math.min(100, Math.round((progress.todayXp / progress.dailyGoal) * 100))
  const [email, setEmail] = useState(progress.email)
  const [enabled, setEnabled] = useState(progress.emailEnabled)
  const [count, setCount] = useState<DailyWordCount>(progress.dailyWordCount)
  const [todayWords, setTodayWords] = useState<DailyWord[]>([])
  const [mailConfigured, setMailConfigured] = useState(false)
  const [status, setStatus] = useState('')
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetchMailStatus()
      .then((data) => setMailConfigured(data.mailConfigured))
      .catch(() => setMailConfigured(false))
    fetchTodayWords(progress.dailyWordCount)
      .then((data) => setTodayWords(data.words))
      .catch(() => setTodayWords(pickLocalDailyWords(course, progress.dailyWordCount, progress.wordStats)))
  }, [course, progress.dailyWordCount, progress.wordStats])

  async function save() {
    setBusy(true)
    setStatus('')
    try {
      onSaveEmail({ email: email.trim(), emailEnabled: enabled && Boolean(email.trim()), dailyWordCount: count })
      if (email.trim()) {
        await subscribeEmail({
          email: email.trim(),
          enabled: enabled && Boolean(email.trim()),
          wordCount: count,
          wordStats: progress.wordStats,
          completedLessons: progress.completedLessons,
        })
        const today = await fetchTodayWords(count)
        setTodayWords(today.words)
        setStatus(enabled ? 'Günlük mail kaydı açıldı.' : 'E-posta kaydedildi, günlük gönderim kapalı.')
      } else {
        setStatus('E-posta adresi boş bırakıldı.')
      }
    } catch (error) {
      setTodayWords(pickLocalDailyWords(course, count, progress.wordStats))
      setStatus(
        isNativeApp()
          ? 'Telefonda bugünün kelimeleri uygulamada gösterilir. Mail gönderimi için ayrı bir sunucu gerekir.'
          : error instanceof Error
            ? error.message
            : 'Kaydedilemedi',
      )
    } finally {
      setBusy(false)
    }
  }

  async function sendNow() {
    if (!email.trim()) {
      setStatus('Önce e-posta adresini yaz.')
      return
    }
    setBusy(true)
    setStatus('')
    setPreview('')
    try {
      onSaveEmail({ email: email.trim(), emailEnabled: true, dailyWordCount: count })
      setEnabled(true)
      const result = await sendDailyEmailNow({
        email: email.trim(),
        wordCount: count,
        wordStats: progress.wordStats,
        completedLessons: progress.completedLessons,
      })
      setTodayWords(result.words)
      if (result.delivered) setStatus(`Bugünün kelimeleri ${email.trim()} adresine gönderildi.`)
      else {
        setStatus('SMTP henüz ayarlı değil. Liste hazırlandı; gerçek mail için .env dosyasına SMTP bilgilerini yaz.')
        const date = new Date()
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
        setPreview(`/api/outbox/${key}-${email.trim().toLowerCase().replace(/[^a-z0-9._-]/gi, '_')}.html`)
      }
    } catch (error) {
      setTodayWords(pickLocalDailyWords(course, count, progress.wordStats))
      setStatus(
        isNativeApp()
          ? 'Mail sunucusuna ulaşılamadı. Bugünün kelimeleri aşağıda duruyor.'
          : error instanceof Error
            ? error.message
            : 'Gönderilemedi',
      )
    } finally {
      setBusy(false)
    }
  }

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

      <div className="mail-card">
        <p className="eyebrow">Günlük e-posta</p>
        <h2>Ezber listen mailine düşsün</h2>
        <p>Her sabah seçtiğin sayıda kelime, anlamlarıyla birlikte gönderilir.</p>
        <input
          className="type-input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ornek@mail.com"
        />
        <label className="toggle-row">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          Her gün otomatik gönder
        </label>
        <div className="count-row">
          {COUNTS.map((item) => (
            <button
              key={item}
              type="button"
              className={count === item ? 'letter-chip active' : 'letter-chip'}
              onClick={() => setCount(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="mail-note">
          {isNativeApp()
            ? 'Telefonda bugünün kelimeleri burada görünür. Mail gönderimi için ayrı bir sunucu gerekir.'
            : mailConfigured
              ? 'Mail sunucusu hazır. Kayıtlı adrese her sabah liste gider.'
              : 'Gerçek gelen kutusu için .env içine SMTP bilgisi gerekir. Şimdilik liste önizlemesi oluşur.'}
        </p>
        <div className="mail-actions">
          <button type="button" className="btn primary" disabled={busy} onClick={save}>
            Kaydet
          </button>
          <button type="button" className="btn ghost" disabled={busy} onClick={sendNow}>
            Şimdi gönder
          </button>
        </div>
        {status && <p className="mail-status">{status}</p>}
        {preview && (
          <a className="preview-link" href={preview} target="_blank" rel="noreferrer">
            Bugünün e-posta önizlemesini aç
          </a>
        )}
        <div className="today-list">
          {todayWords.map((word) => (
            <article key={word.id} className="dict-card">
              <div>
                <strong>{word.kelime}</strong>
                <p>{word.anlam}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
