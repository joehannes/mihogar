import { HStack } from '@chakra-ui/react'
import { MotionBox } from './motion.js'

// Three softly bouncing dots — the universal "the AI is composing" signal.
export default function TypingDots({ color = 'currentColor', size = '7px' }) {
  return (
    <HStack spacing="5px" as="span" display="inline-flex" aria-label="typing" px={1}>
      {[0, 1, 2].map((i) => (
        <MotionBox
          key={i}
          as="span"
          display="inline-block"
          w={size}
          h={size}
          borderRadius="full"
          bg={color}
          animate={{ y: [0, -5, 0], opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut', delay: i * 0.15 }}
        />
      ))}
    </HStack>
  )
}
