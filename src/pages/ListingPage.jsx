import { useEffect, useState, useMemo } from 'react'
import {
  Box,
  Container,
  Grid,
  GridItem,
  Heading,
  Text,
  HStack,
  VStack,
  Badge,
  Button,
  Icon,
  Divider,
  Input,
  IconButton,
  Skeleton,
} from '@chakra-ui/react'
import { FiMapPin, FiArrowLeft, FiSend, FiVolume2, FiMail, FiMic, FiMicOff } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { fetchListing } from '../lib/api.js'
import { conciergeChat } from '../lib/api.js'
import { seedListings, areaMeta } from '../data/seedListings.js'
import { formatPrice, priceSuffix, typeLabel } from '../lib/format.js'
import { explainFit } from '../lib/matching.js'
import { languages } from '../i18n/strings.js'
import { waLink, mailtoLink } from '../config.js'
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js'
import { useVoiceInput } from '../hooks/useVoiceInput.js'
import Gallery from '../components/listings/Gallery.jsx'
import AmenityChips from '../components/listings/AmenityChips.jsx'
import IsaAvatar from '../components/concierge/IsaAvatar.jsx'
import TypingDots from '../components/common/TypingDots.jsx'
import { DotGrid } from '../components/decor/Patterns.jsx'
import { MotionBox, fadeUp } from '../components/common/motion.js'

export default function ListingPage() {
  const { id } = useParams()
  const { t, profile, language, voiceEnabled } = useApp()
  const synth = useSpeechSynthesis()
  const locale = useMemo(() => languages.find((l) => l.code === language)?.speech || 'en-US', [language])

  const [listing, setListing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [ask, setAsk] = useState('')
  const [answer, setAnswer] = useState('')
  const [asking, setAsking] = useState(false)

  useEffect(() => {
    let alive = true
    setLoading(true)
    fetchListing(id)
      .then((d) => alive && setListing(d.listing))
      .catch(() => alive && setListing(seedListings.find((l) => l.id === id) || null))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [id])

  const askIsa = async (raw) => {
    const q = String(raw ?? ask).trim()
    if (!q || !listing) return
    setAsk('')
    setAsking(true)
    setAnswer('')
    const context = `Home: ${listing.title}. Type: ${listing.type}, ${listing.transaction}. Price: ${formatPrice(
      listing,
    )}${priceSuffix(listing, '/mo')}. Location: ${listing.location}. Beds ${listing.beds}, baths ${listing.baths}, ${listing.sizeM2}m². Amenities: ${(listing.amenities || []).join(', ')}. ${listing.description}`
    try {
      const data = await conciergeChat({ answer: q, language, context, profile })
      setAnswer(data.reply || '')
      if (voiceEnabled && synth.supported && data.reply) synth.speak(data.reply, { locale })
    } catch {
      setAnswer(
        'I can answer live once the AI service is connected. In the meantime, the details above cover the essentials.',
      )
    } finally {
      setAsking(false)
    }
  }
  const doAsk = (e) => {
    e?.preventDefault?.()
    askIsa()
  }

  // Speak your question about this exact home.
  const voice = useVoiceInput({ lang: locale, onFinal: askIsa })

  if (loading) {
    return (
      <Container maxW="1100px" px={{ base: 4, md: 6 }} py={10}>
        <Skeleton height="360px" borderRadius="2xl" mb={6} />
        <Skeleton height="28px" width="60%" mb={3} />
        <Skeleton height="18px" width="40%" />
      </Container>
    )
  }

  if (!listing) {
    return (
      <Container maxW="700px" px={6} py={20} textAlign="center">
        <Text fontSize="4xl" mb={3}>
          🏝️
        </Text>
        <Heading size="md" mb={4}>
          This home isn’t available.
        </Heading>
        <Button as={RouterLink} to="/browse" variant="soft" leftIcon={<FiArrowLeft />}>
          {t('listing.back')}
        </Button>
      </Container>
    )
  }

  const why = explainFit(listing, profile)

  const facts = [
    { label: 'Type', value: typeLabel(listing.type) },
    { label: 'Bedrooms', value: listing.beds || null },
    { label: 'Bathrooms', value: listing.baths || null },
    { label: 'Living area', value: listing.sizeM2 ? `${listing.sizeM2} m²` : null },
    { label: 'Lot', value: listing.lotM2 ? `${listing.lotM2} m²` : null },
    { label: 'Year built', value: listing.yearBuilt || null },
    { label: 'HOA / month', value: listing.hoaMonthly ? `$${listing.hoaMonthly}` : null },
    { label: 'Area', value: areaMeta[listing.area] || listing.area },
  ].filter((f) => f.value)

  return (
    <Box
      position="relative"
      bgGradient="linear(180deg, #e6fbfd 0%, #fdfaf3 380px)"
      _dark={{ bgGradient: 'linear(180deg, #0d3f47 0%, var(--chakra-colors-gray-900) 380px)' }}
    >
      <DotGrid />
    <Container maxW="1100px" px={{ base: 4, md: 6 }} py={{ base: 6, md: 10 }} position="relative">
      <Button as={RouterLink} to="/browse" variant="ghost" size="sm" leftIcon={<FiArrowLeft />} mb={5}>
        {t('listing.back')}
      </Button>

      <Grid templateColumns={{ base: '1fr', lg: '1.4fr 1fr' }} gap={{ base: 6, lg: 10 }}>
        <GridItem>
          <MotionBox variants={fadeUp} initial="hidden" animate="show">
            <Gallery images={listing.images} seed={listing.id} type={listing.type} alt={listing.title} />
          </MotionBox>
        </GridItem>

        <GridItem>
          <MotionBox variants={fadeUp} initial="hidden" animate="show">
            <HStack spacing={2} mb={3}>
              <Badge bg={listing.transaction === 'rent' ? 'coral.400' : 'ocean.500'} color="white" borderRadius="full" px={3} py={1} textTransform="none">
                {listing.transaction === 'rent' ? t('browse.filter.rent') : t('browse.filter.sale')}
              </Badge>
              {listing.confotur && (
                <Badge bg="palm.500" color="white" borderRadius="full" px={3} py={1} textTransform="none">
                  {t('listing.confotur')}
                </Badge>
              )}
            </HStack>

            <Heading size={{ base: 'lg', md: 'xl' }}>{listing.title}</Heading>
            <HStack color="gray.500" mt={2}>
              <Icon as={FiMapPin} />
              <Text>{listing.location || areaMeta[listing.area]}</Text>
            </HStack>

            <Text fontSize="3xl" fontWeight={800} color="ocean.600" mt={4}>
              {formatPrice(listing)}
              <Text as="span" fontSize="md" fontWeight={500} color="gray.500">
                {priceSuffix(listing, t('listing.month'))}
              </Text>
            </Text>

            <HStack spacing={6} mt={4} fontWeight={600} color="ocean.800" _dark={{ color: 'sand.100' }}>
              <Text>{typeLabel(listing.type)}</Text>
              {listing.beds > 0 && <Text>🛏 {listing.beds}</Text>}
              {listing.baths > 0 && <Text>🛁 {listing.baths}</Text>}
              {listing.sizeM2 > 0 && <Text>📐 {listing.sizeM2}m²</Text>}
            </HStack>

            {/* Why it fits */}
            <Box mt={6} p={4} borderRadius="xl" bg="ocean.50" _dark={{ bg: 'whiteAlpha.100' }}>
              <Text fontSize="xs" fontWeight={800} letterSpacing="0.1em" textTransform="uppercase" color="ocean.600" mb={1}>
                {t('listing.whyfits')}
              </Text>
              <Text color="ocean.900" _dark={{ color: 'sand.100' }}>
                💡 {why}
              </Text>
            </Box>

            <EnquiryCard listing={listing} />
          </MotionBox>
        </GridItem>
      </Grid>

      {/* Description + amenities */}
      <Box mt={{ base: 8, md: 12 }}>
        <Grid templateColumns={{ base: '1fr', lg: '1.4fr 1fr' }} gap={{ base: 6, lg: 10 }}>
          <GridItem>
            <Heading size="md" mb={3}>
              About this home
            </Heading>
            <Text color="ocean.800" _dark={{ color: 'sand.200' }} lineHeight={1.7} whiteSpace="pre-wrap">
              {listing.description}
            </Text>

            {/* Facts grid */}
            <Grid templateColumns={{ base: '1fr 1fr', sm: 'repeat(4, 1fr)' }} gap={3} mt={8}>
              {facts.map((f) => (
                <Box
                  key={f.label}
                  bg="white"
                  _dark={{ bg: 'whiteAlpha.100', borderColor: 'whiteAlpha.200' }}
                  border="1px solid"
                  borderColor="ocean.50"
                  borderRadius="xl"
                  px={3}
                  py={2.5}
                >
                  <Text fontSize="2xs" textTransform="uppercase" letterSpacing="0.08em" color="gray.500" fontWeight={700}>
                    {f.label}
                  </Text>
                  <Text fontWeight={700} color="ocean.800" _dark={{ color: 'sand.100' }} fontSize="sm" mt={0.5}>
                    {f.value}
                  </Text>
                </Box>
              ))}
            </Grid>

            <Heading size="sm" mt={8} mb={3}>
              {t('listing.amenities')}
            </Heading>
            <AmenityChips amenities={listing.amenities} />
          </GridItem>

          {/* Ask Isa about this home */}
          <GridItem>
            <Box
              bgGradient="linear(160deg, ocean.900, #0c4a54)"
              color="sand.100"
              borderRadius="2xl"
              p={5}
              boxShadow="lifted"
              position="sticky"
              top="88px"
              overflow="hidden"
            >
              <Box aria-hidden position="absolute" top="-40px" right="-40px" w="160px" h="160px" borderRadius="full" bgGradient="radial(rgba(255,154,120,0.35), transparent 70%)" filter="blur(10px)" pointerEvents="none" />
              <HStack mb={1} spacing={3} position="relative">
                <IsaAvatar size="44px" fontSize="lg" pulse={false} />
                <Box>
                  <Heading size="sm">{t('listing.ask')}</Heading>
                  <Text fontFamily="accent" fontSize="md" color="coral.300">
                    Isa knows this home
                  </Text>
                </Box>
              </HStack>
              <Box mt={4} position="relative">
                <form onSubmit={doAsk}>
                  <HStack>
                    {voice.supported && (
                      <IconButton
                        aria-label={t('concierge.speak')}
                        icon={voice.listening ? <FiMicOff /> : <FiMic />}
                        variant={voice.listening ? 'coral' : 'glass'}
                        borderRadius="full"
                        onClick={() => (voice.listening ? voice.stop() : voice.start())}
                        isDisabled={asking}
                      />
                    )}
                    <Input
                      value={ask}
                      onChange={(e) => setAsk(e.target.value)}
                      placeholder={voice.listening ? `🎙 ${voice.interim || t('concierge.listening')}` : t('concierge.type')}
                      borderRadius="full"
                      bg="whiteAlpha.200"
                      border="1px solid"
                      borderColor={voice.listening ? 'coral.300' : 'whiteAlpha.300'}
                      _placeholder={{ color: 'whiteAlpha.700' }}
                      _focus={{ borderColor: 'coral.300', boxShadow: '0 0 0 2px rgba(255,154,120,0.35)' }}
                    />
                    <IconButton type="submit" aria-label={t('concierge.send')} icon={<FiSend />} variant="coral" borderRadius="full" isDisabled={!ask.trim() || asking} />
                  </HStack>
                </form>
                {(asking || answer) && (
                  <MotionBox initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} mt={4} p={4} borderRadius="xl" bg="whiteAlpha.200">
                    {asking ? (
                      <TypingDots color="rgba(255,255,255,0.85)" />
                    ) : (
                      <VStack align="stretch" spacing={2}>
                        <Text fontSize="sm" lineHeight={1.6}>
                          {answer}
                        </Text>
                        {synth.supported && voiceEnabled && (
                          <Button size="xs" variant="glass" leftIcon={<FiVolume2 />} alignSelf="flex-start" onClick={() => synth.speak(answer, { locale })}>
                            Replay
                          </Button>
                        )}
                      </VStack>
                    )}
                  </MotionBox>
                )}
                <Divider my={4} borderColor="whiteAlpha.300" />
                <Button as={RouterLink} to="/concierge" variant="glass" size="sm" w="100%">
                  {t('nav.concierge')}
                </Button>
              </Box>
            </Box>
          </GridItem>
        </Grid>
      </Box>
    </Container>
    </Box>
  )
}

// Real-world enquiry: compose once, send via WhatsApp or email — the two
// channels people here actually answer. No backend required; the message
// carries the listing title and link so the agent knows exactly what it's about.
function EnquiryCard({ listing }) {
  const { t } = useApp()
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  const compose = () => {
    const url = typeof window !== 'undefined' ? window.location.href : ''
    const who = name.trim() ? `${t('enquiry.iam')} ${name.trim()}. ` : ''
    const note = message.trim() ? `\n\n${message.trim()}` : ''
    return `${who}${t('enquiry.interested')} "${listing.title}" (${formatPrice(listing)}).\n${url}${note}`
  }

  return (
    <Box mt={6} p={5} borderRadius="2xl" bg="white" _dark={{ bg: 'whiteAlpha.100', borderColor: 'whiteAlpha.200' }} border="1px solid" borderColor="ocean.100" boxShadow="soft">
      <Heading size="sm" mb={1}>
        {t('listing.enquire')}
      </Heading>
      <Text fontSize="sm" color="gray.500" mb={4}>
        {t('enquiry.subtitle')}
      </Text>
      <VStack spacing={3} align="stretch">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('enquiry.name')}
          borderRadius="xl"
          bg="sand.50"
          _dark={{ bg: 'whiteAlpha.100' }}
        />
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t('enquiry.message')}
          borderRadius="xl"
          bg="sand.50"
          _dark={{ bg: 'whiteAlpha.100' }}
        />
        <HStack spacing={3}>
          <Button
            as="a"
            href={waLink(compose())}
            target="_blank"
            rel="noopener noreferrer"
            flex="1"
            leftIcon={<FaWhatsapp />}
            bg="#25D366"
            color="white"
            borderRadius="full"
            _hover={{ bg: '#1ebe5b', transform: 'translateY(-1px)' }}
            transition="all 0.2s"
          >
            WhatsApp
          </Button>
          <Button
            as="a"
            href={mailtoLink(`${t('enquiry.subject')}: ${listing.title}`, compose())}
            flex="1"
            leftIcon={<FiMail />}
            variant="solid"
            borderRadius="full"
          >
            {t('enquiry.email')}
          </Button>
        </HStack>
      </VStack>
    </Box>
  )
}
