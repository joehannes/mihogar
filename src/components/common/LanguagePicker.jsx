import { Menu, MenuButton, MenuList, MenuItem, Button, Spinner, HStack, Text } from '@chakra-ui/react'
import { FiChevronDown, FiGlobe } from 'react-icons/fi'
import { useApp } from '../../context/AppContext.jsx'
import { languages } from '../../i18n/strings.js'

export default function LanguagePicker({ size = 'sm' }) {
  const { language, setLanguage, translating } = useApp()
  const current = languages.find((l) => l.code === language) || languages[0]

  return (
    <Menu placement="bottom-end">
      <MenuButton
        as={Button}
        size={size}
        variant="ghostLine"
        leftIcon={translating ? <Spinner size="xs" /> : <FiGlobe />}
        rightIcon={<FiChevronDown />}
        aria-label="Choose language"
      >
        <HStack spacing={1}>
          <Text as="span">{current.flag}</Text>
          <Text as="span" display={{ base: 'none', sm: 'inline' }}>
            {current.label}
          </Text>
        </HStack>
      </MenuButton>
      <MenuList minW="180px" zIndex={30}>
        {languages.map((l) => (
          <MenuItem key={l.code} onClick={() => setLanguage(l.code)} fontWeight={l.code === language ? 700 : 400}>
            <HStack>
              <Text as="span">{l.flag}</Text>
              <Text as="span">{l.label}</Text>
            </HStack>
          </MenuItem>
        ))}
      </MenuList>
    </Menu>
  )
}
