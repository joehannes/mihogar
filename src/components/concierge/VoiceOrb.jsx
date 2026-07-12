import { Box, Flex, Text, VStack } from '@chakra-ui/react'
import { FiMic, FiMicOff } from 'react-icons/fi'
import { MotionBox } from '../common/motion.js'

// The tap-to-speak orb. Calm when idle (slow breathing glow), a living double
// pulse while listening, a spinning gradient halo while the AI is thinking.
// Big touch target for mobile.
export default function VoiceOrb({ listening, thinking, disabled, supported, onClick, label }) {
  const state = disabled ? 'disabled' : listening ? 'listening' : thinking ? 'thinking' : 'idle'
  const colors = {
    idle: 'linear(135deg, ocean.300, ocean.600)',
    listening: 'linear(135deg, coral.300, coral.600)',
    thinking: 'linear(135deg, sand.400, ocean.500)',
    disabled: 'linear(135deg, gray.300, gray.400)',
  }
  return (
    <VStack spacing={3}>
      <Box position="relative" w="100px" h="100px">
        {/* Idle breathing halo */}
        {state === 'idle' && (
          <MotionBox
            position="absolute"
            inset="-6px"
            borderRadius="full"
            bgGradient="radial(rgba(14,163,184,0.35), transparent 70%)"
            animate={{ scale: [1, 1.12, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
        {/* Listening: two staggered sonar rings */}
        {listening && (
          <>
            <MotionBox
              position="absolute"
              inset={0}
              borderRadius="full"
              bg="coral.400"
              initial={{ scale: 1, opacity: 0.5 }}
              animate={{ scale: 1.7, opacity: 0 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
            />
            <MotionBox
              position="absolute"
              inset={0}
              borderRadius="full"
              bg="coral.300"
              initial={{ scale: 1, opacity: 0.4 }}
              animate={{ scale: 1.45, opacity: 0 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut', delay: 0.45 }}
            />
          </>
        )}
        {/* Thinking: rotating conic halo */}
        {thinking && (
          <MotionBox
            position="absolute"
            inset="-5px"
            borderRadius="full"
            sx={{
              background: 'conic-gradient(from 0deg, #0ea3b8, #ff7a59, #cfa646, #0ea3b8)',
              WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 4px), black calc(100% - 3px))',
              mask: 'radial-gradient(farthest-side, transparent calc(100% - 4px), black calc(100% - 3px))',
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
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
          boxShadow={listening ? 'coralGlow' : 'glow'}
          border="2px solid"
          borderColor="whiteAlpha.500"
          cursor={disabled ? 'not-allowed' : 'pointer'}
          animate={listening ? { scale: [1, 1.06, 1] } : { scale: 1 }}
          transition={listening ? { duration: 0.9, repeat: Infinity } : { duration: 0.3 }}
          whileHover={disabled ? undefined : { scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          aria-label={label}
        >
          <Flex align="center" justify="center" w="100%" h="100%" fontSize="3xl">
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
