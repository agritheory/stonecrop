<template>
	<thead v-if="columns.length">
		<!-- Header row -->
		<tr class="atable-header-row" tabindex="-1">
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
				tabindex="-1"
				:style="store.getHeaderCellStyle(column)"
				:class="`${column.pinned ? 'sticky-column' : ''} ${column.sortable === false ? '' : 'cursor-pointer'}`"
				:aria-sort="ariaSort(colKey)"
				@mousedown="onHeaderPress($event, colKey)"
				@click="column.sortable !== false ? handleSort(colKey) : undefined">
				<slot>{{ column.label || String.fromCharCode(colKey + 97).toUpperCase() }}</slot>
				<!-- Every sortable header holds the arrow's room, hidden until it's sorted, so sorting changes no width -->
				<span
					v-if="column.sortable !== false"
					class="atable-sort-indicator"
					:class="{ 'atable-sort-indicator--hidden': !sortDirection(colKey) }"
					:data-direction="sortDirection(colKey) ?? undefined"
					aria-hidden="true">
					{{ sortDirection(colKey) === 'desc' ? '▼' : '▲' }}
				</span>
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
import { computed } from 'vue'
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

// The column the rows are sorted by, and its direction, show on its header: an arrow for sighted
// users and `aria-sort` for screen readers. Only the sorted column carries `aria-sort`.
const sortDirection = (colIndex: number) => (store.sortState.column === colIndex ? store.sortState.direction : null)

const ariaSort = (colIndex: number) => {
	const direction = sortDirection(colIndex)
	if (direction === 'asc') return 'ascending'
	if (direction === 'desc') return 'descending'
	return undefined
}

// A header dragged wider or narrower by its resize handle keeps that width on its column, so the header
// redrawing (e.g. on the sort the release also triggers) doesn't put the declared width back. The width is
// saved on release, before the click that follows it.
const onHeaderPress = (event: MouseEvent, colIndex: number) => {
	const cell = event.currentTarget as HTMLElement
	const startWidth = cell.offsetWidth
	window.addEventListener(
		'mouseup',
		() => {
			const endWidth = cell.offsetWidth
			if (endWidth !== startWidth) store.resizeColumn(colIndex, endWidth)
		},
		{ once: true, capture: true }
	)
}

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

.atable-sort-indicator {
	margin-left: 0.5ch;
	font-size: 0.75em;
	color: var(--sc-header-text-color);
}

.atable-sort-indicator--hidden {
	visibility: hidden;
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
