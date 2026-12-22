export type DailyWord = {
  id: string
  kelime: string
  anlam: string
  kisa: string
  harf: string
}

async function parse(res: Response) {
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'İstek başarısız')
  return data
}

export async function fetchMailStatus() {
  return parse(await fetch('/api/health')) as Promise<{ ok: boolean; mailConfigured: boolean; dailyHour: number }>
}

export async function fetchTodayWords(count: number) {
  return parse(await fetch(`/api/today?count=${count}`)) as Promise<{ date: string; words: DailyWord[] }>
}

export async function subscribeEmail(payload: {
  email: string
  enabled: boolean
  wordCount: number
  wordStats: Record<string, { seen: number; correct: number; wrong: number }>
  completedLessons: string[]
}) {
  return parse(
    await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  )
}

export async function sendDailyEmailNow(payload: {
  email: string
  wordCount: number
  wordStats: Record<string, { seen: number; correct: number; wrong: number }>
  completedLessons: string[]
}) {
  return parse(
    await fetch('/api/send-now', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  ) as Promise<{
    ok: boolean
    delivered: boolean
    preview?: boolean
    message: string
    mailConfigured: boolean
    words: DailyWord[]
  }>
}
