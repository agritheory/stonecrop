---
'@stonecrop/atable': patch
---

On a sorted tree or Gantt table, Move Up, Move Down, Add, Insert Above and Insert Below act on the rows as they're shown, as they already did on a list. The shown order becomes the rows' own order and the sort is cleared, so Move Down moves the row below the row shown under it and Insert Below puts the new row under the row it was chosen on. Each tree row stays under its parent, and each Gantt arrow stays on the bars it joins.
