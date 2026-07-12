import { Box, Flex, HStack, Text } from '@chakra-ui/react'
import { MotionBox } from '../common/motion.js'
import { WaveLines } from '../decor/Patterns.jsx'
import { useApp } from '../../context/AppContext.jsx'

// The visual "stage" for the current discovery question. The matter at hand is
// presented as a scene — a themed gradient, one anchor glyph and the option
// emojis floating around it as a practical hint of the possible answers. Isa's
// spoken words appear beside it as a handwritten margin note: stylish and
// secondary, because the voice carries the conversation.

const SCENES = {
  intent: { gradient: 'linear(140deg, #0ea3b8 0%, #0c6570 60%, #0d3f47 100%)', main: '🧭', caption: 'rent · buy · invest' },
  household: { gradient: 'linear(140deg, #ff9a78 0%, #f65a36 55%, #8f2b16 100%)', main: '🏡', caption: 'who lives here?' },
  budget: { gradient: 'linear(140deg, #66d08f 0%, #1f9e57 55%, #0f4029 100%)', main: '💰', caption: 'a ballpark is fine' },
  vibe: { gradient: 'linear(140deg, #57d5e3 0%, #0ea3b8 50%, #0b7d8a 100%)', main: '🌺', caption: 'picture your days' },
  experience: { gradient: 'linear(140deg, #e7cf93 0%, #cfa646 55%, #8f6b2b 100%)', main: '🌍', caption: 'new or seasoned?' },
  finance: { gradient: 'linear(140deg, #93e6ef 0%, #22bccf 50%, #0c6570 100%)', main: '🤝', caption: 'the money side' },
}

// Edge slots the option emojis float in — enough for the 7-option vibe step.
const SLOTS = [
  { top: '8%', left: '7%' },
  { top: '12%', right: '9%' },
  { bottom: '14%', left: '10%' },
  { bottom: '10%', right: '12%' },
  { top: '42%', left: '3%' },
  { top: '45%', right: '4%' },
  { bottom: '2%', left: '44%' },
]

function FloatingGlyph({ emoji, i }) {
  return (
    <MotionBox
      position="absolute"
      {...SLOTS[i % SLOTS.length]}
      fontSize={{ base: 'xl', md: '2xl' }}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 0.95, scale: 1, y: [0, -7, 0] }}
      transition={{
        opacity: { delay: 0.25 + i * 0.12, duration: 0.4 },
        scale: { delay: 0.25 + i * 0.12, duration: 0.4 },
        y: { duration: 3.4 + (i % 3), repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 },
      }}
      filter="drop-shadow(0 3px 8px rgba(0,0,0,0.3))"
      aria-hidden
    >
      {emoji}
    </MotionBox>
  )
}

// A tiny 4-bar equaliser shown while Isa's voice is playing.
function SpeakingBars() {
  return (
    <HStack spacing="3px" as="span" display="inline-flex" alignItems="flex-end" h="14px" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <MotionBox
          key={i}
          as="span"
          w="3px"
          borderRadius="full"
          bg="coral.400"
          animate={{ height: ['4px', '13px', '6px', '11px', '4px'] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut', delay: i * 0.14 }}
        />
      ))}
    </HStack>
  )
}

export default function QuestionStage({ step, speaking, listening }) {
  const { t } = useApp()
  const scene = SCENES[step.id] || SCENES.intent

  return (
    <MotionBox
      key={step.id}
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <Flex direction={{ base: 'column', md: 'row' }} gap={{ base: 4, md: 6 }} align="stretch">
        {/* The scene — imagery first */}
        <Box
          flex={{ md: '1.2' }}
          position="relative"
          minH={{ base: '150px', md: '190px' }}
          borderRadius="2xl"
          overflow="hidden"
          bgGradient={scene.gradient}
          boxShadow="lifted"
        >
          <WaveLines color="rgba(255,255,255,0.10)" />
          <Box aria-hidden position="absolute" top="-30px" right="-30px" w="140px" h="140px" borderRadius="full" bgGradient="radial(rgba(255,255,255,0.35), transparent 70%)" filter="blur(10px)" />
          <MotionBox
            position="absolute"
            top="50%"
            left="50%"
            fontSize={{ base: '52px', md: '68px' }}
            initial={{ opacity: 0, scale: 0.6, x: '-50%', y: '-50%' }}
            animate={{ opacity: 1, scale: 1, x: '-50%', y: ['-54%', '-46%', '-54%'] }}
            transition={{
              opacity: { duration: 0.45 },
              scale: { duration: 0.45 },
              y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
            }}
            filter="drop-shadow(0 8px 18px rgba(0,0,0,0.35))"
            aria-hidden
          >
            {scene.main}
          </MotionBox>
          {step.options.map((o, i) => (
            <FloatingGlyph key={o.value} emoji={o.emoji} i={i} />
          ))}
          <Text
            position="absolute"
            bottom={2.5}
            left={0}
            right={0}
            textAlign="center"
            fontFamily="accent"
            fontSize={{ base: 'md', md: 'lg' }}
            color="whiteAlpha.900"
            textShadow="0 1px 6px rgba(0,0,0,0.4)"
          >
            {scene.caption}
          </Text>
        </Box>

        {/* Isa's words — handwritten, to the side, secondary to the voice */}
        <Flex flex="1" direction="column" justify="center" px={{ base: 1, md: 0 }} py={{ base: 0, md: 2 }}>
          <MotionBox
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            transform="rotate(-1.5deg)"
          >
            <Text
              fontFamily="accent"
              fontSize={{ base: '2xl', md: '3xl' }}
              lineHeight={1.25}
              color="ocean.800"
              _dark={{ color: 'sand.100' }}
            >
              “{step.question}”
            </Text>
            {step.subtitle && (
              <Text
                fontFamily="accent"
                fontSize={{ base: 'lg', md: 'xl' }}
                color="ocean.600"
                _dark={{ color: 'sand.300' }}
                mt={1.5}
                opacity={0.85}
              >
                {step.subtitle}
              </Text>
            )}
          </MotionBox>

          {/* Live status: speaking → listening */}
          <Box mt={4} minH="24px">
            {speaking ? (
              <HStack spacing={2}>
                <SpeakingBars />
                <Text fontSize="sm" color="coral.500" fontWeight={600}>
                  {t('concierge.speaking')}
                </Text>
              </HStack>
            ) : listening ? (
              <HStack spacing={2}>
                <MotionBox
                  w="10px"
                  h="10px"
                  borderRadius="full"
                  bg="palm.400"
                  animate={{ scale: [1, 1.35, 1], opacity: [1, 0.55, 1] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                  boxShadow="0 0 10px rgba(55,185,108,0.8)"
                />
                <Text fontSize="sm" color="palm.500" fontWeight={600}>
                  {t('concierge.listenHint')}
                </Text>
              </HStack>
            ) : null}
          </Box>
        </Flex>
      </Flex>
    </MotionBox>
  )
}
