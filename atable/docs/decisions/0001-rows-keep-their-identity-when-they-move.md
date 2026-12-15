---
status: accepted
date: "2026-12-14"
deciders: ['Rohan Bansal']
---
# A table refers to a row by its identity, never by its position

## Context and Problem Statement

ATable identifies a row by its position in `rows`. Several things point at a row that way:

* a tree row's `parent`, the index of its parent row;
* a tree row's collapsed state and every row's edited flag (`rowExpandStates`, `rowModifications`), kept by row index;
* a Gantt bar's id, `gantt-bar-row-<row>-col-<col>`, fixed when the bar's cell is created, and each arrow, which names the bar ids it joins;
* the key that tells Vue which row component to reuse, `` `${originalIndex}-${filteredIndex}` ``. A Gantt bar's colour, like its id, is fixed when its cell is created, so after a move a reused cell keeps drawing the bar of the row it was made for (#652). With only this key changed to follow the row object, the bars followed their rows after Move Down and Add Record, while the arrows still named the old positions (#653).

Every action that changes positions has to renumber each of these, and each action renumbers its own subset. On development (0.65.4):

| Action | Collapsed state, edited flag | Tree parent | Gantt bars and arrows |
|---|---|---|---|
| Insert, Add, Duplicate | not renumbered | not renumbered (#616) | not renumbered (#652, #653) |
| Delete | renumbered | not renumbered (#616, #623) | not renumbered (#652, #653) |
| Move Up, Move Down | renumbered | not renumbered (#616) | not renumbered (#652) |
| Taking a sort's order (#601) | renumbered | skipped on trees (#620) | skipped on Gantt tables (#620) |

Each open fix fills one or two cells: #646 renumbers parents on insert, delete and move; #651 renumbers parents on delete; #648 renumbers parents and arrows when a sort's order is taken. The reviews of #646 and #648 each turned up a gap next to the one fixed: on #646, the indent of rows below a deleted middle level, and the renumbering rewriting a list table's own `parent` column; on #648, the rows a filter hides, and the Gantt arrows after the move or insert. So cells of the table above have come up again sorted (#620), filtered (#648's review) and on list tables (#646's review). The docs give position as the reason for a limitation: sorted tree and Gantt tables "keep the rows' own order, because their parents and arrows point at rows by their places".

One gap no issue covers yet: after Insert Above on a tree's first row, a collapsed row's state stays at its old index, on the row that now sits there.

Position also reaches the apps that use the table:

* A row action's `handler` hook is called with the row's index and the table's store, and returning `false` skips the table's own action.
* FAB keeps previews beside a table's rows, keyed by a saved row's `id` and by position for a row not saved yet, and its own comment says such a row "may show its neighbour's last preview" after a move (`useRowPreviews.identityOf`). FAB's `useRowListWrites` notes that Stonecrop's form "hands the list back as a copy, so a row is found by its position or id, never by object".
* FAB's `DocumentLineTable` draws its rows through the table's `body` slot, keyed by `row.id ?? rowIndex`, runs Insert, Delete and Move itself through the store's index methods (`insertRowAbove`, `insertRowBelow`, `deleteRow`, `moveRow`), and then writes each row's position into `rowOrder` for the line kinds that declare it. Its other tables call `store.rows`, `setCellData`, `addRow` and `deleteRow` by index.
* A save hands a table's rows back in the server's order, not the table's. Run against the adapter's test database (PGlite): a Save sending a record's lines in another order succeeds, reports `droppedFields: ["lines"]`, and the record it returns, like the next read, has the lines in the server's order, by the link's `orderBy` or, with none, by primary key. Run as a client unit test: `dispatchAction` files that order over the one the client sent. The table's own moves write no ordering field, so a row moved in a form's table does not keep its place in the stored record through a Save. A form opened on the record afterwards reads the stored record (`useStonecrop`); whether a form already open shows the new order at once was not traced.

Two more patterns come from the same choice:

* A tree's structure is stored three times: in the `parent` links, in the order of `rows` (an unsorted tree is drawn in array order; only a sorted one is drawn by walking the parent links, in `sortTree`), and in each row's `indent`, which the app supplies. When they disagree, a row shows under the wrong parent or at the wrong depth: #622, and findings on #646 (indent after deleting a middle level) and #648 (rows a filter hides, after a sorted action). `indent` is not only a tree's: it is a width in `ch` that shifts a row's first cell in list and Gantt views too, with no parent link, and the docs' tree demo uses 2 per level.
* A row action is given a row's position in `rows`, while the user picked the row by its place on screen, so each action converts between the two: #601, #620.

How should the table refer to a row, so that no action, sort, filter, save or new kind of per-row state can leave something at a row's old position, and an app that hooks into the table names rows the same way?

## Decision Drivers

* Everything that belongs to a row stays with it through every action and every save: its children, its collapsed state, its bar and arrows, and what an app keeps beside it.
* A new kind of per-row state, or a new action that moves rows, stays correct without a change anywhere else.
* One question has one definition: "which row is this" is answered in one place, the same for the table, its hooks and the app.
* A mistake fails loudly: a row the table cannot tell apart from another is refused, never placed by guess.
* Behavior reads a declaration, never a shape: the table must not guess a row's identity from a field named `id`.
* A new row has no server identity until it is saved, unless the app composes one: a Stonecrop doctype field can default to `uuidv7`, which is resolved when a record is composed. Rows added in a form's table are written into the record as the table made them (`AForm` passes `update:rows` to `applyChanges`), and the table makes a new row with no identity field.
* Correctness and robustness come before effort and compatibility.

## Considered Options

* Option 1: keep positions; each action renumbers what it knows about (today).
* Option 2: keep positions; one renumbering function that every action that moves rows goes through.
* Option 3: each row carries a key the table gives it, which moves with the row; everything inside the table refers to rows by key, and positions are worked out only where the public API names them.
* Option 4: the app declares which field identifies a row, and the table keys everything by that field.
* Option 5: as Option 3, but a row's key is its declared identity when it has one, a tree row's `parent` names its parent's identity, and rows the app hands back are matched by identity (chosen).
* Option 6: nested rows: each row holds its children, so a tree's structure is the shape of `rows`.

## Decision Outcome

Chosen option: "Option 5", because it is the only option with one way to refer to a row everywhere: in the app's data, inside the table, in its events and in its hooks.

* The app declares which field holds a row's identity, through a new table setting, as a doctype declares its `primaryKey`. A Stonecrop form passes its rows' doctype's key. A tree table must declare it; one that does not is refused with an error naming the setting.
* A row's key is its identity. A row without one, a new row not yet saved, or every row of a list or Gantt table that declares no identity field, gets a key from the table and keeps it until it has an identity.
* Inside the table, every reference to a row is by key: collapsed state, edited flag, Gantt bar ids and arrow ends, and the component key.
* A tree row's `parent` names its parent's identity. A row the table makes is a root, as no row action adds a child, so a new row becomes a parent only when the app has given it an identity. atable exports a function that turns a tree's index parents into identity parents, for apps moving their data over once.
* An app can supply the data for a row the table makes, through a hook called on Add, Insert Above, Insert Below and Duplicate. A Stonecrop form composes it from the row doctype's defaults, so a doctype whose key defaults to `uuidv7` gives a new row its identity before it is saved. Without the hook, Duplicate leaves the copy's identity empty, so the copy is a new row.
* When the app hands the table rows, each takes the key of the row it matches: by identity when it has one; failing that, the same row object the table handed out (as a `v-model` round trip returns it); failing that, by position among the rows without an identity, so the nth such row takes the key of the nth such row before. A row whose identity the table has not seen gets a new key; a newly saved row arrives this way. Two rows with one identity are refused with an error naming it.
* The store's methods an app calls from a slot or a handler (`rows`, `columns`, `setCellData`, `addRow`, `insertRowAbove`, `insertRowBelow`, `deleteRow`, `moveRow`) keep their index parameters and turn the index into a key inside, and the `body` slot keeps passing a row's index.
* Events and hooks name a row by its key as well as its index: `row:move`, `row:add`, `row:delete`, `row:insert-above`, `row:insert-below`, `row:duplicate` and a row action's `handler`. An arrow names its bars by row key inside the table; `connection:event` keeps each end's `barId` and adds its row key. Nothing an event carries today is removed.
* A tree's structure is its parent links alone. Every tree is drawn by walking them, sorted or not, so the order of `rows` only orders siblings. A tree whose parent links form a cycle is refused with an error naming the rows in it: a walk from the roots never reaches them, so unchecked they would silently not be drawn.
* `indent` stays the app's: the table reads it only to shift a row's first cell. When an action of the table's own changes a row's depth (deleting a middle level), it shifts the indent of each row below by the indent gap between the removed row and its child, so a tree indented 2 per level stays 2 per level. A tree can instead declare its indent per level, a new setting; then each row's indent is its depth in the parent links times that step, and `indent` is not read.
* It is built in steps, each released on its own and held to the tests under Confirmation: first one place that every action that moves rows goes through (Option 2), with no change to the public API; then keys behind it; then `parent` by identity, the hooks and the event fields, released as a breaking version with a migration note.

### Consequences

Expected effects, each to be confirmed by the tests under Confirmation, except where a check is named:

* Good, because a move, insert, delete, duplicate or sort changes no reference, so there is nothing to renumber and no gap to leave.
* Good, because a tree row's parent and a row's per-row state follow it through any order the app or a save hands back, being matched by identity.
* Good, because an app keys its own per-row state, such as FAB's previews, by the identity the table uses, and a hook names the row it acts on the same way.
* Good, because a row the table cannot place (two rows with one identity, a tree with no identity field, a parent cycle) is refused with an error rather than placed by guess or left out.
* Good, because the order of `rows` can no longer put a tree row among another parent's rows. Today it does: on development, Insert Below on a parent puts the new row between the parent and its children, which are then drawn after it (checked); on #648, rows a filter hides stay behind while their parents move. A filter that hides a row's parent (#622) is not covered by this, as that row's `indent` still shifts it: #650 keeps a shown row's ancestors, which on #622's steps draws the hidden parent again with the row under it (checked on #650 merged with development; #650 is not reviewed yet).
* Good, because Gantt bars follow their rows once rows are keyed by row (checked: changing only the component key fixed #652's Move Down and Add Record).
* Good, because an arrow named by row key stays right for an app that keeps what `connection:event` reports, where an id carrying a row index goes stale at the next move.
* Bad, because `parent` changes meaning and a tree table must declare its identity field. Event and `connection:event` fields are only added to. No app uses tree or Gantt views: FAB is the only app that uses atable (Rohan Bansal), and its tables use only `list` and `list-expansion`, no FAB row carries `parent`, and no FAB doctype has a field named `parent` (checked); in this repo, only the docs' demos and atable's tests use them.
* Bad, because a newly saved row arrives with an identity the table has not seen and starts over, unless the app gave it an identity through the new-row hook. What a new row can hold before its first save is small: its edited flag, which nothing on screen shows (checked); an open expansion panel, which would close; and arrows, only on a row duplicated from a Gantt row.
* Bad, because a list or Gantt table that declares no identity field, given rows back as copies in another order, matches them by position and puts its per-row state on the wrong rows. A Stonecrop form avoids this by passing its doctype's key, which covers a save's reordering and the expansion panels of FAB's `list-expansion` tables (kept by row index today, checked); an app that hands back the table's own row objects is matched by object.
* Bad, because it is the largest change but Option 6's: it rewrites the store's row handling, the Gantt cell's ids and the table's events, the ground #646, #648 and #651 cover, and the fixes #652 and #653 need.
* Bad, because `indent` can still disagree with the parent links in a tree that does not declare its indent per level, when the app sets it so; the table keeps it in step only through its own actions.

* Neutral, because FAB, the only app that uses atable, needs no change: it uses no tree or Gantt views and no Duplicate (checked), its store calls keep their index parameters, and event fields are only added to. Its `rowOrder` writes stay needed, as this decision does not keep a row's order through a save; its `row.id ?? rowIndex` key and `identityOf` could later use the table's key.

### Limits of the mitigations

* Composing a new row's identity up front keeps it through the save only where the write keeps a key it is sent. The adapter's own create does: a declared key present in the patch is inserted as given, and only an absent one takes the column's default (checked). The adapter's own save writes only column-backed fields, and a table field is a relation rather than one (`columnBackedFields`), so it leaves a form's child rows out and lists them in `droppedFields` (checked); they are written by whatever saves them, in FAB its own handlers, which were not checked. No FAB doctype defaults a key to `uuidv7` today (checked: none of 140).
* The migration helper moves data whose index parents are right; it cannot repair a tree whose index parents already point at the wrong rows.

## Pros and Cons of the Options

### Option 1: each action renumbers what it knows about

* Good, because it needs no design work.
* Bad, because every new kind of per-row state or new action adds a column or a row to the table above, each gap a bug until someone hits it, which is how #616, #620, #623, #652 and #653 came about.

### Option 2: one renumbering function

* Good, because it is small: #646 already renumbers parents in one function, and #651's delete lowers `indent` by the gap between the deleted row and its child, the rule this record keeps.
* Good, because an action that goes through the function renumbers every reference the function knows.
* Bad, because a new kind of reference still has to be added to the function by hand.
* Bad, because the component key is positional as well, and a renumbering function does not change it: the key is what fixes #652 (checked).
* Bad, because rows a save hands back in another order still meet per-row state kept by position.

### Option 3: a key that moves with the row

* Good, because nothing inside the table depends on a row's position.
* Bad, because the app still names a tree row's parent by its index, so there are two ways to refer to a row, the app's index and the table's key, with a translation between them where rows come in and go out.
* Bad, because rows the app hands back are matched by position, and a save hands them back in the server's order (run against the adapter and the client), which puts per-row state on the wrong rows.
* Bad, because a key tied to the row object would not survive the form's round trip, which hands rows back as copies (as FAB's code notes).

### Option 4: an app-declared identity field

* Good, because the key means something to the app, and saved Stonecrop records have one.
* Good, as a way to match rows the app hands back, because it stays right when a save returns them in another order.
* Bad, because a new row has no value in that field until it is saved or composed, and a plain table may have no such field, so it cannot be the only key.
* Bad, because Duplicate copies the whole row, the identity field included (`duplicateRow` deep-copies it, checked), so two rows would claim one identity unless the copy's field is cleared.

### Option 5: identity as the key, `parent` by identity, on Option 3 (chosen)

* Good, because one way to refer to a row holds in the app's data, inside the table, in events and in hooks.
* Good, because Option 3's keys cover the rows Option 4 cannot, new rows and tables with no identity field.
* Bad, because it changes `parent`, events and `connection:event` for every app that uses them.
* Bad, because a newly saved row starts over unless the app composes its identity.

### Option 6: nested rows

* Good, because a tree's structure would be the shape of its data, with no `parent` field to keep in step, and a move among a parent's children would change nothing else (expected).
* Bad, because per-row state would be kept by a row's path, which changes on an insert as an index does, so it needs keys as well (expected).
* Bad, because `rows` is one flat array for every view, and cells (`` `${colIndex}:${rowIndex}` ``), events (`row:move` and the others) and the app's `v-model` all address a row by its index in it (checked); each would need a path into the tree instead (expected).
* Bad, because apps hand the table flat lists of records (FAB's tables take `TableRow[]`, checked), so a tree app would build the nesting from them and flatten it back.

## Confirmation

Each cell of the table above becomes a test: every row action on list, tree, tree-Gantt and Gantt tables, unsorted, sorted and filtered, checks that each row keeps its children, collapsed state, bar and arrows, and that the rows the app gets back name the right parents. Further tests hand the table its rows back in another order, as copies, as the same objects, with a newly saved row, with an unsaved row moved past a saved one, and with two rows sharing an identity, and give a tree a parent cycle; each checks that every row's state follows it or the table refuses. A prototype of the matching and tree rules passes these cases outside the repo; it found the two rules above that position counts only rows without an identity, and that a cycle is refused.

## More Information

Issues and pull requests in this area: #616 (#646), #620 (#648), #622 (#650), #623 (#651), #639, #652, #653, and #621 (#649), which draws the `indent` this keeps.
