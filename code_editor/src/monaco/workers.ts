// The linter reads Monaco's worker files themselves, which have no default export; Vite's `?worker`
// import supplies one (the worker's constructor).
/* oxlint-disable import/default */
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import CssWorker from 'monaco-editor/languages/features/css/css.worker?worker'
import HtmlWorker from 'monaco-editor/languages/features/html/html.worker?worker'
import JsonWorker from 'monaco-editor/languages/features/json/json.worker?worker'
import TsWorker from 'monaco-editor/languages/features/typescript/ts.worker?worker'
/* oxlint-enable import/default */

import type { MonacoWorker } from './workerFor'

/** The constructor for each of Monaco's workers, built by the app's own build. */
export const workers: Record<MonacoWorker, new (options?: { name?: string }) => Worker> = {
	editor: EditorWorker,
	css: CssWorker,
	html: HtmlWorker,
	json: JsonWorker,
	typescript: TsWorker,
}
