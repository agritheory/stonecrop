<template>
	<tfoot v-if="showFooter" class="atable-pagination" :class="{ 'atable-pagination--failed': firstPageFailed }">
		<tr>
			<td :colspan="columnCount">
				<div v-if="firstPageFailed" class="atable-load-failed">
					<p class="load-error-title">Couldn't load records.</p>
					<p class="load-error-detail">{{ errorMessage }}</p>
					<button
						ref="retryButton"
						type="button"
						class="atable-pagination-btn"
						:aria-disabled="loading || undefined"
						@click="onRetry">
						Try again
					</button>
				</div>
				<p v-else-if="hasMore" class="truncation-note">This is a partial list — more records exist on the server.</p>
				<p v-else-if="showCompleteNote" ref="completeNote" class="completion-note" tabindex="-1">
					All {{ loadedCount }} records loaded.
				</p>
				<template v-if="errorMessage && !firstPageFailed">
					<p class="load-error-note">Couldn't load more records.</p>
					<p class="load-error-detail">{{ errorMessage }}</p>
				</template>
				<div v-if="showControls && !firstPageFailed" class="atable-pagination-controls">
					<!-- While a page loads the buttons are aria-disabled, not disabled: a disabled button drops focus.
					     They look disabled and ignore presses until the page arrives. -->
					<button
						ref="prevButton"
						type="button"
						class="atable-pagination-btn"
						:disabled="!hasPrev"
						:aria-disabled="loading || undefined"
						@click="onPrev">
						Previous
					</button>
					<button
						ref="nextButton"
						type="button"
						class="atable-pagination-btn"
						:disabled="!hasNext"
						:aria-disabled="loading || undefined"
						@click="onNext">
						{{ hasMore && !hasLocalNext ? 'Load more' : 'Next' }}
					</button>
				</div>
			</td>
		</tr>
	</tfoot>
</template>

<script setup lang="ts">
import { computed, nextTick, useTemplateRef } from 'vue'

const props = defineProps<{
	columnCount: number
	showFooter: boolean
	hasMore: boolean
	hasPrev: boolean
	hasNext: boolean
	hasLocalNext: boolean
	hasEverHadMore: boolean
	loadedCount: number
	loading: boolean
	next: () => Promise<void>
	prev: () => void
	/** Why the last server read failed. */
	errorMessage?: string
	/** Whether the failed read was the first page, which the footer then stands in for. */
	firstPageFailed?: boolean
	/** Reads the first page again. */
	retry?: () => Promise<void>
}>()

const showCompleteNote = computed(() => !props.hasMore && props.hasEverHadMore)
const showControls = computed(() => props.hasNext || props.hasPrev)

const prevButton = useTemplateRef<HTMLButtonElement>('prevButton')
const nextButton = useTemplateRef<HTMLButtonElement>('nextButton')
const completeNote = useTemplateRef<HTMLParagraphElement>('completeNote')
const retryButton = useTemplateRef<HTMLButtonElement>('retryButton')

const isUsable = (element: HTMLElement | null): element is HTMLElement =>
	element !== null && element.isConnected && !(element instanceof HTMLButtonElement && element.disabled)

/** Whether focus is still on the pressed button, or has dropped to the page because that button went away. */
const focusStayed = (pressed: HTMLElement) => {
	const active = document.activeElement
	return active === null || active === document.body || active === pressed
}

/**
 * Runs a read started from one of the footer's buttons and keeps keyboard focus in the footer
 * afterwards. Once the read lands, focus goes to the first usable candidate: the pressed button
 * itself when it is still there, otherwise the next best control (the other paging button, or the
 * completion note when no button is left) rather than falling back to the document body.
 *
 * Focus is only moved when it is still on the pressed button, or has dropped to the page because that
 * button went away: if the user has moved on during a slow read, by moving focus or clicking elsewhere,
 * it is left where they put it.
 */
const runWithFocus = async (
	pressed: HTMLButtonElement | null,
	run: () => unknown,
	candidates: () => (HTMLElement | null)[]
) => {
	if (props.loading) return
	const hadFocus = pressed !== null && document.activeElement === pressed
	// A click or tap anywhere else while the page loads is moving on, so focus is left there. A page scrolled
	// since the press gets focus moved without being scrolled back to the table.
	let movedOn = false
	const onPointer = (e: Event) => {
		if (!(e.target instanceof Node) || !pressed?.contains(e.target)) movedOn = true
	}
	const scrolledFrom = [window.scrollX, window.scrollY]
	if (hadFocus) document.addEventListener('pointerdown', onPointer, true)
	try {
		await run()
	} finally {
		document.removeEventListener('pointerdown', onPointer, true)
	}
	if (!hadFocus || movedOn) return
	await nextTick()
	if (!focusStayed(pressed)) return
	const target = candidates().find(isUsable)
	const scrolled = window.scrollX !== scrolledFrom[0] || window.scrollY !== scrolledFrom[1]
	if (target && document.activeElement !== target) target.focus({ preventScroll: scrolled })
}

const onPrev = () => {
	void runWithFocus(prevButton.value, props.prev, () => [prevButton.value, nextButton.value, completeNote.value])
}

const onNext = () => {
	void runWithFocus(nextButton.value, props.next, () => [nextButton.value, prevButton.value, completeNote.value])
}

const onRetry = () => {
	// After a retry that brings rows, focus goes to Load more when there is one; if it fails again, back to Try again.
	void runWithFocus(
		retryButton.value,
		() => props.retry?.(),
		() => [nextButton.value, retryButton.value]
	)
}
</script>

<style scoped>
.atable-pagination td {
	padding: 0.75rem 0.5ch;
	border-top: 1px solid var(--sc-row-border-color);
}

.truncation-note,
.completion-note {
	margin: 0 0 0.5rem;
	font-size: var(--sc-table-font-size);
	color: var(--sc-gray-60);
}

.completion-note {
	margin-bottom: 0;
}

/* Focused by script when paging leaves no button to hold focus; the ring shows where focus went. */
.completion-note:focus-visible {
	outline: 2px solid var(--sc-input-active-border-color);
	outline-offset: 1px;
}

/* The failed first page stands in for the rows, so it reads as the table's body, not its foot. */
.atable-pagination--failed td {
	border-top: none;
}

.atable-load-failed {
	max-width: 36rem;
	margin: 2rem auto;
	text-align: center;
}

.load-error-title,
.load-error-note {
	margin: 0;
	font-size: var(--sc-table-font-size);
	color: var(--sc-brand-danger);
}

.load-error-title {
	font-weight: 600;
}

.load-error-detail {
	margin: 0.25rem 0 0.5rem;
	font-size: 0.875rem;
	color: var(--sc-gray-60);
}

.atable-load-failed .load-error-detail {
	margin: 0.5rem 0 1rem;
}

.atable-pagination-controls {
	display: flex;
	gap: 0.5rem;
}

.atable-pagination-btn {
	appearance: none;
	-webkit-appearance: none;
	box-sizing: border-box;
	padding: 0.5rem 1rem;
	background: var(--sc-btn-color);
	color: var(--sc-btn-label-color);
	border: 1px solid var(--sc-btn-border);
	border-radius: var(--sc-border-radius);
	cursor: pointer;
	font-family: var(--sc-font-family);
	font-size: var(--sc-table-font-size);
	font-weight: 400;
	line-height: 1.2;
	transition: background-color 0.15s ease;
}

.atable-pagination-btn:hover:not(:disabled, [aria-disabled='true']) {
	background: var(--sc-btn-hover);
}

.atable-pagination-btn:focus-visible {
	outline: 2px solid var(--sc-input-active-border-color);
	outline-offset: 1px;
}

/* A button waiting on a page keeps focus, so it is aria-disabled rather than disabled, but looks the same. */
.atable-pagination-btn:disabled,
.atable-pagination-btn[aria-disabled='true'] {
	cursor: not-allowed;
	background: var(--sc-gray-5);
	color: var(--sc-gray-50);
	border-color: var(--sc-gray-20);
	opacity: 1;
}

.atable-pagination-btn[aria-disabled='true'] {
	cursor: progress;
}
</style>
