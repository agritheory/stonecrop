---
'@stonecrop/code-editor': patch
---

Monaco's worker files download only when an editor starts one, so Nuxt no longer prefetches all five on every page that can show an editor.
