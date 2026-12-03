<template>
	<thead v-if="columns.length">
		<!-- Header row -->
		<tr ref="headerRow" class="atable-header-row" tabindex="-1">
			<!-- Row actions header cell (before-index position) -->
			<th
				v-if="showRowActionsHeader && rowActionsPosition === 'before-index'"
				class="row-actions-header"
				:class="{ 'sticky-column': rowActionsPosition === 'before-index' }" />
			<th
				v-if="store.zeroColumn"
				id="header-index"
				:class="[
					store.hasPinnedColumns ? 'sticky-index' : '',
					store.isTreeView ? 'tree-index' : '',
					store.config.view === 'list-expansion' ? 'list-expansion-index' : '',
				]"
				class="list-index" />
			<!-- Row actions header cell (after-index position) -->
			<th v-if="showRowActionsHeader && rowActionsPosition === 'after-index'" class="row-actions-header" />
			<th
				v-for="(column, colKey) in columns"
				:key="column.name"
				v-resize-observer="onResize"
				:data-colindex="colKey"
				:tabindex="column.sortable === false ? -1 : 0"
				:style="store.getHeaderCellStyle(column)"
				:class="`${column.pinned ? 'sticky-column' : ''} ${column.sortable === false ? '' : 'cursor-pointer'}`"
				@click="column.sortable !== false ? handleSort(colKey) : undefined"
				@keydown.enter.space.prevent="column.sortable !== false ? handleSort(colKey) : undefined">
				<slot>{{ column.label || String.fromCharCode(colKey + 97).toUpperCase() }}</slot>
				<span v-if="column.sortable !== false" class="atable-sort-indicator" aria-hidden="true" />
			</th>
			<!-- Row actions header cell (end position) -->
			<th v-if="showRowActionsHeader && rowActionsPosition === 'end'" class="row-actions-header" />
		</tr>
		<!-- Filters row -->
		<tr v-if="filterableColumns.length > 0" class="atable-filters-row">
			<!-- Row actions filter cell (before-index position) -->
			<th
				v-if="showRowActionsHeader && rowActionsPosition === 'before-index'"
				class="row-actions-header"
				:class="{ 'sticky-column': rowActionsPosition === 'before-index' }" />
			<th
				v-if="store.zeroColumn"
				:class="[
					store.hasPinnedColumns ? 'sticky-index' : '',
					store.isTreeView ? 'tree-index' : '',
					store.config.view === 'list-expansion' ? 'list-expansion-index' : '',
				]"
				class="list-index" />
			<!-- Row actions filter cell (after-index position) -->
			<th v-if="showRowActionsHeader && rowActionsPosition === 'after-index'" class="row-actions-header" />
			<th
				v-for="(column, colKey) in columns"
				:key="`filter-${column.name}`"
				:class="`${column.pinned ? 'sticky-column' : ''}`"
				:style="store.getHeaderCellStyle(column)">
				<ATableColumnFilter v-if="column.filterable" :column="column" :col-index="colKey" :store="store" />
			</th>
			<!-- Row actions filter cell (end position) -->
			<th v-if="showRowActionsHeader && rowActionsPosition === 'end'" class="row-actions-header" />
		</tr>
	</thead>
</template>

<script setup lang="ts">
import { computed, useTemplateRef, watchPostEffect } from 'vue'
import { vResizeObserver } from '@vueuse/components'
import ATableColumnFilter from './ATableColumnFilter.vue'
import type { TableColumn, TableStore } from '../types'

const { columns, store } = defineProps<{
	columns: TableColumn[]
	store: TableStore
}>()

const filterableColumns = computed(() => columns.filter(column => column.filterable))

// Row actions header support — explicit return type resolves Pinia's inference chain
const showRowActionsHeader = computed(() => store.config.rowActions?.enabled ?? false)
const rowActionsPosition = computed(() => store.config.rowActions?.position ?? 'before-index')

const handleSort = (colIndex: number) => store.sortByColumn(colIndex)

// The sorted column and its direction show on its header cell: `aria-sort` for screen readers, and an arrow drawn
// from `data-sort-direction` for sighted users. Both are set on the cell directly rather than through the template,
// so a sort doesn't redraw the header: a redraw writes each cell's declared width back over widths set since, such
// as a column dragged by its resize handle or pinned columns sized when the table mounted.
const headerRow = useTemplateRef<HTMLTableRowElement>('headerRow')
watchPostEffect(() => {
	const { column: sortedColumn, direction } = store.sortState
	// Reading the columns also marks the cells again after the header redraws for a change of columns
	if (!headerRow.value || columns.length === 0) return
	for (const cell of headerRow.value.querySelectorAll<HTMLElement>('th[data-colindex]')) {
		if (direction && Number(cell.dataset.colindex) === sortedColumn) {
			cell.setAttribute('aria-sort', direction === 'asc' ? 'ascending' : 'descending')
			cell.dataset.sortDirection = direction
		} else {
			cell.removeAttribute('aria-sort')
			delete cell.dataset.sortDirection
		}
	}
})

const onResize = (entries: ReadonlyArray<ResizeObserverEntry>) => {
	for (const entry of entries) {
		if (entry.borderBoxSize.length === 0) continue
		const observedCell = entry.borderBoxSize[0]
		const observedWidth = observedCell.inlineSize
		const colIndex = Number((entry.target as HTMLElement).dataset.colindex)
		const currentWidth = store.columns[colIndex]?.width

		if (typeof currentWidth === 'number' && currentWidth !== observedWidth) {
			store.resizeColumn(colIndex, observedWidth)
		}
	}
}
</script>

<style>
.atable-header-row,
.atable-filters-row {
	background-color: var(--sc-cell-background);
}
.atable-header-row th {
	padding-left: 0.5ch !important;
	font-weight: 700;
	min-width: 3ch;
	padding-top: var(--sc-atable-row-padding);
	padding-bottom: var(--sc-atable-row-padding);
	box-sizing: border-box;
	color: var(--sc-header-text-color);
	position: relative;
}
#header-index {
	padding-left: var(--sc-atable-row-padding);
	box-sizing: border-box;
	border-top: none;
}
.tree-index {
	padding-right: 0;
}
th {
	order: 1;
}
.list-expansion-index {
	width: 2ch;
	margin-left: 5px;
}

.cursor-pointer {
	cursor: pointer;
}

.atable-header-row th[data-sort-direction] .atable-sort-indicator {
	margin-left: 0.5ch;
	font-size: 0.75em;
	color: var(--sc-header-text-color);
}

.atable-header-row th[data-sort-direction='asc'] .atable-sort-indicator::before {
	content: '▲';
}

.atable-header-row th[data-sort-direction='desc'] .atable-sort-indicator::before {
	content: '▼';
}

.atable-header-row th:focus-visible {
	outline: 2px solid var(--sc-focus-cell-outline);
	outline-offset: -2px;
}

.atable-filters-row th {
	padding: 0.25rem 0.5ch;
	vertical-align: top;
}

.row-actions-header {
	width: 2rem;
	min-width: 2rem;
	padding: 0 0.25rem;
}
</style>
