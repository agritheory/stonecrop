---
'@stonecrop/atable': patch
---

Adding, inserting, duplicating, deleting or moving a row keeps every other row of a tree table under its own parent, and keeps each row's collapsed or expanded state and open panel on that row. Deleting a tree row, or moving a row past its parent or its first child, no longer freezes the table; a deleted row's children move up to its own parent, one level of indent less.
