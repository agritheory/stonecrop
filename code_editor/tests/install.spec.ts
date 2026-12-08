import { describe, expect, it } from 'vite-plus/test'
import { createApp } from 'vue'

import { install } from '../src/index'

describe('install', { tags: ['unit'] }, () => {
	it('registers ACodeEditor', () => {
		const app = createApp({})
		install(app)
		expect(app.component('ACodeEditor')).toBeDefined()
	})
})
