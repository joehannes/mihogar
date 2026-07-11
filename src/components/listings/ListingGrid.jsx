import { SimpleGrid, Box, Text } from '@chakra-ui/react'
import { MotionBox, stagger } from '../common/motion.js'
import ListingCard from './ListingCard.jsx'

export default function ListingGrid({ listings, whys = {}, emptyLabel = 'No homes yet.' }) {
  if (!listings || listings.length === 0) {
    return (
      <Box textAlign="center" py={16} color="gray.500">
        <Text fontSize="3xl" mb={2}>
          🏝️
        </Text>
        <Text>{emptyLabel}</Text>
      </Box>
    )
  }
  return (
    <MotionBox variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}>
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} spacing={{ base: 5, md: 6 }}>
        {listings.map((l) => (
          <ListingCard key={l.id} listing={l} why={whys[l.id] || l.why} />
        ))}
      </SimpleGrid>
    </MotionBox>
  )
}
