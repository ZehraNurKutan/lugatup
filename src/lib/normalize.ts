const TR_MAP: Record<string, string> = {
  â: 'a',
  Â: 'a',
  î: 'i',
  Î: 'i',
  û: 'u',
  Û: 'u',
  ı: 'i',
  I: 'i',
  İ: 'i',
  ş: 's',
  Ş: 's',
  ğ: 'g',
  Ğ: 'g',
  ü: 'u',
  Ü: 'u',
  ö: 'o',
  Ö: 'o',
  ç: 'c',
  Ç: 'c',
}

export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('tr-TR')
    .split('')
    .map((ch) => TR_MAP[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function answersMatch(input: string, expected: string): boolean {
  const a = normalizeAnswer(input)
  const b = normalizeAnswer(expected)
  if (!a || !b) return false
  if (a === b) return true
  if (a.replace(/\s/g, '') === b.replace(/\s/g, '')) return true
  return false
}

export function todayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function yesterdayKey(date = new Date()): string {
  const copy = new Date(date)
  copy.setDate(copy.getDate() - 1)
  return todayKey(copy)
}

export function shuffle<T>(items: T[], seed = Math.random()): T[] {
  const arr = [...items]
  let s = Math.floor(seed * 1_000_000) || 1
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 16807) % 2147483647
    const j = s % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function pickRandom<T>(items: T[], count: number, exclude?: (item: T) => boolean): T[] {
  const pool = exclude ? items.filter((item) => !exclude(item)) : [...items]
  return shuffle(pool).slice(0, count)
}
