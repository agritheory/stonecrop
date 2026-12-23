# Change Log - @stonecrop/aform

## 0.67.1

### Patch Changes

- @stonecrop/atable@0.67.1
  - @stonecrop/schema@0.67.1
  - @stonecrop/themes@0.67.1
  - @stonecrop/utilities@0.67.1

## 0.67.0

### Minor Changes

- dfb3c4a: A list table keeps each row's open panel, open picker and edited marks with that row when rows move or come back from the app, matching the rows that come back by the new `identityField` prop, which a Stonecrop form sets from its rows' doctype key.
  
  A new row's open panel and picker close on its first save if that save also moves, adds or removes a row.
  
  Duplicate leaves the field named by `identityField` empty on the copy.
  
  The store's `rowKeys` holds each row's key, in the order of `rows`, for pages that draw their own rows.

### Patch Changes

- Updated dependencies [dfb3c4a]
  - @stonecrop/atable@0.67.0
  - @stonecrop/schema@0.67.0
  - @stonecrop/themes@0.67.0
  - @stonecrop/utilities@0.67.0

## 0.66.7

### Patch Changes

- Updated dependencies [7941b6c]
  - @stonecrop/atable@0.66.7
  - @stonecrop/schema@0.66.7
  - @stonecrop/themes@0.66.7
  - @stonecrop/utilities@0.66.7

## 0.66.6

### Patch Changes

- @stonecrop/atable@0.66.6
  - @stonecrop/schema@0.66.6
  - @stonecrop/themes@0.66.6
  - @stonecrop/utilities@0.66.6

## 0.66.5

### Patch Changes

- Updated dependencies [e341a60]
  - @stonecrop/atable@0.66.5
  - @stonecrop/schema@0.66.5
  - @stonecrop/themes@0.66.5
  - @stonecrop/utilities@0.66.5

## 0.66.4

### Patch Changes

- 2831b4c: A screen reader names each box of a Duration field's start and end times with the field's label and which time it is, as "Lead Time start time hours" in place of "Hours", through a new `label` on `ADateSelection` and `aria-label` on `ADateTimeInput`.
- @stonecrop/atable@0.66.4
  - @stonecrop/schema@0.66.4
  - @stonecrop/themes@0.66.4
  - @stonecrop/utilities@0.66.4

## 0.66.3

### Patch Changes

- Updated dependencies [7e125da]
  - @stonecrop/atable@0.66.3
  - @stonecrop/schema@0.66.3
  - @stonecrop/themes@0.66.3
  - @stonecrop/utilities@0.66.3

## 0.66.2

### Patch Changes

- @stonecrop/atable@0.66.2
  - @stonecrop/schema@0.66.2
  - @stonecrop/themes@0.66.2
  - @stonecrop/utilities@0.66.2

## 0.66.1

### Patch Changes

- Updated dependencies [800e0f9]
  - @stonecrop/atable@0.66.1
  - @stonecrop/schema@0.66.1
  - @stonecrop/themes@0.66.1
  - @stonecrop/utilities@0.66.1

## 0.66.0

### Patch Changes

- Updated dependencies [857e344]
  - @stonecrop/atable@0.66.0
  - @stonecrop/schema@0.66.0
  - @stonecrop/themes@0.66.0
  - @stonecrop/utilities@0.66.0

## 0.65.12

### Patch Changes

- Updated dependencies [3077815]
  - @stonecrop/atable@0.65.12
  - @stonecrop/schema@0.65.12
  - @stonecrop/themes@0.65.12
  - @stonecrop/utilities@0.65.12

## 0.65.11

### Patch Changes

- Updated dependencies [7735d2f]
- Updated dependencies [7735d2f]
  - @stonecrop/atable@0.65.11
  - @stonecrop/schema@0.65.11
  - @stonecrop/themes@0.65.11
  - @stonecrop/utilities@0.65.11

## 0.65.10

### Patch Changes

- Updated dependencies [7ffab47]
  - @stonecrop/atable@0.65.10
  - @stonecrop/schema@0.65.10
  - @stonecrop/themes@0.65.10
  - @stonecrop/utilities@0.65.10

## 0.65.9

### Patch Changes

- 921db1b: Pasting into a time field's boxes sets the time that was pasted. A whole time such as `2:30 PM`, `14:30`, `14.30` or `9pm` sets that time, afternoon included, whichever box it's pasted into. Where the browser's locale uses a 12-hour clock, a time that names no AM or PM is read as if typed: `2:30` pasted into an evening field is 2:30 PM, while `14:30` is 2:30 PM in any field. Where it uses a 24-hour clock, `9:30` is always the morning. One or two digits pasted into the hours box set only the hours, keeping the minutes and seconds, as typing them does. Pasted text that isn't a time, such as `after lunch`, or that the field can't hold, such as `2:30:45` in a field without seconds, is refused, and the field keeps its time instead of being emptied. `parseTimeOfDay` now also reads a time written with dots, as Finnish, Danish and Indonesian write one, so a table's time cells and filters take `14.30` too.
- Updated dependencies [921db1b]
  - @stonecrop/atable@0.65.9
  - @stonecrop/utilities@0.65.9
  - @stonecrop/schema@0.65.9
  - @stonecrop/themes@0.65.9

## 0.65.8

### Patch Changes

- Updated dependencies [72cd541]
  - @stonecrop/atable@0.65.8
  - @stonecrop/schema@0.65.8
  - @stonecrop/themes@0.65.8
  - @stonecrop/utilities@0.65.8

## 0.65.7

### Patch Changes

- Updated dependencies [649626f]
  - @stonecrop/atable@0.65.7
  - @stonecrop/schema@0.65.7
  - @stonecrop/themes@0.65.7
  - @stonecrop/utilities@0.65.7

## 0.65.6

### Patch Changes

- Updated dependencies [1e8d9a9]
  - @stonecrop/atable@0.65.6
  - @stonecrop/schema@0.65.6
  - @stonecrop/themes@0.65.6
  - @stonecrop/utilities@0.65.6

## 0.65.5

### Patch Changes

- Updated dependencies [92f39fb]
  - @stonecrop/atable@0.65.5
  - @stonecrop/schema@0.65.5
  - @stonecrop/themes@0.65.5
  - @stonecrop/utilities@0.65.5

## 0.65.4

### Patch Changes

- bfbddaf: Bundles and source maps are rebuilt with Rolldown 1.3, which generates slightly different code; behaviour is unchanged.
- Updated dependencies [bfbddaf]
  - @stonecrop/atable@0.65.4
  - @stonecrop/schema@0.65.4
  - @stonecrop/themes@0.65.4
  - @stonecrop/utilities@0.65.4

## 0.65.3

### Patch Changes

- Updated dependencies [9bb58ff]
  - @stonecrop/atable@0.65.3
  - @stonecrop/schema@0.65.3
  - @stonecrop/themes@0.65.3
  - @stonecrop/utilities@0.65.3

## 0.65.2

### Patch Changes

- Updated dependencies [3ea1315]
  - @stonecrop/atable@0.65.2
  - @stonecrop/schema@0.65.2
  - @stonecrop/themes@0.65.2
  - @stonecrop/utilities@0.65.2

## 0.65.1

### Patch Changes

- Updated dependencies [1f4db8c]
  - @stonecrop/atable@0.65.1
  - @stonecrop/schema@0.65.1
  - @stonecrop/themes@0.65.1
  - @stonecrop/utilities@0.65.1

## 0.65.0

### Patch Changes

- @stonecrop/atable@0.65.0
  - @stonecrop/schema@0.65.0
  - @stonecrop/themes@0.65.0
  - @stonecrop/utilities@0.65.0

## 0.64.13

### Patch Changes

- @stonecrop/atable@0.64.13
  - @stonecrop/schema@0.64.13
  - @stonecrop/themes@0.64.13
  - @stonecrop/utilities@0.64.13

## 0.64.12

### Patch Changes

- c89fc9f: A screen reader announces each part of a time field by name. The hours, minutes and seconds boxes and the AM/PM choice are each named with the part and the field's label, as "Delivery Time minutes", where only the hours box was named before. The hours box is now named "Delivery Time hours" rather than "Delivery Time", so a test that finds the field by its label needs updating. Without a label, as in a date picker's time, they are named "Hours", "Minutes", "Seconds" and "AM or PM". The colons between the boxes are no longer read out.
- @stonecrop/atable@0.64.12
  - @stonecrop/schema@0.64.12
  - @stonecrop/themes@0.64.12
  - @stonecrop/utilities@0.64.12

## 0.64.11

### Patch Changes

- Updated dependencies [c3badb6]
  - @stonecrop/atable@0.64.11
  - @stonecrop/schema@0.64.11
  - @stonecrop/themes@0.64.11
  - @stonecrop/utilities@0.64.11

## 0.64.10

### Patch Changes

- @stonecrop/atable@0.64.10
  - @stonecrop/schema@0.64.10
  - @stonecrop/themes@0.64.10
  - @stonecrop/utilities@0.64.10

## 0.64.9

### Patch Changes

- Updated dependencies [3b604a7]
  - @stonecrop/atable@0.64.9
  - @stonecrop/schema@0.64.9
  - @stonecrop/themes@0.64.9
  - @stonecrop/utilities@0.64.9

## 0.64.8

### Patch Changes

- Updated dependencies [0801054]
  - @stonecrop/atable@0.64.8
  - @stonecrop/schema@0.64.8
  - @stonecrop/themes@0.64.8
  - @stonecrop/utilities@0.64.8

## 0.64.7

### Patch Changes

- Updated dependencies [a57e9ea]
  - @stonecrop/atable@0.64.7
  - @stonecrop/schema@0.64.7
  - @stonecrop/themes@0.64.7
  - @stonecrop/utilities@0.64.7

## 0.64.6

### Patch Changes

- 5c068c2: Source maps no longer list a Vue component's source twice, so they are smaller and map every line as before.
- Updated dependencies [5c068c2]
  - @stonecrop/atable@0.64.6
  - @stonecrop/schema@0.64.6
  - @stonecrop/themes@0.64.6
  - @stonecrop/utilities@0.64.6

## 0.64.5

### Patch Changes

- Updated dependencies [118e33a]
  - @stonecrop/atable@0.64.5
  - @stonecrop/schema@0.64.5
  - @stonecrop/themes@0.64.5
  - @stonecrop/utilities@0.64.5

## 0.64.4

### Patch Changes

- Updated dependencies [47d6267]
  - @stonecrop/atable@0.64.4
  - @stonecrop/schema@0.64.4
  - @stonecrop/themes@0.64.4
  - @stonecrop/utilities@0.64.4

## 0.64.3

### Patch Changes

- f8f7632: A time of day now shows and is entered as a time (#568). A doctype generated from a table with a `time` column drew it with a text box, so a form showed `09:30:00.000000`, took any text in its place and offered no way to pick a time, and a table showed the same text. The `Time` scalar now maps to `ADateTimeInput`, whose hour, minute and second boxes read the stored time and write it back as `HH:MM:SS`, and a table shows a time column's value as the user's locale writes a time, such as `9:30 AM`. Both read a time with the new `parseTimeOfDay`, which also reads a 12-hour `2:15 PM`. A box typed with no time in it writes nothing, and on a 12-hour clock `13` is 1 PM. A time column without its own `format` is filtered by the time its cells show, and a time typed into a cell, as `2:30 PM` or `14:30`, is saved as `HH:MM:SS`.
- Updated dependencies [f8f7632]
  - @stonecrop/schema@0.64.3
  - @stonecrop/atable@0.64.3
  - @stonecrop/utilities@0.64.3
  - @stonecrop/themes@0.64.3

## 0.64.2

### Patch Changes

- Updated dependencies [e7fd193]
  - @stonecrop/atable@0.64.2
  - @stonecrop/schema@0.64.2
  - @stonecrop/themes@0.64.2
  - @stonecrop/utilities@0.64.2

## 0.64.1

### Patch Changes

- Updated dependencies [482838d]
  - @stonecrop/atable@0.64.1
  - @stonecrop/schema@0.64.1
  - @stonecrop/themes@0.64.1
  - @stonecrop/utilities@0.64.1

## 0.64.0

### Minor Changes

- 2329cf2: Login adds a show/hide control on the password field with inline SVG icons and accessible labels.

### Patch Changes

- @stonecrop/atable@0.64.0
  - @stonecrop/schema@0.64.0
  - @stonecrop/themes@0.64.0
  - @stonecrop/utilities@0.64.0

## 0.63.2

### Patch Changes

- Updated dependencies [f7adf77]
  - @stonecrop/atable@0.63.2
  - @stonecrop/schema@0.63.2
  - @stonecrop/themes@0.63.2
  - @stonecrop/utilities@0.63.2

## 0.63.1

### Patch Changes

- Updated dependencies [be171da]
  - @stonecrop/atable@0.63.1
  - @stonecrop/schema@0.63.1
  - @stonecrop/themes@0.63.1
  - @stonecrop/utilities@0.63.1

## 0.63.0

### Minor Changes

- d4ab494: BREAKING: Login requires `identity` and `authenticate`, adds `loginIdentities` and `useLoginPreset`, and replaces the inert forgot-password control with an `alternateSignIn` slot. A Login without `headerSubtitle` now shows no subtitle, and the email field no longer has a "name@example.com" placeholder. `loginFailed` carries the rejection from `authenticate`. The alternate-sign-in slot renders outside the form and receives the typed identity, not the password.

### Patch Changes

- @stonecrop/atable@0.63.0
  - @stonecrop/schema@0.63.0
  - @stonecrop/themes@0.63.0
  - @stonecrop/utilities@0.63.0

## 0.62.8

### Patch Changes

- 630f170: Fields filled in one go, as a script run from the browser console or a test that types into the page fills them, now all keep their new text (#559). Each edit was built on the record the form was last handed, which its host hands back only on the next render, so every field filled before then went back to its old value and only the last kept its text. This happened to text boxes, fields inside a fieldset, two amounts that share a currency and fields in expanded table rows. Each edit now lays the changes the form reported before the next render over the record it was handed, so the edits before it are kept, as is a value the host wrote into that record itself, such as a field it fills when another changes. An edit its host declined is not carried into an edit made after the form has re-rendered; an edit made before then, in the same go, still carries it. One case isn't covered yet: an amount that a script changes and then sets back to its old value in the same go keeps the value it was changed to.
- @stonecrop/atable@0.62.8
  - @stonecrop/schema@0.62.8
  - @stonecrop/themes@0.62.8
  - @stonecrop/utilities@0.62.8

## 0.62.7

### Patch Changes

- @stonecrop/atable@0.62.7
  - @stonecrop/schema@0.62.7
  - @stonecrop/themes@0.62.7
  - @stonecrop/utilities@0.62.7

## 0.62.6

### Patch Changes

- 7fc5400: A dropdown, or a price's currency picker, now shows the results for what's in its box (#554). A search that asks a server could answer after a newer one, and its results replaced the newer list: typing "Eur" quickly could end with the list showing the results for "E". Each search's answer is now kept only while it is still the latest, and picking an option or closing the list drops any answer still on its way.
  
  While the list shows "Loading results...", ↓ and Enter have nothing to pick, so typing "Eur" and pressing ↓ Enter before it answers no longer picks from the previous search's results.
- @stonecrop/atable@0.62.6
  - @stonecrop/schema@0.62.6
  - @stonecrop/themes@0.62.6
  - @stonecrop/utilities@0.62.6

## 0.62.5

### Patch Changes

- f49ef15: A field drawn with `ADateTimeInput` or `ABadge` now shows the value its record holds (#548).
  
  `ADateTimeInput` binds a time of day with `v-model`: it reads `HH:MM`, `HH:MM:SS` or Postgres' `HH:MM:SS.ffffff`, writes `HH:MM:SS` (`HH:MM` with `useSeconds` off), and takes `label`, `mode` and `uuid`. It writes only when someone changes the time. Bound to a record with no time, it shows empty boxes and writes nothing until someone types, and it empties its boxes when the record's time is cleared or another record comes in. Emptying any box of the record's time empties the field, which then holds null. Used without `v-model`, as inside `ADateSelection`, it starts at its default time as before.
  
  Crossing noon or midnight with an arrow key is reported once every box has wrapped, so Up at 11:59 AM reports 12:00 PM, never 12:60. This applies with or without `v-model`: inside `ADateSelection` the `get-time` event no longer carries a minute or second of 60.
  
  A form field declaring `component: 'ABadge'` is drawn through a wrapper that shows the record's value as a badge under the field's label, painted as the field's `format` returns it, else from its options, as ADropdown paints it. `ABadge` itself is unchanged: its `label` is the badge's text and it defaults to `cell-fill`.
- @stonecrop/atable@0.62.5
  - @stonecrop/schema@0.62.5
  - @stonecrop/themes@0.62.5
  - @stonecrop/utilities@0.62.5

## 0.62.4

### Patch Changes

- Updated dependencies [624a7d8]
  - @stonecrop/atable@0.62.4
  - @stonecrop/schema@0.62.4
  - @stonecrop/themes@0.62.4
  - @stonecrop/utilities@0.62.4

## 0.62.3

### Patch Changes

- Updated dependencies [ce11081]
  - @stonecrop/atable@0.62.3
  - @stonecrop/schema@0.62.3
  - @stonecrop/themes@0.62.3
  - @stonecrop/utilities@0.62.3

## 0.62.2

### Patch Changes

- 6ad5ee5: A fieldset's indent no longer reaches forms nested deeper inside it. Only the form a fieldset or a linked record holds directly is indented, with its thinner left border. A table's expanded row inside a fieldset now starts its fields where it would outside one, instead of 8px further right.
- @stonecrop/atable@0.62.2
  - @stonecrop/schema@0.62.2
  - @stonecrop/themes@0.62.2
  - @stonecrop/utilities@0.62.2

## 0.62.1

### Patch Changes

- @stonecrop/atable@0.62.1
  - @stonecrop/schema@0.62.1
  - @stonecrop/themes@0.62.1
  - @stonecrop/utilities@0.62.1

## 0.62.0

### Patch Changes

- 3635b61: An empty table now shows a full-width "No data" row (or "No matching records" when filters hide every row) once its rows have loaded. When the host sets `config.addable`, the row also offers "Add row", which adds a row through `store.addRow()` and emits `row:add`. Hosts can replace the row through the `empty` slot.
  
  A doctype's table field can turn this on with `addable` in its `TableViewConfig`; AForm turns it off while the form can't edit the record.
  
  The empty row, the pagination footer and the list-expansion panel now span the same `store.columnCount`, so the footer no longer stops one column short with row actions on. A table with a pinned column that starts out empty now sizes the pinned column from its first data row once one arrives.
- Updated dependencies [3635b61]
  - @stonecrop/atable@0.62.0
  - @stonecrop/schema@0.62.0
  - @stonecrop/themes@0.62.0
  - @stonecrop/utilities@0.62.0

## 0.61.0

### Patch Changes

- Updated dependencies [3c3539d]
  - @stonecrop/schema@0.61.0
  - @stonecrop/utilities@0.61.0
  - @stonecrop/atable@0.61.0
  - @stonecrop/themes@0.61.0

## 0.60.2

### Patch Changes

- a8c9d8c: A link field now shows only the results of its latest search: with an async `filterFunction`, an earlier search that answered after a later one replaced the later one's matches, so typing a name quickly could leave the matches for its first few letters on screen. An older search also no longer clears the loading state while the latest is still pending.
- @stonecrop/atable@0.60.2
  - @stonecrop/schema@0.60.2
  - @stonecrop/themes@0.60.2
  - @stonecrop/utilities@0.60.2

## 0.60.1

### Patch Changes

- 35ea6ea: A field's static `validation.errorMessage` is no longer shown as an error on its own. Before, a field with one showed it on every record, valid or not, and marked its input `aria-invalid`, so a "Validation message" set in DocBuilder sat on every record and a screen reader announced the field as invalid.
  
  The message now words an error a trigger reports without one: `setError(field)`, with the message left out, shows that field's own Validation message. AForm applies the wording before it routes errors, so a field bound to another field's part (totals sharing one currency) shows that part's own message, and fieldset children and link fields are covered too; a field component only shows the errors it is handed. `flattenFields` is generic, so it walks resolved fields as well as authored ones. DocBuilder's trigger editor shows `setError(field, message?)`, and the Validation message input says when it is shown.
- Updated dependencies [35ea6ea]
  - @stonecrop/schema@0.60.1
  - @stonecrop/atable@0.60.1
  - @stonecrop/themes@0.60.1
  - @stonecrop/utilities@0.60.1

## 0.60.0

### Minor Changes

- aea0baf: AForm reports an edit as a new record and no longer writes into the data it was given, so undo restores an edit made in the form's own expanded rows.
- aea0baf: A form that nothing listens to for `update:data` shows its fields read-only, since an edit made in it would reach no one.

### Patch Changes

- aea0baf: A table inside a form in `read` or `display` mode no longer lets its editable columns' cells be edited.
- Updated dependencies [aea0baf]
  - @stonecrop/atable@0.60.0
  - @stonecrop/schema@0.60.0
  - @stonecrop/themes@0.60.0
  - @stonecrop/utilities@0.60.0

## 0.59.0

### Patch Changes

- @stonecrop/atable@0.59.0
  - @stonecrop/schema@0.59.0
  - @stonecrop/themes@0.59.0
  - @stonecrop/utilities@0.59.0

## 0.58.4

### Patch Changes

- 07be796: A link field now shows its `errors` (or a static `validation.errorMessage`) the way text inputs do, and marks its input `aria-invalid` with `aria-describedby` pointing at the message. Embedded link fields still leave the error to their host.
- @stonecrop/atable@0.58.4
  - @stonecrop/schema@0.58.4
  - @stonecrop/themes@0.58.4
  - @stonecrop/utilities@0.58.4

## 0.58.3

### Patch Changes

- 44b7eb5: A link field now shows its open-record arrow only when it has a value, a `doctype` and an app-provided `aformLinkNavigator`. A link with no doctype (e.g. a unit stored by its name) no longer shows an arrow that does nothing but log a warning.
- @stonecrop/atable@0.58.3
  - @stonecrop/schema@0.58.3
  - @stonecrop/themes@0.58.3
  - @stonecrop/utilities@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies [4a1a274]
  - @stonecrop/atable@0.58.2
  - @stonecrop/schema@0.58.2
  - @stonecrop/themes@0.58.2
  - @stonecrop/utilities@0.58.2

## 0.58.1

### Patch Changes

- b46e712: A link field can now be emptied: clearing its text and leaving the field sets its value to `null`.
- @stonecrop/atable@0.58.1
  - @stonecrop/schema@0.58.1
  - @stonecrop/themes@0.58.1
  - @stonecrop/utilities@0.58.1

## 0.58.0

### Minor Changes

- 246be00: A field rendered by an app's own component, a table among them, may declare `parts` naming the other fields of its record it reads. AForm hands them to the component from the record it edits, so they work before the record is first saved. Stonecrop's own single-value inputs and ATable still declare none.

### Patch Changes

- Updated dependencies [246be00]
  - @stonecrop/schema@0.58.0
  - @stonecrop/atable@0.58.0
  - @stonecrop/themes@0.58.0
  - @stonecrop/utilities@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies [e816b7b]
  - @stonecrop/schema@0.57.0
  - @stonecrop/atable@0.57.0
  - @stonecrop/themes@0.57.0
  - @stonecrop/utilities@0.57.0

## 0.56.4

### Patch Changes

- Updated dependencies [e02c837]
  - @stonecrop/schema@0.56.4
  - @stonecrop/atable@0.56.4
  - @stonecrop/themes@0.56.4
  - @stonecrop/utilities@0.56.4

## 0.56.3

### Patch Changes

- @stonecrop/atable@0.56.3
  - @stonecrop/schema@0.56.3
  - @stonecrop/themes@0.56.3
  - @stonecrop/utilities@0.56.3

## 0.56.2

### Patch Changes

- @stonecrop/atable@0.56.2
  - @stonecrop/schema@0.56.2
  - @stonecrop/themes@0.56.2
  - @stonecrop/utilities@0.56.2

## 0.56.1

### Patch Changes

- @stonecrop/atable@0.56.1
  - @stonecrop/schema@0.56.1
  - @stonecrop/themes@0.56.1
  - @stonecrop/utilities@0.56.1

## 0.56.0

### Patch Changes

- @stonecrop/atable@0.56.0
  - @stonecrop/schema@0.56.0
  - @stonecrop/themes@0.56.0
  - @stonecrop/utilities@0.56.0

## 0.55.2

### Patch Changes

- @stonecrop/atable@0.55.2
  - @stonecrop/schema@0.55.2
  - @stonecrop/themes@0.55.2
  - @stonecrop/utilities@0.55.2

## 0.55.1

### Patch Changes

- @stonecrop/atable@0.55.1
  - @stonecrop/schema@0.55.1
  - @stonecrop/themes@0.55.1
  - @stonecrop/utilities@0.55.1

## 0.55.0

### Patch Changes

- @stonecrop/atable@0.55.0
  - @stonecrop/schema@0.55.0
  - @stonecrop/themes@0.55.0
  - @stonecrop/utilities@0.55.0

## 0.54.0

### Minor Changes

- 6496bcc: Number fields and number table cells take arithmetic, such as `12*3+4`, saved as `40` when you leave the box or press Enter; `options.arithmetic: false` turns it off.

### Patch Changes

- 6496bcc: `ANumericInput` no longer shows spinner arrows: a number is typed, not stepped.
- Updated dependencies [6496bcc]
- Updated dependencies [6496bcc]
  - @stonecrop/utilities@0.54.0
  - @stonecrop/atable@0.54.0
  - @stonecrop/schema@0.54.0
  - @stonecrop/themes@0.54.0

## 0.53.0

### Patch Changes

- @stonecrop/atable@0.53.0
  - @stonecrop/schema@0.53.0
  - @stonecrop/themes@0.53.0
  - @stonecrop/utilities@0.53.0

## 0.52.0

### Patch Changes

- @stonecrop/atable@0.52.0
  - @stonecrop/schema@0.52.0
  - @stonecrop/themes@0.52.0
  - @stonecrop/utilities@0.52.0

## 0.51.0

### Patch Changes

- Updated dependencies [e8842fb]
  - @stonecrop/schema@0.51.0
  - @stonecrop/atable@0.51.0
  - @stonecrop/themes@0.51.0
  - @stonecrop/utilities@0.51.0

## 0.50.1

### Patch Changes

- Updated dependencies [7d84fb8]
  - @stonecrop/atable@0.50.1
  - @stonecrop/schema@0.50.1
  - @stonecrop/themes@0.50.1
  - @stonecrop/utilities@0.50.1

## 0.50.0

### Patch Changes

- @stonecrop/atable@0.50.0
  - @stonecrop/schema@0.50.0
  - @stonecrop/themes@0.50.0
  - @stonecrop/utilities@0.50.0

## 0.49.0

### Patch Changes

- Updated dependencies [d5fbd9a]
  - @stonecrop/schema@0.49.0
  - @stonecrop/atable@0.49.0
  - @stonecrop/themes@0.49.0
  - @stonecrop/utilities@0.49.0

## 0.48.1

### Patch Changes

- Updated dependencies [620acb0]
  - @stonecrop/schema@0.48.1
  - @stonecrop/atable@0.48.1
  - @stonecrop/themes@0.48.1
  - @stonecrop/utilities@0.48.1

## 0.48.0

### Patch Changes

- d5b5a74: A money box's currency slot shows the currency's symbol, such as "$", whenever its id is an ISO 4217 code, instead of its name cut short, and `formatCurrencySymbol` in `@stonecrop/utilities` returns that symbol.
- d5b5a74: A link field or a money box's currency picker that looks up a bare id's name now only shows it, so opening a form no longer changes the record.
- Updated dependencies [d5b5a74]
  - @stonecrop/utilities@0.48.0
  - @stonecrop/atable@0.48.0
  - @stonecrop/schema@0.48.0
  - @stonecrop/themes@0.48.0

## 0.47.0

### Minor Changes

- a5df570: A field can declare `parts`, naming the fields that hold each part of its component's value, so `AQuantityInput` and `ACurrencyInput` edit a record's own quantity, unit, amount, currency and rate fields, which several fields may share.

### Patch Changes

- Updated dependencies [a5df570]
  - @stonecrop/schema@0.47.0
  - @stonecrop/atable@0.47.0
  - @stonecrop/themes@0.47.0
  - @stonecrop/utilities@0.47.0

## 0.46.1

### Patch Changes

- @stonecrop/atable@0.46.1
  - @stonecrop/schema@0.46.1
  - @stonecrop/themes@0.46.1
  - @stonecrop/utilities@0.46.1

## 0.46.0

### Patch Changes

- @stonecrop/atable@0.46.0
  - @stonecrop/schema@0.46.0
  - @stonecrop/themes@0.46.0
  - @stonecrop/utilities@0.46.0

## 0.45.1

### Patch Changes

- 6db7b3f: `AForm` gives each field an id, so a field's label and its error message are tied to its input for screen readers and label clicks.
- @stonecrop/atable@0.45.1
  - @stonecrop/schema@0.45.1
  - @stonecrop/themes@0.45.1
  - @stonecrop/utilities@0.45.1

## 0.45.0

### Patch Changes

- @stonecrop/atable@0.45.0
  - @stonecrop/schema@0.45.0
  - @stonecrop/themes@0.45.0
  - @stonecrop/utilities@0.45.0

## 0.44.0

### Minor Changes

- 358ecaf: `ACurrencyInput`'s amount box and a currency cell being edited write and read amounts with the browser's separators, as a table cell shows them (`1,234.56` in English, `1.234,56` in German), and with the currency's decimals. `options.amountMask: false` turns this off. `@stonecrop/utilities` exports the helpers: `formatCurrencyAmountInput`, `parseCurrencyAmountInput`, `currencyAmountEntryPattern` and `currencyInputFractionDigits`.
- 358ecaf: Replace read-only conversion rows on `ACurrencyInput` and `AQuantityInput` with a compact helper line when the entered unit differs from the base. Remove `stockUomLabel`, `stockQtyLabel`, `conversionFactorLabel`, `baseCurrencyLabel`, `baseAmountLabel`, and `exchangeRateLabel` props.
  
  Table quantity and currency formatters omit redundant units and use `Intl` for currency cells. Quantity column sort/filter compares on `stockQty`. `AQuantityInput` accepts negative quantities.
- 358ecaf: `ADropdown` picks a linked record when given `link`: it binds the record through `v-model:link-value` and searches with `linkFilterFunction`. `ACurrencyInput`'s currency box is one, so it shows its currency whether or not the field has a lookup, and names a bare currency id through `aformLinkResolver`, as before.
- 358ecaf: `ADropdown` sends `update:modelValue` when a choice is picked from the list or typed out in full, instead of with each keystroke, so a record never holds a partly typed value such as `Pend`. Clearing the box empties the field.
- 358ecaf: An editable quantity or currency column is edited in its cell: the number is typed in place, and the unit or currency is picked from a list opened with the cell's ▾ handle or Shift+ArrowDown. The cell editor and its lists come from `@stonecrop/aform`, which registers them when installed.

### Patch Changes

- 358ecaf: `ACurrencyInput`'s amount box and a currency cell being edited refuse a second decimal point, typed or pasted, which would leave no amount. `currencyAmountEntryPattern` allows one, followed only by digits.
- 358ecaf: `AQuantityInput`'s unit button names its list in `aria-controls`, and two quantity fields without a `uuid` no longer share element ids.
- Updated dependencies [358ecaf]
- Updated dependencies [358ecaf]
- Updated dependencies [358ecaf]
- Updated dependencies [358ecaf]
- Updated dependencies [358ecaf]
- Updated dependencies [358ecaf]
- Updated dependencies [358ecaf]
  - @stonecrop/utilities@0.44.0
  - @stonecrop/atable@0.44.0
  - @stonecrop/themes@0.44.0
  - @stonecrop/schema@0.44.0

## 0.43.0

### Patch Changes

- 63f68d7: `AQuantityInput` and `ACurrencyInput` given no value show every box empty, as they do for `null`, instead of a conversion factor or exchange rate of 1 nobody entered.
- Updated dependencies [63f68d7]
  - @stonecrop/atable@0.43.0
  - @stonecrop/schema@0.43.0
  - @stonecrop/themes@0.43.0
  - @stonecrop/utilities@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies [f5d09ad]
  - @stonecrop/atable@0.42.0
  - @stonecrop/schema@0.42.0
  - @stonecrop/themes@0.42.0
  - @stonecrop/utilities@0.42.0

## 0.41.1

### Patch Changes

- @stonecrop/atable@0.41.1
  - @stonecrop/schema@0.41.1
  - @stonecrop/themes@0.41.1
  - @stonecrop/utilities@0.41.1

## 0.41.0

### Minor Changes

- 863c853: `ASemverInput` is a text field for a SemVer 2.0.0 version such as `1.4.0-beta.2`. It holds the version as a string, or null while the box is empty or the version is half-typed, and refuses any edit that no version could start with, so a `v` prefix, a leading zero or a fourth number never gets in.

### Patch Changes

- Updated dependencies [863c853]
- Updated dependencies [863c853]
  - @stonecrop/schema@0.41.0
  - @stonecrop/atable@0.41.0
  - @stonecrop/utilities@0.41.0
  - @stonecrop/themes@0.41.0

## 0.40.0

### Minor Changes

- a5f8744: A doctype gives its starting values in one place, its `defaults`, which hold fixed data only. A field no longer has a `default` of its own: `validateDoctype` refuses one and points to `defaults`, and DocBuilder no longer offers the column. Embedded records and table rows start from their own doctype's `defaults`. The app's starting values come from one registration per doctype, `registry.registerDefaults`, whose functions run for every new record; registering a doctype a second time warns. `registry.setDefaultsLoader` and `composeNewRecord`'s `overlay` option are removed.

### Patch Changes

- Updated dependencies [a5f8744]
- Updated dependencies [a5f8744]
  - @stonecrop/schema@0.40.0
  - @stonecrop/atable@0.40.0
  - @stonecrop/themes@0.40.0
  - @stonecrop/utilities@0.40.0

## 0.39.0

### Minor Changes

- 835f62c: A fieldset's fields are now read and written as keys of the record itself, never nested under the fieldset's name, so an edit inside a fieldset reaches the form and its save, and data handed to `AForm` must hold them flat.

### Patch Changes

- 835f62c: In a dropdown list or the unit menu, the option the arrow keys highlight is now scrolled into sight, where it used to move off the screen.
- 835f62c: Dropdown lists and the quantity field's unit menu now hang straight from their field in `--sc-overlay-background` with `--sc-overlay-shadow`, without lines between items.
- 835f62c: The link, currency and plain dropdown lists and the unit menu now scroll once they reach `--sc-dropdown-max-height`, and near the window's bottom shrink to the room left below them, never under about four rows.
- 835f62c: The currency and quantity dropdowns now line up with the borders of the field they open from.
- 835f62c: `AFieldset`, the outlined groups of `AQuantityInput` and `ACurrencyInput`, and `AFormLink`'s list of matches now span exactly the width they are given, so their edges no longer run past the form and fields around them.
- 835f62c: `AFieldset` now passes validation errors to its fields, so a field inside a fieldset shows its error like any other.
- 835f62c: A fieldset that declares no `component` now renders as `AFieldset` with its label, as its type always documented, rather than as a bare form without one.
- 835f62c: A table in `AForm` now sends each edit up as the record's new rows, so an edit made after a save is saved too, and a table edit is undone and checked like any other field's.
- Updated dependencies [835f62c]
- Updated dependencies [835f62c]
- Updated dependencies [835f62c]
- Updated dependencies [835f62c]
- Updated dependencies [835f62c]
- Updated dependencies [835f62c]
  - @stonecrop/schema@0.39.0
  - @stonecrop/themes@0.39.0
  - @stonecrop/atable@0.39.0
  - @stonecrop/utilities@0.39.0

## 0.38.1

### Patch Changes

- Updated dependencies [74ea65f]
  - @stonecrop/atable@0.38.1
  - @stonecrop/schema@0.38.1
  - @stonecrop/themes@0.38.1
  - @stonecrop/utilities@0.38.1

## 0.38.0

### Patch Changes

- @stonecrop/atable@0.38.0
  - @stonecrop/schema@0.38.0
  - @stonecrop/themes@0.38.0
  - @stonecrop/utilities@0.38.0

## 0.37.0

### Patch Changes

- @stonecrop/atable@0.37.0
  - @stonecrop/schema@0.37.0
  - @stonecrop/themes@0.37.0
  - @stonecrop/utilities@0.37.0

## 0.36.0

### Minor Changes

- e673267: `ADate` holds its value as a `YYYY-MM-DD` string only, so a picked or stored day no longer shifts outside UTC, an empty field stays empty, and clearing the input no longer crashes it.
- e673267: `ADatePicker` holds a `YYYY-MM-DD` day instead of a `Date`, and `ADateSelection` takes and hands back days the same way, so an `ADatePicker` field over day data no longer shows or saves the day before outside UTC.
- e673267: `ADate` and `ADateTime` open their calendar on the date the field holds and mark it, through a new `defaultDate` prop on `ADateSelection`.
- e673267: `ADuration` holds an ISO 8601 duration such as `PT2H30M` instead of milliseconds, which an `interval` column stored as seconds, and shows the years, months and fractions of a second a stored duration holds.
- e673267: `ADate`, `ANumericInput` and the amount and quantity boxes of `ACurrencyInput` and `AQuantityInput` hold `null` once emptied, where they held an `''` that no date or number column accepts, so the date and number fields' model types now include `null`.

### Patch Changes

- e673267: aform's calendar leaves focus where it was when it appears and moves to a day set from outside, so a day can be typed into `ADate` with the calendar open, and a form showing `ADuration` keeps its focus.
- e673267: The calendar's month grid shows a month that begins on a Sunday from its 1st, and no longer repeats or drops a day around a daylight saving change.
- e673267: The calendar's range boxes read a typed day through Temporal instead of `new Date`, so `YYYY-MM-DD` is no longer a day early west of UTC, and a day that does not exist, or text not written the way the locale writes days, reads as no day.
- e673267: `ADate`, `ADateTime` and `ADateRange` open aform's calendar on Space, F4 or Alt+Down (the last two on Down too) and close it on Escape or when focus leaves, and the calendar moves by day, week, month and year from the keyboard and names each day for screen readers.
- e673267: `ACurrencyInput`, `AQuantityInput` and `ADateRange` render a `null` value, which a new record starts them at, where they threw.
- e673267: `ADate` opens only aform's calendar, keeping the browser's own shut on a click and on Space, F4 and Alt+Down, and closes aform's when focus leaves the field.
- e673267: `ADateRange` and the table's default date cell read and write each `YYYY-MM-DD` day as that day, so neither shows or saves a date a day off outside UTC.
- e673267: The calendar's range boxes and weekday letters and `ADateRange`'s field follow the user's locale, where they were US English in every locale.
- e673267: `ADateTime` starts again from today once its value is cleared from outside, where it kept the cleared date and time, opened its calendar on them and wrote them back with the next time picked.
- e673267: `ADateTime` saves the time its picker shows when only a date is picked on an empty field, where it also saved the clock's milliseconds, and its seconds when seconds were hidden.
- e673267: `ADateTime` with `useSeconds` off leaves the seconds out of its text, as its picker does.
- Updated dependencies [e673267]
- Updated dependencies [e673267]
- Updated dependencies [e673267]
- Updated dependencies [e673267]
- Updated dependencies [e673267]
- Updated dependencies [e673267]
  - @stonecrop/schema@0.36.0
  - @stonecrop/atable@0.36.0
  - @stonecrop/utilities@0.36.0
  - @stonecrop/themes@0.36.0

## 0.35.0

### Minor Changes

- 2f16a84: Components read the floor's surface, border and radius tokens instead of hard-coded colours and radii, so a host restyles them from the floor alone.
- 2f16a84: Field errors render as text rather than HTML, and each input names its error through `aria-invalid` and `aria-describedby`; `ADropdown` is announced as a combobox with its options.
- 2f16a84: A `list-expansion` table in a form opens each row as an editable form, through the `content` slot ATable now forwards to its rows.

### Patch Changes

- 2f16a84: `ACurrencyInput` and `AQuantityInput` set their text at the size, padding and colour of every other field, and the currency prefix is as wide as the symbol or name it shows.
- 2f16a84: `ACurrencyInput` and `AQuantityInput` show the `errors` prop as text, wired to their input, and no longer show an empty error box over their border.
- 2f16a84: Every field's label takes the active colour while the field holds focus, where only fields whose label follows their input did before.
- 2f16a84: Floating labels and field errors paint the form colour only above their field's border, so the field shows through below it instead of a strip of the wrong colour.
- 2f16a84: `AFormLink` shows its label in display mode, like every other field.
- 2f16a84: `AFormLink`'s navigate button draws its arrow on the field text's baseline instead of using a text glyph that sat low.
- 2f16a84: `Login`'s fields drop the browser's own inset border and draw the same one-pixel outline as every other field.
- 2f16a84: `Login` paints the form colour behind its fields, so its labels no longer show as boxes on the host page.
- 2f16a84: `Login` submits once per press and carries the `autocomplete` hints browsers read, where its misspelled attributes were ignored.
- 2f16a84: `ASegmentedControl`'s selected segment reads lighter than a darker track, which had become the form colour under the gray palette.
- Updated dependencies [2f16a84]
- Updated dependencies [2f16a84]
- Updated dependencies [2f16a84]
- Updated dependencies [2f16a84]
- Updated dependencies [2f16a84]
- Updated dependencies [2f16a84]
- Updated dependencies [2f16a84]
  - @stonecrop/atable@0.35.0
  - @stonecrop/schema@0.35.0
  - @stonecrop/themes@0.35.0
  - @stonecrop/utilities@0.35.0

## 0.34.0

### Patch Changes

- Updated dependencies [e9c340f]
  - @stonecrop/themes@0.34.0
  - @stonecrop/atable@0.34.0
  - @stonecrop/schema@0.34.0
  - @stonecrop/utilities@0.34.0

## 0.33.0

### Patch Changes

- @stonecrop/atable@0.33.0
  - @stonecrop/schema@0.33.0
  - @stonecrop/themes@0.33.0
  - @stonecrop/utilities@0.33.0

## 0.32.0

### Minor Changes

- a859205: Vue components now ship their real types — props, emits, slots and exposes — where every one of them previously resolved to `any`.
- a859205: Packages no longer ship their `src` tree, because every sourcemap already embeds the sources it names and no exports path reached it.
- a859205: Libraries now ship unminified so the consumer's bundler minifies them, and the unbundled `dist/src/**/*.js` tree is no longer published because every package's exports map already blocked it.

### Patch Changes

- Updated dependencies [a859205]
- Updated dependencies [a859205]
- Updated dependencies [a859205]
- Updated dependencies [a859205]
- Updated dependencies [a859205]
  - @stonecrop/atable@0.32.0
  - @stonecrop/utilities@0.32.0
  - @stonecrop/schema@0.32.0
  - @stonecrop/themes@0.32.0

## 0.31.0
Mon, 07 Sep 2026 08:46:18 GMT

### Updates

- [AForm] Fix ADatePicker allowing text selection when dragging across calendar cells

## 0.30.0
Thu, 27 Aug 2026 12:30:32 GMT

### Patches

- Render a link's display text in AFormLink when the server already resolved it, instead of leaving the input blank

## 0.29.0
Tue, 25 Aug 2026 08:42:39 GMT

### Patches

- Drop the unused data-theme stylesheets from the published bundle and remove var() fallbacks that disagreed with the token floor

## 0.28.0
Tue, 25 Aug 2026 08:06:54 GMT

_Version update only_

## 0.27.0
Fri, 21 Aug 2026 09:43:22 GMT

### Minor changes

- Add ASegmentedControl and ExpandButton components, and honor a field's height in AForm's layout style

## 0.26.0
Fri, 21 Aug 2026 08:57:32 GMT

### Minor changes

- Add `resolvedFieldsToColumns`, the shared rule for which resolved fields a table cell can render

## 0.25.0
Thu, 20 Aug 2026 09:10:32 GMT

### Minor changes

- ResolvedTable accepts getRecords and sourceKey, passed through to list tables so a table can fetch its own pages.

## 0.24.0
Thu, 20 Aug 2026 08:19:12 GMT

_Version update only_

## 0.23.0
Tue, 18 Aug 2026 09:16:50 GMT

### Minor changes

- Add Badge component with cell-fill and input-accent presentations for Select fields

## 0.22.0
Mon, 17 Aug 2026 19:46:36 GMT

### Minor changes

- ADate, ADateRange and ADateTime now use the shared aform input classes, and the time-entry widget formerly exported as ADateTime is now ADateTimeInput.
- The datetime picker now stays open while the time is edited, and neither ADateTime nor ADuration writes a value on first render.

## 0.21.0
Mon, 17 Aug 2026 19:08:23 GMT

_Version update only_

## 0.20.0
Mon, 17 Aug 2026 18:41:19 GMT

### Minor changes

- AFormLink now resolves and shows the display text for a link whose value is a bare FK scalar, including when the parent writes that scalar back on every update, instead of rendering an empty input with no navigation.
- AFormLink's v-model now declares the bare FK scalar it already accepted, as the new exported type AFormLinkModelValue, so binding a link straight to its column no longer reports a type error against a component that handles it.

### Updates

- Fixed Date selection in Date Picker

## 0.19.0
Mon, 17 Aug 2026 12:46:25 GMT

_Version update only_

## 0.18.0
Fri, 14 Aug 2026 08:05:46 GMT

_Version update only_

## 0.17.0
Tue, 11 Aug 2026 12:49:04 GMT

_Version update only_

## 0.16.6
Tue, 04 Aug 2026 12:14:33 GMT

_Version update only_

## 0.16.5
Mon, 03 Aug 2026 11:12:57 GMT

_Version update only_

## 0.16.4
Tue, 28 Jul 2026 09:58:37 GMT

### Patches

- [AForm] Currency Component

## 0.16.3
Wed, 22 Jul 2026 11:52:14 GMT

### Patches

- Fix defineModel object/Date defaults to factory form (repairs vue-tsc typecheck and gives each component instance its own default); externalize @vueuse and @stonecrop dependencies from the bundle; clean dist on every build

## 0.16.2
Wed, 22 Jul 2026 08:50:22 GMT

### Patches

- long text /text box input type
- TextboxInput Type

## 0.16.1
Wed, 22 Jul 2026 08:03:10 GMT

### Patches

- [AForm] Quantity Component

## 0.16.0
Wed, 22 Jul 2026 07:11:33 GMT

### Updates

- [aform] Loading component for AForm and FieldSet

## 0.15.0
Fri, 17 Jul 2026 11:29:31 GMT

### Patches

- sort package JSON

## 0.14.0
Fri, 17 Jul 2026 07:01:54 GMT

### Minor changes

- remove explicit theming on components

## 0.13.14
Wed, 01 Jul 2026 08:35:25 GMT

_Version update only_

## 0.13.13
Thu, 18 Jun 2026 12:32:33 GMT

_Version update only_

## 0.13.12
Tue, 16 Jun 2026 10:50:50 GMT

_Version update only_

## 0.13.11
Mon, 15 Jun 2026 06:52:28 GMT

_Version update only_

## 0.13.10
Thu, 11 Jun 2026 10:23:31 GMT

_Version update only_

## 0.13.9
Mon, 08 Jun 2026 13:12:21 GMT

### Minor changes

- create new resolved field types

## 0.13.8
Thu, 04 Jun 2026 12:04:15 GMT

_Version update only_

## 0.13.7
Thu, 04 Jun 2026 11:09:19 GMT

_Version update only_

## 0.13.6
Thu, 04 Jun 2026 09:33:09 GMT

_Version update only_

## 0.13.5
Tue, 02 Jun 2026 11:07:20 GMT

### Patches

- migrate linter from eslint to oxlint

## 0.13.4
Tue, 02 Jun 2026 07:09:16 GMT

### Patches

- add date-based components

## 0.13.3
Tue, 02 Jun 2026 05:55:11 GMT

_Version update only_

## 0.13.2
Thu, 28 May 2026 06:18:59 GMT

_Version update only_

## 0.13.1
Tue, 26 May 2026 14:15:00 GMT

_Version update only_

## 0.13.0
Wed, 20 May 2026 11:08:30 GMT

_Version update only_

## 0.12.8
Mon, 18 May 2026 11:24:35 GMT

### Patches

- add test tags

## 0.12.7
Mon, 18 May 2026 10:41:42 GMT

_Version update only_

## 0.12.6
Thu, 14 May 2026 11:55:38 GMT

_Version update only_

## 0.12.5
Thu, 14 May 2026 10:29:38 GMT

### Patches

- add warning for bad filter function response

## 0.12.4
Thu, 14 May 2026 07:19:11 GMT

### Patches

- correctly display text for link field

## 0.12.3
Wed, 13 May 2026 12:28:05 GMT

### Patches

- handle model updates for links from database fetch

## 0.12.2
Wed, 13 May 2026 10:58:06 GMT

### Patches

- run filter function on mount of AFormLink
- correctly apply field width input from doctype schema

## 0.12.1
Wed, 13 May 2026 09:25:06 GMT

### Patches

- update node to v24

## 0.12.0
Mon, 11 May 2026 06:46:46 GMT

### Minor changes

- add kind discriminant to table schema types

## 0.11.10
Fri, 08 May 2026 06:36:28 GMT

### Patches

- allow hiding fields via the schema

## 0.11.9
Tue, 05 May 2026 12:04:46 GMT

### Patches

- add AFormLink component

## 0.11.8
Tue, 05 May 2026 09:51:14 GMT

### Patches

- update major dependencies

## 0.11.7
Thu, 30 Apr 2026 07:14:26 GMT

_Version update only_

## 0.11.6
Thu, 30 Apr 2026 06:41:02 GMT

_Version update only_

## 0.11.5
Tue, 28 Apr 2026 12:21:29 GMT

### Patches

- pass label prop to AFieldset + improve rows passthrough

## 0.11.4
Thu, 23 Apr 2026 05:13:40 GMT

_Version update only_

## 0.11.3
Tue, 21 Apr 2026 11:58:44 GMT

_Version update only_

## 0.11.2
Tue, 21 Apr 2026 09:18:00 GMT

_Version update only_

## 0.11.1
Mon, 20 Apr 2026 09:04:08 GMT

_Version update only_

## 0.11.0
Mon, 13 Apr 2026 13:16:48 GMT

### Minor changes

- remove doctype-specific schemas

## 0.10.16
Wed, 01 Apr 2026 14:54:57 GMT

_Version update only_

## 0.10.15
Tue, 31 Mar 2026 14:13:49 GMT

### Updates

- Updated z-index values to adhere to z-index hierarchy guidelines

## 0.10.14
Tue, 31 Mar 2026 12:49:57 GMT

_Version update only_

## 0.10.13
Wed, 25 Mar 2026 14:29:05 GMT

_Version update only_

## 0.10.12
Tue, 24 Mar 2026 10:41:22 GMT

### Patches

- add 1:1 and 1:many doctype schema support

## 0.10.11
Fri, 20 Mar 2026 09:13:21 GMT

_Version update only_

## 0.10.10
Fri, 20 Mar 2026 08:28:51 GMT

_Version update only_

## 0.10.9
Thu, 19 Mar 2026 11:25:47 GMT

_Version update only_

## 0.10.8
Thu, 19 Mar 2026 10:18:16 GMT

_Version update only_

## 0.10.7
Thu, 19 Mar 2026 06:26:37 GMT

_Version update only_

## 0.10.6
Thu, 19 Mar 2026 06:12:08 GMT

_Version update only_

## 0.10.5
Wed, 18 Mar 2026 12:05:59 GMT

_Version update only_

## 0.10.4
Wed, 18 Mar 2026 06:27:10 GMT

_Version update only_

## 0.10.3
Tue, 17 Mar 2026 13:56:02 GMT

_Version update only_

## 0.10.2
Mon, 16 Mar 2026 06:07:45 GMT

_Version update only_

## 0.10.1
Fri, 13 Mar 2026 12:42:27 GMT

### Patches

- remove auto-masking from components

## 0.10.0
Wed, 11 Mar 2026 12:07:57 GMT

### Minor changes

- separate data layer from the schema

### Patches

- update eslint config

## 0.9.2
Tue, 10 Mar 2026 11:23:09 GMT

### Patches

- handle infinite loop when setting up form component

## 0.9.1
Tue, 10 Mar 2026 10:44:46 GMT

### Patches

- update eslint and tsconfig

## 0.9.0
Mon, 09 Mar 2026 13:28:09 GMT

### Minor changes

- only generate ESM output
- add vue peer dependencies

## 0.8.13
Wed, 04 Mar 2026 10:33:21 GMT

_Version update only_

## 0.8.12
Wed, 04 Mar 2026 09:14:53 GMT

_Version update only_

## 0.8.11
Fri, 27 Feb 2026 09:52:57 GMT

_Version update only_

## 0.8.10
Tue, 24 Feb 2026 12:37:35 GMT

_Version update only_

## 0.8.9
Thu, 19 Feb 2026 10:23:03 GMT

### Patches

- update dependencies

## 0.8.8
Wed, 18 Feb 2026 12:40:37 GMT

_Version update only_

## 0.8.7
Tue, 17 Feb 2026 15:48:19 GMT

_Version update only_

## 0.8.6
Mon, 16 Feb 2026 15:59:33 GMT

_Version update only_

## 0.8.5
Mon, 16 Feb 2026 15:53:50 GMT

_Version update only_

## 0.8.4
Mon, 16 Feb 2026 12:52:52 GMT

### Patches

- update deps

## 0.8.3
Mon, 16 Feb 2026 12:41:19 GMT

_Version update only_

## 0.8.2
Mon, 16 Feb 2026 12:36:20 GMT

_Version update only_

## 0.8.1
Mon, 16 Feb 2026 12:31:33 GMT

_Version update only_

## 0.8.0
Sun, 15 Feb 2026 23:48:12 GMT

### Minor changes

- support nested schemas

## 0.7.9
Mon, 02 Feb 2026 09:13:25 GMT

_Version update only_

## 0.7.8
Mon, 02 Feb 2026 05:56:02 GMT

_Version update only_

## 0.7.7
Fri, 30 Jan 2026 15:29:48 GMT

_Version update only_

## 0.7.6
Thu, 29 Jan 2026 14:44:10 GMT

_Version update only_

## 0.7.5
Thu, 22 Jan 2026 09:30:36 GMT

_Version update only_

## 0.7.4
Tue, 20 Jan 2026 08:45:49 GMT

_Version update only_

## 0.7.3
Fri, 16 Jan 2026 10:57:34 GMT

_Version update only_

## 0.7.2
Thu, 15 Jan 2026 12:08:58 GMT

_Version update only_

## 0.7.1
Wed, 14 Jan 2026 13:22:37 GMT

### Patches

- update docs

## 0.7.0
Tue, 13 Jan 2026 09:40:41 GMT

### Minor changes

- change prop from readonly -> readOnly

## 0.6.3
Mon, 05 Jan 2026 10:50:40 GMT

_Version update only_

## 0.6.2
Wed, 03 Dec 2025 13:42:21 GMT

### Patches

- watch for changes in props data

## 0.6.1
Wed, 03 Dec 2025 11:14:09 GMT

### Patches

- Edited API.md to document new sorting and filtering features in ATable component.

## 0.6.0
Fri, 14 Nov 2025 09:26:38 GMT

### Patches

- update docs script

## 0.5.0
Wed, 05 Nov 2025 12:38:13 GMT

### Minor changes

- update API docs

## 0.4.37
Fri, 31 Oct 2025 12:25:20 GMT

### Patches

- update dependencies

## 0.4.36
Mon, 27 Oct 2025 18:08:26 GMT

### Patches

- bump dependencies

## 0.4.35
Wed, 24 Sep 2025 13:45:34 GMT

_Version update only_

## 0.4.34
Fri, 22 Aug 2025 11:51:31 GMT

### Patches

- update API docs

## 0.4.33
Wed, 06 Aug 2025 11:40:05 GMT

_Version update only_

## 0.4.32
Tue, 05 Aug 2025 11:43:23 GMT

### Patches

- export project types

## 0.4.31
Fri, 01 Aug 2025 11:21:44 GMT

### Patches

- update dependencies

## 0.4.30
Fri, 01 Aug 2025 11:03:07 GMT

### Patches

- update atable dependency

## 0.4.29
Fri, 01 Aug 2025 10:23:32 GMT

_Version update only_

## 0.4.28
Wed, 30 Jul 2025 06:18:12 GMT

### Patches

- update API documentation generation

## 0.4.27
Mon, 28 Jul 2025 07:35:21 GMT

_Version update only_

## 0.4.26
Thu, 24 Jul 2025 10:51:13 GMT

_Version update only_

## 0.4.25
Wed, 23 Jul 2025 10:44:48 GMT

_Version update only_

## 0.4.24
Wed, 23 Jul 2025 06:27:53 GMT

_Version update only_

## 0.4.23
Mon, 21 Jul 2025 09:55:33 GMT

_Version update only_

## 0.4.22
Mon, 21 Jul 2025 07:27:47 GMT

_Version update only_

## 0.4.21
Mon, 21 Jul 2025 06:17:23 GMT

_Version update only_

## 0.4.20
Tue, 15 Jul 2025 07:37:14 GMT

_Version update only_

## 0.4.19
Tue, 15 Jul 2025 07:15:19 GMT

_Version update only_

## 0.4.18
Wed, 02 Jul 2025 09:19:21 GMT

### Patches

- update dependencies

## 0.4.17
Mon, 23 Jun 2025 12:02:50 GMT

_Version update only_

## 0.4.16
Fri, 23 May 2025 19:01:31 GMT

_Version update only_

## 0.4.15
Wed, 21 May 2025 08:56:14 GMT

_Version update only_

## 0.4.14
Tue, 20 May 2025 08:13:28 GMT

_Version update only_

## 0.4.13
Wed, 14 May 2025 15:59:57 GMT

_Version update only_

## 0.4.12
Tue, 15 Apr 2025 09:33:23 GMT

_Version update only_

## 0.4.11
Wed, 26 Mar 2025 06:51:27 GMT

_Version update only_

## 0.4.10
Fri, 07 Mar 2025 13:49:04 GMT

_Version update only_

## 0.4.9
Thu, 06 Mar 2025 17:20:07 GMT

_Version update only_

## 0.4.8
Tue, 04 Mar 2025 21:22:12 GMT

### Patches

- add incremental builds and watch mode for stories

## 0.4.7
Fri, 28 Feb 2025 14:47:14 GMT

### Patches

- update dependencies

## 0.4.6
Mon, 17 Feb 2025 14:07:39 GMT

_Version update only_

## 0.4.5
Sat, 08 Feb 2025 20:45:28 GMT

_Version update only_

## 0.4.4
Mon, 27 Jan 2025 16:00:06 GMT

_Version update only_

## 0.4.3
Fri, 24 Jan 2025 05:56:48 GMT

_Version update only_

## 0.4.2
Thu, 23 Jan 2025 20:24:26 GMT

_Version update only_

## 0.4.1
Thu, 23 Jan 2025 10:02:28 GMT

_Version update only_

## 0.4.0
Tue, 21 Jan 2025 10:56:53 GMT

### Patches

- lock typescript dependency

## 0.3.11
Mon, 20 Jan 2025 07:32:03 GMT

### Updates

- allow external clicks, fix on result selection and clear search when necesary"

## 0.3.10
Wed, 15 Jan 2025 14:30:10 GMT

_Version update only_

## 0.3.9
Mon, 13 Jan 2025 11:31:50 GMT

_Version update only_

## 0.3.8
Thu, 09 Jan 2025 11:21:58 GMT

### Patches

- add strict null checks to improve logic

## 0.3.7
Fri, 03 Jan 2025 06:27:07 GMT

_Version update only_

## 0.3.6
Fri, 27 Dec 2024 09:24:01 GMT

_Version update only_

## 0.3.5
Tue, 24 Dec 2024 11:42:53 GMT

### Patches

- fix broken table stories

## 0.3.4
Wed, 18 Dec 2024 09:54:31 GMT

_Version update only_

## 0.3.3
Tue, 17 Dec 2024 13:42:30 GMT

### Updates

- small style update to Adate

## 0.3.2
Tue, 17 Dec 2024 10:07:54 GMT

### Patches

- format adate emit response to fit native datepicker

## 0.3.1
Tue, 17 Dec 2024 08:28:48 GMT

### Patches

- update deps

## 0.3.0
Mon, 16 Dec 2024 07:40:48 GMT

### Patches

- update import paths to avoid API extraction bugs

## 0.2.67
Fri, 13 Dec 2024 12:32:30 GMT

_Version update only_

## 0.2.66
Fri, 13 Dec 2024 12:15:19 GMT

_Version update only_

## 0.2.65
Fri, 13 Dec 2024 06:53:37 GMT

### Patches

- fix typings path

## 0.2.64
Wed, 11 Dec 2024 07:45:13 GMT

### Minor changes

- update dependencies

## 0.2.63
Mon, 09 Dec 2024 18:06:22 GMT

_Version update only_

## 0.2.62
Thu, 05 Dec 2024 14:20:47 GMT

_Version update only_

## 0.2.61
Tue, 03 Dec 2024 06:50:08 GMT

_Version update only_

## 0.2.60
Tue, 03 Dec 2024 06:36:32 GMT

_Version update only_

## 0.2.59
Mon, 02 Dec 2024 12:40:00 GMT

_Version update only_

## 0.2.58
Wed, 27 Nov 2024 12:32:53 GMT

_Version update only_

## 0.2.57
Sat, 23 Nov 2024 17:29:12 GMT

### Patches

- updated styling for Stonecrop

## 0.2.56
Tue, 19 Nov 2024 09:44:32 GMT

_Version update only_

## 0.2.55
Tue, 19 Nov 2024 07:13:25 GMT

_Version update only_

## 0.2.54
Mon, 18 Nov 2024 13:04:04 GMT

_Version update only_

## 0.2.53
Thu, 07 Nov 2024 13:02:28 GMT

_Version update only_

## 0.2.52
Thu, 07 Nov 2024 07:38:42 GMT

_Version update only_

## 0.2.51
Thu, 07 Nov 2024 07:32:46 GMT

_Version update only_

## 0.2.50
Tue, 05 Nov 2024 19:00:13 GMT

_Version update only_

## 0.2.49
Tue, 05 Nov 2024 12:21:06 GMT

### Patches

- auto-import component styles

## 0.2.48
Mon, 04 Nov 2024 16:21:07 GMT

_Version update only_

## 0.2.47
Wed, 30 Oct 2024 11:56:52 GMT

### Patches

- update theme path

## 0.2.46
Tue, 29 Oct 2024 17:31:02 GMT

_Version update only_

## 0.2.45
Tue, 29 Oct 2024 12:10:41 GMT

_Version update only_

## 0.2.44
Mon, 21 Oct 2024 12:11:04 GMT

_Version update only_

## 0.2.43
Wed, 16 Oct 2024 14:33:45 GMT

_Version update only_

## 0.2.42
Wed, 16 Oct 2024 07:47:14 GMT

_Version update only_

## 0.2.41
Wed, 16 Oct 2024 06:45:08 GMT

_Version update only_

## 0.2.40
Mon, 14 Oct 2024 07:43:10 GMT

_Version update only_

## 0.2.39
Mon, 07 Oct 2024 11:54:55 GMT

_Version update only_

## 0.2.38
Thu, 03 Oct 2024 18:57:07 GMT

_Version update only_

## 0.2.37
Thu, 03 Oct 2024 18:51:13 GMT

_Version update only_

## 0.2.36
Thu, 26 Sep 2024 18:48:59 GMT

_Version update only_

## 0.2.35
Tue, 24 Sep 2024 10:51:20 GMT

_Version update only_

## 0.2.34
Wed, 18 Sep 2024 15:26:37 GMT

### Patches

- update package to vue 3.5

## 0.2.33
Mon, 16 Sep 2024 11:56:08 GMT

_Version update only_

## 0.2.32
Mon, 16 Sep 2024 11:27:59 GMT

### Updates

- update vitest dependencies

## 0.2.31
Fri, 13 Sep 2024 12:32:59 GMT

### Updates

- added attach file component

## 0.2.30
Fri, 13 Sep 2024 12:28:54 GMT

_Version update only_

## 0.2.29
Wed, 11 Sep 2024 18:43:29 GMT

_Version update only_

## 0.2.28
Fri, 16 Aug 2024 11:08:03 GMT

_Version update only_

## 0.2.27
Thu, 25 Jul 2024 12:21:08 GMT

_Version update only_

## 0.2.26
Wed, 24 Jul 2024 13:12:28 GMT

_Version update only_

## 0.2.25
Wed, 10 Jul 2024 12:10:33 GMT

### Minor changes

- Add API extractor + update typings

## 0.2.24
Mon, 08 Jul 2024 14:41:43 GMT

_Version update only_

## 0.2.23
Thu, 27 Jun 2024 18:06:02 GMT

### Updates

- updated styling
-  Updated form labels to match table heading; consolidated similar styles.

## 0.2.22
Mon, 24 Jun 2024 13:56:45 GMT

_Version update only_

## 0.2.21
Tue, 11 Jun 2024 08:20:06 GMT

_Version update only_

## 0.2.20
Wed, 05 Jun 2024 09:51:18 GMT

_Version update only_

## 0.2.19
Wed, 05 Jun 2024 08:49:04 GMT

### Patches

- Revert prepublish removal

## 0.2.18
Mon, 03 Jun 2024 13:59:22 GMT

_Version update only_

## 0.2.17
Mon, 03 Jun 2024 11:13:20 GMT

### Patches

- Update tests + add coverage

## 0.2.16
Mon, 03 Jun 2024 07:46:58 GMT

### Patches

- Remove prepublish step

## 0.2.15
Mon, 03 Jun 2024 07:38:20 GMT

### Patches

- Add npmignore file

## 0.2.14
Fri, 10 May 2024 11:10:09 GMT

### Patches

- Add prepublish script

## 0.2.13
Mon, 06 May 2024 11:40:42 GMT

### Patches

- Add ADatePicker base component

## 0.2.12
Fri, 03 May 2024 12:30:58 GMT

_Version update only_

## 0.2.10
Thu, 02 May 2024 13:00:37 GMT

_Version update only_

## 0.2.9
Thu, 02 May 2024 11:10:46 GMT

_Version update only_

## 0.2.8
Fri, 26 Apr 2024 10:56:28 GMT

_Version update only_

## 0.2.7
Fri, 26 Apr 2024 06:36:23 GMT

### Patches

- update coverage report

### Updates

- Add Login utility component
- Use new v-model API
- Update dependencies
- Update package name
- Remove distributable files from git

## 0.1.2
Fri, 14 Oct 2022 23:32:04 GMT

_Version update only_

## 0.1.1
Thu, 29 Sep 2022 12:25:57 GMT

### Patches

- Reconfigure build outputs

