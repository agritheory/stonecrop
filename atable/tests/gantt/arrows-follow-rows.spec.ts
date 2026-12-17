import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { nextTick } from 'vue'

import AGanttCell from '../../src/components/AGanttCell.vue'
import ARow from '../../src/components/ARow.vue'
import ATable from '../../src/components/ATable.vue'
import { ganttBarId, ganttHandleId } from '../../src/stores/table'
import type { ConnectionEvent, RowActionType, TableColumn, TableConfig, TableRow } from '../../src/types'

// #653: an arrow joins the same two rows through every row action, and goes only when one of them is deleted.
describe('arrows on a Gantt table', { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))

	const columns: TableColumn[] = [
		{ name: 'item', label: 'Item', pinned: true },
		...Array.from({ length: 10 }, (_, i) => ({ name: `day${i}`, label: String(i) })),
	]

	const widgets = (): TableRow[] => [
		{ item: 'Widget A', gantt: { startIndex: 0, endIndex: 2 } },
		{ item: 'Widget B', gantt: { startIndex: 3, endIndex: 5 } },
		{ item: 'Widget C', gantt: { startIndex: 6, endIndex: 9 } },
	]

	const mountTable = async (rows = widgets(), config: TableConfig = { view: 'gantt' }) => {
		const wrapper = mount(ATable, {
			// The table draws a bar with the app's registered component.
			global: { components: { AGanttCell } },
			props: {
				rows,
				'onUpdate:rows': (next: TableRow[]) => wrapper.setProps({ rows: next }),
				columns,
				config,
			},
		})
		await nextTick()
		return wrapper
	}
	type Table = Awaited<ReturnType<typeof mountTable>>

	// Joins the right end of one row's bar to the left end of another's, as dragging between them does.
	const join = async (wrapper: Table, fromRow: number, toRow: number) => {
		const arrow = wrapper.vm.store.createConnection(
			ganttHandleId(ganttBarId(fromRow, 1), 'right'),
			ganttHandleId(ganttBarId(toRow, 1), 'left')
		)
		expect(arrow).not.toBeNull()
		await nextTick()
		return arrow!
	}

	const act = async (wrapper: Table, item: string, action: RowActionType) => {
		const rows: TableRow[] = wrapper.vm.store.rows
		const row = wrapper.findAllComponents(ARow).find(r => rows[r.props('rowIndex')].item === item)!
		row.vm.$emit('row:action', action, row.props('rowIndex'))
		await nextTick()
	}

	// The rows each arrow joins, by name.
	const joined = (wrapper: Table) => {
		const itemOf = (barId: string) =>
			wrapper.vm.store.rows.find((_: TableRow, index: number) => ganttBarId(index, 1) === barId)?.item
		return wrapper.vm.store.connectionPaths.map(({ from, to }) => [itemOf(from.barId), itemOf(to.barId)])
	}
	const drawnArrows = (wrapper: Table) => wrapper.findAll('.connection-path').length

	it.each<[RowActionType, string]>([
		['delete', 'Widget B'],
		['insertAbove', 'Widget A'],
		['insertAbove', 'Widget C'],
		['insertBelow', 'Widget A'],
		['add', 'Widget A'],
		['duplicate', 'Widget A'],
		['moveDown', 'Widget A'],
		['moveUp', 'Widget C'],
	])('%s on %s keeps the arrow from Widget A to Widget C', async (action, item) => {
		const wrapper = await mountTable()
		const before = await join(wrapper, 0, 2)
		expect(drawnArrows(wrapper)).toBe(1)

		await act(wrapper, item, action)

		expect(joined(wrapper)).toEqual([['Widget A', 'Widget C']])
		expect(drawnArrows(wrapper)).toBe(1)
		// An app that keeps the arrows it hears about swaps the old one for the one that names the rows' new places.
		expect(wrapper.emitted('connection:event')).toEqual([
			[{ type: 'delete', connection: before }],
			[{ type: 'create', connection: wrapper.vm.store.connectionPaths[0] }],
		])
	})

	it("deletes a deleted row's arrows only, and tells the app", async () => {
		const wrapper = await mountTable()
		await join(wrapper, 0, 1)
		await join(wrapper, 0, 2)
		const heard = new Set(wrapper.vm.store.connectionPaths.map(({ id }) => id))

		await act(wrapper, 'Widget B', 'delete')

		// Widget C takes Widget B's place, but not its arrow.
		expect(joined(wrapper)).toEqual([['Widget A', 'Widget C']])
		for (const [{ type, connection }] of wrapper.emitted('connection:event') as [ConnectionEvent][]) {
			if (type === 'create') heard.add(connection.id)
			else heard.delete(connection.id)
		}
		expect([...heard]).toEqual(wrapper.vm.store.connectionPaths.map(({ id }) => id))
	})

	it('sends no arrow events when an action shifts neither row an arrow joins', async () => {
		const wrapper = await mountTable()
		await join(wrapper, 0, 1)

		await act(wrapper, 'Widget C', 'delete')

		expect(joined(wrapper)).toEqual([['Widget A', 'Widget B']])
		expect(wrapper.emitted('connection:event')).toBeUndefined()
	})

	it('keeps the arrow on a tree with Gantt bars', async () => {
		const wrapper = await mountTable(
			widgets().map((row, index) => (index === 0 ? row : Object.assign(row, { parent: 0, indent: 1 }))),
			{ view: 'tree-gantt', defaultTreeExpansion: 'leaf' }
		)
		await join(wrapper, 0, 2)

		await act(wrapper, 'Widget B', 'delete')

		expect(joined(wrapper)).toEqual([['Widget A', 'Widget C']])
		expect(drawnArrows(wrapper)).toBe(1)
	})
})
