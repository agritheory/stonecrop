import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'

import ADateTimeInput from '../src/components/form/ADateTimeInput.vue'

// A screen reader announced only the hours box, by the label pointing at it; the minutes and seconds
// boxes and the AM/PM choice had no name (#604).
describe("a time field's boxes", () => {
	const names = (wrapper: ReturnType<typeof mount>) =>
		[...wrapper.findAll('input'), ...wrapper.findAll('select')].map(el => el.attributes('aria-label'))

	it('each carry their part with the field label', () => {
		const wrapper = mount(ADateTimeInput, { props: { label: 'Delivery Time', uuid: 'delivery' } })
		expect(names(wrapper)).toEqual([
			'Delivery Time hours',
			'Delivery Time minutes',
			'Delivery Time seconds',
			'Delivery Time AM or PM',
		])
	})

	it('carry their part alone without a label', () => {
		const wrapper = mount(ADateTimeInput)
		expect(names(wrapper)).toEqual(['Hours', 'Minutes', 'Seconds', 'AM or PM'])
	})

	it('name only the boxes shown', () => {
		const wrapper = mount(ADateTimeInput, {
			props: { label: 'Start', useSeconds: false, allowMilitaryTime: true },
		})
		expect(names(wrapper)).toEqual(['Start hours', 'Start minutes'])
	})

	it('hide the colons between them from a screen reader', () => {
		const wrapper = mount(ADateTimeInput)
		const colons = wrapper.findAll('.colon')
		expect(colons.length).toBe(2)
		colons.forEach(colon => expect(colon.attributes('aria-hidden')).toBe('true'))
	})
})
