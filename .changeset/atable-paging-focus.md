---
'@stonecrop/atable': patch
---

The paging buttons keep keyboard focus when pressed. While the next page loads, Load more, Next and Previous are marked busy rather than disabled, so focus stays on them and a second Enter loads the following page. When Next reaches the last page, focus moves to Previous, and when Previous reaches the first, focus moves to Next. When the last Load more leaves no button, focus moves to the note that all records are loaded.
