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
	<div class="stonecrop-demo">
		<ATable v-model:rows="rows" v-model:columns="columns" :config="config" />
	</div>
</template>
