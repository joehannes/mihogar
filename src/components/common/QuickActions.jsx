import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Flex, HStack, VStack, Text, Input, IconButton, Tooltip } from '@chakra-ui/react'
import { AnimatePresence } from 'framer-motion'
import { FaWhatsapp } from 'react-icons/fa'
import { FiSend, FiX, FiMic, FiMicOff } from 'react-icons/fi'
import { useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext.jsx'
import { languages } from '../../i18n/strings.js'
import { conciergeChat } from '../../lib/api.js'
import { waLink } from '../../config.js'
import { useVoiceInput } from '../../hooks/useVoiceInput.js'
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis.js'
import IsaAvatar from '../concierge/IsaAvatar.jsx'
import TypingDots from './TypingDots.jsx'
import { MotionBox } from './motion.js'

// Two always-there ways to get help, floating bottom-right on every page:
//   💬 WhatsApp — straight to a human
//   🌺 Ask Isa  — a pocket-size AI chat (type or speak) without leaving the page
// Hidden on /concierge (that IS the full Isa experience) and /admin.

const GENERAL_CONTEXT =
  'You are answering general questions about living, renting and buying property in the Dominican Republic, especially the Bávaro / Punta Cana area. Be practical, warm and concise.'

export default function QuickActions() {
  const { t, language, voiceEnabled, profile } = useApp()
  const location = useLocation()
  const synth = useSpeechSynthesis()
  const locale = useMemo(() => languages.find((l) => l.code === language)?.speech || 'en-US', [language])

  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [chat, setChat] = useState([]) // {role, content}
  const [busy, setBusy] = useState(false)
  const scrollRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [chat, busy])

  // Close the panel when navigating.
  useEffect(() => {
    setOpen(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  const send = async (raw) => {
    const text = String(raw ?? q).trim()
    if (!text || busy) return
    setQ('')
    setChat((c) => [...c, { role: 'user', content: text }])
    setBusy(true)
    try {
      const data = await conciergeChat({ answer: text, language, context: GENERAL_CONTEXT, profile })
      setChat((c) => [...c, { role: 'assistant', content: data.reply || '…' }])
      if (voiceEnabled && synth.supported && data.reply) synth.speak(data.reply, { locale })
    } catch {
      setChat((c) => [
        ...c,
        { role: 'assistant', content: t('quick.offline') },
      ])
    } finally {
      setBusy(false)
    }
  }

  const voice = useVoiceInput({ lang: locale, onFinal: send })

  const hidden = /^\/(concierge|admin)/.test(location.pathname)
  if (hidden) return null

  const waMessage = t('quick.wa.prefill')

  return (
    <Box position="fixed" bottom={{ base: 4, md: 6 }} right={{ base: 4, md: 6 }} zIndex={35}>
      {/* Isa mini chat panel */}
      <AnimatePresence>
        {open && (
          <MotionBox
            key="panel"
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            position="absolute"
            bottom="calc(100% + 12px)"
            right={0}
            w={{ base: 'calc(100vw - 32px)', sm: '360px' }}
            bgGradient="linear(165deg, ocean.900, #0c4a54)"
            color="sand.100"
            borderRadius="2xl"
            boxShadow="0 30px 80px -20px rgba(0,0,0,0.55)"
            border="1px solid"
            borderColor="whiteAlpha.300"
            overflow="hidden"
          >
            <Flex align="center" gap={3} px={4} py={3} bg="whiteAlpha.100">
              <IsaAvatar size="36px" fontSize="md" pulse={false} />
              <Box flex="1" lineHeight={1.2}>
                <Text fontWeight={700} fontSize="sm">
                  Isa
                </Text>
                <Text fontFamily="accent" fontSize="sm" color="coral.300">
                  {t('quick.isa.tag')}
                </Text>
              </Box>
              <IconButton aria-label="Close" icon={<FiX />} size="sm" variant="ghost" color="sand.100" borderRadius="full" onClick={() => setOpen(false)} />
            </Flex>

            <Box ref={scrollRef} maxH="300px" minH="120px" overflowY="auto" px={4} py={3}>
              {chat.length === 0 && (
                <Text fontSize="sm" color="whiteAlpha.800" lineHeight={1.6}>
                  {t('quick.isa.hello')}
                </Text>
              )}
              <VStack align="stretch" spacing={2.5} mt={chat.length ? 0 : 3}>
                {chat.map((m, i) => (
                  <Box
                    key={i}
                    alignSelf={m.role === 'user' ? 'flex-end' : 'flex-start'}
                    bgGradient={m.role === 'user' ? 'linear(135deg, ocean.400, ocean.600)' : undefined}
                    bg={m.role === 'user' ? undefined : 'whiteAlpha.200'}
                    px={3.5}
                    py={2}
                    borderRadius="xl"
                    maxW="85%"
                  >
                    <Text fontSize="sm" whiteSpace="pre-wrap" lineHeight={1.55}>
                      {m.content}
                    </Text>
                  </Box>
                ))}
                {busy && (
                  <Box alignSelf="flex-start" bg="whiteAlpha.200" px={3.5} py={2.5} borderRadius="xl">
                    <TypingDots color="rgba(255,255,255,0.85)" />
                  </Box>
                )}
                {voice.listening && (
                  <Box alignSelf="flex-end" px={3.5} py={2} borderRadius="xl" bg="whiteAlpha.100">
                    <Text fontSize="sm" opacity={0.75}>
                      🎙 {voice.interim || t('concierge.listening')}
                    </Text>
                  </Box>
                )}
              </VStack>
            </Box>

            <Flex
              as="form"
              onSubmit={(e) => {
                e.preventDefault()
                send()
              }}
              gap={2}
              px={3}
              py={3}
              bg="blackAlpha.300"
            >
              {voice.supported && (
                <IconButton
                  aria-label={t('concierge.speak')}
                  icon={voice.listening ? <FiMicOff /> : <FiMic />}
                  borderRadius="full"
                  variant={voice.listening ? 'coral' : 'glass'}
                  onClick={() => (voice.listening ? voice.stop() : voice.start())}
                  isDisabled={busy}
                />
              )}
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('quick.isa.placeholder')}
                size="md"
                borderRadius="full"
                bg="whiteAlpha.200"
                border="1px solid"
                borderColor="whiteAlpha.300"
                _placeholder={{ color: 'whiteAlpha.600' }}
                _focus={{ borderColor: 'coral.300', boxShadow: '0 0 0 2px rgba(255,154,120,0.35)' }}
              />
              <IconButton type="submit" aria-label={t('concierge.send')} icon={<FiSend />} variant="coral" borderRadius="full" isDisabled={!q.trim() || busy} />
            </Flex>
          </MotionBox>
        )}
      </AnimatePresence>

      {/* FAB stack */}
      <VStack spacing={3} align="flex-end">
        <Tooltip label={t('quick.wa.tooltip')} placement="left" hasArrow>
          <MotionBox whileHover={{ scale: 1.08, y: -2 }} whileTap={{ scale: 0.94 }}>
            <IconButton
              as="a"
              href={waLink(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              icon={<FaWhatsapp size="22px" />}
              w="52px"
              h="52px"
              borderRadius="full"
              bg="#25D366"
              color="white"
              boxShadow="0 12px 30px -8px rgba(37,211,102,0.6)"
              _hover={{ bg: '#1ebe5b' }}
            />
          </MotionBox>
        </Tooltip>
        <Tooltip label={t('quick.isa.tooltip')} placement="left" hasArrow isDisabled={open}>
          <MotionBox whileHover={{ scale: 1.08, y: -2 }} whileTap={{ scale: 0.94 }} position="relative">
            {!open && (
              <MotionBox
                aria-hidden
                position="absolute"
                inset={0}
                borderRadius="full"
                bgGradient="linear(135deg, coral.300, coral.500)"
                initial={{ scale: 1, opacity: 0.4 }}
                animate={{ scale: 1.35, opacity: 0 }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            <IconButton
              aria-label={t('quick.isa.tooltip')}
              icon={open ? <FiX size="20px" /> : <Text fontSize="24px">🌺</Text>}
              w="52px"
              h="52px"
              borderRadius="full"
              bgGradient="linear(135deg, coral.300, coral.500)"
              color="white"
              boxShadow="coralGlow"
              _hover={{ bgGradient: 'linear(135deg, coral.400, coral.600)' }}
              onClick={() => setOpen((v) => !v)}
            />
          </MotionBox>
        </Tooltip>
      </VStack>
    </Box>
  )
}
