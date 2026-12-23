# Change Log - @stonecrop/atable

## 0.67.1

### Patch Changes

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

- @stonecrop/schema@0.67.0
  - @stonecrop/themes@0.67.0
  - @stonecrop/utilities@0.67.0

## 0.66.7

### Patch Changes

- 7941b6c: On a Gantt table, each row keeps its own bar when a row is moved, added, inserted, duplicated or deleted, or when the app changes the rows.
- @stonecrop/schema@0.66.7
  - @stonecrop/themes@0.66.7
  - @stonecrop/utilities@0.66.7

## 0.66.6

### Patch Changes

- @stonecrop/schema@0.66.6
  - @stonecrop/themes@0.66.6
  - @stonecrop/utilities@0.66.6

## 0.66.5

### Patch Changes

- e341a60: On a Gantt table, a dependency line keeps joining the same two rows when a row is deleted, added, inserted, duplicated or moved, instead of disappearing or joining another row, and the app hears of each line a row action or Add row renames, as a delete and a create, and of each line a Delete removes.
- @stonecrop/schema@0.66.5
  - @stonecrop/themes@0.66.5
  - @stonecrop/utilities@0.66.5

## 0.66.4

### Patch Changes

- @stonecrop/schema@0.66.4
  - @stonecrop/themes@0.66.4
  - @stonecrop/utilities@0.66.4

## 0.66.3

### Patch Changes

- 7e125da: Filtering a tree table keeps the parents of each matching row, so a row no longer shows among another parent's rows.
- @stonecrop/schema@0.66.3
  - @stonecrop/themes@0.66.3
  - @stonecrop/utilities@0.66.3

## 0.66.2

### Patch Changes

- @stonecrop/schema@0.66.2
  - @stonecrop/themes@0.66.2
  - @stonecrop/utilities@0.66.2

## 0.66.1

### Patch Changes

- 800e0f9: A tree table indents each row by its `indent` again, instead of showing every level flush.
- @stonecrop/schema@0.66.1
  - @stonecrop/themes@0.66.1
  - @stonecrop/utilities@0.66.1

## 0.66.0

### Minor Changes

- 857e344: A tree table's row actions offer Add Child and Add Sibling in place of Add, Insert Above, Insert Below, Move Up and Move Down, which a tree table now leaves out with a console error naming them, and on a tree Duplicate puts the copy after the original's rows.

### Patch Changes

- @stonecrop/schema@0.66.0
  - @stonecrop/themes@0.66.0
  - @stonecrop/utilities@0.66.0

## 0.65.12

### Patch Changes

- 3077815: An app's cell picker left open while a row action, Add row or the table's store adds, moves or deletes rows now keeps to its own row instead of switching to another, and closes when its row is deleted.
- @stonecrop/schema@0.65.12
  - @stonecrop/themes@0.65.12
  - @stonecrop/utilities@0.65.12

## 0.65.11

### Patch Changes

- 7735d2f: Leaving a text cell straight after typing in it keeps what was typed, where the cell's save could pull focus back to it and the next keys replaced its text.
- 7735d2f: Text typed or pasted into a text cell that starts empty shows once, where it used to show twice and a pause while typing kept it repeated.
- @stonecrop/schema@0.65.11
  - @stonecrop/themes@0.65.11
  - @stonecrop/utilities@0.65.11

## 0.65.10

### Patch Changes

- 7ffab47: Clicking Add row on a sorted table keeps the rows where they're shown: the shown order becomes the rows' own order, the sort is cleared and the new row goes last, instead of every row going back to the order it had before the sort.
- @stonecrop/schema@0.65.10
  - @stonecrop/themes@0.65.10
  - @stonecrop/utilities@0.65.10

## 0.65.9

### Patch Changes

- 921db1b: Pasting into a time field's boxes sets the time that was pasted. A whole time such as `2:30 PM`, `14:30`, `14.30` or `9pm` sets that time, afternoon included, whichever box it's pasted into. Where the browser's locale uses a 12-hour clock, a time that names no AM or PM is read as if typed: `2:30` pasted into an evening field is 2:30 PM, while `14:30` is 2:30 PM in any field. Where it uses a 24-hour clock, `9:30` is always the morning. One or two digits pasted into the hours box set only the hours, keeping the minutes and seconds, as typing them does. Pasted text that isn't a time, such as `after lunch`, or that the field can't hold, such as `2:30:45` in a field without seconds, is refused, and the field keeps its time instead of being emptied. `parseTimeOfDay` now also reads a time written with dots, as Finnish, Danish and Indonesian write one, so a table's time cells and filters take `14.30` too.
- Updated dependencies [921db1b]
  - @stonecrop/utilities@0.65.9
  - @stonecrop/schema@0.65.9
  - @stonecrop/themes@0.65.9

## 0.65.8

### Patch Changes

- 72cd541: A table with row actions turned on but none chosen no longer gives every row a ⋮ button that opens an empty menu: it shows no row-actions column at all.
- @stonecrop/schema@0.65.8
  - @stonecrop/themes@0.65.8
  - @stonecrop/utilities@0.65.8

## 0.65.7

### Patch Changes

- 649626f: On a sorted tree or Gantt table, Move Up, Move Down, Add, Insert Above and Insert Below act on the rows as they're shown, and on a filtered one Move Up and Move Down step past the rows it hides, as on a list; a dependency line whose bars this renumbers reaches the app as a delete and a create.
- @stonecrop/schema@0.65.7
  - @stonecrop/themes@0.65.7
  - @stonecrop/utilities@0.65.7

## 0.65.6

### Patch Changes

- 1e8d9a9: Adding, inserting, duplicating, deleting or moving a row keeps every other tree row under its own parent and each row's collapsed state and open panel on that row; deleting a tree row, or moving one past its parent or its first child, no longer freezes the table.
- @stonecrop/schema@0.65.6
  - @stonecrop/themes@0.65.6
  - @stonecrop/utilities@0.65.6

## 0.65.5

### Patch Changes

- 92f39fb: A top-level tree row with no rows under it no longer shows an expand arrow, and clicking a row with nothing under it no longer changes anything.
- @stonecrop/schema@0.65.5
  - @stonecrop/themes@0.65.5
  - @stonecrop/utilities@0.65.5

## 0.65.4

### Patch Changes

- bfbddaf: Bundles and source maps are rebuilt with Rolldown 1.3, which generates slightly different code; behaviour is unchanged.
- Updated dependencies [bfbddaf]
  - @stonecrop/schema@0.65.4
  - @stonecrop/themes@0.65.4
  - @stonecrop/utilities@0.65.4

## 0.65.3

### Patch Changes

- 9bb58ff: The "All records loaded" note under a table that loads from the server counts every loaded record, not only the rows a filter leaves. With 4 records loaded and a filter showing 1, it still reads "All 4 records loaded."
- @stonecrop/schema@0.65.3
  - @stonecrop/themes@0.65.3
  - @stonecrop/utilities@0.65.3

## 0.65.2

### Patch Changes

- 3ea1315: The paging buttons keep keyboard focus when pressed. While a page loads, Load more, Next and Previous look disabled and ignore presses, but keep focus, so Enter works again as soon as the page arrives. When Next reaches the last page, focus moves to Previous, and when Previous reaches the first, focus moves to Next. When the last Load more leaves no button, focus moves to the note that all records are loaded, which shows the focus ring. When Try again brings the rows, focus moves to Load more if there is one, and stays on Try again if the retry fails. Focus is only moved when it is still on the pressed button, or has dropped to the page because that button went away: if you have moved on while a page loads, by moving focus or clicking elsewhere, it stays where you put it, and if you have scrolled away, the page is not scrolled back.
- @stonecrop/schema@0.65.2
  - @stonecrop/themes@0.65.2
  - @stonecrop/utilities@0.65.2

## 0.65.1

### Patch Changes

- 1f4db8c: On a table that shows a fixed number of rows a page and loads its records from the server, Load more shows the rows right after the ones on screen. It went to the last page of everything loaded, so when the server sent more rows than fit on one page, the pages in between could only be reached by going back with Previous. If the page on screen was not full, Load more now fills it with the new rows.
- @stonecrop/schema@0.65.1
  - @stonecrop/themes@0.65.1
  - @stonecrop/utilities@0.65.1

## 0.65.0

### Patch Changes

- @stonecrop/schema@0.65.0
  - @stonecrop/themes@0.65.0
  - @stonecrop/utilities@0.65.0

## 0.64.13

### Patch Changes

- @stonecrop/schema@0.64.13
  - @stonecrop/themes@0.64.13
  - @stonecrop/utilities@0.64.13

## 0.64.12

### Patch Changes

- @stonecrop/schema@0.64.12
  - @stonecrop/themes@0.64.12
  - @stonecrop/utilities@0.64.12

## 0.64.11

### Patch Changes

- c3badb6: On a sorted table, Move Up, Move Down, Add, Insert Above and Insert Below act on the rows as they're shown. The shown order becomes the rows' own order and the sort is cleared, so the rows stay where they are on screen and the moved or new row lands next to the row the action was chosen on. Move Up and Move Down also step past the row shown next to them when a filter hides the rows in between. Tree and Gantt tables keep the rows' own order, because their parents and arrows point at rows by their places: there Move Up and Move Down go to the next row in the rows' own order, as before.
- @stonecrop/schema@0.64.11
  - @stonecrop/themes@0.64.11
  - @stonecrop/utilities@0.64.11

## 0.64.10

### Patch Changes

- @stonecrop/schema@0.64.10
  - @stonecrop/themes@0.64.10
  - @stonecrop/utilities@0.64.10

## 0.64.9

### Patch Changes

- 3b604a7: Sorting a tree table keeps each row under its parent and sorts rows among their siblings, instead of sorting every row as one flat list.
- @stonecrop/schema@0.64.9
  - @stonecrop/themes@0.64.9
  - @stonecrop/utilities@0.64.9

## 0.64.8

### Patch Changes

- 0801054: A sortable column's header takes focus with Tab and sorts with Enter or Space, the same as a click. A header that can't sort stays out of the tab order.
- @stonecrop/schema@0.64.8
  - @stonecrop/themes@0.64.8
  - @stonecrop/utilities@0.64.8

## 0.64.7

### Patch Changes

- a57e9ea: A pinned column stays in view when the table scrolls sideways, in a table whose columns come from its schema (such as a form's lines) and in rows added after the table first shows rows. Pinned cells also keep their place after a sort, a filter or the next page, and in a column pinned after the table shows.
- @stonecrop/schema@0.64.7
  - @stonecrop/themes@0.64.7
  - @stonecrop/utilities@0.64.7

## 0.64.6

### Patch Changes

- 5c068c2: Source maps no longer list a Vue component's source twice, so they are smaller and map every line as before.
- @stonecrop/schema@0.64.6
  - @stonecrop/themes@0.64.6
  - @stonecrop/utilities@0.64.6

## 0.64.5

### Patch Changes

- 118e33a: A sorted table's header shows which column it's sorted by and in which direction: an arrow (▲ ascending, ▼ descending) next to the column's label, and `aria-sort` on that header for screen readers.
- @stonecrop/schema@0.64.5
  - @stonecrop/themes@0.64.5
  - @stonecrop/utilities@0.64.5

## 0.64.4

### Patch Changes

- 47d6267: A table with a `pageSize` shows Next on its first page whenever there are later pages, including a server-paged table back on its first page.
- @stonecrop/schema@0.64.4
  - @stonecrop/themes@0.64.4
  - @stonecrop/utilities@0.64.4

## 0.64.3

### Patch Changes

- f8f7632: A time of day now shows and is entered as a time (#568). A doctype generated from a table with a `time` column drew it with a text box, so a form showed `09:30:00.000000`, took any text in its place and offered no way to pick a time, and a table showed the same text. The `Time` scalar now maps to `ADateTimeInput`, whose hour, minute and second boxes read the stored time and write it back as `HH:MM:SS`, and a table shows a time column's value as the user's locale writes a time, such as `9:30 AM`. Both read a time with the new `parseTimeOfDay`, which also reads a 12-hour `2:15 PM`. A box typed with no time in it writes nothing, and on a 12-hour clock `13` is 1 PM. A time column without its own `format` is filtered by the time its cells show, and a time typed into a cell, as `2:30 PM` or `14:30`, is saved as `HH:MM:SS`.
- Updated dependencies [f8f7632]
  - @stonecrop/schema@0.64.3
  - @stonecrop/utilities@0.64.3
  - @stonecrop/themes@0.64.3

## 0.64.2

### Patch Changes

- e7fd193: A third click on a sorted column's header clears the sort, so the table's rows return to the order they came in (ascending → descending → unsorted).
- @stonecrop/schema@0.64.2
  - @stonecrop/themes@0.64.2
  - @stonecrop/utilities@0.64.2

## 0.64.1

### Patch Changes

- 482838d: A dropdown opened in an expanded row's panel now shows over the pinned columns of the rows below it (#576). Before, where the list crossed a pinned column, that column's cells in the rows below were drawn over it and hid its options, such as most of Unit Price's currency list with the Product column of an order's lines pinned. Pinned cells now sit just above the table's own layers and below dropdown lists, so a list is drawn over them wherever it was opened: in a row's panel, above the table, or left open when the window loses focus.
- @stonecrop/schema@0.64.1
  - @stonecrop/themes@0.64.1
  - @stonecrop/utilities@0.64.1

## 0.64.0

### Patch Changes

- @stonecrop/schema@0.64.0
  - @stonecrop/themes@0.64.0
  - @stonecrop/utilities@0.64.0

## 0.63.2

### Patch Changes

- f7adf77: A table now follows a new `config` or `schema` handed to it while it is shown (#564). When a form turns read-only, its tables lock too: their cells stop being editable and Add row goes away. When the form turns editable again, the tables unlock. This holds after columns were added, hidden, reordered or resized, and for columns the host hands over itself, since each cell now reads its column from the table rather than keeping the one it was drawn with. Changes made in place to the schema objects already handed over are not followed; hand over a new schema instead, as AForm does.
- @stonecrop/schema@0.63.2
  - @stonecrop/themes@0.63.2
  - @stonecrop/utilities@0.63.2

## 0.63.1

### Patch Changes

- be171da: A table that can take new rows (`addable`) now keeps offering "Add row" once it has rows (#561). Before, Add row lived only in the empty-state row, so after the first row was added it was gone, and a table without row actions had no way to take a second one. ATable now shows an Add row line below its rows, drawn as a table row rather than a button and kept out of row navigation. It shows on the last page, where a row added at the end lands (following the new row to a new page when the last one is full), and not while filters are set. Clicking it clears a sort, so the new row lands next to it. Hosts can replace it through the new `add` slot. A form that can't edit the record still turns it off.
- Updated dependencies [be171da]
  - @stonecrop/schema@0.63.1
  - @stonecrop/themes@0.63.1
  - @stonecrop/utilities@0.63.1

## 0.63.0

### Patch Changes

- @stonecrop/schema@0.63.0
  - @stonecrop/themes@0.63.0
  - @stonecrop/utilities@0.63.0

## 0.62.8

### Patch Changes

- @stonecrop/schema@0.62.8
  - @stonecrop/themes@0.62.8
  - @stonecrop/utilities@0.62.8

## 0.62.7

### Patch Changes

- @stonecrop/schema@0.62.7
  - @stonecrop/themes@0.62.7
  - @stonecrop/utilities@0.62.7

## 0.62.6

### Patch Changes

- @stonecrop/schema@0.62.6
  - @stonecrop/themes@0.62.6
  - @stonecrop/utilities@0.62.6

## 0.62.5

### Patch Changes

- @stonecrop/schema@0.62.5
  - @stonecrop/themes@0.62.5
  - @stonecrop/utilities@0.62.5

## 0.62.4

### Patch Changes

- 624a7d8: A column's `cellComponent` is now drawn inside the table cell and receives the cell's value as `value` and the column's `cellComponentProps`, as the schema says (#510). Before, ATable drew the component in place of the cell and passed it neither, so a custom status chip showed up empty and uncoloured. The component also gets the table's `store` and the cell's `rowIndex` and `colIndex`, so a cell that acts on its row can still find it. Desktop's list link no longer draws its own cell.
- Updated dependencies [624a7d8]
  - @stonecrop/schema@0.62.4
  - @stonecrop/themes@0.62.4
  - @stonecrop/utilities@0.62.4

## 0.62.3

### Patch Changes

- ce11081: A dropdown opened in a row's expanded panel near the table's bottom edge now shows its whole list. The table clipped everything drawn past its edges, so on a table with one row a link field's or currency picker's list stopped at the table's bottom and its lower options were hidden (#522). The table now clips only sideways.
- @stonecrop/schema@0.62.3
  - @stonecrop/themes@0.62.3
  - @stonecrop/utilities@0.62.3

## 0.62.2

### Patch Changes

- @stonecrop/schema@0.62.2
  - @stonecrop/themes@0.62.2
  - @stonecrop/utilities@0.62.2

## 0.62.1

### Patch Changes

- @stonecrop/schema@0.62.1
  - @stonecrop/themes@0.62.1
  - @stonecrop/utilities@0.62.1

## 0.62.0

### Minor Changes

- 3635b61: An empty table now shows a full-width "No data" row (or "No matching records" when filters hide every row) once its rows have loaded. When the host sets `config.addable`, the row also offers "Add row", which adds a row through `store.addRow()` and emits `row:add`. Hosts can replace the row through the `empty` slot.
  
  A doctype's table field can turn this on with `addable` in its `TableViewConfig`; AForm turns it off while the form can't edit the record.
  
  The empty row, the pagination footer and the list-expansion panel now span the same `store.columnCount`, so the footer no longer stops one column short with row actions on. A table with a pinned column that starts out empty now sizes the pinned column from its first data row once one arrives.

### Patch Changes

- Updated dependencies [3635b61]
  - @stonecrop/schema@0.62.0
  - @stonecrop/themes@0.62.0
  - @stonecrop/utilities@0.62.0

## 0.61.0

### Minor Changes

- 3c3539d: Add `@stonecrop/block-editor`, an Editor.js block editor (`AEditor`) for rich-text fields, with the Paragraph, Header, List, Quote and Delimiter blocks. The field holds Editor.js `OutputData`; AForm binds it with `v-model`, and it renders as static HTML outside `edit` mode. `@stonecrop/schema` gives `AEditor` the new `richtext` category, `@stonecrop/utilities` adds `formatRichTextCell`, and ATable shows a rich-text column as its plain text, read-only. The Nuxt module installs the editor.

### Patch Changes

- Updated dependencies [3c3539d]
  - @stonecrop/schema@0.61.0
  - @stonecrop/utilities@0.61.0
  - @stonecrop/themes@0.61.0

## 0.60.2

### Patch Changes

- @stonecrop/schema@0.60.2
  - @stonecrop/themes@0.60.2
  - @stonecrop/utilities@0.60.2

## 0.60.1

### Patch Changes

- Updated dependencies [35ea6ea]
  - @stonecrop/schema@0.60.1
  - @stonecrop/themes@0.60.1
  - @stonecrop/utilities@0.60.1

## 0.60.0

### Patch Changes

- aea0baf: A table handed a new list with one row replaced redraws only that row's cells, not every cell in the table.
- @stonecrop/schema@0.60.0
  - @stonecrop/themes@0.60.0
  - @stonecrop/utilities@0.60.0

## 0.59.0

### Patch Changes

- @stonecrop/schema@0.59.0
  - @stonecrop/themes@0.59.0
  - @stonecrop/utilities@0.59.0

## 0.58.4

### Patch Changes

- @stonecrop/schema@0.58.4
  - @stonecrop/themes@0.58.4
  - @stonecrop/utilities@0.58.4

## 0.58.3

### Patch Changes

- @stonecrop/schema@0.58.3
  - @stonecrop/themes@0.58.3
  - @stonecrop/utilities@0.58.3

## 0.58.2

### Patch Changes

- 4a1a274: A quantity or currency cell being edited now shows only the cell's own focus ring: its picker handle no longer draws the browser's ring inside it. The rule removing that ring was dropped by the browser, and printed a warning in every app's production build.
- @stonecrop/schema@0.58.2
  - @stonecrop/themes@0.58.2
  - @stonecrop/utilities@0.58.2

## 0.58.1

### Patch Changes

- @stonecrop/schema@0.58.1
  - @stonecrop/themes@0.58.1
  - @stonecrop/utilities@0.58.1

## 0.58.0

### Patch Changes

- Updated dependencies [246be00]
  - @stonecrop/schema@0.58.0
  - @stonecrop/themes@0.58.0
  - @stonecrop/utilities@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies [e816b7b]
  - @stonecrop/schema@0.57.0
  - @stonecrop/themes@0.57.0
  - @stonecrop/utilities@0.57.0

## 0.56.4

### Patch Changes

- Updated dependencies [e02c837]
  - @stonecrop/schema@0.56.4
  - @stonecrop/themes@0.56.4
  - @stonecrop/utilities@0.56.4

## 0.56.3

### Patch Changes

- @stonecrop/schema@0.56.3
  - @stonecrop/themes@0.56.3
  - @stonecrop/utilities@0.56.3

## 0.56.2

### Patch Changes

- @stonecrop/schema@0.56.2
  - @stonecrop/themes@0.56.2
  - @stonecrop/utilities@0.56.2

## 0.56.1

### Patch Changes

- @stonecrop/schema@0.56.1
  - @stonecrop/themes@0.56.1
  - @stonecrop/utilities@0.56.1

## 0.56.0

### Patch Changes

- @stonecrop/schema@0.56.0
  - @stonecrop/themes@0.56.0
  - @stonecrop/utilities@0.56.0

## 0.55.2

### Patch Changes

- @stonecrop/schema@0.55.2
  - @stonecrop/themes@0.55.2
  - @stonecrop/utilities@0.55.2

## 0.55.1

### Patch Changes

- @stonecrop/schema@0.55.1
  - @stonecrop/themes@0.55.1
  - @stonecrop/utilities@0.55.1

## 0.55.0

### Patch Changes

- @stonecrop/schema@0.55.0
  - @stonecrop/themes@0.55.0
  - @stonecrop/utilities@0.55.0

## 0.54.0

### Minor Changes

- 6496bcc: Number fields and number table cells take arithmetic, such as `12*3+4`, saved as `40` when you leave the box or press Enter; `options.arithmetic: false` turns it off.

### Patch Changes

- Updated dependencies [6496bcc]
  - @stonecrop/utilities@0.54.0
  - @stonecrop/schema@0.54.0
  - @stonecrop/themes@0.54.0

## 0.53.0

### Patch Changes

- @stonecrop/schema@0.53.0
  - @stonecrop/themes@0.53.0
  - @stonecrop/utilities@0.53.0

## 0.52.0

### Patch Changes

- @stonecrop/schema@0.52.0
  - @stonecrop/themes@0.52.0
  - @stonecrop/utilities@0.52.0

## 0.51.0

### Patch Changes

- Updated dependencies [e8842fb]
  - @stonecrop/schema@0.51.0
  - @stonecrop/themes@0.51.0
  - @stonecrop/utilities@0.51.0

## 0.50.1

### Patch Changes

- 7d84fb8: A link cell shows the name of the link it holds now, so a row whose link changes, such as a job task's picked workstation, no longer shows the old name until the page reloads.
- @stonecrop/schema@0.50.1
  - @stonecrop/themes@0.50.1
  - @stonecrop/utilities@0.50.1

## 0.50.0

### Patch Changes

- @stonecrop/schema@0.50.0
  - @stonecrop/themes@0.50.0
  - @stonecrop/utilities@0.50.0

## 0.49.0

### Patch Changes

- Updated dependencies [d5fbd9a]
  - @stonecrop/schema@0.49.0
  - @stonecrop/themes@0.49.0
  - @stonecrop/utilities@0.49.0

## 0.48.1

### Patch Changes

- Updated dependencies [620acb0]
  - @stonecrop/schema@0.48.1
  - @stonecrop/themes@0.48.1
  - @stonecrop/utilities@0.48.1

## 0.48.0

### Patch Changes

- Updated dependencies [d5b5a74]
  - @stonecrop/utilities@0.48.0
  - @stonecrop/schema@0.48.0
  - @stonecrop/themes@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies [a5df570]
  - @stonecrop/schema@0.47.0
  - @stonecrop/themes@0.47.0
  - @stonecrop/utilities@0.47.0

## 0.46.1

### Patch Changes

- @stonecrop/schema@0.46.1
  - @stonecrop/themes@0.46.1
  - @stonecrop/utilities@0.46.1

## 0.46.0

### Patch Changes

- @stonecrop/schema@0.46.0
  - @stonecrop/themes@0.46.0
  - @stonecrop/utilities@0.46.0

## 0.45.1

### Patch Changes

- @stonecrop/schema@0.45.1
  - @stonecrop/themes@0.45.1
  - @stonecrop/utilities@0.45.1

## 0.45.0

### Patch Changes

- @stonecrop/schema@0.45.0
  - @stonecrop/themes@0.45.0
  - @stonecrop/utilities@0.45.0

## 0.44.0

### Minor Changes

- 358ecaf: Replace read-only conversion rows on `ACurrencyInput` and `AQuantityInput` with a compact helper line when the entered unit differs from the base. Remove `stockUomLabel`, `stockQtyLabel`, `conversionFactorLabel`, `baseCurrencyLabel`, `baseAmountLabel`, and `exchangeRateLabel` props.
  
  Table quantity and currency formatters omit redundant units and use `Intl` for currency cells. Quantity column sort/filter compares on `stockQty`. `AQuantityInput` accepts negative quantities.
- 358ecaf: An editable quantity or currency column is edited in its cell: the number is typed in place, and the unit or currency is picked from a list opened with the cell's ▾ handle or Shift+ArrowDown. The cell editor and its lists come from `@stonecrop/aform`, which registers them when installed.
- 358ecaf: Exports `TableStore`, the type of a table's store. The components and row actions that take a store use it, so their declarations and docs name it instead of writing out the store's whole type: atable's API docs shrink from 8 MB to 180 KB.

### Patch Changes

- 358ecaf: Sorting a quantity or currency column puts an emptied value with the blank cells, rather than ranking it as 0. A column's `component` decides how its cells compare, not the keys its values carry.
- Updated dependencies [358ecaf]
- Updated dependencies [358ecaf]
- Updated dependencies [358ecaf]
- Updated dependencies [358ecaf]
  - @stonecrop/utilities@0.44.0
  - @stonecrop/themes@0.44.0
  - @stonecrop/schema@0.44.0

## 0.43.0

### Minor Changes

- 63f68d7: A new record (`initializeRecord`) or table row (`addRow`) no longer gives a field a value nobody entered, so a save leaves it to the database's default instead of sending `''`, 0, false or null.

### Patch Changes

- @stonecrop/schema@0.43.0
  - @stonecrop/themes@0.43.0
  - @stonecrop/utilities@0.43.0

## 0.42.0

### Minor Changes

- f5d09ad: A server-backed table whose first page fails to load says so, with the server's message and **Try again**, in place of its rows, and a failed **Load more** keeps the rows and says why, where both failed silently before.

### Patch Changes

- @stonecrop/schema@0.42.0
  - @stonecrop/themes@0.42.0
  - @stonecrop/utilities@0.42.0

## 0.41.1

### Patch Changes

- @stonecrop/schema@0.41.1
  - @stonecrop/themes@0.41.1
  - @stonecrop/utilities@0.41.1

## 0.41.0

### Minor Changes

- 863c853: `ASemverInput` has its own `semver` component category, so atable filters a semver column as text and sorts it by version precedence: `1.2.0` before `1.10.0`, and a prerelease before its release.

### Patch Changes

- Updated dependencies [863c853]
- Updated dependencies [863c853]
  - @stonecrop/schema@0.41.0
  - @stonecrop/utilities@0.41.0
  - @stonecrop/themes@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies [a5f8744]
- Updated dependencies [a5f8744]
  - @stonecrop/schema@0.40.0
  - @stonecrop/themes@0.40.0
  - @stonecrop/utilities@0.40.0

## 0.39.0

### Minor Changes

- 835f62c: `ATable` no longer changes the list passed as `rows`; an edit arrives only through `update:rows`, so a host that passes `rows` without `v-model:rows` must listen for it.

### Patch Changes

- 835f62c: The row actions menu now casts `--sc-overlay-shadow`, whichever way it opens.
- Updated dependencies [835f62c]
- Updated dependencies [835f62c]
- Updated dependencies [835f62c]
- Updated dependencies [835f62c]
  - @stonecrop/schema@0.39.0
  - @stonecrop/themes@0.39.0
  - @stonecrop/utilities@0.39.0

## 0.38.1

### Patch Changes

- 74ea65f: fix atable expansion row wobble
- @stonecrop/schema@0.38.1
  - @stonecrop/themes@0.38.1
  - @stonecrop/utilities@0.38.1

## 0.38.0

### Patch Changes

- @stonecrop/schema@0.38.0
  - @stonecrop/themes@0.38.0
  - @stonecrop/utilities@0.38.0

## 0.37.0

### Patch Changes

- @stonecrop/schema@0.37.0
  - @stonecrop/themes@0.37.0
  - @stonecrop/utilities@0.37.0

## 0.36.0

### Patch Changes

- e673267: `ADateRange` and the table's default date cell read and write each `YYYY-MM-DD` day as that day, so neither shows or saves a date a day off outside UTC.
- e673267: `ADuration` has its own `duration` component category, so a new record starts it at `null`, which an `interval` column accepts, where it started at `''`, and atable still filters it as text.
- e673267: The table's date filters compare the day each cell shows in the user's time zone, so a date-time range keeps every time on its last day and leaves out rows with no date.
- e673267: The table's date filters no longer move a date held as a number into the current year, so a number in a date or date-time column matches no day, as its default display of "Invalid Date" says.
- Updated dependencies [e673267]
- Updated dependencies [e673267]
- Updated dependencies [e673267]
  - @stonecrop/schema@0.36.0
  - @stonecrop/utilities@0.36.0
  - @stonecrop/themes@0.36.0

## 0.35.0

### Minor Changes

- 2f16a84: `config.zebra` stripes rows with `--sc-row-color-zebra-light` and `--sc-row-color-zebra-dark`; rows are one colour by default.
- 2f16a84: Components read the floor's surface, border and radius tokens instead of hard-coded colours and radii, so a host restyles them from the floor alone.
- 2f16a84: A `list-expansion` table in a form opens each row as an editable form, through the `content` slot ATable now forwards to its rows.

### Patch Changes

- 2f16a84: A cell's popup renders beside the table instead of inside it and opens below the cell, so later rows no longer paint over it.
- Updated dependencies [2f16a84]
- Updated dependencies [2f16a84]
- Updated dependencies [2f16a84]
  - @stonecrop/schema@0.35.0
  - @stonecrop/themes@0.35.0
  - @stonecrop/utilities@0.35.0

## 0.34.0

### Patch Changes

- Updated dependencies [e9c340f]
  - @stonecrop/themes@0.34.0
  - @stonecrop/schema@0.34.0
  - @stonecrop/utilities@0.34.0

## 0.33.0

### Patch Changes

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
  - @stonecrop/utilities@0.32.0
  - @stonecrop/schema@0.32.0
  - @stonecrop/themes@0.32.0

## 0.31.0
Mon, 07 Sep 2026 08:46:18 GMT

_Version update only_

## 0.30.0
Thu, 27 Aug 2026 12:30:32 GMT

_Version update only_

## 0.29.0
Tue, 25 Aug 2026 08:42:39 GMT

### Patches

- Give the column filter a defined text colour and remove var() fallbacks that disagreed with the token floor

## 0.28.0
Tue, 25 Aug 2026 08:06:54 GMT

_Version update only_

## 0.27.0
Fri, 21 Aug 2026 09:43:22 GMT

### Patches

- Cover badge cell rendering for ASegmentedControl columns

## 0.26.0
Fri, 21 Aug 2026 08:57:32 GMT

_Version update only_

## 0.25.0
Thu, 20 Aug 2026 09:10:32 GMT

### Minor changes

- Add useTablePagination and a default pagination footer, windowing rows after filter and sort, with an optional in-memory page size and server-backed Load more.
- Derive a column's filter widget from its component category via resolveFilterType, and search link cells on both id and display text.

## 0.24.0
Thu, 20 Aug 2026 08:19:12 GMT

_Version update only_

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

- Render link cells from { id, displayText } objects returned by native queries instead of fieldname__display siblings.

## 0.20.0
Mon, 17 Aug 2026 18:41:19 GMT

_Version update only_

## 0.19.0
Mon, 17 Aug 2026 12:46:25 GMT

### Minor changes

- Use a link's pre-resolved display text from the row instead of refetching it.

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

- Externalize @vueuse and @stonecrop dependencies from the bundle; clean dist on every build

## 0.16.2
Wed, 22 Jul 2026 08:50:22 GMT

_Version update only_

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

- combine AExpansionRow and ARow

## 0.13.14
Wed, 01 Jul 2026 08:35:25 GMT

### Patches

- add row-click and row-open event emitters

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

- update missing docstrings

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

_Version update only_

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

_Version update only_

## 0.12.4
Thu, 14 May 2026 07:19:11 GMT

### Patches

- add link resolver to table components

## 0.12.3
Wed, 13 May 2026 12:28:05 GMT

_Version update only_

## 0.12.2
Wed, 13 May 2026 10:58:06 GMT

_Version update only_

## 0.12.1
Wed, 13 May 2026 09:25:06 GMT

### Patches

- fix lint errors
- update node to v24

## 0.12.0
Mon, 11 May 2026 06:46:46 GMT

### Minor changes

- allow schema to be passed to ATable to generate columns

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

_Version update only_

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

_Version update only_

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

_Version update only_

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

_Version update only_

## 0.10.0
Wed, 11 Mar 2026 12:07:57 GMT

### Patches

- update eslint config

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

### Patches

- Add Row Control component and examples
- close action dropdowns when toggling another dropdown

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

- change schema value from type -> fieldtype

## 0.6.3
Mon, 05 Jan 2026 10:50:40 GMT

_Version update only_

## 0.6.2
Wed, 03 Dec 2025 13:42:21 GMT

_Version update only_

## 0.6.1
Wed, 03 Dec 2025 11:14:09 GMT

### Patches

- Added a new component that allows sorting and filtering props, resolving issue #258.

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

### Updates

- Tests ACell added - non-editable cases

## 0.4.34
Fri, 22 Aug 2025 11:51:31 GMT

### Patches

- allow default expansion levels to tree-views

## 0.4.33
Wed, 06 Aug 2025 11:40:05 GMT

### Patches

- select all text for edit when a cell is focused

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

- allow dependency graphs to be disabled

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

### Patches

- allow reactive columns in table

## 0.4.25
Wed, 23 Jul 2025 10:44:48 GMT

### Patches

- build display and table properties dynamically

## 0.4.24
Wed, 23 Jul 2025 06:27:53 GMT

### Patches

- add tree-views for Gantt

## 0.4.23
Mon, 21 Jul 2025 09:55:33 GMT

### Patches

- sync table updates with the store

## 0.4.22
Mon, 21 Jul 2025 07:27:47 GMT

### Patches

- add debounce prop to table cell update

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

### Patches

- Refactored ATableHeader to remove the id="resizable" and replace it with a ref for better handling of multiple tables.

## 0.4.15
Wed, 21 May 2025 08:56:14 GMT

### Patches

- pass colspan data in gantt drag emit

## 0.4.14
Tue, 20 May 2025 08:13:28 GMT

### Patches

- emit initial state after gantt drag

## 0.4.13
Wed, 14 May 2025 15:59:57 GMT

_Version update only_

## 0.4.12
Tue, 15 Apr 2025 09:33:23 GMT

### Patches

- use specific key to fetch gantt bar's color

## 0.4.11
Wed, 26 Mar 2025 06:51:27 GMT

### Patches

- add gantt view for tables

## 0.4.10
Fri, 07 Mar 2025 13:49:04 GMT

### Patches

- send cell update emit values as object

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

### Patches

- amodal uses cell and row sizes to calculate position

## 0.4.5
Sat, 08 Feb 2025 20:45:28 GMT

_Version update only_

## 0.4.4
Mon, 27 Jan 2025 16:00:06 GMT

### Updates

- added gradient to changed rows in atable

## 0.4.3
Fri, 24 Jan 2025 05:56:48 GMT

### Patches

- added atable loading component

## 0.4.2
Thu, 23 Jan 2025 20:24:26 GMT

_Version update only_

## 0.4.1
Thu, 23 Jan 2025 10:02:28 GMT

_Version update only_

## 0.4.0
Tue, 21 Jan 2025 10:56:53 GMT

### Patches

- replace crypto uuid generation with randomly generated hash string
- lock typescript dependency

## 0.3.11
Mon, 20 Jan 2025 07:32:03 GMT

_Version update only_

## 0.3.10
Wed, 15 Jan 2025 14:30:10 GMT

### Patches

- added fix for modal positioning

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

_Version update only_

## 0.3.4
Wed, 18 Dec 2024 09:54:31 GMT

### Patches

- emit cell update in columns with format

## 0.3.3
Tue, 17 Dec 2024 13:42:30 GMT

### Updates

- modal scrolls with cells and detects edges

## 0.3.2
Tue, 17 Dec 2024 10:07:54 GMT

### Patches

- update table cell value reactively

## 0.3.1
Tue, 17 Dec 2024 08:28:48 GMT

### Patches

- don't set header width until rows are loaded

## 0.3.0
Mon, 16 Dec 2024 07:40:48 GMT

### Patches

- update import paths to avoid API extraction bugs

## 0.2.67
Fri, 13 Dec 2024 12:32:30 GMT

_Version update only_

## 0.2.66
Fri, 13 Dec 2024 12:15:19 GMT

### Patches

- minor style updates for Atable

## 0.2.65
Fri, 13 Dec 2024 06:53:37 GMT

### Patches

- externalize pinia dependency

## 0.2.64
Wed, 11 Dec 2024 07:45:13 GMT

### Minor changes

- use pinia to track table state

## 0.2.63
Mon, 09 Dec 2024 18:06:22 GMT

_Version update only_

## 0.2.62
Thu, 05 Dec 2024 14:20:47 GMT

### Patches

- expose table data on initialization

## 0.2.61
Tue, 03 Dec 2024 06:50:08 GMT

_Version update only_

## 0.2.60
Tue, 03 Dec 2024 06:36:32 GMT

_Version update only_

## 0.2.59
Mon, 02 Dec 2024 12:40:00 GMT

### Patches

- add uncounted table option

## 0.2.58
Wed, 27 Nov 2024 12:32:53 GMT

_Version update only_

## 0.2.57
Sat, 23 Nov 2024 17:29:12 GMT

### Patches

- updated styling for Atable

## 0.2.56
Tue, 19 Nov 2024 09:44:33 GMT

_Version update only_

## 0.2.55
Tue, 19 Nov 2024 07:13:25 GMT

### Patches

- fix cell modified colour with column format function

## 0.2.54
Mon, 18 Nov 2024 13:04:04 GMT

_Version update only_

## 0.2.53
Thu, 07 Nov 2024 13:02:28 GMT

### Patches

- change cell style on value update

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

### Patches

- allow arbitrary HTML in table cells

## 0.2.44
Mon, 21 Oct 2024 12:11:04 GMT

### Patches

- replace uuid dependency with inbuilt crypto module

## 0.2.43
Wed, 16 Oct 2024 14:33:45 GMT

_Version update only_

## 0.2.42
Wed, 16 Oct 2024 07:47:14 GMT

### Patches

- use fixed positioning for modal

## 0.2.41
Wed, 16 Oct 2024 06:45:08 GMT

### Patches

- make modal placement dynamic

## 0.2.40
Mon, 14 Oct 2024 07:43:10 GMT

### Patches

- added pinned columns via sticky positioning

## 0.2.39
Mon, 07 Oct 2024 11:54:55 GMT

### Patches

- allow modal component to be set dynamically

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

_Version update only_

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

### Patches

- Add context to cell format function

## 0.2.26
Wed, 24 Jul 2024 13:12:28 GMT

### Updates

- added ui icons to atable

## 0.2.25
Wed, 10 Jul 2024 12:10:33 GMT

### Minor changes

- Add API extractor + update typings

## 0.2.24
Mon, 08 Jul 2024 14:41:43 GMT

### Patches

- Avoid recursion issues

## 0.2.23
Thu, 27 Jun 2024 18:06:02 GMT

### Updates

- moved styling to root defastylesheetult.css
-  Updated form labels to match table heading; onsolidated similar styles.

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
- allow user to drag and resize aTable columns

## 0.2.14
Fri, 10 May 2024 11:10:09 GMT

### Patches

- Add prepublish script

## 0.2.13
Mon, 06 May 2024 11:40:42 GMT

### Patches

- Update table keyboard navigation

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

- Version bump
- Update dependencies
- Update package name
- Remove distributable files from git

## 0.2.0
Fri, 14 Oct 2022 23:32:04 GMT

### Minor changes

- Add story for list view tables

## 0.1.1
Thu, 29 Sep 2022 12:25:57 GMT

### Patches

- Reconfigure build outputs

