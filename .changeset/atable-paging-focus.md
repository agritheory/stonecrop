---
'@stonecrop/atable': patch
---

The paging buttons keep keyboard focus when pressed. While a page loads, Load more, Next and Previous look disabled and ignore presses, but keep focus, so Enter works again as soon as the page arrives. When Next reaches the last page, focus moves to Previous, and when Previous reaches the first, focus moves to Next. When the last Load more leaves no button, focus moves to the note that all records are loaded, which shows the focus ring. When Try again brings the rows, focus moves to Load more if there is one, and stays on Try again if the retry fails. Focus is only moved when it is still on the pressed button, or has dropped to the page because that button went away: if you have moved on while a page loads, by moving focus or clicking elsewhere, it stays where you put it, and if you have scrolled away, the page is not scrolled back.
