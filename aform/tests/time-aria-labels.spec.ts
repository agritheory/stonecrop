import { describe, expect, it } from 'vite-plus/test'
import { mount } from '@vue/test-utils'

import ADateSelection from '../src/components/form/ADateSelection.vue'
import ADateTimeInput from '../src/components/form/ADateTimeInput.vue'
import ADuration from '../src/components/form/ADuration.vue'

// A screen reader announced only the hours box, by the label pointing at it; the minutes and seconds
// boxes and the AM/PM choice had no name (#604).
const names = (wrapper: ReturnType<typeof mount>) =>
	[...wrapper.findAll('input'), ...wrapper.findAll('select')].map(el => el.attributes('aria-label'))

describe("a time field's boxes", () => {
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

	it('carry an aria-label in place of the label, which shows nothing', () => {
		const wrapper = mount(ADateTimeInput, { attrs: { 'aria-label': 'Lead Time start time' } })
		expect(names(wrapper)).toEqual([
			'Lead Time start time hours',
			'Lead Time start time minutes',
			'Lead Time start time seconds',
			'Lead Time start time AM or PM',
		])
		expect(wrapper.find('label').exists()).toBe(false)
		expect(wrapper.attributes('aria-label')).toBeUndefined()
	})
})

// A Duration field's two times were announced alike, with neither the field's label nor which was which (#635).
describe('the boxes of a start and an end time', () => {
	const timeNames = (wrapper: ReturnType<typeof mount>) =>
		wrapper.findAllComponents(ADateTimeInput).map(time => names(time))

	it("carry a Duration field's label and which time they belong to", async () => {
		const wrapper = mount(ADuration, { props: { label: 'Lead Time' } })
		expect(timeNames(wrapper)).toEqual([
			['Lead Time start time hours', 'Lead Time start time minutes', 'Lead Time start time AM or PM'],
			['Lead Time end time hours', 'Lead Time end time minutes', 'Lead Time end time AM or PM'],
		])
		// The label still shows once, under the picker.
		expect(wrapper.findAll('label').map(label => label.text())).toEqual(['Lead Time'])

		await wrapper.setProps({ label: 'Transit Time' })
		expect(timeNames(wrapper).map(timeBoxes => timeBoxes[0])).toEqual([
			'Transit Time start time hours',
			'Transit Time end time hours',
		])
	})

	it('say which time they belong to without a label', () => {
		const wrapper = mount(ADateSelection, { props: { showEndTime: true, useSeconds: false } })
		expect(timeNames(wrapper)).toEqual([
			['Start time hours', 'Start time minutes', 'Start time AM or PM'],
			['End time hours', 'End time minutes', 'End time AM or PM'],
		])
	})

	it('carry the label alone when there is only one time', () => {
		const props = { selectRange: false, useSeconds: false }
		expect(timeNames(mount(ADateSelection, { props: { ...props, label: 'Scheduled For' } }))).toEqual([
			['Scheduled For hours', 'Scheduled For minutes', 'Scheduled For AM or PM'],
		])
		expect(timeNames(mount(ADateSelection, { props }))).toEqual([['Hours', 'Minutes', 'AM or PM']])
	})
})
