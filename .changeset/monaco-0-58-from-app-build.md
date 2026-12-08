---
'@stonecrop/code-editor': minor
'@stonecrop/nuxt': minor
---

`@stonecrop/code-editor` runs Monaco 0.58 from the app's own build and sets up Monaco's workers itself, so its `vsPath` option and jsDelivr default are gone, and the Nuxt module no longer serves Monaco's files.
