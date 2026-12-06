// modules/fonts.ts
// Self-hosted fonts. At build time, copies the files the approved fonts need (shared/utils/theme.ts:
// their weights, Latin and Latin Extended, woff2) out of the @fontsource packages, and writes one
// stylesheet per font at /fonts/css/<font>.css. A page links only its heading and body fonts.
// Font files live in a versioned folder, so browsers may keep them for a year.
// It also copies a few .woff files for the server, which draws share images with them.
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import { APPROVED_FONTS, fontFaces, fontId, shareFontFiles, shareFontWeights } from '../shared/utils/theme'

const require = createRequire(import.meta.url)

export default defineNuxtModule({
  meta: { name: 'self-hosted-fonts' },
  setup(_options, nuxt) {
    // Not in buildDir: Nuxt empties that after modules have run.
    const out = join(nuxt.options.rootDir, 'node_modules/.cache/self-hosted-fonts')
    rmSync(out, { recursive: true, force: true })
    mkdirSync(join(out, 'css'), { recursive: true })

    for (const name of Object.keys(APPROVED_FONTS)) {
      const id = fontId(name)
      const pkg = dirname(require.resolve(`@fontsource/${id}/package.json`))
      const { version } = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')) as { version: string }
      const ranges = JSON.parse(readFileSync(join(pkg, 'unicode.json'), 'utf8')) as Record<string, string>
      const folder = `${id}@${version}`
      mkdirSync(join(out, 'files', folder), { recursive: true })

      const css = fontFaces(name).map(({ weight, style, subset, file }) => {
        const from = join(pkg, 'files', file)
        if (!existsSync(from)) throw new Error(`[fonts] ${name}: missing ${file}. Check APPROVED_FONTS weights.`)
        copyFileSync(from, join(out, 'files', folder, file))
        return [
          '@font-face{',
          `font-family:'${name}';font-style:${style};font-weight:${weight};font-display:swap;`,
          `src:url(/fonts/files/${folder}/${file}) format('woff2');`,
          `unicode-range:${ranges[subset]};}`,
        ].join('')
      })
      writeFileSync(join(out, 'css', `${id}.css`), `${css.join('\n')}\n`)
    }

    // Share images (server/utils/shareImage.ts) are drawn on the server, which needs .woff files
    // (the renderer cannot read woff2): one heading and one text weight per font.
    const og = join(nuxt.options.rootDir, 'node_modules/.cache/og-fonts')
    rmSync(og, { recursive: true, force: true })
    mkdirSync(og, { recursive: true })
    for (const name of Object.keys(APPROVED_FONTS)) {
      const pkg = dirname(require.resolve(`@fontsource/${fontId(name)}/package.json`))
      for (const weight of new Set(Object.values(shareFontWeights(name)))) {
        for (const file of shareFontFiles(name, weight)) copyFileSync(join(pkg, 'files', file), join(og, file))
      }
    }
    nuxt.options.nitro.serverAssets ||= []
    nuxt.options.nitro.serverAssets.push({ baseName: 'og-fonts', dir: og })

    nuxt.options.nitro.publicAssets ||= []
    nuxt.options.nitro.publicAssets.push(
      // Stylesheet names don't change between versions, so they are cached for a day only.
      { dir: join(out, 'css'), baseURL: '/fonts/css', maxAge: 60 * 60 * 24 },
      { dir: join(out, 'files'), baseURL: '/fonts/files', maxAge: 60 * 60 * 24 * 365 },
    )
  },
})
