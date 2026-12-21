---
title: Date Selection
description: A combined calendar and time-of-day picker for selecting a single date, a date range, and optional start/end times.
---

# Date Selection

`ADateSelection` composes a calendar (`ADatePicker`) with one or two time-of-day inputs (`ADateTimeInput`) into a single widget for picking a date — or a date range — together with a time of day. It underlies higher-level fields like `ADuration` and `ADateRange`, and it communicates purely through emitted events rather than a `v-model`, as do the `ADateTimeInput`s inside it.

## Import

```ts
import { ADateSelection } from '@stonecrop/aform'
```

## Basic

`ADateSelection` has no `v-model` — it emits `get-date` and `get-time` events (and `get-range`, when selecting a range with both start and end times) as the user interacts with the calendar and time segments. The demo below listens for `get-date` and `get-time` and displays the latest values.

::demo-panel
:::client-only
:date-selection-demo
:::

#code
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ADateSelection } from '@stonecrop/aform'

// Direct import, not via AForm — AForm resolves schema fields by string name through Vue's
// dynamic component registry, which needs @stonecrop/aform's `install` plugin registered on
// the app instance first. Direct imports skip that requirement, same as CheckboxDemo.vue.
const selectedDate = ref<string | null>(null)
const selectedTime = ref<{ hours: number; minutes: number; seconds: number; meridiem: string } | null>(null)

const handleDate = (data: { selected: string; start?: string | null; end?: string | null }) => {
	selectedDate.value = data.selected
}

const handleTime = (data: { hours: number; minutes: number; seconds: number; meridiem: string }) => {
	selectedTime.value = data
}
</script>

<template>
	<div class="stonecrop-demo">
		<ADateSelection :select-range="false" @get-date="handleDate" @get-time="handleTime" />
		<p class="stonecrop-demo__state">
			Selected date: <strong>{{ selectedDate }}</strong
			><br />
			Selected time: <strong>{{ selectedTime }}</strong>
		</p>
	</div>
</template>

<style scoped>
.stonecrop-demo__state {
	margin: 1.5rem 0 0;
	font-size: 0.85em;
}
</style>
```
::

## Usage in a schema

`ADateSelection` is registered as a schema-resolvable component and can be referenced from an AForm schema field by name:

```ts
const schema = [
	{
		fieldname: 'scheduled_for',
		kind: 'field',
		component: 'ADateSelection',
		label: 'Scheduled For',
	},
]
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { AForm } from '@stonecrop/aform'

const data = ref({ scheduled_for: null })
</script>

<template>
	<AForm :schema="schema" v-model:data="data" />
</template>
```

Because `ADateSelection` has no `v-model`, mounting it this way does not wire `scheduled_for` to the picker automatically — pair it with `@get-date` / `@get-time` (or `@get-range`) listeners at the call site to capture changes, the same way the standalone demo above does.

## API Reference

### Props

::api-data-table
---
headers: ['Name', 'Type', 'Default', 'Description']
rows:
  - ['`showDate`', '`boolean`', '`true`', 'Whether to render the `ADatePicker` calendar.']
  - ['`showTime`', '`boolean`', '`true`', 'Whether to render the (start) `ADateTimeInput` segment.']
  - ['`selectRange`', '`boolean`', '`true`', 'Whether the calendar allows selecting a start/end date range, rather than a single date.']
  - ['`showEndTime`', '`boolean`', '`false`', 'When `selectRange` and `showTime` are both `true`, also renders a second `ADateTimeInput`, labeled "End time", for the end of the range.']
  - ['`allowMilitaryTime`', '`boolean`', '`false`', 'Passed through to the `ADateTimeInput` segment(s); renders 24-hour input instead of a 12-hour segment plus AM/PM selector.']
  - ['`defaultDate`', '`string`', 'today', 'The day the `ADatePicker` calendar opens on and marks as selected, as `YYYY-MM-DD`.']
  - ['`defaultHours`', '`number`', '`12`', 'Initial hours value passed to the `ADateTimeInput` segment(s).']
  - ['`defaultMinutes`', '`number`', '`0`', 'Initial minutes value passed to the `ADateTimeInput` segment(s).']
  - ['`defaultSeconds`', '`number`', '`0`', 'Initial seconds value passed to the `ADateTimeInput` segment(s).']
  - ['`defaultMeridiem`', '`string`', "`'AM'`", 'Initial AM/PM value passed to the `ADateTimeInput` segment(s).']
  - ['`useSeconds`', '`boolean`', '`true`', 'Whether the `ADateTimeInput` segment(s) render a seconds field.']
  - ['`label`', '`string`', '—', 'The field''s label. It is not shown: it names the boxes of the time segment(s) for a screen reader.']
---
::

### Events

::api-data-table
---
headers: ['Name', 'Payload', 'Description']
rows:
  - ['`get-date`', '`{ selected: string; start?: string | null; end?: string | null }`', 'Re-emitted from the underlying `ADatePicker` whenever a day (or range endpoint) is picked, each as `YYYY-MM-DD`.']
  - ['`get-time`', '`{ hours: number; minutes: number; seconds: number; meridiem: string }`', 'Re-emitted from the start `ADateTimeInput` whenever its value changes — unless `selectRange` and `showEndTime` are both `true`, in which case time changes feed into `get-range` instead.']
  - ['`get-range`', '`{ start: Date; end: Date }`', 'Emitted only when `selectRange`, `showTime`, and `showEndTime` are all `true`. Merges the picked date range with both time segments into a start/end `Date` pair whenever either time segment changes.']
---
::

## Accessibility

The composed `ADatePicker` is one <kbd>Tab</kbd> stop and takes the keys described on the [Date Picker](/components/date-picker#accessibility) page. The composed `ADateTimeInput` segment(s) support the same numeric-input, arrow-key increment/decrement, and Enter-to-confirm behavior described on the [Date Time](/components/date-time) page. Given a `label`, a screen reader names each box of the time with it, as "Scheduled For hours". With both a start and an end time, each box also says which it belongs to, as "Lead Time start time hours" and "Lead Time end time hours", or "Start time hours" without a label. `ADateSelection` doesn't show the label or expose an `id`/`for` pairing of its own, so a visible label, and an accessible name for the group, must be supplied by the surrounding context.

Source: [`aform/src/components/form/ADateSelection.vue`](https://github.com/agritheory/stonecrop/blob/development/aform/src/components/form/ADateSelection.vue)
