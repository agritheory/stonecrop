import { describe, it, expect, beforeEach } from 'vite-plus/test'
import { setActivePinia, createPinia } from 'pinia'
import { createTableStore } from '../src/stores/table'
import type { TableColumn, TableRow } from '../src/types'

describe('Sorting a tree table', { tags: ['component'] }, () => {
	const columns: TableColumn[] = [
		{ name: 'account', label: 'Account' },
		{ name: 'balance', label: 'Balance' },
	]

	// The docs' accounts tree: Accounts Receivable sorts first alphabetically but sits two levels down.
	const rows: TableRow[] = [
		{ account: 'Assets', balance: 300, parent: undefined }, // 0
		{ account: 'Current Assets', balance: 200, parent: 0 }, // 1
		{ account: 'Cash', balance: 50, parent: 1 }, // 2
		{ account: 'Accounts Receivable', balance: 150, parent: 1 }, // 3
		{ account: 'Fixed Assets', balance: 100, parent: 0 }, // 4
		{ account: 'Liabilities', balance: 80, parent: undefined }, // 5
		{ account: 'Bank Loan', balance: 80, parent: 5 }, // 6
	]

	const order = (store: ReturnType<typeof createTableStore>) => store.filteredRows.map(row => row.account)

	beforeEach(() => {
		setActivePinia(createPinia())
	})

	it('keeps each row under its parent, sorted among its siblings', () => {
		const store = createTableStore({ columns, rows, config: { view: 'tree' } })

		store.sortByColumn(0)
		expect(order(store)).toEqual([
			'Assets',
			'Current Assets',
			'Accounts Receivable',
			'Cash',
			'Fixed Assets',
			'Liabilities',
			'Bank Loan',
		])

		store.sortByColumn(0)
		expect(order(store)).toEqual([
			'Liabilities',
			'Bank Loan',
			'Assets',
			'Fixed Assets',
			'Current Assets',
			'Cash',
			'Accounts Receivable',
		])
	})

	it('sorts siblings by a numeric column', () => {
		const store = createTableStore({ columns, rows, config: { view: 'tree' } })

		store.sortByColumn(1)
		expect(order(store)).toEqual([
			'Liabilities',
			'Bank Loan',
			'Assets',
			'Fixed Assets',
			'Current Assets',
			'Cash',
			'Accounts Receivable',
		])
	})

	it('returns to the original order when the sort is cleared', () => {
		const store = createTableStore({ columns, rows, config: { view: 'tree' } })

		store.sortByColumn(0)
		store.sortByColumn(0)
		store.sortByColumn(0)
		expect(order(store)).toEqual(rows.map(row => row.account))
	})

	it('still sorts a list table as one flat list', () => {
		const store = createTableStore({ columns, rows, config: { view: 'list' } })

		store.sortByColumn(0)
		expect(order(store)[0]).toBe('Accounts Receivable')
	})
})
