// @stonecrop/nuxt documentation site
// Nuxt + @nuxt/content docs with integrated public playground (grafserv + DocBuilder)
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import NuxtGrafserv, { type ModuleOptions as GrafservOptions } from '@stonecrop/nuxt-grafserv'

import NuxtStonecrop from '../src/module'
import { contentRoutes, indexSectionPaths } from './content-routes'

// @nuxtjs/mdc's remark/rehype pipeline (behind @nuxt/content) depends on a chain of small CJS
// utilities — remark-gfm, remark-emoji, remark-mdc, remark-rehype, rehype-raw, parse5,
// unist-util-visit, unified, debug, extend — none of which are resolvable via normal Node
// resolution from this app root: pnpm's strict dependency isolation only lets a package
// require() its own declared dependencies, and these are transitive (nested several layers
// under @nuxtjs/mdc, itself nested under @nuxt/content). @nuxtjs/mdc hints Vite to pre-bundle
// them via a `pkg > dep` nested-path syntax, but that hint doesn't resolve under pnpm's
// symlinked layout either, so Vite falls back to serving them raw via `@fs` — which skips
// esbuild's CJS-to-ESM interop shim and breaks with "does not provide an export named 'default'"
// the first time any of the plain `import x from 'x'` usages inside them actually executes.
//
// Fixed by resolving each one's real path the same way Node itself would — by chaining
// createRequire through the actual dependency graph (@nuxt/content -> @nuxtjs/mdc -> the
// utility) — and aliasing the bare specifier directly to that resolved path. This walks the
// real, version-correct resolution Node already knows how to do, rather than guessing at a
// pnpm store path (which can have multiple versions of the same package, e.g. `debug`).
const localRequire = createRequire(import.meta.url)
const mdcRequire = createRequire(createRequire(localRequire.resolve('@nuxt/content')).resolve('@nuxtjs/mdc'))
const mdcTransitiveDeps = [
	'remark-gfm',
	'remark-emoji',
	'remark-mdc',
	'remark-rehype',
	'rehype-raw',
	'parse5',
	'unist-util-visit',
	'unified',
	'debug',
	'extend',
]
const mdcDepAliases = Object.fromEntries(mdcTransitiveDeps.map(name => [name, mdcRequire.resolve(name)]))

export default defineNuxtConfig({
	compatibilityDate: '2026-01-01',

	modules: ['@nuxt/content', NuxtStonecrop, NuxtGrafserv, 'nuxt-graphql-middleware'],

	stonecrop: {
		docbuilder: true,
		docbuilderPublic: true,
		doctypesDir: 'doctypes',
	},

	grafserv: {
		type: 'schema' as const,
		schema: './server/schema.graphql',
		resolvers: './server/resolvers.ts',
		url: '/graphql/',
		graphiql: true,
	} as GrafservOptions,

	graphqlMiddleware: {
		graphqlEndpoint: 'https://countries.trevorblades.com/graphql',
		downloadSchema: 'dev-only',
		autoImportPatterns: ['./app/graphql/**/*.graphql'],
	},

	app: {
		head: {
			htmlAttrs: { lang: 'en' },
			titleTemplate: '%s | Stonecrop',
			link: [{ rel: 'icon', type: 'image/svg+xml', href: '/assets/stonecrop-logo-solid.svg' }],
		},
	},

	imports: {
		transform: {
			exclude: [
				/[\\/]node_modules[\\/]/,
				/[\\/](aform|atable|desktop|schema|stonecrop|utilities|themes|rockfoil|casl_middleware|graphql_client|graphql_middleware|node_editor|code_editor|block_editor)[\\/](dist|src)[\\/]/,
			],
		},
	},

	content: {
		experimental: {
			sqliteConnector: 'native',
		},
		build: {
			markdown: {
				highlight: {
					langs: ['js', 'jsx', 'json', 'ts', 'tsx', 'vue', 'css', 'html', 'bash', 'md', 'mdc', 'yaml', 'graphql'],
				},
			},
		},
	},

	css: [
		'@stonecrop/themes/default.css',
		fileURLToPath(new URL('../example-host.css', import.meta.url)),
		'@stonecrop/desktop/styles',
		'@stonecrop/atable/styles',
		'@stonecrop/node-editor/styles',
		'~/assets/css/main.css',
		'~/assets/css/playground-common.css',
	],

	components: [{ path: '~/components', global: true }],

	// Read here, where the content folder is on disk, for the trailing-slash middleware.
	runtimeConfig: {
		public: {
			docsIndexPaths: indexSectionPaths(),
		},
	},

	devtools: { enabled: true },

	devServer: {
		port: 3002,
		host: 'localhost',
	},

	prerender: {
		routes: contentRoutes(),
	},

	routeRules: {
		'/playground/**': { ssr: true, prerender: false },
		'/docbuilder/**': { ssr: true, prerender: false },
		'/graphql/**': { ssr: true, prerender: false },
		'/api/_stonecrop/**': { ssr: true, prerender: false },
	},

	nitro: {
		storage: {
			cache: {
				driver: 'memory',
			},
		},
		externals: {
			external: ['grafast', 'grafserv', 'grafserv/h3/v1', 'graphile-config', 'debug'],
		},
	},

	// Vite keys its optimize cache on dep version, not dist content, so rebuilding a workspace
	// package would leave the server on a stale pre-bundle (e.g. ASemverInput missing). Force a
	// fresh re-optimize each dev start.
	vite: {
		optimizeDeps: {
			force: true,
			// Not @stonecrop/code-editor: its Monaco worker imports (`?worker`) only build outside the pre-bundler.
			include: [
				'pinia',
				'@stonecrop/aform',
				'@stonecrop/schema',
				'@stonecrop/desktop',
				'@stonecrop/stonecrop',
				'@stonecrop/utilities',
				'@stonecrop/atable',
				'@stonecrop/block-editor',
				'@stonecrop/node-editor',
			],
		},
		resolve: {
			dedupe: ['vue'],
			alias: mdcDepAliases,
		},
	},

	typescript: { strict: true },
})
