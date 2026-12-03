// cms/src/hooks/readableTheme.ts
// Refuses to save colours that make text unreadable (WCAG AA, 4.5:1), checked on the final look:
// the preset, then the site's overrides, then the campaign. Only pairs the editor changed in this
// document are reported, so a campaign is never blocked by a problem it didn't cause.
// Campaign banner colours are checked as a pair (lib/themeCheck.ts → bannerErrors).
import type { CollectionBeforeChangeHook, GlobalBeforeChangeHook, PayloadRequest, ValidationFieldError } from 'payload'
import { ValidationError } from 'payload'
import { bannerErrors, contrastErrors, type Theme } from '../lib/themeCheck'

type Ref = number | string | { id: number | string } | null | undefined
const refId = (r: Ref) => (r && typeof r === 'object' ? r.id : r)

async function presetTheme(req: PayloadRequest, preset: Ref): Promise<Theme> {
  const id = refId(preset)
  if (id === undefined || id === null) return null
  const doc = await req.payload.findByID({ collection: 'presets', id, depth: 0, req }).catch(() => null)
  return (doc?.theme as Theme) ?? null
}

async function siteLayers(req: PayloadRequest): Promise<Theme[]> {
  const settings = await req.payload.findGlobal({ slug: 'site-settings', depth: 0, req }).catch(() => null)
  if (!settings) return []
  return [await presetTheme(req, settings.preset as Ref), settings.themeOverrides as Theme]
}

const fail = (errors: ValidationFieldError[], req: PayloadRequest, where: { collection?: string; global?: string }) => {
  if (errors.length) throw new ValidationError({ ...where, errors, req })
}

/** Campaigns: colours checked against the site's current preset and overrides, plus the banner colours. */
export const readableCampaign: CollectionBeforeChangeHook = async ({ data, originalDoc, req, collection }) => {
  const own = (data.theme ?? originalDoc?.theme) as Theme
  const errors = [
    ...(own?.colors
      ? contrastErrors(await siteLayers(req), own, 'theme', { previous: originalDoc?.theme as Theme })
      : []),
    ...bannerErrors(data.announcement ?? originalDoc?.announcement, 'announcement'),
  ]
  fail(errors, req, { collection: collection.slug })
  return data
}

/** Presets are complete looks: every unreadable pair is an error. */
export const readablePreset: CollectionBeforeChangeHook = async ({ data, originalDoc, req, collection }) => {
  const own = (data.theme ?? originalDoc?.theme) as Theme
  const errors = contrastErrors([], own, 'theme', { reportAll: true, previous: originalDoc?.theme as Theme })
  fail(errors, req, { collection: collection.slug })
  return data
}

/** Site settings: overrides checked on top of the chosen preset. */
export const readableSiteSettings: GlobalBeforeChangeHook = async ({ data, originalDoc, req, global }) => {
  const own = (data.themeOverrides ?? originalDoc?.themeOverrides) as Theme
  if (!own?.colors) return data
  const base = await presetTheme(req, (data.preset ?? originalDoc?.preset) as Ref)
  const errors = contrastErrors([base], own, 'themeOverrides', { previous: originalDoc?.themeOverrides as Theme })
  fail(errors, req, { global: global.slug })
  return data
}
