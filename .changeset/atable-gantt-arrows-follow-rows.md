---
'@stonecrop/atable': patch
---

On a Gantt table, a dependency line keeps joining the same two rows when a row is deleted, added, inserted, duplicated or moved, instead of disappearing or joining another row, and the app hears of each line a row action or Add row renames, as a delete and a create, and of each line a Delete removes.
