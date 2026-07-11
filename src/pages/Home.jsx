import { Box, Container, Flex, Heading, Text, Button, HStack, SimpleGrid, Icon, VStack } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router-dom'
import { FiMic, FiGlobe, FiMapPin, FiArrowRight } from 'react-icons/fi'
import { useApp } from '../context/AppContext.jsx'
import { useListings } from '../hooks/useListings.js'
import { MotionBox, MotionText, fadeUp, stagger } from '../components/common/motion.js'
import SectionHeading from '../components/common/SectionHeading.jsx'
import ListingGrid from '../components/listings/ListingGrid.jsx'
import { cultureGuide } from '../data/cultureGuide.js'

function FloatingBlob({ top, left, right, bottom, size, from, to, delay = 0 }) {
  return (
    <MotionBox
      position="absolute"
      top={top}
      left={left}
      right={right}
      bottom={bottom}
      w={size}
      h={size}
      borderRadius="full"
      filter="blur(46px)"
      opacity={0.5}
      bgGradient={`radial(${from}, ${to})`}
      animate={{ y: [0, -24, 0], x: [0, 12, 0] }}
      transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay }}
      pointerEvents="none"
    />
  )
}

export default function Home() {
  const { t } = useApp()
  const { listings } = useListings()
  const featured = listings.filter((l) => l.featured).slice(0, 3)
  const showcase = (featured.length ? featured : listings.slice(0, 3))

  return (
    <Box>
      {/* HERO */}
      <Box position="relative" overflow="hidden">
        <FloatingBlob top="-40px" left="-40px" size="320px" from="#22bccf" to="transparent" />
        <FloatingBlob top="120px" right="-60px" size="380px" from="#ff9a78" to="transparent" delay={1.5} />
        <FloatingBlob bottom="-80px" left="30%" size="300px" from="#66d08f" to="transparent" delay={0.8} />

        <Container maxW="1100px" px={{ base: 4, md: 6 }} pt={{ base: 12, md: 20 }} pb={{ base: 10, md: 16 }}>
          <MotionBox variants={stagger} initial="hidden" animate="show" textAlign="center" maxW="820px" mx="auto">
            <MotionText
              variants={fadeUp}
              textTransform="uppercase"
              letterSpacing="0.2em"
              fontSize="xs"
              fontWeight={700}
              color="coral.400"
              mb={4}
            >
              {t('hero.kicker')}
            </MotionText>
            <MotionBox variants={fadeUp}>
              <Heading
                size={{ base: '2xl', md: '3xl', lg: '4xl' }}
                lineHeight={1.05}
                bgGradient="linear(135deg, ocean.600, ocean.400, coral.400)"
                bgClip="text"
              >
                {t('hero.title')}
              </Heading>
            </MotionBox>
            <MotionText
              variants={fadeUp}
              mt={6}
              fontSize={{ base: 'md', md: 'xl' }}
              color="ocean.800"
              _dark={{ color: 'sand.100' }}
              maxW="680px"
              mx="auto"
            >
              {t('hero.subtitle')}
            </MotionText>
            <MotionBox variants={fadeUp} mt={9}>
              <HStack justify="center" spacing={4} flexWrap="wrap">
                <Button as={RouterLink} to="/concierge" size="lg" variant="coral" leftIcon={<FiMic />} boxShadow="coralGlow">
                  {t('hero.cta.talk')}
                </Button>
                <Button as={RouterLink} to="/browse" size="lg" variant="ghostLine" rightIcon={<FiArrowRight />}>
                  {t('hero.cta.browse')}
                </Button>
              </HStack>
            </MotionBox>
            <MotionText variants={fadeUp} mt={6} fontSize="sm" color="gray.500">
              {t('hero.trust')}
            </MotionText>
          </MotionBox>

          {/* value props */}
          <MotionBox variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} mt={{ base: 12, md: 16 }}>
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={5}>
              {[
                { icon: FiMic, title: 'Talk, don’t type', body: 'Answer by voice. The concierge understands you and speaks back — hands-free on your phone.' },
                { icon: FiGlobe, title: 'Your language', body: 'The whole experience translates in real time, and Isa replies in the language you choose.' },
                { icon: FiMapPin, title: 'Local wisdom', body: 'Learn the culture, costs and things to prepare for — while you discover the right home.' },
              ].map((f) => (
                <MotionBox
                  key={f.title}
                  variants={fadeUp}
                  bg="white"
                  _dark={{ bg: 'gray.800' }}
                  borderRadius="2xl"
                  p={6}
                  boxShadow="soft"
                >
                  <Flex w={12} h={12} align="center" justify="center" borderRadius="xl" bg="ocean.50" color="ocean.600" mb={4}>
                    <Icon as={f.icon} boxSize={5} />
                  </Flex>
                  <Heading size="sm" mb={2}>
                    {f.title}
                  </Heading>
                  <Text fontSize="sm" color="gray.600" _dark={{ color: 'sand.300' }}>
                    {f.body}
                  </Text>
                </MotionBox>
              ))}
            </SimpleGrid>
          </MotionBox>
        </Container>
      </Box>

      {/* FEATURED */}
      <Container maxW="1200px" px={{ base: 4, md: 6 }} py={{ base: 12, md: 16 }}>
        <SectionHeading
          kicker="Handpicked"
          title={t('common.featured')}
          subtitle="A taste of what’s waiting on the coast — from beachwalk condos to golf-front villas."
        />
        <ListingGrid listings={showcase} emptyLabel={t('browse.empty')} />
        <Flex justify="center" mt={10}>
          <Button as={RouterLink} to="/browse" variant="soft" rightIcon={<FiArrowRight />}>
            {t('browse.title')}
          </Button>
        </Flex>
      </Container>

      {/* CULTURE TEASER */}
      <Box bg="ocean.900" color="sand.100">
        <Container maxW="1100px" px={{ base: 4, md: 6 }} py={{ base: 14, md: 20 }}>
          <Flex direction={{ base: 'column', md: 'row' }} gap={10} align="center">
            <Box flex="1">
              <Text textTransform="uppercase" letterSpacing="0.18em" fontSize="xs" fontWeight={700} color="coral.300" mb={3}>
                {t('nav.culture')}
              </Text>
              <Heading size={{ base: 'lg', md: 'xl' }} mb={4}>
                {t('culture.title')}
              </Heading>
              <Text color="sand.300" mb={6} maxW="520px">
                {t('culture.subtitle')}
              </Text>
              <Button as={RouterLink} to="/culture" variant="coral" rightIcon={<FiArrowRight />}>
                {t('nav.culture')}
              </Button>
            </Box>
            <VStack flex="1" align="stretch" spacing={3} w="100%">
              {cultureGuide.slice(0, 4).map((c) => (
                <HStack key={c.id} bg="whiteAlpha.100" borderRadius="xl" p={4} spacing={4}>
                  <Text fontSize="2xl">{c.emoji}</Text>
                  <Box>
                    <Text fontWeight={700}>{c.title}</Text>
                    <Text fontSize="sm" color="sand.300" noOfLines={1}>
                      {c.lead}
                    </Text>
                  </Box>
                </HStack>
              ))}
            </VStack>
          </Flex>
        </Container>
      </Box>
    </Box>
  )
}
