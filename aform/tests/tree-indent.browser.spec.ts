import { afterEach, describe, expect, it } from 'vite-plus/test'
import { mount, type VueWrapper } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { defineComponent, h, nextTick } from 'vue'

import { ATable, install as installATable } from '@stonecrop/atable'
import type { TableColumn } from '@stonecrop/atable'

let wrapper: VueWrapper | undefined
afterEach(() => wrapper?.unmount())

// In a real browser: the indent is padding the cell's stylesheet adds, which jsdom never applies.
describe('a tree table', { tags: ['component'] }, () => {
	it('starts each row further in than its parent', async () => {
		const rows = [
			{ id: '1', account: 'Assets', indent: 0 },
			{ id: '2', account: 'Current Assets', parent: 0, indent: 2 },
			{ id: '3', account: 'Cash', parent: 1, indent: 4 },
		]
		const columns: TableColumn[] = [{ name: 'account', label: 'Account', align: 'left', edit: false, width: '30ch' }]
		const Host = defineComponent({
			setup: () => () =>
				h(ATable, { id: 'accounts', rows, columns, config: { view: 'tree', defaultTreeExpansion: 'leaf' } }),
		})
		wrapper = mount(Host, { attachTo: document.body, global: { plugins: [createPinia(), { install: installATable }] } })
		await nextTick()

		const textLeft = Array.from(
			document.querySelectorAll<HTMLElement>('td.atable-cell[data-colindex="0"] span'),
			span => Math.round(span.getBoundingClientRect().left)
		)

		expect(textLeft).toHaveLength(3)
		expect(textLeft[1]).toBeGreaterThan(textLeft[0])
		expect(textLeft[2]).toBeGreaterThan(textLeft[1])
	})

	it('leaves the cells of a table drawn inside an indented cell where they are', async () => {
		const columns: TableColumn[] = [
			{ name: 'a', label: 'A', align: 'left', edit: false, width: '20ch' },
			{ name: 'b', label: 'B', align: 'left', edit: false, width: '20ch' },
		]
		const Inner = defineComponent({
			setup: () => () =>
				h(ATable, { id: 'inner', rows: [{ id: 'x', a: 'in-a', b: 'in-b' }], columns, config: { view: 'list' } }),
		})
		const Host = defineComponent({
			setup: () => () =>
				h(ATable, {
					id: 'outer',
					rows: [{ id: '1', a: 1, b: 'b', indent: 6 }],
					columns: [{ ...columns[0], cellComponent: 'InnerTable', width: '60ch' }, columns[1]],
					config: { view: 'list' },
				}),
		})
		wrapper = mount(Host, {
			attachTo: document.body,
			global: {
				plugins: [createPinia(), { install: installATable }, { install: app => app.component('InnerTable', Inner) }],
			},
		})
		await nextTick()
		await nextTick()

		const outerCells = Array.from(document.querySelectorAll<HTMLElement>('td.atable-cell')).filter(
			cell => !cell.parentElement?.closest('td')
		)
		const unindented = getComputedStyle(outerCells.find(cell => cell.dataset.colindex === '1')!)
		const innerCells = Array.from(document.querySelectorAll<HTMLElement>('td.atable-cell td.atable-cell'))

		const indented = getComputedStyle(outerCells.find(cell => cell.dataset.colindex === '0')!)
		expect(parseFloat(indented.paddingLeft)).toBeGreaterThan(parseFloat(unindented.paddingLeft))
		expect(innerCells).toHaveLength(2)
		for (const cell of innerCells) expect(getComputedStyle(cell).paddingLeft).toBe(unindented.paddingLeft)
	})
})
