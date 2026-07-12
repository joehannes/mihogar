import { useState } from 'react'
import { Wrap, WrapItem, Button, HStack, Text } from '@chakra-ui/react'
import { FiCheck } from 'react-icons/fi'
import { MotionBox } from '../common/motion.js'

// The tap-to-answer alternative to voice. Single-select advances immediately;
// multi-select gathers a set and confirms. Every option shows its emoji anchor.
export default function OptionChips({ step, onAnswer }) {
  const [picked, setPicked] = useState([])
  const multi = !!step.multi

  const toggle = (value) => {
    if (!multi) {
      onAnswer([value])
      return
    }
    setPicked((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]))
  }

  return (
    <>
      <Wrap spacing={2.5} justify="center">
        {step.options.map((o, i) => {
          const active = picked.includes(o.value)
          return (
            <WrapItem key={o.value}>
              <MotionBox
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.05 * i, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
              >
                <Button
                  onClick={() => toggle(o.value)}
                  variant={active ? 'solid' : 'ghostLine'}
                  borderRadius="full"
                  size="md"
                  bg={active ? undefined : 'whiteAlpha.700'}
                  _dark={active ? undefined : { bg: 'whiteAlpha.100' }}
                  backdropFilter="blur(8px)"
                  leftIcon={<Text as="span">{o.emoji}</Text>}
                  rightIcon={active ? <FiCheck /> : undefined}
                >
                  {o.label}
                </Button>
              </MotionBox>
            </WrapItem>
          )
        })}
      </Wrap>
      {multi && (
        <HStack justify="center" mt={4}>
          <Button variant="coral" borderRadius="full" isDisabled={picked.length === 0} onClick={() => onAnswer(picked)}>
            Continue{picked.length ? ` · ${picked.length}` : ''}
          </Button>
        </HStack>
      )}
    </>
  )
}
