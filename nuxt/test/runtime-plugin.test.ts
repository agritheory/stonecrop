import { GQL_SCALAR_MAP, WELL_KNOWN_SCALARS } from '@stonecrop/schema'
import { describe, expect, it, vi } from 'vitest'
import { type App, createApp } from 'vue'

vi.mock('nuxt/app', async () => {
	const { createMemoryHistory, createRouter } = await import('vue-router')
	const router = createRouter({ history: createMemoryHistory(), routes: [] })
	return { defineNuxtPlugin: (plugin: unknown) => plugin, useRouter: () => router }
})

type FakeNuxtApp = { vueApp: App }

// `defineNuxtPlugin` is mocked to return its argument, so the default export is the plugin object.
const { default: plugin } = (await import('../src/runtime/plugin')) as unknown as {
	default: { setup: (nuxt: FakeNuxtApp) => void }
}

const setUp = () => {
	const app = createApp({})
	plugin.setup({ vueApp: app })
	return app
}

describe('the runtime plugin', { tags: ['unit', 'nuxt'] }, () => {
	it('registers every component the doctype generator gives a scalar', () => {
		const app = setUp()

		const generated = new Set(Object.values({ ...GQL_SCALAR_MAP, ...WELL_KNOWN_SCALARS }).map(field => field.component))
		expect(generated.has('ACodeEditor')).toBe(true)
		expect([...generated].filter(name => !app.component(name))).toEqual([])
	})

	it('registers the block editor a rich-text field names', () => {
		expect(setUp().component('AEditor')).toBeDefined()
	})
})
