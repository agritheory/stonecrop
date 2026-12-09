---
'@stonecrop/atable': patch
---

The paging buttons keep keyboard focus when pressed. While a page loads, Load more, Next, Previous and Try again look disabled and ignore presses, but keep focus, so Enter works again as soon as the page arrives. When Next reaches the last page, focus moves to Previous, and when Previous reaches the first, focus moves to Next. When the last Load more leaves no button, focus moves to the note that all records are loaded, which shows the focus ring. When Try again brings the rows, focus moves to Load more if there is one, and stays on Try again if the retry fails. Focus is only moved when it is still on the pressed button: if you have moved on while a page loads, it stays where you put it.
