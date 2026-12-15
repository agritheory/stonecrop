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

describe('row actions tell the app of the arrows they move or remove', { tags: ['component'] }, () => {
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

	describe.each(actions)('%s on %s', (action, task) => {
		it("leaves the app's arrows the same as the table's", async () => {
			const wrapper = mountTable()
			draw(wrapper, 'Widget A', 'Widget C')

			await act(wrapper, task, action)

			const table = new Map(wrapper.vm.store.connectionPaths.map((c: ConnectionPath) => [c.id, c]))
			expect(appArrows(told(wrapper))).toEqual(table)
		})
	})

	it('tells the app the arrow it was given is gone when a row it joins is deleted', async () => {
		const wrapper = mountTable()
		const drawn = draw(wrapper, 'Widget A', 'Widget C')

		await act(wrapper, 'Widget C', 'delete')

		expect(told(wrapper).at(-1)).toEqual({ type: 'delete', connection: drawn })
		expect(wrapper.vm.store.connectionPaths).toEqual([])
	})

	it('tells the app of an arrow moved to new places as the old one deleted and a new one created', async () => {
		const wrapper = mountTable()
		const drawn = draw(wrapper, 'Widget A', 'Widget C')

		await act(wrapper, 'Widget A', 'insertAbove')

		const [moved] = wrapper.vm.store.connectionPaths
		expect(told(wrapper).slice(1)).toEqual([
			{ type: 'delete', connection: drawn },
			{ type: 'create', connection: moved },
		])
		expect([moved.from.barId, moved.to.barId]).toEqual([ganttBarId(1, 1), ganttBarId(3, 1)])
	})

	it('tells the app nothing when no arrow moves', async () => {
		const wrapper = mountTable()
		draw(wrapper, 'Widget A', 'Widget B')

		await act(wrapper, 'Widget C', 'insertBelow')

		expect(told(wrapper)).toHaveLength(1)
	})
})
