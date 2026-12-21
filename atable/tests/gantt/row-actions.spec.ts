import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { nextTick, unref } from 'vue'

import AGanttCell from '../../src/components/AGanttCell.vue'
import ARow from '../../src/components/ARow.vue'
import ATable from '../../src/components/ATable.vue'
import type { ConnectionPath, RowActionType, TableColumn, TableConfig, TableRow } from '../../src/types'

// #652: on a Gantt table, each row keeps its own bar, and each arrow the bars it joins, through every row action.
describe('row actions on a Gantt table', { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))

	const columns: TableColumn[] = [
		{ name: 'item', label: 'Item', pinned: true },
		...Array.from({ length: 10 }, (_, i) => ({ name: `day${i}`, label: String(i) })),
	]

	const widgets = (): TableRow[] => [
		{ item: 'Widget A', gantt: { startIndex: 0, endIndex: 2, color: '#ff0000' } },
		{ item: 'Widget B', gantt: { startIndex: 3, endIndex: 5, color: '#00ff00' } },
		{ item: 'Widget C', gantt: { startIndex: 6, endIndex: 9, color: '#0000ff' } },
	]

	// Each bar as drawn: where it starts, how wide it is and its colour.
	const barA = '0% 20% rgb(255, 0, 0)'
	const barB = '30% 20% rgb(0, 255, 0)'
	const barC = '60% 30% rgb(0, 0, 255)'

	const mountTable = (rows = widgets(), config: TableConfig = { view: 'gantt' }) => {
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
		return wrapper
	}
	type Table = ReturnType<typeof mountTable>

	const act = async (wrapper: Table, item: string, action: RowActionType) => {
		const rows: TableRow[] = wrapper.vm.store.rows
		const row = wrapper.findAllComponents(ARow).find(r => rows[r.props('rowIndex')].item === item)!
		row.vm.$emit('row:action', action, row.props('rowIndex'))
		await nextTick()
	}

	// Each row shown, as its name and the bar drawn on it.
	const drawn = (wrapper: Table) =>
		wrapper.findAllComponents(ARow).map(row => {
			const bar = row.find<HTMLElement>('.gantt-bar')
			const { left, width, backgroundColor } = bar.exists() ? bar.element.style : {}
			return [
				wrapper.vm.store.rows[row.props('rowIndex')].item ?? '',
				bar.exists() ? `${left} ${width} ${backgroundColor}` : 'no bar',
			]
		})

	const arrow = (fromRow: number, toRow: number): ConnectionPath => ({
		id: `connection-gantt-bar-row-${fromRow}-col-1-connection-right-gantt-bar-row-${toRow}-col-1-connection-left`,
		from: { barId: `gantt-bar-row-${fromRow}-col-1`, side: 'right' },
		to: { barId: `gantt-bar-row-${toRow}-col-1`, side: 'left' },
	})

	const a = ['Widget A', barA]
	const b = ['Widget B', barB]
	const c = ['Widget C', barC]
	const blank = ['', 'no bar']

	// Each action and the row it is taken on, with an arrow from Widget A to Widget C and where it ends up. Insert Below
	// and Add go on Widget A: on Widget B they only move Widget C into a new cell, so no cell is handed another row's bar.
	const cases: [RowActionType, string, string[][], [number, number]][] = [
		['moveDown', 'Widget B', [a, c, b], [0, 1]],
		['moveUp', 'Widget B', [b, a, c], [1, 2]],
		['insertAbove', 'Widget B', [a, blank, b, c], [0, 3]],
		['insertBelow', 'Widget A', [a, blank, b, c], [0, 3]],
		['add', 'Widget A', [a, blank, b, c], [0, 3]],
		['duplicate', 'Widget B', [a, b, b, c], [0, 3]],
		['delete', 'Widget B', [a, c], [0, 1]],
	]

	it.each(cases)(
		'%s on %s leaves every row its own bar, and the arrow on its bars',
		async (action, item, rows, [from, to]) => {
			const wrapper = mountTable()
			wrapper.vm.store.connectionPaths = [arrow(0, 2)]
			await nextTick()
			expect(drawn(wrapper)).toEqual([a, b, c])

			await act(wrapper, item, action)

			expect(drawn(wrapper)).toEqual(rows)
			expect(wrapper.vm.store.connectionPaths).toEqual([arrow(from, to)])
			expect(wrapper.findAll('.connection-path')).toHaveLength(1)
			expect(wrapper.emitted('connection:event')).toEqual([
				[{ type: 'delete', connection: arrow(0, 2) }],
				[{ type: 'create', connection: arrow(from, to) }],
			])
		}
	)

	it('reports the bars and colours the rows now have to the store', async () => {
		const wrapper = mountTable()

		await act(wrapper, 'Widget B', 'moveDown')

		const bars = wrapper.vm.store.ganttBars as unknown as {
			rowIndex: number
			startIndex: number
			endIndex: number
			color: string
		}[]
		expect(bars.map(bar => [bar.rowIndex, bar.startIndex, bar.endIndex, bar.color])).toEqual([
			[0, 0, 2, '#ff0000'],
			[1, 6, 9, '#0000ff'],
			[2, 3, 5, '#00ff00'],
		])
	})

	it("deletes a deleted row's arrows, and tells the app", async () => {
		const wrapper = mountTable()
		wrapper.vm.store.connectionPaths = [arrow(0, 1), arrow(0, 2)]

		await act(wrapper, 'Widget B', 'delete')

		// Widget C takes Widget B's place: its own arrow follows it, and Widget B's doesn't join it.
		expect(wrapper.vm.store.connectionPaths).toEqual([arrow(0, 1)])
		const kept = new Set([arrow(0, 1).id, arrow(0, 2).id])
		for (const [event] of wrapper.emitted('connection:event') as [{ type: string; connection: ConnectionPath }][]) {
			if (event.type === 'create') kept.add(event.connection.id)
			else kept.delete(event.connection.id)
		}
		expect([...kept]).toEqual([arrow(0, 1).id])
	})

	it('sends no arrow events when an action shifts none of the rows an arrow joins', async () => {
		const wrapper = mountTable()
		wrapper.vm.store.connectionPaths = [arrow(0, 1)]

		await act(wrapper, 'Widget C', 'insertAbove')

		expect(wrapper.vm.store.connectionPaths).toEqual([arrow(0, 1)])
		expect(wrapper.emitted('connection:event')).toBeUndefined()
	})

	it('keeps every row its own bar on a tree with Gantt bars', async () => {
		const wrapper = mountTable(
			widgets().map((row, index) => (index === 0 ? row : Object.assign(row, { parent: 0, indent: 1 }))),
			{ view: 'tree-gantt', defaultTreeExpansion: 'leaf' }
		)

		await act(wrapper, 'Widget B', 'delete')

		expect(drawn(wrapper)).toEqual([a, c])
	})

	it('redraws the bars when the app replaces the rows', async () => {
		const wrapper = mountTable()

		await wrapper.setProps({ rows: widgets().toReversed() })

		expect(drawn(wrapper)).toEqual([c, b, a])
	})

	it('redraws a bar when the app changes only its colour', async () => {
		const wrapper = mountTable()
		const rows = widgets()
		rows[0].gantt!.color = '#0000ff'

		await wrapper.setProps({ rows })

		expect(drawn(wrapper)).toEqual([['Widget A', '0% 20% rgb(0, 0, 255)'], b, c])
	})

	describe('connection handles', () => {
		// jsdom lays nothing out: each element in a bar is placed where the bar's `left` puts it, plus however far the
		// bar has still to slide.
		let stillSliding = 0
		beforeEach(() => {
			stillSliding = 0
			vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
				const bar = this.closest<HTMLElement>('.gantt-bar')
				const left = bar ? parseFloat(bar.style.left) + stillSliding : 0
				return { x: left, y: 0, left, top: 0, right: left, bottom: 0, width: 0, height: 0, toJSON: () => ({}) }
			})
		})
		afterEach(() => {
			vi.restoreAllMocks()
		})

		// Each bar as its left edge, then where the store has its left and right handles.
		const handles = (wrapper: Table) =>
			wrapper.findAll<HTMLElement>('.gantt-bar').map(bar => {
				const rowIndex = Number(bar.attributes('data-rowindex'))
				const handleAt = (side: string) => {
					const handle = wrapper.vm.store.connectionHandles.find(
						(candidate: { rowIndex: number; side: string }) =>
							candidate.rowIndex === rowIndex && candidate.side === side
					)
					return unref(handle.position.x)
				}
				return [parseFloat(bar.element.style.left) + stillSliding, handleAt('left'), handleAt('right')]
			})

		it('measures them again when the cell is handed another bar', async () => {
			const wrapper = mountTable()

			await act(wrapper, 'Widget B', 'moveDown')
			await flushPromises()

			expect(handles(wrapper)).toEqual([
				[0, 0, 0],
				[60, 60, 60],
				[30, 30, 30],
			])
		})

		it('measures them again when the bar finishes sliding', async () => {
			const wrapper = mountTable()
			await act(wrapper, 'Widget B', 'moveDown')

			stillSliding = 5
			wrapper.findAll('.gantt-bar').forEach(bar => bar.element.dispatchEvent(new Event('transitionend')))
			await flushPromises()

			expect(handles(wrapper)).toEqual([
				[5, 5, 5],
				[65, 65, 65],
				[35, 35, 35],
			])
		})
	})
})
