---
'@stonecrop/node-editor': patch
---

Nodes in `NodeEditor` and `StateEditor` declare the label types they accept, so Vue warns in development when a label is, for example, a number.
