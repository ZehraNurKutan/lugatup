import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const storePath = path.join(root, 'data', 'subscribers.json')
const outboxDir = path.join(root, 'data', 'outbox')

function ensure() {
  fs.mkdirSync(path.dirname(storePath), { recursive: true })
  fs.mkdirSync(outboxDir, { recursive: true })
  if (!fs.existsSync(storePath)) {
    fs.writeFileSync(storePath, JSON.stringify({ subscribers: [] }, null, 2))
  }
}

export function loadSubscribers() {
  ensure()
  const parsed = JSON.parse(fs.readFileSync(storePath, 'utf8'))
  return Array.isArray(parsed.subscribers) ? parsed.subscribers : []
}

export function saveSubscribers(subscribers) {
  ensure()
  fs.writeFileSync(storePath, JSON.stringify({ subscribers }, null, 2))
}

export function upsertSubscriber(entry) {
  const subscribers = loadSubscribers()
  const index = subscribers.findIndex((item) => item.email === entry.email)
  if (index >= 0) subscribers[index] = { ...subscribers[index], ...entry }
  else subscribers.push(entry)
  saveSubscribers(subscribers)
  return subscribers[index >= 0 ? index : subscribers.length - 1]
}

export function writeOutbox(filename, html) {
  ensure()
  const filePath = path.join(outboxDir, filename)
  fs.writeFileSync(filePath, html)
  return filePath
}

export function outboxFile(filename) {
  return path.join(outboxDir, filename)
}
