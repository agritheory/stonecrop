import { Temporal } from 'temporal-polyfill'

/**
 * Reads a `YYYY-MM-DD` day. Anything that is not a real day written exactly that way reads as no day.
 *
 * Not `Temporal.PlainDate.from` alone: it also takes the day out of a date-time, which would show a day
 * field over a date-time column as a day instead of as the mismatch it is.
 * @param day - The day, as `YYYY-MM-DD`
 * @public
 */
export function fromISODate(day: string): Temporal.PlainDate | undefined {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return undefined

	try {
		return Temporal.PlainDate.from(day)
	} catch {
		return undefined
	}
}

// `HH:MM`, `HH:MM:SS` or `HH:MM:SS.fff`, as Postgres writes a `time` column, with the offset a `timetz` column adds.
const CLOCK_24 = /^(\d{1,2}):(\d{2})(?::(\d{2})(\.\d{1,9})?)?(?:Z|[+-]\d{2}(?::?\d{2}){0,2})?$/i
// `2 PM`, `2:15 pm`, `2:15:30 p.m.`: a time as a 12-hour clock writes one.
const CLOCK_12 = /^(\d{1,2})(?::(\d{2})(?::(\d{2})(\.\d{1,9})?)?)?\s*([ap])\.?\s*m?\.?$/i

/**
 * Reads a time of day, as stored or as typed: `09:30`, `9:30:15`, Postgres' `09:30:00.000000`, a `timetz`
 * column's `09:30:00+05:30` (the time as written, its offset set aside), and a 12-hour `9:30 PM` or `9pm`.
 * Anything else, a date-time included, reads as no time.
 * @param time - The time of day
 * @public
 */
export function parseTimeOfDay(time: string): Temporal.PlainTime | undefined {
	const text = time.trim()
	const clock24 = CLOCK_24.exec(text)
	const clock12 = clock24 ? undefined : CLOCK_12.exec(text)
	const match = clock24 ?? clock12
	if (!match) return undefined

	let hour = Number(match[1])
	if (clock12) {
		if (hour < 1 || hour > 12) return undefined
		hour = (hour % 12) + (match[5].toLowerCase() === 'p' ? 12 : 0)
	}
	const minute = match[2] ?? '00'
	const second = match[3] ?? '00'
	if (hour > 23 || Number(minute) > 59 || Number(second) > 59) return undefined

	try {
		return Temporal.PlainTime.from(`${String(hour).padStart(2, '0')}:${minute}:${second}${match[4] ?? ''}`)
	} catch {
		return undefined
	}
}

/**
 * A time of day as the user's locale writes one: `9:30 PM` in `en-US`, `21:30` in `en-GB`. The seconds show
 * only when the time has some.
 * @param time - The time of day
 * @param locales - The locale to write it in; the user's own by default
 * @public
 */
export function formatTimeOfDay(time: Temporal.PlainTime, locales?: Intl.LocalesArgument): string {
	return time.toLocaleString(locales, {
		hour: 'numeric',
		minute: '2-digit',
		...(time.second || time.millisecond || time.microsecond || time.nanosecond ? { second: '2-digit' } : {}),
	})
}
