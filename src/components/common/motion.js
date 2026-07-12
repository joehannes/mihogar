import { chakra, shouldForwardProp } from '@chakra-ui/react'
import { motion, isValidMotionProp } from 'framer-motion'

// Chakra + Framer Motion bridge. `chakra(motion.x)` gives us Chakra style props
// AND Framer animation props on the same element, filtering each to the right
// place so no invalid attributes leak to the DOM.
const factory = (tag) =>
  chakra(motion[tag], {
    shouldForwardProp: (prop) => isValidMotionProp(prop) || shouldForwardProp(prop),
  })

export const MotionBox = factory('div')
export const MotionButton = factory('button')
export const MotionFlex = factory('div')
export const MotionStack = factory('div')
export const MotionHeading = factory('h2')
export const MotionText = factory('p')
export const MotionImage = factory('img')

// A few reusable variants for consistent, tasteful motion across the app.
export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

export const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.7, ease: 'easeOut' } },
}

export const slideInLeft = {
  hidden: { opacity: 0, x: -32 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

export const slideInRight = {
  hidden: { opacity: 0, x: 32 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
}

export const popIn = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
}

// Gentle perpetual float for decorative elements (pass as `animate`).
export const floatLoop = {
  y: [0, -10, 0],
  transition: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
}

// Card hover lift, shared so every surface moves the same way.
export const hoverLift = {
  whileHover: { y: -6, transition: { type: 'spring', stiffness: 260, damping: 22 } },
}

export const viewportOnce = { once: true, margin: '-60px' }
