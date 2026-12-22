import { flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vite-plus/test'

import { ATable } from '@stonecrop/atable'
import type { TableRow } from '@stonecrop/atable'

import ATextInput from '../src/components/form/ATextInput.vue'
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

// A row doctype whose key is a field the user types.
const mountContacts = () =>
	mountBound({
		props: {
			schema: [
				{
					fieldname: 'contacts',
					component: 'ATable',
					label: 'Contacts',
					kind: 'table',
					schema: [
						{ fieldname: 'email', label: 'Email', component: 'ATextInput', edit: true },
						{ fieldname: 'phone', label: 'Phone', component: 'ATextInput', edit: true },
					],
					config: { view: 'list-expansion' },
					identityField: 'email',
				},
			] as ResolvedField[],
			data: {
				contacts: [
					{ email: 'a@x', phone: '1' },
					{ email: 'b@x', phone: '2' },
				],
			},
		},
		global: { components: { ATable, ATextInput } },
		attachTo: document.body,
	})

const openRows = (store: { rows: TableRow[]; display: { expanded?: boolean }[] }) =>
	store.rows.filter((_, index) => store.display[index]?.expanded)

describe("a form's table matches its rows by the row doctype's key", { tags: ['component'] }, () => {
	beforeEach(() => setActivePinia(createPinia()))

	it('keeps an open panel on its row when a save hands the rows back in another order', async () => {
		const wrapper = mountForm()
		await wrapper.vm.$nextTick()
		const store = wrapper.findComponent(ATable).vm.store
		store.toggleRowExpand(store.rows.findIndex((row: TableRow) => row.name === 'second'))

		await wrapper.setProps({ data: { lines: [lines[2], lines[0], lines[1]].map(line => ({ ...line })) } })
		await wrapper.vm.$nextTick()

		expect(openRows(store).map(row => row.name)).toEqual(['second'])
	})

	it("keeps a row's panel open, and the cursor in it, while its key is typed in the panel", async () => {
		const wrapper = mountContacts()
		await flushPromises()
		const store = wrapper.findComponent(ATable).vm.store
		store.toggleRowExpand(0)
		await flushPromises()
		const email = wrapper.find('.aform-table-expansion').findAll('input')[0]
		email.element.focus()

		await email.setValue('a@y')
		await flushPromises()

		expect(openRows(store).map(row => row.email)).toEqual(['a@y'])
		expect(document.activeElement).toBe(email.element)
		wrapper.unmount()
	})

	it("keeps the panel open, and the cursor in it, while the key of a table's only row is typed in it", async () => {
		const wrapper = mountContacts()
		await wrapper.setProps({ data: { contacts: [{ email: 'a@x', phone: '1' }] } })
		await flushPromises()
		const store = wrapper.findComponent(ATable).vm.store
		store.toggleRowExpand(0)
		await flushPromises()
		const email = wrapper.find('.aform-table-expansion').findAll('input')[0]
		email.element.focus()

		await email.setValue('a@y')
		await flushPromises()

		expect(openRows(store).map(row => row.email)).toEqual(['a@y'])
		expect(document.activeElement).toBe(email.element)
		wrapper.unmount()
	})

	it('leaves the table showing the row the app holds when the app declines an edit made in its panel', async () => {
		const wrapper = mountContacts()
		await flushPromises()
		await wrapper.setProps({ 'onUpdate:data': () => {} })
		const store = wrapper.findComponent(ATable).vm.store
		store.toggleRowExpand(0)
		await flushPromises()

		await wrapper.find('.aform-table-expansion').findAll('input')[1].setValue('9')
		await flushPromises()

		expect(store.rows[0]).toEqual({ email: 'a@x', phone: '1' })
		wrapper.unmount()
	})

	it("keeps a new row's panel open, and the cursor in it, while its key is first typed in the panel", async () => {
		const wrapper = mountContacts()
		await flushPromises()
		const store = wrapper.findComponent(ATable).vm.store
		store.addRow({}, 'end')
		await flushPromises()
		store.toggleRowExpand(2)
		await flushPromises()
		const email = wrapper.find('.aform-table-expansion').findAll('input')[0]
		email.element.focus()

		await email.setValue('n@x')
		await flushPromises()

		expect(openRows(store).map(row => row.email)).toEqual(['n@x'])
		expect(document.activeElement).toBe(email.element)
		wrapper.unmount()
	})
})
