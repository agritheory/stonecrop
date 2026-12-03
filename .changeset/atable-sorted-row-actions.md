---
'@stonecrop/atable': patch
---

On a sorted table, Move Up, Move Down, Add, Insert Above and Insert Below act on the rows as they're shown. The shown order becomes the rows' own order and the sort is cleared, so the rows stay where they are on screen and the moved or new row lands next to the row the action was chosen on. Move Up and Move Down also step past the row shown next to them when a filter hides the rows in between.
