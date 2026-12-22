export function speakTurkish(text: string) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'tr-TR'
  utterance.rate = 0.92
  const voices = window.speechSynthesis.getVoices()
  const turkish = voices.find((voice) => voice.lang.toLowerCase().startsWith('tr'))
  if (turkish) utterance.voice = turkish
  window.speechSynthesis.speak(utterance)
}
