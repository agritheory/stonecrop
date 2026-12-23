import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { List } from 'immutable'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { install as installAForm } from '@stonecrop/aform'
import { DRAFT_RECORD_ID, Doctype, Registry, Stonecrop, getGlobalTriggerEngine } from '@stonecrop/stonecrop'

import Desktop from '../../src/components/Desktop.vue'
import type { RouteAdapter } from '../../src/types'

import { makeStonecropPlugin } from './desktop.helpers'

const text = (fieldname: string) => ({ kind: 'field' as const, fieldname, label: fieldname, component: 'ATextInput' })

const adapterFor = (recordId: string): RouteAdapter => ({
	getCurrentDoctype: () => 'order',
	getCurrentRecordId: () => recordId,
	getCurrentView: () => 'record',
	navigate: vi.fn(),
})

const element = (wrapper: VueWrapper, fieldname: string) =>
	wrapper.find(`input[id$="-${fieldname}"]`).element as HTMLInputElement

// Typed without waiting for Vue to re-render, as a script or the browser's autofill does.
const fillNow = (wrapper: VueWrapper, fieldname: string, value: string) => {
	const input = element(wrapper, fieldname)
	input.value = value
	input.dispatchEvent(new Event('input', { bubbles: true }))
}

const shown = (wrapper: VueWrapper) =>
	Object.fromEntries(
		['above', 'customer', 'below', 'note'].map(fieldname => [fieldname, element(wrapper, fieldname).value])
	)

describe('Desktop, a rule that sets another field', { tags: ['component'] }, () => {
	let registry: Registry
	let stonecrop: Stonecrop
	let pinia: ReturnType<typeof createPinia>

	beforeEach(() => {
		pinia = createPinia()
		setActivePinia(pinia)
		registry = new Registry()
		stonecrop = new Stonecrop(registry)
		const workflow = { states: ['draft'], actions: { save: { label: 'Save', selfTransition: true } } }
		const fields = List([
			{ ...text('id'), primaryKey: true },
			text('above'),
			text('customer'),
			text('below'),
			text('note'),
		])
		registry.addDoctype(new Doctype('order', fields, workflow))
	})

	afterEach(() => {
		getGlobalTriggerEngine().registerDoctypeActions('order', { customer: [] })
		Registry._root = undefined as any
		Stonecrop._root = undefined as any
	})

	const open = async (recordId: string) => {
		stonecrop.addRecord('order', 'o-1', { id: 'o-1', above: 'old', customer: 'Ada', below: 'old', note: 'old' })
		const wrapper = mount(Desktop, {
			props: { routeAdapter: adapterFor(recordId) },
			global: {
				plugins: [makeStonecropPlugin(registry, stonecrop), pinia, { install: installAForm }],
				stubs: { ActionSet: true, SheetNav: true, CommandPalette: true },
			},
		})
		await flushPromises()
		if (recordId === DRAFT_RECORD_ID) {
			for (const [fieldname, value] of Object.entries({ above: 'old', customer: 'Ada', below: 'old', note: 'old' })) {
				fillNow(wrapper, fieldname, value)
				// oxlint-disable-next-line eslint/no-await-in-loop -- one field at a time, each re-rendered before the next
				await flushPromises()
			}
		}
		return wrapper
	}

	const whenCustomerChanges = (rule: (context: any) => void) => {
		const engine = getGlobalTriggerEngine()
		engine.registerAction('customerRule', rule)
		engine.registerDoctypeActions('order', { customer: ['customerRule'] })
	}

	describe.each([
		['a saved record', 'o-1'],
		['a new record', DRAFT_RECORD_ID],
	])('on %s', (_name, recordId) => {
		it.each(['above', 'below'])('keeps what the rule set, in the field %s the edited one', async target => {
			const wrapper = await open(recordId)
			whenCustomerChanges(({ set }) => set(target, 'from rule'))
			fillNow(wrapper, 'customer', 'Bea')
			await flushPromises()

			expect(shown(wrapper)).toEqual({
				above: 'old',
				customer: 'Bea',
				below: 'old',
				note: 'old',
				[target]: 'from rule',
			})
		})

		it.each(['above', 'below'])(
			'keeps it in the field %s when another field is filled in the same go',
			async target => {
				const wrapper = await open(recordId)
				whenCustomerChanges(({ set }) => set(target, 'from rule'))
				fillNow(wrapper, 'customer', 'Bea')
				fillNow(wrapper, 'note', 'typed')
				await flushPromises()

				expect(shown(wrapper)).toEqual({
					above: 'old',
					customer: 'Bea',
					below: 'old',
					note: 'typed',
					[target]: 'from rule',
				})
			}
		)

		it('takes a field typed after the rule set it, in the same go', async () => {
			const wrapper = await open(recordId)
			whenCustomerChanges(({ set }) => set('below', 'from rule'))
			fillNow(wrapper, 'customer', 'Bea')
			fillNow(wrapper, 'below', 'typed')
			await flushPromises()

			expect(shown(wrapper).below).toBe('typed')
		})

		it('lets the rule replace a field typed before it ran, in the same go', async () => {
			const wrapper = await open(recordId)
			whenCustomerChanges(({ set }) => set('below', 'from rule'))
			fillNow(wrapper, 'below', 'typed')
			fillNow(wrapper, 'customer', 'Bea')
			fillNow(wrapper, 'note', 'typed')
			await flushPromises()

			expect(shown(wrapper)).toEqual({ above: 'old', customer: 'Bea', below: 'from rule', note: 'typed' })
		})

		it('takes a field changed and set back in the same go', async () => {
			const wrapper = await open(recordId)
			fillNow(wrapper, 'customer', 'Bea')
			fillNow(wrapper, 'customer', 'Ada')
			await flushPromises()

			expect(shown(wrapper).customer).toBe('Ada')
		})

		it('keeps a rule that corrects the edited field itself', async () => {
			const wrapper = await open(recordId)
			whenCustomerChanges(({ set, afterValue }) => set('customer', String(afterValue).toUpperCase()))
			fillNow(wrapper, 'customer', 'Bea')
			fillNow(wrapper, 'note', 'typed')
			await flushPromises()

			expect(shown(wrapper)).toEqual({ above: 'old', customer: 'BEA', below: 'old', note: 'typed' })
		})
	})
})
