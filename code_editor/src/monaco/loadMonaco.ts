import type * as Monaco from 'monaco-editor'

import { workerFor } from './workerFor'

/**
 * Loads Monaco from the app's own build, after telling it where its workers are.
 *
 * A function rather than a module that sets this up on load: code-editor declares only its `.vue`
 * and `.css` files as having side effects, so a production build drops a setup nothing calls. An app
 * that already gives Monaco its workers keeps its own setup.
 */
export async function loadMonaco(): Promise<typeof Monaco> {
	const environment = (self.MonacoEnvironment ??= {})
	if (!environment.getWorker && !environment.getWorkerUrl) {
		// The editor imports this file lazily, and this file imports the workers lazily, so the worker
		// files sit two lazy imports from any page. Nuxt prefetches everything one lazy import away.
		const workersLoaded = import('./workers')
		environment.getWorker = async (_workerId, label) => {
			const { workers } = await workersLoaded
			return new workers[workerFor(label)]({ name: label })
		}
	}
	return import('monaco-editor')
}
