import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vite-plus/test'

import { createTableStore } from '../src/stores/table'
import type { TableColumn, TableRow } from '../src/types'

// Tree rows name their parent by its index in the rows, so every row action that adds, removes or
// moves a row has to renumber the parents after it (#616).
describe('row actions on a tree table', { tags: ['component'] }, () => {
	const columns: TableColumn[] = [{ name: 'name', label: 'Name' }]

	const makeRows = (): TableRow[] => [
		{ name: 'Revenue' }, // 0
		{ name: 'Fees', parent: 0, indent: 1 }, // 1
		{ name: 'Sales', parent: 0, indent: 1 }, // 2
		{ name: 'Costs' }, // 3
		{ name: 'Rent', parent: 3, indent: 1 }, // 4
	]

	beforeEach(() => setActivePinia(createPinia()))

	const makeStore = (rows = makeRows()) => createTableStore({ columns, rows, config: { view: 'tree' } })

	// Each row's name with its parent's name: the tree as the app would read it back.
	const tree = (store: ReturnType<typeof makeStore>) =>
		store.rows.map(row => [row.name, row.parent === undefined ? null : store.rows[row.parent].name])

	const indexOf = (store: ReturnType<typeof makeStore>, name: string) => store.rows.findIndex(row => row.name === name)

	it('keeps Rent under Costs after Insert Below on Fees, and collapsing Costs hides it', () => {
		const store = makeStore()
		const newIndex = store.insertRowBelow(1)

		expect(newIndex).toBe(2)
		expect(tree(store)).toEqual([
			['Revenue', null],
			['Fees', 'Revenue'],
			[undefined, 'Revenue'],
			['Sales', 'Revenue'],
			['Costs', null],
			['Rent', 'Costs'],
		])
		expect(store.rows[newIndex].indent).toBe(1)

		store.toggleRowExpand(indexOf(store, 'Costs'))
		expect(store.display[indexOf(store, 'Rent')].open).toBe(false)
		expect(store.display[indexOf(store, 'Sales')].open).toBe(true)

		store.toggleRowExpand(indexOf(store, 'Costs'))
		store.toggleRowExpand(indexOf(store, 'Revenue'))
		expect(store.display[indexOf(store, 'Rent')].open).toBe(true)
		expect(store.display[indexOf(store, 'Sales')].open).toBe(false)
	})

	it('puts a row inserted above a child under that child’s parent', () => {
		const store = makeStore()
		store.insertRowAbove(4, { name: 'Wages' })

		expect(tree(store).slice(3)).toEqual([
			['Costs', null],
			['Wages', 'Costs'],
			['Rent', 'Costs'],
		])
	})

	it('keeps later rows under their parents when a row is added at the start', () => {
		const store = makeStore()
		store.addRow({ name: 'Opening' }, 'start')

		expect(tree(store)).toEqual([
			['Opening', null],
			['Revenue', null],
			['Fees', 'Revenue'],
			['Sales', 'Revenue'],
			['Costs', null],
			['Rent', 'Costs'],
		])
	})

	it('keeps later rows under their parents when a row is duplicated', () => {
		const store = makeStore()
		store.duplicateRow(2)

		expect(tree(store)).toEqual([
			['Revenue', null],
			['Fees', 'Revenue'],
			['Sales', 'Revenue'],
			['Sales', 'Revenue'],
			['Costs', null],
			['Rent', 'Costs'],
		])
	})

	it('keeps later rows under their parents when a row is deleted', () => {
		const store = makeStore()
		store.deleteRow(1)

		expect(tree(store)).toEqual([
			['Revenue', null],
			['Sales', 'Revenue'],
			['Costs', null],
			['Rent', 'Costs'],
		])
	})

	it('moves the children of a deleted row up to its own parent', () => {
		const store = makeStore([
			{ name: 'Revenue' },
			{ name: 'Sales', parent: 0, indent: 1 },
			{ name: 'Online', parent: 1, indent: 2 },
			{ name: 'Costs' },
		])
		store.deleteRow(1)

		expect(tree(store)).toEqual([
			['Revenue', null],
			['Online', 'Revenue'],
			['Costs', null],
		])
		expect(store.rows[1].indent).toBe(1)
	})

	it('lowers every row under a deleted row by one level, not only its children', () => {
		const store = makeStore([
			{ name: 'Revenue', indent: 0 },
			{ name: 'Sales', parent: 0, indent: 1 },
			{ name: 'Online', parent: 1, indent: 2 },
			{ name: 'Web', parent: 2, indent: 3 },
			{ name: 'Costs', indent: 0 },
		])
		store.deleteRow(1)

		expect(tree(store)).toEqual([
			['Revenue', null],
			['Online', 'Revenue'],
			['Web', 'Online'],
			['Costs', null],
		])
		expect(store.rows.map(row => row.indent)).toEqual([0, 1, 2, 0])
	})

	it('makes the children of a deleted root rows of their own', () => {
		const store = makeStore()
		store.deleteRow(3)

		expect(tree(store).at(-1)).toEqual(['Rent', null])
		expect(store.rows.at(-1)!.indent).toBe(0)
	})

	it('keeps every row under its parent when a row is moved', () => {
		const store = makeStore()
		store.moveRow(3, 2)

		expect(tree(store)).toEqual([
			['Revenue', null],
			['Fees', 'Revenue'],
			['Costs', null],
			['Sales', 'Revenue'],
			['Rent', 'Costs'],
		])
	})

	it('keeps a collapsed row collapsed after a row is added above it', () => {
		const store = makeStore()
		store.toggleRowExpand(3)
		store.insertRowBelow(1)

		expect(store.display[indexOf(store, 'Costs')].childrenOpen).toBe(false)
		expect(store.display[indexOf(store, 'Rent')].open).toBe(false)
		// The state goes with Costs, not to Sales, which took Costs' old place.
		expect(store.display[indexOf(store, 'Sales')].childrenOpen).toBe(true)
	})

	it('leaves the app’s own row objects as they were', () => {
		const rows = makeRows()
		const rent = rows[4]
		const store = makeStore([...rows])
		store.insertRowBelow(1)

		expect(rent.parent).toBe(3)
		expect(store.rows[5].parent).toBe(4)
	})
})

// In a list, `parent` is the app's own data rather than a row's index: a row action leaves it alone.
describe('row actions on a list table', { tags: ['component'] }, () => {
	const columns: TableColumn[] = [{ name: 'name', label: 'Name' }]

	beforeEach(() => setActivePinia(createPinia()))

	const makeRows = (): TableRow[] => [
		{ name: 'A', parent: 2 },
		{ name: 'B', parent: '12' as unknown as number },
		{ name: 'C', parent: '2' as unknown as number },
		{ name: 'D' },
	]
	const parents = (rows: TableRow[]) => rows.filter(row => row.name).map(row => [row.name, row.parent])
	const before = parents(makeRows())

	it.each([
		['Insert Above on the first row', (store: ReturnType<typeof createTableStore>) => store.insertRowAbove(0)],
		['Insert Below on the first row', (store: ReturnType<typeof createTableStore>) => store.insertRowBelow(0)],
		['adding a row at the start', (store: ReturnType<typeof createTableStore>) => store.addRow({}, 'start')],
		['duplicating the first row', (store: ReturnType<typeof createTableStore>) => store.duplicateRow(0)],
		['deleting the last row', (store: ReturnType<typeof createTableStore>) => store.deleteRow(3)],
		['moving the last row to the top', (store: ReturnType<typeof createTableStore>) => store.moveRow(3, 0)],
	])('keeps every parent as it was after %s', (_, act) => {
		const store = createTableStore({ columns, rows: makeRows(), config: { view: 'list' } })
		act(store)

		// By name: a duplicate shares its original's name and parent, and the deleted row D had none.
		expect(Object.fromEntries(parents(store.rows))).toEqual(Object.fromEntries(before))
	})

	it('keeps track of an edited row after a row is inserted above it', () => {
		const store = createTableStore({ columns, rows: makeRows(), config: { view: 'list' } })
		store.setCellData(0, 2, 'C2')
		store.insertRowAbove(0)

		expect(store.display[3].rowModified).toBe(true)
		expect(store.display[2].rowModified).toBe(false)
	})
})
