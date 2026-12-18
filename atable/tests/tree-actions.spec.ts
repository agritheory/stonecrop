import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { nextTick, reactive } from 'vue'

import ARow from '../src/components/ARow.vue'
import ATable from '../src/components/ATable.vue'
import { createTableStore } from '../src/stores/table'
import type { TableColumn, TableConfig, TableRow } from '../src/types'

const columns: TableColumn[] = [{ name: 'name', label: 'Name', sortable: true }]

const makeRows = (): TableRow[] => [
	{ name: 'Revenue', indent: 0 }, // 0
	{ name: 'Fees', parent: 0, indent: 2 }, // 1
	{ name: 'Sales', parent: 0, indent: 2 }, // 2
	{ name: 'Costs', indent: 0 }, // 3
	{ name: 'Rent', parent: 3, indent: 2 }, // 4
	{ name: 'Equity' }, // 5
]

const makeStore = (rows = makeRows(), config: Partial<TableConfig> = {}) =>
	createTableStore({ columns, rows, config: { ...config, view: 'tree' } })
type Store = ReturnType<typeof makeStore>

// Each row as the app would read it back: its name, its parent's name and its indent.
const tree = (store: Store) =>
	store.rows.map(row => [row.name, row.parent === undefined ? null : store.rows[row.parent].name, row.indent])

const indexOf = (store: Store, name: string) => store.rows.findIndex(row => row.name === name)

describe('tree actions in the store', { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))

	it("adds a child as the clicked row's last child, with its other children's indent", () => {
		const store = makeStore()
		const newIndex = store.addChildRow(indexOf(store, 'Revenue'), { name: 'Interest' })

		expect(newIndex).toBe(3)
		expect(tree(store)).toEqual([
			['Revenue', null, 0],
			['Fees', 'Revenue', 2],
			['Sales', 'Revenue', 2],
			['Interest', 'Revenue', 2],
			['Costs', null, 0],
			['Rent', 'Costs', 2],
			['Equity', null, undefined],
		])
	})

	it('adds a first child one step past the clicked row, by the gap between that row and its own parent', () => {
		const store = makeStore()
		const newIndex = store.addChildRow(indexOf(store, 'Fees'), { name: 'Card fees' })

		expect(newIndex).toBe(2)
		expect(tree(store)[2]).toEqual(['Card fees', 'Fees', 4])
		expect(tree(store)[3]).toEqual(['Sales', 'Revenue', 2])
	})

	it('gives a first child under a top-level row with no children no indent', () => {
		const store = makeStore()
		const newIndex = store.addChildRow(indexOf(store, 'Equity'), { name: 'Shares' })

		expect(tree(store)[newIndex]).toEqual(['Shares', 'Equity', undefined])
		expect('indent' in store.rows[newIndex]).toBe(false)
	})

	it('opens the clicked row, so the new child shows', () => {
		const store = makeStore(makeRows(), { defaultTreeExpansion: 'root' })
		expect(store.display[indexOf(store, 'Fees')].open).toBe(false)

		const newIndex = store.addChildRow(indexOf(store, 'Revenue'))

		expect(store.display[newIndex].open).toBe(true)
	})

	it("adds a sibling after the clicked row and every row under it, with the clicked row's indent", () => {
		const store = makeStore()
		const newIndex = store.addSiblingRow(indexOf(store, 'Revenue'), { name: 'Other income' })

		expect(newIndex).toBe(3)
		expect(tree(store)).toEqual([
			['Revenue', null, 0],
			['Fees', 'Revenue', 2],
			['Sales', 'Revenue', 2],
			['Other income', null, 0],
			['Costs', null, 0],
			['Rent', 'Costs', 2],
			['Equity', null, undefined],
		])
	})

	it("adds a sibling in a child row's own group", () => {
		const store = makeStore()
		const newIndex = store.addSiblingRow(indexOf(store, 'Fees'))

		expect(newIndex).toBe(2)
		expect(tree(store)[2]).toEqual([undefined, 'Revenue', 2])
		expect(tree(store)[3]).toEqual(['Sales', 'Revenue', 2])
	})

	it("puts a duplicate after the original's rows, copying only the row", () => {
		const store = makeStore()
		const newIndex = store.duplicateRow(indexOf(store, 'Revenue'))

		expect(newIndex).toBe(3)
		expect(tree(store)).toEqual([
			['Revenue', null, 0],
			['Fees', 'Revenue', 2],
			['Sales', 'Revenue', 2],
			['Revenue', null, 0],
			['Costs', null, 0],
			['Rent', 'Costs', 2],
			['Equity', null, undefined],
		])
	})

	// Three levels, stepping by 3 from a top row at 1, so neither a two-level tree nor a step of 2 hides a wrong rule.
	const deepRows = (): TableRow[] => [
		{ name: 'Assets', indent: 1 }, // 0
		{ name: 'Current', parent: 0, indent: 4 }, // 1
		{ name: 'Cash', parent: 1, indent: 7 }, // 2
		{ name: 'Bank', parent: 1, indent: 7 }, // 3
		{ name: 'Fixed', parent: 0, indent: 4 }, // 4
		{ name: 'Land', parent: 4, indent: 7 }, // 5
		{ name: 'Liabilities', indent: 1 }, // 6
	]

	it('puts a new sibling, child or copy after every row under the clicked row, grandchildren too', () => {
		let store = makeStore(deepRows())
		expect(store.addSiblingRow(indexOf(store, 'Assets'))).toBe(6)
		expect(tree(store)[6]).toEqual([undefined, null, 1])
		store = makeStore(deepRows())
		expect(store.addChildRow(indexOf(store, 'Assets'))).toBe(6)
		expect(tree(store)[6]).toEqual([undefined, 'Assets', 4])
		store = makeStore(deepRows())
		expect(store.duplicateRow(indexOf(store, 'Assets'))).toBe(6)
		expect(tree(store)[6]).toEqual(['Assets', null, 1])
		expect(tree(store)[7]).toEqual(['Liabilities', null, 1])
	})

	it('steps a first child by the gap between the clicked row and its parent, whatever that gap is', () => {
		const store = makeStore(deepRows())
		const newIndex = store.addChildRow(indexOf(store, 'Cash'))
		expect(tree(store)[newIndex]).toEqual([undefined, 'Cash', 10])
	})

	it.each(['addChildRow', 'addSiblingRow'] as const)(
		'adds nothing for %s on a list table, naming it in a console error',
		name => {
			const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
			const store = createTableStore({ columns, rows: [{ name: 'A' }], config: { view: 'list' } })

			expect(store[name](0)).toBe(-1)
			expect(store.rows).toHaveLength(1)
			expect(errors.mock.calls[0][0]).toContain(name)
			errors.mockRestore()
		}
	)

	it('still puts a duplicate right after the original on a list table', () => {
		const store = createTableStore({ columns, rows: [{ name: 'A' }, { name: 'B' }], config: { view: 'list' } })
		expect(store.duplicateRow(0)).toBe(1)
		expect(store.rows.map(row => row.name)).toEqual(['A', 'A', 'B'])
	})
})

describe('row actions a view does not offer', { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))
	afterEach(() => vi.restoreAllMocks())

	const consoleErrors = () => vi.spyOn(console, 'error').mockImplementation(() => {})

	it.each(['insertAbove', 'insertBelow', 'add', 'moveUp', 'moveDown'])(
		'leaves %s out of a tree table and names it in a console error',
		action => {
			const errors = consoleErrors()
			const store = makeStore(makeRows(), { rowActions: { enabled: true, actions: { [action]: true } } })

			expect(errors).toHaveBeenCalledOnce()
			expect(errors.mock.calls[0][0]).toContain(`row actions ${action};`)
			expect(store.hasRowActions).toBe(false)
		}
	)

	it.each(['addChild', 'addSibling'])('leaves %s out of a list table and names it in a console error', action => {
		const errors = consoleErrors()
		const store = createTableStore({
			columns,
			rows: [{ name: 'A' }],
			config: { view: 'list', rowActions: { enabled: true, actions: { [action]: true } } },
		})

		expect(errors.mock.calls[0][0]).toContain(`row actions ${action}.`)
		expect(store.hasRowActions).toBe(false)
	})

	it('says nothing of a list action turned off on a tree table, or of actions listed with row actions off', () => {
		const errors = consoleErrors()
		makeStore(makeRows(), {
			rowActions: { enabled: true, actions: { insertAbove: { enabled: false }, addChild: true } },
		})
		makeStore(makeRows(), { rowActions: { enabled: false, actions: { insertAbove: true } } })

		expect(errors).not.toHaveBeenCalled()
	})

	it('shows the table and its other actions, and names an action listed later by changing the config in place', async () => {
		const errors = consoleErrors()
		const config = reactive<TableConfig>({
			view: 'tree',
			rowActions: { enabled: true, dropdownThreshold: 0, actions: { addChild: true } },
		})
		const wrapper = mount(ATable, { props: { rows: makeRows(), columns, config } })
		expect(wrapper.findAll('button[aria-label="Add Child"]')).toHaveLength(6)

		config.rowActions!.actions!.insertAbove = true
		await nextTick()

		expect(errors).toHaveBeenCalledOnce()
		expect(errors.mock.calls[0][0]).toContain('row actions insertAbove;')
		expect(wrapper.find('button[aria-label="Insert Above"]').exists()).toBe(false)
		expect(wrapper.findAll('button[aria-label="Add Child"]')).toHaveLength(6)
	})
})

describe('tree actions in the menu', { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))

	const mountTree = () => {
		const wrapper = mount(ATable, {
			attachTo: document.body,
			props: {
				rows: makeRows(),
				'onUpdate:rows': (next: TableRow[]) => wrapper.setProps({ rows: next }),
				columns,
				config: {
					view: 'tree',
					rowActions: { enabled: true, dropdownThreshold: 0, actions: { addChild: true, addSibling: true } },
				},
			},
		})
		return wrapper
	}
	type Table = ReturnType<typeof mountTree>
	const click = async (wrapper: Table, item: string, label: string) => {
		const store = wrapper.vm.store
		const rowOfItem = wrapper.findAllComponents(ARow).find(row => store.rows[row.props('rowIndex')].name === item)!
		await rowOfItem.find(`button[aria-label="${label}"]`).trigger('click')
		await nextTick()
	}

	it('offers Add Child and Add Sibling, and Add Child sends row:add-child with the new row', async () => {
		const wrapper = mountTree()
		await click(wrapper, 'Revenue', 'Add Child')

		const [event] = wrapper.emitted('row:add-child')![0] as [{ targetIndex: number; newIndex: number; row: TableRow }]
		expect(event.targetIndex).toBe(0)
		expect(event.newIndex).toBe(3)
		expect(wrapper.vm.store.rows[3].parent).toBe(0)
		const sentRows = wrapper.emitted('update:rows')!.at(-1)![0] as TableRow[]
		expect(sentRows[3].parent).toBe(0)
	})

	it('sends row:add-sibling from Add Sibling', async () => {
		const wrapper = mountTree()
		await click(wrapper, 'Fees', 'Add Sibling')

		const [event] = wrapper.emitted('row:add-sibling')![0] as [{ targetIndex: number; newIndex: number }]
		expect(event).toMatchObject({ targetIndex: 1, newIndex: 2 })
		expect(wrapper.vm.store.rows[2].parent).toBe(0)
	})

	it('on a sorted tree, takes the order shown and clears the sort before adding a child', async () => {
		const wrapper = mountTree()
		wrapper.vm.store.sortByColumn(0)
		wrapper.vm.store.sortByColumn(0)
		await nextTick()

		await click(wrapper, 'Revenue', 'Add Child')

		expect(wrapper.vm.store.sortState.column).toBeNull()
		const names = wrapper.vm.store.rows.map((row: TableRow) => row.name ?? '(new)')
		const parentOfNew = wrapper.vm.store.rows[names.indexOf('(new)')].parent
		expect(names[parentOfNew!]).toBe('Revenue')
		// Revenue's rows come right after it, the new one last among them.
		const revenue = names.indexOf('Revenue')
		expect(names.slice(revenue, revenue + 4)).toEqual(['Revenue', 'Sales', 'Fees', '(new)'])
	})
})
