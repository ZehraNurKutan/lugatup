import nodemailer from 'nodemailer'
import { writeOutbox } from './store.js'

export function mailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
}

function transporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false') === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

export async function sendDailyEmail({ email, subject, html, text, date }) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER || 'LugatUp <lugatup@localhost>'

  if (!mailConfigured()) {
    const filename = `${date}-${email.replace(/[^a-z0-9._-]/gi, '_')}.html`
    const filePath = writeOutbox(filename, html)
    return {
      delivered: false,
      preview: true,
      filePath,
      message: 'SMTP ayarlı değil. E-posta önizlemesi kaydedildi.',
    }
  }

  await transporter().sendMail({ from, to: email, subject, html, text })
  return { delivered: true, preview: false, message: 'E-posta gönderildi.' }
}
