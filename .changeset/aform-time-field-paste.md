---
'@stonecrop/aform': patch
---

Pasting into a time field's boxes sets the time that was pasted. A whole time such as `2:30 PM`, `14:30` or `9pm` sets that time, afternoon included, whichever box it's pasted into. A time that names no AM or PM is read as if typed: `2:30` pasted into an evening field is 2:30 PM, while `14:30` is still 2:30 PM in any field. One or two digits pasted into the hours box set only the hours, keeping the minutes and seconds, as typing them does. Pasted text that isn't a time, such as `after lunch`, or that a box can't hold is refused, as it is when typed, and the field keeps its time instead of being emptied.
