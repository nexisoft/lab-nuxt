// server/utils/shareImage.ts
// Draws a share image for a ShareCard (shared/utils/shareCard.ts): satori lays the card out as an
// SVG, resvg turns that into a PNG. No browser involved. Plain on purpose: the site's light colours
// and fonts, the brand, one small line, the title and the web address.
// Fonts come through `loadFont`, so tests can read them from node_modules.
import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'
import { SHARE_IMAGE_SIZE, shareTitleSize, type ShareCard } from '#shared/utils/shareCard'
import { APPROVED_FONTS, shareFontFiles, shareFontWeights } from '#shared/utils/theme'

export type FontLoader = (file: string) => Promise<ArrayBuffer | Uint8Array>

interface Node {
  type: string
  props: { style: Record<string, string | number>; children?: string | Node | Node[] }
}
const el = (style: Node['props']['style'], children?: Node['props']['children']): Node => ({
  type: 'div',
  props: { style, children },
})

/** A font the site may not have approved falls back to Inter (the files exist for approved ones only). */
const approved = (name: string) => (APPROVED_FONTS[name] ? name : 'Inter')

/** The card's layout as satori elements (the same shape JSX would produce). */
export function shareCardTree(card: ShareCard): Node {
  const { bg, fg, muted, primary } = card.colors
  const heading = shareFontWeights(approved(card.fonts.heading)).heading
  const body = shareFontWeights(approved(card.fonts.body)).body
  return el(
    {
      ...SHARE_IMAGE_SIZE,
      // satori adds padding to the size unless told otherwise.
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '72px 80px 64px',
      backgroundColor: bg,
      color: fg,
      fontFamily: 'Body',
      fontWeight: body,
    },
    [
      el({ fontFamily: 'Heading', fontWeight: heading, fontSize: 34 }, card.brand),
      el({ display: 'flex', flexDirection: 'column' }, [
        el(
          {
            display: 'block',
            lineClamp: 1,
            marginBottom: 20,
            fontSize: 26,
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: primary,
          },
          card.eyebrow,
        ),
        el(
          {
            display: 'block',
            lineClamp: 3,
            fontFamily: 'Heading',
            fontWeight: heading,
            fontSize: shareTitleSize(card.title),
            lineHeight: 1.12,
          },
          card.title,
        ),
      ]),
      el({ display: 'flex', alignItems: 'center', fontSize: 26, color: muted }, [
        el({ width: 56, height: 6, marginRight: 20, borderRadius: 3, backgroundColor: primary }),
        el({}, card.domain),
      ]),
    ],
  )
}

export async function renderShareImage(card: ShareCard, loadFont: FontLoader): Promise<Buffer> {
  const families = [
    ['Heading', approved(card.fonts.heading), 'heading'],
    ['Body', approved(card.fonts.body), 'body'],
  ] as const
  const fonts = (
    await Promise.all(
      families.map(async ([family, name, role]) => {
        const weight = shareFontWeights(name)[role]
        const files = await Promise.all(shareFontFiles(name, weight).map(loadFont))
        return files.map((data) => ({ name: family, data, weight, style: 'normal' as const }))
      }),
    )
  ).flat()

  // satori's types expect React elements; the plain object tree is what JSX compiles to.
  const svg = await satori(shareCardTree(card) as unknown as Parameters<typeof satori>[0], {
    ...SHARE_IMAGE_SIZE,
    fonts: fonts.map((f) => ({ ...f, data: f.data as ArrayBuffer, weight: f.weight as 400 })),
  })
  return new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng()
}
