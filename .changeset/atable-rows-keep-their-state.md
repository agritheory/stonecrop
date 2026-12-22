---
'@stonecrop/atable': minor
'@stonecrop/aform': minor
---

A list table keeps each row's open panel, open picker and edited marks with that row when rows move or come back from the app, matching the rows that come back by the new `identityField` prop, which a Stonecrop form sets from its rows' doctype key.

A new row's open panel and picker close on its first save if that save also moves, adds or removes a row.

Duplicate leaves the field named by `identityField` empty on the copy.

The store's `rowKeys` holds each row's key, in the order of `rows`, for pages that draw their own rows.
