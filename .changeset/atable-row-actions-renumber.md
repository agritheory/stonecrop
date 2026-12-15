---
'@stonecrop/atable': patch
---

Adding, inserting, duplicating, deleting or moving a row keeps every other row of a tree table under its own parent, keeps each row's collapsed or expanded state and edited mark on that row, and keeps each Gantt arrow on the rows it joins. Deleting a tree row no longer freezes the table: its children move up to its own parent, one level of indent less. An arrow to a deleted row goes with it. `connection:event` tells the app of each arrow a row action moves (as the old arrow deleted and the new one created) or removes.
