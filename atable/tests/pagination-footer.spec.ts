import { config, flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'

vi.mock('@vueuse/core', async importOriginal => ({
	...(await importOriginal<typeof import('@vueuse/core')>()),
	useElementBounding: vi.fn(() => ({
		left: { value: 10 },
		bottom: { value: 60 },
		width: { value: 200 },
		height: { value: 100 },
	})),
	useDebounceFn: vi.fn(fn => fn),
	useResizeObserver: vi.fn(),
	onClickOutside: vi.fn(),
}))

vi.mock('@vueuse/components', () => ({
	vResizeObserver: vi.fn(),
	vOnClickOutside: vi.fn(),
}))

import ACell from '../src/components/ACell.vue'
import ARow from '../src/components/ARow.vue'
import ATable from '../src/components/ATable.vue'
import type { TableColumn, TableRow } from '../src/types'

const columns: TableColumn[] = [
	{ name: 'id', label: 'ID', width: '100px' },
	{ name: 'name', label: 'Name', width: '200px' },
]

const makeRows = (count: number): TableRow[] =>
	Array.from({ length: count }, (_, i) => ({ id: i + 1, name: `Row ${i + 1}` }))

const buttons = (wrapper: ReturnType<typeof mount>) =>
	wrapper.findAll('.atable-pagination-btn').map(button => ({
		label: button.text(),
		disabled: button.attributes('disabled') !== undefined,
	}))

describe('ATable pagination footer', { tags: ['component'] }, () => {
	config.global.components = { ACell, ARow }

	beforeEach(() => {
		setActivePinia(createPinia())
	})

	it('offers Next on the first page of a table with a pageSize', async () => {
		const wrapper = mount(ATable, { props: { rows: makeRows(5), columns, config: { pageSize: 2 } } })
		await flushPromises()

		expect(buttons(wrapper)).toEqual([
			{ label: 'Previous', disabled: true },
			{ label: 'Next', disabled: false },
		])

		await wrapper.findAll('.atable-pagination-btn')[1].trigger('click')
		await flushPromises()
		await wrapper.findAll('.atable-pagination-btn')[1].trigger('click')
		await flushPromises()

		// The last page offers Previous but no further Next.
		expect(buttons(wrapper)).toEqual([
			{ label: 'Previous', disabled: false },
			{ label: 'Next', disabled: true },
		])
	})

	it('offers Next on the first page when a server table already holds every page', async () => {
		const getRecords = vi.fn().mockResolvedValue({ data: makeRows(4), hasMore: false })
		const wrapper = mount(ATable, {
			props: { rows: makeRows(4), columns, config: { pageSize: 2 }, getRecords, sourceKey: 'task' },
		})
		await vi.waitFor(() => expect(getRecords).toHaveBeenCalledOnce())
		await flushPromises()

		expect(buttons(wrapper)).toEqual([
			{ label: 'Previous', disabled: true },
			{ label: 'Next', disabled: false },
		])
	})

	it('offers Next on the first page after loading every server page and going back', async () => {
		const getRecords = vi.fn().mockResolvedValueOnce({ data: makeRows(2), hasMore: true })
		const wrapper = mount(ATable, {
			props: { rows: makeRows(2), columns, config: { pageSize: 2 }, getRecords, sourceKey: 'task' },
		})
		await vi.waitFor(() => expect(getRecords).toHaveBeenCalledOnce())
		await flushPromises()

		expect(buttons(wrapper)[1]).toEqual({ label: 'Load more', disabled: false })

		// The host appends the fetched page to its rows.
		getRecords.mockImplementationOnce(async () => {
			await wrapper.setProps({ rows: makeRows(4) })
			return { data: makeRows(4).slice(2), hasMore: false }
		})
		await wrapper.findAll('.atable-pagination-btn')[1].trigger('click')
		await flushPromises()

		expect(buttons(wrapper)).toEqual([
			{ label: 'Previous', disabled: false },
			{ label: 'Next', disabled: true },
		])

		await wrapper.findAll('.atable-pagination-btn')[0].trigger('click')
		await flushPromises()

		expect(buttons(wrapper)).toEqual([
			{ label: 'Previous', disabled: true },
			{ label: 'Next', disabled: false },
		])
	})

	it('counts every loaded record in the completion note while a filter hides some', async () => {
		const getRecords = vi.fn().mockResolvedValueOnce({ data: makeRows(2), hasMore: true })
		const wrapper = mount(ATable, {
			props: { rows: makeRows(2), columns, config: { pageSize: 2 }, getRecords, sourceKey: 'task' },
		})
		await vi.waitFor(() => expect(getRecords).toHaveBeenCalledOnce())
		await flushPromises()

		getRecords.mockImplementationOnce(async () => {
			await wrapper.setProps({ rows: makeRows(4) })
			return { data: makeRows(4).slice(2), hasMore: false }
		})
		await wrapper.findAll('.atable-pagination-btn')[1].trigger('click')
		await flushPromises()

		expect(wrapper.find('.completion-note').text()).toBe('All 4 records loaded.')

		const store = (wrapper.vm as unknown as { store: { setFilter: (col: number, f: unknown) => void } }).store
		store.setFilter(1, { value: 'Row 3' })
		await flushPromises()

		expect(wrapper.findAll('tbody tr.atable-row')).toHaveLength(1)
		expect(wrapper.find('.completion-note').text()).toBe('All 4 records loaded.')
	})

	describe('keyboard focus', () => {
		const press = async (wrapper: ReturnType<typeof mount>, index: number) => {
			const button = wrapper.findAll('.atable-pagination-btn')[index]
			;(button.element as HTMLButtonElement).focus()
			await button.trigger('click')
			await flushPromises()
		}

		it('keeps focus on Load more while the next page loads and after it arrives', async () => {
			const getRecords = vi.fn().mockResolvedValueOnce({ data: makeRows(2), hasMore: true })
			const wrapper = mount(ATable, {
				props: { rows: makeRows(2), columns, getRecords, sourceKey: 'task' },
				attachTo: document.body,
			})
			await vi.waitFor(() => expect(getRecords).toHaveBeenCalledOnce())
			await flushPromises()

			let resolvePage!: () => void
			getRecords.mockImplementationOnce(
				() =>
					new Promise(resolve => {
						resolvePage = () => {
							void wrapper.setProps({ rows: makeRows(4) })
							resolve({ data: makeRows(4).slice(2), hasMore: true })
						}
					})
			)
			const loadMore = wrapper.findAll('.atable-pagination-btn')[1]
			;(loadMore.element as HTMLButtonElement).focus()
			await loadMore.trigger('click')
			await flushPromises()

			// Loading marks the button busy without disabling it, so it keeps focus.
			expect(loadMore.attributes('disabled')).toBeUndefined()
			expect(loadMore.attributes('aria-disabled')).toBe('true')
			expect(document.activeElement).toBe(loadMore.element)

			// A second press while loading does not ask again.
			await loadMore.trigger('click')
			expect(getRecords).toHaveBeenCalledTimes(2)

			resolvePage()
			await flushPromises()

			const after = wrapper.findAll('.atable-pagination-btn')[1]
			expect(after.text()).toBe('Load more')
			expect(document.activeElement).toBe(after.element)
			wrapper.unmount()
		})

		it('leaves focus where the user moved it during a slow read', async () => {
			const getRecords = vi.fn().mockResolvedValueOnce({ data: makeRows(2), hasMore: true })
			const wrapper = mount(ATable, {
				props: { rows: makeRows(2), columns, getRecords, sourceKey: 'task' },
				attachTo: document.body,
			})
			await vi.waitFor(() => expect(getRecords).toHaveBeenCalledOnce())
			await flushPromises()

			const elsewhere = document.createElement('input')
			document.body.appendChild(elsewhere)

			let resolvePage!: () => void
			getRecords.mockImplementationOnce(
				() =>
					new Promise(resolve => {
						resolvePage = () => {
							void wrapper.setProps({ rows: makeRows(4) })
							resolve({ data: makeRows(4).slice(2), hasMore: true })
						}
					})
			)
			await press(wrapper, 1)
			elsewhere.focus()

			resolvePage()
			await flushPromises()

			expect(document.activeElement).toBe(elsewhere)
			elsewhere.remove()
			wrapper.unmount()
		})

		it('leaves focus on the page when the user clicks elsewhere during a slow last read', async () => {
			const getRecords = vi.fn().mockResolvedValueOnce({ data: makeRows(2), hasMore: true })
			const wrapper = mount(ATable, {
				props: { rows: makeRows(2), columns, getRecords, sourceKey: 'task' },
				attachTo: document.body,
			})
			await vi.waitFor(() => expect(getRecords).toHaveBeenCalledOnce())
			await flushPromises()

			let resolvePage!: () => void
			getRecords.mockImplementationOnce(
				() =>
					new Promise(resolve => {
						resolvePage = () => {
							void wrapper.setProps({ rows: makeRows(4) })
							resolve({ data: makeRows(4).slice(2), hasMore: false })
						}
					})
			)
			const loadMore = wrapper.findAll('.atable-pagination-btn')[1]
			;(loadMore.element as HTMLButtonElement).focus()
			await loadMore.trigger('click')

			// A click on a blank part of the page leaves focus on the page.
			document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
			;(loadMore.element as HTMLButtonElement).blur()

			resolvePage()
			await flushPromises()

			expect(wrapper.find('.completion-note').exists()).toBe(true)
			expect(document.activeElement).toBe(document.body)
			wrapper.unmount()
		})

		it('gives Try again focus back to Load more once the retry brings rows, or keeps it if the retry fails', async () => {
			const getRecords = vi
				.fn()
				.mockRejectedValueOnce(new Error('Server down'))
				.mockRejectedValueOnce(new Error('Still down'))
				.mockResolvedValueOnce({ data: makeRows(2), hasMore: true })
			const wrapper = mount(ATable, {
				props: { rows: makeRows(2), columns, getRecords, sourceKey: 'task' },
				attachTo: document.body,
			})
			await flushPromises()

			const retry = () => wrapper.findAll('button').find(button => button.text() === 'Try again')!
			;(retry().element as HTMLButtonElement).focus()
			await retry().trigger('click')
			await flushPromises()
			expect(document.activeElement).toBe(retry().element)

			await retry().trigger('click')
			await flushPromises()
			const loadMore = wrapper.findAll('button').find(button => button.text() === 'Load more')!
			expect(document.activeElement).toBe(loadMore.element)
			wrapper.unmount()
		})

		it('moves focus to the completion note when the last Load more leaves no button', async () => {
			const getRecords = vi.fn().mockResolvedValueOnce({ data: makeRows(2), hasMore: true })
			const wrapper = mount(ATable, {
				props: { rows: makeRows(2), columns, getRecords, sourceKey: 'task' },
				attachTo: document.body,
			})
			await vi.waitFor(() => expect(getRecords).toHaveBeenCalledOnce())
			await flushPromises()

			getRecords.mockImplementationOnce(async () => {
				await wrapper.setProps({ rows: makeRows(4) })
				return { data: makeRows(4).slice(2), hasMore: false }
			})
			await press(wrapper, 1)

			expect(wrapper.findAll('.atable-pagination-btn')).toHaveLength(0)
			expect(document.activeElement).toBe(wrapper.find('.completion-note').element)
			wrapper.unmount()
		})

		it('moves focus to Previous when Next reaches the last page, and back at the first', async () => {
			const wrapper = mount(ATable, {
				props: { rows: makeRows(4), columns, config: { pageSize: 2 } },
				attachTo: document.body,
			})
			await flushPromises()

			await press(wrapper, 1)
			expect(document.activeElement).toBe(wrapper.findAll('.atable-pagination-btn')[0].element)

			await press(wrapper, 0)
			expect(document.activeElement).toBe(wrapper.findAll('.atable-pagination-btn')[1].element)
			wrapper.unmount()
		})

		it('keeps focus on Next while further pages remain', async () => {
			const wrapper = mount(ATable, {
				props: { rows: makeRows(6), columns, config: { pageSize: 2 } },
				attachTo: document.body,
			})
			await flushPromises()

			await press(wrapper, 1)
			expect(document.activeElement).toBe(wrapper.findAll('.atable-pagination-btn')[1].element)
			wrapper.unmount()
		})
	})
})
