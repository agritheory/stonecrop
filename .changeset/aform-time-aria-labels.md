---
'@stonecrop/aform': patch
---

A screen reader announces each part of a time field by name. The hours, minutes and seconds boxes and the AM/PM choice are each named with the part and the field's label, as "Delivery Time minutes", where only the hours box was named before. The hours box is now named "Delivery Time hours" rather than "Delivery Time", so a test that finds the field by its label needs updating. Without a label, as in a date picker's time, they are named "Hours", "Minutes", "Seconds" and "AM or PM". The colons between the boxes are no longer read out.
