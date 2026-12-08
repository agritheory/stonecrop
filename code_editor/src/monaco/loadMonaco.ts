// The linter reads Monaco's worker files themselves, which have no default export; Vite's `?worker`
// import supplies one (the worker's constructor).
/* oxlint-disable import/default */
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import CssWorker from 'monaco-editor/languages/features/css/css.worker?worker'
import HtmlWorker from 'monaco-editor/languages/features/html/html.worker?worker'
import JsonWorker from 'monaco-editor/languages/features/json/json.worker?worker'
import TsWorker from 'monaco-editor/languages/features/typescript/ts.worker?worker'
/* oxlint-enable import/default */
import type * as Monaco from 'monaco-editor'

import { type MonacoWorker, workerFor } from './workerFor'

const workers: Record<MonacoWorker, new (options?: { name?: string }) => Worker> = {
	editor: EditorWorker,
	css: CssWorker,
	html: HtmlWorker,
	json: JsonWorker,
	typescript: TsWorker,
}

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
		environment.getWorker = (_workerId, label) => new workers[workerFor(label)]({ name: label })
	}
	return import('monaco-editor')
}
