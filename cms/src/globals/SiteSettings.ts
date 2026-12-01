// cms/src/globals/SiteSettings.ts
import type { GlobalConfig } from 'payload'
import { anyone, isEditor } from '../access'
import { link, linkFields } from '../fields/link'
import { navbarFields } from '../fields/navbar'
import { image } from '../fields/image'
import { themeFields } from '../fields/theme'
import { readableSiteSettings } from '../hooks/readableTheme'
import { revalidateGlobal } from '../hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: { read: anyone, update: isEditor },
  hooks: { beforeChange: [readableSiteSettings], afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand',
          fields: [
            {
              name: 'brand',
              type: 'group',
              fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'tagline', type: 'text', required: true },
                { name: 'description', type: 'textarea', required: true },
                {
                  type: 'row',
                  fields: [
                    image('logo', false, 'Optional. Without a logo, the first letter of the name is shown.'),
                    image('logoOnDark', false, 'Light version for dark mode and transparent menus over photos.'),
                    image('favicon', false, 'Browser tab icon: a square PNG or SVG, at least 512 px.'),
                  ],
                },
                {
                  name: 'showName',
                  label: 'Show the name next to the logo',
                  type: 'checkbox',
                  defaultValue: true,
                },
              ],
            },
            {
              name: 'contact',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'email', type: 'email', required: true },
                    { name: 'phone', type: 'text', required: true },
                  ],
                },
                { name: 'address', type: 'text', required: true },
                { name: 'hours', type: 'text', required: true },
              ],
            },
            {
              name: 'socials',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', type: 'text', required: true },
                    { name: 'url', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Look',
          fields: [
            {
              name: 'preset',
              type: 'relationship',
              relationTo: 'presets',
              required: true,
              admin: { description: 'The starting look.' },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'header',
                  label: 'Navbar layout',
                  type: 'select',
                  options: [
                    { label: 'As preset', value: 'preset' },
                    ...['simple', 'centered', 'split', 'minimal'].map((v) => ({ label: v, value: v })),
                  ],
                  defaultValue: 'preset',
                },
                {
                  name: 'footer',
                  label: 'Footer layout',
                  type: 'select',
                  options: [
                    { label: 'As preset', value: 'preset' },
                    { label: 'columns', value: 'columns' },
                    { label: 'minimal', value: 'minimal' },
                  ],
                  defaultValue: 'preset',
                },
              ],
            },
            { name: 'navbar', type: 'group', label: 'Navbar options', fields: navbarFields(false) },
            {
              name: 'themeOverrides',
              type: 'group',
              admin: { description: 'Change only what should differ from the preset.' },
              fields: themeFields(false),
            },
          ],
        },
        {
          label: 'Menus',
          fields: [
            link('cta', 'Navbar button', true),
            {
              name: 'nav',
              label: 'Main menu',
              type: 'array',
              fields: [
                { type: 'row', fields: linkFields },
                {
                  name: 'children',
                  label: 'Dropdown links',
                  type: 'array',
                  fields: [{ type: 'row', fields: linkFields }],
                },
              ],
            },
            {
              name: 'footerLinks',
              type: 'group',
              fields: (['company', 'resources', 'legal'] as const).map((name) => ({
                name,
                type: 'array' as const,
                fields: [{ type: 'row' as const, fields: linkFields }],
              })),
            },
          ],
        },
      ],
    },
  ],
}
