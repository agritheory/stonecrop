<script setup lang="ts">
// Temporary page to try issue #611 by hand. Not part of the fix: delete before committing.
import { ref } from 'vue'
import { ATable, type TableColumn, type TableRow } from '@stonecrop/atable'

const allRecords: TableRow[] = Array.from({ length: 4 }, (_, i) => ({ id: String(i + 1), product: `Widget ${i + 1}` }))

const rows = ref<TableRow[]>([])
const columns = ref<TableColumn[]>([
	{
		label: 'Product',
		name: 'product',
		align: 'left',
		edit: false,
		width: '20ch',
		filterable: true,
		filterType: 'text',
	},
])

// Stands in for the server: two records a page, 4 in all. Appends each page to the table's rows.
const getRecords = async (options?: { offset?: number }) => {
	const offset = options?.offset ?? 0
	await new Promise(resolve => setTimeout(resolve, 300))
	const data = allRecords.slice(offset, offset + 2)
	rows.value = offset === 0 ? data : [...rows.value, ...data]
	return { data, hasMore: offset + 2 < allRecords.length }
}
</script>

<template>
	<div style="padding: 2rem">
		<h1>Issue #611</h1>
		<ATable v-model:rows="rows" v-model:columns="columns" :get-records="getRecords" source-key="product" />
	</div>
</template>
