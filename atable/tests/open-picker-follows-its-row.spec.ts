import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h, nextTick } from 'vue'

import ACell from '../src/components/ACell.vue'
import ARow from '../src/components/ARow.vue'
import ATable from '../src/components/ATable.vue'
import type { TableRow } from '../src/types'

vi.mock('@vueuse/core', async importOriginal => ({
	// Partial mock, as in modal.spec.ts: the real module's other exports stay intact.
	...(await importOriginal<typeof import('@vueuse/core')>()),
	useElementBounding: vi.fn(() => ({
		left: { value: 10 },
		bottom: { value: 60 },
		width: { value: 200 },
		height: { value: 100 },
	})),
}))

// A picker as an app registers one for a column's `modalComponent`: it notes the row it was made for, as a picker that
// loads its row's choices once does, and writes to the row number the table hands it, at once or once `answer` settles.
let pickersMade = 0
let answer: Promise<void> = Promise.resolve()
const RowPicker = defineComponent({
	props: ['store', 'rowIndex', 'colIndex'],
	setup(props) {
		pickersMade++
		const madeFor = props.store.rows[props.rowIndex]?.item ?? '(blank row)'
		const pickLater = async () => {
			await answer
			props.store.setCellData(props.colIndex, props.rowIndex, 50)
		}
		return () =>
			h('div', { class: 'row-picker' }, [
				h('span', { class: 'made-for' }, madeFor),
				h(
					'button',
					{ class: 'pick', onClick: () => props.store.setCellData(props.colIndex, props.rowIndex, 50) },
					'pick'
				),
				h('button', { class: 'pick-later', onClick: pickLater }, 'pick later'),
			])
	},
})

describe('an open picker when rows are renumbered', { tags: ['component'] }, () => {
	beforeEach(() => {
		setActivePinia(createPinia())
		pickersMade = 0
		answer = Promise.resolve()
	})
	afterEach(() => vi.restoreAllMocks())

	const mountTable = () => {
		const wrapper = mount(ATable, {
			attachTo: document.body,
			global: { components: { RowPicker } },
			props: {
				rows: [
					{ item: 'Widget A', qty: 12 },
					{ item: 'Widget B', qty: 7 },
					{ item: 'Widget C', qty: 34 },
				],
				'onUpdate:rows': (next: TableRow[]) => wrapper.setProps({ rows: next }),
				columns: [
					{ name: 'item', label: 'Item', sortable: true },
					{ name: 'qty', label: 'Qty', sortable: true, edit: true, modalComponent: 'RowPicker' },
				],
				config: {
					view: 'list',
					addable: true,
					rowActions: {
						enabled: true,
						dropdownThreshold: 0,
						actions: {
							insertAbove: true,
							insertBelow: true,
							duplicate: true,
							delete: true,
							moveUp: true,
							moveDown: true,
						},
					},
				},
			},
		})
		return wrapper
	}
	type Table = ReturnType<typeof mountTable>

	// This table's own row showing `item`, not a row of a table in a row's panel.
	const rowOf = (wrapper: Table, item: string) => {
		const store = wrapper.vm.store
		return wrapper
			.findAllComponents(ARow)
			.find(row => row.props('store') === store && store.rows[row.props('rowIndex')].item === item)!
	}
	const openPickerOn = async (wrapper: Table, item: string) => {
		await rowOf(wrapper, item).find('td[data-colindex="1"]').trigger('click')
		await nextTick()
	}
	const sortItemsZToA = async (wrapper: Table) => {
		wrapper.vm.store.sortByColumn(0)
		wrapper.vm.store.sortByColumn(0)
		await nextTick()
	}
	const settle = async () => {
		await nextTick()
		await flushPromises()
	}
	// The open picker as the user meets it: which row it was made for, the row of the cell it is drawn below, and the
	// rows a pick then changes.
	const pickerAfterPicking = async (wrapper: Table) => {
		const store = wrapper.vm.store
		if (!store.modal.visible || !wrapper.find('.row-picker').exists()) return 'closed'
		const anchor = store.modal.cell as HTMLElement
		const anchoredTo = anchor.isConnected
			? (store.rows[Number(anchor.dataset.rowindex)]?.item ?? '(blank row)')
			: '(gone)'
		const madeFor = wrapper.find('.made-for').text()
		await wrapper.find('.row-picker .pick').trigger('click')
		await settle()
		const picked = store.rows
			.filter((row: TableRow) => row.qty === 50)
			.map((row: TableRow) => row.item ?? '(blank row)')
		return { madeFor, anchoredTo, picked }
	}
	const onWidgetC = { madeFor: 'Widget C', anchoredTo: 'Widget C', picked: ['Widget C'] }

	const clickRowAction = async (wrapper: Table, item: string, label: string) => {
		await rowOf(wrapper, item).find(`button[aria-label="${label}"]`).trigger('click')
		await settle()
	}
	const clickAddRow = async (wrapper: Table) => {
		const button = wrapper.find('.atable-add-body button')
		await button.trigger('mousedown')
		await button.trigger('click')
		await settle()
	}

	it.each([
		['Insert Above on its row', 'Widget C', 'Insert Above'],
		['Insert Above on a row above it', 'Widget A', 'Insert Above'],
		['Insert Below on a row above it', 'Widget B', 'Insert Below'],
		['Insert Below on its row', 'Widget C', 'Insert Below'],
		['Duplicate on a row above it', 'Widget A', 'Duplicate Record'],
		['Delete on a row above it', 'Widget A', 'Delete Record'],
		['Move Up on its row', 'Widget C', 'Move Up'],
		['Move Down on the row above it', 'Widget B', 'Move Down'],
	])('stays on its row through %s', async (_, actedOn, label) => {
		const wrapper = mountTable()
		await openPickerOn(wrapper, 'Widget C')

		await clickRowAction(wrapper, actedOn, label)

		expect(await pickerAfterPicking(wrapper)).toEqual(onWidgetC)
	})

	it('stays on its row through Add row', async () => {
		const wrapper = mountTable()
		await openPickerOn(wrapper, 'Widget C')

		await clickAddRow(wrapper)

		expect(await pickerAfterPicking(wrapper)).toEqual(onWidgetC)
	})

	it('stays on its row through Add row on a sorted table', async () => {
		const wrapper = mountTable()
		await sortItemsZToA(wrapper)
		await openPickerOn(wrapper, 'Widget C')

		await clickAddRow(wrapper)

		expect(await pickerAfterPicking(wrapper)).toEqual(onWidgetC)
	})

	it.each([
		['Insert Below on the row shown below it', 'Widget A', 'Insert Below'],
		['Insert Above on its row', 'Widget C', 'Insert Above'],
	])('stays on its row on a sorted table through %s', async (_, actedOn, label) => {
		const wrapper = mountTable()
		await sortItemsZToA(wrapper)
		await openPickerOn(wrapper, 'Widget C')

		await clickRowAction(wrapper, actedOn, label)

		expect(await pickerAfterPicking(wrapper)).toEqual(onWidgetC)
	})

	it('stays on its row when the app inserts a row above it through the store', async () => {
		const wrapper = mountTable()
		await openPickerOn(wrapper, 'Widget C')

		wrapper.vm.store.insertRowAbove(0)
		await settle()

		expect(await pickerAfterPicking(wrapper)).toEqual(onWidgetC)
	})

	it('closes when its row is deleted', async () => {
		const wrapper = mountTable()
		await openPickerOn(wrapper, 'Widget B')

		await clickRowAction(wrapper, 'Widget B', 'Delete Record')

		expect(await pickerAfterPicking(wrapper)).toBe('closed')
	})

	it("opens fresh on a cell that took a closed picker's row number", async () => {
		const wrapper = mountTable()
		await openPickerOn(wrapper, 'Widget C')
		wrapper.vm.store.closeCellShell()
		await nextTick()
		await clickRowAction(wrapper, 'Widget A', 'Insert Above')

		await openPickerOn(wrapper, 'Widget B')

		expect(await pickerAfterPicking(wrapper)).toEqual({
			madeFor: 'Widget B',
			anchoredTo: 'Widget B',
			picked: ['Widget B'],
		})
	})

	it("opens fresh on the row that took a deleted row's number", async () => {
		const wrapper = mountTable()
		await openPickerOn(wrapper, 'Widget B')
		wrapper.vm.store.closeCellShell()
		await nextTick()
		await clickRowAction(wrapper, 'Widget B', 'Delete Record')

		await openPickerOn(wrapper, 'Widget C')

		expect(await pickerAfterPicking(wrapper)).toEqual(onWidgetC)
	})

	it('keeps the same picker on a second click on its open cell', async () => {
		const wrapper = mountTable()
		await openPickerOn(wrapper, 'Widget C')

		await openPickerOn(wrapper, 'Widget C')

		expect(pickersMade).toBe(1)
		expect(await pickerAfterPicking(wrapper)).toEqual(onWidgetC)
	})

	it('keeps the same picker when its row is renumbered', async () => {
		const wrapper = mountTable()
		await openPickerOn(wrapper, 'Widget C')

		await clickRowAction(wrapper, 'Widget A', 'Insert Above')

		expect(pickersMade).toBe(1)
		expect(await pickerAfterPicking(wrapper)).toEqual(onWidgetC)
	})

	it('puts a pick made after a renumber, by a picker still waiting on an answer, into its row', async () => {
		const wrapper = mountTable()
		await openPickerOn(wrapper, 'Widget C')
		let giveAnswer = () => {}
		answer = new Promise(resolve => (giveAnswer = resolve))
		await wrapper.find('.row-picker .pick-later').trigger('click')

		await clickRowAction(wrapper, 'Widget A', 'Insert Above')
		giveAnswer()
		await settle()

		const picked = wrapper.vm.store.rows.filter((row: TableRow) => row.qty === 50).map((row: TableRow) => row.item)
		expect(picked).toEqual(['Widget C'])
	})

	it("is anchored to its own row's cell when a row's panel holds another table", async () => {
		const innerRows = (): TableRow[] => [
			{ item: 'Part 1', qty: 1 },
			{ item: 'Part 2', qty: 2 },
			{ item: 'Part 3', qty: 3 },
			{ item: 'Part 4', qty: 4 },
			{ item: 'Part 5', qty: 5 },
		]
		const wrapper = mount(ATable, {
			attachTo: document.body,
			global: { components: { RowPicker } },
			props: {
				rows: [
					{ item: 'Widget A', qty: 12 },
					{ item: 'Widget B', qty: 7 },
					{ item: 'Widget C', qty: 34 },
				],
				'onUpdate:rows': (next: TableRow[]) => wrapper.setProps({ rows: next }),
				columns: [
					{ name: 'item', label: 'Item' },
					{ name: 'qty', label: 'Qty', edit: true, modalComponent: 'RowPicker' },
				],
				config: { view: 'list-expansion' },
			},
			slots: {
				content: () =>
					h(ATable, {
						rows: innerRows(),
						columns: [
							{ name: 'item', label: 'Part' },
							{ name: 'qty', label: 'Qty', edit: true },
						],
						config: { view: 'list' },
					}),
			},
		})
		wrapper.vm.store.toggleRowExpand(0)
		await nextTick()
		expect(wrapper.findAll('table')).toHaveLength(2)

		await openPickerOn(wrapper, 'Widget C')

		wrapper.vm.store.insertRowAbove(2)
		await settle()

		const anchor = wrapper.vm.store.modal.cell as HTMLElement
		expect(anchor.closest('table')).toBe(wrapper.find('table').element)
		expect(await pickerAfterPicking(wrapper)).toEqual(onWidgetC)
	})

	// Sorted by quantity, the rows show as Widget B, Widget A, Widget C.
	it.each([
		['Delete on the row shown above it', 'Widget A', 'Widget B', 'Delete Record'],
		['Duplicate on the row shown above it', 'Widget A', 'Widget B', 'Duplicate Record'],
		['Insert Above on its row', 'Widget B', 'Widget B', 'Insert Above'],
		['Move Down on its row', 'Widget B', 'Widget B', 'Move Down'],
	])(
		"is anchored to its own row's cell on a table sorted by quantity through %s",
		async (_, pickerOn, actedOn, label) => {
			const wrapper = mountTable()
			wrapper.vm.store.sortByColumn(1)
			await nextTick()
			await openPickerOn(wrapper, pickerOn)

			await clickRowAction(wrapper, actedOn, label)

			expect(await pickerAfterPicking(wrapper)).toEqual({ madeFor: pickerOn, anchoredTo: pickerOn, picked: [pickerOn] })
		}
	)

	it('stays on its row through a row action on a tree', async () => {
		const wrapper = mountTable()
		await wrapper.setProps({
			rows: [
				{ item: 'Widget A', qty: 12 },
				{ item: 'Widget B', qty: 7, parent: 0, indent: 1 },
				{ item: 'Widget C', qty: 34, parent: 0, indent: 1 },
			],
			config: {
				view: 'tree',
				defaultTreeExpansion: 'leaf',
				rowActions: { enabled: true, dropdownThreshold: 0, actions: { insertAbove: true } },
			},
		})
		await settle()
		await openPickerOn(wrapper, 'Widget C')

		await clickRowAction(wrapper, 'Widget B', 'Insert Above')

		expect(await pickerAfterPicking(wrapper)).toEqual(onWidgetC)
	})

	it('stays on its row through Delete on a filtered table', async () => {
		const wrapper = mountTable()
		await wrapper.setProps({
			rows: [
				{ item: 'Widget A', qty: 12 },
				{ item: 'Hidden B', qty: 7 },
				{ item: 'Widget C', qty: 34 },
			],
		})
		wrapper.vm.store.setFilter(0, { value: 'Widget' })
		await settle()
		expect(wrapper.findAllComponents(ARow)).toHaveLength(2)
		await openPickerOn(wrapper, 'Widget C')

		await clickRowAction(wrapper, 'Widget A', 'Delete Record')

		expect(await pickerAfterPicking(wrapper)).toEqual(onWidgetC)
	})

	it('stays open, still on its row, when Add row turns to a page without its row', async () => {
		const wrapper = mountTable()
		await wrapper.setProps({ config: { ...wrapper.props('config'), pageSize: 3 } })
		await settle()
		await openPickerOn(wrapper, 'Widget C')

		await clickAddRow(wrapper)

		expect(wrapper.vm.store.modal.visible).toBe(true)
		await wrapper.find('.row-picker .pick').trigger('click')
		await settle()
		expect(wrapper.vm.store.rows.filter((row: TableRow) => row.qty === 50).map((row: TableRow) => row.item)).toEqual([
			'Widget C',
		])
	})

	it("is placed below its own row's cell where it now is, when the app draws rows keyed by id", async () => {
		// jsdom lays nothing out: each cell is placed by its row's place among the rows drawn, 20 px a row.
		vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
			const row = this.closest('tr')
			const place = row ? [...row.parentElement!.children].indexOf(row) : 0
			const bottom = (place + 1) * 20
			return {
				x: 10,
				y: bottom - 20,
				left: 10,
				top: bottom - 20,
				right: 110,
				bottom,
				width: 100,
				height: 20,
				toJSON: () => ({}),
			}
		})
		const wrapper = mount(ATable, {
			attachTo: document.body,
			global: { components: { RowPicker } },
			props: {
				rows: [
					{ id: 'a', item: 'Widget A', qty: 12 },
					{ id: 'b', item: 'Widget B', qty: 7 },
					{ id: 'c', item: 'Widget C', qty: 34 },
				],
				columns: [
					{ name: 'item', label: 'Item' },
					{ name: 'qty', label: 'Qty', edit: true, modalComponent: 'RowPicker' },
				],
				config: { view: 'list' },
			},
			slots: {
				body: ({ data: store }: { data: Table['vm']['store'] }) =>
					store.rows.map((row: TableRow, rowIndex: number) =>
						h(ARow, { key: String(row.id), row, rowIndex, store }, () =>
							store.columns.map((column: { name: string }, colIndex: number) =>
								h(ACell, { key: column.name, store, rowIndex, colIndex })
							)
						)
					),
			},
		})
		await settle()
		await openPickerOn(wrapper, 'Widget C')
		const cellOfC = wrapper.vm.store.modal.cell

		wrapper.vm.store.deleteRow(0)
		await settle()

		expect(wrapper.vm.store.modal.cell).toBe(cellOfC)
		expect(wrapper.vm.store.modal.bottom).toBe(40)
	})

	it('keeps its place when its row is hidden and another row is then edited', async () => {
		// jsdom lays nothing out: a shown row's cells sit by its place among the rows shown, 20 px a row, and a hidden
		// row's cells measure zero, as in a browser.
		vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
			const row = this.closest('tr')
			if (!row) return { x: 0, y: 0, left: 0, top: 0, right: 50, bottom: 20, width: 50, height: 20, toJSON: () => ({}) }
			if (row.style.display === 'none') {
				return { x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, toJSON: () => ({}) }
			}
			const rowsShown = [...row.parentElement!.children].filter(
				sibling => (sibling as HTMLElement).style.display !== 'none'
			)
			const bottom = (rowsShown.indexOf(row) + 1) * 20
			return {
				x: 10,
				y: bottom - 20,
				left: 10,
				top: bottom - 20,
				right: 110,
				bottom,
				width: 100,
				height: 20,
				toJSON: () => ({}),
			}
		})
		const wrapper = mountTable()
		await wrapper.setProps({
			rows: [
				{ item: 'Widget A', qty: 12 },
				{ item: 'Widget B', qty: 7, parent: 0, indent: 1 },
				{ item: 'Widget C', qty: 34 },
			],
			config: { view: 'tree', defaultTreeExpansion: 'leaf' },
		})
		await settle()
		await openPickerOn(wrapper, 'Widget B')
		const placed = wrapper.find('.acell-shell').attributes('style')
		expect(placed).toContain('top: 40px')

		wrapper.vm.store.toggleRowExpand(0)
		await settle()
		wrapper.vm.store.setCellData(0, 2, 'Widget C renamed')
		await settle()

		expect(wrapper.find('.acell-shell').attributes('style')).toBe(placed)
	})
})
