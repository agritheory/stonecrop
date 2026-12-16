import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { describe, it, expect, beforeEach, vi } from 'vite-plus/test'
import { nextTick } from 'vue'

vi.mock('@vueuse/core', async importOriginal => ({
	...(await importOriginal<typeof import('@vueuse/core')>()),
	useElementBounding: vi.fn(() => ({
		left: { value: 10 },
		bottom: { value: 60 },
		width: { value: 200 },
		height: { value: 100 },
	})),
	useDebounceFn: vi.fn(fn => fn),
	useMutationObserver: vi.fn(),
	useResizeObserver: vi.fn(),
	onClickOutside: vi.fn(),
}))

vi.mock('@vueuse/components', () => ({
	vResizeObserver: vi.fn(),
	vOnClickOutside: vi.fn(),
}))

import ARow from '../src/components/ARow.vue'
import ATable from '../src/components/ATable.vue'
import type { RowActionType, TableColumn, TableConfig, TableRow } from '../src/types'

// #601: on a sorted table, a row action acts on the rows as they're shown.
describe('row actions on a sorted table', { tags: ['component'] }, () => {
	const columns: TableColumn[] = [
		{ name: 'item', label: 'Item', sortable: true },
		{ name: 'qty', label: 'Qty', sortable: true },
	]

	beforeEach(() => setActivePinia(createPinia()))

	const widgets = (): TableRow[] => [
		{ item: 'Widget A', qty: 3 },
		{ item: 'Widget B', qty: 1 },
		{ item: 'Widget C', qty: 2 },
	]

	const mountTable = (rows: TableRow[] = widgets(), config: TableConfig = { view: 'list' }) => {
		const wrapper = mount(ATable, {
			props: {
				rows,
				'onUpdate:rows': (next: TableRow[]) => wrapper.setProps({ rows: next }),
				columns,
				config: { ...config, rowActions: { enabled: true } },
			},
		})
		return wrapper
	}

	const own = (wrapper: ReturnType<typeof mountTable>) => wrapper.vm.store.rows.map((row: TableRow) => row.item ?? '')

	const shown = (wrapper: ReturnType<typeof mountTable>) =>
		wrapper.vm.store.filteredRows.map((row: TableRow) => row.item ?? '')

	const act = async (wrapper: ReturnType<typeof mountTable>, item: string, action: RowActionType) => {
		const rows: TableRow[] = wrapper.vm.store.rows
		const row = wrapper.findAllComponents(ARow).find(r => rows[r.props('rowIndex')].item === item)!
		row.vm.$emit('row:action', action, row.props('rowIndex'))
		await nextTick()
	}

	it('Move Down moves the row below the row shown under it', async () => {
		const wrapper = mountTable()
		wrapper.vm.store.sortByColumn(1)
		await nextTick()
		expect(shown(wrapper)).toEqual(['Widget B', 'Widget C', 'Widget A'])

		await act(wrapper, 'Widget B', 'moveDown')

		expect(shown(wrapper)).toEqual(['Widget C', 'Widget B', 'Widget A'])
		expect(wrapper.vm.store.rows.map((r: TableRow) => r.item)).toEqual(['Widget C', 'Widget B', 'Widget A'])
		expect(wrapper.emitted('update:rows')?.at(-1)?.[0]).toEqual([
			{ item: 'Widget C', qty: 2 },
			{ item: 'Widget B', qty: 1 },
			{ item: 'Widget A', qty: 3 },
		])
		expect(wrapper.emitted('row:move')?.at(-1)?.[0]).toEqual({ fromIndex: 0, toIndex: 1 })
	})

	it('Move Up moves the row above the row shown over it', async () => {
		const wrapper = mountTable()
		wrapper.vm.store.sortByColumn(1)
		await nextTick()

		await act(wrapper, 'Widget A', 'moveUp')

		expect(shown(wrapper)).toEqual(['Widget B', 'Widget A', 'Widget C'])
	})

	it('Insert Below puts the new row under the row it was chosen on', async () => {
		const wrapper = mountTable()
		wrapper.vm.store.sortByColumn(1)
		await nextTick()

		await act(wrapper, 'Widget B', 'insertBelow')

		expect(shown(wrapper)).toEqual(['Widget B', '', 'Widget C', 'Widget A'])
		expect(wrapper.emitted('row:insert-below')?.at(-1)?.[0]).toMatchObject({ targetIndex: 0, newIndex: 1 })
	})

	it('Insert Above puts the new row over the row it was chosen on', async () => {
		const wrapper = mountTable()
		wrapper.vm.store.sortByColumn(1)
		await nextTick()

		await act(wrapper, 'Widget A', 'insertAbove')

		expect(shown(wrapper)).toEqual(['Widget B', 'Widget C', '', 'Widget A'])
		expect(wrapper.emitted('row:insert-above')?.at(-1)?.[0]).toMatchObject({ targetIndex: 2, newIndex: 2 })
	})

	it('keeps the rows a filter hides in their places', async () => {
		const wrapper = mountTable()
		wrapper.vm.store.rows.push({ item: 'Gadget', qty: 0 })
		wrapper.vm.store.setFilter(0, { value: 'Widget' })
		wrapper.vm.store.sortByColumn(1)
		wrapper.vm.store.sortByColumn(1)
		await nextTick()
		expect(shown(wrapper)).toEqual(['Widget A', 'Widget C', 'Widget B'])

		await act(wrapper, 'Widget C', 'moveDown')

		expect(shown(wrapper)).toEqual(['Widget A', 'Widget B', 'Widget C'])
		expect(wrapper.vm.store.rows.map((r: TableRow) => r.item)).toEqual(['Widget A', 'Widget B', 'Widget C', 'Gadget'])
	})

	it('Move Down steps past a row a filter hides between two shown rows', async () => {
		const wrapper = mountTable([
			{ item: 'Widget A', qty: 3 },
			{ item: 'Gadget', qty: 0 },
			{ item: 'Widget B', qty: 1 },
			{ item: 'Widget C', qty: 2 },
		])
		wrapper.vm.store.setFilter(0, { value: 'Widget' })
		await nextTick()
		expect(shown(wrapper)).toEqual(['Widget A', 'Widget B', 'Widget C'])

		await act(wrapper, 'Widget A', 'moveDown')

		expect(shown(wrapper)).toEqual(['Widget B', 'Widget A', 'Widget C'])
		expect(own(wrapper)).toEqual(['Gadget', 'Widget B', 'Widget A', 'Widget C'])
		expect(wrapper.emitted('row:move')?.at(-1)?.[0]).toEqual({ fromIndex: 0, toIndex: 2 })
	})

	it('Add puts the new row under the row it was chosen on', async () => {
		const wrapper = mountTable()
		wrapper.vm.store.sortByColumn(1)
		await nextTick()

		await act(wrapper, 'Widget B', 'add')

		expect(shown(wrapper)).toEqual(['Widget B', '', 'Widget C', 'Widget A'])
		expect(own(wrapper)).toEqual(['Widget B', '', 'Widget C', 'Widget A'])
		expect(wrapper.emitted('row:add')?.at(-1)?.[0]).toMatchObject({ rowIndex: 1 })
	})

	it("carries an expanded row's panel along with the row", async () => {
		const wrapper = mountTable(widgets(), { view: 'list-expansion' })
		wrapper.vm.store.toggleRowExpand(0) // Widget A
		wrapper.vm.store.sortByColumn(1)
		await nextTick()
		expect(shown(wrapper)).toEqual(['Widget B', 'Widget C', 'Widget A'])

		await act(wrapper, 'Widget A', 'moveUp')

		expect(own(wrapper)).toEqual(['Widget B', 'Widget A', 'Widget C'])
		expect(wrapper.vm.store.display.map((row: { expanded?: boolean }) => !!row.expanded)).toEqual([false, true, false])
	})

	it('keeps a row a filter hides between two shown rows in its place', async () => {
		const wrapper = mountTable([
			{ item: 'Widget A', qty: 3 },
			{ item: 'Gadget', qty: 0 },
			{ item: 'Widget B', qty: 1 },
			{ item: 'Widget C', qty: 2 },
		])
		wrapper.vm.store.setFilter(0, { value: 'Widget' })
		wrapper.vm.store.sortByColumn(1)
		wrapper.vm.store.sortByColumn(1)
		await nextTick()
		expect(shown(wrapper)).toEqual(['Widget A', 'Widget C', 'Widget B'])

		await act(wrapper, 'Widget C', 'moveDown')

		expect(shown(wrapper)).toEqual(['Widget A', 'Widget B', 'Widget C'])
		expect(own(wrapper)).toEqual(['Widget A', 'Gadget', 'Widget B', 'Widget C'])
	})

	describe('when the row has no row shown next to it', () => {
		const fourWidgets = (): TableRow[] => [
			{ item: 'Widget A', qty: 3 },
			{ item: 'Widget B', qty: 1 },
			{ item: 'Widget C', qty: 2 },
			{ item: 'Widget D', qty: 4 },
		]

		it('Move Down on the bottom row leaves the rows and the sort alone', async () => {
			const wrapper = mountTable(fourWidgets())
			wrapper.vm.store.sortByColumn(1)
			await nextTick()
			expect(shown(wrapper)).toEqual(['Widget B', 'Widget C', 'Widget A', 'Widget D'])

			await act(wrapper, 'Widget D', 'moveDown')

			expect(own(wrapper)).toEqual(['Widget A', 'Widget B', 'Widget C', 'Widget D'])
			expect(wrapper.vm.store.sortState.column).toBe(1)
			expect(wrapper.emitted('update:rows')).toBeUndefined()
			expect(wrapper.emitted('row:move')).toBeUndefined()
		})

		it('Move Up on the top row leaves the rows and the sort alone', async () => {
			const wrapper = mountTable(fourWidgets())
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await act(wrapper, 'Widget B', 'moveUp')

			expect(own(wrapper)).toEqual(['Widget A', 'Widget B', 'Widget C', 'Widget D'])
			expect(wrapper.vm.store.sortState.column).toBe(1)
			expect(wrapper.emitted('update:rows')).toBeUndefined()
			expect(wrapper.emitted('row:move')).toBeUndefined()
		})

		it('Move Down on the bottom row a filter shows leaves the rows and the sort alone', async () => {
			const wrapper = mountTable([...fourWidgets(), { item: 'Gadget', qty: 0 }])
			wrapper.vm.store.setFilter(0, { value: 'Widget' })
			wrapper.vm.store.sortByColumn(1)
			await nextTick()
			expect(shown(wrapper)).toEqual(['Widget B', 'Widget C', 'Widget A', 'Widget D'])

			await act(wrapper, 'Widget D', 'moveDown')

			expect(own(wrapper)).toEqual(['Widget A', 'Widget B', 'Widget C', 'Widget D', 'Gadget'])
			expect(wrapper.vm.store.sortState.column).toBe(1)
			expect(wrapper.emitted('update:rows')).toBeUndefined()
			expect(wrapper.emitted('row:move')).toBeUndefined()
		})
	})

	// The reorder and the action reach the app as one change, so one Undo puts both back.
	it.each<[RowActionType, string]>([
		['moveDown', 'Widget B'],
		['moveUp', 'Widget A'],
		['insertAbove', 'Widget A'],
		['insertBelow', 'Widget B'],
		['add', 'Widget B'],
	])('%s hands the app the rows once', async (action, item) => {
		const wrapper = mountTable()
		wrapper.vm.store.sortByColumn(1)
		await nextTick()

		await act(wrapper, item, action)

		expect(wrapper.emitted('update:rows')).toHaveLength(1)
	})

	it('leaves the order alone when the table is not sorted', async () => {
		const wrapper = mountTable()

		await act(wrapper, 'Widget A', 'moveDown')

		expect(shown(wrapper)).toEqual(['Widget B', 'Widget A', 'Widget C'])
	})

	// #620: tree and Gantt tables act on the rows as shown too. What points at rows by their places
	// (a tree row's parent, the bars a Gantt arrow joins) is renumbered to follow them.
	describe('on a tree table', () => {
		const accounts = (): TableRow[] => [
			{ item: 'Revenue', qty: 0, parent: undefined },
			{ item: 'Fees', qty: 2, parent: 0 },
			{ item: 'Sales', qty: 1, parent: 0 },
			{ item: 'Costs', qty: 0, parent: undefined },
			{ item: 'Rent', qty: 3, parent: 3 },
		]

		const parents = (rows: TableRow[]) =>
			Object.fromEntries(
				rows.filter(row => row.parent !== undefined).map(row => [row.item, rows[row.parent as number].item])
			)

		it('Move Down moves the row below the row shown under it, and every row keeps its parent', async () => {
			const wrapper = mountTable(accounts(), { view: 'tree' })
			wrapper.vm.store.sortByColumn(0)
			await nextTick()
			expect(shown(wrapper)).toEqual(['Costs', 'Rent', 'Revenue', 'Fees', 'Sales'])

			await act(wrapper, 'Fees', 'moveDown')

			expect(shown(wrapper)).toEqual(['Costs', 'Rent', 'Revenue', 'Sales', 'Fees'])
			expect(own(wrapper)).toEqual(['Costs', 'Rent', 'Revenue', 'Sales', 'Fees'])
			const emitted = wrapper.emitted('update:rows')?.at(-1)?.[0] as TableRow[]
			expect(parents(emitted)).toEqual({ Rent: 'Costs', Sales: 'Revenue', Fees: 'Revenue' })
			expect(wrapper.vm.store.sortState.column).toBeNull()
		})

		it('Insert Below puts the new row under the row it was chosen on', async () => {
			const wrapper = mountTable(accounts(), { view: 'tree' })
			wrapper.vm.store.sortByColumn(0)
			await nextTick()

			await act(wrapper, 'Sales', 'insertBelow')

			expect(shown(wrapper)).toEqual(['Costs', 'Rent', 'Revenue', 'Fees', 'Sales', ''])
			expect(parents(wrapper.vm.store.rows)).toEqual({ Rent: 'Costs', Fees: 'Revenue', Sales: 'Revenue' })
		})

		it('Move Up moves the row above the row shown over it, and every row keeps its parent', async () => {
			const wrapper = mountTable(accounts(), { view: 'tree' })
			wrapper.vm.store.sortByColumn(0)
			await nextTick()

			await act(wrapper, 'Sales', 'moveUp')

			expect(own(wrapper)).toEqual(['Costs', 'Rent', 'Revenue', 'Sales', 'Fees'])
			const emitted = wrapper.emitted('update:rows')?.at(-1)?.[0] as TableRow[]
			expect(parents(emitted)).toEqual({ Rent: 'Costs', Sales: 'Revenue', Fees: 'Revenue' })
			expect(wrapper.vm.store.sortState.column).toBeNull()
		})

		it('Insert Above puts the new row over the row it was chosen on', async () => {
			const wrapper = mountTable(accounts(), { view: 'tree' })
			wrapper.vm.store.sortByColumn(0)
			await nextTick()

			await act(wrapper, 'Fees', 'insertAbove')

			expect(own(wrapper)).toEqual(['Costs', 'Rent', 'Revenue', '', 'Fees', 'Sales'])
			expect(parents(wrapper.vm.store.rows)).toEqual({ Rent: 'Costs', Fees: 'Revenue', Sales: 'Revenue' })
		})

		it('Add puts the new row under the row it was chosen on', async () => {
			const wrapper = mountTable(accounts(), { view: 'tree' })
			wrapper.vm.store.sortByColumn(0)
			await nextTick()

			await act(wrapper, 'Fees', 'add')

			expect(own(wrapper)).toEqual(['Costs', 'Rent', 'Revenue', 'Fees', '', 'Sales'])
			expect(parents(wrapper.vm.store.rows)).toEqual({ Rent: 'Costs', Fees: 'Revenue', Sales: 'Revenue' })
		})

		// A tree with Gantt bars: the reorder carries both each row's parent and each arrow's bars.
		it('keeps every row under its parent and every arrow on its bars on a tree with Gantt bars', async () => {
			const wrapper = mountTable(accounts(), { view: 'tree-gantt' })
			// Fees (row 1) to Rent (row 4).
			wrapper.vm.store.connectionPaths = [
				{
					id: 'connection-gantt-bar-row-1-col-1-connection-right-gantt-bar-row-4-col-1-connection-left',
					from: { barId: 'gantt-bar-row-1-col-1', side: 'right' },
					to: { barId: 'gantt-bar-row-4-col-1', side: 'left' },
				},
			]
			wrapper.vm.store.sortByColumn(0)
			await nextTick()

			// Sales is shown last, so the new row goes after every bar and moves none of them.
			await act(wrapper, 'Sales', 'insertBelow')

			expect(own(wrapper)).toEqual(['Costs', 'Rent', 'Revenue', 'Fees', 'Sales', ''])
			expect(parents(wrapper.vm.store.rows)).toEqual({ Rent: 'Costs', Fees: 'Revenue', Sales: 'Revenue' })
			// Fees is now row 3 and Rent row 1.
			expect(wrapper.vm.store.connectionPaths).toEqual([
				{
					id: 'connection-gantt-bar-row-3-col-1-connection-right-gantt-bar-row-1-col-1-connection-left',
					from: { barId: 'gantt-bar-row-3-col-1', side: 'right' },
					to: { barId: 'gantt-bar-row-1-col-1', side: 'left' },
				},
			])
		})

		// A filter on top of the sort: the rows it hides are ordered with the rest, so once it's cleared each
		// row still shows under its own parent, rather than a hidden row staying put while the rows around it move.
		it('keeps every row under its parent on a filtered tree, the rows the filter hides too', async () => {
			const wrapper = mountTable(accounts(), { view: 'tree' })
			wrapper.vm.store.setFilter(0, { value: 's' })
			wrapper.vm.store.sortByColumn(0)
			await nextTick()
			expect(shown(wrapper)).toEqual(['Costs', 'Fees', 'Sales'])

			await act(wrapper, 'Fees', 'moveDown')

			expect(shown(wrapper)).toEqual(['Costs', 'Sales', 'Fees'])
			wrapper.vm.store.clearFilter(0)
			await nextTick()
			expect(own(wrapper)).toEqual(['Costs', 'Rent', 'Revenue', 'Sales', 'Fees'])
			const emitted = wrapper.emitted('update:rows')?.at(-1)?.[0] as TableRow[]
			expect(parents(emitted)).toEqual({ Rent: 'Costs', Sales: 'Revenue', Fees: 'Revenue' })

			// Collapsing Costs hides Rent and only Rent.
			wrapper.vm.store.toggleRowExpand(own(wrapper).indexOf('Costs'))
			await nextTick()
			const open = wrapper.vm.store.rows.map((_: TableRow, index: number) => wrapper.vm.store.isRowVisible(index))
			expect(open).toEqual([true, false, true, true, true])
		})
	})

	describe('on a Gantt table', () => {
		const bars = (): TableRow[] => [
			{ item: 'Widget A', qty: 3 },
			{ item: 'Widget B', qty: 1 },
			{ item: 'Widget C', qty: 2 },
		]

		it('Move Down moves the row below the row shown under it', async () => {
			const wrapper = mountTable(bars(), { view: 'gantt' })
			wrapper.vm.store.sortByColumn(1)
			await nextTick()
			expect(shown(wrapper)).toEqual(['Widget B', 'Widget C', 'Widget A'])

			await act(wrapper, 'Widget B', 'moveDown')

			expect(shown(wrapper)).toEqual(['Widget C', 'Widget B', 'Widget A'])
			expect(own(wrapper)).toEqual(['Widget C', 'Widget B', 'Widget A'])
			expect(wrapper.emitted('row:move')?.at(-1)?.[0]).toEqual({ fromIndex: 0, toIndex: 1 })
		})

		it('Insert Below puts the new row under the row it was chosen on', async () => {
			const wrapper = mountTable(bars(), { view: 'gantt' })
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await act(wrapper, 'Widget B', 'insertBelow')

			expect(shown(wrapper)).toEqual(['Widget B', '', 'Widget C', 'Widget A'])
		})

		it('Move Up moves the row above the row shown over it', async () => {
			const wrapper = mountTable(bars(), { view: 'gantt' })
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await act(wrapper, 'Widget C', 'moveUp')

			expect(own(wrapper)).toEqual(['Widget C', 'Widget B', 'Widget A'])
			expect(wrapper.emitted('row:move')?.at(-1)?.[0]).toEqual({ fromIndex: 1, toIndex: 0 })
		})

		it('Insert Above puts the new row over the row it was chosen on', async () => {
			const wrapper = mountTable(bars(), { view: 'gantt' })
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await act(wrapper, 'Widget C', 'insertAbove')

			expect(own(wrapper)).toEqual(['Widget B', '', 'Widget C', 'Widget A'])
		})

		it('Add puts the new row under the row it was chosen on', async () => {
			const wrapper = mountTable(bars(), { view: 'gantt' })
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await act(wrapper, 'Widget B', 'add')

			expect(own(wrapper)).toEqual(['Widget B', '', 'Widget C', 'Widget A'])
		})

		it('Move Down steps past a row a filter hides, as on a list, when the table is not sorted', async () => {
			const wrapper = mountTable(
				[
					{ item: 'Widget A', qty: 3 },
					{ item: 'Gadget B', qty: 1 },
					{ item: 'Widget C', qty: 2 },
				],
				{ view: 'gantt' }
			)
			wrapper.vm.store.setFilter(0, { value: 'widget' })
			await nextTick()
			expect(shown(wrapper)).toEqual(['Widget A', 'Widget C'])

			await act(wrapper, 'Widget A', 'moveDown')

			expect(shown(wrapper)).toEqual(['Widget C', 'Widget A'])
			expect(own(wrapper)).toEqual(['Gadget B', 'Widget C', 'Widget A'])
		})

		// A filter on top of the sort: the rows it hides keep their places, so an arrow from a hidden row
		// keeps that end and follows its shown end.
		it('keeps an arrow on its bars when a filter hides one of them', async () => {
			const wrapper = mountTable(
				[
					{ item: 'Widget A', qty: 3 },
					{ item: 'Widget B', qty: 1 },
					{ item: 'Gadget C', qty: 2 },
					{ item: 'Widget D', qty: 4 },
				],
				{ view: 'gantt' }
			)
			// Gadget C (row 2) to Widget A (row 0).
			wrapper.vm.store.connectionPaths = [
				{
					id: 'connection-gantt-bar-row-2-col-1-connection-right-gantt-bar-row-0-col-1-connection-left',
					from: { barId: 'gantt-bar-row-2-col-1', side: 'right' },
					to: { barId: 'gantt-bar-row-0-col-1', side: 'left' },
				},
			]
			wrapper.vm.store.setFilter(0, { value: 'widget' })
			wrapper.vm.store.sortByColumn(1)
			await nextTick()
			expect(shown(wrapper)).toEqual(['Widget B', 'Widget A', 'Widget D'])

			// Widget D is shown last and sits in the last row, so the new row moves no bar.
			await act(wrapper, 'Widget D', 'insertBelow')

			expect(own(wrapper)).toEqual(['Widget B', 'Widget A', 'Gadget C', 'Widget D', ''])
			// Gadget C stays row 2; Widget A is now row 1.
			expect(wrapper.vm.store.connectionPaths).toEqual([
				{
					id: 'connection-gantt-bar-row-2-col-1-connection-right-gantt-bar-row-1-col-1-connection-left',
					from: { barId: 'gantt-bar-row-2-col-1', side: 'right' },
					to: { barId: 'gantt-bar-row-1-col-1', side: 'left' },
				},
			])
		})

		it('keeps an arrow on the bars it joins', async () => {
			const wrapper = mountTable(bars(), { view: 'gantt' })
			// Widget A (row 0) to Widget C (row 2).
			wrapper.vm.store.connectionPaths = [
				{
					id: 'connection-gantt-bar-row-0-col-1-connection-right-gantt-bar-row-2-col-1-connection-left',
					from: { barId: 'gantt-bar-row-0-col-1', side: 'right' },
					to: { barId: 'gantt-bar-row-2-col-1', side: 'left' },
				},
			]
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await act(wrapper, 'Widget A', 'insertBelow')

			// The rows are now B, C, A and the new row: Widget A is row 2 and Widget C row 1.
			expect(own(wrapper)).toEqual(['Widget B', 'Widget C', 'Widget A', ''])
			expect(wrapper.vm.store.connectionPaths).toEqual([
				{
					id: 'connection-gantt-bar-row-2-col-1-connection-right-gantt-bar-row-1-col-1-connection-left',
					from: { barId: 'gantt-bar-row-2-col-1', side: 'right' },
					to: { barId: 'gantt-bar-row-1-col-1', side: 'left' },
				},
			])
		})

		it('tells the app an arrow the reorder renumbers was replaced, so a later delete names one it has', async () => {
			const wrapper = mountTable(bars(), { view: 'gantt' })
			const arrow = {
				id: 'connection-gantt-bar-row-0-col-1-connection-right-gantt-bar-row-2-col-1-connection-left',
				from: { barId: 'gantt-bar-row-0-col-1', side: 'right' as const },
				to: { barId: 'gantt-bar-row-2-col-1', side: 'left' as const },
			}
			wrapper.vm.store.connectionPaths = [arrow]
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await act(wrapper, 'Widget A', 'insertBelow')

			expect(wrapper.emitted('connection:event')).toEqual([
				[{ type: 'delete', connection: arrow }],
				[{ type: 'create', connection: wrapper.vm.store.connectionPaths[0] }],
			])
		})

		it('sends no arrow events when the reorder leaves every arrow as it was', async () => {
			const wrapper = mountTable(bars(), { view: 'gantt' })
			// Widget A (row 0) to Widget C (row 2). Sorted by name, the rows are already in order.
			wrapper.vm.store.connectionPaths = [
				{
					id: 'connection-gantt-bar-row-0-col-1-connection-right-gantt-bar-row-2-col-1-connection-left',
					from: { barId: 'gantt-bar-row-0-col-1', side: 'right' },
					to: { barId: 'gantt-bar-row-2-col-1', side: 'left' },
				},
			]
			wrapper.vm.store.sortByColumn(0)
			await nextTick()

			await act(wrapper, 'Widget C', 'insertBelow')

			expect(wrapper.emitted('connection:event')).toBeUndefined()
		})

		// A chain of arrows: one arrow's new id can be another's old one, so an app replaying the events
		// arrow by arrow would delete the arrow it had just been told about.
		it('leaves an app that keeps the arrows it hears about with the same arrows as the table', async () => {
			const wrapper = mountTable(
				[
					{ item: 'Widget A', qty: 2 },
					{ item: 'Widget B', qty: 3 },
					{ item: 'Widget C', qty: 1 },
				],
				{ view: 'gantt' }
			)
			const arrow = (fromRow: number, toRow: number) => ({
				id: `connection-gantt-bar-row-${fromRow}-col-1-connection-right-gantt-bar-row-${toRow}-col-1-connection-left`,
				from: { barId: `gantt-bar-row-${fromRow}-col-1`, side: 'right' as const },
				to: { barId: `gantt-bar-row-${toRow}-col-1`, side: 'left' as const },
			})
			// Widget A to Widget B, and Widget B to Widget C.
			wrapper.vm.store.connectionPaths = [arrow(0, 1), arrow(1, 2)]
			const appArrows = new Set([arrow(0, 1).id, arrow(1, 2).id])
			await wrapper.setProps({
				'onConnection:event': (event: { type: 'create' | 'delete'; connection: { id: string } }) => {
					if (event.type === 'create') appArrows.add(event.connection.id)
					else appArrows.delete(event.connection.id)
				},
			})
			wrapper.vm.store.sortByColumn(1)
			await nextTick()
			expect(shown(wrapper)).toEqual(['Widget C', 'Widget A', 'Widget B'])

			// Widget B is shown last and sits in the last row, so the new row moves no bar.
			await act(wrapper, 'Widget B', 'insertBelow')

			const tableArrows = wrapper.vm.store.connectionPaths.map((connection: { id: string }) => connection.id)
			expect([...appArrows].toSorted()).toEqual(tableArrows.toSorted())
		})

		it('tells the app about renamed arrows after it has the rows they name', async () => {
			const wrapper = mountTable(bars(), { view: 'gantt' })
			wrapper.vm.store.connectionPaths = [
				{
					id: 'connection-gantt-bar-row-0-col-1-connection-right-gantt-bar-row-2-col-1-connection-left',
					from: { barId: 'gantt-bar-row-0-col-1', side: 'right' },
					to: { barId: 'gantt-bar-row-2-col-1', side: 'left' },
				},
			]
			const heard: string[] = []
			await wrapper.setProps({
				'onUpdate:rows': (next: TableRow[]) => {
					heard.push('rows')
					return wrapper.setProps({ rows: next })
				},
				'onConnection:event': (event: { type: string }) => heard.push(event.type),
			})
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await act(wrapper, 'Widget A', 'insertBelow')

			expect(heard).toEqual(['rows', 'delete', 'create'])
		})
	})

	// #639: the Add row button below the rows keeps the shown order too.
	describe('Add row below the rows', () => {
		const clickAddRow = async (wrapper: ReturnType<typeof mountTable>) => {
			await wrapper.find('.atable-add-row button').trigger('click')
			await nextTick()
		}

		it('keeps the rows in the order shown and puts the new row last', async () => {
			const wrapper = mountTable(widgets(), { view: 'list', addable: true })
			wrapper.vm.store.sortByColumn(0)
			wrapper.vm.store.sortByColumn(0)
			await nextTick()
			expect(shown(wrapper)).toEqual(['Widget C', 'Widget B', 'Widget A'])

			await clickAddRow(wrapper)

			expect(shown(wrapper)).toEqual(['Widget C', 'Widget B', 'Widget A', ''])
			expect(own(wrapper)).toEqual(['Widget C', 'Widget B', 'Widget A', ''])
			expect(wrapper.vm.store.sortState).toEqual({ column: null, direction: null })
			expect(wrapper.emitted('row:add')).toEqual([[{ rowIndex: 3, row: {} }]])
			// The reorder and the new row reach the app as one change.
			expect(wrapper.emitted('update:rows')).toEqual([
				[[{ item: 'Widget C', qty: 2 }, { item: 'Widget B', qty: 1 }, { item: 'Widget A', qty: 3 }, {}]],
			])
		})

		it('keeps the order shown across pages, and shows the new row on the last one', async () => {
			const wrapper = mountTable(widgets(), { view: 'list', addable: true, pageSize: 3 })
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await clickAddRow(wrapper)

			expect(own(wrapper)).toEqual(['Widget B', 'Widget C', 'Widget A', ''])
			expect(wrapper.findAllComponents(ARow).map(row => row.props('rowIndex'))).toEqual([3])
		})

		it('keeps every row under its parent on a tree', async () => {
			const wrapper = mountTable(
				[
					{ item: 'Assets', indent: 0 },
					{ item: 'Cash', parent: 0, indent: 1 },
					{ item: 'Expenses', indent: 0 },
					{ item: 'Travel', parent: 2, indent: 1 },
				],
				{ view: 'tree', addable: true, defaultTreeExpansion: 'branch' }
			)
			wrapper.vm.store.sortByColumn(0)
			wrapper.vm.store.sortByColumn(0)
			await nextTick()

			await clickAddRow(wrapper)

			expect(own(wrapper)).toEqual(['Expenses', 'Travel', 'Assets', 'Cash', ''])
			expect(wrapper.vm.store.rows.map((row: TableRow) => row.parent)).toEqual([undefined, 0, undefined, 2, undefined])
		})

		it('keeps a Gantt arrow on its bars and tells the app its new id', async () => {
			const wrapper = mountTable(
				widgets().map(row => ({ ...row, gantt: { startIndex: 1, endIndex: 2 } })),
				{ view: 'gantt', addable: true }
			)
			// Widget A (row 0) to Widget B (row 1).
			const arrow = {
				id: 'connection-gantt-bar-row-0-col-1-connection-right-gantt-bar-row-1-col-1-connection-left',
				from: { barId: 'gantt-bar-row-0-col-1', side: 'right' as const },
				to: { barId: 'gantt-bar-row-1-col-1', side: 'left' as const },
			}
			wrapper.vm.store.connectionPaths = [arrow]
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await clickAddRow(wrapper)

			expect(own(wrapper)).toEqual(['Widget B', 'Widget C', 'Widget A', ''])
			const [moved] = wrapper.vm.store.connectionPaths
			expect([moved.from.barId, moved.to.barId]).toEqual(['gantt-bar-row-2-col-1', 'gantt-bar-row-0-col-1'])
			expect(wrapper.emitted('connection:event')).toEqual([
				[{ type: 'delete', connection: arrow }],
				[{ type: 'create', connection: moved }],
			])
		})
	})

	it("leaves a list table's own parent column alone", async () => {
		const wrapper = mountTable([
			{ item: 'Widget A', qty: 3, parent: 0 },
			{ item: 'Widget B', qty: 1, parent: 0 },
		])
		wrapper.vm.store.sortByColumn(1)
		await nextTick()

		await act(wrapper, 'Widget A', 'insertBelow')

		expect(wrapper.vm.store.rows.map((row: TableRow) => row.parent)).toEqual([0, 0, undefined])
	})
})
