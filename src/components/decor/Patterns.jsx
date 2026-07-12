import { Box } from '@chakra-ui/react'
import { MotionBox } from '../common/motion.js'

// Decorative background layers. All are aria-hidden, pointer-events: none and
// absolutely positioned — drop them inside any `position: relative` section.

// A soft dotted grid, like sand seen from above.
export function DotGrid({ color = 'rgba(14,163,184,0.16)', size = 22, ...rest }) {
  return (
    <Box
      aria-hidden
      position="absolute"
      inset={0}
      pointerEvents="none"
      backgroundImage={`radial-gradient(${color} 1.5px, transparent 1.5px)`}
      backgroundSize={`${size}px ${size}px`}
      sx={{
        maskImage: 'radial-gradient(ellipse 80% 70% at 50% 30%, black 30%, transparent 75%)',
        WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 30%, black 30%, transparent 75%)',
      }}
      {...rest}
    />
  )
}

// Repeating hand-drawn wave lines — the sea, abstracted.
export function WaveLines({ color = 'rgba(14,163,184,0.12)', opacity = 1, ...rest }) {
  const svg = encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='24' viewBox='0 0 120 24'><path d='M0 12 Q15 2 30 12 T60 12 T90 12 T120 12' fill='none' stroke='${color}' stroke-width='2' stroke-linecap='round'/></svg>`,
  )
  return (
    <Box
      aria-hidden
      position="absolute"
      inset={0}
      pointerEvents="none"
      opacity={opacity}
      backgroundImage={`url("data:image/svg+xml,${svg}")`}
      backgroundSize="120px 24px"
      {...rest}
    />
  )
}

// A big, slow-drifting radial glow — gives sections depth without weight.
export function FloatingBlob({ top, left, right, bottom, size = '320px', from, to = 'transparent', delay = 0, opacity = 0.5, blur = '46px' }) {
  return (
    <MotionBox
      aria-hidden
      position="absolute"
      top={top}
      left={left}
      right={right}
      bottom={bottom}
      w={size}
      h={size}
      borderRadius="full"
      filter={`blur(${blur})`}
      opacity={opacity}
      bgGradient={`radial(${from}, ${to})`}
      animate={{ y: [0, -24, 0], x: [0, 12, 0] }}
      transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay }}
      pointerEvents="none"
    />
  )
}

// A single decorative palm frond, drawn as strokes so it tints with `color`.
export function PalmFrond({ color = 'rgba(31,158,87,0.25)', size = '180px', rotate = 0, ...rest }) {
  return (
    <Box aria-hidden position="absolute" pointerEvents="none" w={size} h={size} transform={`rotate(${rotate}deg)`} {...rest}>
      <Box as="svg" viewBox="0 0 100 100" w="100%" h="100%">
        <g fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round">
          <path d="M50 95 C50 60 50 35 50 8" />
          <path d="M50 20 C38 22 28 30 22 42" />
          <path d="M50 20 C62 22 72 30 78 42" />
          <path d="M50 36 C40 39 32 46 27 56" />
          <path d="M50 36 C60 39 68 46 73 56" />
          <path d="M50 52 C42 55 36 61 32 70" />
          <path d="M50 52 C58 55 64 61 68 70" />
        </g>
      </Box>
    </Box>
  )
}

// Sun rays / sparkle accent for hero corners.
export function SunBurst({ color = 'rgba(207,166,70,0.4)', size = '120px', ...rest }) {
  return (
    <Box aria-hidden position="absolute" pointerEvents="none" w={size} h={size} {...rest}>
      <Box as="svg" viewBox="0 0 100 100" w="100%" h="100%">
        <g stroke={color} strokeWidth="2.5" strokeLinecap="round">
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * Math.PI * 2) / 12
            const x1 = 50 + Math.cos(a) * 28
            const y1 = 50 + Math.sin(a) * 28
            const x2 = 50 + Math.cos(a) * 44
            const y2 = 50 + Math.sin(a) * 44
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
          })}
        </g>
      </Box>
    </Box>
  )
}
