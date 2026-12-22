---
title: Table
description: A schema-driven data grid with list, tree, and Gantt views.
---

# Table

`ATable` renders a data grid from a `rows`/`columns` pair (both `v-model`-bound), similar to how [AForm](/reference/aform) renders a form from a schema. It supports several distinct view modes — flat lists, hierarchical trees, and Gantt timelines — configured through a single `config` prop, plus optional inline editing, sorting, filtering, and row actions.

## Import

```ts
import { ATable } from '@stonecrop/atable'
```

## Basic

`v-model:rows` and `v-model:columns` bind the grid's data and column definitions. `config.view` selects the layout — `'list'` is the default flat table.

::demo-panel
:::client-only
:table-demo
:::

#code
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ATable, type TableColumn, type TableRow } from '@stonecrop/atable'

const rows = ref<TableRow[]>([
	{ id: '1', item: 'Widget A', quantity: 12, unit_price: 4.5, status: 'In Stock' },
	{ id: '2', item: 'Widget B', quantity: 0, unit_price: 9.25, status: 'Backordered' },
	{ id: '3', item: 'Widget C', quantity: 34, unit_price: 2.1, status: 'In Stock' },
])

const columns = ref<TableColumn[]>([
	{ label: 'Item', name: 'item', align: 'left', edit: false, width: '20ch' },
	{ label: 'Quantity', name: 'quantity', align: 'right', edit: true, width: '12ch' },
	{ label: 'Unit Price', name: 'unit_price', align: 'right', edit: true, width: '12ch' },
	{ label: 'Status', name: 'status', align: 'left', edit: false, width: '16ch' },
])
</script>

<template>
	<ATable v-model:rows="rows" v-model:columns="columns" :config="{ view: 'list' }" />
</template>
```
::

## Row Actions

Setting `config.rowActions.enabled` adds a row-actions column, and `config.rowActions.actions` chooses what it offers: only the actions you list appear, and with none listed there is no row-actions column. Each action takes `true` for the defaults, or an options object with a `label`, `icon`, `handler`, or a per-row `disabled` predicate. The actions emit `row:add`, `row:add-child`, `row:add-sibling`, `row:delete`, `row:duplicate`, `row:insert-above`, `row:insert-below`, `row:move`, and `row:open`.

A tree table offers Add Child and Add Sibling (`addChild`, `addSibling`) instead of Add, Insert Above, Insert Below, Move Up and Move Down. Listing one of those on a tree, or a tree action on any other table, leaves it out of the menu, with a console error naming it. Add Child adds a row as the clicked row's last child, after every row under it, and expands the clicked row. Add Sibling adds a row in the clicked row's own group, after the row and every row under it. A new row takes the indent the tree already uses: its siblings', or for a first child its parent's plus the step between the parent and its own parent; a first child of a top-level row gets none. On a tree, Duplicate puts the copy after the original's rows. The store's `addChildRow` and `addSiblingRow` add rows the same way for an app's own calls, without first taking a sorted tree's shown order; on a table that isn't a tree they add nothing and log a console error.

On a sorted list, Move Up, Move Down, Add, Insert Above and Insert Below act on the rows as they're shown: the shown order becomes the rows' own order and the sort is cleared, so the rows stay where they are on screen. The indexes in `row:move`, `row:add`, `row:add-child`, `row:add-sibling`, `row:insert-above` and `row:insert-below` count from that order. Move Up on the top row, or Move Down on the bottom one, changes nothing and keeps the sort. Gantt tables do the same, and so do Add Child and Add Sibling on a tree.

The Add row button that `config.addable` shows below the rows keeps the shown order in the same way: the new row goes last, the sort is cleared, and no other row moves.

::demo-panel
:::client-only
:table-row-actions-demo
:::

#code
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ATable, type TableColumn, type TableConfig, type TableRow } from '@stonecrop/atable'

const rows = ref<TableRow[]>([
	{ id: '1', item: 'Widget A', quantity: 12 },
	{ id: '2', item: 'Widget B', quantity: 0 },
	{ id: '3', item: 'Widget C', quantity: 34 },
])

const columns = ref<TableColumn[]>([
	{ label: 'Item', name: 'item', align: 'left', edit: true, width: '20ch' },
	{ label: 'Quantity', name: 'quantity', align: 'right', edit: true, width: '12ch' },
])

const config: TableConfig = {
	view: 'list',
	addable: true,
	rowActions: {
		enabled: true,
		actions: {
			moveUp: { disabled: (rowIndex, store) => store.shownNeighbour(rowIndex, -1) === -1 },
			moveDown: { disabled: (rowIndex, store) => store.shownNeighbour(rowIndex, 1) === -1 },
			duplicate: true,
			insertAbove: true,
			insertBelow: true,
			delete: true,
		},
	},
}
</script>

<template>
	<ATable v-model:rows="rows" v-model:columns="columns" :config="config" />
</template>
```
::

## Quantity and currency columns

Columns whose `component` is `AQuantityInput` or `ACurrencyInput` (or a `:schema` derived from those fields) format composite cell values for display — UOM omitted when it matches stock UOM, currency via `Intl` when the id is ISO — and sort/filter on `stockQty` / `baseAmount` so mixed units stay comparable.

Quantity, currency and `ANumericInput` cells take arithmetic as the form fields do: `12*3+4` is saved as `40` when you leave the cell or press Enter. Set `options.arithmetic: false` on the column to turn it off, and `options.precision` on an `ANumericInput` column to round to its decimal places. See [Numeric Input](/components/numeric-input#arithmetic).

::demo-panel
:::client-only
:table-denominated-demo
:::

#code
```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { ColumnSchema } from '@stonecrop/schema'
import { ATable, type TableRow } from '@stonecrop/atable'

const usd = { id: 'USD', displayText: 'US Dollar', symbol: '$' }
const eur = { id: 'EUR', displayText: 'Euro', symbol: '€' }

const rows = ref<TableRow[]>([
	{
		id: '1',
		item: 'Widget A (received in Box)',
		qty: { qty: 5, uom: 'Box', stockQty: 50, stockUom: 'Nos', conversionFactor: 10 },
		lineTotal: { amount: 100, currency: eur, baseAmount: 110, baseCurrency: usd, exchangeRate: 1.1 },
	},
	{
		id: '2',
		item: 'Widget B (stock UOM)',
		qty: { qty: 40, uom: 'Nos', stockQty: 40, stockUom: 'Nos', conversionFactor: 1 },
		lineTotal: { amount: 40, currency: usd, baseAmount: 40, baseCurrency: usd, exchangeRate: 1 },
	},
])

const schema = ref<ColumnSchema[]>([
	{ fieldname: 'item', component: 'ATextInput', label: 'Item', edit: false },
	{
		fieldname: 'qty',
		component: 'AQuantityInput',
		label: 'Qty',
		edit: true,
		align: 'right',
		sortable: true,
		filterable: true,
		filterType: 'number',
		options: { uoms: ['Nos', 'Box'], stockUom: 'Nos', conversionFactors: { Box: 10 } },
	},
	{
		fieldname: 'lineTotal',
		component: 'ACurrencyInput',
		label: 'Line total',
		edit: true,
		align: 'right',
		sortable: true,
		filterable: true,
		filterType: 'number',
		options: {
			baseCurrency: usd,
			exchangeRates: { EUR: 1.1 },
			precision: 2,
		},
	},
])
</script>

<template>
	<ATable v-model:rows="rows" :schema="schema" :config="{ view: 'list' }" />
</template>
```
::

Live line items with the same field components are on playground orders — open an order and expand **Line Items** (`/playground/order`).

## Filtering & Sorting

Clicking a column's header sorts by it: ascending, then descending, then back to the table's own order (`sortable: false` turns this off). From the keyboard, Tab stops on each sortable header, and Enter or Space sorts by it the same way; a header with `sortable: false` is left out of the tab order. The sorted column's header shows an arrow for the direction (▲ ascending, ▼ descending) and carries `aria-sort`. Setting `filterable` adds a filter control. `filterType` picks the control: `'text'` for free-text matching, `'select'` for a dropdown (supply `filterOptions`, or omit them to auto-derive from the column's data), or `'dateRange'` for a date span.

::demo-panel
:::client-only
:table-filter-demo
:::

#code
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ATable, type TableColumn, type TableRow } from '@stonecrop/atable'

const rows = ref<TableRow[]>([
	{ id: '1', item: 'Widget A', status: 'In Stock' },
	{ id: '2', item: 'Widget B', status: 'Backordered' },
	{ id: '3', item: 'Widget C', status: 'In Stock' },
	{ id: '4', item: 'Widget D', status: 'Discontinued' },
])

const columns = ref<TableColumn[]>([
	{ label: 'Item', name: 'item', align: 'left', edit: false, width: '20ch', sortable: true, filterable: true, filterType: 'text' },
	{
		label: 'Status',
		name: 'status',
		align: 'left',
		edit: false,
		width: '18ch',
		sortable: true,
		filterable: true,
		filterType: 'select',
		filterOptions: [
			{ label: 'In Stock', value: 'In Stock' },
			{ label: 'Backordered', value: 'Backordered' },
			{ label: 'Discontinued', value: 'Discontinued' },
		],
	},
])
</script>

<template>
	<ATable v-model:rows="rows" v-model:columns="columns" :config="{ view: 'list' }" />
</template>
```
::

## Tree View

`config.view: 'tree'` reads each row's `parent` field — the array index of its parent row, or `null` for a root row — and renders it as a collapsible hierarchy. `config.defaultTreeExpansion` controls the initial expansion state (`'root'`, `'branch'`, or `'leaf'`). Sorting a tree by a column keeps each row under its parent and sorts rows among their siblings. Filtering a tree also keeps each match's parent rows, up to the top level, so a match stays under its own parent. A collapsed parent stays collapsed.

::demo-panel
:::client-only
:table-tree-demo
:::

#code
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ATable, type TableColumn, type TableRow } from '@stonecrop/atable'

// `indent` is what shifts the cell; `parent` alone leaves every level flush.
const rows = ref<TableRow[]>([
	{ id: '1', account: 'Assets', indent: 0 },
	{ id: '2', account: 'Current Assets', parent: 0, indent: 2 },
	{ id: '3', account: 'Cash', parent: 1, indent: 4 },
	{ id: '4', account: 'Accounts Receivable', parent: 1, indent: 4 },
	{ id: '5', account: 'Liabilities', indent: 0 },
])

const columns = ref<TableColumn[]>([{ label: 'Account', name: 'account', align: 'left', edit: false, width: '30ch' }])
</script>

<template>
	<ATable v-model:rows="rows" v-model:columns="columns" :config="{ view: 'tree', defaultTreeExpansion: 'leaf' }" />
</template>
```
::

## Gantt View

`config.view: 'gantt'` needs one `pinned` column for the row label; every column after it forms the timeline backdrop. Each row's `gantt` field (`startIndex`/`endIndex`, both column-index based, plus a `color`) draws that row's bar across the timeline. `gantt:drag` fires when a bar is resized or moved; `connection:event` fires when a dependency line between two bars (toggle with `config.dependencyGraph`) is created or deleted, and when a row action or Add row shifts the rows a line joins, as a delete of the old line and a create of the renamed one. A row change the app makes itself, through the row functions on the store or a row action `handler`, renames or deletes lines without sending it.

::demo-panel
:::client-only
:table-gantt-demo
:::

#code
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ATable, type TableColumn, type TableRow } from '@stonecrop/atable'

const columns = ref<TableColumn[]>([
	{ label: 'Task', name: 'task', align: 'left', edit: false, width: '16ch', pinned: true },
	{ label: 'Week 1', name: 'w1', align: 'center', edit: false, width: '10ch' },
	{ label: 'Week 2', name: 'w2', align: 'center', edit: false, width: '10ch' },
	{ label: 'Week 3', name: 'w3', align: 'center', edit: false, width: '10ch' },
	{ label: 'Week 4', name: 'w4', align: 'center', edit: false, width: '10ch' },
])

const rows = ref<TableRow[]>([
	{ id: '1', task: 'Design', gantt: { startIndex: 0, endIndex: 1, color: '#4c9aff' } },
	{ id: '2', task: 'Build', gantt: { startIndex: 1, endIndex: 3, color: '#5a8a5a' } },
	{ id: '3', task: 'Launch', gantt: { startIndex: 3, endIndex: 4, color: '#d97706' } },
])
</script>

<template>
	<ATable v-model:rows="rows" v-model:columns="columns" :config="{ view: 'gantt' }" />
</template>
```
::

## Row keys

Each row has a key from the table, in the store's `rowKeys`, in the order of `rows`: `rowKeys[i]` is the key of `rows[i]`. A page that draws its own rows through the `body` slot can key them by it (`data.rowKeys[rowIndex]`), so each row keeps its own cells through Insert, Move and a sort, as the table's own rows do. Read it and never write it. Keys are unique within one table only.

## API Reference

### Props

::api-data-table
---
headers: ['Name', 'Type', 'Default', 'Description']
rows:
  - ['`rows`', '`TableRow[]`', '— (required)', 'The grid data, `v-model:rows`-bound.']
  - ['`columns`', '`TableColumn[]`', '—', 'Column definitions, `v-model:columns`-bound.']
  - ['`id`', '`string`', 'generated hash', "Identity of the table's Pinia store (`table-<id>`), not a DOM id. Pass one to address the same store from outside; nothing is written to the markup."]
  - ['`config`', '`TableConfig`', '`{}`', "View settings — `view` (`'list'`, `'uncounted'`, `'list-expansion'`, `'tree'`, `'gantt'`, `'tree-gantt'`), `fullWidth`, `clickable`, `rowActions`, `defaultTreeExpansion`, `dependencyGraph`."]
  - ['`schema`', '`ColumnSchema[]`', '`[]`', 'Optional doctype-derived schema, converted to columns via `schemaToColumns`.']
  - ['`linkResolver`', '`(doctype, id) => Promise<string | undefined>`', '—', 'Resolves a link-type cell value to a display string.']
  - ['`identityField`', '`string`', '`undefined`', "The field of each row that holds its identity. Rows handed back to the table are matched by it, so a row's open panel, open picker and edited marks stay with it when the rows come back in another order or as copies, a save's answer included. A new row keeps them through its first save while every row comes back in its place; otherwise a row with an identity the table never held starts over. A Stonecrop form passes its rows' doctype key."]
---
::

### Emits

::api-data-table
---
headers: ['Name', 'Payload', 'Description']
rows:
  - ['`cellUpdate`', '`{ colIndex, rowIndex, newValue, oldValue }`', 'An editable cell was changed.']
  - ['`row:click`', '`RowClickEvent`', 'A row was clicked (only when `config.clickable` is set).']
  - ['`row:open`', '`RowClickEvent`', "Emitted from the row-actions menu's Open entry. There is no double-click binding."]
  - ['`row:add`', '`RowAddEvent`', 'The add-row action was used.']
  - ['`row:add-child`', '`RowInsertEvent`', 'The add-child action was used (tree views only).']
  - ['`row:add-sibling`', '`RowInsertEvent`', 'The add-sibling action was used (tree views only).']
  - ['`row:delete`', '`RowDeleteEvent`', 'The delete-row action was used.']
  - ['`row:duplicate`', '`RowDuplicateEvent`', 'The duplicate-row action was used.']
  - ['`row:insert-above`', '`RowInsertEvent`', 'The insert-above action was used.']
  - ['`row:insert-below`', '`RowInsertEvent`', 'The insert-below action was used.']
  - ['`row:move`', '`RowMoveEvent`', 'A row was dragged to a new position.']
  - ['`columns:update`', '`TableColumn[]`', 'Column order/width/visibility changed.']
  - ['`gantt:drag`', '`GanttDragEvent`', 'A Gantt bar was resized or moved (Gantt views only).']
  - ['`connection:event`', '`ConnectionEvent`', 'A Gantt dependency line was created or deleted, or renamed by a row action or Add row that shifts the rows it joins, sent as a delete and a create (Gantt views only). Deleting a row deletes its lines. A row change the app makes itself, through the row functions on the store or a row action `handler`, sends none.']
---
::

## Accessibility

`ATable` renders a native `<table>` with real `<thead>`/`<tbody>`/`<tr>`/`<td>` elements, so screen readers get correct row/column structure and cell content for free. The header of the column the table is sorted by carries `aria-sort` (`ascending` or `descending`), so a screen reader announces the sort with the column. Filter controls in the header are plain `<input>`/`<select>` elements with no `aria-label` in the current source, so a screen reader announces them by their visible content only. In icon mode each row-action icon is named by its action (e.g. "Add Record", "Delete Record"); the ⋮ dropdown toggle is named only by its "⋮" glyph.

Source: [`atable/src/components/ATable.vue`](https://github.com/agritheory/stonecrop/blob/development/atable/src/components/ATable.vue)
