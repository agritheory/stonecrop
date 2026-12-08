---
'@stonecrop/atable': patch
---

On a table that shows a fixed number of rows a page and loads its records from the server, Load more shows the rows right after the ones on screen. It went to the last page of everything loaded, so when the server sent more rows than fit on one page, the pages in between could only be reached by going back with Previous. If the page on screen was not full, Load more now fills it with the new rows.
