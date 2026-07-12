import { useEffect, useState, useCallback, useRef } from 'react'
import {
  Box,
  Container,
  Heading,
  Text,
  Button,
  Input,
  Textarea,
  Select,
  Checkbox,
  CheckboxGroup,
  Stack,
  SimpleGrid,
  HStack,
  VStack,
  Flex,
  FormControl,
  FormLabel,
  Badge,
  IconButton,
  useToast,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Wrap,
  WrapItem,
  Alert,
  AlertIcon,
} from '@chakra-ui/react'
import { FiPlus, FiEdit2, FiTrash2, FiDatabase, FiLogOut, FiUploadCloud, FiX, FiStar } from 'react-icons/fi'
import { useApp } from '../context/AppContext.jsx'
import { adminLogin, fetchListings, createListing, updateListing, removeListing, seedDemoData, uploadImage } from '../lib/api.js'
import { amenityMeta, areaMeta } from '../data/seedListings.js'
import { formatPrice } from '../lib/format.js'
import { MotionBox, fadeUp } from '../components/common/motion.js'

const TOKEN_KEY = 'mihogar.admin.token'
const TYPES = ['villa', 'condo', 'apartment', 'house', 'penthouse', 'lot']
const BUDGETS = ['value', 'mid', 'premium', 'luxury']
const VIBES = ['beachfront', 'golf-resort', 'gated-community', 'local-authentic', 'quiet-nature', 'social-nightlife', 'remote-work']
const HOUSEHOLDS = ['solo', 'couple', 'family', 'retiree']
const INTENTS = ['rent-long', 'rent-vacation', 'buy-home', 'invest']

const emptyListing = {
  title: '',
  type: 'condo',
  transaction: 'sale',
  price: 0,
  currency: 'USD',
  location: '',
  area: 'bavaro',
  beds: 2,
  baths: 2,
  sizeM2: 90,
  lotM2: 0,
  budgetTier: 'mid',
  confotur: false,
  inverter: true,
  featured: false,
  amenities: [],
  vibe: [],
  household: [],
  intentFit: [],
  description: '',
  images: [],
}

export default function Admin() {
  const { t } = useApp()
  const toast = useToast()
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(null)
  const { isOpen, onOpen, onClose } = useDisclosure()

  const authed = !!token

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchListings()
      setListings(data.listings || [])
    } catch {
      toast({ title: 'Could not load listings', status: 'error', duration: 3000 })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    if (authed) load()
  }, [authed, load])

  const doLogin = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { token: tk } = await adminLogin(password)
      sessionStorage.setItem(TOKEN_KEY, tk)
      setToken(tk)
      setPassword('')
    } catch {
      setError(t('admin.wrong'))
    }
  }

  const logout = () => {
    sessionStorage.removeItem(TOKEN_KEY)
    setToken('')
  }

  const openNew = () => {
    setEditing({ ...emptyListing })
    onOpen()
  }
  const openEdit = (l) => {
    setEditing({ ...emptyListing, ...l })
    onOpen()
  }

  const handleAuthError = (err) => {
    if (err?.status === 401 || /unauthor/i.test(err?.message || '')) {
      toast({ title: 'Session expired — please log in again', status: 'warning', duration: 3000 })
      logout()
      return true
    }
    return false
  }

  const save = async () => {
    try {
      const body = { ...editing, price: Number(editing.price) || 0 }
      if (editing.id) await updateListing(token, editing.id, body)
      else await createListing(token, body)
      toast({ title: t('admin.saved'), status: 'success', duration: 2000 })
      onClose()
      setEditing(null)
      load()
    } catch (err) {
      if (!handleAuthError(err)) toast({ title: err.message || 'Save failed', status: 'error', duration: 3000 })
    }
  }

  const del = async (l) => {
    if (!window.confirm(`Delete "${l.title}"?`)) return
    try {
      await removeListing(token, l.id)
      toast({ title: t('admin.deleted'), status: 'info', duration: 2000 })
      load()
    } catch (err) {
      if (!handleAuthError(err)) toast({ title: err.message || 'Delete failed', status: 'error', duration: 3000 })
    }
  }

  const seed = async () => {
    try {
      const r = await seedDemoData(token)
      toast({ title: `Loaded ${r.seeded} demo homes`, status: 'success', duration: 2500 })
      load()
    } catch (err) {
      if (!handleAuthError(err)) toast({ title: err.message || 'Seeding failed (KV configured?)', status: 'error', duration: 4000 })
    }
  }

  if (!authed) {
    return (
      <Box
        minH="70vh"
        bgGradient="linear(180deg, #e6fbfd, #fdfaf3)"
        _dark={{ bgGradient: 'linear(180deg, #0d3f47, var(--chakra-colors-gray-900))' }}
      >
      <Container maxW="440px" px={4} py={{ base: 16, md: 24 }}>
        <MotionBox
          variants={fadeUp}
          initial="hidden"
          animate="show"
          bg="whiteAlpha.800"
          _dark={{ bg: 'blackAlpha.500', borderColor: 'whiteAlpha.200' }}
          backdropFilter="blur(16px)"
          border="1px solid"
          borderColor="whiteAlpha.800"
          borderRadius="3xl"
          p={8}
          boxShadow="lifted"
          textAlign="center"
        >
          <Text fontSize="4xl" mb={2}>
            🔐
          </Text>
          <Heading size="lg" mb={1}>
            {t('admin.title')}
          </Heading>
          <Text color="gray.500" fontSize="sm" mb={6}>
            {t('admin.subtitle')}
          </Text>
          <form onSubmit={doLogin}>
            <VStack spacing={3}>
              <Input
                type="password"
                placeholder={t('admin.password')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                borderRadius="full"
                textAlign="center"
                autoFocus
              />
              <Button type="submit" variant="solid" w="100%" isDisabled={!password}>
                {t('admin.login')}
              </Button>
              {error && (
                <Text color="coral.500" fontSize="sm">
                  {error}
                </Text>
              )}
            </VStack>
          </form>
        </MotionBox>
      </Container>
      </Box>
    )
  }

  return (
    <Container maxW="1100px" px={{ base: 4, md: 6 }} py={{ base: 8, md: 12 }}>
      <Flex justify="space-between" align="center" mb={6} flexWrap="wrap" gap={3}>
        <Box>
          <Text fontFamily="accent" fontSize="xl" color="coral.400" lineHeight={1}>
            Mi Hogar backstage
          </Text>
          <Heading size="lg">{t('admin.title')}</Heading>
          <Text color="gray.500" fontSize="sm">
            {t('admin.subtitle')}
          </Text>
        </Box>
        <HStack>
          <Button leftIcon={<FiDatabase />} variant="ghostLine" onClick={seed}>
            {t('admin.seed')}
          </Button>
          <Button leftIcon={<FiPlus />} variant="coral" onClick={openNew}>
            {t('admin.new')}
          </Button>
          <IconButton aria-label={t('admin.logout')} icon={<FiLogOut />} variant="ghost" onClick={logout} />
        </HStack>
      </Flex>

      <Alert status="info" borderRadius="xl" mb={6} fontSize="sm">
        <AlertIcon />
        Changes save to Cloudflare KV. If you haven’t bound the KV namespace yet, use “Load demo data” after binding — see docs/DEPLOY.md.
      </Alert>

      {loading ? (
        <Text color="gray.500">{t('common.loading')}</Text>
      ) : (
        <VStack align="stretch" spacing={3}>
          {listings.map((l) => (
            <Flex
              key={l.id}
              bg="white"
              _dark={{ bg: 'gray.800' }}
              borderRadius="xl"
              p={4}
              boxShadow="soft"
              align="center"
              justify="space-between"
              gap={4}
              flexWrap="wrap"
            >
              <Box>
                <HStack>
                  <Text fontWeight={700}>{l.title}</Text>
                  {l.featured && <Badge colorScheme="yellow">★</Badge>}
                  {l.confotur && <Badge colorScheme="green">CONFOTUR</Badge>}
                </HStack>
                <Text fontSize="sm" color="gray.500">
                  {formatPrice(l)} · {l.transaction} · {areaMeta[l.area] || l.area} · {l.type}
                </Text>
              </Box>
              <HStack>
                <IconButton aria-label={t('admin.edit')} icon={<FiEdit2 />} size="sm" variant="ghostLine" onClick={() => openEdit(l)} />
                <IconButton aria-label={t('admin.delete')} icon={<FiTrash2 />} size="sm" variant="ghost" color="coral.500" onClick={() => del(l)} />
              </HStack>
            </Flex>
          ))}
          {listings.length === 0 && (
            <Box textAlign="center" py={12} color="gray.500">
              No listings yet. Click “{t('admin.seed')}” or “{t('admin.new')}”.
            </Box>
          )}
        </VStack>
      )}

      {/* Editor modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="2xl" scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent borderRadius="2xl">
          <ModalHeader>{editing?.id ? t('admin.edit') : t('admin.new')}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            {editing && <ListingForm value={editing} onChange={setEditing} token={token} />}
          </ModalBody>
          <ModalFooter gap={3}>
            <Button variant="ghost" onClick={onClose}>
              {t('admin.cancel')}
            </Button>
            <Button variant="solid" onClick={save} isDisabled={!editing?.title}>
              {t('admin.save')}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  )
}

function Field({ label, children }) {
  return (
    <FormControl>
      <FormLabel fontSize="sm" fontWeight={700} color="ocean.700" _dark={{ color: 'sand.200' }}>
        {label}
      </FormLabel>
      {children}
    </FormControl>
  )
}

// Photos: upload straight to Cloudinary (signed server-side, secret never in
// the browser), reorder by promoting to cover, remove, or paste URLs manually.
function PhotoManager({ images = [], onChange, token }) {
  const toast = useToast()
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef(null)

  const handleFiles = async (e) => {
    const files = [...(e.target.files || [])]
    e.target.value = ''
    if (!files.length) return
    setUploading(true)
    const added = []
    for (const f of files) {
      try {
        added.push(await uploadImage(token, f))
      } catch (err) {
        toast({ title: `${f.name}: ${err.message}`, status: 'error', duration: 4500 })
      }
    }
    if (added.length) {
      onChange([...images, ...added])
      toast({ title: `${added.length} photo${added.length > 1 ? 's' : ''} uploaded`, status: 'success', duration: 2000 })
    }
    setUploading(false)
  }

  const removeAt = (i) => onChange(images.filter((_, idx) => idx !== i))
  const makeCover = (i) => onChange([images[i], ...images.filter((_, idx) => idx !== i)])

  return (
    <VStack align="stretch" spacing={3}>
      {images.length > 0 && (
        <Wrap spacing={3}>
          {images.map((url, i) => (
            <WrapItem key={`${url}-${i}`}>
              <Box position="relative" w="96px" h="72px" borderRadius="lg" overflow="hidden" border="2px solid" borderColor={i === 0 ? 'coral.400' : 'ocean.100'}>
                <Box as="img" src={url} alt="" w="100%" h="100%" objectFit="cover" loading="lazy" />
                {i === 0 && (
                  <Badge position="absolute" bottom={0} left={0} right={0} bg="coral.400" color="white" fontSize="0.55rem" textAlign="center" borderRadius={0} textTransform="none">
                    Cover
                  </Badge>
                )}
                <HStack position="absolute" top={0.5} right={0.5} spacing={0.5}>
                  {i !== 0 && (
                    <IconButton aria-label="Make cover" icon={<FiStar />} size="xs" minW="18px" h="18px" fontSize="10px" borderRadius="full" bg="blackAlpha.600" color="white" _hover={{ bg: 'blackAlpha.800' }} onClick={() => makeCover(i)} />
                  )}
                  <IconButton aria-label="Remove" icon={<FiX />} size="xs" minW="18px" h="18px" fontSize="10px" borderRadius="full" bg="blackAlpha.600" color="white" _hover={{ bg: 'coral.500' }} onClick={() => removeAt(i)} />
                </HStack>
              </Box>
            </WrapItem>
          ))}
        </Wrap>
      )}

      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={handleFiles} />
      <Button
        leftIcon={<FiUploadCloud />}
        variant="ghostLine"
        onClick={() => inputRef.current?.click()}
        isLoading={uploading}
        loadingText="Uploading to Cloudinary…"
        alignSelf="flex-start"
      >
        Upload photos
      </Button>

      <Field label="…or paste image URLs (one per line)">
        <Textarea
          rows={2}
          value={images.join('\n')}
          onChange={(e) => onChange(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))}
          placeholder="https://…/photo1.jpg"
          fontSize="xs"
        />
      </Field>
    </VStack>
  )
}

function ListingForm({ value, onChange, token }) {
  const set = (patch) => onChange({ ...value, ...patch })
  return (
    <VStack align="stretch" spacing={4}>
      <Field label="Title">
        <Input value={value.title} onChange={(e) => set({ title: e.target.value })} placeholder="Villa Coralía — golf-front retreat" />
      </Field>

      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={3}>
        <Field label="Type">
          <Select value={value.type} onChange={(e) => set({ type: e.target.value })}>
            {TYPES.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Deal">
          <Select value={value.transaction} onChange={(e) => set({ transaction: e.target.value })}>
            <option value="sale">for sale</option>
            <option value="rent">for rent</option>
          </Select>
        </Field>
        <Field label={value.transaction === 'rent' ? 'Price / month' : 'Price'}>
          <Input type="number" value={value.price} onChange={(e) => set({ price: e.target.value })} />
        </Field>
        <Field label="Currency">
          <Select value={value.currency} onChange={(e) => set({ currency: e.target.value })}>
            <option value="USD">USD $</option>
            <option value="DOP">DOP RD$</option>
          </Select>
        </Field>
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
        <Field label="Location">
          <Input value={value.location} onChange={(e) => set({ location: e.target.value })} placeholder="Los Corales, Bávaro" />
        </Field>
        <Field label="Area">
          <Select value={value.area} onChange={(e) => set({ area: e.target.value })}>
            {Object.keys(areaMeta).map((a) => (
              <option key={a} value={a}>
                {areaMeta[a]}
              </option>
            ))}
          </Select>
        </Field>
      </SimpleGrid>

      <SimpleGrid columns={{ base: 2, md: 5 }} spacing={3}>
        <Field label="Beds">
          <Input type="number" value={value.beds} onChange={(e) => set({ beds: Number(e.target.value) })} />
        </Field>
        <Field label="Baths">
          <Input type="number" value={value.baths} onChange={(e) => set({ baths: Number(e.target.value) })} />
        </Field>
        <Field label="Size m²">
          <Input type="number" value={value.sizeM2} onChange={(e) => set({ sizeM2: Number(e.target.value) })} />
        </Field>
        <Field label="Lot m²">
          <Input type="number" value={value.lotM2} onChange={(e) => set({ lotM2: Number(e.target.value) })} />
        </Field>
        <Field label="Budget tier">
          <Select value={value.budgetTier} onChange={(e) => set({ budgetTier: e.target.value })}>
            {BUDGETS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </Select>
        </Field>
      </SimpleGrid>

      <HStack spacing={6}>
        <Checkbox isChecked={value.confotur} onChange={(e) => set({ confotur: e.target.checked })}>
          CONFOTUR
        </Checkbox>
        <Checkbox isChecked={value.inverter} onChange={(e) => set({ inverter: e.target.checked })}>
          Inverter
        </Checkbox>
        <Checkbox isChecked={value.featured} onChange={(e) => set({ featured: e.target.checked })}>
          Featured
        </Checkbox>
      </HStack>

      <Field label="Amenities">
        <CheckboxGroup value={value.amenities} onChange={(v) => set({ amenities: v })}>
          <Wrap spacing={2}>
            {Object.keys(amenityMeta).map((a) => (
              <WrapItem key={a}>
                <Checkbox value={a}>
                  {amenityMeta[a].emoji} {amenityMeta[a].label}
                </Checkbox>
              </WrapItem>
            ))}
          </Wrap>
        </CheckboxGroup>
      </Field>

      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
        <Field label="Lifestyle (vibe)">
          <CheckboxGroup value={value.vibe} onChange={(v) => set({ vibe: v })}>
            <Stack>
              {VIBES.map((x) => (
                <Checkbox key={x} value={x}>
                  {x}
                </Checkbox>
              ))}
            </Stack>
          </CheckboxGroup>
        </Field>
        <Field label="Good for">
          <CheckboxGroup value={value.household} onChange={(v) => set({ household: v })}>
            <Stack>
              {HOUSEHOLDS.map((x) => (
                <Checkbox key={x} value={x}>
                  {x}
                </Checkbox>
              ))}
            </Stack>
          </CheckboxGroup>
        </Field>
        <Field label="Intent fit">
          <CheckboxGroup value={value.intentFit} onChange={(v) => set({ intentFit: v })}>
            <Stack>
              {INTENTS.map((x) => (
                <Checkbox key={x} value={x}>
                  {x}
                </Checkbox>
              ))}
            </Stack>
          </CheckboxGroup>
        </Field>
      </SimpleGrid>

      <Field label="Description">
        <Textarea
          rows={5}
          value={value.description}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="Evocative but honest description…"
        />
      </Field>

      <Field label="Photos">
        <PhotoManager images={value.images || []} onChange={(images) => set({ images })} token={token} />
      </Field>
    </VStack>
  )
}
