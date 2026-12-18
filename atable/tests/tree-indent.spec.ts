import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vite-plus/test'

import ACell from '../src/components/ACell.vue'
import ARow from '../src/components/ARow.vue'
import ATable from '../src/components/ATable.vue'
import type { TableColumn, TableRow } from '../src/types'

/*
A tree table indents each row's first cell by the row's `indent`. The cell stylesheet sets `padding-left`
with `!important`, so an inline `padding-left` is ignored and every level renders flush (#621): the indent
must reach the cell as the `--atable-cell-indent` custom property those rules add to their padding.
*/

const columns: TableColumn[] = [
	{ name: 'account', label: 'Account', align: 'left', edit: false },
	{ name: 'balance', label: 'Balance', edit: false },
]

const rows: TableRow[] = [
	{ id: '1', account: 'Assets', balance: 10, indent: 0 },
	{ id: '2', account: 'Current Assets', balance: 10, parent: 0, indent: 2 },
	{ id: '3', account: 'Cash', balance: 5, parent: 1, indent: 4 },
]

describe('ATable tree view indent', { tags: ['component'] }, () => {
	beforeEach(() => {
		setActivePinia(createPinia())
	})

	const mountTree = () =>
		mount(ATable, {
			props: { id: 'accounts', columns, rows, config: { view: 'tree', defaultTreeExpansion: 'leaf' } },
			global: { components: { ACell, ARow } },
			attachTo: document.body,
		})

	const cell = (wrapper: ReturnType<typeof mountTree>, row: number, col: number) =>
		wrapper.findAllComponents(ACell)[row * columns.length + col].element as HTMLElement

	it("sets each row's indent on its first cell only", () => {
		const wrapper = mountTree()

		expect(cell(wrapper, 0, 0).style.getPropertyValue('--atable-cell-indent')).toBe('')
		expect(cell(wrapper, 1, 0).style.getPropertyValue('--atable-cell-indent')).toBe('2ch')
		expect(cell(wrapper, 2, 0).style.getPropertyValue('--atable-cell-indent')).toBe('4ch')
		expect(cell(wrapper, 2, 1).style.getPropertyValue('--atable-cell-indent')).toBe('')

		wrapper.unmount()
	})

	it('leaves no inline padding-left for the important stylesheet rule to override', () => {
		const wrapper = mountTree()

		for (const element of wrapper.findAllComponents(ACell).map(c => c.element as HTMLElement)) {
			expect(element.style.paddingLeft).toBe('')
		}

		wrapper.unmount()
	})
})
