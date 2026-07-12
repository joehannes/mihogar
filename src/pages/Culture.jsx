import { useMemo, useRef, useState, useEffect } from 'react'
import {
  Box,
  Container,
  Heading,
  Text,
  SimpleGrid,
  VStack,
  HStack,
  List,
  ListItem,
  ListIcon,
  Input,
  IconButton,
  Icon,
  Wrap,
  WrapItem,
  Button,
  Badge,
  Flex,
} from '@chakra-ui/react'
import { FiCheckCircle, FiAlertCircle, FiClipboard, FiSend, FiMessageCircle } from 'react-icons/fi'
import { useApp } from '../context/AppContext.jsx'
import { cultureGuide } from '../data/cultureGuide.js'
import { conciergeChat } from '../lib/api.js'
import { languages } from '../i18n/strings.js'
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js'
import SectionHeading from '../components/common/SectionHeading.jsx'
import TypingDots from '../components/common/TypingDots.jsx'
import IsaAvatar from '../components/concierge/IsaAvatar.jsx'
import { MotionBox, fadeUp, stagger, popIn, viewportOnce } from '../components/common/motion.js'
import { WaveLines, FloatingBlob, PalmFrond } from '../components/decor/Patterns.jsx'

function InsightList({ icon, color, title, items }) {
  if (!items?.length) return null
  return (
    <Box>
      <HStack mb={2} color={color}>
        <Icon as={icon} />
        <Text fontSize="xs" fontWeight={800} letterSpacing="0.08em" textTransform="uppercase">
          {title}
        </Text>
      </HStack>
      <List spacing={1.5}>
        {items.map((it, i) => (
          <ListItem key={i} fontSize="sm" color="ocean.800" _dark={{ color: 'sand.200' }} display="flex">
            <ListIcon as={icon} color={color} mt={1} />
            <Text>{it}</Text>
          </ListItem>
        ))}
      </List>
    </Box>
  )
}

export default function Culture() {
  const { t, language, voiceEnabled } = useApp()
  const synth = useSpeechSynthesis()
  const locale = useMemo(() => languages.find((l) => l.code === language)?.speech || 'en-US', [language])
  const [q, setQ] = useState('')
  const [chat, setChat] = useState([]) // {role, content}
  const [busy, setBusy] = useState(false)
  const chatRef = useRef(null)

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
  }, [chat, busy])

  const suggested = [t('culture.ask.q1'), t('culture.ask.q2'), t('culture.ask.q3'), t('culture.ask.q4')]

  const ask = async (e, preset) => {
    e?.preventDefault?.()
    const text = (preset ?? q).trim()
    if (!text || busy) return
    setQ('')
    setChat((c) => [...c, { role: 'user', content: text }])
    setBusy(true)
    try {
      const data = await conciergeChat({
        answer: text,
        language,
        context:
          'You are answering general questions about living, renting and buying property in the Dominican Republic, especially the Bávaro / Punta Cana area. Be practical and encouraging.',
      })
      setChat((c) => [...c, { role: 'assistant', content: data.reply || '…' }])
      if (voiceEnabled && synth.supported && data.reply) synth.speak(data.reply, { locale })
    } catch {
      setChat((c) => [
        ...c,
        { role: 'assistant', content: 'I can answer live once the AI service is connected — the guides below still cover the essentials.' },
      ])
    } finally {
      setBusy(false)
    }
  }

  return (
    <Box>
      {/* ASK ISA — the AI guide, front and centre */}
      <Box
        position="relative"
        overflow="hidden"
        bgGradient="linear(165deg, ocean.900 0%, #0c4a54 60%, ocean.800 100%)"
        color="sand.100"
      >
        <WaveLines color="rgba(147,230,239,0.08)" />
        <FloatingBlob top="-80px" left="-80px" size="340px" from="#0ea3b8" opacity={0.4} />
        <FloatingBlob bottom="-100px" right="-60px" size="380px" from="#ff9a78" opacity={0.3} delay={1.2} />
        <PalmFrond color="rgba(147,230,239,0.1)" size="240px" top="20px" right="-30px" rotate={22} display={{ base: 'none', lg: 'block' }} />

        <Container maxW="900px" px={{ base: 4, md: 6 }} py={{ base: 12, md: 16 }} position="relative">
          <MotionBox variants={stagger} initial="hidden" animate="show" textAlign="center" mb={8}>
            <MotionBox variants={fadeUp} display="flex" justifyContent="center" mb={5}>
              <IsaAvatar size="76px" />
            </MotionBox>
            <MotionBox variants={fadeUp}>
              <Badge
                bg="whiteAlpha.200"
                color="ocean.100"
                border="1px solid"
                borderColor="whiteAlpha.300"
                borderRadius="full"
                px={3}
                py={1}
                fontSize="xs"
                textTransform="none"
                backdropFilter="blur(8px)"
                mb={4}
              >
                <HStack spacing={1.5} as="span" display="inline-flex" alignItems="center">
                  <Box as="span" w="7px" h="7px" borderRadius="full" bg="palm.300" boxShadow="0 0 8px rgba(102,208,143,0.9)" />
                  <span>{t('culture.ask.badge')}</span>
                </HStack>
              </Badge>
              <Heading size={{ base: 'lg', md: 'xl' }} lineHeight={1.15}>
                {t('culture.ask.title')}
              </Heading>
            </MotionBox>
            <MotionBox variants={fadeUp}>
              <Text mt={4} color="sand.300" maxW="620px" mx="auto" lineHeight={1.75}>
                {t('culture.ask.subtitle')}
              </Text>
            </MotionBox>
          </MotionBox>

          <MotionBox
            variants={fadeUp}
            initial="hidden"
            animate="show"
            bg="whiteAlpha.100"
            backdropFilter="blur(16px)"
            border="1px solid"
            borderColor="whiteAlpha.300"
            borderRadius="3xl"
            p={{ base: 4, md: 6 }}
            boxShadow="0 30px 80px -30px rgba(0,0,0,0.5)"
          >
            {chat.length === 0 && (
              <Box mb={5} textAlign="center">
                <HStack justify="center" mb={3} color="ocean.200" fontSize="sm">
                  <Icon as={FiMessageCircle} />
                  <Text fontWeight={600}>{t('culture.ask.try')}</Text>
                </HStack>
                <Wrap justify="center" spacing={2}>
                  {suggested.map((s) => (
                    <WrapItem key={s}>
                      <Button
                        size="sm"
                        variant="glass"
                        fontWeight={500}
                        whiteSpace="normal"
                        h="auto"
                        py={2}
                        onClick={() => ask(null, s)}
                      >
                        {s}
                      </Button>
                    </WrapItem>
                  ))}
                </Wrap>
              </Box>
            )}

            {chat.length > 0 && (
              <VStack ref={chatRef} align="stretch" spacing={3} mb={4} maxH="320px" overflowY="auto" pr={1}>
                {chat.map((m, i) => (
                  <MotionBox
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    alignSelf={m.role === 'user' ? 'flex-end' : 'flex-start'}
                    maxW="85%"
                  >
                    <HStack align="flex-end" spacing={2} flexDirection={m.role === 'user' ? 'row-reverse' : 'row'}>
                      {m.role !== 'user' && (
                        <Flex w={8} h={8} flexShrink={0} align="center" justify="center" borderRadius="full" bgGradient="linear(135deg, coral.300, coral.500)" fontSize="md">
                          🌺
                        </Flex>
                      )}
                      <Box
                        bgGradient={m.role === 'user' ? 'linear(135deg, ocean.400, ocean.600)' : undefined}
                        bg={m.role === 'user' ? undefined : 'whiteAlpha.200'}
                        px={4}
                        py={2.5}
                        borderRadius="2xl"
                        borderBottomRightRadius={m.role === 'user' ? 'sm' : '2xl'}
                        borderBottomLeftRadius={m.role === 'user' ? '2xl' : 'sm'}
                      >
                        <Text fontSize="sm" whiteSpace="pre-wrap" lineHeight={1.6}>
                          {m.content}
                        </Text>
                      </Box>
                    </HStack>
                  </MotionBox>
                ))}
                {busy && (
                  <Box alignSelf="flex-start" bg="whiteAlpha.200" px={4} py={3} borderRadius="2xl" borderBottomLeftRadius="sm">
                    <TypingDots color="rgba(255,255,255,0.8)" />
                  </Box>
                )}
              </VStack>
            )}

            <form onSubmit={ask}>
              <HStack>
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t('culture.ask.placeholder')}
                  borderRadius="full"
                  bg="whiteAlpha.200"
                  border="1px solid"
                  borderColor="whiteAlpha.300"
                  _placeholder={{ color: 'whiteAlpha.700' }}
                  _focus={{ borderColor: 'coral.300', boxShadow: '0 0 0 2px rgba(255,154,120,0.35)', bg: 'whiteAlpha.300' }}
                  size="lg"
                />
                <IconButton
                  type="submit"
                  aria-label="Send"
                  icon={<FiSend />}
                  variant="coral"
                  borderRadius="full"
                  size="lg"
                  isDisabled={!q.trim() || busy}
                />
              </HStack>
            </form>
          </MotionBox>
        </Container>
      </Box>

      {/* Guides */}
      <Container maxW="1200px" px={{ base: 4, md: 6 }} py={{ base: 14, md: 20 }}>
        <SectionHeading kicker={t('nav.culture')} title={t('culture.title')} subtitle={t('culture.subtitle')} maxW="720px" />

        <MotionBox variants={stagger} initial="hidden" whileInView="show" viewport={viewportOnce}>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={{ base: 6, md: 8 }}>
            {cultureGuide.map((c) => (
              <MotionBox
                key={c.id}
                variants={popIn}
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                bg="white"
                _dark={{ bg: 'gray.800' }}
                borderRadius="2xl"
                p={{ base: 6, md: 8 }}
                boxShadow="soft"
                position="relative"
                overflow="hidden"
              >
                <Box aria-hidden position="absolute" top={0} left={0} right={0} h="4px" bgGradient="linear(to-r, ocean.400, coral.400, sand.400)" />
                <HStack mb={4} spacing={4}>
                  <Flex w={14} h={14} flexShrink={0} align="center" justify="center" borderRadius="2xl" bgGradient="linear(135deg, ocean.50, sand.100)" _dark={{ bgGradient: 'linear(135deg, whiteAlpha.100, whiteAlpha.200)' }} fontSize="3xl">
                    {c.emoji}
                  </Flex>
                  <Heading size="md">{c.title}</Heading>
                </HStack>
                <Text color="ocean.700" _dark={{ color: 'sand.200' }} mb={6} lineHeight={1.7}>
                  {c.lead}
                </Text>
                <VStack align="stretch" spacing={5}>
                  <InsightList icon={FiCheckCircle} color="palm.500" title={t('culture.opportunities')} items={c.opportunities} />
                  <InsightList icon={FiAlertCircle} color="coral.400" title={t('culture.considerations')} items={c.considerations} />
                  <InsightList icon={FiClipboard} color="ocean.500" title={t('culture.prepare')} items={c.prepare} />
                </VStack>
              </MotionBox>
            ))}
          </SimpleGrid>
        </MotionBox>
      </Container>
    </Box>
  )
}
