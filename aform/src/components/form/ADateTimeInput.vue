<template>
	<div class="adate_time" :class="{ 'aform_form-element': label }">
		<template v-if="mode === 'display'">
			<span class="aform_display-value">{{ displayValue }}</span>
		</template>
		<div v-else class="adate_time_fields">
			<input
				:id="uuid"
				v-model="timeData.hours"
				:aria-label="partLabel('hours')"
				type="text"
				inputmode="numeric"
				:disabled="mode === 'read'"
				@paste="pasteInput($event, true)"
				@focus="focusInput"
				@blur="confirmTime"
				@keydown.enter.prevent="confirmTime"
				@keydown.up.prevent="tick('hours')"
				@keydown.down.prevent="tick('hours', -1)" />
			<span class="colon" aria-hidden="true">:</span>
			<input
				v-model="timeData.minutes"
				:aria-label="partLabel('minutes')"
				type="text"
				inputmode="numeric"
				:disabled="mode === 'read'"
				@paste="pasteInput"
				@focus="focusInput"
				@blur="confirmTime"
				@keydown.enter.prevent="confirmTime"
				@keydown.up.prevent="tick('minutes')"
				@keydown.down.prevent="tick('minutes', -1)" />
			<span v-if="useSeconds" class="colon" aria-hidden="true">:</span>
			<input
				v-if="useSeconds"
				v-model="timeData.seconds"
				:aria-label="partLabel('seconds')"
				type="text"
				inputmode="numeric"
				:disabled="mode === 'read'"
				@paste="pasteInput"
				@focus="focusInput"
				@blur="confirmTime"
				@keydown.enter.prevent="confirmTime"
				@keydown.up.prevent="tick('seconds')"
				@keydown.down.prevent="tick('seconds', -1)" />
			<select
				v-if="!allowMilitaryTime"
				ref="meridiem-selector"
				v-model="meridiem"
				:aria-label="partLabel('AM or PM')"
				class="aform-select meridiem-selector"
				:disabled="mode === 'read'"
				@change="confirmTime">
				<option value="AM">AM</option>
				<option value="PM">PM</option>
			</select>
		</div>
		<label v-if="label" class="aform_field-label" :for="mode === 'display' ? undefined : uuid">{{ label }}</label>
	</div>
</template>

<script setup lang="ts">
import { parseTimeOfDay } from '@stonecrop/utilities'
import { computed, ref, reactive, useTemplateRef, watch, onMounted } from 'vue'

const {
	allowMilitaryTime = false,
	defaultHours = 12,
	defaultMinutes = 0,
	defaultSeconds = 0,
	defaultMeridiem = 'AM',
	useSeconds = true,
	label,
	ariaLabel,
	mode = 'edit',
	uuid,
	'onUpdate:modelValue': updateListener,
} = defineProps<{
	allowMilitaryTime?: boolean
	defaultHours?: number
	defaultMinutes?: number
	defaultSeconds?: number
	defaultMeridiem?: string
	useSeconds?: boolean
	/** The field's label, shown when the widget is a form field */
	label?: string
	/** Names the boxes for a screen reader in place of `label`, without showing it, as `aria-label` */
	ariaLabel?: string
	mode?: 'edit' | 'read' | 'display' | string
	/** Ties the label to the hours input */
	uuid?: string
	/** The caller's `update:modelValue` listener. With one, the widget holds the caller's time, empty included. */
	'onUpdate:modelValue'?: (value: string | null) => void
}>()

// Whether the widget holds a caller's time, as a form field's does. A bound widget shows an empty time
// as empty boxes and writes nothing until someone types; an unbound one, inside ADateSelection, starts
// at its `default*` time as it always has. Read from the declared listener, never from a value arriving.
const bound = computed(() => Boolean(updateListener))

// The time a form field holds, as a time of day: `HH:MM:SS`, or `HH:MM` without seconds. It is read as a table's
// time cell reads it (`parseTimeOfDay`): Postgres' `HH:MM:SS.ffffff`, a `timetz` value with its offset, and a
// 12-hour `2:15 PM` all show as the time they write. Written only on a user's edit that changes
// the time, so mounting the widget, or leaving it unchanged, never marks the record as edited.
const modelValue = defineModel<string | null>()

// `get-time` carries the widget's CURRENT VALUE, not a commit: it fires once as the widget
// mounts and again on every blur, Enter, arrow key and meridiem change — five times during one
// ordinary edit. `source` is what lets a parent tell the start-up announcement apart from a real
// user edit; without it a parent has nothing to key on and must guess from the value alone.
const emit = defineEmits<{
	'get-time': [
		{
			hours: number
			minutes: number
			seconds: number
			meridiem: string
			militaryTime: number
			source: 'init' | 'user'
		},
	]
}>()

// Each box's accessible name: its part with the field's label, as "Delivery Time minutes". The label element
// names only the hours box it points at, so without this the other boxes and the AM/PM choice have no name.
const partLabel = (part: string) => {
	const name = ariaLabel || label
	return name ? `${name} ${part}` : part.charAt(0).toUpperCase() + part.slice(1)
}

const meridiemSelector = useTemplateRef<HTMLSelectElement>('meridiem-selector')

const timeData = reactive({
	hours: String(defaultHours).padStart(2, '0'),
	minutes: String(defaultMinutes).padStart(2, '0'),
	seconds: String(defaultSeconds).padStart(2, '0'),
})

const meridiem = ref(defaultMeridiem == 'AM' ? 'AM' : 'PM')

const parseTime = (value: unknown): { hours: number; minutes: number; seconds: number } | undefined => {
	if (typeof value !== 'string') return undefined
	const time = parseTimeOfDay(value)
	return time ? { hours: time.hour, minutes: time.minute, seconds: time.second } : undefined
}

// A box's number, or undefined when it holds anything but one or two digits.
const boxNumber = (box: string): number | undefined => (/^\s*\d{1,2}\s*$/.test(box) ? Number(box) : undefined)

// The time of day a bound widget's boxes write, or undefined when they write none. A 12-hour clock also reads
// 13–23 as the afternoon and 0 as midnight, as typed by someone used to a 24-hour one: 13 is 1 PM, not 12:30 AM.
const typedTime = (): { hours: number; minutes: number; seconds: number } | undefined => {
	const hours = boxNumber(timeData.hours)
	const minutes = boxNumber(timeData.minutes)
	const seconds = useSeconds ? boxNumber(timeData.seconds) : 0
	if (hours === undefined || minutes === undefined || seconds === undefined) return undefined
	if (hours > 23 || minutes > 59 || seconds > 59) return undefined
	if (allowMilitaryTime || hours === 0 || hours > 12) return { hours, minutes, seconds }
	return { hours: meridiem.value === 'PM' ? (hours % 12) + 12 : hours % 12, minutes, seconds }
}

const pad = (n: number) => String(n).padStart(2, '0')

// Shows the record's time in the widget's own clock.
const showTime = (time: { hours: number; minutes: number; seconds: number }) => {
	if (allowMilitaryTime) {
		timeData.hours = pad(time.hours)
	} else {
		meridiem.value = time.hours >= 12 ? 'PM' : 'AM'
		timeData.hours = pad(time.hours % 12 === 0 ? 12 : time.hours % 12)
	}
	timeData.minutes = pad(time.minutes)
	timeData.seconds = pad(time.seconds)
}

// A bound widget with no time to show, its record's emptied or another record's come in without one.
const clearTime = () => {
	timeData.hours = ''
	timeData.minutes = ''
	timeData.seconds = ''
	meridiem.value = 'AM'
}

// The boxes the widget shows: the seconds only with `useSeconds`.
const shownBoxes = () => [timeData.hours, timeData.minutes, ...(useSeconds ? [timeData.seconds] : [])]

const isEmpty = () => shownBoxes().every(box => box === '')

watch(
	modelValue,
	value => {
		const time = parseTime(value)
		if (time) showTime(time)
		else if (bound.value) clearTime()
	},
	{ immediate: true }
)

const displayValue = computed(() => {
	if (!parseTime(modelValue.value)) return bound.value ? '' : (modelValue.value ?? '')
	const time = [timeData.hours, timeData.minutes, ...(useSeconds ? [timeData.seconds] : [])].join(':')
	return allowMilitaryTime ? time : `${time} ${meridiem.value}`
})

const writeModel = (militaryTime: number) => {
	const minutes = Number(timeData.minutes)
	const seconds = useSeconds ? Number(timeData.seconds) : 0
	const held = parseTime(modelValue.value)
	if (held && held.hours === militaryTime && held.minutes === minutes && (!useSeconds || held.seconds === seconds)) {
		return
	}
	const time = [pad(militaryTime), pad(minutes), ...(useSeconds ? [pad(seconds)] : [])].join(':')
	modelValue.value = time
}

onMounted(() => {
	emitTime('init')
})

const confirmTime = () => {
	if (bound.value && shownBoxes().some(box => box === '')) {
		// Emptying any box of a time the record holds empties the field: it holds null, as every field
		// someone empties does, never the start of the box's unit. A field already empty stays as it is.
		if (parseTime(modelValue.value)) {
			modelValue.value = null
			return
		}
		// Leaving a bound widget's empty boxes is not an edit: there is no time to write.
		if (isEmpty()) return
	}

	// Typing into an empty field, a box left empty beside one typed in is the start of its unit: 12 AM, :00.
	if (bound.value) {
		if (timeData.hours === '') timeData.hours = allowMilitaryTime ? '00' : '12'
		if (timeData.minutes === '') timeData.minutes = '00'
		if (timeData.seconds === '') timeData.seconds = '00'

		// A field writes only a time someone typed. A box that holds no time (a letter, `after lunch`, 75 minutes)
		// writes nothing, and the boxes go back to the time the record holds.
		const time = typedTime()
		if (!time) {
			const held = parseTime(modelValue.value)
			if (held) showTime(held)
			else clearTime()
			return
		}
		showTime(time)
		emitTime('user')
		return
	}

	// An unbound widget's box is held to its unit, as it always has been: an empty or unreadable box is the end of it.
	const maxHours = allowMilitaryTime ? 23 : 12
	const minHours = allowMilitaryTime ? 0 : 1
	let hours = Number(timeData.hours)
	let minutes = Number(timeData.minutes)
	let seconds = Number(timeData.seconds)

	if (isNaN(hours) || timeData.hours === '' || hours > maxHours) hours = maxHours
	if (!allowMilitaryTime && hours < minHours) hours = minHours
	if (isNaN(minutes) || timeData.minutes === '' || minutes > 59) minutes = 59
	if (isNaN(seconds) || timeData.seconds === '' || seconds > 59) seconds = 59

	timeData.hours = String(hours).padStart(2, '0')
	timeData.minutes = String(minutes).padStart(2, '0')
	timeData.seconds = String(seconds).padStart(2, '0')

	emitTime('user')
}

const emitTime = (source: 'init' | 'user') => {
	const hours = Number(timeData.hours)
	const minutes = Number(timeData.minutes)
	const seconds = Number(timeData.seconds)
	const militaryTime = allowMilitaryTime
		? hours
		: meridiem.value === 'PM'
			? hours === 12
				? 12
				: hours + 12
			: hours % 12
	emit('get-time', {
		hours,
		minutes,
		seconds,
		source,
		meridiem: meridiem.value,
		militaryTime,
	})
	if (source === 'user') writeModel(militaryTime)
}

const focusInput = (event: FocusEvent) => {
	const target = event.target
	if (target instanceof HTMLInputElement) {
		target.select()
	}
}

const tick = (target: 'hours' | 'minutes' | 'seconds', amount = 1) => {
	const maxHours = allowMilitaryTime ? 23 : 12
	const minHours = allowMilitaryTime ? 0 : 1
	const startMeridiem = meridiem.value

	if (target == 'hours') {
		const oldHours = Number(timeData.hours)
		timeData.hours = String(oldHours + amount)
		if ((oldHours == 11 && Number(timeData.hours) == 12) || (oldHours == 12 && Number(timeData.hours) == 11)) {
			changeMeridiem()
		}
	} else if (target == 'minutes') {
		timeData.minutes = String(Number(timeData.minutes) + amount)
	} else if (target == 'seconds') {
		timeData.seconds = String(Number(timeData.seconds) + amount)
	}

	const prevHours = Number(timeData.hours)

	if (Number(timeData.seconds) < 0) timeData.minutes = String(Number(timeData.minutes) - 1)
	else if (Number(timeData.seconds) > 59) timeData.minutes = String(Number(timeData.minutes) + 1)

	if (Number(timeData.minutes) < 0) timeData.hours = String(prevHours - 1)
	else if (Number(timeData.minutes) > 59) timeData.hours = String(prevHours + 1)

	const newRawHours = Number(timeData.hours)
	if (!allowMilitaryTime && newRawHours !== prevHours) {
		if ((prevHours === 11 && newRawHours === 12) || (prevHours === 12 && newRawHours === 11)) {
			changeMeridiem()
		}
	}

	timeData.hours = String(formatTime(Number(timeData.hours), minHours, maxHours)).padStart(2, '0')
	timeData.minutes = String(formatTime(Number(timeData.minutes), 0, 59)).padStart(2, '0')
	timeData.seconds = String(formatTime(Number(timeData.seconds), 0, 59)).padStart(2, '0')

	// Crossing noon or midnight is a new time of day, reported only once every box has wrapped:
	// reported as the meridiem flips, it would carry 11:60 as 12:60.
	if (meridiem.value !== startMeridiem) emitTime('user')
}

watch(
	() => timeData.hours,
	(newVal, oldVal) => {
		timeData.hours = Number(newVal) > 99 ? oldVal : newVal
	}
)
watch(
	() => timeData.minutes,
	(newVal, oldVal) => {
		timeData.minutes = Number(newVal) > 99 ? oldVal : newVal
	}
)
watch(
	() => timeData.seconds,
	(newVal, oldVal) => {
		timeData.seconds = Number(newVal) > 99 ? oldVal : newVal
	}
)

const formatTime = (target: number, min: number, max: number): number => {
	if (target > max) return min
	else if (target < min) return max
	return target
}

const changeMeridiem = () => {
	meridiem.value = meridiem.value == 'PM' ? 'AM' : 'PM'
}

// Whether the browser's locale writes a time on a 12-hour clock, as `formatTimeOfDay` shows one in a table's cell.
const localeUses12Hours = () => {
	const { hourCycle } = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions()
	return hourCycle === 'h11' || hourCycle === 'h12'
}

const pasteInput = (event: ClipboardEvent, pasteAllFields = false) => {
	event.stopPropagation()
	event.preventDefault()

	const clipboardData = event.clipboardData
	if (!clipboardData) return
	const pasted = clipboardData.getData('Text').trim()

	// A pasted time of day (`2:30 PM`, `14:30`, `14.30`, `9pm`) sets that time, whichever box it lands in: its
	// afternoon is never dropped by reading only its digits. Where the locale uses a 12-hour clock, an hour from 1 to
	// 12 without AM or PM keeps the field's own, as typing it does: `2:30` in an evening field is 2:30 PM. Every other
	// time sets the field's AM/PM: it names one, its hour is 0 or 13–23, or the locale writes `9:30` for the morning.
	// Seconds are refused in a field with no box to show them.
	const time = parseTime(pasted)
	if (time) {
		if (!useSeconds && time.seconds !== 0) return
		const namesMeridiem = /[ap]\.?\s*m?\.?$/i.test(pasted)
		if (!allowMilitaryTime && !namesMeridiem && time.hours >= 1 && time.hours <= 12 && localeUses12Hours()) {
			time.hours = meridiem.value === 'PM' ? (time.hours % 12) + 12 : time.hours % 12
		}
		showTime(time)
		confirmTime()
		return
	}

	// Anything else is taken only as digits, as typing takes it. Text that isn't one (`after lunch`, `3x`) is
	// refused, and the field stays as it was: it never empties a box, which would empty the field on leaving it.
	// One or two digits pasted into the hours box set only the hours, as typing them does; a longer run such as
	// `1430` spreads across the boxes, its AM/PM read as a time's is.
	let pastedData = pasted
	if (pasteAllFields && !/^\d{1,2}$/.test(pastedData)) {
		if (!/^\d{3,6}$/.test(pastedData)) return
		if (pastedData.length % 2 != 0) pastedData = '0' + pastedData
		pastedData = pastedData.padEnd(6, '0')
		if (!useSeconds && pastedData.slice(4, 6) !== '00') return

		timeData.seconds = pastedData.slice(4, 6)
		timeData.minutes = pastedData.slice(2, 4)
		timeData.hours = pastedData.slice(0, 2)
		if (!allowMilitaryTime && !localeUses12Hours()) meridiem.value = Number(timeData.hours) >= 12 ? 'PM' : 'AM'
		confirmTime()
		if (!allowMilitaryTime) meridiemSelector.value?.focus()
	} else {
		if (!/^\d{1,2}$/.test(pastedData)) return
		const target = event.target
		if (target instanceof HTMLInputElement) {
			target.value = pastedData
			target.dispatchEvent(new Event('input'))
		}
	}
}
</script>

<style scoped>
.adate_time {
	width: auto;
	padding: 10px;
	box-sizing: border-box;
	font-size: 1rem;
	background: var(--sc-input-field-background);
}
/* A form field's label straddles its boxes' top border, as every field's label straddles its input's:
   the boxes start at the label's offset, not below the widget's own padding. */
.adate_time.aform_form-element {
	padding: var(--sc-form-label-offset) 0 0;
	background: none;
}
/* Solid form surface behind the label, as on the currency and quantity groups: the shared gradient masks
   only the label's top half, and below it the boxes' side edges and the gaps between them run through the text. */
.adate_time.aform_form-element > .aform_field-label {
	background: var(--sc-form-background);
}
.adate_time_fields {
	display: flex;
	align-items: stretch;
	gap: 5px;
	justify-content: flex-start;
}
.adate_time_fields > input {
	width: 2.5rem;
	min-width: 2.5rem;
	flex: 0 0 auto;
	padding: 0.25rem 0.15rem;
	text-align: center;
	background: var(--sc-input-field-background);
	border: 1px solid var(--sc-input-border-color);
	color: var(--sc-cell-text-color);
	border-radius: var(--sc-border-radius);
}
.adate_time_fields > input:focus,
.meridiem-selector:focus {
	outline: 1px solid var(--sc-input-active-border-color);
	outline-offset: -1px;
}
.meridiem-selector {
	flex: 0 0 auto;
	width: auto;
	min-width: 5.5rem;
	margin-left: 6px;
	padding: 0.25rem 1.75rem 0.25rem 0.5rem;
	cursor: pointer;
	user-select: none;
	background: var(--sc-input-field-background);
	border: 1px solid var(--sc-input-border-color);
	color: var(--sc-cell-text-color);
	border-radius: var(--sc-border-radius);
	font-size: 1rem;
}
.adate_time_segment {
	display: flex;
	flex-direction: column;
	width: 40px;
}
.colon {
	display: flex;
	align-items: normal;
}
.aform_form-btn {
	cursor: pointer;
}
.aform-select {
	box-sizing: border-box;
	min-height: auto;
}
</style>
