import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { nextTick } from 'vue'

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

		it("keeps a new row's open panel and picker on its first save when every row comes back in its place", () => {
			const store = makeStore(saved, 'id')
			store.addRow({ name: 'new' }, 'end')
			store.toggleRowExpand(indexOf(store, 'new'))
			openPicker(store, 'new')

			store.updateRows([...copies(saved), { id: '9', name: 'new' }])

			expect(openPanels(store)).toEqual(['new'])
			expect(store.modal.visible).toBe(true)
			expect(store.modal.rowIndex).toBe(indexOf(store, 'new'))
		})

		it("closes a new row's open panel and picker on its first save when the rows come back in another order", () => {
			const store = makeStore(saved, 'id')
			store.addRow({ name: 'new' }, 'end')
			store.toggleRowExpand(indexOf(store, 'new'))
			openPicker(store, 'new')

			store.updateRows([{ id: '9', name: 'new' }, ...copies(saved)])

			expect(openPanels(store)).toEqual([])
			expect(store.modal.visible).toBe(false)
		})

		it("closes an open panel and picker when the app hands over another record's rows, as many as before", () => {
			const store = makeStore(saved, 'id')
			store.toggleRowExpand(indexOf(store, 'second'))
			openPicker(store, 'second')

			store.updateRows([
				{ id: '21', name: 'other first' },
				{ id: '22', name: 'other second' },
				{ id: '23', name: 'other third' },
			])

			expect(openPanels(store)).toEqual([])
			expect(store.modal.visible).toBe(false)
		})

		it('leaves an open panel in its place when a save hands two new rows back in the other order, as nothing tells them apart', () => {
			const store = makeStore(saved, 'id')
			store.addRow({ name: 'new A' }, 'end')
			store.addRow({ name: 'new B' }, 'end')
			store.toggleRowExpand(indexOf(store, 'new A'))

			store.updateRows([...copies(saved), { id: '10', name: 'new B' }, { id: '9', name: 'new A' }])

			expect(openPanels(store)).toEqual(['new B'])
		})

		it('closes a picker open on an unsaved row that the rows handed back drop, rather than move it to a row the table never held', () => {
			const store = makeStore(saved, 'id')
			store.addRow({ name: 'unsaved' }, 'end')
			openPicker(store, 'unsaved')

			store.updateRows([
				{ id: '21', name: 'first reloaded' },
				{ id: '22', name: 'second reloaded' },
			])

			expect(store.modal.visible).toBe(false)
		})

		it('closes an unsaved row its open panel when a row the table never held arrives in its place, rather than move it to that row', () => {
			const store = makeStore(saved, 'id')
			store.addRow({ name: 'unsaved' }, 'end')
			store.toggleRowExpand(indexOf(store, 'unsaved'))

			store.updateRows([...copies(saved), { id: '30', name: 'arrived' }, { name: 'unsaved' }])

			expect(openPanels(store)).toEqual([])
		})

		it("closes a new row's open panel and picker on its first save when the app adds a blank row in the same hand-back, rather than move them to the blank row", () => {
			const store = makeStore(saved, 'id')
			store.addRow({ name: 'new' }, 'end')
			store.toggleRowExpand(indexOf(store, 'new'))
			openPicker(store, 'new')

			store.updateRows([...copies(saved), { id: '9', name: 'new' }, { name: 'blank' }])

			expect(openPanels(store)).toEqual([])
			expect(store.modal.visible).toBe(false)
		})

		it("keeps a row's open panel when its identity is cleared and every row comes back in its place", () => {
			const store = makeStore(saved, 'id')
			store.toggleRowExpand(indexOf(store, 'third'))

			store.updateRows([...copies(saved.slice(0, 2)), { name: 'third' }])

			expect(openPanels(store)).toEqual(['third'])
		})

		it("closes a saved row's open panel when a row without an identity comes back in its place and the rows moved", () => {
			const store = makeStore(saved, 'id')
			store.toggleRowExpand(indexOf(store, 'third'))

			store.updateRows([{ ...saved[1] }, { ...saved[0] }, { name: 'blank' }])

			expect(openPanels(store)).toEqual([])
		})

		it('keeps an unsaved row its open panel when the unsaved row above it comes back saved', () => {
			const store = makeStore(saved, 'id')
			store.addRow({ name: 'new A' }, 'end')
			store.addRow({ name: 'new B' }, 'end')
			store.toggleRowExpand(indexOf(store, 'new B'))

			store.updateRows([...copies(saved), { id: '9', name: 'new A' }, { name: 'new B' }])

			expect(openPanels(store)).toEqual(['new B'])
		})

		it('keeps a picker on its row through Insert Above and then a save answering in its own order', () => {
			const store = makeStore(saved, 'id')
			openPicker(store, 'second')
			store.insertRowAbove(indexOf(store, 'second'), { name: 'new' })

			store.updateRows([...copies(saved), { id: '9', name: 'new' }])

			expect(store.modal.visible).toBe(true)
			expect(store.rows[store.modal.rowIndex!].name).toBe('second')
		})

		it("gives every row a key of the table's own, never its identity, before and after rows come back", () => {
			const store = makeStore(saved, 'id')
			const identities = saved.map(row => row.id)

			expect(store.rowKeys.some(key => identities.includes(key))).toBe(false)
			store.updateRows(rotated(copies(store.rows)))
			expect(store.rowKeys.some(key => identities.includes(key))).toBe(false)
		})

		it("keeps a row's key, open panel and picker when the app writes its identity onto the same row object", () => {
			const store = makeStore(saved, 'id')
			store.addRow({ name: 'new' }, 'end')
			store.toggleRowExpand(indexOf(store, 'new'))
			openPicker(store, 'new')
			const key = store.rowKeys[indexOf(store, 'new')]

			const sameRows = [...store.rows]
			sameRows[indexOf(store, 'new')].id = '9'
			store.updateRows(sameRows)

			expect(store.rowKeys[indexOf(store, 'new')]).toBe(key)
			expect(openPanels(store)).toEqual(['new'])
			expect(store.rows[store.modal.rowIndex!].name).toBe('new')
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

		it('keeps the second of two rows sharing one identity its open panel when every row comes back in its place', () => {
			vi.spyOn(console, 'error').mockImplementation(() => {})
			const store = makeStore(saved, 'id')
			store.updateRows([...copies(saved), { id: '2', name: 'second again' }])
			store.toggleRowExpand(indexOf(store, 'second again'))

			store.updateRows(copies(store.rows))

			expect(openPanels(store)).toEqual(['second again'])
		})

		it('keeps each of two rows sharing one identity its own open panel when they come back as the same objects in another order', () => {
			vi.spyOn(console, 'error').mockImplementation(() => {})
			const store = makeStore(saved, 'id')
			store.updateRows([...copies(saved), { id: '2', name: 'second again' }])
			store.toggleRowExpand(indexOf(store, 'second'))
			const [first, second, third, secondAgain] = store.rows

			store.updateRows([secondAgain, first, second, third])

			expect(openPanels(store)).toEqual(['second'])
		})

		it("keeps a row its open panel when the app writes another row's identity onto a row ahead of it, in place", () => {
			vi.spyOn(console, 'error').mockImplementation(() => {})
			const store = makeStore(saved, 'id')
			store.toggleRowExpand(indexOf(store, 'first'))
			const [first, second, third] = store.rows
			third.id = '1'

			store.updateRows([third, first, second])

			expect(openPanels(store)).toEqual(['first'])
		})

		it('keeps a row handed back as the same object its open panel when a copy carrying its identity comes before it', () => {
			vi.spyOn(console, 'error').mockImplementation(() => {})
			const store = makeStore(saved, 'id')
			store.toggleRowExpand(indexOf(store, 'first'))
			const [first, second, third] = store.rows

			store.updateRows([{ id: '1', name: 'first copy' }, first, second, third])

			expect(openPanels(store)).toEqual(['first'])
		})

		it('keeps the first of two rows sharing one identity its open panel when the second comes back as the same object ahead of it', () => {
			vi.spyOn(console, 'error').mockImplementation(() => {})
			const store = makeStore(saved, 'id')
			store.updateRows([...copies(saved), { id: '2', name: 'second again' }])
			store.toggleRowExpand(indexOf(store, 'second'))
			const [first, second, third, secondAgain] = store.rows

			store.updateRows([secondAgain, { ...first }, { ...second }, { ...third }])

			expect(openPanels(store)).toEqual(['second'])
		})

		it('keeps a row sharing an identity its open panel when it comes back in its place and the others moved', () => {
			vi.spyOn(console, 'error').mockImplementation(() => {})
			const store = makeStore(
				[
					{ id: '2', name: 'second' },
					{ id: '1', name: 'first' },
					{ id: '2', name: 'second again' },
				],
				'id'
			)
			store.toggleRowExpand(indexOf(store, 'second again'))

			store.updateRows([
				{ id: '1', name: 'first' },
				{ id: '5', name: 'arrived' },
				{ id: '2', name: 'second again' },
			])

			expect(openPanels(store)).toEqual(['second again'])
		})

		it('closes a picker open on the second of two rows sharing one identity when the rows come back in another order, rather than move it to the first', () => {
			vi.spyOn(console, 'error').mockImplementation(() => {})
			const store = makeStore(saved, 'id')
			store.updateRows([...copies(saved), { id: '2', name: 'second again' }])
			openPicker(store, 'second again')

			store.updateRows(rotated(copies(store.rows)))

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

		it('keeps an open panel on its row when the rows come back as copies with one more at the end', () => {
			const store = makeStore(saved)
			store.toggleRowExpand(indexOf(store, 'second'))

			store.updateRows([...copies(store.rows), { name: 'added' }])

			expect(openPanels(store)).toEqual(['second'])
		})

		it('keeps an open panel on a row handed back as the same object when a copy of another row comes before it', () => {
			const store = makeStore(saved)
			store.toggleRowExpand(indexOf(store, 'first'))
			const [first, second, third] = store.rows

			store.updateRows([{ ...second }, first, third])

			expect(openPanels(store)).toEqual(['first'])
		})

		it("drops a removed row's state when rows are written straight into the rows around a row action", async () => {
			const store = makeStore(saved)
			store.toggleRowExpand(indexOf(store, 'third'))

			store.rows.pop()
			store.insertRowAbove(0, { name: 'inserted' })
			store.rows.push({ name: 'pushed' })
			await nextTick()

			expect(openPanels(store)).toEqual([])
			expect(new Set(store.rowKeys).size).toBe(store.rows.length)
		})

		it('gives each row written straight into the rows a key of its own', () => {
			const store = makeStore(saved)
			store.rows.push({ name: 'pushed one' })
			store.rows.push({ name: 'pushed two' })

			store.toggleRowExpand(indexOf(store, 'pushed one'))

			expect(openPanels(store)).toEqual(['pushed one'])
			expect(new Set(store.rowKeys).size).toBe(store.rows.length)
		})

		it('keeps a new row its open panel through a save that hands back copies in the same order', () => {
			const store = makeStore(saved)
			store.addRow({ name: 'new' }, 'end')
			store.toggleRowExpand(indexOf(store, 'new'))

			store.updateRows([...copies(saved), { id: '9', name: 'new' }])

			expect(openPanels(store)).toEqual(['new'])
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

	it('matches by the field the host names when it names it and hands the rows back at once', async () => {
		const wrapper = mountTable()
		const store = wrapper.vm.store as Store
		store.toggleRowExpand(indexOf(store, 'second'))

		await wrapper.setProps({ identityField: 'id', rows: rotated(copies(saved)) })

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

describe('a row moved from the keyboard keeps the focus', { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))

	const mountTable = () =>
		mount(ATable, {
			props: {
				rows: [{ name: 'a' }, { name: 'b' }, { name: 'c' }],
				columns,
				config: {
					view: 'list',
					rowActions: { enabled: true, forceDropdown: false, actions: { moveUp: true, moveDown: true } },
				},
			},
			attachTo: document.body,
			global: { components: { ACell } },
		})

	it.each([
		['Move Up', 'c', ['c', 'a', 'b']],
		['Move Down', 'a', ['b', 'c', 'a']],
	])('on its %s button, so pressing it again moves the same row again', async (label, name, order) => {
		const wrapper = mountTable()
		const buttonOf = (row: string) =>
			wrapper
				.findAll('tr.atable-row')
				.find(tableRow => tableRow.text().includes(row))!
				.find<HTMLButtonElement>(`button[aria-label="${label}"]`).element
		const button = buttonOf(name)
		button.focus()

		button.click()
		await nextTick()
		await nextTick()
		expect(document.activeElement).toBe(button)

		;(document.activeElement as HTMLElement).click()
		await nextTick()
		expect(wrapper.vm.store.rows.map((row: TableRow) => row.name)).toEqual(order)
		wrapper.unmount()
	})
})

describe('text typed in a cell reaches only its own row', { tags: ['component'] }, () => {
	beforeEach(() => {
		setActivePinia(createPinia())
		vi.useFakeTimers()
	})
	afterEach(() => vi.useRealTimers())

	const mountTable = () =>
		mount(ATable, {
			props: {
				rows: [
					{ id: '1', name: 'a', note: '1' },
					{ id: '2', name: 'b', note: '2' },
					{ id: '3', name: 'c', note: '3' },
				],
				columns: [
					{ name: 'name', label: 'Name' },
					{ name: 'note', label: 'Note', edit: true },
				],
				config: { view: 'list' },
				identityField: 'id',
			},
			attachTo: document.body,
			global: { components: { ACell } },
		})

	/** Type into a row's Note cell, without the pause after which the cell writes what was typed. */
	const typeNote = async (wrapper: ReturnType<typeof mountTable>, rowIndex: number, text: string) => {
		const cell = wrapper.find<HTMLTableCellElement>(`td[data-rowindex="${rowIndex}"][data-colindex="1"]`)
		await cell.trigger('focus')
		cell.element.textContent = text
		await cell.trigger('input')
	}
	const afterPause = async () => {
		await vi.advanceTimersByTimeAsync(400)
		await nextTick()
	}
	const notes = (wrapper: ReturnType<typeof mountTable>) =>
		wrapper.vm.store.rows.map((row: TableRow) => `${row.name}:${row.note}`)

	it('is dropped with the row when the row is deleted before the cell writes it', async () => {
		const wrapper = mountTable()
		await typeNote(wrapper, 1, '99')
		wrapper.vm.store.deleteRow(1)
		await nextTick()
		await afterPause()

		expect(notes(wrapper)).toEqual(['a:1', 'c:3'])
		wrapper.unmount()
	})

	it('stays with its row when Move Up runs, the cursor still in the cell, before the cell writes it', async () => {
		const wrapper = mountTable()
		const cell = wrapper.find<HTMLTableCellElement>('td[data-rowindex="1"][data-colindex="1"]')
		cell.element.focus()
		await typeNote(wrapper, 1, '99')
		wrapper.findAllComponents({ name: 'ARow' })[1].vm.$emit('row:action', 'moveUp', 1)
		await nextTick()
		await afterPause()

		expect(notes(wrapper)).toEqual(['b:99', 'a:1', 'c:3'])
		wrapper.unmount()
	})

	it('is written when the next page is shown before the cell writes it', async () => {
		const wrapper = mountTable()
		await wrapper.setProps({ config: { view: 'list', pageSize: 2 } })
		await typeNote(wrapper, 1, '99')
		void wrapper.vm.pagination.next()
		await nextTick()
		await nextTick()
		expect(wrapper.find('td[data-rowindex="1"]').exists()).toBe(false)
		await afterPause()

		expect(notes(wrapper)).toEqual(['a:1', 'b:99', 'c:3'])
		wrapper.unmount()
	})

	it('adds no row when the last row is deleted before the cell writes it', async () => {
		const wrapper = mountTable()
		await typeNote(wrapper, 2, '99')
		wrapper.vm.store.deleteRow(2)
		await nextTick()
		await afterPause()

		expect(notes(wrapper)).toEqual(['a:1', 'b:2'])
		wrapper.unmount()
	})

	it('is dropped when the app hands the rows back without the row', async () => {
		const wrapper = mountTable()
		await typeNote(wrapper, 1, '99')
		await wrapper.setProps({
			rows: [
				{ id: '1', name: 'a', note: '1' },
				{ id: '3', name: 'c', note: '3' },
			],
		})
		await afterPause()

		expect(notes(wrapper)).toEqual(['a:1', 'c:3'])
		wrapper.unmount()
	})

	it('follows the row when the app hands the rows back in another order', async () => {
		const wrapper = mountTable()
		await typeNote(wrapper, 1, '99')
		await wrapper.setProps({
			rows: [
				{ id: '2', name: 'b', note: '2' },
				{ id: '3', name: 'c', note: '3' },
				{ id: '1', name: 'a', note: '1' },
			],
		})
		await afterPause()

		expect(notes(wrapper)).toEqual(['b:99', 'c:3', 'a:1'])
		wrapper.unmount()
	})

	it("is kept, with the cursor, when a new row's first save comes back with every row in its place", async () => {
		const wrapper = mountTable()
		wrapper.vm.store.addRow({ name: 'new', note: '5' }, 'end')
		await nextTick()
		const cell = wrapper.find<HTMLTableCellElement>('td[data-rowindex="3"][data-colindex="1"]')
		cell.element.focus()
		await typeNote(wrapper, 3, '12')
		await wrapper.setProps({ rows: [...wrapper.vm.store.rows.slice(0, 3), { id: '4', name: 'new', note: '5' }] })
		await afterPause()

		expect(notes(wrapper)).toEqual(['a:1', 'b:2', 'c:3', 'new:12'])
		expect(document.activeElement).toBe(cell.element)
		wrapper.unmount()
	})

	it("reaches no other row when a new row's first save hands the new row back first", async () => {
		const wrapper = mountTable()
		wrapper.vm.store.addRow({ name: 'new', note: '5' }, 'end')
		await nextTick()
		await typeNote(wrapper, 3, '12')
		await wrapper.setProps({
			rows: [
				{ id: '4', name: 'new', note: '5' },
				{ id: '1', name: 'a', note: '1' },
				{ id: '2', name: 'b', note: '2' },
				{ id: '3', name: 'c', note: '3' },
			],
		})
		await afterPause()

		expect(notes(wrapper)).toEqual(['new:5', 'a:1', 'b:2', 'c:3'])
		wrapper.unmount()
	})
})
