import { Box, Heading, Text } from '@chakra-ui/react'
import { MotionBox, fadeUp } from './motion.js'

export default function SectionHeading({ kicker, title, subtitle, align = 'center', maxW = '640px' }) {
  return (
    <MotionBox
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-80px' }}
      variants={fadeUp}
      textAlign={align}
      mx={align === 'center' ? 'auto' : undefined}
      maxW={maxW}
      mb={{ base: 8, md: 12 }}
    >
      {kicker && (
        <Text
          textTransform="uppercase"
          letterSpacing="0.18em"
          fontSize="xs"
          fontWeight={700}
          color="coral.400"
          mb={3}
        >
          {kicker}
        </Text>
      )}
      <Heading as="h2" size={{ base: 'xl', md: '2xl' }} lineHeight={1.1}>
        {title}
      </Heading>
      {subtitle && (
        <Box mt={4}>
          <Text fontSize={{ base: 'md', md: 'lg' }} color="ocean.700" _dark={{ color: 'sand.200' }}>
            {subtitle}
          </Text>
        </Box>
      )}
    </MotionBox>
  )
}
