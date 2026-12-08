---
title: Integrating Desktop in a Host Application
description: How to wire up @stonecrop/desktop in a Nuxt or custom Vue app
---

# Integrating `@stonecrop/desktop` in a Host Application

`@stonecrop/desktop` is a three-view UI shell (doctype list → records list → record form). It reads state from the Stonecrop Registry and HST, and **emits typed events** for every significant user interaction.

Desktop reads through Stonecrop: when the route lands on a list or a record, it calls `Stonecrop.getRecords` / `Stonecrop.getRecord`, which fetch through the `DataClient` the host registered and write the result into HST under each record's declared key. The host supplies *how to reach the backend*; it does not decide when to read.

Writes are the other half, and they are the host's: Desktop emits `action` and the host dispatches it.

This guide covers the wiring needed to integrate Desktop in a Nuxt app, but applies equally to any Vue 3 host.

---

## Prerequisites

- `@stonecrop/stonecrop` installed and `StonecropPlugin` mounted
- Doctypes registered in Registry before the component is rendered
- A `DataClient` registered (§2 below). Without one, Desktop renders empty lists, and a record stays on its loading state until something puts it in HST.

---

## 1. Mount the Plugin

```typescript
// app/plugins/stonecrop.ts (Nuxt plugin)
import { defineNuxtPlugin } from '#app'
import StonecropPlugin, { Doctype, type Registry } from '@stonecrop/stonecrop'
import planDoctype from '~/doctypes/plan.json'

export default defineNuxtPlugin(nuxtApp => {
  // The plugin owns the Registry (it constructs one internally and provides it as
  // `$registry`). Install it first, then register doctypes on that registry.
  nuxtApp.vueApp.use(StonecropPlugin)

  const registry = nuxtApp.vueApp.config.globalProperties.$registry as Registry

  // Register doctypes — load from JSON, API, or inline. Doctype.fromObject handles
  // the List/Map conversion from a plain config object internally.
  registry.addDoctype(Doctype.fromObject(planDoctype))
  // ... register other doctypes
})
```

---

## 2. Register a `DataClient`

A `DataClient` is the seam that says *how* to reach your backend. It has four methods — `getMeta`, `getRecord`, `getRecords`, `runAction` — and it is the only place backend knowledge lives. Stonecrop decides when to read and where the result lands.

Supply it at install time, or later with `setClient`:

```typescript
import { StonecropClient } from '@stonecrop/graphql-client'

app.use(StonecropPlugin, { router, client: new StonecropClient({ endpoint: '/graphql' }) })
// …or, at any point after install:
stonecrop.setClient(new StonecropClient({ endpoint: '/graphql' }))
```

In a Nuxt plugin, use `useStonecropSetup()` — it is built for the initialization context, where Stonecrop may not be ready yet:

```typescript
const { registerClient } = useStonecropSetup()
registerClient(new StonecropClient({ endpoint: '/graphql' }))
```

Nothing about this seam assumes GraphQL — a `DataClient` over plain `fetch` is as valid. The documentation playground's countries section ships one over a third-party API whose schema shares nothing with Stonecrop's.

Register it before Desktop renders. Desktop skips the read entirely when no client is configured, so a missing one shows up as permanently empty lists and records that never finish loading rather than as an error. (`Stonecrop.getRecord` and `getRecords` do throw, naming `setClient`, for a host that calls them directly.)

With a client, a read that fails is shown rather than drawn as empty: a record the server does not have says so, a record that fails to load shows the server's message with **Try again**, and in both cases neither a form nor the record's actions appear. A list whose first page fails says so in place of its rows; a failed **Load more** keeps the rows already shown.

---

## 3. Supply a `routeAdapter`

Desktop needs to know which doctype and record are active. In Nuxt, route meta fields carry this information — supply a `routeAdapter` so Desktop reads from `useRoute()` instead of from an internal Vue Router instance.

```typescript
// app/composables/useDesktopRouteAdapter.ts
import { useRoute, useRouter } from '#app'
import type { RouteAdapter, NavigationTarget } from '@stonecrop/desktop'

export function useDesktopRouteAdapter(): RouteAdapter {
  const route = useRoute()
  const router = useRouter()

  return {
    getCurrentDoctype: () => (route.meta.slug as string) ?? '',
    getCurrentRecordId: () => (route.params.id as string) ?? '',
    getCurrentView: () => {
      if (!route.meta.slug) return 'doctypes'
      if (!route.params.id) return 'records'
      return 'record'
    },
    navigate: (target: NavigationTarget) => {
      if (target.view === 'doctypes') return router.push('/')
      if (target.view === 'records') return router.push(`/${target.doctype}`)
      return router.push(`/${target.doctype}/${target.recordId}`)
    },
  }
}
```

Route meta must be set for each doctype page. Example `app/pages/[slug]/[id].vue`:

```vue
<script setup lang="ts">
definePageMeta({
  meta: { slug: useRoute().params.slug },
})
</script>
```

An unsaved record routes to `/{doctype}/new`. The adapter needs no special case for it — `new` is a record id like any other as far as routing is concerned, and Desktop recognises it as a draft.

---

## 4. Handle `@action`

The `action` event fires when the user triggers a declared action — an FSM transition or a stateless Command. The payload carries the action name, the doctype and record, and a snapshot of the form data.

Dispatching is the host's job, and it is not the whole job: the result has to be written back into HST under whichever identity the *server* settled on, which for a newly created record is not the id that was dispatched.

Delegate to `useClientAction` — it runs the action's `clientHandler` when it has one, dispatches to the server otherwise, and reconciles both the store and the route with the identity the server settled on:

```vue
<script setup lang="ts">
import { Desktop } from '@stonecrop/desktop'
import { useClientAction } from '@stonecrop/stonecrop'

const { run } = useClientAction()
const routeAdapter = useDesktopRouteAdapter()
</script>

<template>
  <Desktop
    :available-doctypes="['plan', 'recipe', 'resource']"
    :route-adapter="routeAdapter"
    @action="run"
  />
</template>
```

It lives in `@stonecrop/stonecrop`, so this is the same path in every Vue 3 host. In a **Nuxt** host it is auto-imported from `@stonecrop/nuxt`, so you can drop the import line — everything else is identical.

### Adjusting it

Three things legitimately differ between applications, and each fully replaces its default:

```typescript
const { run } = useClientAction({
  // Your backend expects another argument shape. `isDraft` tells you there is no id yet.
  buildArgs: ({ recordId, isDraft, data }) => (isDraft ? [data] : [recordId, data]),
  // A created record settled on a different identity — send the user somewhere else, or nowhere.
  followRecord: ({ doctype, recordId }) => navigateTo(`/${locale}/${doctype}/${recordId}`),
  // Replaces the default blocking alert, console log included.
  onError: failure => toast.error(failure.message),
})
```

`args` is an opaque JSON array. Its shape is a convention agreed between your client and your server handlers, not something the schema validates — the default is `[{ id, data }]`, omitting `id` for a draft, while a backend taking positional `[recordId, data]` end to end supplies `buildArgs` to say so. Pick one and keep both ends of your own stack on it.

### What you cannot adjust, and why

Resolving a record's identity and keying it into HST are not options. That rule is declared on the doctype and re-derived server-side by the adapter, so a host that overrode it would be disagreeing with the very lookup its own backend performs — which is how a hardcoded `record.id` once dropped every row of a natural-keyed doctype.

For the same reason the write is not the composable's to begin with: `Stonecrop.dispatchAction` files the result's `record`, the server's read of the record after the action, under the settled identity itself. So dispatching directly still cannot store a record under the wrong key:

```typescript
// Filed under whatever identity the result declares — not under the id you sent.
const result = await stonecrop.value.dispatchAction(doctype, payload.name, args)
```

What that does *not* do is drop the stale key or move the route, because both need the id you dispatched and it is inside `args`, which that layer must not parse. If you handle `@action` yourself, those two steps are yours — `useClientAction` in `stonecrop/src/client-action.ts` is what they look like done once.

### Removal is a workflow outcome, not a blessed action

Desktop blesses no action name, and there is no `DELETE`. It once emitted a hardcoded `DELETE` and
prompted before it, but no doctype declares that action, so it failed on every click — and only the
host knows which of its actions are destructive.

Model removal the way you model every other state change: declare an action with a `nextState` such
as `ARCHIVED` or `CANCELLED`, and confirm inside your own `@action` handler before dispatching it.

---

## 5. The notification events

`navigate`, `record:open`, `load-records` and `load-record` are **notifications**, not requests. Desktop has already performed (or is about to perform) the work they announce; these handlers are optional hooks.

```typescript
function handleNavigate(target: NavigationTarget) {
  // e.g. analytics.track('desktop:navigate', target)
}

function handleRecordOpen(payload: RecordOpenEventPayload) {
  // e.g. analytics.track('desktop:record:open', payload)
}

function handleLoadRecord(payload: LoadRecordEventPayload) {
  // Desktop is about to read this record through Stonecrop. Nothing to fetch here.
}
```

`load-record` and `load-records` used to mean "the host should fetch this and populate HST". They no longer do — Stonecrop owns the read. A host that still fetches in these handlers races Desktop's own read into the same HST key.

That also makes prefetching counterproductive: `Stonecrop.getRecord` returns early when the record is already in HST, so a prefetch does not merely warm the cache — it decides what shape the record has, and Desktop's own read never runs. If you need a different shape (nested children, say), put that in your `DataClient`, where it applies to every read rather than only the ones you beat.

`load-record` is not emitted at all for a draft: an unsaved record has nothing to fetch.

---

## 6. FSM transitions and available actions

On record views, Desktop renders an [`ActionSet`](/components/action-set) tile column fixed to the right edge of the workspace. Expand the column and open the **Actions** tile to see every transition and command the doctype exposes for the current state.

Desktop builds that list from two sources on the doctype:

- `Doctype.getAvailableTransitions(currentState)` — actions that move the record to a new state.
- `Doctype.getAvailableCommands(currentState)` — stateless Commands, which run a side effect and change no state.

Both are resolved against `Stonecrop.getRecordState(doctype, recordId)`, and each entry's label comes from `Doctype.getActionMeta(name)?.label`, falling back to the raw action name. Choosing an item emits `@action` with the action name and current form data; Desktop never dispatches on its own.

A record not created yet has no state, as the server guard treats it: `getRecordState` returns `null`, and both lists then hold only the actions that can run on such a record (`isActionAllowedOnNewRecord` from `@stonecrop/schema`, the rule the server guard applies, kept in step with it by a test). Those are a self-transition, which creates the record, and an action that declares no `allowedStates` and no `nextState`, which never reads a state. So a new record is never offered an action the server refuses because the record is not created yet, such as a transition.

For a saved record, `getRecordState` reads the record's `status` field from HST and falls back to the workflow's first listed state (an XState workflow's `initial`), or `''` when it lists none, when the field is absent. This means:

- **Server response should include `status`**: when the action result is written back, include the `status` field so Desktop renders the correct available actions.
- **No special wiring needed**: Desktop reads `status` automatically — no extra setup required.

### Actions on a list

- A list shows every action its doctype declares, one button each, and the command palette offers them on that list page.
- A list has no record, so `@action` carries no `recordId`, and `useClientAction` runs the action only through its `clientHandler`.
  - The script gets `router`, `graphql` and `prefillDraft`, but no `record` and no `runAction`.
  - An action with no `clientHandler` shows an error when clicked.
- A list doctype offers New by declaring it, with a script that opens its record doctype's new form:

```json
"workflow": {
	"actions": {
		"new": { "label": "New Record", "stateless": true, "clientHandler": "await router.push('/task/new')" }
	}
}
```

- Offer New only where the record doctype can create a record (a self-transition such as Save), or the form it opens can never be saved.
- Where a list and its records share one doctype, the list would show the record's actions. Pass the list's own as `hostActions` on list views instead.
  - Leave `hostActions` unset on other views: `[]` means no actions, and would hide a record's own.
  - On a list view, `[]` shows no actions.
  - The starter app's `app/pages/index.vue` does this for New, passing it as `:host-actions="hostActions"`:

```ts
const hostActions = computed((): ActionElements[] | undefined => {
	if (routeAdapter.getCurrentView() !== 'records') return undefined
	const doctype = routeAdapter.getCurrentDoctype()
	return [
		{
			type: 'button',
			label: 'New Record',
			action: () => void routeAdapter.navigate({ view: 'record', doctype, recordId: DRAFT_RECORD_ID }),
		},
	]
})
```

---

## 7. Custom ActionSet slots and host pages

Pass `:action-set-slots` to add host drawer panels alongside Search and Actions. Each slot supplies an icon, label, optional badge, and a component rendered in the drawer when its tile is active. Inside a slot component, call `useActionSet().present({ view, props })` to open the preview flyin.

For pages that are not standard doctype views (DocBuilder, settings screens, and similar), wrap your content in `<Desktop>` with the `#default` slot and pass `:host-actions` instead of relying on FSM-derived actions. Nuxt's DocBuilder routes do this with `useDocBuilderRouteAdapter()`.

See the [Action Set component guide](/components/action-set) for props, types, and a working demo.
