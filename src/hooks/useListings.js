import { useCallback, useEffect, useState } from 'react'
import { fetchListings } from '../lib/api.js'
import { seedListings } from '../data/seedListings.js'

// Loads the catalogue from /api/listings. If the Functions runtime isn't there
// (plain `vite dev`) or the request fails, it falls back to bundled seed data
// so the UI is never empty.
export function useListings() {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [source, setSource] = useState('')

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchListings()
      setListings(data.listings || [])
      setSource(data.source || 'kv')
    } catch {
      setListings(seedListings)
      setSource('seed-local')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return { listings, loading, source, reload }
}
