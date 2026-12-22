import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourcePath = path.join(root, 'data', 'kelime_anlam_duzeltilmis.json')
const outPath = path.join(root, 'public', 'data', 'words.json')

const SECTION_MAP = {
  Â: 'A',
  â: 'A',
  Î: 'İ',
  î: 'İ',
  Û: 'U',
  û: 'U',
}

function cleanText(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s(]+/, '')
    .trim()
}

function shortMeaning(anlam) {
  const cleaned = cleanText(anlam)
  const first = cleaned.split(/(?<=[.!?])\s+/)[0] || cleaned
  return first.length > 140 ? `${first.slice(0, 137).trim()}…` : first
}

function sectionLetter(kelime) {
  const ch = kelime.trim().charAt(0)
  const upper = ch.toLocaleUpperCase('tr-TR')
  return SECTION_MAP[ch] || SECTION_MAP[upper] || upper
}

function isLearnable(kelime, anlam) {
  if (!kelime || !anlam) return false
  if (anlam.startsWith('Devamı') || anlam.startsWith('(Devam')) return false
  if (anlam.length < 3 || anlam.length > 180) return false
  if (kelime.length > 36) return false
  return true
}

const raw = JSON.parse(fs.readFileSync(sourcePath, 'utf8'))
const seen = new Set()
const words = []

for (const item of raw) {
  const kelime = cleanText(item.kelime)
  const anlam = cleanText(item.anlam)
  if (!isLearnable(kelime, anlam)) continue

  const key = `${kelime.toLocaleLowerCase('tr-TR')}::${anlam.toLocaleLowerCase('tr-TR')}`
  if (seen.has(key)) continue
  seen.add(key)

  words.push({
    id: `w${words.length + 1}`,
    kelime,
    anlam,
    kisa: shortMeaning(anlam),
    harf: sectionLetter(kelime),
  })
}

words.sort((a, b) => a.kelime.localeCompare(b.kelime, 'tr', { sensitivity: 'base' }))
words.forEach((word, index) => {
  word.id = `w${index + 1}`
})

fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, JSON.stringify(words))

const letters = [...new Set(words.map((w) => w.harf))]
console.log(`Prepared ${words.length} words across ${letters.length} sections`)
console.log(`Wrote ${outPath}`)
