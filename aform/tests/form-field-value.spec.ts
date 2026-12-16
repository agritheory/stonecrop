import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import ABadge from '../src/components/form/ABadge.vue'
import ADateTimeInput from '../src/components/form/ADateTimeInput.vue'
import type { ResolvedField } from '../src/types'
import { mountBound } from './mount-bound'

// #548: a doctype may draw a field with ADateTimeInput or ABadge. Each shows the value its record
// holds, and an edit to the time reaches the record.
const global = { components: { ABadge, ADateTimeInput } }

const timeField = (overrides: Partial<ResolvedField> = {}) =>
	[
		{ kind: 'field', fieldname: 'start_time', label: 'Start Time', component: 'ADateTimeInput', ...overrides },
	] as ResolvedField[]

const timeInputs = (wrapper: ReturnType<typeof mountBound>) =>
	wrapper.findAll<HTMLInputElement>('input[type="text"]').map(input => input.element.value)

describe('ADateTimeInput as a form field', { tags: ['component'] }, () => {
	it("shows the record's time and the field's label", () => {
		const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: '09:30' } }, global })
		expect(timeInputs(wrapper)).toEqual(['09', '30', '00'])
		expect(wrapper.find<HTMLSelectElement>('select').element.value).toBe('AM')
		expect(wrapper.find('label').text()).toBe('Start Time')
	})

	it('shows an afternoon time as PM', () => {
		const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: '17:00:00' } }, global })
		expect(timeInputs(wrapper)).toEqual(['05', '00', '00'])
		expect(wrapper.find<HTMLSelectElement>('select').element.value).toBe('PM')
	})

	it('writes an edit to the record', async () => {
		const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: '09:30' } }, global })
		const hours = wrapper.findAll('input[type="text"]')[0]
		await hours.setValue('11')
		await hours.trigger('blur')
		expect(wrapper.props('data')).toEqual({ start_time: '11:30:00' })

		await wrapper.find('select').setValue('PM')
		expect(wrapper.props('data')).toEqual({ start_time: '23:30:00' })
	})

	it('leaves the record alone when it mounts, or when a field is left unchanged', async () => {
		const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: '09:30' } }, global })
		await wrapper.findAll('input[type="text"]')[1].trigger('blur')
		expect(wrapper.emitted('update:data')).toBeUndefined()
	})

	it('shows an empty time as empty boxes, and leaving them writes nothing', async () => {
		const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: null } }, global })
		expect(timeInputs(wrapper)).toEqual(['', '', ''])
		for (const input of wrapper.findAll('input[type="text"]')) await input.trigger('blur')
		await wrapper.find('select').trigger('change')
		expect(wrapper.emitted('update:data')).toBeUndefined()
	})

	it('writes the time once someone types into an empty field', async () => {
		const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: null } }, global })
		const hours = wrapper.findAll('input[type="text"]')[0]
		await hours.setValue('9')
		await hours.trigger('blur')
		expect(wrapper.props('data')).toEqual({ start_time: '09:00:00' })
	})

	it("empties its boxes when the record's time is cleared or another record comes in", async () => {
		const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: '09:30' } }, global })
		await wrapper.setProps({ data: { start_time: null } })
		expect(timeInputs(wrapper)).toEqual(['', '', ''])

		await wrapper.setProps({ data: { start_time: '14:15:00' } })
		await wrapper.setProps({ data: {} })
		expect(timeInputs(wrapper)).toEqual(['', '', ''])
		for (const input of wrapper.findAll('input[type="text"]')) await input.trigger('blur')
		expect(wrapper.emitted('update:data')).toBeUndefined()
	})

	it('holds null once someone empties a box of its time', async () => {
		const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: '09:30' } }, global })
		const hours = wrapper.findAll('input[type="text"]')[0]
		await hours.setValue('')
		await hours.trigger('blur')
		expect(wrapper.props('data')).toEqual({ start_time: null })
		expect(timeInputs(wrapper)).toEqual(['', '', ''])
	})

	it('holds null when its boxes are emptied one at a time, and writes nothing more', async () => {
		const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: '09:30:15' } }, global })
		for (const index of [0, 1, 2]) {
			const box = wrapper.findAll('input[type="text"]')[index]
			await box.setValue('')
			await box.trigger('blur')
		}
		const written = (wrapper.emitted('update:data') ?? []).map(([record]) => record)
		expect(written).toEqual([{ start_time: null }])
		expect(timeInputs(wrapper)).toEqual(['', '', ''])
	})

	it('writes a time typed into an empty field without seconds', async () => {
		const wrapper = mountBound({
			props: { schema: timeField({ useSeconds: false } as Partial<ResolvedField>), data: { start_time: null } },
			global,
		})
		const minutes = wrapper.findAll('input[type="text"]')[1]
		await minutes.setValue('45')
		await minutes.trigger('blur')
		expect(wrapper.props('data')).toEqual({ start_time: '00:45' })
	})

	it('crosses noon with an arrow key without writing a minute of 60', async () => {
		const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: '11:59:00' } }, global })
		await wrapper.findAll('input[type="text"]')[1].trigger('keydown', { key: 'ArrowUp' })
		const written = (wrapper.emitted('update:data') ?? []).map(([record]) => record)
		expect(written).toEqual([{ start_time: '12:00:00' }])
		expect(timeInputs(wrapper)).toEqual(['12', '00', '00'])
		expect(wrapper.find<HTMLSelectElement>('select').element.value).toBe('PM')
	})

	it('shows the time as text in display mode', () => {
		const wrapper = mountBound({
			props: { schema: timeField({ mode: 'display' }), data: { start_time: '17:00:00' } },
			global,
		})
		expect(wrapper.find('.aform_display-value').text()).toBe('05:00:00 PM')
	})
})

describe('ABadge as a form field', { tags: ['component'] }, () => {
	const badgeField = (options?: Record<string, unknown>) =>
		[{ kind: 'field', fieldname: 'status', label: 'Status', component: 'ABadge', options }] as ResolvedField[]

	it("shows the record's value, not the field's label", () => {
		const wrapper = mountBound({ props: { schema: badgeField(), data: { status: 'Open' } }, global })
		expect(wrapper.find('.abadge').text()).toBe('Open')
		expect(wrapper.find('label').text()).toBe('Status')
	})

	it("paints the value's badge from the field's options", () => {
		const wrapper = mountBound({
			props: { schema: badgeField({ Open: 'warning', Closed: 'success' }), data: { status: 'Closed' } },
			global,
		})
		const badge = wrapper.find('.abadge')
		expect(badge.text()).toBe('Closed')
		expect(badge.classes()).toContain('abadge--success')
	})

	it("paints the badge its field's format returns, as ADropdown does", () => {
		const schema = [
			{
				kind: 'field',
				fieldname: 'status',
				label: 'Status',
				component: 'ABadge',
				format: "(value) => ({ label: value === 'Open' ? 'To Do' : value, variant: 'danger' })",
			},
		] as ResolvedField[]
		const wrapper = mountBound({ props: { schema, data: { status: 'Open' } }, global })
		const badge = wrapper.find('.abadge')
		expect(badge.text()).toBe('To Do')
		expect(badge.classes()).toContain('abadge--danger')
	})

	it('leaves a badge drawn on its own reading its label', () => {
		const wrapper = mount(ABadge, { props: { label: 'Open', value: 'Closed', options: { Closed: 'success' } } })
		expect(wrapper.text()).toBe('Open')
		expect(wrapper.classes()).toContain('abadge--cell-fill')
	})

	it('shows no badge for an empty value', () => {
		const wrapper = mountBound({ props: { schema: badgeField(), data: { status: null } }, global })
		expect(wrapper.find('.abadge').exists()).toBe(false)
		expect(wrapper.find('label').text()).toBe('Status')
	})
})
// A box that holds no time writes nothing: it never becomes the box's highest value (12:30 AM, :59).
it.each([
	[0, 'after lunch'],
	[1, '3x'],
	[1, '75'],
	[2, 'ab'],
	[0, '24'],
])('writes nothing when box %i holds %j, and shows the time the record holds', async (box, typed) => {
	const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: '09:30:00' } }, global })
	const input = wrapper.findAll('input[type="text"]')[box]
	await input.setValue(typed)
	await input.trigger('blur')
	expect(wrapper.emitted('update:data')).toBeUndefined()
	expect(timeInputs(wrapper)).toEqual(['09', '30', '00'])
	expect(wrapper.find<HTMLSelectElement>('select').element.value).toBe('AM')
})

it('writes nothing for an unreadable box in an empty field, and keeps it empty', async () => {
	const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: null } }, global })
	const hours = wrapper.findAll('input[type="text"]')[0]
	await hours.setValue('after lunch')
	await hours.trigger('blur')
	expect(wrapper.emitted('update:data')).toBeUndefined()
	expect(timeInputs(wrapper)).toEqual(['', '', ''])
})

// On a 12-hour clock, 13–23 is read as a 24-hour clock writes it: 13 is 1 PM.
it.each([
	['13', '13:30:00', '01', 'PM'],
	['23', '23:30:00', '11', 'PM'],
	['0', '00:30:00', '12', 'AM'],
])('reads hours %j as %s', async (typed, stored, shownHours, meridiem) => {
	const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: '09:30:00' } }, global })
	const hours = wrapper.findAll('input[type="text"]')[0]
	await hours.setValue(typed)
	await hours.trigger('blur')
	expect(wrapper.props('data')).toEqual({ start_time: stored })
	expect(timeInputs(wrapper)).toEqual([shownHours, '30', '00'])
	expect(wrapper.find<HTMLSelectElement>('select').element.value).toBe(meridiem)
})

// A table's time cell shows `2:15 PM`; opened in the line's form, it is the same afternoon.
it.each([
	['2:15 PM', ['02', '15', '00'], 'PM'],
	['14:30:00+05:30', ['02', '30', '00'], 'PM'],
	['09:30:00.000000', ['09', '30', '00'], 'AM'],
])('shows %j as the time a table cell shows', (value, boxes, meridiem) => {
	const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: value } }, global })
	expect(timeInputs(wrapper)).toEqual(boxes)
	expect(wrapper.find<HTMLSelectElement>('select').element.value).toBe(meridiem)
})

// #606: a pasted time sets that time, and pasted text that isn't one leaves the field as it was.
const paste = async (wrapper: ReturnType<typeof mountBound>, box: number, text: string) => {
	const input = wrapper.findAll<HTMLInputElement>('input[type="text"]')[box]
	const event = new Event('paste', { bubbles: true, cancelable: true })
	Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } })
	input.element.dispatchEvent(event)
	await input.trigger('blur')
}

// A pasted time without AM or PM is read by the browser's locale, so each test names one rather than take the runner's.
const { DateTimeFormat } = Intl
const useLocale = (locale: string) => {
	vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(function (locales, options) {
		return new DateTimeFormat(locales ?? locale, options)
	})
}
beforeEach(() => useLocale('en-US'))
afterEach(() => vi.restoreAllMocks())

it.each([
	[0, '2:30 PM', '14:30:00', ['02', '30', '00'], 'PM'],
	[1, '2:30 PM', '14:30:00', ['02', '30', '00'], 'PM'],
	[0, '14:30', '14:30:00', ['02', '30', '00'], 'PM'],
	[2, '9pm', '21:00:00', ['09', '00', '00'], 'PM'],
	[0, '1430', '14:30:00', ['02', '30', '00'], 'PM'],
	[0, '14.30', '14:30:00', ['02', '30', '00'], 'PM'],
	[1, '14.30', '14:30:00', ['02', '30', '00'], 'PM'],
])('when box %i is pasted %j, writes %s', async (box, text, stored, boxes, meridiem) => {
	const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: '09:30:00' } }, global })
	await paste(wrapper, box, text)
	expect(wrapper.props('data')).toEqual({ start_time: stored })
	expect(timeInputs(wrapper)).toEqual(boxes)
	expect(wrapper.find<HTMLSelectElement>('select').element.value).toBe(meridiem)
})

// On a 12-hour locale, a pasted time that names no AM or PM is read as typed: an hour from 1 to 12 keeps the field's
// AM/PM, and 0 and 13–23 are a 24-hour time, which sets it, as a pasted AM or PM does.
it.each([
	['21:30:00', 0, '2:30', '14:30:00', ['02', '30', '00'], 'PM'],
	['21:30:00', 1, '2:30', '14:30:00', ['02', '30', '00'], 'PM'],
	['21:30:00', 0, '0230', '14:30:00', ['02', '30', '00'], 'PM'],
	['21:30:00', 0, '14:30', '14:30:00', ['02', '30', '00'], 'PM'],
	['21:30:00', 0, '0:30', '00:30:00', ['12', '30', '00'], 'AM'],
	['21:30:00', 0, '2:30 AM', '02:30:00', ['02', '30', '00'], 'AM'],
	['09:30:00', 0, '12:30', '00:30:00', ['12', '30', '00'], 'AM'],
	['21:30:00', 0, '12:30', '12:30:00', ['12', '30', '00'], 'PM'],
	[null, 0, '2:30', '02:30:00', ['02', '30', '00'], 'AM'],
	[null, 0, '14.30', '14:30:00', ['02', '30', '00'], 'PM'],
])('in a field holding %s, when box %i is pasted %j, writes %s', async (held, box, text, stored, boxes, meridiem) => {
	const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: held } }, global })
	await paste(wrapper, box, text)
	expect(wrapper.props('data')).toEqual({ start_time: stored })
	expect(timeInputs(wrapper)).toEqual(boxes)
	expect(wrapper.find<HTMLSelectElement>('select').element.value).toBe(meridiem)
})

// On a 24-hour locale, a pasted time that names no AM or PM is a 24-hour time, whatever half of the day the field holds.
it.each([
	['en-GB', '21:30:00', 0, '9:30', '09:30:00', ['09', '30', '00'], 'AM'],
	['en-GB', '21:30:00', 1, '9:30', '09:30:00', ['09', '30', '00'], 'AM'],
	['en-GB', '21:30:00', 0, '0930', '09:30:00', ['09', '30', '00'], 'AM'],
	['en-GB', '09:30:00', 0, '12:30', '12:30:00', ['12', '30', '00'], 'PM'],
	['en-GB', '09:30:00', 0, '1230', '12:30:00', ['12', '30', '00'], 'PM'],
	['en-GB', '21:30:00', 0, '2:30 PM', '14:30:00', ['02', '30', '00'], 'PM'],
	['en-GB', null, 0, '9:30', '09:30:00', ['09', '30', '00'], 'AM'],
	['en-GB', null, 0, '12:30', '12:30:00', ['12', '30', '00'], 'PM'],
	['fi-FI', '21:30:00', 0, '9.30', '09:30:00', ['09', '30', '00'], 'AM'],
])(
	'in %s, in a field holding %s, when box %i is pasted %j, writes %s',
	async (locale, held, box, text, stored, boxes, meridiem) => {
		useLocale(locale)
		const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: held } }, global })
		await paste(wrapper, box, text)
		expect(wrapper.props('data')).toEqual({ start_time: stored })
		expect(timeInputs(wrapper)).toEqual(boxes)
		expect(wrapper.find<HTMLSelectElement>('select').element.value).toBe(meridiem)
	}
)

// A field on a 24-hour clock has no AM/PM to keep: a pasted time is the time it writes, in any locale.
it.each([
	['en-US', '21:30:00', '9:30', '09:30:00', ['09', '30', '00']],
	['en-US', '09:30:00', '14.30', '14:30:00', ['14', '30', '00']],
	['en-US', '09:30:00', '2:30 PM', '14:30:00', ['14', '30', '00']],
	['en-GB', '21:30:00', '9:30', '09:30:00', ['09', '30', '00']],
	['en-GB', null, '14.30', '14:30:00', ['14', '30', '00']],
])(
	'in %s, in a 24-hour field holding %s, when the hours are pasted %j, writes %s',
	async (locale, held, text, stored, boxes) => {
		useLocale(locale)
		const schema = timeField({ allowMilitaryTime: true } as Partial<ResolvedField>)
		const wrapper = mountBound({ props: { schema, data: { start_time: held } }, global })
		await paste(wrapper, 0, text)
		expect(wrapper.props('data')).toEqual({ start_time: stored })
		expect(timeInputs(wrapper)).toEqual(boxes)
		expect(wrapper.find('select').exists()).toBe(false)
	}
)

// A field without seconds holds no pasted seconds but none.
it('refuses pasted seconds in a field without a seconds box', async () => {
	const schema = timeField({ useSeconds: false } as Partial<ResolvedField>)
	const wrapper = mountBound({ props: { schema, data: { start_time: '09:30' } }, global })
	await paste(wrapper, 0, '2:30:45')
	await paste(wrapper, 0, '023045')
	expect(wrapper.emitted('update:data')).toBeUndefined()
	expect(timeInputs(wrapper)).toEqual(['09', '30'])

	await paste(wrapper, 0, '2:30:00')
	expect(wrapper.props('data')).toEqual({ start_time: '02:30' })
})

// One or two digits pasted into the hours box set only the hours, as typing them does.
it.each([
	['09:30:15', '2', '02:30:15', ['02', '30', '15'], 'AM'],
	['21:30:15', '2', '14:30:15', ['02', '30', '15'], 'PM'],
	['09:30:15', '14', '14:30:15', ['02', '30', '15'], 'PM'],
])(
	'in a field holding %s, sets only the hours when %j is pasted into them',
	async (held, text, stored, boxes, meridiem) => {
		const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: held } }, global })
		await paste(wrapper, 0, text)
		expect(wrapper.props('data')).toEqual({ start_time: stored })
		expect(timeInputs(wrapper)).toEqual(boxes)
		expect(wrapper.find<HTMLSelectElement>('select').element.value).toBe(meridiem)
	}
)

it.each([
	[1, 'after lunch'],
	[0, 'after lunch'],
	[2, 'ab'],
	[1, '3x'],
	[1, '1430'],
])('writes nothing when box %i is pasted %j, and shows the time the record holds', async (box, text) => {
	const wrapper = mountBound({ props: { schema: timeField(), data: { start_time: '09:30:00' } }, global })
	await paste(wrapper, box, text)
	expect(wrapper.emitted('update:data')).toBeUndefined()
	expect(timeInputs(wrapper)).toEqual(['09', '30', '00'])
	expect(wrapper.find<HTMLSelectElement>('select').element.value).toBe('AM')
})
