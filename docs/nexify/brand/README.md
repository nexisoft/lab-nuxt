# Nexify brand files

Redrawn as vectors from the original logo image on 4 December 2026. The files are in
[`public/brand/`](../../../public/brand/).

| File                                                   | Use                                                        |
| ------------------------------------------------------ | ---------------------------------------------------------- |
| `nexify-logo.svg`                                      | Main logo: the mark with "Nexify / SOLUTIONS". Light pages |
| `nexify-logo-on-dark.svg`                              | The same for dark pages and dark mode                      |
| `nexify-logo-mono.svg`                                 | One colour (`currentColor`): stamps, white on purple       |
| `nexify-mark.svg`, `-on-dark.svg`, `-mono.svg`         | The N mark alone: small spaces, avatars, watermarks        |
| `favicon.svg`                                          | Browser tab icon; switches colours in dark mode by itself  |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Phone home screen and app icons                            |
| `icon-maskable-512.png`                                | Android adaptive icon (mark kept inside the safe circle)   |
| `og-default.png`                                       | Default image when a page is shared (1200 × 630)           |

`public/favicon.ico` (16, 32, 48 px) and `public/apple-touch-icon.png` are the fallbacks
browsers ask for on their own.

## Colours

| Name          | Light     | Dark      | Use                                                        |
| ------------- | --------- | --------- | ---------------------------------------------------------- |
| Nexify purple | `#3E2961` | `#AE8DE2` | Logo, buttons, links. White text on it: 12.4:1             |
| Nexify green  | `#1B8E26` | `#3FBF4C` | Logo, highlights, icons. Not for small white text (4.25:1) |
| Ink           | `#1A1530` | `#F2EFF8` | Body text                                                  |
| Paper         | `#FAF9FC` | `#0F0B1A` | Page background                                            |

The `nexify` theme preset (`server/data/presets/nexify.json`) uses these.

## Type

The wordmark is Outfit SemiBold ("Nexify") over Outfit Medium with wide letter spacing
("SOLUTIONS"). Both are converted to outlines, so the logo looks the same everywhere. Outfit is
free under the SIL Open Font License.

## Rules

- Leave clear space around the logo of at least the width of the "N" stroke.
- Don't recolour the two halves of the mark, stretch it, or put the full-colour version on a
  busy photo. Use the one-colour version there.
- The smallest size for the full logo is 28 px tall. Below that, use the mark alone.
