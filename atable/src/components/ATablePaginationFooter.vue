<template>
	<tfoot v-if="showFooter" class="atable-pagination" :class="{ 'atable-pagination--failed': firstPageFailed }">
		<tr>
			<td :colspan="columnCount">
				<div v-if="firstPageFailed" class="atable-load-failed">
					<p class="load-error-title">Couldn't load records.</p>
					<p class="load-error-detail">{{ errorMessage }}</p>
					<button type="button" class="atable-pagination-btn" :disabled="loading" @click="onRetry">Try again</button>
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
					<!-- While a page loads the buttons are aria-disabled, not disabled: a disabled button drops focus. -->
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

const isUsable = (button: HTMLButtonElement | null): button is HTMLButtonElement =>
	button !== null && button.isConnected && !button.disabled

/**
 * Keeps focus on the paging controls after a page turn. When the pressed button has just become
 * disabled (Next on the last page, Previous on the first), focus moves to the other button, or to
 * the completion note when no button is left, rather than falling back to the document body.
 */
const keepFocus = async (pressed: HTMLButtonElement | null, other: HTMLButtonElement | null) => {
	await nextTick()
	if (isUsable(pressed)) {
		if (document.activeElement !== pressed) pressed.focus()
	} else if (isUsable(other)) {
		other.focus()
	} else {
		completeNote.value?.focus()
	}
}

const runPaging = async (pressed: HTMLButtonElement | null, other: HTMLButtonElement | null, turn: () => unknown) => {
	if (props.loading) return
	const hadFocus = pressed !== null && document.activeElement === pressed
	await turn()
	if (hadFocus) await keepFocus(pressed, other)
}

const onPrev = () => {
	void runPaging(prevButton.value, nextButton.value, props.prev)
}

const onNext = () => {
	void runPaging(nextButton.value, prevButton.value, props.next)
}

const onRetry = () => {
	void props.retry?.()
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

/* Focused only by script, when paging leaves no button to hold focus. */
.completion-note:focus {
	outline: none;
}

.atable-pagination-btn[aria-disabled='true'] {
	cursor: progress;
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

.atable-pagination-btn:hover:not(:disabled) {
	background: var(--sc-btn-hover);
}

.atable-pagination-btn:focus-visible {
	outline: 2px solid var(--sc-input-active-border-color);
	outline-offset: 1px;
}

.atable-pagination-btn:disabled {
	cursor: not-allowed;
	background: var(--sc-gray-5);
	color: var(--sc-gray-50);
	border-color: var(--sc-gray-20);
	opacity: 1;
}
</style>
