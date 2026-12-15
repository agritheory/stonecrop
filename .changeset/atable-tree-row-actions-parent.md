---
'@stonecrop/atable': patch
---

On a tree table, adding, inserting, duplicating, deleting or moving a row keeps every other row under its own parent, and the rows the app gets back say so. Collapsed rows stay collapsed after the rows around them shift, and the table keeps track of which rows were edited. Add, Insert Above and Insert Below put the new row under the same parent as the row they were chosen on, and deleting a row moves its children up to its own parent.
