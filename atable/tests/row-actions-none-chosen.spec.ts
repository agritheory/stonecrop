import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'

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

import ATable from '../src/components/ATable.vue'
import { createTableStore } from '../src/stores/table'
import type { RowActionsConfig, TableColumn, TableRow } from '../src/types'

/*
Row actions turned on without choosing any gave every row a ⋮ button that opened an empty menu (#634). Only
the actions a config lists are offered, so a config that lists none (or turns every one it lists off) offers
no row actions at all: no column, no button, no menu.
*/

const columns: TableColumn[] = [{ name: 'item', label: 'Item' }]
const rows = (): TableRow[] => [{ item: 'Widget A' }, { item: 'Widget B' }]

const mountTable = (rowActions: RowActionsConfig) =>
	mount(ATable, {
		props: { rows: rows(), columns, config: { view: 'list', rowActions } },
	})

describe('Row actions turned on without choosing any', { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))

	const positions = ['before-index', 'after-index', 'end'] as const

	describe.each(positions)('in the %s position', position => {
		it.each<[string, RowActionsConfig]>([
			['no actions', { enabled: true }],
			['an empty set of actions', { enabled: true, actions: {} }],
			['only actions turned off', { enabled: true, actions: { delete: false, add: { enabled: false } } }],
			['no actions, as a dropdown', { enabled: true, forceDropdown: true }],
		])('shows no row-actions column, button or menu for %s', (_, rowActions) => {
			const wrapper = mountTable({ ...rowActions, position })

			expect(wrapper.find('.atable-row-actions').exists()).toBe(false)
			expect(wrapper.find('.row-actions-toggle').exists()).toBe(false)
			expect(wrapper.find('.row-actions-header').exists()).toBe(false)
			expect(wrapper.vm.store.columnCount).toBe(2) // The index column and Item
		})

		it('still shows the actions a config chooses', () => {
			const wrapper = mountTable({
				enabled: true,
				forceDropdown: true,
				actions: { delete: true, add: false },
				position,
			})

			expect(wrapper.findAll('tbody .row-actions-toggle')).toHaveLength(2)
			expect(wrapper.find('.row-actions-header').exists()).toBe(true)
			expect(wrapper.findAll('tbody tr:first-child .row-action-menu-item').map(item => item.text())).toEqual([
				'Delete Record',
			])
			expect(wrapper.vm.store.columnCount).toBe(3)
		})
	})

	it('has row actions when one is chosen with options', () => {
		const store = createTableStore({
			columns,
			rows: rows(),
			config: { rowActions: { enabled: true, actions: { open: { label: 'View' } } } },
		})

		expect(store.hasRowActions).toBe(true)
	})

	it('has no row actions when they are off, whatever is chosen', () => {
		const store = createTableStore({
			columns,
			rows: rows(),
			config: { rowActions: { enabled: false, actions: { delete: true } } },
		})

		expect(store.hasRowActions).toBe(false)
	})
})
