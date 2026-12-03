import { afterEach, describe, expect, it } from 'vite-plus/test'
import { mount, type VueWrapper } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { defineComponent, h, nextTick, ref } from 'vue'

import { install as installATable } from '@stonecrop/atable'

import AForm from '../src/components/AForm.vue'
import type { ResolvedField } from '../src/types'

let wrapper: VueWrapper | undefined

// Unbroken text, so a line is wider than a phone's screen.
const wide = (word: string) => word.repeat(20)

afterEach(() => wrapper?.unmount())

const settle = async () => {
	await nextTick()
	await nextTick()
	await new Promise(requestAnimationFrame)
	await new Promise(requestAnimationFrame)
}

// A form's table takes its columns from its schema. At phone width its lines scroll sideways, and the
// pinned column must stay beside the expand arrows, for the line the form opens with and for a line
// added afterwards (#595).
describe('A pinned column in a form table', { tags: ['component'] }, () => {
	it('stays beside the expand arrows when the lines scroll sideways', async () => {
		const record = ref<Record<string, any>>({ lines: [{ added: 'Today', item: wide('Widget'), note: wide('Note') }] })
		const schema = [
			{
				kind: 'table',
				fieldname: 'lines',
				component: 'ATable',
				label: 'Lines',
				config: { view: 'list-expansion' },
				schema: [
					{ fieldname: 'added', label: 'Added', component: 'ATextInput', pinned: true },
					{ fieldname: 'item', label: 'Item', component: 'ATextInput' },
					{ fieldname: 'note', label: 'Note', component: 'ATextInput' },
				],
			},
		] as unknown as ResolvedField[]
		const Host = defineComponent({
			setup: () => () =>
				h('div', { class: 'scroller', style: 'width: 360px; overflow-x: auto' }, [
					h(AForm, {
						schema,
						data: record.value,
						'onUpdate:data': (next: Record<string, any>) => (record.value = next),
					}),
				]),
		})
		wrapper = mount(Host, {
			attachTo: document.body,
			global: { plugins: [createPinia(), { install: installATable }], components: { AForm } },
		})
		await settle()

		const scroller = document.querySelector<HTMLElement>('.scroller')!
		const expectBesideArrows = (row: HTMLTableRowElement) => {
			const arrows = row.querySelector<HTMLElement>('td.sticky-index')!.getBoundingClientRect()
			const added = row.querySelector<HTMLElement>('td.sticky-column')!.getBoundingClientRect()
			expect(Math.abs(added.left - arrows.right)).toBeLessThan(1)
		}
		const lines = () => [...document.querySelectorAll<HTMLTableRowElement>('tbody tr.atable-row')]

		// The lines do scroll sideways: that is the case under test.
		expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth)
		scroller.scrollLeft = 200
		await settle()
		expect(scroller.scrollLeft).toBeGreaterThan(0)
		expectBesideArrows(lines()[0])

		// A line added after the table first shows lines.
		scroller.scrollLeft = 0
		record.value = { lines: [...record.value.lines, { added: 'Tomorrow', item: wide('Gadget'), note: wide('Note') }] }
		await settle()
		expect(lines()).toHaveLength(2)
		scroller.scrollLeft = 200
		await settle()
		for (const line of lines()) expectBesideArrows(line)
	})
})
