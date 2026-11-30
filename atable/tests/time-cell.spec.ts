import { setActivePinia, createPinia } from 'pinia'
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

import ACell from '../src/components/ACell.vue'
import ATable from '../src/components/ATable.vue'

// A time cell shows a time as the locale writes one, so what someone types back is read as a time, not saved as
// text (#568).
describe('time cells', { tags: ['component'] }, () => {
	beforeEach(() => {
		setActivePinia(createPinia())
	})

	const mountTable = (at: string | null = '09:30:00') =>
		mount(ATable, {
			props: {
				rows: [{ at }],
				columns: [{ name: 'at', label: 'At', component: 'ADateTimeInput', edit: true }],
				config: { view: 'list' },
			},
			attachTo: document.body,
			global: { components: { ACell } },
		})

	type Table = ReturnType<typeof mountTable>
	const timeCell = (wrapper: Table) => wrapper.find<HTMLTableCellElement>('td[data-colindex="0"]')

	const typeAndLeave = async (wrapper: Table, text: string) => {
		const cell = timeCell(wrapper)
		await cell.trigger('focus')
		cell.element.textContent = text
		await cell.trigger('input')
		await cell.trigger('focusout')
		await wrapper.vm.$nextTick()
	}

	it.each([
		['2:30 PM', '14:30:00'],
		['2:30 pm', '14:30:00'],
		['14:30', '14:30:00'],
		['7:05:09 AM', '07:05:09'],
	])('saves %j as %s', async (typed, stored) => {
		const wrapper = mountTable()
		await typeAndLeave(wrapper, typed)
		expect(wrapper.vm.store.getCellData(0, 0)).toBe(stored)
		expect(timeCell(wrapper).text()).not.toBe('Invalid Time')
		wrapper.unmount()
	})

	it('reads the typed time once the cell is left, not as it is typed', async () => {
		const wrapper = mountTable()
		const cell = timeCell(wrapper)
		await cell.trigger('focus')
		cell.element.textContent = '2:3'
		await cell.trigger('input')
		await new Promise(resolve => setTimeout(resolve, 350))
		expect(wrapper.vm.store.getCellData(0, 0)).toBe('09:30:00')
		wrapper.unmount()
	})

	it('reads the typed time on Enter', async () => {
		const wrapper = mountTable()
		const cell = timeCell(wrapper)
		await cell.trigger('focus')
		cell.element.textContent = '6 pm'
		await cell.trigger('keydown', { key: 'Enter' })
		expect(wrapper.vm.store.getCellData(0, 0)).toBe('18:00:00')
		wrapper.unmount()
	})

	it('keeps the time it held when the text is no time', async () => {
		const wrapper = mountTable()
		const shownBefore = timeCell(wrapper).text()
		await typeAndLeave(wrapper, 'after lunch')
		expect(wrapper.vm.store.getCellData(0, 0)).toBe('09:30:00')
		expect(timeCell(wrapper).text()).toBe(shownBefore)
		wrapper.unmount()
	})

	it('holds no time once emptied', async () => {
		const wrapper = mountTable()
		await typeAndLeave(wrapper, '')
		expect(wrapper.vm.store.getCellData(0, 0)).toBeNull()
		wrapper.unmount()
	})

	it('does not rewrite a stored time typed back as it shows', async () => {
		const wrapper = mountTable('09:30:00.000000')
		await typeAndLeave(wrapper, '9:30 AM')
		expect(wrapper.vm.store.getCellData(0, 0)).toBe('09:30:00.000000')
		wrapper.unmount()
	})
})
