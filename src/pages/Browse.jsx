import { useMemo, useState } from 'react'
import {
  Box,
  Container,
  Heading,
  Text,
  HStack,
  Wrap,
  WrapItem,
  Button,
  Select,
  Flex,
  Switch,
  FormControl,
  FormLabel,
  Skeleton,
  SimpleGrid,
} from '@chakra-ui/react'
import { useApp } from '../context/AppContext.jsx'
import { useListings } from '../hooks/useListings.js'
import ListingGrid from '../components/listings/ListingGrid.jsx'
import { areaMeta } from '../data/seedListings.js'
import { rankListings, explainFit } from '../lib/matching.js'
import { MotionBox, fadeUp } from '../components/common/motion.js'

const TYPES = ['villa', 'condo', 'apartment', 'house', 'penthouse']

// Lifestyle presets: one very human tap that sets a whole compound filter.
// Each `match` reads the semantic fields the AI matching also uses, so the
// result is "homes for my situation", not a form full of dropdowns.
const PRESETS = [
  {
    id: 'sand',
    emoji: '🌊',
    labelKey: 'browse.preset.sand',
    tagKey: 'browse.preset.sand.tag',
    gradient: 'linear(135deg, ocean.300, ocean.500)',
    match: (l) => (l.vibe || []).includes('beachfront'),
  },
  {
    id: 'family',
    emoji: '👨‍👩‍👧',
    labelKey: 'browse.preset.family',
    tagKey: 'browse.preset.family.tag',
    gradient: 'linear(135deg, coral.300, coral.500)',
    match: (l) => (l.household || []).includes('family') && l.beds >= 2,
  },
  {
    id: 'laptop',
    emoji: '💻',
    labelKey: 'browse.preset.laptop',
    tagKey: 'browse.preset.laptop.tag',
    gradient: 'linear(135deg, palm.300, palm.500)',
    match: (l) => (l.vibe || []).includes('remote-work') && (l.amenities || []).includes('wifi'),
  },
  {
    id: 'sunset',
    emoji: '🌅',
    labelKey: 'browse.preset.sunset',
    tagKey: 'browse.preset.sunset.tag',
    gradient: 'linear(135deg, sand.300, coral.400)',
    match: (l) => (l.household || []).includes('retiree'),
  },
  {
    id: 'invest',
    emoji: '📈',
    labelKey: 'browse.preset.invest',
    tagKey: 'browse.preset.invest.tag',
    gradient: 'linear(135deg, ocean.400, palm.500)',
    match: (l) => (l.intentFit || []).includes('invest') && l.transaction === 'sale',
  },
  {
    id: 'starter',
    emoji: '🌱',
    labelKey: 'browse.preset.starter',
    tagKey: 'browse.preset.starter.tag',
    gradient: 'linear(135deg, palm.400, ocean.500)',
    match: (l) => l.budgetTier === 'value',
  },
  {
    id: 'luxury',
    emoji: '💎',
    labelKey: 'browse.preset.luxury',
    tagKey: 'browse.preset.luxury.tag',
    gradient: 'linear(135deg, ocean.600, ocean.900)',
    match: (l) => l.budgetTier === 'luxury',
  },
  {
    id: 'try',
    emoji: '🧳',
    labelKey: 'browse.preset.try',
    tagKey: 'browse.preset.try.tag',
    gradient: 'linear(135deg, sand.400, sand.600)',
    match: (l) => l.transaction === 'rent' && (l.amenities || []).includes('furnished'),
  },
  {
    id: 'pets',
    emoji: '🐾',
    labelKey: 'browse.preset.pets',
    tagKey: 'browse.preset.pets.tag',
    gradient: 'linear(135deg, sand.500, palm.600)',
    match: (l) => (l.amenities || []).includes('pet-friendly'),
  },
  {
    id: 'pool',
    emoji: '🏊',
    labelKey: 'browse.preset.pool',
    tagKey: 'browse.preset.pool.tag',
    gradient: 'linear(135deg, ocean.300, ocean.600)',
    match: (l) => (l.amenities || []).some((a) => a === 'private-pool' || a === 'shared-pool'),
  },
  {
    id: 'schools',
    emoji: '🎓',
    labelKey: 'browse.preset.schools',
    tagKey: 'browse.preset.schools.tag',
    gradient: 'linear(135deg, coral.400, sand.500)',
    match: (l) => (l.amenities || []).includes('near-schools'),
  },
  {
    id: 'car',
    emoji: '🚗',
    labelKey: 'browse.preset.car',
    tagKey: 'browse.preset.car.tag',
    gradient: 'linear(135deg, ocean.500, ocean.800)',
    match: (l) => (l.amenities || []).some((a) => a === 'parking' || a === 'garage'),
  },
  {
    id: 'turnkey',
    emoji: '🛋️',
    labelKey: 'browse.preset.turnkey',
    tagKey: 'browse.preset.turnkey.tag',
    gradient: 'linear(135deg, coral.300, sand.400)',
    match: (l) => (l.amenities || []).includes('furnished'),
  },
  {
    id: 'golf',
    emoji: '⛳',
    labelKey: 'browse.preset.golf',
    tagKey: 'browse.preset.golf.tag',
    gradient: 'linear(135deg, palm.400, palm.700)',
    match: (l) => (l.amenities || []).includes('golf-view') || (l.vibe || []).includes('golf-resort'),
  },
]

export default function Browse() {
  const { t, profile } = useApp()
  const { listings, loading } = useListings()
  const [txn, setTxn] = useState('all')
  const [area, setArea] = useState('all')
  const [type, setType] = useState('all')
  const [matched, setMatched] = useState(false)
  const [presetIds, setPresetIds] = useState([])

  const hasProfile = Object.keys(profile || {}).length > 0
  const activePresets = PRESETS.filter((p) => presetIds.includes(p.id))
  const togglePreset = (id) =>
    setPresetIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const filtered = useMemo(() => {
    let list = listings.filter((l) => {
      if (txn !== 'all' && l.transaction !== txn) return false
      if (area !== 'all' && l.area !== area) return false
      if (type !== 'all' && l.type !== type) return false
      // Multi-select presets combine with AND: the home must fit every
      // selected life situation ("pool" + "pets" + "near schools"…).
      if (activePresets.length && !activePresets.every((p) => p.match(l))) return false
      return true
    })
    if (matched && hasProfile) {
      list = rankListings(list, profile, { limit: null })
        .filter((l) => l._score > -2)
        .map((l) => ({ ...l, why: explainFit(l, profile) }))
    }
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listings, txn, area, type, matched, hasProfile, profile, presetIds])

  const areas = useMemo(() => [...new Set(listings.map((l) => l.area))], [listings])

  return (
    <Box
      position="relative"
      bgGradient="linear(180deg, #e6fbfd 0%, #fdfaf3 320px)"
      _dark={{ bgGradient: 'linear(180deg, #0d3f47 0%, var(--chakra-colors-gray-900) 320px)' }}
    >
    <Container maxW="1200px" px={{ base: 4, md: 6 }} py={{ base: 8, md: 12 }} position="relative">
      <MotionBox variants={fadeUp} initial="hidden" animate="show" mb={8}>
        <Text fontFamily="accent" fontSize={{ base: 'xl', md: '2xl' }} color="coral.400" mb={1}>
          Bávaro · Punta Cana · beyond
        </Text>
        <Heading size={{ base: 'xl', md: '2xl' }}>{t('browse.title')}</Heading>
        <Text color="ocean.700" _dark={{ color: 'sand.200' }} mt={3} maxW="560px">
          {t('browse.subtitle')}
        </Text>
      </MotionBox>

      {/* Lifestyle presets — one human tap, a whole filter */}
      <MotionBox variants={fadeUp} initial="hidden" animate="show" mb={6}>
        <Text fontFamily="accent" fontSize="xl" color="ocean.700" _dark={{ color: 'sand.200' }} mb={3}>
          {t('browse.presets.title')}
        </Text>
        <Wrap spacing={2.5}>
          {PRESETS.map((p) => {
            const active = presetIds.includes(p.id)
            return (
              <WrapItem key={p.id}>
                <MotionBox whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}>
                  <Button
                    size="sm"
                    onClick={() => togglePreset(p.id)}
                    borderRadius="full"
                    fontWeight={600}
                    px={4}
                    leftIcon={<Text as="span">{p.emoji}</Text>}
                    variant="unstyled"
                    display="inline-flex"
                    alignItems="center"
                    h={9}
                    bgGradient={active ? p.gradient : undefined}
                    bg={active ? undefined : 'whiteAlpha.800'}
                    color={active ? 'white' : 'ocean.700'}
                    border="1px solid"
                    borderColor={active ? 'transparent' : 'ocean.100'}
                    boxShadow={active ? 'glow' : 'none'}
                    _dark={active ? {} : { bg: 'whiteAlpha.100', color: 'sand.100', borderColor: 'whiteAlpha.300' }}
                    _hover={active ? {} : { borderColor: 'ocean.300' }}
                    transition="all 0.2s"
                  >
                    {t(p.labelKey)}
                  </Button>
                </MotionBox>
              </WrapItem>
            )
          })}
        </Wrap>
        {activePresets.length > 0 && (
          <MotionBox initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} mt={3}>
            {activePresets.map((p) => (
              <Text key={p.id} fontSize="sm" color="ocean.600" _dark={{ color: 'sand.300' }}>
                {p.emoji} {t(p.tagKey)}
              </Text>
            ))}
            {activePresets.length > 1 && (
              <Text fontSize="xs" color="gray.500" mt={1}>
                {t('browse.presets.and')}
              </Text>
            )}
          </MotionBox>
        )}
      </MotionBox>

      {/* Filters — frosted rail that floats with you */}
      <Box
        bg="whiteAlpha.800"
        _dark={{ bg: 'rgba(26,32,44,0.8)', borderColor: 'whiteAlpha.200' }}
        backdropFilter="saturate(160%) blur(14px)"
        border="1px solid"
        borderColor="whiteAlpha.800"
        borderRadius="2xl"
        p={{ base: 4, md: 5 }}
        boxShadow="soft"
        mb={8}
        position="sticky"
        top="76px"
        zIndex={20}
      >
        <Flex direction={{ base: 'column', md: 'row' }} gap={4} align={{ md: 'center' }} justify="space-between">
          <Wrap spacing={2}>
            {[
              { k: 'all', label: t('browse.filter.all') },
              { k: 'rent', label: t('browse.filter.rent') },
              { k: 'sale', label: t('browse.filter.sale') },
            ].map((o) => (
              <WrapItem key={o.k}>
                <Button size="sm" variant={txn === o.k ? 'solid' : 'ghostLine'} borderRadius="full" onClick={() => setTxn(o.k)}>
                  {o.label}
                </Button>
              </WrapItem>
            ))}
          </Wrap>

          <HStack spacing={3} flexWrap="wrap">
            <Select size="sm" maxW="180px" borderRadius="full" value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="all">{t('browse.filter.area')}</option>
              {areas.map((a) => (
                <option key={a} value={a}>
                  {areaMeta[a] || a}
                </option>
              ))}
            </Select>
            <Select size="sm" maxW="160px" borderRadius="full" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">{t('browse.filter.type')}</option>
              {TYPES.map((ty) => (
                <option key={ty} value={ty}>
                  {ty.charAt(0).toUpperCase() + ty.slice(1)}
                </option>
              ))}
            </Select>
          </HStack>
        </Flex>

        {hasProfile && (
          <FormControl display="flex" alignItems="center" mt={4} gap={3}>
            <Switch id="matched" isChecked={matched} onChange={(e) => setMatched(e.target.checked)} colorScheme="teal" />
            <FormLabel htmlFor="matched" mb={0} fontSize="sm" cursor="pointer">
              ✨ Sort by how well each home matches your concierge profile
            </FormLabel>
          </FormControl>
        )}
      </Box>

      <Text fontSize="sm" color="gray.500" mb={4}>
        {filtered.length} {t('browse.count')}
      </Text>

      {loading ? (
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} spacing={6}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} height="320px" borderRadius="2xl" />
          ))}
        </SimpleGrid>
      ) : (
        <ListingGrid listings={filtered} emptyLabel={t('browse.empty')} />
      )}
    </Container>
    </Box>
  )
}
