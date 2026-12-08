import { describe, expect, it } from 'vite-plus/test'

import { workerFor } from '../src/monaco/workerFor'

// The labels Monaco 0.58 passes to `MonacoEnvironment.getWorker`, from each language's workerManager
// and the editor's own worker service. One routed to the wrong worker loses that language's checking.
describe('workerFor', { tags: ['unit'] }, () => {
	it.each([
		['json', 'json'],
		['css', 'css'],
		['scss', 'css'],
		['less', 'css'],
		['html', 'html'],
		['handlebars', 'html'],
		['razor', 'html'],
		['typescript', 'typescript'],
		['javascript', 'typescript'],
		['editorWorkerService', 'editor'],
	])('gives %s the %s worker', (label, worker) => {
		expect(workerFor(label)).toBe(worker)
	})
})
