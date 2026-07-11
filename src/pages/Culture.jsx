import { useMemo, useState } from 'react'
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
} from '@chakra-ui/react'
import { FiCheckCircle, FiAlertCircle, FiClipboard, FiSend } from 'react-icons/fi'
import { useApp } from '../context/AppContext.jsx'
import { cultureGuide } from '../data/cultureGuide.js'
import { conciergeChat } from '../lib/api.js'
import { languages } from '../i18n/strings.js'
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js'
import SectionHeading from '../components/common/SectionHeading.jsx'
import { MotionBox, fadeUp, stagger, popIn } from '../components/common/motion.js'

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

  const ask = async (e) => {
    e?.preventDefault?.()
    const text = q.trim()
    if (!text) return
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
    <Container maxW="1200px" px={{ base: 4, md: 6 }} py={{ base: 8, md: 14 }}>
      <SectionHeading kicker={t('nav.culture')} title={t('culture.title')} subtitle={t('culture.subtitle')} maxW="720px" />

      {/* Ask anything */}
      <MotionBox
        variants={fadeUp}
        initial="hidden"
        animate="show"
        bg="ocean.900"
        color="sand.100"
        borderRadius="3xl"
        p={{ base: 5, md: 7 }}
        mb={12}
        maxW="820px"
        mx="auto"
      >
        <HStack mb={3}>
          <Text fontSize="2xl">🌺</Text>
          <Heading size="sm">Ask Isa anything about life in the DR</Heading>
        </HStack>
        {chat.length > 0 && (
          <VStack align="stretch" spacing={3} mb={4} maxH="280px" overflowY="auto">
            {chat.map((m, i) => (
              <Box
                key={i}
                alignSelf={m.role === 'user' ? 'flex-end' : 'flex-start'}
                bg={m.role === 'user' ? 'ocean.500' : 'whiteAlpha.200'}
                px={4}
                py={2.5}
                borderRadius="2xl"
                maxW="85%"
              >
                <Text fontSize="sm" whiteSpace="pre-wrap">
                  {m.content}
                </Text>
              </Box>
            ))}
            {busy && (
              <Box alignSelf="flex-start" bg="whiteAlpha.200" px={4} py={2.5} borderRadius="2xl">
                <Text fontSize="sm" opacity={0.7}>
                  {t('concierge.thinking')}
                </Text>
              </Box>
            )}
          </VStack>
        )}
        <form onSubmit={ask}>
          <HStack>
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="e.g. Can foreigners really own a beachfront condo?"
              borderRadius="full"
              bg="whiteAlpha.200"
              border="none"
              _placeholder={{ color: 'whiteAlpha.700' }}
            />
            <IconButton type="submit" aria-label="Send" icon={<FiSend />} variant="coral" borderRadius="full" isDisabled={!q.trim() || busy} />
          </HStack>
        </form>
      </MotionBox>

      {/* Guide cards */}
      <MotionBox variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }}>
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
          {cultureGuide.map((c) => (
            <MotionBox
              key={c.id}
              variants={popIn}
              bg="white"
              _dark={{ bg: 'gray.800' }}
              borderRadius="2xl"
              p={6}
              boxShadow="soft"
            >
              <HStack mb={3} spacing={3}>
                <Text fontSize="3xl">{c.emoji}</Text>
                <Heading size="md">{c.title}</Heading>
              </HStack>
              <Text color="ocean.700" _dark={{ color: 'sand.200' }} mb={5}>
                {c.lead}
              </Text>
              <VStack align="stretch" spacing={4}>
                <InsightList icon={FiCheckCircle} color="palm.500" title={t('culture.opportunities')} items={c.opportunities} />
                <InsightList icon={FiAlertCircle} color="coral.400" title={t('culture.considerations')} items={c.considerations} />
                <InsightList icon={FiClipboard} color="ocean.500" title={t('culture.prepare')} items={c.prepare} />
              </VStack>
            </MotionBox>
          ))}
        </SimpleGrid>
      </MotionBox>
    </Container>
  )
}
