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
        <Text fontFamily="accent" fontSize={{ base: 'xl', md: '2xl' }} color="coral.400" mb={2}>
          {kicker}
        </Text>
      )}
      <Heading as="h2" size={{ base: 'xl', md: '2xl' }} lineHeight={1.12}>
        {title}
      </Heading>
      <Box
        aria-hidden
        w="64px"
        h="4px"
        borderRadius="full"
        bgGradient="linear(to-r, ocean.400, coral.400)"
        mx={align === 'center' ? 'auto' : undefined}
        mt={4}
      />
      {subtitle && (
        <Box mt={4}>
          <Text fontSize={{ base: 'md', md: 'lg' }} color="ocean.700" _dark={{ color: 'sand.200' }} lineHeight={1.7}>
            {subtitle}
          </Text>
        </Box>
      )}
    </MotionBox>
  )
}
