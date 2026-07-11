import { Box, Flex, HStack, Text, Link, Divider } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router-dom'
import { useApp } from '../../context/AppContext.jsx'

export default function Footer() {
  const { t } = useApp()
  return (
    <Box as="footer" mt={20} bg="ocean.900" color="sand.100">
      <Box maxW="1200px" mx="auto" px={{ base: 4, md: 6 }} py={12}>
        <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" gap={6}>
          <Box maxW="380px">
            <HStack spacing={2} mb={3}>
              <Text fontSize="xl">🏝️</Text>
              <Text fontFamily="heading" fontWeight={800} fontSize="lg">
                Mi Hogar
              </Text>
            </HStack>
            <Text fontSize="sm" color="sand.300">
              {t('footer.tagline')}
            </Text>
          </Box>
          <HStack spacing={10} align="flex-start" flexWrap="wrap">
            <Box>
              <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.14em" color="ocean.300" mb={3}>
                Explore
              </Text>
              <Flex direction="column" gap={2} fontSize="sm">
                <Link as={RouterLink} to="/concierge">
                  {t('nav.concierge')}
                </Link>
                <Link as={RouterLink} to="/browse">
                  {t('nav.browse')}
                </Link>
                <Link as={RouterLink} to="/culture">
                  {t('nav.culture')}
                </Link>
              </Flex>
            </Box>
            <Box>
              <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.14em" color="ocean.300" mb={3}>
                Manage
              </Text>
              <Flex direction="column" gap={2} fontSize="sm">
                <Link as={RouterLink} to="/admin">
                  {t('nav.admin')}
                </Link>
              </Flex>
            </Box>
          </HStack>
        </Flex>
        <Divider my={8} borderColor="whiteAlpha.300" />
        <Text fontSize="xs" color="sand.400">
          © {new Date().getFullYear()} Mi Hogar · Bávaro · Punta Cana · Dominican Republic
        </Text>
      </Box>
    </Box>
  )
}
