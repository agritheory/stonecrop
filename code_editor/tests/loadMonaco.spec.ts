import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

// Each fake worker records which one was built, standing in for the constructor Vite's `?worker` returns.
const { fakeWorker, fakeMonaco } = vi.hoisted(() => ({
	fakeWorker: (name: string) =>
		class {
			worker = name
			label: string | undefined
			constructor(options?: { name?: string }) {
				this.label = options?.name
			}
		},
	fakeMonaco: { editor: {} },
}))

vi.mock('monaco-editor/editor/editor.worker?worker', () => ({ default: fakeWorker('editor') }))
vi.mock('monaco-editor/languages/features/css/css.worker?worker', () => ({ default: fakeWorker('css') }))
vi.mock('monaco-editor/languages/features/html/html.worker?worker', () => ({ default: fakeWorker('html') }))
vi.mock('monaco-editor/languages/features/json/json.worker?worker', () => ({ default: fakeWorker('json') }))
vi.mock('monaco-editor/languages/features/typescript/ts.worker?worker', () => ({ default: fakeWorker('typescript') }))
vi.mock('monaco-editor', () => fakeMonaco)

import { loadMonaco } from '../src/monaco/loadMonaco'

describe('loadMonaco', { tags: ['unit'] }, () => {
	afterEach(() => {
		delete self.MonacoEnvironment
	})

	it('resolves with Monaco', async () => {
		expect(await loadMonaco()).toMatchObject(fakeMonaco)
	})

	it('gives each label the worker that serves it', async () => {
		await loadMonaco()
		const getWorker = self.MonacoEnvironment!.getWorker!
		const built = async (label: string) =>
			((await getWorker('workerMain.js', label)) as unknown as { worker: string }).worker
		const labels = ['json', 'scss', 'razor', 'javascript', 'editorWorkerService']
		expect(await Promise.all(labels.map(built))).toEqual(['json', 'css', 'html', 'typescript', 'editor'])
	})

	it('names each worker after its label, as Monaco does', async () => {
		await loadMonaco()
		const worker = (await self.MonacoEnvironment!.getWorker!('workerMain.js', 'scss')) as unknown as { label?: string }
		expect(worker.label).toBe('scss')
	})

	it('downloads the worker list again after a failed download', async () => {
		// A fresh module graph whose worker list fails to download once, as on a dropped connection.
		vi.resetModules()
		let failuresLeft = 1
		vi.doMock('../src/monaco/workers', async importOriginal => {
			if (failuresLeft > 0) {
				failuresLeft--
				throw new Error('Failed to fetch dynamically imported module')
			}
			return importOriginal()
		})
		try {
			const { loadMonaco: loadMonacoAfresh } = await import('../src/monaco/loadMonaco')
			await loadMonacoAfresh()
			const worker = self.MonacoEnvironment!.getWorker!('workerMain.js', 'json') as unknown as Promise<{
				worker: string
			}>
			expect(failuresLeft).toBe(0)
			expect((await worker).worker).toBe('json')
		} finally {
			vi.doUnmock('../src/monaco/workers')
		}
	})

	it("keeps an app's own getWorker", async () => {
		const getWorker = vi.fn()
		self.MonacoEnvironment = { getWorker }
		await loadMonaco()
		expect(self.MonacoEnvironment.getWorker).toBe(getWorker)
	})

	it("keeps an app's own getWorkerUrl, which Monaco would ignore beside a getWorker", async () => {
		const getWorkerUrl = vi.fn()
		self.MonacoEnvironment = { getWorkerUrl }
		await loadMonaco()
		expect(self.MonacoEnvironment.getWorker).toBeUndefined()
		expect(self.MonacoEnvironment.getWorkerUrl).toBe(getWorkerUrl)
	})

	it("adds a getWorker to an app's environment that sets neither", async () => {
		const createTrustedTypesPolicy = vi.fn()
		self.MonacoEnvironment = { createTrustedTypesPolicy }
		await loadMonaco()
		expect(self.MonacoEnvironment.createTrustedTypesPolicy).toBe(createTrustedTypesPolicy)
		expect(self.MonacoEnvironment.getWorker).toBeTypeOf('function')
	})
})
