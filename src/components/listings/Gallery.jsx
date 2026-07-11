import { useState } from 'react'
import { Box, HStack, AspectRatio } from '@chakra-ui/react'
import PropertyImage from '../common/PropertyImage.jsx'

// Shows real photos when present; otherwise a small "lookbook" of on-brand
// gradient slots so the detail page still feels composed on a fresh deploy.
export default function Gallery({ images = [], seed = '', type = 'condo', alt = '' }) {
  const slots = images.length > 0 ? images.map((_, i) => i) : [0, 1, 2]
  const [active, setActive] = useState(0)

  return (
    <Box>
      <PropertyImage
        images={images}
        seed={seed}
        type={type}
        index={active}
        alt={alt}
        ratio="16 / 10"
        rounded="2xl"
        boxShadow="soft"
      />
      {slots.length > 1 && (
        <HStack mt={3} spacing={3} overflowX="auto" pb={1}>
          {slots.map((i) => (
            <Box
              key={i}
              minW="88px"
              w="88px"
              cursor="pointer"
              onClick={() => setActive(i)}
              borderRadius="lg"
              overflow="hidden"
              outline={active === i ? '3px solid' : '1px solid'}
              outlineColor={active === i ? 'ocean.400' : 'blackAlpha.100'}
            >
              <AspectRatio ratio={1}>
                <PropertyImage images={images} seed={seed} type={type} index={i} alt="" ratio="1 / 1" rounded="none" />
              </AspectRatio>
            </Box>
          ))}
        </HStack>
      )}
    </Box>
  )
}
