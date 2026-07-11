import { Tooltip, IconButton } from '@chakra-ui/react'
import { FiVolume2, FiVolumeX } from 'react-icons/fi'
import { useApp } from '../../context/AppContext.jsx'

export default function VoiceToggle({ size = 'sm' }) {
  const { voiceEnabled, setVoiceEnabled, t } = useApp()
  return (
    <Tooltip label={voiceEnabled ? t('voice.on') : t('voice.off')} openDelay={400}>
      <IconButton
        size={size}
        variant="ghostLine"
        aria-label={voiceEnabled ? t('voice.on') : t('voice.off')}
        icon={voiceEnabled ? <FiVolume2 /> : <FiVolumeX />}
        onClick={() => setVoiceEnabled(!voiceEnabled)}
        color={voiceEnabled ? 'ocean.600' : 'gray.400'}
      />
    </Tooltip>
  )
}
