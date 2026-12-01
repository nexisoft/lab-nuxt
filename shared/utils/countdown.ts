// shared/utils/countdown.ts
// Time left until a date, split into the units the countdown block shows. Pure: `now` is passed in.
export interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
  /** The date has passed (or is invalid). */
  done: boolean
}

export function timeLeft(target: string, now: number): TimeLeft {
  const end = Date.parse(target)
  const ms = Number.isNaN(end) ? 0 : end - now
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true }
  const total = Math.floor(ms / 1000)
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    done: false,
  }
}
