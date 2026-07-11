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
  useToast,
  Skeleton,
} from '@chakra-ui/react'
import { FiMapPin, FiArrowLeft, FiSend, FiVolume2 } from 'react-icons/fi'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { fetchListing } from '../lib/api.js'
import { conciergeChat } from '../lib/api.js'
import { seedListings, areaMeta } from '../data/seedListings.js'
import { formatPrice, priceSuffix, typeLabel } from '../lib/format.js'
import { explainFit } from '../lib/matching.js'
import { languages } from '../i18n/strings.js'
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js'
import Gallery from '../components/listings/Gallery.jsx'
import AmenityChips from '../components/listings/AmenityChips.jsx'
import { MotionBox, fadeUp } from '../components/common/motion.js'

export default function ListingPage() {
  const { id } = useParams()
  const { t, profile, language, voiceEnabled } = useApp()
  const toast = useToast()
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

  const doAsk = async (e) => {
    e?.preventDefault?.()
    const q = ask.trim()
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

  return (
    <Container maxW="1100px" px={{ base: 4, md: 6 }} py={{ base: 6, md: 10 }}>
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

            <Button
              mt={5}
              w="100%"
              variant="coral"
              onClick={() =>
                toast({
                  title: t('listing.enquire'),
                  description: 'Add your agency’s contact flow here (email / WhatsApp).',
                  status: 'info',
                  duration: 3000,
                  isClosable: true,
                })
              }
            >
              {t('listing.enquire')}
            </Button>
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

            <Heading size="sm" mt={8} mb={3}>
              {t('listing.amenities')}
            </Heading>
            <AmenityChips amenities={listing.amenities} />
          </GridItem>

          {/* Ask the concierge */}
          <GridItem>
            <Box bg="white" _dark={{ bg: 'gray.800' }} borderRadius="2xl" p={5} boxShadow="soft" position="sticky" top="88px">
              <HStack mb={3}>
                <Text fontSize="xl">🌺</Text>
                <Heading size="sm">{t('listing.ask')}</Heading>
              </HStack>
              <form onSubmit={doAsk}>
                <HStack>
                  <Input
                    value={ask}
                    onChange={(e) => setAsk(e.target.value)}
                    placeholder={t('concierge.type')}
                    borderRadius="full"
                    bg="sand.50"
                    _dark={{ bg: 'whiteAlpha.100' }}
                  />
                  <IconButton type="submit" aria-label={t('concierge.send')} icon={<FiSend />} variant="coral" borderRadius="full" isDisabled={!ask.trim() || asking} />
                </HStack>
              </form>
              {(asking || answer) && (
                <Box mt={4} p={4} borderRadius="lg" bg="ocean.50" _dark={{ bg: 'whiteAlpha.100' }}>
                  {asking ? (
                    <Text color="gray.500">{t('concierge.thinking')}</Text>
                  ) : (
                    <VStack align="stretch" spacing={2}>
                      <Text fontSize="sm" color="ocean.900" _dark={{ color: 'sand.100' }} lineHeight={1.6}>
                        {answer}
                      </Text>
                      {synth.supported && voiceEnabled && (
                        <Button size="xs" variant="ghostLine" leftIcon={<FiVolume2 />} alignSelf="flex-start" onClick={() => synth.speak(answer, { locale })}>
                          Replay
                        </Button>
                      )}
                    </VStack>
                  )}
                </Box>
              )}
              <Divider my={4} />
              <Button as={RouterLink} to="/concierge" variant="soft" size="sm" w="100%">
                {t('nav.concierge')}
              </Button>
            </Box>
          </GridItem>
        </Grid>
      </Box>
    </Container>
  )
}
