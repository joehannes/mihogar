import { Box, Flex, HStack, Text, Badge, Icon } from '@chakra-ui/react'
import { FiMapPin } from 'react-icons/fi'
import { Link as RouterLink } from 'react-router-dom'
import { MotionBox, popIn } from '../common/motion.js'
import PropertyImage from '../common/PropertyImage.jsx'
import { formatPrice, priceSuffix, typeLabel } from '../../lib/format.js'
import { areaMeta } from '../../data/seedListings.js'
import { useApp } from '../../context/AppContext.jsx'

export default function ListingCard({ listing, why }) {
  const { t } = useApp()
  return (
    <MotionBox variants={popIn} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} h="100%">
    <Box
      as={RouterLink}
      to={`/home/${listing.id}`}
      display="block"
      h="100%"
      bg="white"
      borderRadius="2xl"
      overflow="hidden"
      boxShadow="soft"
      position="relative"
      role="group"
      transition="box-shadow 0.25s ease"
      _hover={{ boxShadow: 'lifted', textDecoration: 'none' }}
      _focusVisible={{ outline: '3px solid', outlineColor: 'ocean.300' }}
      border="1px solid"
      borderColor="ocean.50"
      _dark={{ bg: 'gray.800', borderColor: 'whiteAlpha.200' }}
    >
      <Box position="relative" overflow="hidden">
        <Box transition="transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)" _groupHover={{ transform: 'scale(1.05)' }}>
          <PropertyImage
            images={listing.images}
            seed={listing.id}
            type={listing.type}
            alt={listing.title}
            ratio="16 / 10"
            rounded="none"
          />
        </Box>
        <HStack position="absolute" top={3} left={3} spacing={2}>
          <Badge
            bg={listing.transaction === 'rent' ? 'coral.400' : 'ocean.500'}
            color="white"
            borderRadius="full"
            px={3}
            py={1}
            fontSize="0.7rem"
            textTransform="none"
          >
            {listing.transaction === 'rent' ? t('browse.filter.rent') : t('browse.filter.sale')}
          </Badge>
          {listing.featured && (
            <Badge bg="sand.400" color="ocean.900" borderRadius="full" px={3} py={1} fontSize="0.7rem" textTransform="none">
              ★ {t('common.featured')}
            </Badge>
          )}
        </HStack>
        <Flex
          position="absolute"
          bottom={0}
          left={0}
          right={0}
          p={3}
          justify="space-between"
          align="flex-end"
          bgGradient="linear(to-t, blackAlpha.700, transparent)"
        >
          <Text color="white" fontWeight={800} fontSize="xl" textShadow="0 1px 4px rgba(0,0,0,0.4)">
            {formatPrice(listing)}
            <Text as="span" fontWeight={500} fontSize="sm">
              {priceSuffix(listing, t('listing.month'))}
            </Text>
          </Text>
          {listing.confotur && (
            <Badge bg="palm.500" color="white" borderRadius="full" px={2} py={0.5} fontSize="0.62rem" textTransform="none">
              CONFOTUR
            </Badge>
          )}
        </Flex>
      </Box>

      <Box p={4}>
        <Text fontWeight={700} fontSize="md" noOfLines={1} color="ocean.800" _dark={{ color: 'white' }}>
          {listing.title}
        </Text>
        <HStack color="gray.500" fontSize="sm" mt={1} spacing={1}>
          <Icon as={FiMapPin} />
          <Text noOfLines={1}>{listing.location || areaMeta[listing.area] || 'Dominican Republic'}</Text>
        </HStack>

        <HStack mt={3} spacing={4} fontSize="sm" color="ocean.700" _dark={{ color: 'sand.200' }} fontWeight={600}>
          <Text>{typeLabel(listing.type)}</Text>
          {listing.beds > 0 && <Text>🛏 {listing.beds}</Text>}
          {listing.baths > 0 && <Text>🛁 {listing.baths}</Text>}
          {listing.sizeM2 > 0 && <Text>📐 {listing.sizeM2}m²</Text>}
        </HStack>

        {why && (
          <Box mt={3} p={3} borderRadius="lg" bg="ocean.50" _dark={{ bg: 'whiteAlpha.100' }}>
            <Text fontSize="sm" color="ocean.800" _dark={{ color: 'sand.100' }}>
              <b>💡 </b>
              {why}
            </Text>
          </Box>
        )}
      </Box>
    </Box>
    </MotionBox>
  )
}
