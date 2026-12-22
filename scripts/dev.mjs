import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import path from 'node:path'

function canListen(port) {
  return new Promise((resolve) => {
    const server = net.createServer()
    server.once('error', () => resolve(false))
    server.once('listening', () => {
      server.close(() => resolve(true))
    })
    server.listen(port, '127.0.0.1')
  })
}

async function freePort(start) {
  let port = start
  while (!(await canListen(port))) port += 1
  return port
}

function existingDevUrl() {
  const lockDir = path.resolve('node_modules/.vite/lock')
  if (!fs.existsSync(lockDir)) return null
  for (const file of fs.readdirSync(lockDir)) {
    if (!file.endsWith('.json')) continue
    try {
      const record = JSON.parse(fs.readFileSync(path.join(lockDir, file), 'utf8'))
      if (record.command !== 'dev' || !record.pid) continue
      process.kill(record.pid, 0)
      return record.urls?.local?.[0] ?? 'http://127.0.0.1:5173/'
    } catch {
      // Stale lock files are ignored; Vite clears dead PIDs on the next start.
    }
  }
  return null
}

function openBrowser(url) {
  if (process.env.LUGATUP_NO_OPEN === '1') return
  if (process.platform === 'win32') {
    spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref()
    return
  }
  const opener = process.platform === 'darwin' ? 'open' : 'xdg-open'
  spawn(opener, [url], { detached: true, stdio: 'ignore' }).unref()
}

async function waitForUrl(url, attempts = 40) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(url)
      if (res.ok) return true
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  return false
}

const runningUrl = existingDevUrl()
if (runningUrl) {
  console.log(`LugatUp açılıyor: ${runningUrl}`)
  openBrowser(runningUrl)
  process.exit(0)
}

const mailPort = await freePort(Number(process.env.MAIL_PORT || 8787))
const webPort = await freePort(Number(process.env.WEB_PORT || 5173))
const env = { ...process.env, MAIL_PORT: String(mailPort), WEB_PORT: String(webPort) }
const webUrl = `http://127.0.0.1:${webPort}/`

console.log(`LugatUp web: ${webUrl}`)
console.log(`LugatUp mail: http://127.0.0.1:${mailPort}`)

const kids = [
  spawn(process.execPath, ['server/index.js'], { stdio: 'inherit', env }),
  spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vite', '--host', '127.0.0.1', '--port', String(webPort)],
    {
      stdio: 'inherit',
      shell: process.platform === 'win32',
      env,
    },
  ),
]

waitForUrl(webUrl).then((ready) => {
  if (ready) {
    console.log(`Tarayıcı açılıyor: ${webUrl}`)
    openBrowser(webUrl)
  }
})

function shutdown() {
  for (const kid of kids) kid.kill()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
