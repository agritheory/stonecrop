---
'@stonecrop/aform': patch
'@stonecrop/atable': patch
'@stonecrop/utilities': patch
---

Pasting into a time field's boxes sets the time that was pasted. A whole time such as `2:30 PM`, `14:30`, `14.30` or `9pm` sets that time, afternoon included, whichever box it's pasted into. Where the browser's locale uses a 12-hour clock, a time that names no AM or PM is read as if typed: `2:30` pasted into an evening field is 2:30 PM, while `14:30` is 2:30 PM in any field. Where it uses a 24-hour clock, `9:30` is always the morning. One or two digits pasted into the hours box set only the hours, keeping the minutes and seconds, as typing them does. Pasted text that isn't a time, such as `after lunch`, or that the field can't hold, such as `2:30:45` in a field without seconds, is refused, and the field keeps its time instead of being emptied. `parseTimeOfDay` now also reads a time written with dots, as Finnish, Danish and Indonesian write one, so a table's time cells and filters take `14.30` too.
