import { Box, Wrap, WrapItem, Tag, Text } from '@chakra-ui/react'
import { discoverySchema, labelForValue } from '../../data/discoverySchema.js'
import { useApp } from '../../context/AppContext.jsx'

// A live, glanceable summary of what the concierge has learned — reassuring the
// user that they are actually "getting somewhere".
export default function ProfileSummary({ profile }) {
  const { t } = useApp()
  const entries = []
  for (const step of discoverySchema) {
    const val = profile[step.field]
    if (!val) continue
    const values = Array.isArray(val) ? val : [val]
    for (const v of values) entries.push({ field: step.field, value: v })
  }
  if (!entries.length) return null

  return (
    <Box
      bg="whiteAlpha.700"
      _dark={{ bg: 'whiteAlpha.100', borderColor: 'whiteAlpha.200' }}
      backdropFilter="blur(12px)"
      border="1px solid"
      borderColor="ocean.100"
      borderRadius="2xl"
      p={4}
      boxShadow="soft"
    >
      <Text fontSize="xs" fontWeight={800} letterSpacing="0.12em" textTransform="uppercase" color="ocean.600" _dark={{ color: 'ocean.200' }} mb={3}>
        ✨ {t('concierge.profile')}
      </Text>
      <Wrap spacing={2}>
        {entries.map((e, i) => (
          <WrapItem key={`${e.field}-${e.value}-${i}`}>
            <Tag
              borderRadius="full"
              bgGradient="linear(135deg, ocean.100, ocean.50)"
              color="ocean.800"
              border="1px solid"
              borderColor="ocean.200"
              _dark={{ bgGradient: 'none', bg: 'whiteAlpha.200', color: 'sand.100', borderColor: 'whiteAlpha.300' }}
              px={3}
              py={1.5}
            >
              {labelForValue(e.field, e.value)}
            </Tag>
          </WrapItem>
        ))}
      </Wrap>
    </Box>
  )
}
