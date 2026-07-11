// Re-export the single source of truth so the Functions bundle and the client
// bundle never drift. Pure data — safe to import in the Workers runtime.
export { seedListings } from '../../../src/data/seedListings.js'
