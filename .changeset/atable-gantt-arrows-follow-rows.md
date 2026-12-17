---
'@stonecrop/atable': patch
---

On a Gantt table, a dependency line keeps joining the same two rows when a row is deleted, added, inserted, duplicated or moved, instead of disappearing or joining another row. A line this renumbers reaches the app as a delete and a create; deleting a row deletes only its own lines.
