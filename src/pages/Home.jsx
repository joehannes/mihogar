import { Box, Container, Flex, Heading, Text, Button, HStack, SimpleGrid, Icon, VStack } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router-dom'
import { FiMic, FiGlobe, FiMapPin, FiArrowRight } from 'react-icons/fi'
import { useApp } from '../context/AppContext.jsx'
import { useListings } from '../hooks/useListings.js'
import { MotionBox, MotionText, fadeUp, stagger, slideInLeft, slideInRight, viewportOnce } from '../components/common/motion.js'
import SectionHeading from '../components/common/SectionHeading.jsx'
import ListingGrid from '../components/listings/ListingGrid.jsx'
import IsaAvatar from '../components/concierge/IsaAvatar.jsx'
import SectionDivider from '../components/decor/SectionDivider.jsx'
import { DotGrid, WaveLines, FloatingBlob, PalmFrond, SunBurst } from '../components/decor/Patterns.jsx'
import { cultureGuide } from '../data/cultureGuide.js'

const featureCards = [
  {
    icon: FiMic,
    title: 'Talk, don’t type',
    body: 'Answer by voice. The concierge understands you and speaks back — hands-free on your phone.',
    gradient: 'linear(135deg, ocean.400, ocean.600)',
    glow: 'glow',
  },
  {
    icon: FiGlobe,
    title: 'Your language',
    body: 'The whole experience translates in real time, and Isa replies in the language you choose.',
    gradient: 'linear(135deg, coral.300, coral.500)',
    glow: 'coralGlow',
  },
  {
    icon: FiMapPin,
    title: 'Local wisdom',
    body: 'Learn the culture, costs and things to prepare for — while you discover the right home.',
    gradient: 'linear(135deg, palm.400, palm.600)',
    glow: 'palmGlow',
  },
]

export default function Home() {
  const { t } = useApp()
  const { listings } = useListings()
  const featured = listings.filter((l) => l.featured).slice(0, 3)
  const showcase = (featured.length ? featured : listings.slice(0, 3))

  return (
    <Box>
      {/* HERO — a sunlit lagoon: layered gradient wash, drifting glows, sand dots */}
      <Box
        position="relative"
        overflow="hidden"
        bgGradient="linear(180deg, #e6fbfd 0%, #fdfaf3 70%)"
        _dark={{ bgGradient: 'linear(180deg, #0d3f47 0%, var(--chakra-colors-gray-900) 75%)' }}
      >
        <DotGrid />
        <FloatingBlob top="-40px" left="-40px" size="340px" from="#22bccf" />
        <FloatingBlob top="120px" right="-60px" size="400px" from="#ff9a78" delay={1.5} />
        <FloatingBlob bottom="-80px" left="30%" size="300px" from="#66d08f" delay={0.8} />
        <SunBurst top="70px" right="8%" size="140px" display={{ base: 'none', md: 'block' }} />
        <PalmFrond color="rgba(31,158,87,0.16)" size="220px" bottom="-30px" left="-40px" rotate={-16} display={{ base: 'none', lg: 'block' }} />

        <Container maxW="1100px" px={{ base: 4, md: 6 }} pt={{ base: 14, md: 24 }} pb={{ base: 14, md: 24 }} position="relative">
          <MotionBox variants={stagger} initial="hidden" animate="show" textAlign="center" maxW="860px" mx="auto">
            <MotionText variants={fadeUp} fontFamily="accent" fontSize={{ base: '2xl', md: '3xl' }} color="coral.400" mb={3}>
              {t('hero.kicker')}
            </MotionText>
            <MotionBox variants={fadeUp}>
              <Heading
                size={{ base: '2xl', md: '3xl', lg: '4xl' }}
                lineHeight={1.08}
                fontWeight={600}
                className="mh-gradient-drift"
                sx={{
                  backgroundImage: 'linear-gradient(120deg, var(--chakra-colors-ocean-700), var(--chakra-colors-ocean-400), var(--chakra-colors-coral-400), var(--chakra-colors-ocean-600))',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {t('hero.title')}
              </Heading>
            </MotionBox>
            <MotionText
              variants={fadeUp}
              mt={7}
              fontSize={{ base: 'md', md: 'xl' }}
              color="ocean.800"
              _dark={{ color: 'sand.100' }}
              maxW="680px"
              mx="auto"
              lineHeight={1.7}
            >
              {t('hero.subtitle')}
            </MotionText>
            <MotionBox variants={fadeUp} mt={10}>
              <HStack justify="center" spacing={4} flexWrap="wrap">
                <Button as={RouterLink} to="/concierge" size="lg" variant="coral" leftIcon={<FiMic />} px={8}>
                  {t('hero.cta.talk')}
                </Button>
                <Button as={RouterLink} to="/browse" size="lg" variant="ghostLine" rightIcon={<FiArrowRight />} px={8} bg="whiteAlpha.600" _dark={{ bg: 'whiteAlpha.100' }} backdropFilter="blur(8px)">
                  {t('hero.cta.browse')}
                </Button>
              </HStack>
            </MotionBox>
            <MotionText variants={fadeUp} mt={7} fontSize="sm" color="gray.500" letterSpacing="0.04em">
              {t('hero.trust')}
            </MotionText>

            {/* Isa says hello — her face and voice, one tap away */}
            <MotionBox variants={fadeUp} mt={9} display="flex" justifyContent="center">
              <MotionBox whileHover={{ y: -4, rotate: -1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
                <HStack
                  as={RouterLink}
                  to="/concierge"
                  spacing={3}
                  bg="whiteAlpha.800"
                  _dark={{ bg: 'whiteAlpha.100', borderColor: 'whiteAlpha.300' }}
                  backdropFilter="blur(12px)"
                  border="1px solid"
                  borderColor="coral.100"
                  borderRadius="full"
                  pl={2}
                  pr={5}
                  py={2}
                  boxShadow="coralGlow"
                  _hover={{ textDecoration: 'none' }}
                  transform="rotate(-1deg)"
                >
                  <IsaAvatar size="44px" fontSize="lg" />
                  <Box textAlign="left" lineHeight={1.1}>
                    <Text fontFamily="accent" fontSize="xl" color="ocean.800" _dark={{ color: 'sand.100' }}>
                      {t('home.isa.note')}
                    </Text>
                    <Text fontSize="xs" color="coral.500" fontWeight={700}>
                      {t('home.isa.cta')}
                    </Text>
                  </Box>
                </HStack>
              </MotionBox>
            </MotionBox>
          </MotionBox>

          {/* value props */}
          <MotionBox variants={stagger} initial="hidden" whileInView="show" viewport={viewportOnce} mt={{ base: 14, md: 20 }}>
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={{ base: 5, md: 7 }}>
              {featureCards.map((f) => (
                <MotionBox
                  key={f.title}
                  variants={fadeUp}
                  whileHover={{ y: -8 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  bg="whiteAlpha.800"
                  _dark={{ bg: 'whiteAlpha.100', borderColor: 'whiteAlpha.200' }}
                  backdropFilter="blur(12px)"
                  border="1px solid"
                  borderColor="whiteAlpha.700"
                  borderRadius="2xl"
                  p={{ base: 6, md: 8 }}
                  boxShadow="soft"
                  position="relative"
                  overflow="hidden"
                >
                  <Box aria-hidden position="absolute" top={0} left={0} right={0} h="3px" bgGradient={f.gradient} opacity={0.9} />
                  <Flex w={14} h={14} align="center" justify="center" borderRadius="xl" bgGradient={f.gradient} color="white" mb={5} boxShadow={f.glow}>
                    <Icon as={f.icon} boxSize={6} />
                  </Flex>
                  <Heading size="md" mb={3} fontWeight={600}>
                    {f.title}
                  </Heading>
                  <Text fontSize="sm" color="gray.600" _dark={{ color: 'sand.300' }} lineHeight={1.7}>
                    {f.body}
                  </Text>
                </MotionBox>
              ))}
            </SimpleGrid>
          </MotionBox>
        </Container>
      </Box>

      {/* FEATURED — warm sand band, entered over a dune-shaped edge */}
      <Box position="relative" bgGradient="linear(180deg, #fdfaf3, #f8f0dd 60%, #fdfaf3)" _dark={{ bgGradient: 'linear(180deg, var(--chakra-colors-gray-900), var(--chakra-colors-gray-800) 60%, var(--chakra-colors-gray-900))' }} overflow="hidden">
        <WaveLines color="rgba(207,166,70,0.1)" />
        <Container maxW="1200px" px={{ base: 4, md: 6 }} py={{ base: 16, md: 24 }} position="relative">
          <SectionHeading
            kicker="Handpicked"
            title={t('common.featured')}
            subtitle="A taste of what’s waiting on the coast — from beachwalk condos to golf-front villas."
          />
          <ListingGrid listings={showcase} emptyLabel={t('browse.empty')} />
          <Flex justify="center" mt={12}>
            <Button as={RouterLink} to="/browse" size="lg" variant="soft" rightIcon={<FiArrowRight />}>
              {t('browse.title')}
            </Button>
          </Flex>
        </Container>
      </Box>

      {/* CULTURE TEASER — deep ocean, waves rolling in over the sand */}
      <Box position="relative">
        <SectionDivider variant="wave" color="#0d3f47" />
        <Box bgGradient="linear(180deg, ocean.900 0%, #0c4a54 55%, ocean.800 100%)" color="sand.100" position="relative" overflow="hidden">
          <WaveLines color="rgba(147,230,239,0.08)" />
          <FloatingBlob top="-60px" right="-80px" size="360px" from="#0ea3b8" opacity={0.35} />
          <PalmFrond color="rgba(147,230,239,0.12)" size="240px" bottom="-40px" right="4%" rotate={14} display={{ base: 'none', md: 'block' }} />

          <Container maxW="1100px" px={{ base: 4, md: 6 }} py={{ base: 16, md: 24 }} position="relative">
            <Flex direction={{ base: 'column', md: 'row' }} gap={{ base: 10, md: 16 }} align="center">
              <MotionBox flex="1" variants={slideInLeft} initial="hidden" whileInView="show" viewport={viewportOnce}>
                <Text fontFamily="accent" fontSize={{ base: 'xl', md: '2xl' }} color="coral.300" mb={3}>
                  {t('nav.culture')}
                </Text>
                <Heading size={{ base: 'lg', md: 'xl' }} mb={5} lineHeight={1.15}>
                  {t('culture.title')}
                </Heading>
                <Text color="sand.300" mb={8} maxW="520px" lineHeight={1.75}>
                  {t('culture.subtitle')}
                </Text>
                <Button as={RouterLink} to="/culture" variant="coral" size="lg" rightIcon={<FiArrowRight />}>
                  {t('nav.culture')}
                </Button>
              </MotionBox>
              <MotionBox flex="1" w="100%" variants={slideInRight} initial="hidden" whileInView="show" viewport={viewportOnce}>
                <VStack align="stretch" spacing={3}>
                  {cultureGuide.slice(0, 4).map((c, i) => (
                    <MotionBox
                      key={c.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={viewportOnce}
                      transition={{ delay: 0.12 * i, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      whileHover={{ x: 6 }}
                    >
                      <HStack
                        bg="whiteAlpha.100"
                        backdropFilter="blur(8px)"
                        border="1px solid"
                        borderColor="whiteAlpha.200"
                        borderRadius="xl"
                        p={4}
                        spacing={4}
                        transition="background 0.2s"
                        _hover={{ bg: 'whiteAlpha.200' }}
                      >
                        <Flex w={12} h={12} flexShrink={0} align="center" justify="center" borderRadius="full" bg="whiteAlpha.200" fontSize="2xl">
                          {c.emoji}
                        </Flex>
                        <Box>
                          <Text fontWeight={700}>{c.title}</Text>
                          <Text fontSize="sm" color="sand.300" noOfLines={1}>
                            {c.lead}
                          </Text>
                        </Box>
                      </HStack>
                    </MotionBox>
                  ))}
                </VStack>
              </MotionBox>
            </Flex>
          </Container>
        </Box>
        {/* Roll back out to the page background */}
        <SectionDivider variant="gentle" color="#0f515a" flip />
      </Box>
    </Box>
  )
}
