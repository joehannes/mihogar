import { Box } from '@chakra-ui/react'

// Organic SVG edges between sections, so blocks flow into each other like the
// coastline instead of ending in a straight cut. `color` is the fill of the
// *next* section (the shape sits at the bottom of the previous one) — pass any
// CSS color. Flip renders the same curve upside-down for the top of a section.
const PATHS = {
  wave: 'M0,64 C240,110 480,10 720,42 C960,74 1200,120 1440,60 L1440,120 L0,120 Z',
  gentle: 'M0,80 C360,20 720,110 1080,60 C1260,36 1380,52 1440,64 L1440,120 L0,120 Z',
  tide: 'M0,40 C180,90 360,90 540,55 C720,20 900,20 1080,55 C1260,90 1350,85 1440,50 L1440,120 L0,120 Z',
  dune: 'M0,96 C480,30 960,130 1440,40 L1440,120 L0,120 Z',
}

export default function SectionDivider({ variant = 'wave', color = '#fdfaf3', flip = false, height = { base: '48px', md: '80px' }, ...rest }) {
  return (
    <Box
      aria-hidden
      lineHeight={0}
      transform={flip ? 'rotate(180deg)' : undefined}
      mb="-1px"
      mt="-1px"
      {...rest}
    >
      <Box
        as="svg"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        display="block"
        w="100%"
        h={height}
      >
        <path d={PATHS[variant] || PATHS.wave} fill={color} />
      </Box>
    </Box>
  )
}
