<script setup lang="ts">
// Temporary page to try issue #616 by hand. Not part of the fix: delete before committing.
import { ref } from 'vue'
import { ATable, type TableColumn, type TableConfig, type TableRow } from '@stonecrop/atable'

const rows = ref<TableRow[]>([
	{ name: 'Revenue' },
	{ name: 'Fees', parent: 0, indent: 1 },
	{ name: 'Sales', parent: 0, indent: 1 },
	{ name: 'Costs' },
	{ name: 'Rent', parent: 3, indent: 1 },
])

const columns = ref<TableColumn[]>([{ label: 'Account', name: 'name', align: 'left', edit: true, width: '24ch' }])

const config: TableConfig = {
	view: 'tree',
	rowActions: {
		enabled: true,
		actions: {
			add: true,
			moveUp: true,
			moveDown: true,
			duplicate: true,
			insertAbove: true,
			insertBelow: true,
			delete: true,
		},
	},
}
</script>

<template>
	<div style="padding: 2rem">
		<h1>Issue #616</h1>
		<ATable v-model:rows="rows" v-model:columns="columns" :config="config" />
		<h2>Rows the app gets back</h2>
		<pre>{{
			rows
				.map(row => `${row.name ?? '(new)'} → ${row.parent === undefined ? '-' : (rows[row.parent]?.name ?? '(new)')}`)
				.join('\n')
		}}</pre>
	</div>
</template>
