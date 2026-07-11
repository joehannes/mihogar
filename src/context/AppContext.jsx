import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { strings as baseStrings } from '../i18n/strings.js'
import { translateDict } from '../lib/api.js'

const AppContext = createContext(null)

const LS = {
  lang: 'mihogar.lang',
  voice: 'mihogar.voice',
  profile: 'mihogar.profile',
  i18n: (l) => `mihogar.i18n.${l}`,
}

function load(key, fallback) {
  try {
    const v = localStorage.getItem(key)
    return v === null ? fallback : JSON.parse(v)
  } catch {
    return fallback
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota / privacy mode */
  }
}

export function AppProvider({ children }) {
  const [language, setLanguageState] = useState(() => load(LS.lang, 'en'))
  const [dict, setDict] = useState(baseStrings)
  const [translating, setTranslating] = useState(false)

  const [voiceEnabled, setVoiceEnabled] = useState(() => load(LS.voice, true))
  const [profile, setProfile] = useState(() => load(LS.profile, {}))

  // Persist small bits of state.
  useEffect(() => save(LS.voice, voiceEnabled), [voiceEnabled])
  useEffect(() => save(LS.profile, profile), [profile])

  // Realtime UI translation with localStorage caching (KV caches server-side).
  const applyLanguage = useCallback(async (lang) => {
    if (lang === 'en') {
      setDict(baseStrings)
      return
    }
    const cached = load(LS.i18n(lang), null)
    if (cached) {
      // Merge over base so any newly-added keys still resolve.
      setDict({ ...baseStrings, ...cached })
      return
    }
    setTranslating(true)
    try {
      const { dict: translated } = await translateDict(lang, baseStrings)
      const merged = { ...baseStrings, ...translated }
      setDict(merged)
      save(LS.i18n(lang), translated)
    } catch {
      setDict(baseStrings) // graceful: stay in English
    } finally {
      setTranslating(false)
    }
  }, [])

  useEffect(() => {
    applyLanguage(language)
  }, [language, applyLanguage])

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang)
    save(LS.lang, lang)
  }, [])

  const t = useCallback((key) => dict[key] || baseStrings[key] || key, [dict])

  const patchProfile = useCallback((patch) => {
    setProfile((prev) => ({ ...prev, ...patch }))
  }, [])

  const resetProfile = useCallback(() => setProfile({}), [])

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t,
      translating,
      voiceEnabled,
      setVoiceEnabled,
      profile,
      setProfile,
      patchProfile,
      resetProfile,
    }),
    [language, setLanguage, t, translating, voiceEnabled, profile, patchProfile, resetProfile],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
