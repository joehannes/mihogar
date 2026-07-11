import { Box, HStack, Text } from '@chakra-ui/react'
import { MotionBox } from '../common/motion.js'
import { useApp } from '../../context/AppContext.jsx'

// The little cultural insight that appears after an answer — the "learning about
// the culture while you decide" moment.
export default function NuggetCard({ children, emoji = '🌴' }) {
  const { t } = useApp()
  if (!children) return null
  return (
    <MotionBox
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      borderLeft="4px solid"
      borderColor="palm.400"
      bg="palm.50"
      _dark={{ bg: 'whiteAlpha.100' }}
      borderRadius="lg"
      p={4}
    >
      <HStack align="flex-start" spacing={3}>
        <Text fontSize="xl" aria-hidden>
          {emoji}
        </Text>
        <Box>
          <Text fontSize="xs" fontWeight={800} letterSpacing="0.1em" textTransform="uppercase" color="palm.600" mb={1}>
            {t('concierge.nugget')}
          </Text>
          <Text fontSize="sm" color="ocean.900" _dark={{ color: 'sand.100' }} lineHeight={1.55}>
            {children}
          </Text>
        </Box>
      </HStack>
    </MotionBox>
  )
}
