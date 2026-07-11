import { Wrap, WrapItem, Tag, TagLeftIcon, TagLabel, Text } from '@chakra-ui/react'
import { amenityMeta } from '../../data/seedListings.js'

export default function AmenityChips({ amenities = [], size = 'md' }) {
  if (!amenities.length) return null
  return (
    <Wrap spacing={2}>
      {amenities.map((a) => {
        const meta = amenityMeta[a] || { label: a.replace(/-/g, ' '), emoji: '•' }
        return (
          <WrapItem key={a}>
            <Tag size={size} borderRadius="full" bg="ocean.50" color="ocean.800" _dark={{ bg: 'whiteAlpha.100', color: 'sand.100' }} py={1.5} px={3}>
              <Text as="span" mr={1.5} aria-hidden>
                {meta.emoji}
              </Text>
              <TagLabel>{meta.label}</TagLabel>
            </Tag>
          </WrapItem>
        )
      })}
    </Wrap>
  )
}
