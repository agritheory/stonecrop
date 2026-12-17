---
'@stonecrop/aform': patch
---

A screen reader names each box of a Duration field's two times with the field's label and whether it's the start or the end, as "Lead Time start time hours" and "Lead Time end time hours". `ADateSelection` takes a `label` to name its times' boxes with, and `ADateTimeInput` takes an `aria-label` that names its boxes without showing a label.
