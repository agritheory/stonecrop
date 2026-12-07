---
'@stonecrop/aform': patch
---

Pasting into a time field's boxes sets the time that was pasted. A whole time such as `2:30 PM`, `14:30` or `9pm` sets that time, afternoon included, whichever box it's pasted into. Pasted text that isn't a time, such as `after lunch`, or that a box can't hold is refused, as it is when typed, and the field keeps its time instead of being emptied.
