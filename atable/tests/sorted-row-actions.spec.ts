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
import type { RowActionType, TableColumn, TableRow } from '../src/types'

// #601: on a sorted table, a row action acts on the rows as they're shown.
describe('row actions on a sorted table', { tags: ['component'] }, () => {
	const columns: TableColumn[] = [
		{ name: 'item', label: 'Item', sortable: true },
		{ name: 'qty', label: 'Qty', sortable: true },
	]

	beforeEach(() => setActivePinia(createPinia()))

	const mountTable = () => {
		const rows: TableRow[] = [
			{ item: 'Widget A', qty: 3 },
			{ item: 'Widget B', qty: 1 },
			{ item: 'Widget C', qty: 2 },
		]
		const wrapper = mount(ATable, {
			props: {
				rows,
				'onUpdate:rows': (next: TableRow[]) => wrapper.setProps({ rows: next }),
				columns,
				config: { view: 'list', rowActions: { enabled: true } },
			},
		})
		return wrapper
	}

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

	it('leaves the order alone when the table is not sorted', async () => {
		const wrapper = mountTable()

		await act(wrapper, 'Widget A', 'moveDown')

		expect(shown(wrapper)).toEqual(['Widget B', 'Widget A', 'Widget C'])
	})
})
