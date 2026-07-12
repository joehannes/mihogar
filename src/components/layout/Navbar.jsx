import { useEffect, useState } from 'react'
import {
  Box,
  Flex,
  HStack,
  Button,
  IconButton,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  DrawerBody,
  VStack,
  useDisclosure,
  Text,
} from '@chakra-ui/react'
import { FiMenu } from 'react-icons/fi'
import { NavLink as RouterNavLink, Link as RouterLink, useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext.jsx'
import LanguagePicker from '../common/LanguagePicker.jsx'
import VoiceToggle from '../common/VoiceToggle.jsx'
import { MotionBox } from '../common/motion.js'

function Brand({ onClick }) {
  return (
    <HStack as={RouterLink} to="/" spacing={2.5} onClick={onClick} _hover={{ textDecoration: 'none' }} role="group">
      <MotionBox whileHover={{ rotate: -8, scale: 1.06 }} transition={{ type: 'spring', stiffness: 300, damping: 15 }}>
        <Flex
          w={10}
          h={10}
          align="center"
          justify="center"
          borderRadius="xl"
          bgGradient="linear(135deg, ocean.300, ocean.600)"
          color="white"
          fontSize="lg"
          boxShadow="glow"
          border="1px solid"
          borderColor="whiteAlpha.500"
        >
          🏝️
        </Flex>
      </MotionBox>
      <Box lineHeight={1}>
        <Text fontFamily="heading" fontWeight={700} fontSize="xl" color="ocean.700" _dark={{ color: 'white' }}>
          Mi Hogar
        </Text>
        <Text fontFamily="accent" fontSize="md" color="coral.400" mt="1px" lineHeight={0.9}>
          Dominican homes
        </Text>
      </Box>
    </HStack>
  )
}

const links = [
  { to: '/concierge', key: 'nav.concierge' },
  { to: '/browse', key: 'nav.browse' },
  { to: '/culture', key: 'nav.culture' },
]

// Desktop nav: a frosted pill rail with a sliding "lagoon" highlight that
// glides between items (framer-motion layoutId magic).
function DesktopNav({ t, pathname }) {
  return (
    <HStack
      spacing={0}
      display={{ base: 'none', md: 'flex' }}
      bg="whiteAlpha.600"
      _dark={{ bg: 'whiteAlpha.100', borderColor: 'whiteAlpha.200' }}
      backdropFilter="blur(10px)"
      border="1px solid"
      borderColor="ocean.100"
      borderRadius="full"
      p={1}
      boxShadow="innerGlow"
    >
      {links.map((l) => {
        const active = pathname.startsWith(l.to)
        return (
          <Button
            key={l.to}
            as={RouterNavLink}
            to={l.to}
            variant="unstyled"
            position="relative"
            px={4}
            h={9}
            display="inline-flex"
            alignItems="center"
            borderRadius="full"
            fontWeight={600}
            fontSize="sm"
            color={active ? 'white' : 'ocean.700'}
            _dark={{ color: active ? 'white' : 'sand.100' }}
            _hover={{ color: active ? 'white' : 'ocean.500' }}
            transition="color 0.25s"
          >
            {active && (
              <MotionBox
                layoutId="nav-pill"
                position="absolute"
                inset={0}
                borderRadius="full"
                bgGradient="linear(135deg, ocean.400, ocean.600)"
                boxShadow="glow"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <Box as="span" position="relative" zIndex={1}>
              {t(l.key)}
            </Box>
          </Button>
        )
      })}
    </HStack>
  )
}

export default function Navbar() {
  const { t } = useApp()
  const { isOpen, onOpen, onClose } = useDisclosure()
  const location = useLocation()

  // Deepen the glass once the page scrolls, so the bar reads as floating.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    onClose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  return (
    <Box
      as="header"
      position="sticky"
      top={0}
      zIndex={40}
      backdropFilter="saturate(180%) blur(18px)"
      bg={scrolled ? 'rgba(253,250,243,0.75)' : 'rgba(253,250,243,0.55)'}
      _dark={{ bg: scrolled ? 'rgba(15,23,26,0.8)' : 'rgba(15,23,26,0.6)' }}
      boxShadow={scrolled ? '0 8px 32px -16px rgba(13,63,71,0.25)' : 'none'}
      transition="background 0.3s ease, box-shadow 0.3s ease"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
      // Iridescent hairline instead of a flat border.
      _after={{
        content: '""',
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        h: '1px',
        bgGradient: 'linear(to-r, transparent, ocean.300, coral.300, sand.300, transparent)',
        opacity: scrolled ? 0.9 : 0.5,
        transition: 'opacity 0.3s ease',
      }}
    >
      <Flex maxW="1200px" mx="auto" px={{ base: 4, md: 6 }} h={{ base: 16, md: '68px' }} align="center" justify="space-between" gap={3}>
        <Brand />
        <DesktopNav t={t} pathname={location.pathname} />
        <HStack spacing={2}>
          <VoiceToggle />
          <LanguagePicker />
          <Button
            as={RouterLink}
            to="/concierge"
            variant="coral"
            size="sm"
            display={{ base: 'none', lg: 'inline-flex' }}
          >
            {t('hero.cta.talk')}
          </Button>
          <IconButton
            aria-label="Menu"
            icon={<FiMenu />}
            variant="ghostLine"
            display={{ base: 'inline-flex', md: 'none' }}
            onClick={onOpen}
          />
        </HStack>
      </Flex>

      <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
        <DrawerOverlay bg="blackAlpha.400" backdropFilter="blur(6px)" />
        <DrawerContent
          bg="rgba(253,250,243,0.85)"
          _dark={{ bg: 'rgba(15,23,26,0.88)' }}
          backdropFilter="saturate(160%) blur(20px)"
          borderLeft="1px solid"
          borderColor="whiteAlpha.400"
        >
          <DrawerCloseButton mt={2} />
          <DrawerBody position="relative" overflow="hidden">
            {/* Ambient color inside the glass */}
            <Box aria-hidden position="absolute" top="-60px" right="-60px" w="220px" h="220px" borderRadius="full" filter="blur(60px)" opacity={0.35} bgGradient="radial(#22bccf, transparent)" pointerEvents="none" />
            <Box aria-hidden position="absolute" bottom="-40px" left="-60px" w="200px" h="200px" borderRadius="full" filter="blur(60px)" opacity={0.3} bgGradient="radial(#ff9a78, transparent)" pointerEvents="none" />
            <VStack align="stretch" spacing={2} mt={12} position="relative">
              <Brand onClick={onClose} />
              <Box h={4} />
              {links.map((l, i) => {
                const active = location.pathname.startsWith(l.to)
                return (
                  <MotionBox key={l.to} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 * i, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                    <Button
                      as={RouterNavLink}
                      to={l.to}
                      onClick={onClose}
                      w="100%"
                      justifyContent="flex-start"
                      variant={active ? 'solid' : 'ghost'}
                      borderRadius="xl"
                      fontWeight={600}
                      color={active ? 'white' : 'ocean.700'}
                      _dark={{ color: active ? 'white' : 'sand.100' }}
                    >
                      {t(l.key)}
                    </Button>
                  </MotionBox>
                )
              })}
              <Button as={RouterLink} to="/admin" variant="ghost" justifyContent="flex-start" borderRadius="xl" onClick={onClose}>
                {t('nav.admin')}
              </Button>
              <Box h={3} />
              <Button as={RouterLink} to="/concierge" variant="coral" onClick={onClose}>
                {t('hero.cta.talk')}
              </Button>
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Box>
  )
}
