import { useState } from 'react'
import { Wrap, WrapItem, Button, HStack, Text } from '@chakra-ui/react'
import { FiCheck } from 'react-icons/fi'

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
      <Wrap spacing={2} justify="center">
        {step.options.map((o) => {
          const active = picked.includes(o.value)
          return (
            <WrapItem key={o.value}>
              <Button
                onClick={() => toggle(o.value)}
                variant={active ? 'solid' : 'ghostLine'}
                borderRadius="full"
                size="md"
                leftIcon={<Text as="span">{o.emoji}</Text>}
                rightIcon={active ? <FiCheck /> : undefined}
              >
                {o.label}
              </Button>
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
