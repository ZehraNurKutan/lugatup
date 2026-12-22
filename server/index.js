import 'dotenv/config'
import express from 'express'
import fs from 'node:fs'
import { pickDailyWords, renderDailyEmail, todayKey } from './dailyWords.js'
import { mailConfigured, sendDailyEmail } from './mail.js'
import { loadSubscribers, outboxFile, upsertSubscriber } from './store.js'

const app = express()
const port = Number(process.env.MAIL_PORT || 8787)
const dailyHour = Number(process.env.DAILY_EMAIL_HOUR || 9)

app.use(express.json({ limit: '1mb' }))

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())
}

async function deliverTo(subscriber, { force = false } = {}) {
  const date = todayKey()
  if (!force && subscriber.lastSentDate === date) {
    return { skipped: true, message: 'Bugünün listesi zaten gönderildi.' }
  }

  const words = pickDailyWords({
    date,
    count: subscriber.wordCount || 8,
    wordStats: subscriber.wordStats || {},
  })
  const mail = renderDailyEmail({ email: subscriber.email, words, date })
  const result = await sendDailyEmail({
    email: subscriber.email,
    date,
    ...mail,
  })

  if (result.delivered) {
    upsertSubscriber({ ...subscriber, lastSentDate: date, lastPreview: '' })
  } else {
    upsertSubscriber({
      ...subscriber,
      lastPreview: `/api/outbox/${date}-${subscriber.email.replace(/[^a-z0-9._-]/gi, '_')}.html`,
    })
  }

  return { skipped: false, words, ...result }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mailConfigured: mailConfigured(), dailyHour })
})

app.get('/api/today', (req, res) => {
  const count = Number(req.query.count || 8)
  const words = pickDailyWords({ count })
  res.json({ date: todayKey(), words })
})

app.post('/api/subscribe', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase()
  if (!validEmail(email)) {
    res.status(400).json({ error: 'Geçerli bir e-posta yaz.' })
    return
  }

  const existing = loadSubscribers().find((item) => item.email === email)
  const subscriber = upsertSubscriber({
    email,
    enabled: req.body.enabled !== false,
    wordCount: Number(req.body.wordCount || 8),
    wordStats: req.body.wordStats || {},
    completedLessons: req.body.completedLessons || [],
    lastSentDate: existing?.lastSentDate || '',
    lastPreview: existing?.lastPreview || '',
  })

  res.json({ ok: true, subscriber: { email: subscriber.email, enabled: subscriber.enabled, wordCount: subscriber.wordCount } })
})

app.post('/api/send-now', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    if (!validEmail(email)) {
      res.status(400).json({ error: 'Geçerli bir e-posta yaz.' })
      return
    }

    const existing = loadSubscribers().find((item) => item.email === email)
    const subscriber = upsertSubscriber({
      email,
      enabled: true,
      wordCount: Number(req.body.wordCount || existing?.wordCount || 8),
      wordStats: req.body.wordStats || existing?.wordStats || {},
      completedLessons: req.body.completedLessons || existing?.completedLessons || [],
      lastSentDate: existing?.lastSentDate || '',
    })

    const result = await deliverTo(subscriber, { force: true })
    res.json({ ok: true, ...result, mailConfigured: mailConfigured() })
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Gönderilemedi' })
  }
})

app.get('/api/outbox/:file', (req, res) => {
  const file = String(req.params.file || '')
  if (!/^[a-zA-Z0-9._-]+\.html$/.test(file)) {
    res.status(400).send('Geçersiz dosya')
    return
  }
  const filePath = outboxFile(file)
  if (!fs.existsSync(filePath)) {
    res.status(404).send('Önizleme bulunamadı')
    return
  }
  res.sendFile(filePath)
})

async function runDailyJob() {
  const now = new Date()
  if (now.getHours() < dailyHour) return
  const date = todayKey(now)
  for (const subscriber of loadSubscribers()) {
    if (!subscriber.enabled || subscriber.lastSentDate === date) continue
    try {
      await deliverTo(subscriber)
      console.log(`Daily mail processed for ${subscriber.email}`)
    } catch (error) {
      console.error(`Daily mail failed for ${subscriber.email}`, error)
    }
  }
}

app.listen(port, '127.0.0.1', () => {
  console.log(`LugatUp mail server http://127.0.0.1:${port}`)
  runDailyJob()
  setInterval(runDailyJob, 60 * 1000)
})
