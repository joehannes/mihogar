import { useCallback, useEffect, useRef, useState } from 'react'
import { transcribe } from '../lib/api.js'

// Unified voice input. Prefers the free, on-device Web Speech API
// (SpeechRecognition). When the browser lacks it (desktop Firefox, some iOS
// configs) it transparently records with MediaRecorder and posts the audio to
// the Whisper-backed /api/stt Function. One interface either way.
//
// Options: { lang = 'en-US', onFinal(text) }
export function useVoiceInput({ lang = 'en-US', onFinal } = {}) {
  const SR =
    typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
  const speechSupported = !!SR
  const mediaSupported =
    typeof navigator !== 'undefined' &&
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function' &&
    typeof window !== 'undefined' &&
    'MediaRecorder' in window
  const supported = speechSupported || mediaSupported

  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [error, setError] = useState('')
  const [permission, setPermission] = useState('unknown') // unknown | granted | denied
  const [busy, setBusy] = useState(false) // transcribing (whisper path)

  const recognitionRef = useRef(null)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const streamRef = useRef(null)
  const onFinalRef = useRef(onFinal)
  const langRef = useRef(lang)
  useEffect(() => {
    onFinalRef.current = onFinal
  }, [onFinal])
  useEffect(() => {
    langRef.current = lang
  }, [lang])

  const requestPermission = useCallback(async () => {
    if (!mediaSupported && !speechSupported) {
      setPermission('denied')
      return false
    }
    // Speech-only browsers prompt on start(); but if we have getUserMedia we can
    // pre-prompt for a smoother, explicit consent step.
    if (mediaSupported) {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true })
        s.getTracks().forEach((t) => t.stop())
        setPermission('granted')
        return true
      } catch {
        setPermission('denied')
        return false
      }
    }
    setPermission('granted')
    return true
  }, [mediaSupported, speechSupported])

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        /* noop */
      }
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop()
      } catch {
        /* noop */
      }
    }
  }, [])

  const startSpeech = useCallback(() => {
    const rec = new SR()
    rec.lang = langRef.current
    rec.interimResults = true
    rec.continuous = false
    rec.maxAlternatives = 1
    let finalText = ''
    rec.onresult = (e) => {
      let interimText = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) finalText += r[0].transcript
        else interimText += r[0].transcript
      }
      setInterim(interimText)
    }
    rec.onerror = (e) => {
      setError(e.error || 'speech error')
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setPermission('denied')
      setListening(false)
    }
    rec.onend = () => {
      setListening(false)
      setInterim('')
      const text = finalText.trim()
      if (text && onFinalRef.current) onFinalRef.current(text)
    }
    recognitionRef.current = rec
    setError('')
    setInterim('')
    setListening(true)
    rec.start()
  }, [SR])

  const startWhisper = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      setPermission('granted')
      const mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : ''
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
      chunksRef.current = []
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size) chunksRef.current.push(e.data)
      }
      rec.onstop = async () => {
        setListening(false)
        streamRef.current?.getTracks().forEach((t) => t.stop())
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' })
        if (!blob.size) return
        setBusy(true)
        try {
          const { text } = await transcribe(blob)
          if (text && onFinalRef.current) onFinalRef.current(text)
        } catch (err) {
          setError(err.message || 'transcription failed')
        } finally {
          setBusy(false)
        }
      }
      recorderRef.current = rec
      setError('')
      setListening(true)
      rec.start()
    } catch {
      setPermission('denied')
      setError('Microphone permission denied')
      setListening(false)
    }
  }, [])

  const start = useCallback(() => {
    if (listening) return
    if (speechSupported) startSpeech()
    else if (mediaSupported) startWhisper()
    else setError('Voice input is not supported on this browser')
  }, [listening, speechSupported, mediaSupported, startSpeech, startWhisper])

  useEffect(() => () => stop(), [stop])

  return {
    supported,
    mode: speechSupported ? 'speech' : mediaSupported ? 'whisper' : 'none',
    listening,
    interim,
    busy,
    error,
    permission,
    requestPermission,
    start,
    stop,
  }
}
