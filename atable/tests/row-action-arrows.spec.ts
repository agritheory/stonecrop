import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { nextTick, ref, shallowRef } from 'vue'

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
import { ganttBarId, ganttHandleId } from '../src/stores/table'
import type { ConnectionEvent, ConnectionHandle, ConnectionPath, RowActionType, TableRow } from '../src/types'

// What an app keeps from `connection:event`: the arrows it was told of, by id.
const appArrows = (events: ConnectionEvent[]) => {
	const arrows = new Map<string, ConnectionPath>()
	for (const { type, connection } of events) {
		if (type === 'create') arrows.set(connection.id, connection)
		else arrows.delete(connection.id)
	}
	return arrows
}

describe("row actions leave the app's arrows the same as the table's", { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))

	const mountTable = () => {
		const wrapper = mount(ATable, {
			props: {
				rows: ['Widget A', 'Widget B', 'Widget C'].map((task, index) => ({
					task,
					gantt: { startIndex: index + 1, endIndex: index + 2, color: '#cccccc' },
				})),
				'onUpdate:rows': (next: TableRow[]) => wrapper.setProps({ rows: next }),
				columns: [{ name: 'task', label: 'Task' }],
				config: { view: 'gantt', rowActions: { enabled: true } },
			},
		})
		return wrapper
	}
	type Wrapper = ReturnType<typeof mountTable>

	const rowIndexOf = (wrapper: Wrapper, task: string) =>
		wrapper.vm.store.rows.findIndex((row: TableRow) => row.task === task)

	// An arrow drawn from one row's bar to another's, as a drag makes it and the table announces it.
	const draw = (wrapper: Wrapper, from: string, to: string) => {
		const handle = (rowIndex: number, side: 'left' | 'right') => {
			const barId = ganttBarId(rowIndex, 1)
			const info = {
				id: ganttHandleId(barId, side),
				rowIndex,
				colIndex: 1,
				side,
				position: { x: shallowRef(0), y: shallowRef(0) },
				visible: ref(true),
				barId,
			} satisfies ConnectionHandle
			wrapper.vm.store.registerConnectionHandle(info)
			return info.id
		}
		const connection = wrapper.vm.store.createConnection(
			handle(rowIndexOf(wrapper, from), 'right'),
			handle(rowIndexOf(wrapper, to), 'left')
		)
		wrapper.vm.$emit('connection:event', { type: 'create', connection })
		return connection
	}

	const act = async (wrapper: Wrapper, task: string, action: RowActionType) => {
		const rows: TableRow[] = wrapper.vm.store.rows
		const row = wrapper.findAllComponents(ARow).find(r => rows[r.props('rowIndex')].task === task)!
		row.vm.$emit('row:action', action, row.props('rowIndex'))
		await nextTick()
	}

	const told = (wrapper: Wrapper) =>
		(wrapper.emitted('connection:event') ?? []).map(([event]) => event as ConnectionEvent)

	const actions: Array<[RowActionType, string]> = [
		['insertAbove', 'Widget A'],
		['insertBelow', 'Widget A'],
		['add', 'Widget A'],
		['duplicate', 'Widget A'],
		['delete', 'Widget B'],
		['delete', 'Widget C'],
		['moveDown', 'Widget A'],
		['moveUp', 'Widget C'],
	]

	const tableArrows = (wrapper: Wrapper) =>
		new Map(wrapper.vm.store.connectionPaths.map((c: ConnectionPath) => [c.id, c]))

	it.each(actions)('after %s on %s from the row menu', async (action, task) => {
		const wrapper = mountTable()
		draw(wrapper, 'Widget A', 'Widget C')

		await act(wrapper, task, action)

		expect(appArrows(told(wrapper))).toEqual(tableArrows(wrapper))
	})

	// The store's row methods, as an app calls them from a slot or its own row action handler.
	const storeMethods: Array<[string, (store: Wrapper['vm']['store']) => unknown]> = [
		['insertRowAbove', store => store.insertRowAbove(0)],
		['insertRowBelow', store => store.insertRowBelow(0)],
		['addRow', store => store.addRow({}, 0)],
		['duplicateRow', store => store.duplicateRow(0)],
		['deleteRow', store => store.deleteRow(1)],
		['deleteRow on a row an arrow joins', store => store.deleteRow(2)],
		['moveRow', store => store.moveRow(0, 1)],
	]

	it.each(storeMethods)("after the app calls the store's %s", async (_name, call) => {
		const wrapper = mountTable()
		draw(wrapper, 'Widget A', 'Widget C')

		call(wrapper.vm.store)
		await nextTick()

		expect(appArrows(told(wrapper))).toEqual(tableArrows(wrapper))
	})
})
