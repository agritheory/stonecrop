import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vite-plus/test'

import { ATable } from '@stonecrop/atable'
import type { TableRow } from '@stonecrop/atable'

import type { ResolvedField } from '../src/types'
import { mountBound } from './mount-bound'

const lines: TableRow[] = [
	{ id: '1', name: 'first' },
	{ id: '2', name: 'second' },
	{ id: '3', name: 'third' },
]

const mountForm = () =>
	mountBound({
		props: {
			schema: [
				{
					fieldname: 'lines',
					component: 'ATable',
					label: 'Lines',
					kind: 'table',
					schema: [{ fieldname: 'name', label: 'Name', component: 'ATextInput' }],
					config: { view: 'list-expansion' },
					identityField: 'id',
				},
			] as ResolvedField[],
			data: { lines: lines.map(line => ({ ...line })) },
		},
		global: { components: { ATable } },
	})

describe("a form's table matches its rows by the row doctype's key", { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))

	it('keeps an open panel on its row when a save hands the rows back in another order', async () => {
		const wrapper = mountForm()
		await wrapper.vm.$nextTick()
		const store = wrapper.findComponent(ATable).vm.store
		store.toggleRowExpand(store.rows.findIndex((row: TableRow) => row.name === 'second'))

		await wrapper.setProps({ data: { lines: [lines[2], lines[0], lines[1]].map(line => ({ ...line })) } })
		await wrapper.vm.$nextTick()

		const open = store.rows.filter((_: TableRow, index: number) => store.display[index]?.expanded)
		expect(open.map((row: TableRow) => row.name)).toEqual(['second'])
	})
})
