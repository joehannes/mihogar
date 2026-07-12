import { useCallback, useEffect, useRef, useState } from 'react'

// Free, built-in text-to-speech via the browser's SpeechSynthesis API. We pick
// the best available voice for the requested locale, preferring higher-quality
// "enhanced"/local voices when the platform offers them (macOS/iOS Siri voices,
// Google/Microsoft neural voices, etc.).
export function useSpeechSynthesis() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const [voices, setVoices] = useState([])
  const [speaking, setSpeaking] = useState(false)
  const utterRef = useRef(null)

  useEffect(() => {
    if (!supported) return
    const load = () => setVoices(window.speechSynthesis.getVoices())
    load()
    window.speechSynthesis.addEventListener('voiceschanged', load)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load)
  }, [supported])

  const pickVoice = useCallback(
    (locale) => {
      if (!voices.length) return null
      const lang = (locale || 'en-US').toLowerCase()
      const base = lang.split('-')[0]
      const score = (v) => {
        const vlang = v.lang.toLowerCase()
        let s = 0
        if (vlang === lang) s += 6
        else if (vlang.startsWith(base)) s += 3
        // Prefer richer voices when the name hints at it.
        if (/enhanced|premium|neural|natural|siri|google|microsoft/i.test(v.name)) s += 2
        if (v.localService) s += 1
        return s
      }
      return [...voices].sort((a, b) => score(b) - score(a))[0] || null
    },
    [voices],
  )

  const cancel = useCallback(() => {
    if (!supported) return
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [supported])

  // `onEnd` fires once the utterance has actually finished playing — the hook
  // for "speak, then listen" conversational flows. It is NOT fired when the
  // utterance is cut short by a newer speak()/cancel(), so an interrupted
  // sentence never double-advances the flow.
  const speak = useCallback(
    (text, { locale = 'en-US', rate = 1, pitch = 1, onEnd } = {}) => {
      if (!supported || !text) {
        onEnd?.()
        return
      }
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(String(text))
      const v = pickVoice(locale)
      if (v) u.voice = v
      u.lang = v ? v.lang : locale
      u.rate = rate
      u.pitch = pitch
      u.onstart = () => setSpeaking(true)
      u.onend = () => {
        setSpeaking(false)
        onEnd?.()
      }
      u.onerror = (e) => {
        setSpeaking(false)
        if (e.error !== 'interrupted' && e.error !== 'canceled') onEnd?.()
      }
      utterRef.current = u
      window.speechSynthesis.speak(u)
    },
    [supported, pickVoice],
  )

  return { supported, voices, speaking, speak, cancel }
}
