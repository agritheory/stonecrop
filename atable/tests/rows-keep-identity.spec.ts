import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import ACell from '../src/components/ACell.vue'
import ATable from '../src/components/ATable.vue'
import { createTableStore } from '../src/stores/table'
import type { TableRow } from '../src/types'

type Store = ReturnType<typeof createTableStore>

const columns = [{ name: 'name', label: 'Name' }]

const makeStore = (rows: TableRow[], identityField?: string) =>
	createTableStore({ columns, rows: rows.map(row => ({ ...row })), config: { view: 'list-expansion' }, identityField })

const indexOf = (store: Store, name: string) => store.rows.findIndex(row => row.name === name)

/** The names of the rows whose panel is open. */
const openPanels = (store: Store) =>
	store.rows.filter((_, index) => store.display[index]?.expanded).map(row => row.name)

/** The names of the rows marked edited. */
const editedRows = (store: Store) =>
	store.rows.filter((_, index) => store.display[index]?.rowModified).map(row => row.name)

/** The rows as an app hands them back after a save: copies, in the order given. */
const copies = (rows: TableRow[]) => rows.map(row => ({ ...row }))

/** The rows in another order, every row in a new place: the first goes last. */
const rotated = (rows: TableRow[]) => [...rows.slice(1), rows[0]]

const openPicker = (store: Store, name: string) => {
	store.modal.visible = true
	store.modal.rowIndex = indexOf(store, name)
	store.modal.colIndex = 0
}

describe('rows the app hands back keep their state', { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))
	afterEach(() => vi.restoreAllMocks())

	const saved: TableRow[] = [
		{ id: '1', name: 'first' },
		{ id: '2', name: 'second' },
		{ id: '3', name: 'third' },
	]

	describe('with the identity field declared', () => {
		it('keeps an open panel on its row when the rows come back as copies in another order', () => {
			const store = makeStore(saved, 'id')
			store.toggleRowExpand(indexOf(store, 'second'))

			store.updateRows(rotated(copies(store.rows)))

			expect(openPanels(store)).toEqual(['second'])
		})

		it('keeps the edited flag on its row when the rows come back in another order', () => {
			const store = makeStore(saved, 'id')
			store.setCellData(0, indexOf(store, 'second'), 'second')
			store.setCellData(0, indexOf(store, 'second'), 'second (edited)')

			store.updateRows(rotated(copies(store.rows)))

			expect(editedRows(store)).toEqual(['second (edited)'])
		})

		it('keeps an open picker on its row when the rows come back in another order', () => {
			const store = makeStore(saved, 'id')
			openPicker(store, 'second')

			store.updateRows(rotated(copies(store.rows)))

			expect(store.modal.visible).toBe(true)
			expect(store.rows[store.modal.rowIndex!].name).toBe('second')
		})

		it("closes an open picker when its row doesn't come back", () => {
			const store = makeStore(saved, 'id')
			openPicker(store, 'second')

			store.updateRows(copies(store.rows.filter(row => row.name !== 'second')))

			expect(store.modal.visible).toBe(false)
		})

		it('keeps a new row its open panel through its first save, the server answering in its own order', () => {
			const store = makeStore(saved, 'id')
			store.addRow({ name: 'new' }, 'start')
			store.toggleRowExpand(indexOf(store, 'new'))

			// The save gives the new row its identity and returns the rows by identity.
			store.updateRows([...copies(saved), { id: '9', name: 'new' }])

			expect(openPanels(store)).toEqual(['new'])
		})

		it('keeps a new row its open panel through its first save in the same order', () => {
			const store = makeStore(saved, 'id')
			store.addRow({ name: 'new' }, 'end')
			store.toggleRowExpand(indexOf(store, 'new'))

			store.updateRows([...copies(saved), { id: '9', name: 'new' }])

			expect(openPanels(store)).toEqual(['new'])
		})

		it('keeps a picker on its row through Insert Above and then a save answering in its own order', () => {
			const store = makeStore(saved, 'id')
			openPicker(store, 'second')
			store.insertRowAbove(indexOf(store, 'second'), { name: 'new' })

			store.updateRows([...copies(saved), { id: '9', name: 'new' }])

			expect(store.modal.visible).toBe(true)
			expect(store.rows[store.modal.rowIndex!].name).toBe('second')
		})

		it("leaves Duplicate's copy without an identity", () => {
			const store = makeStore(saved, 'id')

			const copyIndex = store.duplicateRow(indexOf(store, 'second'))

			expect(store.rows[copyIndex].name).toBe('second')
			expect(store.rows[copyIndex].id).toBeUndefined()
			expect(store.rows[indexOf(store, 'second')].id).toBe('2')
		})

		it('names two rows sharing one identity in a console error, and still shows both', () => {
			const error = vi.spyOn(console, 'error').mockImplementation(() => {})
			const store = makeStore(saved, 'id')
			store.toggleRowExpand(indexOf(store, 'first'))

			store.updateRows([...copies(saved), { id: '2', name: 'second again' }])

			expect(error).toHaveBeenCalledWith(expect.stringContaining('"2"'))
			expect(store.rows.map(row => row.name)).toEqual(['first', 'second', 'third', 'second again'])
			expect(openPanels(store)).toEqual(['first'])
		})

		it('keeps the first of two rows sharing one identity its open panel each time the rows come back', () => {
			vi.spyOn(console, 'error').mockImplementation(() => {})
			const store = makeStore(saved, 'id')
			store.updateRows([...copies(saved), { id: '2', name: 'second again' }])
			store.toggleRowExpand(indexOf(store, 'second'))

			store.updateRows(copies(store.rows))
			store.updateRows(copies(store.rows))

			expect(openPanels(store)).toEqual(['second'])
		})

		it('closes the second of two rows sharing one identity its open panel, rather than move it to the first', () => {
			vi.spyOn(console, 'error').mockImplementation(() => {})
			const store = makeStore(saved, 'id')
			store.updateRows([...copies(saved), { id: '2', name: 'second again' }])
			store.toggleRowExpand(indexOf(store, 'second again'))

			store.updateRows(copies(store.rows))

			expect(openPanels(store)).toEqual([])
		})

		it('closes a picker open on the second of two rows sharing one identity, rather than move it to the first', () => {
			vi.spyOn(console, 'error').mockImplementation(() => {})
			const store = makeStore(saved, 'id')
			store.updateRows([...copies(saved), { id: '2', name: 'second again' }])
			openPicker(store, 'second again')

			store.updateRows(copies(store.rows))

			expect(store.modal.visible).toBe(false)
		})
	})

	describe('with no identity field', () => {
		it('keeps an open panel on its row when the same rows come back in another order', () => {
			const store = makeStore(saved)
			store.toggleRowExpand(indexOf(store, 'second'))

			store.updateRows(rotated(store.rows))

			expect(openPanels(store)).toEqual(['second'])
		})

		it('keeps an open panel on its row when the rows come back as copies in the same order', () => {
			const store = makeStore(saved)
			store.toggleRowExpand(indexOf(store, 'second'))

			store.updateRows(copies(store.rows))

			expect(openPanels(store)).toEqual(['second'])
		})

		it("leaves Duplicate's copy as the row was", () => {
			const store = makeStore(saved)

			const copyIndex = store.duplicateRow(indexOf(store, 'second'))

			expect(store.rows[copyIndex]).toEqual({ id: '2', name: 'second' })
		})
	})
})

describe("the table's identityField", { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))

	const saved: TableRow[] = [
		{ id: '1', name: 'first' },
		{ id: '2', name: 'second' },
		{ id: '3', name: 'third' },
	]

	const mountTable = (identityField?: string) =>
		mount(ATable, {
			props: {
				rows: copies(saved),
				columns,
				config: { view: 'list-expansion' },
				...(identityField ? { identityField } : {}),
			},
		})

	it('keeps an open panel on its row when the host hands the rows back as copies in another order', async () => {
		const wrapper = mountTable('id')
		const store = wrapper.vm.store as Store
		store.toggleRowExpand(indexOf(store, 'second'))

		await wrapper.setProps({ rows: rotated(copies(saved)) })

		expect(openPanels(store)).toEqual(['second'])
	})

	it('matches by the field the host names once it names one', async () => {
		const wrapper = mountTable()
		const store = wrapper.vm.store as Store
		await wrapper.setProps({ identityField: 'id' })
		store.toggleRowExpand(indexOf(store, 'second'))

		await wrapper.setProps({ rows: rotated(copies(saved)) })

		expect(openPanels(store)).toEqual(['second'])
	})
})

describe('a row drawn by the table keeps its cells', { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))

	const mountTable = () =>
		mount(ATable, {
			props: {
				rows: [
					{ qty: 5, note: 'A' },
					{ qty: 6, note: 'B' },
				],
				columns: [
					{ name: 'qty', label: 'Qty', component: 'ANumericInput', edit: true },
					{ name: 'note', label: 'Note', edit: false },
				],
				config: { view: 'list' },
			},
			attachTo: document.body,
			global: { components: { ACell } },
		})

	type Table = ReturnType<typeof mountTable>
	const qtyCellOf = (wrapper: Table, note: string) => {
		const rowIndex = wrapper.vm.store.rows.findIndex((row: TableRow) => row.note === note)
		return wrapper.find<HTMLTableCellElement>(`td[data-rowindex="${rowIndex}"][data-colindex="0"]`)
	}

	it("keeps a cell's edited mark on its row after Insert Above", async () => {
		const wrapper = mountTable()
		const cell = qtyCellOf(wrapper, 'A')
		await cell.trigger('focus')
		cell.element.textContent = '7'
		await cell.trigger('input')
		await cell.trigger('focusout')
		await wrapper.vm.$nextTick()
		expect(qtyCellOf(wrapper, 'A').classes()).toContain('cell-modified')

		wrapper.vm.store.insertRowAbove(0, { note: 'new' })
		await wrapper.vm.$nextTick()

		expect(qtyCellOf(wrapper, 'A').classes()).toContain('cell-modified')
		expect(qtyCellOf(wrapper, 'new').classes()).not.toContain('cell-modified')
		wrapper.unmount()
	})
})
