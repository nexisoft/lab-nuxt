// cms/src/fields/forms.ts
// Form builder settings: which field types editors may use (plus steps and choice cards from
// formFields.ts), who may see what, and the confirmation message as HTML for the site.
import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { PluginConfig as FormBuilderPluginConfig } from '@payloadcms/plugin-form-builder/types'
import type { Field } from 'payload'
import { anyone, isEditor } from '../access'
import { siteOrUser } from '../lib/siteSecret'
import { CardsField, StepField } from './formFields'

const loggedIn = ({ req }: { req: { user?: unknown } }) => Boolean(req.user)

export const formBuilderConfig: FormBuilderPluginConfig = {
  fields: {
    text: true,
    textarea: true,
    email: true,
    number: true,
    select: true,
    radio: true,
    checkbox: true,
    date: true,
    message: false, // rich text inside forms: rarely needed, and it would need HTML conversion
    country: false,
    state: false,
    payment: false,
    // Our own: steps (multi-step forms such as a project planner) and choice cards.
    step: StepField,
    cards: CardsField,
  },
  defaultToEmail: process.env.FORMS_DEFAULT_TO || undefined,
  formOverrides: {
    admin: {
      group: 'Content',
      description: 'Contact, quote and booking forms. Place one on a page with a Form section.',
    },
    // The site reads forms (fields, button, confirmation); who gets the emails stays private.
    access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
    fields: ({ defaultFields }) => [
      ...defaultFields.map((f) =>
        'name' in f && f.name === 'emails' ? ({ ...f, access: { read: loggedIn } } as Field) : f,
      ),
      {
        name: 'confirmationHtml',
        type: 'textarea',
        virtual: true,
        admin: { hidden: true },
        hooks: {
          afterRead: [
            ({ siblingData }) => {
              const value = siblingData?.confirmationMessage as SerializedEditorState | undefined
              return value?.root ? convertLexicalToHTML({ data: value }) : ''
            },
          ],
        },
      },
    ],
  },
  formSubmissionOverrides: {
    admin: { group: 'Content', defaultColumns: ['form', 'createdAt'] },
    // Created by the website after its spam checks (shared secret), read by editors, never edited.
    access: { create: siteOrUser, read: isEditor, update: () => false, delete: isEditor },
  },
}
