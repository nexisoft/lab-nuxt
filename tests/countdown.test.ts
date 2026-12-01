import { describe, expect, it } from 'vitest'
import { timeLeft } from '../shared/utils/countdown'

const now = Date.parse('2026-12-31T22:58:30+03:00')

describe('timeLeft', () => {
  it('splits the time left into days, hours, minutes and seconds', () => {
    expect(timeLeft('2027-01-02T00:00:00+03:00', now)).toEqual({
      days: 1,
      hours: 1,
      minutes: 1,
      seconds: 30,
      done: false,
    })
  })

  it('is done at and after the target', () => {
    expect(timeLeft('2026-12-31T22:58:30+03:00', now).done).toBe(true)
    expect(timeLeft('2020-01-01T00:00:00Z', now)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, done: true })
  })

  it('treats an invalid date as done instead of showing NaN', () => {
    expect(timeLeft('not a date', now).done).toBe(true)
  })
})
