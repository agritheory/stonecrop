---
'@stonecrop/atable': patch
---

On a Gantt table, each row keeps its own bar, and each dependency line the bars it joins, when a row is moved, added, inserted, duplicated or deleted. A line whose bars this renumbers reaches the app as a delete and a create; deleting a row deletes its lines.
