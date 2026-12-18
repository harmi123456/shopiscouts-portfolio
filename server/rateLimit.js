const WINDOW_MS = Number(process.env.CONTACT_RATE_WINDOW_MS || 15 * 60 * 1000)
const MAX_HITS = Number(process.env.CONTACT_RATE_MAX || 8)
const hits = new Map()

function prune(now) {
  for (const [key, entry] of hits) {
    if (now - entry.startedAt > WINDOW_MS) hits.delete(key)
  }
}

export function isRateLimited(clientKey) {
  const key = clientKey || 'unknown'
  const now = Date.now()
  prune(now)

  const entry = hits.get(key)
  if (!entry) {
    hits.set(key, { startedAt: now, count: 1 })
    return false
  }

  if (now - entry.startedAt > WINDOW_MS) {
    hits.set(key, { startedAt: now, count: 1 })
    return false
  }

  entry.count += 1
  return entry.count > MAX_HITS
}