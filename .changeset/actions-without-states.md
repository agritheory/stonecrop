---
'@stonecrop/stonecrop': patch
---

A record whose doctype's workflow lists no states now offers the actions its state allows, Save included; before, it offered only its stateless commands, unless it was a new record with an empty `states` list.
