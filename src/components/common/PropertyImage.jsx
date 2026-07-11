import { useState } from 'react'
import { Box, Flex, Text } from '@chakra-ui/react'
import { hashHue, typeEmoji } from '../../lib/format.js'

// Renders a listing photo when one is provided (URL or data-URI), and otherwise
// a stable, on-brand Caribbean gradient with the property-type glyph. Also used
// as the onError fallback, so a fresh deploy — or a broken link — never shows a
// snapped image icon. Distinct hue per (seed,index) keeps galleries varied.
export default function PropertyImage({
  images = [],
  seed = '',
  type = 'condo',
  index = 0,
  alt = '',
  ratio = '4 / 3',
  rounded = 'xl',
  ...rest
}) {
  const src = images && images[index]
  const [failed, setFailed] = useState(false)
  const showImg = src && !failed

  const hue = (hashHue(seed) + index * 47) % 360
  const hue2 = (hue + 28) % 360

  return (
    <Box
      position="relative"
      w="100%"
      sx={{ aspectRatio: ratio }}
      borderRadius={rounded}
      overflow="hidden"
      bgGradient={`linear(135deg, hsl(${hue}, 62%, 58%), hsl(${hue2}, 68%, 42%))`}
      {...rest}
    >
      {showImg ? (
        <Box
          as="img"
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          loading="lazy"
          w="100%"
          h="100%"
          objectFit="cover"
          display="block"
        />
      ) : (
        <Flex position="absolute" inset={0} align="center" justify="center" direction="column" color="whiteAlpha.900">
          <Text fontSize="4xl" lineHeight={1} filter="drop-shadow(0 2px 6px rgba(0,0,0,0.25))">
            {typeEmoji[type] || '🏝️'}
          </Text>
          <Box
            mt={2}
            w="46%"
            h="2px"
            bg="whiteAlpha.700"
            borderRadius="full"
            sx={{ maskImage: 'linear-gradient(90deg, transparent, #000 40%, #000 60%, transparent)' }}
          />
        </Flex>
      )}
      {/* subtle sheen for depth */}
      <Box position="absolute" inset={0} bgGradient="linear(to-t, blackAlpha.300, transparent 55%)" pointerEvents="none" />
    </Box>
  )
}
