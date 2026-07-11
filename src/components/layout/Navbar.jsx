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

function Brand({ onClick }) {
  return (
    <HStack as={RouterLink} to="/" spacing={2} onClick={onClick} _hover={{ textDecoration: 'none' }}>
      <Flex
        w={9}
        h={9}
        align="center"
        justify="center"
        borderRadius="xl"
        bgGradient="linear(135deg, ocean.400, ocean.600)"
        color="white"
        fontSize="lg"
        boxShadow="glow"
      >
        🏝️
      </Flex>
      <Box lineHeight={1}>
        <Text fontFamily="heading" fontWeight={800} fontSize="lg" color="ocean.700" _dark={{ color: 'white' }}>
          Mi Hogar
        </Text>
        <Text fontSize="10px" letterSpacing="0.12em" textTransform="uppercase" color="coral.400">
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

function NavItem({ to, children, onClick }) {
  return (
    <Button
      as={RouterNavLink}
      to={to}
      onClick={onClick}
      variant="ghost"
      borderRadius="full"
      fontWeight={600}
      color="ocean.700"
      _dark={{ color: 'sand.100' }}
      _hover={{ bg: 'ocean.50', _dark: { bg: 'whiteAlpha.100' } }}
      sx={{ '&.active': { bg: 'ocean.100', color: 'ocean.800' } }}
    >
      {children}
    </Button>
  )
}

export default function Navbar() {
  const { t } = useApp()
  const { isOpen, onOpen, onClose } = useDisclosure()
  const location = useLocation()

  return (
    <Box
      as="header"
      position="sticky"
      top={0}
      zIndex={40}
      backdropFilter="saturate(180%) blur(12px)"
      bg="rgba(253,250,243,0.82)"
      _dark={{ bg: 'rgba(15,23,26,0.82)' }}
      borderBottom="1px solid"
      borderColor="ocean.100"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <Flex maxW="1200px" mx="auto" px={{ base: 4, md: 6 }} h={16} align="center" justify="space-between">
        <Brand />
        <HStack spacing={1} display={{ base: 'none', md: 'flex' }}>
          {links.map((l) => (
            <NavItem key={l.to} to={l.to}>
              {t(l.key)}
            </NavItem>
          ))}
        </HStack>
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
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton mt={2} />
          <DrawerBody>
            <VStack align="stretch" spacing={2} mt={12}>
              <Brand onClick={onClose} />
              <Box h={2} />
              {links.map((l) => (
                <NavItem key={l.to} to={l.to} onClick={onClose}>
                  {t(l.key)}
                </NavItem>
              ))}
              <Button as={RouterLink} to="/admin" variant="ghost" justifyContent="flex-start" onClick={onClose}>
                {t('nav.admin')}
              </Button>
              <Box h={2} />
              <Button as={RouterLink} to="/concierge" variant="coral" onClick={onClose}>
                {t('hero.cta.talk')}
              </Button>
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
      {/* key on location keeps the drawer closing on route change */}
      <Box display="none">{location.pathname}</Box>
    </Box>
  )
}
