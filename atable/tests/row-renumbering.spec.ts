import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vite-plus/test'

import { createTableStore } from '../src/stores/table'
import type { TableConfig, TableRow } from '../src/types'

type Store = ReturnType<typeof createTableStore>

const columns = [{ name: 'name', label: 'Name' }]

const makeStore = (rows: TableRow[], config: TableConfig) =>
	createTableStore({ columns, rows: rows.map(row => ({ ...row })), config })

const indexOf = (store: Store, name: string) => store.rows.findIndex(row => row.name === name)

/** Each row's parent, collapsed and edited state and whether it shows, by its name. */
const rowStates = (store: Store) =>
	Object.fromEntries(
		store.rows.map((row, index) => {
			const { childrenOpen, expanded, rowModified, open } = store.display[index]
			const parent = typeof row.parent === 'number' ? store.rows[row.parent]?.name : null
			return [row.name, { parent, childrenOpen, expanded, rowModified: !!rowModified, open }]
		})
	)

/** Every row still in the table has the state it had before; a removed row has none, a new row any. */
const expectStatesKept = (before: ReturnType<typeof rowStates>, after: ReturnType<typeof rowStates>) => {
	const kept = Object.keys(before).filter(name => name in after)
	expect(Object.fromEntries(kept.map(name => [name, after[name]]))).toEqual(
		Object.fromEntries(kept.map(name => [name, before[name]]))
	)
}

/** Each row's parent by name, so a renumbered index still reads as the same parent. */
const parentNames = (store: Store) =>
	Object.fromEntries(
		store.rows.map(row => [row.name, typeof row.parent === 'number' ? store.rows[row.parent]?.name : null])
	)

// The row actions, each on a row of the table by name, as a host or the row menu calls them.
const actions: Record<string, (store: Store, at: (name: string) => number) => void> = {
	'Insert Above': (store, at) => store.insertRowAbove(at('second')),
	'Insert Below': (store, at) => store.insertRowBelow(at('second')),
	Add: (store, at) => store.addRow({}, at('second')),
	Duplicate: (store, at) => store.duplicateRow(at('second')),
	Delete: (store, at) => store.deleteRow(at('second')),
	'Move Down': (store, at) => store.moveRow(at('second'), at('second') + 1),
	'Move Up': (store, at) => store.moveRow(at('second'), at('second') - 1),
}

describe('row actions renumber what points at rows by their places', { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))

	describe('on a tree table', () => {
		// Revenue holds Fees and Sales; Costs holds Rent. "second" names the row each action is taken on.
		const tree: TableRow[] = [
			{ name: 'Revenue', indent: 0 },
			{ name: 'Fees', parent: 0, indent: 2 },
			{ name: 'Sales', parent: 0, indent: 2 },
			{ name: 'Costs', indent: 0 },
			{ name: 'Rent', parent: 3, indent: 2 },
		]

		describe.each(Object.keys(actions))('%s', action => {
			// Each action on Fees; the moves across from one parent's rows to the next, past Costs.
			const target = { 'Move Down': 'Sales', 'Move Up': 'Costs' }[action] ?? 'Fees'

			it('keeps each row under its parent, and the collapsed and edited states on their rows', () => {
				const store = makeStore(tree, { view: 'tree' })
				store.toggleRowExpand(indexOf(store, 'Costs'))
				store.setCellData(0, indexOf(store, 'Rent'), 'Rent (edited)')
				const before = rowStates(store)

				actions[action](store, () => indexOf(store, target))

				expectStatesKept(before, rowStates(store))
				expect(before['Costs'].childrenOpen).toBe(false)
				expect(before['Rent (edited)'].rowModified).toBe(true)
			})
		})

		it('moves the children of a deleted row up to its own parent, one level of indent less', () => {
			const store = makeStore(
				[
					{ name: 'Assets', indent: 0 },
					{ name: 'Current', parent: 0, indent: 2 },
					{ name: 'Cash', parent: 1, indent: 4 },
					{ name: 'Till', parent: 2, indent: 6 },
					{ name: 'Fixed', parent: 0, indent: 2 },
				],
				{ view: 'tree' }
			)

			store.deleteRow(indexOf(store, 'Current'))

			expect(parentNames(store)).toEqual({ Assets: null, Cash: 'Assets', Till: 'Cash', Fixed: 'Assets' })
			expect(store.rows.map(row => row.indent)).toEqual([0, 2, 4, 2])
		})

		it('makes the children of a deleted root rows of their own', () => {
			const store = makeStore(tree, { view: 'tree' })

			store.deleteRow(indexOf(store, 'Revenue'))

			expect(parentNames(store)).toEqual({ Fees: null, Sales: null, Costs: null, Rent: 'Costs' })
			expect(store.rows.map(row => row.indent)).toEqual([0, 0, 0, 2])
		})

		it('counts a missing indent as 0, as the table draws it', () => {
			const store = makeStore(
				[
					{ name: 'Revenue' },
					{ name: 'Fees', parent: 0, indent: 2 },
					{ name: 'Costs' },
					{ name: 'Rent', parent: 2, indent: 2 },
				],
				{ view: 'tree' }
			)

			store.deleteRow(indexOf(store, 'Revenue'))

			expect(parentNames(store)).toEqual({ Fees: null, Costs: null, Rent: 'Costs' })
			expect(store.rows.map(row => row.indent ?? 0)).toEqual([0, 0, 2])
		})

		it('reads a parent given to a new row by its index before the insert', () => {
			const store = makeStore(
				['R0', 'R1', 'R2'].map(name => ({ name })),
				{ view: 'tree' }
			)

			store.addRow({ name: 'new', parent: 1 }, 1)

			expect(parentNames(store)).toEqual({ R0: null, new: 'R1', R1: null, R2: null })
		})

		it('stops at a deleted row that is its own parent rather than looping', () => {
			const store = makeStore([{ name: 'A' }, { name: 'B', parent: 1 }, { name: 'C', parent: 1 }], { view: 'tree' })

			store.deleteRow(indexOf(store, 'B'))

			expect(parentNames(store)).toEqual({ A: null, C: null })
		})

		it('stops at a parent cycle rather than looping', () => {
			const store = makeStore(
				[{ name: 'A', parent: 1 }, { name: 'B', parent: 0 }, { name: 'C', parent: 1 }, { name: 'D' }],
				{ view: 'tree' }
			)

			store.deleteRow(indexOf(store, 'B'))

			expect(store.rows.map(row => row.name)).toEqual(['A', 'C', 'D'])
			expect(store.rows.map(row => row.parent)).toEqual([undefined, 0, undefined])
		})
	})

	describe('on a list table', () => {
		it("leaves a `parent` column as the app's own data", () => {
			const store = makeStore(
				[
					{ name: 'first', parent: 1 },
					{ name: 'second', parent: 0 },
				],
				{ view: 'list' }
			)

			store.insertRowAbove(0)
			store.deleteRow(indexOf(store, 'second'))

			expect(store.rows.map(row => row.parent)).toEqual([undefined, 1])
		})

		it('drops the states of a deleted row rather than handing them to the next row', () => {
			const store = makeStore(
				['first', 'second', 'third'].map(name => ({ name })),
				{ view: 'list-expansion' }
			)
			store.toggleRowExpand(indexOf(store, 'second'))
			store.setCellData(0, indexOf(store, 'second'), 'second (edited)')

			store.deleteRow(indexOf(store, 'second (edited)'))

			expect(Object.values(rowStates(store)).map(state => [state.expanded, state.rowModified])).toEqual([
				[false, false],
				[false, false],
			])
		})

		describe.each(Object.keys(actions))('%s', action => {
			it('keeps the expanded and edited states on their rows', () => {
				const store = makeStore(
					['first', 'second', 'third', 'fourth'].map(name => ({ name })),
					{ view: 'list-expansion' }
				)
				store.toggleRowExpand(indexOf(store, 'third'))
				store.setCellData(0, indexOf(store, 'first'), 'first (edited)')
				store.setCellData(0, indexOf(store, 'fourth'), 'fourth (edited)')
				const before = rowStates(store)

				actions[action](store, name => indexOf(store, name))

				expectStatesKept(before, rowStates(store))
				expect(before['third'].expanded).toBe(true)
				expect(before['first (edited)'].rowModified).toBe(true)
				expect(before['fourth (edited)'].rowModified).toBe(true)
			})
		})
	})
})
