/** Monaco's background workers, by the language service each one runs. */
export type MonacoWorker = 'editor' | 'css' | 'html' | 'json' | 'typescript'

/**
 * The worker Monaco needs for a label it passes to `MonacoEnvironment.getWorker`.
 *
 * Once `getWorker` is set, Monaco sends every label through it and never falls back to its own
 * workers, so a label missing here loses that language's checking with only a console message.
 */
export function workerFor(label: string): MonacoWorker {
	switch (label) {
		case 'json':
			return 'json'
		case 'css':
		case 'scss':
		case 'less':
			return 'css'
		case 'html':
		case 'handlebars':
		case 'razor':
			return 'html'
		case 'typescript':
		case 'javascript':
			return 'typescript'
		default:
			return 'editor'
	}
}
