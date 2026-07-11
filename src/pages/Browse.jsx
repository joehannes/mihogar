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

export default function Browse() {
  const { t, profile } = useApp()
  const { listings, loading } = useListings()
  const [txn, setTxn] = useState('all')
  const [area, setArea] = useState('all')
  const [type, setType] = useState('all')
  const [matched, setMatched] = useState(false)

  const hasProfile = Object.keys(profile || {}).length > 0

  const filtered = useMemo(() => {
    let list = listings.filter((l) => {
      if (txn !== 'all' && l.transaction !== txn) return false
      if (area !== 'all' && l.area !== area) return false
      if (type !== 'all' && l.type !== type) return false
      return true
    })
    if (matched && hasProfile) {
      list = rankListings(list, profile, { limit: null })
        .filter((l) => l._score > -2)
        .map((l) => ({ ...l, why: explainFit(l, profile) }))
    }
    return list
  }, [listings, txn, area, type, matched, hasProfile, profile])

  const areas = useMemo(() => [...new Set(listings.map((l) => l.area))], [listings])

  return (
    <Container maxW="1200px" px={{ base: 4, md: 6 }} py={{ base: 8, md: 12 }}>
      <MotionBox variants={fadeUp} initial="hidden" animate="show" mb={8}>
        <Heading size={{ base: 'xl', md: '2xl' }}>{t('browse.title')}</Heading>
        <Text color="ocean.700" _dark={{ color: 'sand.200' }} mt={2}>
          {t('browse.subtitle')}
        </Text>
      </MotionBox>

      {/* Filters */}
      <Box
        bg="white"
        _dark={{ bg: 'gray.800' }}
        borderRadius="2xl"
        p={{ base: 4, md: 5 }}
        boxShadow="soft"
        mb={8}
        position="sticky"
        top="72px"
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
  )
}
