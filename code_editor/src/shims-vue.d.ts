declare module '*.vue' {
	import { ComponentOptions } from 'vue'
	const Component: ComponentOptions
	export default Component
}

// A Vite `?worker` import: the app's own build bundles the file as a worker and hands back its constructor.
declare module '*?worker' {
	const WorkerConstructor: new (options?: { name?: string }) => Worker
	export default WorkerConstructor
}
