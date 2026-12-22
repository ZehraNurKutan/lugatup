let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  return ctx
}

function tone(frequency: number, duration: number, type: OscillatorType, gainValue: number, delay = 0) {
  const context = audio()
  if (!context) return
  const osc = context.createOscillator()
  const gain = context.createGain()
  osc.type = type
  osc.frequency.value = frequency
  gain.gain.value = gainValue
  osc.connect(gain)
  gain.connect(context.destination)
  const start = context.currentTime + delay
  osc.start(start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.stop(start + duration + 0.02)
}

export function playCorrect() {
  tone(660, 0.12, 'sine', 0.05)
  tone(880, 0.16, 'sine', 0.05, 0.1)
}

export function playWrong() {
  tone(220, 0.18, 'square', 0.03)
  tone(160, 0.22, 'square', 0.03, 0.12)
}

export function playComplete() {
  tone(523, 0.12, 'triangle', 0.05)
  tone(659, 0.12, 'triangle', 0.05, 0.1)
  tone(784, 0.2, 'triangle', 0.05, 0.2)
}

export function playTap() {
  tone(420, 0.05, 'sine', 0.025)
}
