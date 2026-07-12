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
  Divider,
  Badge,
  SimpleGrid,
  Icon,
  useToast,
} from '@chakra-ui/react'
import { FiSend, FiRefreshCw, FiMic, FiGlobe, FiMapPin } from 'react-icons/fi'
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
import IsaAvatar from '../components/concierge/IsaAvatar.jsx'
import QuestionStage from '../components/concierge/QuestionStage.jsx'
import ListingGrid from '../components/listings/ListingGrid.jsx'
import TypingDots from '../components/common/TypingDots.jsx'
import { MotionBox, fadeUp, stagger } from '../components/common/motion.js'
import { DotGrid, FloatingBlob } from '../components/decor/Patterns.jsx'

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
  // The voice-input controller isn't created until below (it needs
  // handleFreeAnswer); earlier callbacks reach it through this ref.
  const voiceCtlRef = useRef(null)
  // True once the user has explicitly enabled the mic — the gate for
  // hands-free auto-listening after Isa finishes a question.
  const micAutoRef = useRef(false)

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])
  useEffect(() => {
    stepRef.current = stepIndex
  }, [stepIndex])

  // Speak, then continue the flow. Falls back to a short pause when TTS is
  // off or unavailable, and a watchdog keeps the conversation moving even if
  // a TTS engine never reports the end of an utterance.
  const say = useCallback(
    (text, onEnd) => {
      if (voiceEnabled && synth.supported && text) {
        let done = false
        const once = onEnd
          ? () => {
              if (done) return
              done = true
              onEnd()
            }
          : undefined
        synth.speak(text, { locale, onEnd: once })
        if (once) setTimeout(once, Math.min(15000, 2500 + String(text).length * 90))
      } else if (onEnd) {
        setTimeout(onEnd, 900)
      }
    },
    [voiceEnabled, synth, locale],
  )

  // Open the mic hands-free — only mid-discovery, only when the user chose
  // voice, and never while Isa is still talking (say() calls this on end).
  // Restricted to the on-device speech-recognition mode: it stops itself on
  // silence, whereas the Whisper/recorder fallback would record until tapped.
  const autoListen = useCallback(() => {
    const v = voiceCtlRef.current
    if (!v) return
    if (phaseRef.current !== 'chat') return
    if (!micAutoRef.current || v.mode !== 'speech' || v.listening) return
    v.start()
  }, [])

  const pushAssistant = useCallback(
    (content, { speak = true, onSpoken } = {}) => {
      setMessages((m) => [...m, { id: nextId(), kind: 'assistant', content }])
      if (speak) say(content, onSpoken)
      else if (onSpoken) setTimeout(onSpoken, 400)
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

  // Silence Isa when the visitor navigates away mid-sentence.
  useEffect(() => () => synth.cancel(), [synth])

  const currentStep = discoverySchema[stepIndex]

  // Ask a discovery question. The words live on the QuestionStage (handwritten,
  // beside the imagery) rather than in the transcript — the voice leads. When
  // Isa finishes speaking, the mic opens by itself.
  const askStep = useCallback(
    (i) => {
      const step = discoverySchema[i]
      if (!step) return
      voiceCtlRef.current?.stop() // never listen to our own voice
      const text = `${step.question} ${step.subtitle || ''}`.trim()
      say(text, autoListen)
    },
    [say, autoListen],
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

      const primary = step.options.find((o) => o.value === values[0])
      pushNugget(primary?.nugget, primary?.emoji)
      if (insight) pushNugget(insight, '💡')

      const idx = stepRef.current
      // Let Isa finish her reaction before she asks the next question.
      if (reply) pushAssistant(reply, { onSpoken: () => advance(idx, updated) })
      else advance(idx, updated)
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
            { onSpoken: autoListen },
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
            { onSpoken: autoListen },
          )
      } finally {
        setThinking(false)
      }
    },
    [applyMatch, language, profile, pushAssistant, pushUser, results],
  )

  const voice = useVoiceInput({ lang: locale, onFinal: handleFreeAnswer })
  voiceCtlRef.current = voice

  const startConversation = useCallback(
    async (withMic) => {
      resetProfile()
      setMessages([])
      setResults(null)
      setStepIndex(0)
      setPhase('chat')
      micAutoRef.current = false
      if (withMic) {
        const ok = await voice.requestPermission()
        micAutoRef.current = ok
        if (!ok)
          toast({
            title: t('concierge.mic.skip'),
            status: 'info',
            duration: 2500,
            isClosable: true,
          })
      }
      // One natural breath: intro → first question → mic opens by itself.
      const intro = t('concierge.intro')
      pushAssistant(intro, { onSpoken: () => askStep(0) })
    },
    [resetProfile, voice, toast, t, pushAssistant, askStep],
  )

  const restart = useCallback(() => {
    synth.cancel()
    voice.stop()
    micAutoRef.current = false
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

  const isaStatus = thinking || searching ? t('concierge.thinking') : voice.listening ? t('concierge.listening') : 'online'

  return (
    <Box
      position="relative"
      overflow="hidden"
      bgGradient="linear(180deg, #e6fbfd 0%, #fdfaf3 40%, #fff2ee 100%)"
      _dark={{ bgGradient: 'linear(180deg, var(--chakra-colors-gray-900), var(--chakra-colors-gray-800))' }}
      minH="70vh"
    >
      <DotGrid />
      <FloatingBlob top="-60px" left="-80px" size="320px" from="#22bccf" opacity={0.35} />
      <FloatingBlob top="30%" right="-100px" size="360px" from="#ff9a78" opacity={0.3} delay={1.4} />

      <Container maxW="860px" px={{ base: 3, md: 6 }} py={{ base: 8, md: 12 }} position="relative">
        {/* Header — Isa introduces herself */}
        <MotionBox variants={stagger} initial="hidden" animate="show" textAlign="center" mb={8}>
          <MotionBox variants={fadeUp} display="flex" justifyContent="center" mb={4}>
            <IsaAvatar size="72px" pulse={phase !== 'welcome'} />
          </MotionBox>
          <MotionBox variants={fadeUp}>
            <Badge
              bg="whiteAlpha.700"
              _dark={{ bg: 'whiteAlpha.200', color: 'sand.100' }}
              color="ocean.700"
              border="1px solid"
              borderColor="ocean.100"
              borderRadius="full"
              px={3}
              py={1}
              fontSize="xs"
              textTransform="none"
              backdropFilter="blur(8px)"
              mb={3}
            >
              ✨ {t('concierge.badge')}
            </Badge>
            <Heading size={{ base: 'lg', md: 'xl' }}>{t('concierge.title')}</Heading>
          </MotionBox>
        </MotionBox>

        {/* Progress — the journey to your home */}
        {phase !== 'welcome' && (
          <MotionBox initial={{ opacity: 0 }} animate={{ opacity: 1 }} mb={6}>
            <Flex align="center" gap={3}>
              <Box flex="1" h="8px" borderRadius="full" bg="whiteAlpha.800" _dark={{ bg: 'whiteAlpha.200' }} overflow="hidden" boxShadow="inner">
                <MotionBox
                  h="100%"
                  borderRadius="full"
                  bgGradient="linear(to-r, ocean.400, coral.400)"
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                />
              </Box>
              <Text fontSize="xs" fontWeight={700} color="ocean.600" _dark={{ color: 'sand.200' }} minW="34px" textAlign="right">
                {progress}%
              </Text>
            </Flex>
          </MotionBox>
        )}

        {phase === 'welcome' ? (
          <WelcomeCard onStart={startConversation} voiceSupported={voice.supported} />
        ) : (
          <MotionBox
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            bg="whiteAlpha.800"
            _dark={{ bg: 'blackAlpha.500', borderColor: 'whiteAlpha.200' }}
            backdropFilter="blur(18px)"
            borderRadius="3xl"
            boxShadow="lifted"
            overflow="hidden"
            border="1px solid"
            borderColor="whiteAlpha.800"
          >
            {/* Identity strip */}
            <Flex
              align="center"
              gap={3}
              px={{ base: 4, md: 6 }}
              py={3}
              bgGradient="linear(to-r, ocean.900, ocean.700)"
              color="sand.100"
            >
              <IsaAvatar size="36px" fontSize="md" pulse={false} />
              <Box lineHeight={1.2}>
                <Text fontWeight={700} fontSize="sm">
                  Isa
                </Text>
                <HStack spacing={1.5}>
                  <Box w="6px" h="6px" borderRadius="full" bg="palm.300" boxShadow="0 0 6px rgba(102,208,143,0.9)" />
                  <Text fontSize="xs" color="ocean.100">
                    {isaStatus}
                  </Text>
                </HStack>
              </Box>
            </Flex>

            {/* The matter at hand — imagery first, Isa's words handwritten beside it */}
            {phase === 'chat' && currentStep && (
              <Box px={{ base: 4, md: 6 }} pt={5} pb={2}>
                <QuestionStage step={currentStep} speaking={synth.speaking} listening={voice.listening} />
              </Box>
            )}

            {/* Conversation stream — the secondary written trace */}
            <Box
              ref={scrollRef}
              maxH={phase === 'chat' ? { base: '24vh', md: '26vh' } : { base: '46vh', md: '50vh' }}
              overflowY="auto"
              px={{ base: 4, md: 6 }}
              py={4}
            >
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
                    <TypingDots color="var(--chakra-colors-ocean-500)" />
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

            <Divider borderColor="ocean.100" _dark={{ borderColor: 'whiteAlpha.200' }} />

            {/* Input dock */}
            <Box px={{ base: 4, md: 6 }} py={5} bg="whiteAlpha.600" _dark={{ bg: 'whiteAlpha.50' }}>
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
                        bg="white"
                        _dark={{ bg: 'whiteAlpha.100' }}
                        border="1px solid"
                        borderColor="ocean.100"
                        _focus={{ borderColor: 'ocean.400', boxShadow: '0 0 0 3px rgba(14,163,184,0.2)' }}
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
          </MotionBox>
        )}

        {/* Profile + results */}
        {phase !== 'welcome' && (
          <Box mt={6}>
            <ProfileSummary profile={profile} />
          </Box>
        )}

        {phase === 'results' && (
          <MotionBox variants={fadeUp} initial="hidden" animate="show" mt={10}>
            <HStack justify="space-between" mb={5} flexWrap="wrap" gap={2}>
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

const welcomeFeatures = [
  { icon: FiMic, key: 'concierge.welcome.voice', gradient: 'linear(135deg, ocean.400, ocean.600)' },
  { icon: FiGlobe, key: 'concierge.welcome.lang', gradient: 'linear(135deg, coral.300, coral.500)' },
  { icon: FiMapPin, key: 'concierge.welcome.local', gradient: 'linear(135deg, palm.400, palm.600)' },
]

function WelcomeCard({ onStart, voiceSupported }) {
  const { t } = useApp()
  return (
    <MotionBox
      variants={fadeUp}
      initial="hidden"
      animate="show"
      bg="whiteAlpha.800"
      _dark={{ bg: 'blackAlpha.500', borderColor: 'whiteAlpha.200' }}
      backdropFilter="blur(18px)"
      borderRadius="3xl"
      boxShadow="lifted"
      border="1px solid"
      borderColor="whiteAlpha.800"
      overflow="hidden"
      position="relative"
    >
      <Box aria-hidden position="absolute" top={0} left={0} right={0} h="4px" bgGradient="linear(to-r, ocean.400, coral.400, sand.400)" />
      <Box p={{ base: 6, md: 10 }} textAlign="center">
        <Text fontFamily="accent" fontSize={{ base: '2xl', md: '3xl' }} color="coral.400" mb={4}>
          {t('concierge.meet')}
        </Text>
        <Text fontSize={{ base: 'md', md: 'lg' }} color="ocean.800" _dark={{ color: 'sand.100' }} maxW="580px" mx="auto" lineHeight={1.75}>
          {t('concierge.intro')}
        </Text>

        <SimpleGrid columns={3} spacing={3} maxW="480px" mx="auto" mt={8}>
          {welcomeFeatures.map((f, i) => (
            <MotionBox
              key={f.key}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.1, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <VStack spacing={2}>
                <Flex w="44px" h="44px" align="center" justify="center" borderRadius="xl" bgGradient={f.gradient} color="white" boxShadow="soft">
                  <Icon as={f.icon} boxSize="18px" />
                </Flex>
                <Text fontSize="xs" fontWeight={600} color="ocean.700" _dark={{ color: 'sand.200' }}>
                  {t(f.key)}
                </Text>
              </VStack>
            </MotionBox>
          ))}
        </SimpleGrid>

        <MotionBox
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.45 }}
          mt={8}
          p={5}
          borderRadius="2xl"
          bgGradient="linear(135deg, ocean.50, sand.100)"
          _dark={{ bgGradient: 'linear(135deg, whiteAlpha.100, whiteAlpha.50)' }}
          maxW="520px"
          mx="auto"
          border="1px solid"
          borderColor="ocean.100"
        >
          <Text fontWeight={600} color="ocean.800" _dark={{ color: 'sand.100' }} mb={4}>
            🎙️ {t('concierge.mic.ask')}
          </Text>
          <HStack justify="center" spacing={3} flexWrap="wrap">
            <Button variant="solid" size="lg" leftIcon={<FiMic />} onClick={() => onStart(true)} isDisabled={!voiceSupported}>
              {t('concierge.mic.allow')}
            </Button>
            <Button variant="ghostLine" size="lg" onClick={() => onStart(false)}>
              {t('concierge.mic.skip')}
            </Button>
          </HStack>
          {!voiceSupported && (
            <Text fontSize="xs" color="gray.500" mt={3}>
              Your browser doesn’t expose a microphone here — tapping works everywhere.
            </Text>
          )}
        </MotionBox>
      </Box>
    </MotionBox>
  )
}
