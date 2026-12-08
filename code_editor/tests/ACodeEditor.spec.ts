import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { flushPromises, mount } from '@vue/test-utils'

import ACodeEditor from '../src/components/ACodeEditor.vue'

// vi.mock is hoisted above module-level declarations — vi.hoisted() ensures these
// mocks are defined before the mock factory runs.
//
// NOTE ON SCOPE: these are unit tests against a fully mocked Monaco. They verify the
// contract the component controls — value normalization, language detection, the model's
// file extension (so the TS worker treats it as .ts/.json/.py/.js), and disposal. They
// deliberately do NOT assert the `file://` URI scheme: whether that scheme actually lets
// Monaco's TS worker run getSyntacticDiagnostics without "Could not find source file"
// (see ACodeEditor.vue) is a real-worker behavior a mock cannot prove. Proving it would
// need a browser-mode integration test, which is out of scope for these unit tests.
const { mockEditorInstance, mockModel, mockMonaco, mockLoadMonaco } = vi.hoisted(() => {
	const hoistedModel = { dispose: vi.fn() }
	const hoistedEditorInstance = {
		getValue: vi.fn(() => ''),
		setValue: vi.fn(),
		updateOptions: vi.fn(),
		getModel: vi.fn(() => hoistedModel),
		onDidChangeModelContent: vi.fn(_cb => ({ dispose: vi.fn() })),
		dispose: vi.fn(),
	}
	const hoistedMonaco = {
		Uri: { parse: vi.fn((uri: string) => uri) },
		editor: {
			create: vi.fn(() => hoistedEditorInstance),
			createModel: vi.fn(() => hoistedModel),
			defineTheme: vi.fn(),
			setTheme: vi.fn(),
		},
		// Mirrors what `import('monaco-editor')` resolves with: 0.58's ESM entry exports `typescript` at
		// the top level (`esm/vs/index.js`); `languages.typescript` is deprecated and typed as a tombstone.
		languages: {},
		typescript: {
			javascriptDefaults: {
				addExtraLib: vi.fn(),
				setCompilerOptions: vi.fn(),
			},
			ScriptTarget: { ES2020: 7 },
		},
	}
	return {
		mockEditorInstance: hoistedEditorInstance,
		mockModel: hoistedModel,
		mockMonaco: hoistedMonaco,
		mockLoadMonaco: vi.fn(() => Promise.resolve(hoistedMonaco)),
	}
})

vi.mock('../src/monaco/loadMonaco', () => ({ loadMonaco: mockLoadMonaco }))

// The component imports Monaco's loader dynamically on mount, so wait for that import before the promises.
const settle = async () => {
	await vi.dynamicImportSettled()
	await flushPromises()
}

describe('ACodeEditor', { tag: 'component' }, () => {
	beforeEach(() => {
		vi.clearAllMocks()
		// clearAllMocks clears call history but not return-value overrides individual tests
		// install via mockReturnValue — re-establish the baselines so they don't leak.
		mockEditorInstance.getValue.mockReturnValue('')
		mockEditorInstance.getModel.mockReturnValue(mockModel)
		mockEditorInstance.onDidChangeModelContent.mockImplementation(_cb => ({ dispose: vi.fn() }))
		mockMonaco.editor.create.mockReturnValue(mockEditorInstance)
		mockMonaco.editor.createModel.mockReturnValue(mockModel)
		mockMonaco.Uri.parse.mockImplementation((uri: string) => uri)
		mockLoadMonaco.mockResolvedValue(mockMonaco)
	})

	it('creates the model with the correct value, language, and file extension', async () => {
		mount(ACodeEditor, {
			props: { modelValue: 'console.log("hello")', schema: { language: 'typescript' } },
		})
		await settle()
		// value + language + the .ts extension live on createModel now; create receives the model.
		expect(mockMonaco.editor.createModel).toHaveBeenCalledWith(
			'console.log("hello")',
			'typescript',
			expect.stringMatching(/\.ts$/)
		)
		expect(mockMonaco.editor.create).toHaveBeenCalledWith(
			expect.any(HTMLElement),
			expect.objectContaining({ model: mockModel })
		)
	})

	it('uses the json language and a .json model when the field declares json', async () => {
		mount(ACodeEditor, {
			props: { modelValue: '{ "foo": "bar" }', schema: { language: 'json' } },
		})
		await settle()
		expect(mockMonaco.editor.createModel).toHaveBeenCalledWith(
			'{ "foo": "bar" }',
			'json',
			expect.stringMatching(/\.json$/)
		)
	})

	it('uses a .py model extension for python', async () => {
		mount(ACodeEditor, { props: { language: 'python' } })
		await settle()
		expect(mockMonaco.editor.createModel).toHaveBeenCalledWith('', 'python', expect.stringMatching(/\.py$/))
	})

	it('falls back to a .js model extension for other languages', async () => {
		mount(ACodeEditor, { props: { language: 'javascript' } })
		await settle()
		expect(mockMonaco.editor.createModel).toHaveBeenCalledWith('', 'javascript', expect.stringMatching(/\.js$/))
	})

	it('falls back to plaintext when neither the field nor the prop declares a language', async () => {
		// `language` is the only thing that says which kind of code this is, so there is nothing to
		// infer from — plaintext highlights nothing rather than highlighting it wrong.
		mount(ACodeEditor, { props: { modelValue: 'some text' } })
		await settle()
		expect(mockMonaco.editor.createModel).toHaveBeenCalledWith('some text', 'plaintext', expect.any(String))
	})

	it("prefers the field's own language over the language prop", async () => {
		mount(ACodeEditor, { props: { schema: { language: 'json' }, language: 'python' } })
		await settle()
		expect(mockMonaco.editor.createModel).toHaveBeenCalledWith('', 'json', expect.stringMatching(/\.json$/))
	})

	it('gives each concurrently-mounted editor a distinct model URI', async () => {
		// Regression: the URI counter was declared inside <script setup>, making it per-instance
		// (always 1). Two editors mounted at once both built `file:///stonecrop-editor-1.js`, so the
		// second's createModel threw "Cannot add model because it already exists!" and only one loaded.
		// The counter must be module-scoped so every instance gets a unique URI.
		mount(ACodeEditor, { props: { language: 'javascript' } })
		mount(ACodeEditor, { props: { language: 'javascript' } })
		await settle()
		const uris = mockMonaco.editor.createModel.mock.calls.map(call => call[2])
		expect(uris).toHaveLength(2)
		expect(new Set(uris).size).toBe(2)
	})

	it('defines and applies the theme before creating the editor', async () => {
		mount(ACodeEditor)
		await settle()
		expect(mockMonaco.editor.defineTheme).toHaveBeenCalledWith('agritheory', expect.any(Object))
		expect(mockMonaco.editor.setTheme).toHaveBeenCalledWith('agritheory')
		expect(mockMonaco.editor.create).toHaveBeenCalled()
		const defineOrder = mockMonaco.editor.defineTheme.mock.invocationCallOrder[0]
		const setOrder = mockMonaco.editor.setTheme.mock.invocationCallOrder[0]
		const createOrder = mockMonaco.editor.create.mock.invocationCallOrder[0]
		expect(defineOrder).toBeLessThan(createOrder)
		expect(setOrder).toBeLessThan(createOrder)
	})

	it('registers extra libs and enables JS type-checking when extraLibs is provided', async () => {
		const libs = 'declare const record: Record<string, unknown>'
		mount(ACodeEditor, { props: { extraLibs: libs, language: 'javascript' } })
		await settle()
		const jsDefaults = mockMonaco.typescript.javascriptDefaults
		expect(jsDefaults.addExtraLib).toHaveBeenCalledWith(libs, 'ts:stonecrop.d.ts')
		expect(jsDefaults.setCompilerOptions).toHaveBeenCalledWith(expect.objectContaining({ checkJs: true }))
	})

	it('emits update:modelValue when editor content changes', async () => {
		const wrapper = mount(ACodeEditor, { props: { modelValue: '' } })
		await settle()
		// The callback registered with onDidChangeModelContent is captured in mock.calls[0][0]
		const contentChangeCb = mockEditorInstance.onDidChangeModelContent.mock.calls[0][0] as () => void
		mockEditorInstance.getValue.mockReturnValue('new content')
		contentChangeCb()
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['new content'])
	})

	it('calls setValue when modelValue changes externally', async () => {
		const wrapper = mount(ACodeEditor, { props: { modelValue: 'initial' } })
		await settle()
		mockEditorInstance.getValue.mockReturnValue('initial')
		await wrapper.setProps({ modelValue: 'externally updated' })
		expect(mockEditorInstance.setValue).toHaveBeenCalledWith('externally updated')
	})

	it('does not call setValue when the change originates from the editor itself', async () => {
		const wrapper = mount(ACodeEditor, { props: { modelValue: 'initial' } })
		await settle()
		// Clear the post-init sync call (getValue returns '' so setValue('initial') was already called once)
		mockEditorInstance.setValue.mockClear()
		const contentChangeCb = mockEditorInstance.onDidChangeModelContent.mock.calls[0][0] as () => void
		// Simulate user typing — editor value is now 'user typed this'
		mockEditorInstance.getValue.mockReturnValue('user typed this')
		contentChangeCb()
		// Parent echoes the same value back via v-model; the guard should prevent a setValue loop
		await wrapper.setProps({ modelValue: 'user typed this' })
		expect(mockEditorInstance.setValue).not.toHaveBeenCalled()
	})

	describe('a JSON field whose value is an object', () => {
		beforeEach(() => {
			// The editor holds whatever text its model was created with.
			mockMonaco.editor.createModel.mockImplementation((text: string) => {
				mockEditorInstance.getValue.mockReturnValue(text)
				return mockModel
			})
		})

		it('accepts the object without a prop type warning', async () => {
			const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
			mount(ACodeEditor, { props: { modelValue: { a: 1 }, schema: { language: 'json' } } })
			await settle()
			const propWarnings = warn.mock.calls.filter(([message]) => String(message).includes('Invalid prop'))
			warn.mockRestore()
			expect(propWarnings).toEqual([])
		})

		it('leaves the editor alone once the model shows the object as text', async () => {
			mount(ACodeEditor, { props: { modelValue: { a: 1 }, schema: { language: 'json' } } })
			await settle()
			expect(mockMonaco.editor.createModel).toHaveBeenCalledWith('{\n  "a": 1\n}', 'json', expect.any(String))
			expect(mockEditorInstance.setValue).not.toHaveBeenCalled()
		})

		it('shows an object arriving after load as text', async () => {
			const wrapper = mount(ACodeEditor, { props: { modelValue: '{}', schema: { language: 'json' } } })
			await settle()
			await wrapper.setProps({ modelValue: { b: 2 } })
			expect(mockEditorInstance.setValue).toHaveBeenCalledWith('{\n  "b": 2\n}')
		})

		it('does not reset the editor when an arriving object matches its text', async () => {
			const wrapper = mount(ACodeEditor, { props: { modelValue: '{\n  "b": 2\n}', schema: { language: 'json' } } })
			await settle()
			await wrapper.setProps({ modelValue: { b: 2 } })
			expect(mockEditorInstance.setValue).not.toHaveBeenCalled()
		})
	})

	it('sets readOnly: true when mode is read', async () => {
		mount(ACodeEditor, { props: { mode: 'read' } })
		await settle()
		expect(mockMonaco.editor.create).toHaveBeenCalledWith(
			expect.any(HTMLElement),
			expect.objectContaining({ readOnly: true })
		)
	})

	it('sets readOnly: true when mode is display', async () => {
		mount(ACodeEditor, { props: { mode: 'display' } })
		await settle()
		expect(mockMonaco.editor.create).toHaveBeenCalledWith(
			expect.any(HTMLElement),
			expect.objectContaining({ readOnly: true })
		)
	})

	it('toggles readOnly when the mode prop changes after mount', async () => {
		const wrapper = mount(ACodeEditor, { props: { mode: 'edit' } })
		await settle()
		await wrapper.setProps({ mode: 'read' })
		expect(mockEditorInstance.updateOptions).toHaveBeenCalledWith({ readOnly: true })
	})

	it('builds no editor when it is unmounted before Monaco has loaded', async () => {
		let finishLoading!: (monaco: typeof mockMonaco) => void
		mockLoadMonaco.mockReturnValueOnce(new Promise(resolve => (finishLoading = resolve)))
		const wrapper = mount(ACodeEditor)
		await settle()
		wrapper.unmount()
		finishLoading(mockMonaco)
		await settle()
		expect(mockMonaco.editor.createModel).not.toHaveBeenCalled()
		expect(mockMonaco.editor.create).not.toHaveBeenCalled()
	})

	it('disposes the editor and its model on unmount', async () => {
		const wrapper = mount(ACodeEditor)
		await settle()
		wrapper.unmount()
		expect(mockModel.dispose).toHaveBeenCalledOnce()
		expect(mockEditorInstance.dispose).toHaveBeenCalledOnce()
	})
})
