// server/utils/resolveSite.ts
// Builds the final look for one request: preset → site overrides → live campaigns.
import type { Campaign, HeaderVariant, Preset, ResolvedLogo, ResolvedSite, SiteSettings } from '#shared/types/site'
import { cacheSecondsUntil, resolveCampaigns } from '#shared/utils/campaigns'
import { deepMerge } from '#shared/utils/theme'

export interface ResolveSiteInput {
  settings: SiteSettings
  presets: Record<string, Preset>
  campaigns: Campaign[]
  now: number
  /** Preview only: show another preset. */
  presetId?: string
  /** Preview only: force one campaign live (even a draft) regardless of dates. */
  forceCampaignId?: string
  /** Preview only: show another navbar layout. */
  headerVariant?: HeaderVariant
  preview?: boolean
}

export function resolveSite(input: ResolveSiteInput): ResolvedSite {
  const { settings, presets, campaigns, now } = input
  const preset = presets[input.presetId ?? settings.preset] ?? presets[settings.preset] ?? Object.values(presets)[0]
  if (!preset) throw new Error('No presets configured')

  const resolution = resolveCampaigns(campaigns, now)
  let active = resolution.active
  if (input.forceCampaignId) {
    const forced = campaigns.find((c) => c.id === input.forceCampaignId)
    active = forced ? [forced] : active
  }

  // Lowest priority first, so the highest-priority campaign is merged last and wins.
  const theme = deepMerge(preset.theme, settings.themeOverrides, ...active.map((c) => c.theme))
  const top = active.at(-1) ?? null
  const withBanner = [...active].reverse().find((c) => c.announcement)
  const withDecoration = [...active].reverse().find((c) => c.decoration && c.decoration !== 'none')
  const byPriority = [...active].reverse()

  return {
    settings,
    preset: { id: preset.id, name: preset.name },
    theme,
    header: input.headerVariant ?? settings.header ?? preset.header,
    navbar: { ...preset.navbar, ...settings.navbar },
    footer: settings.footer ?? preset.footer,
    campaign: top ? { id: top.id, name: top.name, hero: [...active].reverse().find((c) => c.hero)?.hero } : null,
    announcement: withBanner?.announcement ? { id: withBanner.id, ...withBanner.announcement } : null,
    decoration: withDecoration?.decoration ?? 'none',
    decorationOptions: withDecoration?.decorationOptions ?? {},
    lights: active.some((c) => c.lights),
    logo: resolveLogo(settings, byPriority),
    preview: Boolean(input.preview),
    cacheSeconds: input.preview ? 0 : cacheSecondsUntil(resolution.nextBoundary, now),
  }
}

/** Highest-priority live campaign wins for each piece; otherwise the site's own logo. */
function resolveLogo(settings: SiteSettings, byPriority: Campaign[]): ResolvedLogo {
  const { brand } = settings
  // A seasonal logo comes with its own dark version (or none): never mix it with the normal one.
  const seasonal = byPriority.find((c) => c.logo)
  return {
    image: seasonal?.logo ?? brand.logo,
    imageOnDark: seasonal ? seasonal.logoOnDark : brand.logoOnDark,
    showName: brand.showName ?? true,
    favicon: byPriority.find((c) => c.favicon)?.favicon ?? brand.favicon,
    accessory: byPriority.find((c) => c.accessory)?.accessory,
  }
}
