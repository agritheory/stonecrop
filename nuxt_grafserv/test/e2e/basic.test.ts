import { fileURLToPath } from 'node:url'
import { $fetch, setup } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

/**
 * E2E test for nuxt-grafserv with basic resolvers
 *
 * This test verifies that the Nuxt module works correctly with simple
 * GraphQL schemas and resolvers (without PostGraphile).
 */
describe('Basic Resolvers E2E', { tags: ['e2e', 'nuxt', 'graphql'] }, async () => {
	// Setup Nuxt with the basic fixture
	await setup({
		rootDir: fileURLToPath(new URL('../fixtures/basic', import.meta.url)),
		server: true,
		browser: false,
	})

	it('serves GraphiQL interface at /graphql/', async () => {
		const html = await $fetch('/graphql/', {
			headers: {
				Accept: 'text/html',
			},
		})

		// `$fetch` infers a wide union from the route, so narrow with a real guard: `expect(typeof ...)`
		// asserts at runtime but tells the compiler nothing.
		if (typeof html !== 'string') {
			throw new Error(`Expected an HTML string from /graphql/, got ${typeof html}`)
		}
		// A path the module doesn't serve still gets the fixture's Nuxt page, so check this one is Ruru's.
		expect(html).toContain('<title>Ruru')
	})

	it('executes simple query', async () => {
		const response = await $fetch('/graphql/', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				query: '{ hello }',
			}),
		})

		expect(response).toEqual({
			data: {
				hello: 'Hello, World!',
			},
		})
	})

	it('executes query with arguments', async () => {
		const response = await $fetch('/graphql/', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				query: '{ user(id: "1") { id name email } }',
			}),
		})

		expect(response).toEqual({
			data: {
				user: {
					id: '1',
					name: 'Alice',
					email: 'alice@example.com',
				},
			},
		})
	})

	it('executes query returning array', async () => {
		const response = await $fetch('/graphql/', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				query: '{ users { id name } }',
			}),
		})

		expect(response).toEqual({
			data: {
				users: [
					{ id: '1', name: 'Alice' },
					{ id: '2', name: 'Bob' },
				],
			},
		})
	})
})
