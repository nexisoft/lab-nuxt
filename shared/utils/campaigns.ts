// shared/utils/campaigns.ts
// Decides which seasonal campaigns are live right now and when the answer next changes.
// Pure and unit-tested: the clock is always passed in, never read here.
import type { Campaign } from '../types/site'

export interface CampaignWindow {
  start: number
  end: number
}

const DEFAULT_MAX_CACHE_SECONDS = 60

/**
 * The windows a campaign could be live in around `now`.
 * Yearly campaigns are shifted into last year, this year and next year, so
 * a window that crosses New Year (24 Dec to 2 Jan) still works.
 */
export function campaignWindows(campaign: Campaign, now: number): CampaignWindow[] {
  const start = Date.parse(campaign.startsAt)
  const end = Date.parse(campaign.endsAt)
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return []
  if (!campaign.recurringYearly) return [{ start, end }]

  const duration = end - start
  const year = new Date(now).getUTCFullYear()
  return [year - 1, year, year + 1].map((y) => {
    const shifted = new Date(start)
    shifted.setUTCFullYear(y)
    return { start: shifted.getTime(), end: shifted.getTime() + duration }
  })
}

export interface CampaignResolution {
  /** Live campaigns, lowest priority first, so merging them in order lets the highest win. */
  active: Campaign[]
  /** Epoch ms of the next start or end of any published campaign, or null if none is coming. */
  nextBoundary: number | null
}

export function resolveCampaigns(campaigns: Campaign[], now: number): CampaignResolution {
  const active: Campaign[] = []
  let nextBoundary: number | null = null

  for (const campaign of campaigns) {
    if (campaign.status !== 'published') continue
    for (const w of campaignWindows(campaign, now)) {
      if (w.start <= now && now < w.end && !active.includes(campaign)) active.push(campaign)
      for (const edge of [w.start, w.end]) {
        if (edge > now && (nextBoundary === null || edge < nextBoundary)) nextBoundary = edge
      }
    }
  }

  active.sort((a, b) => a.priority - b.priority)
  return { active, nextBoundary }
}

/**
 * How long a rendered page or /api/site response may be cached.
 * Never past the next campaign boundary, so Jamhuri Day starts at midnight, not up to a minute late.
 */
export function cacheSecondsUntil(nextBoundary: number | null, now: number, max = DEFAULT_MAX_CACHE_SECONDS): number {
  if (nextBoundary === null) return max
  const seconds = Math.floor((nextBoundary - now) / 1000)
  return Math.max(1, Math.min(max, seconds))
}
