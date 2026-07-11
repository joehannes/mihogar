import { Container, Heading, Text, Button } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'

export default function NotFound() {
  const { t } = useApp()
  return (
    <Container maxW="640px" px={6} py={{ base: 20, md: 28 }} textAlign="center">
      <Text fontSize="6xl" mb={2}>
        🧭
      </Text>
      <Heading size="xl" mb={3}>
        Lost in paradise
      </Heading>
      <Text color="gray.500" mb={8}>
        That page drifted out to sea. Let’s get you back to shore.
      </Text>
      <Button as={RouterLink} to="/" variant="coral">
        {t('nav.home')}
      </Button>
    </Container>
  )
}
