<template>
	<div class="atable-container" style="position: relative" v-on-click-outside="store.closeOverlays">
		<!-- Main table view -->
		<table
			ref="table"
			class="atable"
			:class="{ 'atable--zebra': store.config.zebra }"
			:style="{
				width: store.config.fullWidth ? '100%' : 'auto',
			}">
			<slot name="header" :data="store">
				<ATableHeader :columns="store.columns" :store="store" />
			</slot>
			<tbody>
				<!-- Rows held when the first page fails are an earlier read's, not this one's answer. -->
				<slot v-if="!firstPageFailed" name="body" :data="store">
					<ARow
						v-for="(row, filteredIndex) in visibleRows"
						:key="store.isGanttView ? `${row.originalIndex}-${filteredIndex}` : store.rowKeys[row.originalIndex]"
						:row="row"
						:row-index="row.originalIndex"
						:store="store"
						@row:action="handleRowAction"
						@row:click="handleRowClick">
						<template #content="slotProps">
							<slot name="content" v-bind="slotProps" />
						</template>
						<template v-for="(column, colIndex) in getProcessedColumnsForRow(row)" :key="column.name">
							<component
								:is="column.ganttComponent || 'AGanttCell'"
								v-if="column.isGantt"
								:store="store"
								:columns-count="store.columns.length - pinnedColumnCount"
								:color="row.gantt?.color"
								:start="row.gantt?.startIndex"
								:end="row.gantt?.endIndex"
								:colspan="column.colspan"
								:pinned="column.pinned"
								:row-index="row.originalIndex"
								:col-index="column.originalIndex ?? colIndex"
								:style="{
									textAlign: column?.align || 'center',
									minWidth: column?.width || '40ch',
									width: store.config.fullWidth ? 'auto' : null,
								}"
								@connection:create="handleConnectionCreate" />
							<!-- ACell draws a column's own cell component inside the cell, handing it the cell's value and the column's props. -->
							<ACell
								v-else
								:store="store"
								:pinned="column.pinned"
								:row-index="row.originalIndex"
								:col-index="colIndex"
								:style="{
									textAlign: column?.align || 'center',
									width: store.config.fullWidth ? 'auto' : null,
								}"
								spellcheck="false" />
						</template>
					</ARow>
				</slot>
				<slot v-if="showEmptyRow" name="empty" :data="store" :filtered="emptyIsFiltered" :add="addFirstRow">
					<ATableEmptyRow
						:colspan="store.columnCount"
						:addable="store.config.addable"
						:filtered="emptyIsFiltered"
						@add="addFirstRow" />
				</slot>
			</tbody>
			<!-- Its own tbody, so the row keys that jump to the first or last row (Ctrl+Up/Down) stay on the data rows. -->
			<tbody v-if="showAddRow" class="atable-add-body">
				<slot name="add" :data="store" :add="addFirstRow">
					<ATableAddRow :colspan="store.columnCount" @add="addFirstRow" />
				</slot>
			</tbody>

			<slot name="footer" :data="store" :page="pagination">
				<ATablePaginationFooter
					:column-count="store.columnCount"
					:show-footer="showFooter"
					:has-more="hasMore"
					:has-prev="hasPrev"
					:has-next="hasNext"
					:has-local-next="hasLocalNext"
					:has-ever-had-more="hasEverHadMore"
					:loaded-count="loadedCount"
					:loading="paginationLoading"
					:next="paginationNext"
					:prev="paginationPrev"
					:error-message="paginationError?.message"
					:first-page-failed="firstPageFailed"
					:retry="paginationRetry" />
			</slot>
		</table>

		<!-- Sibling of the table so later rows cannot paint over the picker. -->
		<slot name="modal" :data="store">
			<ATableModal v-show="store.modal.visible" :store="store">
				<template #default>
					<component
						:is="store.modal.component"
						:key="pickerOpening"
						:col-index="store.modal.colIndex"
						:row-index="store.modal.rowIndex"
						:store="store"
						v-bind="store.modal.componentProps" />
				</template>
			</ATableModal>
		</slot>

		<!-- Connection overlay for gantt connections -->
		<AGanttConnection
			v-if="store.isGanttView && store.isDependencyGraphEnabled"
			:store="store"
			@connection:delete="handleConnectionDelete" />
	</div>
</template>

<script setup lang="ts">
import { vOnClickOutside } from '@vueuse/components'
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'

import ACell from './ACell.vue'
import AGanttConnection from './AGanttConnection.vue'
import ARow from './ARow.vue'
import ATableAddRow from './ATableAddRow.vue'
import ATableEmptyRow from './ATableEmptyRow.vue'
import ATableHeader from './ATableHeader.vue'
import ATableModal from './ATableModal.vue'
import ATablePaginationFooter from './ATablePaginationFooter.vue'
import { useTablePagination } from '../composables/table-pagination'
import { createTableStore } from '../stores/table'
import type { ColumnSchema, GetRecordsOptions, GetRecordsResult } from '@stonecrop/schema'

import { schemaToColumns } from '../schemaToColumns'
import type {
	ConnectionEvent,
	ConnectionPath,
	GanttDragEvent,
	RowActionType,
	RowAddEvent,
	RowClickEvent,
	RowDeleteEvent,
	RowDuplicateEvent,
	RowInsertEvent,
	RowMoveEvent,
	TableColumn,
	TableConfig,
	TableRow,
	TableStore,
} from '../types'

const rows = defineModel<TableRow[]>('rows', { required: true })
// TODO: convert columns from defineModel to a regular prop
const columns = defineModel<TableColumn[]>('columns')

type LinkResolverFn = (doctype: string, id: string) => Promise<string | undefined>

const {
	id = '',
	config = new Object(),
	schema = [],
	linkResolver = undefined,
	getRecords = undefined,
	sourceKey = undefined,
	identityField = undefined,
} = defineProps<{
	id?: string
	config?: TableConfig
	schema?: ColumnSchema[]
	linkResolver?: LinkResolverFn
	getRecords?: (options?: GetRecordsOptions) => Promise<GetRecordsResult>
	sourceKey?: string
	identityField?: string
}>()

const emit = defineEmits<{
	cellUpdate: [{ colIndex: number; rowIndex: number; newValue: any; oldValue: any }]
	'gantt:drag': [event: GanttDragEvent]
	'connection:event': [event: ConnectionEvent]
	'columns:update': [columns: TableColumn[]]
	'row:add': [event: RowAddEvent]
	'row:click': [event: RowClickEvent]
	'row:delete': [event: RowDeleteEvent]
	'row:duplicate': [event: RowDuplicateEvent]
	'row:add-child': [event: RowInsertEvent]
	'row:add-sibling': [event: RowInsertEvent]
	'row:insert-above': [event: RowInsertEvent]
	'row:insert-below': [event: RowInsertEvent]
	'row:move': [event: RowMoveEvent]
	'row:open': [event: RowClickEvent]
}>()

const tableRef = useTemplateRef<HTMLTableElement>('table')
// Whether the host hands over the columns, or the table draws them from the schema. Settled here: a
// resize writes the columns back to the model even when the host handed none over.
const columnsFromHost = Boolean(columns.value?.length)
const resolvedColumns = columnsFromHost ? columns.value! : schemaToColumns(schema ?? [])
const injectedLinkResolver = inject<LinkResolverFn | null>('aformLinkResolver', null)
const store: TableStore = createTableStore({
	columns: resolvedColumns,
	// A copy, as the watcher below takes: the host's list changes only through `update:rows`.
	rows: [...rows.value],
	id,
	config,
	identityField,
	linkResolver: linkResolver ?? injectedLinkResolver,
})
watch(
	() => identityField,
	field => {
		store.identityField = field
	},
	// Before the rows watcher, so rows handed in with a new identity field are matched by it.
	{ flush: 'sync' }
)

// A picker is built each time one is opened and kept while it stays open on its row, through a renumber and a second
// click on its cell, so what it holds stays with its row.
const pickerOpening = ref(0)
watch(
	() => store.modal,
	(opened, before) => {
		const sameCell = before?.visible && before.rowIndex === opened.rowIndex && before.colIndex === opened.colIndex
		if (!sameCell) pickerOpening.value++
	}
)

const pagination = useTablePagination({
	rows: () => store.filteredRows,
	pageSize: () => store.config.pageSize,
	getRecords,
	sourceKey: () => sourceKey,
	heldCount: () => store.rows.length,
})

const {
	visibleRows,
	showFooter,
	hasMore,
	hasPrev,
	hasNext,
	hasLocalNext,
	hasEverHadMore,
	loadedCount,
	loading: paginationLoading,
	next: paginationNext,
	prev: paginationPrev,
	error: paginationError,
	firstPageFailed,
	retry: paginationRetry,
} = pagination

// A row's cell can be redrawn, or moved, with or without its row number changing, so the open picker is placed again
// whenever the rows shown change: below its own row's cell, with that cell's current bounds. Only this table's own rows
// are searched, as a row's panel can hold another table. A picker whose row isn't drawn stays where it was, and so does
// one whose row is hidden under a collapsed row, as its cell then measures zero.
watch(
	visibleRows,
	() => {
		const { visible, rowIndex, colIndex } = store.modal
		if (!visible || rowIndex === undefined) return
		const cell = tableRef.value?.querySelector<HTMLTableCellElement>(
			`:scope > tbody > tr > td[data-rowindex="${rowIndex}"][data-colindex="${colIndex}"]`
		)
		if (!cell) return
		const { left, bottom, width, height } = cell.getBoundingClientRect()
		store.modal.cell = cell
		if (height) Object.assign(store.modal, { left, bottom, width, height })
	},
	{ flush: 'post' }
)

// Loading belongs to ATableLoading and a failed first page to the footer; the empty row speaks only
// once a read has answered with nothing to show.
const showEmptyRow = computed(
	() => !paginationLoading.value && !firstPageFailed.value && visibleRows.value.length === 0
)
// Rows are held but the filters hide them all — a different message from a truly empty list.
const emptyIsFiltered = computed(() => store.rows.length > 0)
// Once the table has rows, the empty row's Add row goes with it; a table that can take new rows
// keeps offering one below its rows. It waits for the last page, where a row added at the end
// lands, and steps aside while filters are set, since a blank row would likely be hidden by them.
// A sort doesn't hide it: clicking it keeps the shown order and clears the sort (see addFirstRow).
const showAddRow = computed(
	() =>
		Boolean(store.config.addable) &&
		!paginationLoading.value &&
		!firstPageFailed.value &&
		visibleRows.value.length > 0 &&
		!hasNext.value &&
		Object.keys(store.filterState).length === 0
)

store.$onAction(({ name, store: storeInstance, args, after }) => {
	if (name === 'setCellData' || name === 'setCellText') {
		const [colIndex, rowIndex, newValue] = args
		const oldValue = storeInstance.getCellData(colIndex, rowIndex)
		after(() => {
			// Update rows model to trigger update:rows event
			rows.value = [...store.rows]
			emit('cellUpdate', { colIndex, rowIndex, newValue, oldValue })
		})
	} else if (name === 'updateGanttBar') {
		const [event] = args
		let shouldEmit = false
		if (event.type === 'resize') {
			shouldEmit = event.oldColspan !== event.newColspan
		} else if (event.type === 'bar') {
			shouldEmit = event.oldStart !== event.newStart || event.oldEnd !== event.newEnd
		}

		if (shouldEmit) {
			after(() => {
				emit('gantt:drag', event)
			})
		}
	} else if (name === 'resizeColumn') {
		after(() => {
			// Update columns model
			columns.value = [...store.columns]
			emit('columns:update', [...store.columns])
		})
	}
})

// Watch for external changes to rows and sync to store
watch(
	() => rows.value,
	newRows => {
		// Only update if the rows have actually changed (avoid infinite loops)
		if (JSON.stringify(newRows) !== JSON.stringify(store.rows)) {
			store.updateRows([...newRows])
		}
	},
	{ deep: true }
)

// Watch for changes to columns and sync to store
watch(
	columns,
	newColumns => {
		// The model is optional, so it can be absent — there is nothing to sync from, and the store
		// keeps the columns it resolved from the schema.
		if (!newColumns) return
		// Only update if the columns have actually changed (avoid infinite loops)
		if (JSON.stringify(newColumns) !== JSON.stringify(store.columns)) {
			store.columns = [...newColumns]
			emit('columns:update', [...newColumns])
		}
	},
	{ deep: true }
)

// The host can change the table's config while it is shown: a form that turns read-only takes away
// `addable`. The store follows, so the table never keeps the config it mounted with.
watch(
	() => config,
	newConfig => {
		store.config = newConfig
	}
)

// The host can change the schema while it is shown: a form that turns read-only takes away each
// column's `edit`. Columns the host hands over through the `columns` model are the host's to change.
watch(
	() => schema,
	(newSchema, oldSchema) => {
		if (columnsFromHost) return
		syncSchemaColumns(schemaToColumns(newSchema ?? []), schemaToColumns(oldSchema ?? []))
	}
)

// Cells read their column from the store, so new columns could simply replace the old. Columns that
// keep their place are updated where they are instead: AForm hands over a new schema on every render,
// and replacing every column would redraw every cell each time. A width the user has dragged is kept
// unless the schema's own width changed.
const syncSchemaColumns = (next: TableColumn[], previous: TableColumn[]) => {
	const current = store.columns
	for (const column of next) {
		const before = previous.find(prior => prior.name === column.name)
		const shown = current.find(held => held.name === column.name)
		if (before && shown && before.width === column.width) column.width = shown.width
	}

	const sameColumns =
		current.length === next.length && next.every((column, index) => column.name === current[index].name)
	if (!sameColumns) {
		store.columns = next
		return
	}

	next.forEach((column, index) => {
		const held = current[index] as Record<string, unknown>
		for (const key of Object.keys(held)) {
			if (!(key in column)) delete held[key]
		}
		Object.assign(held, column)
	})
}

// Pinned cells stick only once they are given their offset from the left edge. The store's columns
// decide what is pinned, whether they came from the `columns` model or from the schema, as a form's
// table does (#595).
// Every row drawn after the first — a line added, a table that mounts empty, the next page, a sort or
// a filter redrawing the rows — needs its pinned cells placed too. Tree views also watch inside the
// rows to catch rows expanding.
let rowsObserver: MutationObserver | undefined
onMounted(() => {
	if (store.hasPinnedColumns) assignStickyCellWidths()

	const target = store.isTreeView ? tableRef.value : tableRef.value?.tBodies[0]
	if (target) {
		rowsObserver = new MutationObserver(() => {
			if (store.hasPinnedColumns) assignStickyCellWidths()
		})
		rowsObserver.observe(target, { childList: true, subtree: store.isTreeView })
	}
})
onBeforeUnmount(() => rowsObserver?.disconnect())

// A column can be pinned after the table is shown.
watch(
	() => store.columns.map(column => Boolean(column.pinned)).join(),
	() => {
		if (store.hasPinnedColumns) void nextTick(assignStickyCellWidths)
	}
)

const pinnedColumnCount = computed(() => {
	return store.columns.filter(column => column.pinned).length
})

const assignStickyCellWidths = () => {
	const table = tableRef.value
	if (!table) return

	// Every width is read before any style is written. Reading a width right after writing an offset makes
	// the browser lay out the whole table again, once per row, which freezes a sort or filter of a few
	// hundred rows.

	// set header cell width to match sticky cells' width
	const headerRow = table.rows[0]
	// The first data row, not the table's second row: that may be the filters row or the empty-state row,
	// whose one cell spans the whole table. With no data row yet, the header keeps its own widths.
	const firstDataRow = table.querySelector<HTMLTableRowElement>('tbody tr.atable-row')
	const headerWidths: [HTMLTableCellElement, number][] = []
	for (const [index, headerCell] of Array.from(headerRow?.cells ?? []).entries()) {
		const rowCell = firstDataRow?.cells[index]
		if (rowCell) headerWidths.push([headerCell, rowCell.offsetWidth])
	}

	// pin cells in row that are sticky
	const pinnedRows: { cell: HTMLTableCellElement; left: number }[][] = []
	for (const row of table.rows) {
		let totalWidth = 0
		const pinnedCells: { cell: HTMLTableCellElement; left: number }[] = []
		for (const cell of row.cells) {
			if (cell.classList.contains('sticky-column') || cell.classList.contains('sticky-index')) {
				pinnedCells.push({ cell, left: totalWidth })
				totalWidth += cell.offsetWidth
			}
		}
		if (pinnedCells.length > 0) pinnedRows.push(pinnedCells)
	}

	for (const [headerCell, width] of headerWidths) {
		headerCell.style.width = `${width}px`
	}
	for (const pinnedCells of pinnedRows) {
		for (const { cell, left } of pinnedCells) {
			cell.style.left = `${left}px`
		}
		pinnedCells[pinnedCells.length - 1].cell.classList.add('sticky-column-edge')
	}
}

window.addEventListener('keydown', (event: KeyboardEvent) => {
	if (event.key === 'Escape') {
		if (store.modal.visible) {
			store.modal.visible = false

			const $parent = store.modal.parent
			if ($parent) {
				void nextTick().then(() => {
					return $parent.focus()
				})
			}
		}
	}
})

const getProcessedColumnsForRow = (row: TableRow) => {
	if (!row.gantt || pinnedColumnCount.value === 0) {
		return store.columns
	}

	// For Gantt views, first add the pinned columns
	const result: TableColumn[] = []
	for (let i = 0; i < pinnedColumnCount.value; i++) {
		const column = { ...store.columns[i] }
		column.originalIndex = i // Preserve original index
		result.push(column)
	}

	// Finally, add the Gantt bar column with either a provided colspan or default to full-width colspan
	result.push({
		...store.columns[pinnedColumnCount.value],
		isGantt: true,
		colspan: row.gantt?.colspan || store.columns.length - pinnedColumnCount.value,
		originalIndex: pinnedColumnCount.value,
		width: 'auto', // TODO: refactor to API that can detect when data exists in a cell. Might have be custom and not generalizable
	})

	return result
}

const handleConnectionCreate = (connection: ConnectionPath) => {
	emit('connection:event', { type: 'create', connection })
}

const handleConnectionDelete = (connection: ConnectionPath) => {
	emit('connection:event', { type: 'delete', connection })
}

/**
 * Handle row click events from ARow components.
 */
const handleRowClick = (rowIndex: number, event: MouseEvent) => {
	const row = store.rows[rowIndex]
	emit('row:click', { row, rowIndex, event })
}

/**
 * Handle row action events from ARow components.
 * Performs the default action and emits the appropriate event.
 */
const addRowAt = (position: 'start' | 'end' | number) => {
	const newIndex = store.addRow({}, position)
	const newRow = store.rows[newIndex]
	rows.value = [...store.rows]
	emit('row:add', { rowIndex: newIndex, row: newRow })
}

/**
 * Add row from the empty-state row or the add row below the rows: the same path as the row
 * action's add, so hosts see one `row:add`.
 */
const addFirstRow = () => {
	// The empty row goes once the first row is in, taking a focused Add row with it: hand focus on to the Add row below.
	const focusInEmptyRow = !!document.activeElement?.closest('.atable-empty-row')
	// A blank row would sort away from Add row (to the top, ascending). Keep the rows in the order shown and
	// clear the sort, so the new row lands at the bottom, next to Add row, and no other row moves (#639).
	// The app gets the rows once, with the new row in, so both reach it as one change (and one Undo step).
	const arrowsBefore = store.connectionPaths
	store.applySortOrder(-1)
	addRowAt('end')
	sendArrowChanges(arrowsBefore)
	// On a full last page the new row starts a page of its own; follow it there, so it shows and
	// Add row stays below it. Add row only shows on the last page, so one step is enough. Step now,
	// before the next render: waiting would drop Add row for a render and lose its keyboard focus.
	if (hasLocalNext.value) {
		void paginationNext()
	}
	if (focusInEmptyRow) {
		void nextTick(() => tableRef.value?.querySelector<HTMLElement>('.atable-add-body button')?.focus())
	}
}

// Actions that place a row: on a sorted table they act in the order shown, so the shown order
// becomes the rows' own order first (#601), on tree and Gantt tables too (#620).
const placingActions = new Set<RowActionType>([
	'add',
	'addChild',
	'addSibling',
	'insertAbove',
	'insertBelow',
	'moveUp',
	'moveDown',
])

// The browser takes the focus off a button that is moved on the page, so give it back once the row is in its new place.
// Only a row action's button: focusing a cell again makes it take the text typed so far as already written.
const keepFocusThroughMove = () => {
	const focused = document.activeElement
	if (!(focused instanceof HTMLElement) || !focused.closest('.atable-row-actions')) return
	if (!tableRef.value?.contains(focused)) return
	void nextTick(() => {
		if (focused.isConnected && document.activeElement === document.body) focused.focus()
	})
}

const handleRowAction = (actionType: RowActionType, rowIndex: number, event?: MouseEvent) => {
	// Move Up/Down with no row shown next to it in that direction moves nothing: leave the rows and
	// the sort alone, rather than taking the shown order for a move that never happens.
	if (
		(actionType === 'moveUp' || actionType === 'moveDown') &&
		store.shownNeighbour(rowIndex, actionType === 'moveUp' ? -1 : 1) < 0
	) {
		return
	}
	let reordered = false
	const arrowsBefore = store.connectionPaths
	if (placingActions.has(actionType) && store.sortState.column !== null) {
		// The app gets the rows once, after the action below, so the reorder and the action reach
		// it as one change (and one Undo step).
		rowIndex = store.applySortOrder(rowIndex)
		reordered = true
	}
	switch (actionType) {
		case 'add': {
			// Add a new row after the current row
			addRowAt(rowIndex + 1)
			break
		}
		case 'delete': {
			const deletedRow = store.deleteRow(rowIndex)
			if (deletedRow) {
				rows.value = [...store.rows]
				emit('row:delete', { rowIndex, row: deletedRow })
			}
			break
		}
		case 'duplicate': {
			const newIndex = store.duplicateRow(rowIndex)
			if (newIndex >= 0) {
				const newRow = store.rows[newIndex]
				rows.value = [...store.rows]
				emit('row:duplicate', { sourceIndex: rowIndex, newIndex, row: newRow })
			}
			break
		}
		case 'addChild': {
			const newIndex = store.addChildRow(rowIndex)
			rows.value = [...store.rows]
			emit('row:add-child', { targetIndex: rowIndex, newIndex, row: store.rows[newIndex] })
			break
		}
		case 'addSibling': {
			const newIndex = store.addSiblingRow(rowIndex)
			rows.value = [...store.rows]
			emit('row:add-sibling', { targetIndex: rowIndex, newIndex, row: store.rows[newIndex] })
			break
		}
		case 'insertAbove': {
			const newIndex = store.insertRowAbove(rowIndex)
			const newRow = store.rows[newIndex]
			rows.value = [...store.rows]
			emit('row:insert-above', { targetIndex: rowIndex, newIndex, row: newRow })
			break
		}
		case 'insertBelow': {
			const newIndex = store.insertRowBelow(rowIndex)
			const newRow = store.rows[newIndex]
			rows.value = [...store.rows]
			emit('row:insert-below', { targetIndex: rowIndex, newIndex, row: newRow })
			break
		}
		case 'move': {
			// Move action requires a target index - for now, emit an event
			// The consumer should handle showing a UI for selecting the target
			emit('row:move', { fromIndex: rowIndex, toIndex: -1 })
			break
		}
		case 'moveUp':
		case 'moveDown': {
			// Past the row shown next to it, which a filter may set apart from it in the rows.
			const toIndex = store.shownNeighbour(rowIndex, actionType === 'moveUp' ? -1 : 1)
			const moved = toIndex >= 0 && store.moveRow(rowIndex, toIndex)
			if (moved || reordered) {
				rows.value = [...store.rows]
				keepFocusThroughMove()
			}
			if (moved) emit('row:move', { fromIndex: rowIndex, toIndex })
			break
		}
		case 'open': {
			const row = store.rows[rowIndex]
			emit('row:open', { row, rowIndex, event })
			break
		}
	}
	sendArrowChanges(arrowsBefore)
}

const isSameArrow = (a: ConnectionPath, b: ConnectionPath) =>
	a.id === b.id && a.style === b.style && a.label === b.label

/**
 * An action that shifts rows renumbers the bars an arrow joins, and so the arrow's id; deleting a row takes its
 * arrows with it. Tell an app that keeps the arrows it hears about, once it has the rows they name, so a later
 * delete names an arrow it has. Every old arrow goes first, as one arrow's new id can be another's old one.
 */
const sendArrowChanges = (before: ConnectionPath[]) => {
	const after = store.connectionPaths
	if (after === before) return
	const gone = before.filter(arrow => !after.some(kept => isSameArrow(arrow, kept)))
	const added = after.filter(arrow => !before.some(held => isSameArrow(arrow, held)))
	gone.forEach(handleConnectionDelete)
	added.forEach(handleConnectionCreate)
}

defineExpose({
	store,
	pagination,
	createConnection: store.createConnection,
	deleteConnection: store.deleteConnection,
	getConnectionsForBar: store.getConnectionsForBar,
	getHandlesForBar: store.getHandlesForBar,
	// Row action methods
	addRow: store.addRow,
	addChildRow: store.addChildRow,
	addSiblingRow: store.addSiblingRow,
	deleteRow: store.deleteRow,
	duplicateRow: store.duplicateRow,
	insertRowAbove: store.insertRowAbove,
	insertRowBelow: store.insertRowBelow,
	moveRow: store.moveRow,
})
</script>

<style>
.atable-container {
	position: relative;
}

/* Pinned cells sit just above the table's own layers (Gantt bars and connections reach 15) and
   below dropdown lists (100), so a list opened in a row or expanded panel, or above the table,
   is drawn over the pinned cells of the rows it crosses (#576). */
.sticky-index {
	position: sticky;
	left: 0px;
	z-index: 20;
	order: 0;
}

.sticky-column,
th.sticky-column,
td.sticky-column,
th.sticky-index,
td.sticky-index {
	position: sticky;
	z-index: 20;
	order: 0;
	background: inherit;
}

.sticky-column-edge,
.atable th.sticky-column-edge {
	border-right: 1px solid var(--sc-row-border-color);
}
</style>

<style scoped>
.atable {
	position: relative;
	background: var(--sc-cell-background);
	font-family: var(--sc-atable-font-family);
	-webkit-font-smoothing: antialiased;
	-moz-osx-font-smoothing: grayscale;
	font-size: var(--sc-table-font-size);
	border-collapse: collapse;
	box-sizing: border-box;
	table-layout: auto;
	width: auto;
	/* Clip sideways only: a dropdown opened in a row's cell or expanded panel near the table's
	   bottom edge runs past it, and must show in full (#522). */
	overflow-x: clip;
	overflow-y: visible;
	height: 1px;
	/* border-left:4px solid var(--sc-form-border); */
}
.atable th {
	border-width: 0px;
	border-style: solid;
	border-radius: 0px;
	padding-left: 0.5ch;
	padding-right: 0.5ch;
	padding-top: var(--sc-atable-row-padding);
	padding-bottom: var(--sc-atable-row-padding);
	color: var(--sc-gray-60);
	height: var(--sc-atable-row-height);
	font-weight: 300;
	letter-spacing: 0.05rem;
	order: 1;
	box-sizing: border-box;
}
.atable th:focus {
	outline: none;
}
</style>
