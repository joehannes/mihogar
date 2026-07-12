import { Box, Container, Heading, Text, Button } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { MotionBox, fadeUp, stagger } from '../components/common/motion.js'
import { DotGrid, FloatingBlob, PalmFrond } from '../components/decor/Patterns.jsx'

export default function NotFound() {
  const { t } = useApp()
  return (
    <Box
      position="relative"
      overflow="hidden"
      minH="70vh"
      bgGradient="linear(180deg, #e6fbfd, #fdfaf3)"
      _dark={{ bgGradient: 'linear(180deg, #0d3f47, var(--chakra-colors-gray-900))' }}
    >
      <DotGrid />
      <FloatingBlob top="-60px" left="-60px" size="300px" from="#22bccf" opacity={0.35} />
      <FloatingBlob bottom="-80px" right="-60px" size="320px" from="#ff9a78" opacity={0.3} delay={1.2} />
      <PalmFrond color="rgba(31,158,87,0.16)" size="200px" bottom="-20px" left="-30px" rotate={-18} />

      <Container maxW="640px" px={6} py={{ base: 20, md: 28 }} textAlign="center" position="relative">
        <MotionBox variants={stagger} initial="hidden" animate="show">
          <MotionBox
            variants={fadeUp}
            fontSize="7xl"
            mb={2}
            animate={{ rotate: [0, 12, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            display="inline-block"
          >
            🧭
          </MotionBox>
          <MotionBox variants={fadeUp}>
            <Text fontFamily="accent" fontSize="2xl" color="coral.400" mb={1}>
              404 — off the map
            </Text>
            <Heading size="xl" mb={3}>
              Lost in paradise
            </Heading>
            <Text color="gray.500" mb={8}>
              That page drifted out to sea. Let’s get you back to shore.
            </Text>
            <Button as={RouterLink} to="/" variant="coral" size="lg">
              {t('nav.home')}
            </Button>
          </MotionBox>
        </MotionBox>
      </Container>
    </Box>
  )
}
