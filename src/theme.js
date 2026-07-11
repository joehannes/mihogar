import { extendTheme } from '@chakra-ui/react'

// Mi Hogar's palette is drawn from the Dominican coast: turquoise sea, warm
// sand, coral sunsets and palm green. It is designed to feel calm, premium and
// unmistakably Caribbean — the opposite of a cold real-estate spreadsheet.
const colors = {
  ocean: {
    50: '#e6fbfd',
    100: '#c2f2f7',
    200: '#93e6ef',
    300: '#57d5e3',
    400: '#22bccf',
    500: '#0ea3b8', // primary
    600: '#0b7d8a',
    700: '#0c6570',
    800: '#0f515a',
    900: '#0d3f47',
  },
  coral: {
    50: '#fff2ee',
    100: '#ffdccf',
    200: '#ffbda6',
    300: '#ff9a78',
    400: '#ff7a59', // accent
    500: '#f65a36',
    600: '#dd4322',
    700: '#b6341a',
    800: '#8f2b16',
    900: '#722413',
  },
  sand: {
    50: '#fdfaf3',
    100: '#f8f0dd',
    200: '#f1e2bd',
    300: '#e7cf93',
    400: '#dcbb6a',
    500: '#cfa646',
    600: '#b58a34',
    700: '#8f6b2b',
    800: '#6f5326',
    900: '#5c4522',
  },
  palm: {
    50: '#eafaf0',
    100: '#c9f0d7',
    200: '#9ce3b6',
    300: '#66d08f',
    400: '#37b96c',
    500: '#1f9e57',
    600: '#157e46',
    700: '#12633a',
    800: '#124f30',
    900: '#0f4029',
  },
}

const fonts = {
  heading: `'Poppins', 'Segoe UI', system-ui, -apple-system, sans-serif`,
  body: `'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif`,
}

const styles = {
  global: (props) => ({
    'html, body, #root': {
      height: '100%',
      scrollBehavior: 'smooth',
    },
    body: {
      bg: props.colorMode === 'dark' ? 'gray.900' : 'sand.50',
      color: props.colorMode === 'dark' ? 'sand.50' : 'ocean.900',
      overflowX: 'hidden',
    },
    '::selection': {
      background: 'ocean.200',
      color: 'ocean.900',
    },
    // Slim, on-brand scrollbar
    '::-webkit-scrollbar': { width: '10px', height: '10px' },
    '::-webkit-scrollbar-thumb': {
      background: props.colorMode === 'dark' ? '#0b7d8a' : '#93e6ef',
      borderRadius: '999px',
    },
  }),
}

const components = {
  Button: {
    baseStyle: { borderRadius: 'full', fontWeight: 600 },
    variants: {
      solid: {
        bg: 'ocean.500',
        color: 'white',
        _hover: { bg: 'ocean.600', _disabled: { bg: 'ocean.500' } },
        _active: { bg: 'ocean.700' },
      },
      coral: {
        bg: 'coral.400',
        color: 'white',
        _hover: { bg: 'coral.500' },
        _active: { bg: 'coral.600' },
      },
      soft: {
        bg: 'ocean.50',
        color: 'ocean.700',
        _hover: { bg: 'ocean.100' },
      },
      ghostLine: {
        bg: 'transparent',
        border: '1px solid',
        borderColor: 'ocean.300',
        color: 'ocean.700',
        _hover: { bg: 'ocean.50' },
      },
    },
  },
  Heading: {
    baseStyle: { letterSpacing: '-0.02em' },
  },
  Card: {
    baseStyle: {
      container: {
        borderRadius: '2xl',
        overflow: 'hidden',
      },
    },
  },
}

const config = {
  initialColorMode: 'light',
  useSystemColorMode: false,
}

const theme = extendTheme({
  colors,
  fonts,
  styles,
  components,
  config,
  radii: { xl: '1rem', '2xl': '1.5rem', '3xl': '2rem' },
  shadows: {
    glow: '0 18px 50px -18px rgba(14,163,184,0.45)',
    coralGlow: '0 18px 50px -18px rgba(255,122,89,0.45)',
    soft: '0 10px 30px -12px rgba(13,63,71,0.25)',
  },
})

export default theme
