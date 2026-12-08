import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { setup, $fetch, useTestContext } from '@nuxt/test-utils/e2e'
import { describe, it, expect } from 'vitest'

// Runs in the `node` vitest project (see vitest.config.ts). It must NOT run under the
// Nuxt-client environment: that pulls @vue/compiler-sfc into vitest's Vite instance and
// breaks setup()'s build with "MagicString is not a constructor" (nuxt/nuxt#34645).
describe('ssr', { tags: ['e2e', 'nuxt'] }, async () => {
	await setup({
		rootDir: resolve(__dirname, 'fixtures/basic'),
	})

	it('renders the index page', async () => {
		// Get response to a server-rendered page with `$fetch`.
		const html = await $fetch('/')
		expect(html).toContain('<div>basic</div>')
	})

	it("builds a code editor's Monaco and its workers into the app, with nothing from a CDN", () => {
		const clientDir = resolve(useTestContext().nuxt!.options.buildDir, 'output/public/_nuxt')
		const files = readdirSync(clientDir)

		// Monaco's language workers are built even without code-editor's worker setup; editor.worker is
		// built only from that setup, so it is the one that proves the setup survived the build.
		for (const worker of ['editor', 'json', 'css', 'html', 'ts']) {
			expect(
				files.some(file => file.startsWith(`${worker}.worker`)),
				`${worker}.worker missing from the build`
			).toBe(true)
		}

		const scripts = files.filter(file => file.endsWith('.js'))
		const fromCdn = scripts.filter(file => readFileSync(resolve(clientDir, file), 'utf8').includes('cdn.jsdelivr.net'))
		expect(fromCdn, 'a built script still loads Monaco from jsDelivr').toEqual([])
	})
})
