import { getCache } from '@vercel/functions'

const localFallbackStore = new Map()

function getLocalEntry(key) {
  const entry = localFallbackStore.get(key)
  if (!entry) return null
  if (entry.expiresAt && Date.now() > entry.expiresAt) {
    localFallbackStore.delete(key)
    return null
  }
  return entry.value
}

function setLocalEntry(key, value, ttlSec) {
  localFallbackStore.set(key, {
    value,
    expiresAt: ttlSec ? Date.now() + ttlSec * 1000 : null,
  })
}

export async function cacheGet(key) {
  try {
    const cache = getCache()
    const val = await cache.get(key)
    if (val !== undefined && val !== null) return val
  } catch {
    // Expected outside Vercel Runtime Cache (e.g. local vite dev)
  }
  return getLocalEntry(key)
}

export async function cacheSet(key, value, ttlSec = 60, tags = []) {
  setLocalEntry(key, value, ttlSec)
  try {
    const cache = getCache()
    await cache.set(key, value, {
      ttl: ttlSec,
      ...(tags.length > 0 ? { tags } : {}),
    })
  } catch {
    // Local fallback already populated above
  }
}

export async function cachedFetch(key, ttlSec, fetcher, tags = []) {
  const hit = await cacheGet(key)
  if (hit !== null && hit !== undefined) {
    return { data: hit, cached: true }
  }
  const fresh = await fetcher()
  if (fresh !== null && fresh !== undefined) {
    await cacheSet(key, fresh, ttlSec, tags)
  }
  return { data: fresh, cached: false }
}
