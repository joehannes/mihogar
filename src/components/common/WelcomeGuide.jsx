import { useEffect, useState } from 'react'
import { Box, Flex, HStack, Text, Heading, Button, IconButton } from '@chakra-ui/react'
import { AnimatePresence } from 'framer-motion'
import { FiX, FiArrowRight, FiArrowLeft, FiMic } from 'react-icons/fi'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext.jsx'
import { languages } from '../../i18n/strings.js'
import IsaAvatar from '../concierge/IsaAvatar.jsx'
import { MotionBox } from './motion.js'
import { WaveLines } from '../decor/Patterns.jsx'

const SEEN_KEY = 'mihogar.welcomed.v1'

// One saw-it-once, step-by-step hello: what Mi Hogar is, who Isa is, and why
// it's worth talking to her. Four short beats, heavy on visuals, gone forever
// once dismissed.

function SceneIsland() {
  return (
    <Flex position="relative" h="150px" align="center" justify="center" borderRadius="2xl" overflow="hidden" bgGradient="linear(160deg, #22bccf, #0b7d8a)">
      <WaveLines color="rgba(255,255,255,0.12)" />
      <MotionBox
        fontSize="64px"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        filter="drop-shadow(0 8px 16px rgba(0,0,0,0.3))"
      >
        🏝️
      </MotionBox>
      <Text position="absolute" bottom={2} fontFamily="accent" fontSize="lg" color="whiteAlpha.900">
        Bávaro · Punta Cana · beyond
      </Text>
    </Flex>
  )
}

function SceneIsa() {
  return (
    <Flex position="relative" h="150px" align="center" justify="center" gap={5} borderRadius="2xl" overflow="hidden" bgGradient="linear(160deg, #ff9a78, #dd4322)">
      <WaveLines color="rgba(255,255,255,0.12)" />
      <IsaAvatar size="76px" fontSize="3xl" />
      <HStack spacing="4px" alignItems="flex-end" h="34px" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <MotionBox
            key={i}
            w="5px"
            borderRadius="full"
            bg="whiteAlpha.900"
            animate={{ height: ['8px', '30px', '12px', '26px', '8px'] }}
            transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut', delay: i * 0.12 }}
          />
        ))}
      </HStack>
      <MotionBox
        position="absolute"
        bottom={2}
        fontFamily="accent"
        fontSize="lg"
        color="whiteAlpha.900"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        “Hola, soy Isa 🌺”
      </MotionBox>
    </Flex>
  )
}

function SceneLanguages() {
  return (
    <Flex position="relative" h="150px" align="center" justify="center" borderRadius="2xl" overflow="hidden" bgGradient="linear(160deg, #0ea3b8, #0d3f47)">
      <WaveLines color="rgba(255,255,255,0.1)" />
      <HStack spacing={3} flexWrap="wrap" justify="center" px={4}>
        {languages.map((l, i) => (
          <MotionBox
            key={l.code}
            fontSize="30px"
            initial={{ opacity: 0, y: 14, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.15 + i * 0.09, type: 'spring', stiffness: 300, damping: 18 }}
          >
            {l.flag}
          </MotionBox>
        ))}
      </HStack>
      <Text position="absolute" bottom={2} fontFamily="accent" fontSize="lg" color="whiteAlpha.900">
        …y en tu idioma
      </Text>
    </Flex>
  )
}

function SceneNugget() {
  return (
    <Flex position="relative" h="150px" align="center" justify="center" borderRadius="2xl" overflow="hidden" bgGradient="linear(160deg, #37b96c, #0f4029)" px={5}>
      <WaveLines color="rgba(255,255,255,0.1)" />
      <MotionBox
        initial={{ opacity: 0, x: -14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.25, duration: 0.5 }}
        bg="whiteAlpha.200"
        backdropFilter="blur(8px)"
        border="1px solid"
        borderColor="whiteAlpha.300"
        borderRadius="xl"
        p={3.5}
        maxW="330px"
      >
        <Text fontSize="2xs" fontWeight={800} letterSpacing="0.1em" textTransform="uppercase" color="palm.100" mb={1}>
          🌴 Good to know
        </Text>
        <Text fontSize="sm" color="white" lineHeight={1.5}>
          Foreigners can own titled, freehold property in the DR — same rights as citizens.
        </Text>
      </MotionBox>
    </Flex>
  )
}

const STEPS = [
  { id: 1, Scene: SceneIsland },
  { id: 2, Scene: SceneIsa },
  { id: 3, Scene: SceneLanguages },
  { id: 4, Scene: SceneNugget },
]

export default function WelcomeGuide() {
  const { t } = useApp()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)

  useEffect(() => {
    if (location.pathname.startsWith('/admin')) return
    let seen = true
    try {
      seen = !!localStorage.getItem(SEEN_KEY)
    } catch {
      /* private mode */
    }
    if (!seen) {
      const id = setTimeout(() => setOpen(true), 900)
      return () => clearTimeout(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const dismiss = () => {
    try {
      localStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* ignore */
    }
    setOpen(false)
  }

  const go = (delta) => {
    setDir(delta)
    setStep((s) => Math.min(STEPS.length - 1, Math.max(0, s + delta)))
  }

  if (!open) return null
  const { Scene } = STEPS[step]
  const last = step === STEPS.length - 1

  return (
    <Flex
      position="fixed"
      inset={0}
      zIndex={1400}
      align={{ base: 'flex-end', md: 'center' }}
      justify="center"
      bg="blackAlpha.600"
      backdropFilter="blur(8px)"
      onClick={dismiss}
      px={{ base: 0, md: 4 }}
    >
      <MotionBox
        initial={{ opacity: 0, y: 60, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        bg="sand.50"
        _dark={{ bg: 'gray.800' }}
        w={{ base: '100%', md: '520px' }}
        borderTopRadius="3xl"
        borderBottomRadius={{ base: 0, md: '3xl' }}
        boxShadow="0 40px 100px -30px rgba(0,0,0,0.6)"
        overflow="hidden"
        position="relative"
        pb={{ base: 'env(safe-area-inset-bottom)', md: 0 }}
      >
        <Box aria-hidden position="absolute" top={0} left={0} right={0} h="4px" bgGradient="linear(to-r, ocean.400, coral.400, sand.400)" />
        <IconButton
          aria-label={t('guide.skip')}
          icon={<FiX />}
          size="sm"
          variant="ghost"
          borderRadius="full"
          position="absolute"
          top={3}
          right={3}
          zIndex={2}
          onClick={dismiss}
        />

        <Box px={{ base: 5, md: 7 }} pt={{ base: 6, md: 7 }} pb={5}>
          <AnimatePresence mode="wait" custom={dir}>
            <MotionBox
              key={step}
              initial={{ opacity: 0, x: dir * 44 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -44 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <Scene />
              <Heading size="md" mt={5} mb={2}>
                {t(`guide.${step + 1}.title`)}
              </Heading>
              <Text fontSize="sm" color="ocean.700" _dark={{ color: 'sand.300' }} lineHeight={1.7} minH={{ md: '66px' }}>
                {t(`guide.${step + 1}.body`)}
              </Text>
            </MotionBox>
          </AnimatePresence>

          {/* Dots */}
          <HStack justify="center" spacing={2} mt={5} mb={5}>
            {STEPS.map((s, i) => (
              <MotionBox
                key={s.id}
                h="7px"
                borderRadius="full"
                bg={i === step ? 'coral.400' : 'ocean.100'}
                animate={{ width: i === step ? 26 : 7 }}
                transition={{ duration: 0.3 }}
                cursor="pointer"
                onClick={() => {
                  setDir(i > step ? 1 : -1)
                  setStep(i)
                }}
              />
            ))}
          </HStack>

          {last ? (
            <Flex gap={3} direction={{ base: 'column', sm: 'row' }}>
              <Button as={RouterLink} to="/concierge" variant="coral" flex="1" leftIcon={<FiMic />} onClick={dismiss}>
                {t('guide.start.talk')}
              </Button>
              <Button variant="ghostLine" flex="1" onClick={dismiss}>
                {t('guide.start.browse')}
              </Button>
            </Flex>
          ) : (
            <Flex justify="space-between" align="center">
              <Button variant="ghost" size="sm" leftIcon={<FiArrowLeft />} onClick={() => go(-1)} visibility={step === 0 ? 'hidden' : 'visible'}>
                {t('guide.back')}
              </Button>
              <Button variant="solid" rightIcon={<FiArrowRight />} onClick={() => go(1)}>
                {t('guide.next')}
              </Button>
            </Flex>
          )}
        </Box>
      </MotionBox>
    </Flex>
  )
}
