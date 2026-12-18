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

	it("doesn't have a page without a code editor download Monaco's workers", async () => {
		const clientDir = resolve(useTestContext().nuxt!.options.buildDir, 'output/public/_nuxt')
		const workerFiles = readdirSync(clientDir).filter(file => file.includes('.worker'))
		expect(workerFiles).toHaveLength(5)

		const html = await $fetch<string>('/')
		const links = [...html.matchAll(/<link[^>]*>/g)].map(match => match[0])
		expect(
			links.some(link => link.includes('rel="modulepreload"')),
			'the page carries no resource hints to check'
		).toBe(true)
		expect(links.filter(link => workerFiles.some(file => link.includes(file)))).toEqual([])
	})
})
