---
'@stonecrop/atable': patch
---

Deleting a row from a tree table keeps every other row under its own parent, so the table no longer freezes. The deleted row's children move up to its parent.
