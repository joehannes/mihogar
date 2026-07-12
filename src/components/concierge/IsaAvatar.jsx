import { Box, Flex } from '@chakra-ui/react'
import { MotionBox } from '../common/motion.js'

// Isa's pulsing avatar — a living presence, not a static emoji. Used on the
// concierge and culture pages so "the flower" becomes her recognisable face.
export default function IsaAvatar({ size = '64px', fontSize = '2xl', pulse = true }) {
  return (
    <Box position="relative" w={size} h={size} flexShrink={0}>
      {pulse && (
        <MotionBox
          position="absolute"
          inset={0}
          borderRadius="full"
          bgGradient="linear(135deg, coral.300, coral.500)"
          initial={{ scale: 1, opacity: 0.45 }}
          animate={{ scale: 1.35, opacity: 0 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <Flex
        position="absolute"
        inset={0}
        align="center"
        justify="center"
        borderRadius="full"
        bgGradient="linear(135deg, coral.300, coral.500)"
        fontSize={fontSize}
        boxShadow="coralGlow"
        border="2px solid"
        borderColor="whiteAlpha.500"
      >
        🌺
      </Flex>
    </Box>
  )
}
