import { Box, Flex, HStack, Text, Link, Divider } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router-dom'
import { useApp } from '../../context/AppContext.jsx'
import SectionDivider from '../decor/SectionDivider.jsx'
import { WaveLines, PalmFrond } from '../decor/Patterns.jsx'

export default function Footer() {
  const { t } = useApp()
  return (
    <Box as="footer" mt={20}>
      {/* The page rolls into the footer like a tide, not a straight cut. */}
      <SectionDivider variant="tide" color="#0d3f47" />
      <Box bgGradient="linear(180deg, ocean.900, #072b31)" color="sand.100" position="relative" overflow="hidden">
        <WaveLines color="rgba(147,230,239,0.07)" />
        <PalmFrond color="rgba(147,230,239,0.1)" size="260px" bottom="-40px" right="-30px" rotate={18} />
        <PalmFrond color="rgba(255,154,120,0.08)" size="180px" top="10px" left="-40px" rotate={-24} />

        <Box maxW="1200px" mx="auto" px={{ base: 4, md: 6 }} py={{ base: 12, md: 16 }} position="relative">
          <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" gap={10}>
            <Box maxW="380px">
              <HStack spacing={2} mb={3}>
                <Text fontSize="2xl">🏝️</Text>
                <Text fontFamily="heading" fontWeight={700} fontSize="2xl">
                  Mi Hogar
                </Text>
              </HStack>
              <Text fontFamily="accent" fontSize="xl" color="coral.300" mb={2}>
                mi hogar dominicano
              </Text>
              <Text fontSize="sm" color="sand.300" lineHeight={1.7}>
                {t('footer.tagline')}
              </Text>
            </Box>
            <HStack spacing={{ base: 10, md: 16 }} align="flex-start" flexWrap="wrap">
              <Box>
                <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.16em" color="ocean.300" mb={4} fontWeight={700}>
                  Explore
                </Text>
                <Flex direction="column" gap={2.5} fontSize="sm">
                  <Link as={RouterLink} to="/concierge" _hover={{ color: 'coral.300', textDecoration: 'none' }} transition="color 0.2s">
                    {t('nav.concierge')}
                  </Link>
                  <Link as={RouterLink} to="/browse" _hover={{ color: 'coral.300', textDecoration: 'none' }} transition="color 0.2s">
                    {t('nav.browse')}
                  </Link>
                  <Link as={RouterLink} to="/culture" _hover={{ color: 'coral.300', textDecoration: 'none' }} transition="color 0.2s">
                    {t('nav.culture')}
                  </Link>
                </Flex>
              </Box>
              <Box>
                <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.16em" color="ocean.300" mb={4} fontWeight={700}>
                  Manage
                </Text>
                <Flex direction="column" gap={2.5} fontSize="sm">
                  <Link as={RouterLink} to="/admin" _hover={{ color: 'coral.300', textDecoration: 'none' }} transition="color 0.2s">
                    {t('nav.admin')}
                  </Link>
                </Flex>
              </Box>
            </HStack>
          </Flex>
          <Divider my={8} borderColor="whiteAlpha.300" />
          <Flex justify="space-between" align="center" flexWrap="wrap" gap={3}>
            <Text fontSize="xs" color="sand.400">
              © {new Date().getFullYear()} Mi Hogar · Bávaro · Punta Cana · Dominican Republic
            </Text>
            <Text fontSize="xs" color="ocean.300">
              🌺 Hecho con cariño en el Caribe
            </Text>
          </Flex>
        </Box>
      </Box>
    </Box>
  )
}
