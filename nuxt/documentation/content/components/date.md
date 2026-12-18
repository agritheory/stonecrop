---
title: Date
description: A single-date field with a text input and an inline calendar picker.
---

# Date

`ADate` renders a single date field: the browser's date input with a floating label, and an inline calendar (`ADatePicker`) that toggles open when the input is clicked, or opens on <kbd>Space</kbd>, <kbd>F4</kbd> or <kbd>Alt</kbd>+<kbd>Down</kbd>. The calendar closes on selection, on <kbd>Escape</kbd>, on an outside click, or when focus leaves the field, and the browser's own calendar is kept shut. Use it for any single-date field, such as due dates, birth dates or effective dates, either standalone or as a field inside an [AForm](/reference/aform) schema.

## Import

```ts
import { ADate } from '@stonecrop/aform'
```

## Basic

`v-model` binds to the selected date as an ISO `YYYY-MM-DD` string, and to `null` once the field is emptied: with its clear button, or by clearing every part of the date and leaving the field.

A date the browser can't read, with a part missing or a day the month doesn't have such as 31 February, is never saved. Leaving the field puts the last date back and says so under it. A `required` field has no clear button, and gets its date back if it is left empty.

Click the field to toggle the inline calendar: picking a date there also updates `v-model`, focus stays in the input so a date can still be typed, and a date typed while the calendar is open moves it to that day.

::demo-panel
:::client-only
:date-demo
:::

#code
```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ADate } from '@stonecrop/aform'

const deliveryDate = ref('2026-08-05')
</script>

<template>
	<div class="stonecrop-demo">
		<ADate v-model="deliveryDate" label="Delivery Date" uuid="date-demo" mode="edit" />
		<p class="stonecrop-demo__state">
			<code>v-model</code> value: <strong>{{ deliveryDate }}</strong>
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

`ADate` is usually resolved by `AForm` from a schema field with `component: 'ADate'`, rather than used directly:

```ts
const schema = [
	{
		fieldname: 'delivery_date',
		kind: 'field',
		component: 'ADate',
		label: 'Delivery Date',
	},
]
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { AForm } from '@stonecrop/aform'

const data = ref({ delivery_date: '2026-08-05' })
</script>

<template>
	<AForm :schema="schema" v-model:data="data" />
</template>
```

## API Reference

### Props

::api-data-table
---
headers: ['Name', 'Type', 'Default', 'Description']
rows:
  - ['`v-model`', '`string | null`', 'none', 'The selected date, as an ISO `YYYY-MM-DD` string, or `null` once emptied.']
  - ['`label`', '`string`', "`'Date'`", 'Label rendered next to the input, and named in the clear button and in the note about a date put back.']
  - ['`required`', '`boolean`', '`false`', 'Marks the input as required (`edit` mode only), hides the clear button, and puts the date back if the field is left empty.']
  - ['`mode`', "`'edit' | 'read' | 'display'`", "`'edit'`", 'See [Modes](#modes) below.']
  - ['`uuid`', '`string`', 'none', "`id`/`for` pair linking the input to its label. Nothing generates one, so the pairing exists only when you pass it."]
  - ['`validation`', '`{ errorMessage: string }`', '—', 'Not read by this component. Inside `AForm`, `errorMessage` words an error a trigger reports on this field without a message (`setError(field)`); it is never shown on its own.']
  - ['`errors`', '`string[]`', '—', 'Dynamic validation errors (e.g. from a trigger). Shown joined with `; `, followed by the note about a date put back while there is one, and nothing is shown without either. Inside `AForm` they arrive already worded: an error reported without a message carries the `validation.errorMessage` of its field.']
---
::

### Modes

::api-data-table
---
headers: ['Mode', 'Rendering']
rows:
  - ['`edit`', "Interactive date input; clicking it opens an inline calendar for date selection."]
  - ['`read`', "Same input, disabled: the calendar does not open, since disabled inputs don't fire clicks."]
  - ['`display`', "Static text showing the day in the user's locale format (`Invalid Date` if not a `YYYY-MM-DD` day), with the label rendered below it."]
---
::

## Accessibility

The input and its label are linked via `id`/`for` (backed by `uuid`), so the label is announced by screen readers on focus. `required` sets the native `required` attribute, so unsupported submission is caught by the browser's built-in validation UI in addition to any schema-level validation. A click opens the inline calendar with focus staying in the input, so a date can still be typed.

The keys that open the browser's own calendar in Chrome, <kbd>Space</kbd>, <kbd>F4</kbd> and <kbd>Alt</kbd>+<kbd>Down</kbd>, open the inline calendar instead, with focus on the field's day; the calendar's own keys are on the [Date Picker](/components/date-picker#accessibility) page. Picking a day or pressing <kbd>Escape</kbd> closes it and returns focus to the input, and it also closes on an outside click or when focus leaves the field.

The clear button is named for the field, such as "Clear Delivery Date", comes after the input in the Tab order, and can be hit across at least 24px square. The note about a date put back is announced as it appears and, when the field has a `uuid`, is linked to the input as its description. It does not mark the input invalid: it reports what the field did, not a problem with the date.

The input tells a screen reader that it opens a dialog (`aria-haspopup`), and the calendar is a dialog named by the field's label. A date input cannot take the `combobox` role, so unlike `ADateTime` and `ADateRange` the input does not announce whether the calendar is open, and plain <kbd>Down</kbd> steps the focused part of the date rather than opening the calendar.

Source: [`aform/src/components/form/ADate.vue`](https://github.com/agritheory/stonecrop/blob/development/aform/src/components/form/ADate.vue)
