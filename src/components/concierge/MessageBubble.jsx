import { Flex, Box, Text } from '@chakra-ui/react'
import { MotionBox } from '../common/motion.js'

export default function MessageBubble({ role, children }) {
  const isUser = role === 'user'
  return (
    <MotionBox
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <Flex justify={isUser ? 'flex-end' : 'flex-start'} align="flex-end" gap={2}>
        {!isUser && (
          <Flex
            w={9}
            h={9}
            flexShrink={0}
            align="center"
            justify="center"
            borderRadius="full"
            bgGradient="linear(135deg, coral.300, coral.500)"
            fontSize="lg"
            boxShadow="coralGlow"
          >
            🌺
          </Flex>
        )}
        <Box
          maxW="82%"
          px={4}
          py={3}
          borderRadius="2xl"
          borderBottomLeftRadius={isUser ? '2xl' : 'sm'}
          borderBottomRightRadius={isUser ? 'sm' : '2xl'}
          bgGradient={isUser ? 'linear(135deg, ocean.400, ocean.600)' : undefined}
          bg={isUser ? undefined : 'white'}
          color={isUser ? 'white' : 'ocean.900'}
          border={isUser ? undefined : '1px solid'}
          borderColor={isUser ? undefined : 'ocean.50'}
          _dark={isUser ? {} : { bg: 'gray.800', color: 'sand.100', borderColor: 'whiteAlpha.200' }}
          boxShadow="soft"
        >
          <Text whiteSpace="pre-wrap" fontSize={{ base: 'sm', md: 'md' }} lineHeight={1.55}>
            {children}
          </Text>
        </Box>
      </Flex>
    </MotionBox>
  )
}
