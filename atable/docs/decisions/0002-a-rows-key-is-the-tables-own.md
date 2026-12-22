---
status: proposed
date: "2026-12-22"
deciders: ['Rohan Bansal']
---
# A row's key is the table's own, and a declared identity field matches the rows an app hands back

This record builds on [record 0001](0001-rows-keep-their-identity-when-they-move.md). For list tables it replaces four of 0001's outcomes, each for a reason found by building it: refusing two rows with one identity dropped the app's rows; once such rows are shown, 0001's order of matching put their state on each other; matching rows without an identity by position among themselves moved a newly saved row's state onto a row added in the same hand-back; and an identity as a row's key needs more built than the table's own key, for an aim no app has now. 0001's other outcomes are no longer decided: each is decided when an app needs it, starting from 0001's reasoning.

## Context and Problem Statement

Record 0001 chose to refer to every row by its identity, built in steps: one function that every action that moves rows goes through, then keys behind it, then `parent` by identity, the hooks and the event fields as a breaking version. The first step shipped in 0.65.6. Through 0.66.7, state still landed on the wrong row in two ways:

* A drawn row's component key was its position, so a cell's edited mark, held in the cell, stayed at its place when the table's own Insert, Add, Delete or Move moved the rows, and was lost on Duplicate and on a sort (checked).
* Rows the app hands back met state kept by position. A save hands a form's rows back as copies, in the server's order (checked through Stonecrop's own save with a stand-in server; the order also checked for record 0001). The one app known to use atable also builds one table's rows anew on every change, ordered by a value the user edits: in a copy of that table built from the app's own functions, not in the app, an open panel moved to another row on removing a row, on an edit that reordered the rows, and on a new row appearing above it (checked); with the identity field named, it stays on its row (checked).

Between saves, Stonecrop's Desktop hands a table back its own row objects after a cell edit, and a row the app itself replaces comes back as a copy (checked). Gantt bars follow their rows through the table's own actions and through rows the app hands back (0.66.7); arrows follow them through the table's own actions (0.66.5). No app known to use atable uses tree or Gantt views (record 0001, checked there).

How should a list table key its rows, and match the rows an app hands back, now?

## Decision Drivers

* Record 0001's drivers, with one change. Most of what follows rests on its first, "Everything that belongs to a row stays with it through every action and every save", and on this repository's rule that a defect is one that is silent or wrong.
* The change: two rows sharing an identity are shown, and the state held for them can go to the copy that comes first, where 0001's fourth driver said a row the table cannot tell apart from another "is refused, never placed by guess".
* Only what the one app known to use atable needs now, which is its list tables.

## Considered Options

* Matching rows handed back: keys only, by object then position, or keys and a declared identity field.
* The order of matching: identity, then the same row object (record 0001), or the same row object first.
* A row's key: its identity when it has one (record 0001), or the table's own for every row.
* Where the identity field is declared: inside the table's `config`, or a table prop of its own, `identityField`.
* Two rows handed in with one identity: refused with an error (record 0001), or a console error with both rows shown.
* A row handed in as a copy with an identity the table never held, such as a new row after its first save: paired with a row held without an identity, by order; paired that way only when exactly one such pair exists; matched by its place while no row has moved; or a new row (record 0001).
* A row without an identity: matched by its position among the rows without one (record 0001), or by its place in the whole list, as on 0.66.7.

## Decision Outcome

Chosen options: keys and a declared identity field; the same row object first; the table's own key for every row; an `identityField` prop; a console error with both rows shown; for a newly identified copy, its place while no row has moved, as a stopgap; a row's place in the whole list. Decided by Rohan Bansal; the names `identityField` and `rowKeys` are proposals for Tyler Matteson.

* Keys and a declared identity, because rows a save or an app hands back as copies in another order keep their state only by an identity.
* The same row object first, because once two rows sharing an identity are shown, which this record changes, 0001's order broke its first driver: handed back as the same objects in another order, the one coming back first took the other's open panel or picker and the next pick went into the wrong row (checked).
* The table's own key, because keys from the table never collide within a table and a row keeps its key while held as the same object, its identity written in place included. An identity as the key could do the same only with more building: keeping the table's keys apart from identities, which otherwise collide, and carrying state across when an identity is written onto a row (both checked on a variant). That building served 0001's aim of one way to refer to a row in an app's own data, which no app needs now.
* An `identityField` prop, because a form passes its rows' doctype's key to it with no special code, as it passes the other keys of a field's schema.
* A console error with both rows shown, because refusing broke 0001's first driver and was a silent defect: the error is thrown while the table takes new rows, so the table goes on showing the rows it had, with nothing on screen, and the next edit hands those back, dropping the app's new ones (checked). Refusing logs a single console error too, so it was no louder.
* Its place while no row has moved, as a stopgap and not the intended design, because starting over took the cursor, the open panel and text not yet written from someone still working in a new row when its first save came back (checked). Matching by place is a guess, which two new rows answered in the other order defeat. The intended design is record 0001's: a new row has its identity before its first save, so nothing is guessed. That needs a hook for the app to supply it and a server that accepts it, and is not scoped yet; when it is built, this rule is reconsidered, for rows whose server alone makes their identity.
* A row's place in the whole list, because 0001's position among rows without an identity broke its first driver: on a new row's first save, a blank row the app added after it in the same hand-back took the new row's open panel and picker, and the next pick was written there (checked). Matched by place, that blank row gets nothing; one that lands in the saved row's old place takes them, as on 0.66.7 (checked). Rows without an identity never take a state 0.66.7 would not give them, and every unsaved row keeps the state 0.66.7 keeps (checked, 44 hand-back shapes and 1440 generated ones).

What follows from them:

* Every row has a key from the table, unique within that table. The store exposes the keys as `rowKeys`, in the order of `rows`: `rowKeys[i]` is the key of `rows[i]` (after a write straight into `rows`, from the table's next update). An app reads them and never writes them. Tree tables keep their rows' collapsed state by the same keys; a tree row's `parent` still names an index.
* A table matches each row handed to it by being the same row object; failing that, by the field its `identityField` prop names; failing that, for a row without an identity, by taking the key of the row held at the same place when that row had no identity either and no row took its key. While no row has moved (as many rows came back as were held, and every row the table recognises is in its own place), a row with an identity new to the table takes the key held at its place too. When saved rows were held and none came back, the rows are another record's, and a row with an identity is not matched by place. Any other row gets a new key. A Stonecrop form passes the prop for a table drawn from a row doctype; an app that builds its own rows names the field.
* Duplicate clears the identity field on the copy, so the copy is a new row.
* A Stonecrop form writes a key typed in a row's panel onto the table's own row before handing the edit to the app, so the row keeps its panel open when the app hands the key back as typed. A key edit the app refuses stays in the table's row, and goes to the app again with the next edit (checked).
* Text typed in a cell is written after a pause, and is dropped if the cell is no longer drawn and its row is gone or has moved by then (checked).
* Two rows with one identity log a console error naming it when rows are handed back, and both are shown. A row handed back as the same object keeps its own state; of copies sharing the identity, one still in its place keeps its state; otherwise the first takes the state held for it, unless a row handed back as the same object holds it, and each later one is a new row.
* Once rows have moved, been added or been removed, a row handed back as a copy with an identity the table never held is a new row: its open panel, open picker and edited marks start over, and so do the cursor in its cells and, in a tree table, its collapsed state.
* It ships in a minor version, so an app takes it by moving its range.
* No longer decided, by this record or by record 0001; each is decided when an app needs it, starting from 0001's reasoning: a tree table declaring its identity field or being refused; `parent` by identity and the function to move index parents over; trees drawn by their parent links, a parent cycle refused; the indent-per-level setting; the new-row hook; events, a row action's `handler` and `connection:event` naming a row by key; Gantt views keying their rows by key, and arrows following rows the app hands back; the breaking release with a migration note.

### Consequences

* Good, because a row of a list table keeps its per-row state (an open panel, an open picker, edited marks) through every action, sort and insert, and through rows handed back as the same objects, with nothing declared (checked).
* Good, because in a table with an identity, rows that have one keep their state through rows handed back as copies in any order, a save's included (checked).
* Good, because someone working in a new row goes on where they were when its first save comes back with every row in its place (checked).
* Good, because switching between two loaded records leaves no saved row's state behind, where 0.66.7 carried an open panel or picker over to the other record's row (checked). An unsaved row's state still passes to an unsaved row in its place in the other record, as on 0.66.7 (checked).
* Good, because keys from the table never collide within a table, even where two rows share an identity or an identity looks like a key.
* Bad, because two new rows that come back from one save in the other order are taken for each other, so an open panel, a picker and the next pick land on the other row, with nothing to say so, as on 0.66.7 (checked). So does a row replaced by a different one in its place.
* Bad, because a new row's open panel and picker close, and its cells' edited marks clear, on a first save that also moves, adds or removes a row. Record 0001 counted a new row's edited flag as something nothing on screen shows; its cells' edited marks show in bold, and a picker can be open on it (checked). With no new-row hook, a form's table has no way to give a new row its identity before the save.
* Bad, because on such a save someone typing in the new row loses the cursor and whatever its cell had not written yet (checked).
* Bad, because someone typing in a row that the app moves to another place can lose the cursor, though what they typed reaches their row; on 0.66.7 the cursor stayed at the old place and the next key went into another row (checked).
* Bad, because rows the app takes away and hands back later, such as a table emptied while it reloads, start over, where 0.66.7 kept their state by position (checked).
* Bad, because rows a server recreates with new identities close their open panels, where on 0.66.7 rows recreated in the same order kept them by position, unless the app names a field that keeps its value through the recreation (checked).
* Bad, because a row without an identity that lands in a newly saved row's old place takes its open panel and picker, as on 0.66.7 (checked).
* Bad, because rows without an identity are matched by place, as on 0.66.7: in rows handed back as copies, a row inserted or removed ahead of them moves their state onto other rows or closes it (checked). The same holds for every row of a table that declares no identity.
* Bad, because a change made straight to `rows`, other than adding at its end, is keyed by position: a row inserted or removed elsewhere, or rows reordered in place, moves state onto other rows, identity field or not (checked).
* Bad, because copies sharing one identity cannot be told apart, so the state held for it goes to whichever comes first (checked).
* Bad, because a row's key starts again in every new table, so an app keeping per-row state beyond one table refers to saved rows by their identity and to unsaved rows by a key of its own.
* Bad, because two rows with one identity are shown rather than refused, and the error is in the console, only when rows are handed back.
* Bad, because a component that wraps the table as its root and sets `identityField` on it without declaring it as a prop is overridden by the form's value, as it is for every key a form passes.
* Bad, because on Gantt views a row's component is still keyed by position, so a cell's edited mark there stays at its place when rows move, and arrows do not follow rows the app hands back (checked).
* Neutral, because the store's index methods, the `body` slot's index and every event's fields are unchanged.

## Pros and Cons of the Options

### Keys only

* Good, because nothing is declared, by the app or a form.
* Good, because it is record 0001's Option 3 with the same object matched before position, which keeps state through the table's own actions and through rows handed back as the same objects.
* Bad, because rows handed back as copies are matched by position, so a save returning them in another order, or an app rebuilding its rows, puts state on other rows (checked).

### Keys and a declared identity field (chosen)

* Good, because rows handed back as copies keep their state in any order.
* Bad, because an app that builds its own rows declares the field.

### Identity, then the same row object

* Good, because the second of two rows sharing an identity always starts over, as copies or as the same objects.
* Bad, because of two rows sharing an identity handed back as the same objects in another order, the one coming back first takes the other's open panel or picker, so the next pick goes into the wrong row (checked).

### The same row object first (chosen)

* Good, because a row handed back as the same object always keeps its own state.
* Bad, because a second row sharing an identity keeps its state when it comes back as the same object, so the duplicate goes on carrying state rather than starting over each time.

### A row's key is its identity

* Good, because a saved row has one key in every table that draws it, the way an app's own data refers to it.
* Bad, because an identity can look like a key the table makes, so the table needs its own keys kept apart from identities, or two rows share a key and opening one row's panel opens both (checked on a variant).
* Bad, because an app that writes a new row's identity onto the same object changes the row's key, so the row is drawn again and its state is lost unless the table carries it across (checked on a variant).

### The table's own key for every row (chosen)

* Good, because keys never collide within a table, and a row keeps its key while held as the same object.
* Bad, because an app's data and the table's keys are two ways to refer to a row.

### The identity field inside `config`

* Good, because an app that builds its table's `config` itself sets the field there, with no prop to declare.
* Bad, because `config` describes how the table looks and behaves, not the data, and a table type with a data setting inside it reads awkwardly.

### An `identityField` prop (chosen)

* Good, because a form passes its doctype's key with no special code.
* Bad, because a wrapping component must declare the prop to set its own value, or the form's wins.

### Two rows with one identity refused

* Good, because the mistake is loud for a developer.
* Bad, because the user meets a table that stops showing the app's rows, and the next edit drops them (checked).

### A console error, both rows shown (chosen)

* Good, because the user sees every row.
* Bad, because the mistake shows only in the console.

### A newly identified copy paired by order

* Good, because a new row keeps its open panel through its first save when the save returns new rows in the order sent.
* Bad, because when that order differs, or an unsaved row is dropped while a new identity arrives, the panel and picker land on another row, and the next pick is written there (picker checked in a browser, panels in jsdom).

### Paired only when exactly one pair exists

* Good, because a single new row keeps its open panel through its first save.
* Bad, because it still pairs wrongly when a re-read drops the unsaved row and brings one row the table never held, or when the user deletes the row being saved and adds another while the save is out (checked in a browser).

### Its place while no row has moved (chosen, as a stopgap)

* Good, because a new row keeps its open panel, picker, cursor and typing through a first save that moves nothing, as on 0.66.7.
* Bad, because it guesses: two new rows answered in the other order are taken for each other.

### A new row

* Good, because it never pairs wrongly.
* Bad, because a new row's open panel and picker close on its first save, and someone typing in it loses what its cell had not written yet (checked).

### Position among the rows without an identity

* Good, because an unsaved row keeps its state when rows with an identity are added or removed around it (checked).
* Bad, because a row the app adds after a newly saved row in the same hand-back takes its open panel and picker, and the next pick is written there (checked).

### Place in the whole list (chosen)

* Good, because rows without an identity never take a state 0.66.7 would not give them, and every unsaved row keeps the state 0.66.7 keeps (checked, 44 hand-back shapes).
* Bad, because when a row is added or removed ahead of an unsaved row in rows handed back as copies, its open panel closes, or moves to another unsaved row as on 0.66.7, and a row that lands in a newly saved row's old place takes its state, as on 0.66.7 (checked).

## Confirmation

Store tests hand a table its rows back: with an identity field, as copies and as the same objects in another order; without one, as the same objects in another order and as copies in the same order; with a new row before and after its first save, alone and with a blank row added in the same hand-back; with an unsaved row dropped, or with a row never held arriving in its place; with the unsaved row above another coming back saved; with a row handed back as the same object behind a copy of another, or behind a copy carrying its identity; with an identity written in place; with rows pushed straight onto `rows`; and with two rows sharing one identity, as copies and as the same objects in another order. Each checks that the open panel, picker or edited flag it looks at stays on its row or starts over. Component tests set the identity prop and the rows at once, and a form test types a row's key into its open panel. Two tests fail if a row's key ever becomes its identity. A generated test builds 1440 hand-backs from their parts (unsaved rows kept, saved or dropped; a row arriving; a blank row added; three orders; copies or the same objects) and checks that a row's state stays on that row or closes, and that state lands on another row only where 0.66.7 puts it too. Component tests type into a cell and then delete, drop, reorder or save its row, and press Move Up twice from the keyboard.
