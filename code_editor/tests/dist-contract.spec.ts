import { resolve } from 'node:path'

import { describe, expect, it } from 'vite-plus/test'

import { readDistContract } from '../../tools/test-support/dist-contract'

const packageRoot = resolve(__dirname, '..')

/**
 * Monaco stays external but is reached only through the editor's dynamic import on mount, which this
 * static walk does not follow, so `vue` is the one external it sees. The Nuxt fixture test covers
 * Monaco's side: that an app's build bundles Monaco and its workers.
 */
describe('dist contract', { tags: ['unit'] }, () => {
	it('leaves vue as the only external loaded with the package', () => {
		const { chunks, bare } = readDistContract(packageRoot)
		expect(chunks).toBeGreaterThan(0)

		expect(
			bare,
			`The set of externals changed. Monaco appearing here means it now loads with the package, ` +
				`including during server rendering.`
		).toEqual(['vue'])
	})

	it('side-effect-imports its stylesheet from the entry', () => {
		const { css } = readDistContract(packageRoot)

		expect(
			css,
			`libInjectCss no longer injects the stylesheet import. Consumers that import the package ` +
				`without also importing '@stonecrop/code-editor/styles' render unstyled, with no error.`
		).toEqual(['./assets/index.css'])
	})
})
