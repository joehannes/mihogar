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

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
}

export const popIn = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
}
