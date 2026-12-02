import { describe, expect, it } from 'vitest'
import { planSync } from '../cms/src/lib/newsletterSync'

describe('CMS ↔ Listmonk sync plan', () => {
  it('copies confirmed people Listmonk does not have yet', () => {
    const plan = planSync([{ email: 'a@x.co', status: 'confirmed' }], [])
    expect(plan.pushConfirmed).toEqual(['a@x.co'])
  })

  it('unsubscribes in the CMS whoever left (or was blocklisted) in Listmonk', () => {
    const plan = planSync([{ email: 'a@x.co', status: 'confirmed' }], [{ email: 'a@x.co', off: true }])
    expect(plan.unsubscribeLocally).toEqual(['a@x.co'])
    expect(plan.pushConfirmed).toEqual([])
  })

  it('unsubscribe wins: someone who left in the CMS is unsubscribed in Listmonk too', () => {
    const plan = planSync([{ email: 'a@x.co', status: 'unsubscribed' }], [{ email: 'a@x.co', off: false }])
    expect(plan.pushUnsubscribed).toEqual(['a@x.co'])
  })

  it('adds people who were added directly in Listmonk', () => {
    const plan = planSync([], [{ email: 'new@x.co', off: false }, { email: 'gone@x.co', off: true }])
    expect(plan.importLocally).toEqual(['new@x.co'])
  })

  it('leaves pending people alone and changes nothing when both agree', () => {
    const plan = planSync(
      [
        { email: 'p@x.co', status: 'pending' },
        { email: 'ok@x.co', status: 'confirmed' },
        { email: 'left@x.co', status: 'unsubscribed' },
      ],
      [
        { email: 'ok@x.co', off: false },
        { email: 'left@x.co', off: true },
      ],
    )
    expect(plan).toEqual({ pushConfirmed: [], pushUnsubscribed: [], unsubscribeLocally: [], importLocally: [] })
  })

  it('matches emails regardless of capitals', () => {
    const plan = planSync([{ email: 'Amina@X.co', status: 'confirmed' }], [{ email: 'amina@x.co', off: false }])
    expect(plan.pushConfirmed).toEqual([])
  })
})
