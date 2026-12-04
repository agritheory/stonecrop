---
'@stonecrop/atable': patch
---

On a sorted table, Move Up, Move Down, Add, Insert Above and Insert Below act on the rows as they're shown. The shown order becomes the rows' own order and the sort is cleared, so the rows stay where they are on screen and the moved or new row lands next to the row the action was chosen on. Move Up and Move Down also step past the row shown next to them when a filter hides the rows in between. Tree and Gantt tables keep the rows' own order, because their parents and arrows point at rows by their places: there Move Up and Move Down go to the next row in the rows' own order, as before.
