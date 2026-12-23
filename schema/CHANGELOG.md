# Change Log - @stonecrop/schema

## 0.67.1

## 0.67.0

## 0.66.7

## 0.66.6

## 0.66.5

## 0.66.4

## 0.66.3

## 0.66.2

## 0.66.1

## 0.66.0

## 0.65.12

## 0.65.11

## 0.65.10

## 0.65.9

## 0.65.8

## 0.65.7

## 0.65.6

## 0.65.5

## 0.65.4

### Patch Changes

- bfbddaf: Bundles and source maps are rebuilt with Rolldown 1.3, which generates slightly different code; behaviour is unchanged.

## 0.65.3

## 0.65.2

## 0.65.1

## 0.65.0

## 0.64.13

## 0.64.12

## 0.64.11

## 0.64.10

## 0.64.9

## 0.64.8

## 0.64.7

## 0.64.6

## 0.64.5

## 0.64.4

## 0.64.3

### Patch Changes

- f8f7632: A time of day now shows and is entered as a time (#568). A doctype generated from a table with a `time` column drew it with a text box, so a form showed `09:30:00.000000`, took any text in its place and offered no way to pick a time, and a table showed the same text. The `Time` scalar now maps to `ADateTimeInput`, whose hour, minute and second boxes read the stored time and write it back as `HH:MM:SS`, and a table shows a time column's value as the user's locale writes a time, such as `9:30 AM`. Both read a time with the new `parseTimeOfDay`, which also reads a 12-hour `2:15 PM`. A box typed with no time in it writes nothing, and on a 12-hour clock `13` is 1 PM. A time column without its own `format` is filtered by the time its cells show, and a time typed into a cell, as `2:30 PM` or `14:30`, is saved as `HH:MM:SS`.

## 0.64.2

## 0.64.1

## 0.64.0

## 0.63.2

## 0.63.1

### Patch Changes

- be171da: A table that can take new rows (`addable`) now keeps offering "Add row" once it has rows (#561). Before, Add row lived only in the empty-state row, so after the first row was added it was gone, and a table without row actions had no way to take a second one. ATable now shows an Add row line below its rows, drawn as a table row rather than a button and kept out of row navigation. It shows on the last page, where a row added at the end lands (following the new row to a new page when the last one is full), and not while filters are set. Clicking it clears a sort, so the new row lands next to it. Hosts can replace it through the new `add` slot. A form that can't edit the record still turns it off.

## 0.63.0

## 0.62.8

## 0.62.7

## 0.62.6

## 0.62.5

## 0.62.4

### Patch Changes

- 624a7d8: A column's `cellComponent` is now drawn inside the table cell and receives the cell's value as `value` and the column's `cellComponentProps`, as the schema says (#510). Before, ATable drew the component in place of the cell and passed it neither, so a custom status chip showed up empty and uncoloured. The component also gets the table's `store` and the cell's `rowIndex` and `colIndex`, so a cell that acts on its row can still find it. Desktop's list link no longer draws its own cell.

## 0.62.3

## 0.62.2

## 0.62.1

## 0.62.0

### Minor Changes

- 3635b61: An empty table now shows a full-width "No data" row (or "No matching records" when filters hide every row) once its rows have loaded. When the host sets `config.addable`, the row also offers "Add row", which adds a row through `store.addRow()` and emits `row:add`. Hosts can replace the row through the `empty` slot.
  
  A doctype's table field can turn this on with `addable` in its `TableViewConfig`; AForm turns it off while the form can't edit the record.
  
  The empty row, the pagination footer and the list-expansion panel now span the same `store.columnCount`, so the footer no longer stops one column short with row actions on. A table with a pinned column that starts out empty now sizes the pinned column from its first data row once one arrives.

## 0.61.0

### Minor Changes

- 3c3539d: Add `@stonecrop/block-editor`, an Editor.js block editor (`AEditor`) for rich-text fields, with the Paragraph, Header, List, Quote and Delimiter blocks. The field holds Editor.js `OutputData`; AForm binds it with `v-model`, and it renders as static HTML outside `edit` mode. `@stonecrop/schema` gives `AEditor` the new `richtext` category, `@stonecrop/utilities` adds `formatRichTextCell`, and ATable shows a rich-text column as its plain text, read-only. The Nuxt module installs the editor.

## 0.60.2

## 0.60.1

### Patch Changes

- 35ea6ea: A field's static `validation.errorMessage` is no longer shown as an error on its own. Before, a field with one showed it on every record, valid or not, and marked its input `aria-invalid`, so a "Validation message" set in DocBuilder sat on every record and a screen reader announced the field as invalid.
  
  The message now words an error a trigger reports without one: `setError(field)`, with the message left out, shows that field's own Validation message. AForm applies the wording before it routes errors, so a field bound to another field's part (totals sharing one currency) shows that part's own message, and fieldset children and link fields are covered too; a field component only shows the errors it is handed. `flattenFields` is generic, so it walks resolved fields as well as authored ones. DocBuilder's trigger editor shows `setError(field, message?)`, and the Validation message input says when it is shown.

## 0.60.0

## 0.59.0

## 0.58.4

## 0.58.3

## 0.58.2

## 0.58.1

## 0.58.0

### Minor Changes

- 246be00: A field rendered by an app's own component, a table among them, may declare `parts` naming the other fields of its record it reads. AForm hands them to the component from the record it edits, so they work before the record is first saved. Stonecrop's own single-value inputs and ATable still declare none.

## 0.57.0

### Minor Changes

- e816b7b: A many-side link can name the order of its rows with `orderBy`, a field of the target and an optional direction (`{ "fieldname": "rowOrder" }`), so rows that keep their own position, such as an order's lines, load in that order instead of by id. The target's identity breaks ties. Building the schema refuses an `orderBy` naming a field the target lacks or one with no database column, except on a custom link, whose handler applies its own order, and an `orderBy` on any one-side link, which reads one row.

## 0.56.4

### Patch Changes

- e02c837: A workflow action that declares both `stateless: true` and a `nextState` is now refused when the doctype loads, instead of the browser running it as a command that changes nothing while the server moves the record to the next state. `stateless` together with `selfTransition` stays allowed.

## 0.56.3

## 0.56.2

## 0.56.1

## 0.56.0

## 0.55.2

## 0.55.1

## 0.55.0

## 0.54.0

## 0.53.0

## 0.52.0

## 0.51.0

### Minor Changes

- e8842fb: A record not created yet is offered only the actions the server guard runs on one (a self-transition, or an action declaring no `allowedStates` and no `nextState`), a rule now exported as `isActionAllowedOnNewRecord`, so Desktop no longer offers a new record a transition the server refuses.

## 0.50.1

## 0.50.0

## 0.49.0

### Minor Changes

- d5fbd9a: An action now reduces a link picked inside the rows of a declared relation, such as a job's tasks, to its id before any handler sees it, as it already did for a record's own links; `unwrapInlineLinks` now takes the doctype's meta rather than its fields, plus an optional lookup for each relation's target.

## 0.48.1

### Patch Changes

- 620acb0: Packages are now built with the Vite and Rolldown that Vite+ bundles, so the `pluralize` copy inside schema runs with CommonJS's `this` set to its exports, and desktop's bundle inlines a constant selector and drops an unused statement.

## 0.48.0

## 0.47.0

### Minor Changes

- a5df570: A field can declare `parts`, naming the fields that hold each part of its component's value, so `AQuantityInput` and `ACurrencyInput` edit a record's own quantity, unit, amount, currency and rate fields, which several fields may share.

## 0.46.1

## 0.46.0

## 0.45.1

## 0.45.0

## 0.44.0

## 0.43.0

## 0.42.0

## 0.41.1

## 0.41.0

### Minor Changes

- 863c853: `ASemverInput` has its own `semver` component category, so atable filters a semver column as text and sorts it by version precedence: `1.2.0` before `1.10.0`, and a prerelease before its release.

## 0.40.0

### Minor Changes

- a5f8744: `validateDoctype` refuses a `defaults` key that names no field of the doctype, such as a typo or a grouped section's name, and says which. `registry.registerDefaults` takes a doctype's name as well as its slug (`'OrderItem'` or `'order-item'`), so defaults registered under the name apply instead of being ignored.
- a5f8744: A doctype gives its starting values in one place, its `defaults`, which hold fixed data only. A field no longer has a `default` of its own: `validateDoctype` refuses one and points to `defaults`, and DocBuilder no longer offers the column. Embedded records and table rows start from their own doctype's `defaults`. The app's starting values come from one registration per doctype, `registry.registerDefaults`, whose functions run for every new record; registering a doctype a second time warns. `registry.setDefaultsLoader` and `composeNewRecord`'s `overlay` option are removed.

## 0.39.0

### Minor Changes

- 835f62c: An action's result now carries `droppedFields`, the keys a save discarded instead of storing, through one `ActionDispatchResult` type that `@stonecrop/schema` now exports.
- 835f62c: A fieldset's fields are now read and written as keys of the record itself, never nested under the fieldset's name, so an edit inside a fieldset reaches the form and its save, and data handed to `AForm` must hold them flat.

## 0.38.1

## 0.38.0

## 0.37.0

## 0.36.0

### Minor Changes

- e673267: An action's result carries `record`, the record as a read returns it after the action, and the client stores that in place of `data`, which stays whatever the action's handler returned, so a `DataClient.runAction` must now return `record`.
- e673267: `ADuration` has its own `duration` component category, so a new record starts it at `null`, which an `interval` column accepts, where it started at `''`, and atable still filters it as text.

## 0.35.0

### Minor Changes

- 2f16a84: A link field may declare `config` (a `TableViewConfig`), and the middleware serves it in field metadata to the client.

## 0.34.0

## 0.33.0

## 0.32.0

### Minor Changes

- a859205: Packages no longer ship their `src` tree, because every sourcemap already embeds the sources it names and no exports path reached it.
- a859205: Libraries now ship unminified so the consumer's bundler minifies them, and the unbundled `dist/src/**/*.js` tree is no longer published because every package's exports map already blocked it.

### Patch Changes

- a859205: Stop publishing the intermediate declaration tree that the bundled `.d.ts` already contains.

## 0.31.0
Mon, 07 Sep 2026 08:46:18 GMT

_Version update only_

## 0.30.0
Thu, 27 Aug 2026 12:30:32 GMT

### Minor changes

- Add unwrapInlineLinks, which reduces a record's inline link fields to the ids their columns hold

## 0.29.0
Tue, 25 Aug 2026 08:42:39 GMT

_Version update only_

## 0.28.0
Tue, 25 Aug 2026 08:06:54 GMT

_Version update only_

## 0.27.0
Fri, 21 Aug 2026 09:43:22 GMT

### Minor changes

- Add an optional height to ValueField and categorize ASegmentedControl as a select component

## 0.26.0
Fri, 21 Aug 2026 08:57:32 GMT

### Minor changes

- Generate an aggregate doctype per table alongside the entity, named as its plural
- Generate each doctype's `route`, giving a collection and its records one URL segment

### Patches

- Honour an authored `primaryKey`, including one declared inside a fieldset
- Stop writing the internal `kind` discriminant into generated doctype JSON

## 0.25.0
Thu, 20 Aug 2026 09:10:32 GMT

_Version update only_

## 0.24.0
Thu, 20 Aug 2026 08:19:12 GMT

### Patches

- Update LINK_DISPLAY_SUFFIX and linkDisplayFieldname deprecation notes to point at middleware { id, displayText } enrichment.

## 0.23.0
Tue, 18 Aug 2026 09:16:50 GMT

### Updates

- Add Badge component with cell-fill and input-accent presentations for Select fields

## 0.22.0
Mon, 17 Aug 2026 19:46:36 GMT

_Version update only_

## 0.21.0
Mon, 17 Aug 2026 19:08:23 GMT

### Patches

- Deprecate LINK_DISPLAY_SUFFIX and linkDisplayFieldname in favor of native PostGraphile query link objects.

## 0.20.0
Mon, 17 Aug 2026 18:41:19 GMT

_Version update only_

## 0.19.0
Mon, 17 Aug 2026 12:46:25 GMT

### Minor changes

- Add optional `displayField` to doctypes, naming the field shown when a link points at them.

## 0.18.0
Fri, 14 Aug 2026 08:05:46 GMT

_Version update only_

## 0.17.0
Tue, 11 Aug 2026 12:49:04 GMT

### Minor changes

- Add getRecordIdField(fields), the single definition of which field identifies a record. DoctypeMeta now rejects a doctype declaring more than one primaryKey; declaring none stays legal and resolves through the id fallback.
- Return a page from DataClient.getRecords instead of a bare array: the result carries hasMore, so a truncated list is distinguishable from a complete one, plus a count that is opt-in behind the new includeTotal option.

## 0.16.6
Tue, 04 Aug 2026 12:14:33 GMT

_Version update only_

## 0.16.5
Mon, 03 Aug 2026 11:12:57 GMT

### Patches

- Add getPrimaryKeyField/getRecordIdentity and INTROSPECTED_IDENTITY_PROPS; generation now verifies an existing doctype and stamps provenance instead of overwriting it, deriving primaryKey only for an unambiguous id. Replaces --overrides/typeOverrides with --names, and adds --check.

## 0.16.4
Tue, 28 Jul 2026 09:58:37 GMT

### Patches

- [AForm] Currency Component

## 0.16.3
Wed, 22 Jul 2026 11:52:14 GMT

### Patches

- Clean dist on every build to stop publishing stale artifacts

## 0.16.2
Wed, 22 Jul 2026 08:50:22 GMT

### Patches

- Register ATextboxInput as a 'text' component category (replacing ATextarea)

## 0.16.1
Wed, 22 Jul 2026 08:03:10 GMT

### Patches

- [AForm] Quantity Component

## 0.16.0
Wed, 22 Jul 2026 07:11:33 GMT

_Version update only_

## 0.15.0
Fri, 17 Jul 2026 11:29:31 GMT

### Patches

- sort package JSON

## 0.14.0
Fri, 17 Jul 2026 07:01:54 GMT

### Minor changes

- add nextState to ActionDefinition
- add clientHandler field to ActionDefinition for client-side JS handler authoring
- add vsPath and extraLibs props to ACodeEditor for offline Monaco support and JS type checking
- add source: 'introspected' provenance marker to ValueField; the GraphQL converter/CLI stamps it on every emitted field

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

- define new schema types

## 0.13.8
Thu, 04 Jun 2026 12:04:15 GMT

_Version update only_

## 0.13.7
Thu, 04 Jun 2026 11:09:19 GMT

_Version update only_

## 0.13.6
Thu, 04 Jun 2026 09:33:09 GMT

### Patches

- add fieldset fieldtype

## 0.13.5
Tue, 02 Jun 2026 11:07:21 GMT

### Patches

- migrate linter from eslint to oxlint

## 0.13.4
Tue, 02 Jun 2026 07:09:16 GMT

_Version update only_

## 0.13.3
Tue, 02 Jun 2026 05:55:11 GMT

_Version update only_

## 0.13.2
Thu, 28 May 2026 06:18:59 GMT

### Patches

- update conversion tool to treat foreign key as Link field

## 0.13.1
Tue, 26 May 2026 14:15:00 GMT

### Patches

- add PrimaryKey fieldtype

## 0.13.0
Wed, 20 May 2026 11:08:30 GMT

_Version update only_

## 0.12.8
Mon, 18 May 2026 11:24:35 GMT

### Patches

- add test tags

## 0.12.7
Mon, 18 May 2026 10:41:42 GMT

### Patches

- update graphql packages

## 0.12.6
Thu, 14 May 2026 11:55:38 GMT

_Version update only_

## 0.12.5
Thu, 14 May 2026 10:29:38 GMT

_Version update only_

## 0.12.4
Thu, 14 May 2026 07:19:11 GMT

_Version update only_

## 0.12.3
Wed, 13 May 2026 12:28:05 GMT

### Patches

- correct type for record response

## 0.12.2
Wed, 13 May 2026 10:58:06 GMT

_Version update only_

## 0.12.1
Wed, 13 May 2026 09:25:06 GMT

### Patches

- update node to v24

## 0.12.0
Mon, 11 May 2026 06:46:46 GMT

### Minor changes

- add table column schema type

## 0.11.10
Fri, 08 May 2026 06:36:28 GMT

_Version update only_

## 0.11.9
Tue, 05 May 2026 12:04:46 GMT

_Version update only_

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

- allow extending in-built field types

## 0.11.4
Thu, 23 Apr 2026 05:13:40 GMT

_Version update only_

## 0.11.3
Tue, 21 Apr 2026 11:58:44 GMT

_Version update only_

## 0.11.2
Tue, 21 Apr 2026 09:18:00 GMT

### Patches

- update get record return type

## 0.11.1
Mon, 20 Apr 2026 09:04:08 GMT

_Version update only_

## 0.11.0
Mon, 13 Apr 2026 13:16:48 GMT

### Minor changes

- add schema validation for schema links

## 0.10.16
Wed, 01 Apr 2026 14:54:57 GMT

_Version update only_

## 0.10.15
Tue, 31 Mar 2026 14:13:49 GMT

### Updates

- Fix type cast for validation error paths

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

### Patches

- update zod to v4

## 0.10.3
Tue, 17 Mar 2026 13:56:02 GMT

### Patches

- add new DataClient interface for Stonecrop setup

## 0.10.2
Mon, 16 Mar 2026 06:07:45 GMT

_Version update only_

## 0.10.1
Fri, 13 Mar 2026 12:42:27 GMT

### Patches

- update masking documentation

## 0.10.0
Wed, 11 Mar 2026 12:07:57 GMT

_Version update only_

## 0.9.2
Tue, 10 Mar 2026 11:23:09 GMT

_Version update only_

## 0.9.1
Tue, 10 Mar 2026 10:44:46 GMT

### Patches

- update eslint and tsconfig

## 0.9.0
Mon, 09 Mar 2026 13:28:09 GMT

### Minor changes

- only generate ESM output

## 0.8.13
Wed, 04 Mar 2026 10:33:21 GMT

### Patches

- update README with CLI documentation

## 0.8.12
Wed, 04 Mar 2026 09:14:53 GMT

_Version update only_

## 0.8.11
Fri, 27 Feb 2026 09:52:57 GMT

### Patches

- add route context type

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

### Patches

- replace DDL generator with GraphQL generator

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

_Version update only_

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

- add schema package

