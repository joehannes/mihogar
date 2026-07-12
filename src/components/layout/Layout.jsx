import { Suspense } from 'react'
import { Box, Flex, Spinner } from '@chakra-ui/react'
import { Outlet, ScrollRestoration } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import WelcomeGuide from '../common/WelcomeGuide.jsx'
import QuickActions from '../common/QuickActions.jsx'

function RouteFallback() {
  return (
    <Flex minH="60vh" align="center" justify="center">
      <Spinner size="xl" thickness="3px" color="ocean.400" emptyColor="ocean.100" />
    </Flex>
  )
}

export default function Layout() {
  return (
    <Box display="flex" flexDirection="column" minH="100dvh">
      <Navbar />
      <Box as="main" flex="1">
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </Box>
      <Footer />
      <QuickActions />
      <WelcomeGuide />
      <ScrollRestoration />
    </Box>
  )
}
