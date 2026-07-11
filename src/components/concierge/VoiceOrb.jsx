import { Box, Flex, Text, VStack } from '@chakra-ui/react'
import { FiMic, FiMicOff } from 'react-icons/fi'
import { MotionBox } from '../common/motion.js'

// The tap-to-speak orb. Calm when idle, a living pulse while listening, a gentle
// spin while the AI is thinking. Big touch target for mobile.
export default function VoiceOrb({ listening, thinking, disabled, supported, onClick, label }) {
  const state = disabled ? 'disabled' : listening ? 'listening' : thinking ? 'thinking' : 'idle'
  const colors = {
    idle: 'linear(135deg, ocean.400, ocean.600)',
    listening: 'linear(135deg, coral.400, coral.600)',
    thinking: 'linear(135deg, sand.400, ocean.500)',
    disabled: 'linear(135deg, gray.300, gray.400)',
  }
  return (
    <VStack spacing={3}>
      <Box position="relative" w="96px" h="96px">
        {listening && (
          <MotionBox
            position="absolute"
            inset={0}
            borderRadius="full"
            bg="coral.400"
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <MotionBox
          as="button"
          type="button"
          onClick={disabled ? undefined : onClick}
          disabled={disabled}
          position="absolute"
          inset={0}
          borderRadius="full"
          bgGradient={colors[state]}
          color="white"
          boxShadow="glow"
          cursor={disabled ? 'not-allowed' : 'pointer'}
          animate={
            thinking
              ? { rotate: 360 }
              : listening
                ? { scale: [1, 1.06, 1] }
                : { scale: 1 }
          }
          transition={
            thinking
              ? { duration: 1.6, repeat: Infinity, ease: 'linear' }
              : listening
                ? { duration: 0.9, repeat: Infinity }
                : { duration: 0.3 }
          }
          whileTap={{ scale: 0.92 }}
          aria-label={label}
        >
          <Flex align="center" justify="center" w="100%" h="100%" fontSize="2xl">
            {supported ? <FiMic /> : <FiMicOff />}
          </Flex>
        </MotionBox>
      </Box>
      <Text fontSize="sm" color="ocean.700" _dark={{ color: 'sand.200' }} fontWeight={600} minH="20px">
        {label}
      </Text>
    </VStack>
  )
}
