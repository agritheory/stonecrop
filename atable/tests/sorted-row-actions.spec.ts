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

	// Tree rows name their parent, and Gantt arrows their bars, by the rows' places: reordering the
	// rows to the shown order would point them at other rows. These tables keep the rows' own order.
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

		it('keeps every row under its parent on Move Down', async () => {
			const wrapper = mountTable(accounts(), { view: 'tree' })
			wrapper.vm.store.sortByColumn(0)
			await nextTick()

			await act(wrapper, 'Fees', 'moveDown')

			expect(own(wrapper)).toEqual(['Revenue', 'Sales', 'Fees', 'Costs', 'Rent'])
			const emitted = wrapper.emitted('update:rows')?.at(-1)?.[0] as TableRow[]
			expect(parents(emitted)).toEqual({ Fees: 'Revenue', Sales: 'Revenue', Rent: 'Costs' })
			expect(wrapper.vm.store.sortState.column).toBe(0)
		})
	})

	describe('on a Gantt table', () => {
		const bars = (): TableRow[] => [
			{ item: 'Widget A', qty: 3 },
			{ item: 'Widget B', qty: 1 },
			{ item: 'Widget C', qty: 2 },
			{ item: 'Widget D', qty: 0 },
		]

		it('Insert Above leaves the other rows in their places', async () => {
			const wrapper = mountTable(bars(), { view: 'gantt' })
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await act(wrapper, 'Widget D', 'insertAbove')

			// Widget A and Widget C keep their places, so an arrow between them stays on them.
			expect(own(wrapper)).toEqual(['Widget A', 'Widget B', 'Widget C', '', 'Widget D'])
			expect(wrapper.vm.store.sortState.column).toBe(1)
		})

		it('Move Down on the last row changes nothing', async () => {
			const wrapper = mountTable(bars(), { view: 'gantt' })
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await act(wrapper, 'Widget D', 'moveDown')

			expect(own(wrapper)).toEqual(['Widget A', 'Widget B', 'Widget C', 'Widget D'])
			expect(wrapper.emitted('update:rows')).toBeUndefined()
			expect(wrapper.emitted('row:move')).toBeUndefined()
		})

		it("Move Up goes to the next row in the rows' own order", async () => {
			const wrapper = mountTable(bars(), { view: 'gantt' })
			wrapper.vm.store.sortByColumn(1)
			await nextTick()

			await act(wrapper, 'Widget C', 'moveUp')

			expect(own(wrapper)).toEqual(['Widget A', 'Widget C', 'Widget B', 'Widget D'])
			expect(wrapper.emitted('row:move')?.at(-1)?.[0]).toEqual({ fromIndex: 2, toIndex: 1 })
		})
	})
})
