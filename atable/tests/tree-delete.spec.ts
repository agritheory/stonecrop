import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'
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
import { createTableStore } from '../src/stores/table'
import type { TableColumn, TableRow } from '../src/types'

/*
Tree rows name their parent by its index. Deleting a row moved every row after it one place up but left their
`parent` indices as they were, so they named the wrong row: deleting Fees left Rent naming itself as its parent,
and working out whether Rent was open recursed until the call stack overflowed, freezing the table (#623).
*/

const columns: TableColumn[] = [{ name: 'account', label: 'Account' }]

const accounts = (): TableRow[] => [
	{ account: 'Revenue', indent: 0 }, // 0
	{ account: 'Fees', parent: 0, indent: 1 }, // 1
	{ account: 'Sales', parent: 0, indent: 1 }, // 2
	{ account: 'Costs', indent: 0 }, // 3
	{ account: 'Rent', parent: 3, indent: 1 }, // 4
]

// Each row's account with its parent's account, read from the store's rows.
const tree = (rows: TableRow[]) =>
	rows.map(row => [row.account, typeof row.parent === 'number' ? rows[row.parent]?.account : undefined])

describe('Deleting a row from a tree table', { tags: ['component'] }, () => {
	beforeEach(() => {
		setActivePinia(createPinia())
	})

	it('keeps every later row under its own parent', () => {
		const store = createTableStore({ columns, rows: accounts(), config: { view: 'tree' } })

		store.deleteRow(1)

		expect(tree(store.rows)).toEqual([
			['Revenue', undefined],
			['Sales', 'Revenue'],
			['Costs', undefined],
			['Rent', 'Costs'],
		])
		expect(store.display.map(row => row.open)).toEqual([true, true, true, true])
	})

	it('still opens and closes a parent after a delete', () => {
		const store = createTableStore({ columns, rows: accounts(), config: { view: 'tree' } })
		store.deleteRow(1)

		store.toggleRowExpand(0)

		expect(store.display[0].childrenOpen).toBe(false)
		expect(store.display.map(row => row.open)).toEqual([true, false, true, true])
	})

	it("moves a deleted row's children, with their subtree, up to its own parent", () => {
		const rows: TableRow[] = [
			{ account: 'Assets', indent: 0 }, // 0
			{ account: 'Current Assets', parent: 0, indent: 1 }, // 1
			{ account: 'Cash', parent: 1, indent: 2 }, // 2
			{ account: 'Petty Cash', parent: 2, indent: 3 }, // 3
			{ account: 'Receivables', parent: 1, indent: 2 }, // 4
			{ account: 'Liabilities', indent: 0 }, // 5
			{ account: 'Loans', parent: 5, indent: 1 }, // 6
		]
		const store = createTableStore({ columns, rows, config: { view: 'tree' } })

		store.deleteRow(1)

		expect(tree(store.rows)).toEqual([
			['Assets', undefined],
			['Cash', 'Assets'],
			['Petty Cash', 'Cash'],
			['Receivables', 'Assets'],
			['Liabilities', undefined],
			['Loans', 'Liabilities'],
		])
		expect(store.rows.map(row => row.indent)).toEqual([0, 1, 2, 1, 0, 1])
	})

	it("makes a deleted root's children roots", () => {
		const store = createTableStore({ columns, rows: accounts(), config: { view: 'tree' } })

		store.deleteRow(3)

		expect(tree(store.rows).at(-1)).toEqual(['Rent', undefined])
		expect(store.rows.at(-1)?.indent).toBe(0)
		expect(store.display.at(-1)?.isRoot).toBe(true)
	})

	it("doesn't change the rows it was given", () => {
		const rows = accounts()
		const store = createTableStore({ columns, rows: [...rows], config: { view: 'tree' } })

		store.deleteRow(1)

		expect(rows[4].parent).toBe(3)
	})

	it('does not overflow the call stack on rows whose parents form a cycle', () => {
		const store = createTableStore({
			columns,
			rows: [{ account: 'A', parent: 1 }, { account: 'B', parent: 0 }, { account: 'C' }],
			config: { view: 'tree' },
		})

		expect(store.display.map(row => row.open)).toEqual([false, false, true])
	})

	it('Delete Record takes the row off the table and leaves the table working', async () => {
		const wrapper = mount(ATable, {
			props: {
				rows: accounts(),
				'onUpdate:rows': (next: TableRow[]) => wrapper.setProps({ rows: next }),
				columns,
				config: { view: 'tree', rowActions: { enabled: true } },
			},
		})
		const fees = wrapper.findAllComponents(ARow).find(row => row.props('rowIndex') === 1)!

		fees.vm.$emit('row:action', 'delete', 1)
		await nextTick()

		expect(wrapper.text()).not.toContain('Fees')
		expect(wrapper.emitted('row:delete')?.[0]?.[0]).toMatchObject({ rowIndex: 1, row: { account: 'Fees' } })
		expect(tree(wrapper.props('rows'))).toEqual([
			['Revenue', undefined],
			['Sales', 'Revenue'],
			['Costs', undefined],
			['Rent', 'Costs'],
		])

		wrapper.vm.store.toggleRowExpand(0)
		await nextTick()

		expect(wrapper.vm.store.display.map((row: { open: boolean }) => row.open)).toEqual([true, false, true, true])
	})
})
