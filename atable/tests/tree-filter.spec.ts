import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vite-plus/test'

import { createTableStore } from '../src/stores/table'
import type { TableColumn, TableRow } from '../src/types'

/*
A tree row shows under its parent, indented as one of its rows. When a filter hid a match's parent, the match
stayed where it was and read as one of the rows of whichever parent sat above it (#622). A filtered tree keeps
the ancestors of every match, so each row still shows under its own parent.
*/

const columns: TableColumn[] = [{ name: 'account', label: 'Account' }]

const rows: TableRow[] = [
	{ account: 'Revenue', indent: 0 }, // 0
	{ account: 'Fees', parent: 0, indent: 2 }, // 1
	{ account: 'Sales', parent: 0, indent: 2 }, // 2
	{ account: 'Costs', indent: 0 }, // 3
	{ account: 'Rent', parent: 3, indent: 2 }, // 4
]

const shown = (store: ReturnType<typeof createTableStore>) => store.filteredRows.map(row => row.account)

describe('Filtering a tree table', { tags: ['component'] }, () => {
	beforeEach(() => {
		setActivePinia(createPinia())
	})

	it("keeps a match's parent, so the match shows among its own parent's rows", () => {
		const store = createTableStore({ columns, rows, config: { view: 'tree' } })

		store.setFilter(0, { value: 'e' })

		expect(shown(store)).toEqual(['Revenue', 'Fees', 'Sales', 'Costs', 'Rent'])
		const rent = store.filteredRows.find(row => row.account === 'Rent')!
		expect(store.filteredRows.find(row => row.originalIndex === rent.parent)?.account).toBe('Costs')
	})

	it('keeps every ancestor of a match, and drops rows that are neither', () => {
		const deep: TableRow[] = [
			{ account: 'Assets' }, // 0
			{ account: 'Current Assets', parent: 0 }, // 1
			{ account: 'Cash', parent: 1 }, // 2
			{ account: 'Receivables', parent: 1 }, // 3
			{ account: 'Liabilities' }, // 4
		]
		const store = createTableStore({ columns, rows: deep, config: { view: 'tree' } })

		store.setFilter(0, { value: 'cash' })

		expect(shown(store)).toEqual(['Assets', 'Current Assets', 'Cash'])
	})

	it('shows only the matches in a list table', () => {
		const store = createTableStore({ columns, rows, config: { view: 'list' } })

		store.setFilter(0, { value: 'rent' })

		expect(shown(store)).toEqual(['Rent'])
	})

	it('does not loop on rows whose parents form a cycle', () => {
		const cyclic: TableRow[] = [{ account: 'A', parent: 1 }, { account: 'B', parent: 0 }, { account: 'C' }]
		const store = createTableStore({ columns, rows: cyclic, config: { view: 'tree' } })

		store.setFilter(0, { value: 'a' })

		expect(shown(store)).toEqual(['A', 'B'])
	})

	it("ignores a parent that isn't a row's index", () => {
		const unanchored: TableRow[] = [{ account: 'Assets' }, { account: 'Cash', parent: 0.5 }]
		const store = createTableStore({ columns, rows: unanchored, config: { view: 'tree' } })

		store.setFilter(0, { value: 'cash' })

		expect(shown(store)).toEqual(['Cash'])
	})
})
