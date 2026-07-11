import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Box,
  Container,
  Flex,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Input,
  IconButton,
  Progress,
  Divider,
  useToast,
} from '@chakra-ui/react'
import { FiSend, FiRefreshCw } from 'react-icons/fi'
import { Link as RouterLink } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { languages } from '../i18n/strings.js'
import { discoverySchema } from '../data/discoverySchema.js'
import { conciergeChat, conciergeSearch } from '../lib/api.js'
import { rankListings, explainFit } from '../lib/matching.js'
import { seedListings } from '../data/seedListings.js'
import { useVoiceInput } from '../hooks/useVoiceInput.js'
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js'
import MessageBubble from '../components/concierge/MessageBubble.jsx'
import NuggetCard from '../components/concierge/NuggetCard.jsx'
import VoiceOrb from '../components/concierge/VoiceOrb.jsx'
import OptionChips from '../components/concierge/OptionChips.jsx'
import ProfileSummary from '../components/concierge/ProfileSummary.jsx'
import ListingGrid from '../components/listings/ListingGrid.jsx'
import { MotionBox, fadeUp } from '../components/common/motion.js'

let msgId = 0
const nextId = () => `m${++msgId}`

export default function Concierge() {
  const { t, language, voiceEnabled, profile, patchProfile, resetProfile } = useApp()
  const toast = useToast()
  const synth = useSpeechSynthesis()
  const locale = useMemo(() => languages.find((l) => l.code === language)?.speech || 'en-US', [language])

  const [phase, setPhase] = useState('welcome') // welcome | chat | results
  const [stepIndex, setStepIndex] = useState(0)
  const [messages, setMessages] = useState([])
  const [thinking, setThinking] = useState(false)
  const [typed, setTyped] = useState('')
  const [results, setResults] = useState(null)
  const [searching, setSearching] = useState(false)

  const scrollRef = useRef(null)
  const phaseRef = useRef(phase)
  const stepRef = useRef(stepIndex)
  useEffect(() => {
    phaseRef.current = phase
  }, [phase])
  useEffect(() => {
    stepRef.current = stepIndex
  }, [stepIndex])

  const say = useCallback(
    (text) => {
      if (voiceEnabled && synth.supported && text) synth.speak(text, { locale })
    },
    [voiceEnabled, synth, locale],
  )

  const pushAssistant = useCallback(
    (content, { speak = true } = {}) => {
      setMessages((m) => [...m, { id: nextId(), kind: 'assistant', content }])
      if (speak) say(content)
    },
    [say],
  )
  const pushUser = useCallback((content) => setMessages((m) => [...m, { id: nextId(), kind: 'user', content }]), [])
  const pushNugget = useCallback(
    (content, emoji) => content && setMessages((m) => [...m, { id: nextId(), kind: 'nugget', content, emoji }]),
    [],
  )

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, thinking, phase])

  const currentStep = discoverySchema[stepIndex]

  const askStep = useCallback(
    (i) => {
      const step = discoverySchema[i]
      if (!step) return
      const text = `${step.question} ${step.subtitle || ''}`.trim()
      pushAssistant(text)
    },
    [pushAssistant],
  )

  const finishFlow = useCallback(
    async (finalProfile) => {
      setPhase('results')
      setSearching(true)
      const closing =
        language === 'es'
          ? '¡Perfecto! Con lo que me contaste, aquí están las casas que mejor encajan contigo.'
          : 'Perfect — based on everything you told me, here are the homes that fit you best.'
      pushAssistant(closing)
      try {
        const data = await conciergeSearch({ profile: finalProfile, language })
        setResults(data.results || [])
      } catch {
        // Offline / no functions: rank locally against seed data.
        const ranked = rankListings(seedListings, finalProfile, { limit: 6 })
          .filter((l) => l._score > -2)
          .map((l) => ({ ...l, why: explainFit(l, finalProfile) }))
        setResults(ranked)
      } finally {
        setSearching(false)
      }
    },
    [language, pushAssistant],
  )

  const advance = useCallback(
    (fromIndex, updatedProfile) => {
      const next = fromIndex + 1
      if (next >= discoverySchema.length) {
        finishFlow(updatedProfile)
      } else {
        setStepIndex(next)
        setTimeout(() => askStep(next), 450)
      }
    },
    [askStep, finishFlow],
  )

  // Apply a set of matched option values for the current step.
  const applyMatch = useCallback(
    (step, values, { reply, insight } = {}) => {
      const patch = { [step.field]: step.multi ? values : values[0] }
      patchProfile(patch)
      const updated = { ...profile, ...patch }

      if (reply) pushAssistant(reply)
      const primary = step.options.find((o) => o.value === values[0])
      pushNugget(primary?.nugget, primary?.emoji)
      if (insight) pushNugget(insight, '💡')

      const idx = stepRef.current
      advance(idx, updated)
    },
    [patchProfile, profile, pushAssistant, pushNugget, advance],
  )

  // Tap path — instant, no neurons.
  const handleChipAnswer = useCallback(
    (values) => {
      const step = discoverySchema[stepRef.current]
      const labels = values.map((v) => step.options.find((o) => o.value === v)?.label).filter(Boolean)
      pushUser(labels.join(', '))
      applyMatch(step, values)
    },
    [applyMatch, pushUser],
  )

  // Voice / free-text path — AI interprets the answer.
  const handleFreeAnswer = useCallback(
    async (text) => {
      const clean = String(text || '').trim()
      if (!clean) return

      // Results phase → open Q&A.
      if (phaseRef.current === 'results') {
        pushUser(clean)
        setThinking(true)
        try {
          const context = (results || [])
            .slice(0, 4)
            .map((l) => `${l.title} — ${l.type}, ${l.location}, $${l.price}`)
            .join('\n')
          const data = await conciergeChat({ answer: clean, language, context, profile })
          pushAssistant(data.reply || '…')
        } catch {
          pushAssistant(
            language === 'es'
              ? 'Puedo responder mejor cuando la IA esté conectada. Mientras tanto, revisa las casas de arriba.'
              : 'I can answer better once the AI service is connected. Meanwhile, take a look at the homes above.',
          )
        } finally {
          setThinking(false)
        }
        return
      }

      // Discovery phase.
      const step = discoverySchema[stepRef.current]
      if (!step) return
      pushUser(clean)
      setThinking(true)
      try {
        const data = await conciergeChat({ step, answer: clean, language, profile })
        const matched = Array.isArray(data.matched) ? data.matched : []
        if (matched.length === 0) {
          pushAssistant(
            data.reply ||
              (language === 'es' ? '¿Podrías decirlo de otra forma?' : 'Could you say that another way?'),
          )
        } else {
          applyMatch(step, matched, { reply: data.reply, insight: data.insight })
        }
      } catch {
        // Fallback: keyword match locally.
        const lower = ` ${clean.toLowerCase()} `
        const hit = step.options.find((o) =>
          [o.value, o.label, ...(o.keywords || [])].some((k) => lower.includes(String(k).toLowerCase())),
        )
        if (hit) applyMatch(step, [hit.value])
        else
          pushAssistant(
            language === 'es' ? 'No estoy segura — ¿puedes elegir una opción?' : "I'm not sure — could you pick an option?",
          )
      } finally {
        setThinking(false)
      }
    },
    [applyMatch, language, profile, pushAssistant, pushUser, results],
  )

  const voice = useVoiceInput({ lang: locale, onFinal: handleFreeAnswer })

  const startConversation = useCallback(
    async (withMic) => {
      resetProfile()
      setMessages([])
      setResults(null)
      setStepIndex(0)
      setPhase('chat')
      if (withMic) {
        const ok = await voice.requestPermission()
        if (!ok)
          toast({
            title: t('concierge.mic.skip'),
            status: 'info',
            duration: 2500,
            isClosable: true,
          })
      }
      const intro = t('concierge.intro')
      pushAssistant(intro)
      setTimeout(() => askStep(0), 700)
    },
    [resetProfile, voice, toast, t, pushAssistant, askStep],
  )

  const restart = useCallback(() => {
    synth.cancel()
    voice.stop()
    setPhase('welcome')
    setMessages([])
    setResults(null)
    setStepIndex(0)
    resetProfile()
  }, [synth, voice, resetProfile])

  const submitTyped = useCallback(
    (e) => {
      e?.preventDefault?.()
      const text = typed.trim()
      if (!text) return
      setTyped('')
      handleFreeAnswer(text)
    },
    [typed, handleFreeAnswer],
  )

  const progress = phase === 'results' ? 100 : Math.round((stepIndex / discoverySchema.length) * 100)

  const orbLabel = voice.busy
    ? t('concierge.thinking')
    : voice.listening
      ? t('concierge.listening')
      : voice.supported
        ? t('concierge.speak')
        : 'Voice not supported'

  return (
    <Box bgGradient="linear(to-b, ocean.50, sand.50)" _dark={{ bgGradient: 'linear(to-b, gray.900, gray.800)' }}>
      <Container maxW="820px" px={{ base: 3, md: 6 }} py={{ base: 6, md: 10 }}>
        <MotionBox variants={fadeUp} initial="hidden" animate="show" textAlign="center" mb={6}>
          <Heading size={{ base: 'lg', md: 'xl' }}>{t('concierge.title')}</Heading>
        </MotionBox>

        {/* Progress */}
        {phase !== 'welcome' && (
          <Progress
            value={progress}
            size="sm"
            borderRadius="full"
            mb={5}
            colorScheme="teal"
            bg="ocean.100"
            sx={{ '& > div': { background: 'linear-gradient(90deg,#0ea3b8,#ff7a59)' } }}
          />
        )}

        {phase === 'welcome' ? (
          <WelcomeCard onStart={startConversation} voiceSupported={voice.supported} />
        ) : (
          <Box
            bg="white"
            _dark={{ bg: 'gray.800' }}
            borderRadius="3xl"
            boxShadow="soft"
            overflow="hidden"
            border="1px solid"
            borderColor="ocean.100"
          >
            {/* Conversation stream */}
            <Box ref={scrollRef} maxH={{ base: '46vh', md: '52vh' }} overflowY="auto" px={{ base: 4, md: 6 }} py={5}>
              <VStack align="stretch" spacing={4}>
                {messages.map((m) =>
                  m.kind === 'nugget' ? (
                    <NuggetCard key={m.id} emoji={m.emoji}>
                      {m.content}
                    </NuggetCard>
                  ) : (
                    <MessageBubble key={m.id} role={m.kind}>
                      {m.content}
                    </MessageBubble>
                  ),
                )}
                {(thinking || searching) && (
                  <MessageBubble role="assistant">
                    <Text as="span" opacity={0.7}>
                      {t('concierge.thinking')}
                    </Text>
                  </MessageBubble>
                )}
                {voice.listening && voice.interim && (
                  <MessageBubble role="user">
                    <Text as="span" opacity={0.7}>
                      {voice.interim}…
                    </Text>
                  </MessageBubble>
                )}
              </VStack>
            </Box>

            <Divider borderColor="ocean.100" />

            {/* Input dock */}
            <Box px={{ base: 4, md: 6 }} py={5}>
              {phase === 'chat' && currentStep && !thinking && (
                <MotionBox key={currentStep.id} variants={fadeUp} initial="hidden" animate="show" mb={5}>
                  <OptionChips step={currentStep} onAnswer={handleChipAnswer} />
                </MotionBox>
              )}

              <Flex direction={{ base: 'column', sm: 'row' }} align="center" gap={4} justify="center">
                <VoiceOrb
                  listening={voice.listening}
                  thinking={voice.busy}
                  supported={voice.supported}
                  disabled={thinking || searching}
                  onClick={() => (voice.listening ? voice.stop() : voice.start())}
                  label={orbLabel}
                />
                <Box flex="1" w="100%">
                  <form onSubmit={submitTyped}>
                    <HStack>
                      <Input
                        value={typed}
                        onChange={(e) => setTyped(e.target.value)}
                        placeholder={t('concierge.type')}
                        borderRadius="full"
                        bg="sand.50"
                        _dark={{ bg: 'whiteAlpha.100' }}
                        isDisabled={thinking || searching}
                      />
                      <IconButton
                        type="submit"
                        aria-label={t('concierge.send')}
                        icon={<FiSend />}
                        variant="coral"
                        borderRadius="full"
                        isDisabled={!typed.trim() || thinking || searching}
                      />
                    </HStack>
                  </form>
                  {voice.error && voice.permission === 'denied' && (
                    <Text fontSize="xs" color="coral.500" mt={2}>
                      🎙️ {t('concierge.mic.skip')} — you can still type.
                    </Text>
                  )}
                </Box>
              </Flex>
            </Box>
          </Box>
        )}

        {/* Profile + results */}
        {phase !== 'welcome' && (
          <Box mt={6}>
            <ProfileSummary profile={profile} />
          </Box>
        )}

        {phase === 'results' && (
          <MotionBox variants={fadeUp} initial="hidden" animate="show" mt={8}>
            <HStack justify="space-between" mb={4} flexWrap="wrap" gap={2}>
              <Heading size="md">{t('concierge.results')}</Heading>
              <HStack>
                <Button as={RouterLink} to="/browse" variant="soft" size="sm">
                  {t('concierge.seeAll')}
                </Button>
                <Button leftIcon={<FiRefreshCw />} variant="ghostLine" size="sm" onClick={restart}>
                  {t('concierge.restart')}
                </Button>
              </HStack>
            </HStack>
            {searching ? (
              <Text color="gray.500">{t('common.loading')}</Text>
            ) : (
              <ListingGrid listings={results || []} emptyLabel={t('browse.empty')} />
            )}
          </MotionBox>
        )}
      </Container>
    </Box>
  )
}

function WelcomeCard({ onStart, voiceSupported }) {
  const { t } = useApp()
  return (
    <MotionBox
      variants={fadeUp}
      initial="hidden"
      animate="show"
      bg="white"
      _dark={{ bg: 'gray.800' }}
      borderRadius="3xl"
      boxShadow="soft"
      p={{ base: 6, md: 10 }}
      textAlign="center"
      border="1px solid"
      borderColor="ocean.100"
    >
      <Text fontSize="5xl" mb={2}>
        🌺
      </Text>
      <Text fontSize={{ base: 'md', md: 'lg' }} color="ocean.800" _dark={{ color: 'sand.100' }} maxW="560px" mx="auto">
        {t('concierge.intro')}
      </Text>
      <Box mt={6} p={4} borderRadius="xl" bg="ocean.50" _dark={{ bg: 'whiteAlpha.100' }} maxW="520px" mx="auto">
        <Text fontWeight={600} color="ocean.800" _dark={{ color: 'sand.100' }} mb={3}>
          🎙️ {t('concierge.mic.ask')}
        </Text>
        <HStack justify="center" spacing={3} flexWrap="wrap">
          <Button variant="solid" onClick={() => onStart(true)} isDisabled={!voiceSupported}>
            {t('concierge.mic.allow')}
          </Button>
          <Button variant="ghostLine" onClick={() => onStart(false)}>
            {t('concierge.mic.skip')}
          </Button>
        </HStack>
        {!voiceSupported && (
          <Text fontSize="xs" color="gray.500" mt={3}>
            Your browser doesn’t expose a microphone here — tapping works everywhere.
          </Text>
        )}
      </Box>
    </MotionBox>
  )
}
