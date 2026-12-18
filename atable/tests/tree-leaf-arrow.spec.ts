import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vite-plus/test'

import ATable from '../src/components/ATable.vue'
import { createTableStore } from '../src/stores/table'
import type { TableColumn, TableRow } from '../src/types'

/*
A tree table showed ▼ on every top-level row, even one with no rows under it, and clicking it only flipped the
arrow (#624). Only a row with rows under it has an arrow, and clicking a row with none does nothing.
*/

const columns: TableColumn[] = [{ name: 'account', label: 'Account' }]

const accounts = (): TableRow[] => [
	{ account: 'Assets', indent: 0 }, // 0
	{ account: 'Cash', parent: 0, indent: 1 }, // 1
	{ account: 'Liabilities', indent: 0 }, // 2
]

describe('The expand arrow on a tree row', { tags: ['component'] }, () => {
	beforeEach(() => {
		setActivePinia(createPinia())
	})

	it('shows only on rows with rows under them', () => {
		const store = createTableStore({ columns, rows: accounts(), config: { view: 'tree' } })

		expect([0, 1, 2].map(row => store.getRowExpandSymbol(row))).toEqual(['▼', '', ''])
	})

	it('shows on a closed parent, and not on a top-level row with nothing under it', () => {
		const store = createTableStore({
			columns,
			rows: accounts(),
			config: { view: 'tree', defaultTreeExpansion: 'root' },
		})

		expect([0, 1, 2].map(row => store.getRowExpandSymbol(row))).toEqual(['►', '', ''])
	})

	it('clicking a row with nothing under it changes nothing', () => {
		const store = createTableStore({ columns, rows: accounts(), config: { view: 'tree' } })
		const before = JSON.stringify(store.display)

		store.toggleRowExpand(2)
		store.toggleRowExpand(1)

		expect(JSON.stringify(store.display)).toBe(before)
		expect(store.getRowExpandSymbol(2)).toBe('')
	})

	it('still opens and closes a row with rows under it', () => {
		const store = createTableStore({ columns, rows: accounts(), config: { view: 'tree' } })

		store.toggleRowExpand(0)

		expect(store.getRowExpandSymbol(0)).toBe('►')
		expect(store.isRowVisible(1)).toBe(false)
	})

	it('gets an arrow once a row is put under it', () => {
		const store = createTableStore({ columns, rows: accounts(), config: { view: 'tree' } })

		store.addRow({ account: 'Loans', parent: 2, indent: 1 })

		expect(store.getRowExpandSymbol(2)).toBe('▼')
	})

	it('renders no arrow in the tree cell of a top-level row with nothing under it', () => {
		const wrapper = mount(ATable, {
			props: { rows: accounts(), columns, config: { view: 'tree' } },
		})

		expect(wrapper.findAll('tbody .tree-index').map(cell => cell.text())).toEqual(['▼', '', ''])
	})
})
