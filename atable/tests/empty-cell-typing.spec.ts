import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { nextTick } from 'vue'

import ACell from '../src/components/ACell.vue'
import ARow from '../src/components/ARow.vue'
import ATable from '../src/components/ATable.vue'
import type { TableColumn, TableRow } from '../src/types'

/*
Typing into an empty text cell. A browser puts the first keystrokes into the cell beside its empty
`<span>`, not inside it (Chrome: `Ho<span></span>`), and later keystrokes go where the caret is. jsdom
does no editing of its own, so each test makes those same changes to the DOM and sends the events
(`input`, and `paste` for a paste) the browser would.
*/

const columns: TableColumn[] = [
	{ label: 'Resource', name: 'resource', align: 'left', edit: true, width: '20ch' },
	{ label: 'UOM', name: 'uom', align: 'left', edit: true, width: '10ch' },
	{ label: 'Note', name: 'note', align: 'left', edit: true, width: '20ch' },
	{ label: 'Due', name: 'due', align: 'left', edit: true, width: '16ch', component: 'ADate' },
	{ label: 'Owner', name: 'owner', align: 'left', edit: true, width: '16ch', linkDoctype: 'Person' },
]

// Type `text` at the caret: into the text node it sits in, as a browser does.
const typeAtCaret = (text: string) => {
	const selection = window.getSelection()!
	const node = selection.anchorNode as Text
	const offset = selection.anchorOffset
	node.data = node.data.slice(0, offset) + text + node.data.slice(offset)
	const range = document.createRange()
	range.setStart(node, offset + text.length)
	range.collapse(true)
	selection.removeAllRanges()
	selection.addRange(range)
}

describe('typing into an empty text cell', () => {
	beforeEach(() => {
		setActivePinia(createPinia())
		vi.useFakeTimers()
	})
	afterEach(() => vi.useRealTimers())

	// Pass `errors` to collect what the table throws instead of failing on it.
	const mountTable = (errors?: unknown[]) => {
		const emitted: TableRow[][] = []
		const wrapper = mount(ATable, {
			props: {
				rows: [{ resource: 'Salesperson', uom: 'Nos' }, { resource: 'Driver' }],
				columns,
				config: { view: 'list' },
				linkResolver: async (_doctype: string, value: string) => (value === 'u2' ? 'Ulf' : undefined),
				'onUpdate:rows': (rows: TableRow[]) => void emitted.push(rows),
			},
			global: {
				components: { ACell, ARow },
				config: errors ? { errorHandler: (error: unknown) => void errors.push(error) } : {},
			},
			attachTo: document.body,
		})
		const cell = wrapper.find('td.atable-cell[data-rowindex="1"][data-colindex="1"]')
		const nextCell = wrapper.find('td.atable-cell[data-rowindex="1"][data-colindex="2"]')
		return { wrapper, cell, nextCell, emitted }
	}

	// The browser's first keystrokes in an empty cell: a text node beside the span, the caret after it.
	const typeIntoEmptyCell = async (
		cell: ReturnType<ReturnType<typeof mountTable>['wrapper']['find']>,
		text: string
	) => {
		;(cell.element as HTMLElement).focus()
		await nextTick()
		const span = cell.element.querySelector('span')!
		expect(span.textContent).toBe('')
		const typed = document.createTextNode(text)
		cell.element.insertBefore(typed, span)
		const range = document.createRange()
		range.setStart(typed, text.length)
		range.collapse(true)
		window.getSelection()!.removeAllRanges()
		window.getSelection()!.addRange(range)
		await cell.trigger('input')
	}

	it('shows what was typed once, once the row has it', async () => {
		const { wrapper, cell, emitted } = mountTable()

		await typeIntoEmptyCell(cell, 'Hour')
		vi.advanceTimersByTime(300)
		await wrapper.vm.$nextTick()

		expect(emitted.at(-1)?.[1].uom).toBe('Hour')
		expect(cell.element.textContent).toBe('Hour')
	})

	it('keeps only what was typed when typing goes on after the row has it', async () => {
		const { wrapper, cell, emitted } = mountTable()

		await typeIntoEmptyCell(cell, 'Ho')
		vi.advanceTimersByTime(300)
		await wrapper.vm.$nextTick()
		await wrapper.vm.$nextTick()

		typeAtCaret('ur')
		await cell.trigger('input')
		vi.advanceTimersByTime(300)
		await wrapper.vm.$nextTick()

		expect(emitted.at(-1)?.[1].uom).toBe('Hour')
		expect(cell.element.textContent).toBe('Hour')
	})

	// The browser puts a paste in after the paste event, at the caret as it is then.
	const pasteAtCaret = (text: string) => {
		const selection = window.getSelection()!
		const range = selection.getRangeAt(0)
		const pasted = document.createTextNode(text)
		range.insertNode(pasted)
		range.setStartAfter(pasted)
		range.collapse(true)
		selection.removeAllRanges()
		selection.addRange(range)
	}

	it('keeps typing and a paste straight after it in the order they came', async () => {
		const { wrapper, cell, emitted } = mountTable()

		await typeIntoEmptyCell(cell, 'z')
		// Firefox's order, as measured: the paste goes in before the redraw the paste event queued.
		cell.element.dispatchEvent(new Event('paste', { bubbles: true }))
		pasteAtCaret('XY')
		await cell.trigger('input')
		vi.advanceTimersByTime(300)
		await wrapper.vm.$nextTick()

		expect(emitted.at(-1)?.[1].uom).toBe('zXY')
		expect(cell.element.textContent).toBe('zXY')
	})

	// Chrome's shape, as measured: with the caret inside the span's text, the paste event goes to the span, and the
	// paste goes in after the redraw.
	it('takes a paste straight after typing over a filled cell without an error', async () => {
		const errors: unknown[] = []
		const { wrapper, emitted } = mountTable(errors)
		const filled = wrapper.find('td.atable-cell[data-rowindex="0"][data-colindex="1"]')

		;(filled.element as HTMLElement).focus()
		await nextTick()
		const text = filled.element.querySelector('span')!.firstChild as Text
		text.data = 'z'
		const range = document.createRange()
		range.setStart(text, 1)
		range.collapse(true)
		window.getSelection()!.removeAllRanges()
		window.getSelection()!.addRange(range)
		await filled.trigger('input')
		text.parentElement!.dispatchEvent(new Event('paste', { bubbles: true }))
		await nextTick()
		pasteAtCaret('XY')
		await filled.trigger('input')
		vi.advanceTimersByTime(300)
		await wrapper.vm.$nextTick()

		expect(errors.map(String)).toEqual([])
		expect(emitted.at(-1)?.[0].uom).toBe('zXY')
	})

	// A paste of formatted text puts elements beside the span, not only text.
	it('keeps pasted formatted text once, as plain text', async () => {
		const { wrapper, cell, emitted } = mountTable()

		;(cell.element as HTMLElement).focus()
		await nextTick()
		const span = cell.element.querySelector('span')!
		const bold = document.createElement('b')
		bold.textContent = 'Ho'
		const italic = document.createElement('i')
		italic.textContent = 'ur'
		cell.element.insertBefore(bold, span)
		cell.element.insertBefore(italic, span)
		await cell.trigger('input')
		vi.advanceTimersByTime(300)
		await wrapper.vm.$nextTick()

		expect(emitted.at(-1)?.[1].uom).toBe('Hour')
		expect(cell.element.textContent).toBe('Hour')
		expect(cell.element.querySelectorAll('b, i')).toHaveLength(0)
	})

	// Firefox's shape, as measured: typing that replaces a cell's text replaces its span too, and goes into the cell.
	it('keeps a date typed into a date cell as typed, with a pause in it', async () => {
		const { wrapper, emitted } = mountTable()
		const date = wrapper.find('td.atable-cell[data-rowindex="1"][data-colindex="3"]')

		;(date.element as HTMLElement).focus()
		await nextTick()
		const typed = document.createTextNode('2026')
		date.element.replaceChildren(typed)
		const range = document.createRange()
		range.setStart(typed, 4)
		range.collapse(true)
		window.getSelection()!.removeAllRanges()
		window.getSelection()!.addRange(range)
		await date.trigger('input')
		vi.advanceTimersByTime(300)
		await wrapper.vm.$nextTick()
		await wrapper.vm.$nextTick()

		typeAtCaret('-12-17')
		await date.trigger('input')
		vi.advanceTimersByTime(300)
		await wrapper.vm.$nextTick()

		expect(emitted.at(-1)?.[1].due).toBe('2026-12-17')
	})

	// The same shape in a link cell, which draws the name its link resolves to.
	it('keeps a link typed into a link cell as typed, with a pause in it', async () => {
		const { wrapper, emitted } = mountTable()
		const link = wrapper.find('td.atable-cell[data-rowindex="1"][data-colindex="4"]')

		;(link.element as HTMLElement).focus()
		await nextTick()
		const typed = document.createTextNode('u2')
		link.element.replaceChildren(typed)
		const range = document.createRange()
		range.setStart(typed, 2)
		range.collapse(true)
		window.getSelection()!.removeAllRanges()
		window.getSelection()!.addRange(range)
		await link.trigger('input')
		vi.advanceTimersByTime(300)
		await wrapper.vm.$nextTick()
		await wrapper.vm.$nextTick()
		await wrapper.vm.$nextTick()

		typeAtCaret('x')
		await link.trigger('input')
		vi.advanceTimersByTime(300)
		await wrapper.vm.$nextTick()

		expect(emitted.at(-1)?.[1].owner).toBe('u2x')
	})

	// Tab and a click both end in the next cell's focus(). jsdom moves no focus when the caret is placed, so the test
	// reads where the caret is: put back in the first cell, the browser would focus that cell again.
	it('leaves the caret in the cell focus moved to when the write lands after leaving', async () => {
		const { wrapper, cell, nextCell, emitted } = mountTable()

		await typeIntoEmptyCell(cell, 'Hour')
		;(nextCell.element as HTMLElement).focus()
		await wrapper.vm.$nextTick()
		expect(nextCell.element.contains(window.getSelection()!.anchorNode)).toBe(true)
		vi.advanceTimersByTime(300)
		await wrapper.vm.$nextTick()
		await wrapper.vm.$nextTick()

		expect(emitted.at(-1)?.[1].uom).toBe('Hour')
		expect(document.activeElement).toBe(nextCell.element)
		expect(cell.element.contains(window.getSelection()!.anchorNode)).toBe(false)
	})
})
