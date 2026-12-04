// server/data/presets/index.ts
import type { Preset } from '#shared/types/site'
import community from './community.json'
import corporate from './corporate.json'
import creative from './creative.json'
import hospitality from './hospitality.json'
import nexify from './nexify.json'

export const presets: Record<string, Preset> = Object.fromEntries(
  ([corporate, creative, hospitality, community, nexify] as Preset[]).map((p) => [p.id, p]),
)
