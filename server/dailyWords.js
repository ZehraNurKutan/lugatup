import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const wordsPath = path.join(root, 'public', 'data', 'words.json')

let cachedWords = null

export function loadWords() {
  if (!cachedWords) {
    cachedWords = JSON.parse(fs.readFileSync(wordsPath, 'utf8'))
  }
  return cachedWords
}

export function todayKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function hashSeed(text) {
  let hash = 2166136261
  for (const ch of text) {
    hash ^= ch.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function shuffle(items, seedText) {
  const arr = [...items]
  let seed = hashSeed(seedText) || 1
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 16807) % 2147483647
    const j = seed % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function pickDailyWords({ date = todayKey(), count = 8, wordStats = {} } = {}) {
  const words = loadWords()
  const unseen = []
  const weak = []
  const rest = []

  for (const word of words) {
    const stat = wordStats[word.id]
    if (!stat || stat.seen === 0) unseen.push(word)
    else if ((stat.wrong ?? 0) > (stat.correct ?? 0)) weak.push(word)
    else rest.push(word)
  }

  const ordered = [
    ...shuffle(unseen, `${date}-unseen`),
    ...shuffle(weak, `${date}-weak`),
    ...shuffle(rest, `${date}-rest`),
  ]

  return ordered.slice(0, Math.max(1, Math.min(count, 12)))
}

export function renderDailyEmail({ email, words, date }) {
  const rows = words
    .map(
      (word, index) => `
        <tr>
          <td style="padding:14px 0;border-bottom:1px solid #e5e5e5;">
            <div style="font-size:13px;color:#46a302;font-weight:800;">${index + 1}. kelime</div>
            <div style="font-size:22px;font-weight:800;color:#3c3c3c;margin:4px 0;">${escapeHtml(word.kelime)}</div>
            <div style="font-size:16px;color:#555;line-height:1.45;">${escapeHtml(word.anlam)}</div>
          </td>
        </tr>`,
    )
    .join('')

  const html = `<!doctype html>
<html lang="tr">
  <body style="margin:0;background:#f7f7f7;font-family:Nunito,Segoe UI,sans-serif;">
    <div style="max-width:560px;margin:0 auto;padding:24px 16px;">
      <div style="background:#58cc02;color:white;border-radius:20px;padding:20px 22px;">
        <div style="font-size:13px;font-weight:800;letter-spacing:.8px;">LUGATUP</div>
        <h1 style="margin:8px 0 0;font-size:28px;">Bugünün ezber kelimeleri</h1>
        <p style="margin:8px 0 0;opacity:.95;">${date} · ${words.length} kelime</p>
      </div>
      <div style="background:white;border:2px solid #e5e5e5;border-radius:20px;padding:8px 20px;margin-top:16px;">
        <table style="width:100%;border-collapse:collapse;">${rows}</table>
      </div>
      <p style="color:#777;font-size:13px;margin-top:16px;">Bu liste ${escapeHtml(email)} adresine LugatUp tarafından gönderildi.</p>
    </div>
  </body>
</html>`

  const text = [
    `LugatUp · ${date}`,
    'Bugünün ezber kelimeleri',
    '',
    ...words.map((word, index) => `${index + 1}. ${word.kelime}: ${word.anlam}`),
  ].join('\n')

  return {
    subject: `LugatUp · ${date} ezber listesi (${words.length} kelime)`,
    html,
    text,
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
