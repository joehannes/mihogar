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
    <Box>
      <Text fontSize="xs" fontWeight={800} letterSpacing="0.12em" textTransform="uppercase" color="ocean.600" mb={2}>
        {t('concierge.profile')}
      </Text>
      <Wrap spacing={2}>
        {entries.map((e, i) => (
          <WrapItem key={`${e.field}-${e.value}-${i}`}>
            <Tag borderRadius="full" bg="ocean.100" color="ocean.800" _dark={{ bg: 'whiteAlpha.200', color: 'sand.100' }} px={3} py={1.5}>
              {labelForValue(e.field, e.value)}
            </Tag>
          </WrapItem>
        ))}
      </Wrap>
    </Box>
  )
}
