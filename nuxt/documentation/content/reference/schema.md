---
title: Schema API Reference
description: Doctype schema definitions and validation
---

# Schema API Reference

> This documentation is automatically generated from the TypeScript API.

## Functions

### aggregateDoctypeName

The name an entity's aggregate doctype is generated under: the entity's name, pluralised.

One definition, because the CLI writes the file under `toSlug` of this and any later caller (a scaffolder, a docs generator) must land on the same name or it silently addresses a different file.

`pluralize` rather than appending `s`, because the irregulars are not rare in practice — measured against a consumer's 41 hand-authored aggregate doctypes, this rule reproduces every one of their names, slugs and filenames exactly, while `+ 's'` gets five wrong (`Currencys`, `JournalEntrys`, …).

The rule is not total: an already-plural name pluralises to itself. Callers must handle that — see `buildAggregateDoctype`.

**Signature:**

```typescript
export declare function aggregateDoctypeName(doctypeName: string): string;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| doctypeName | `string` | the entity doctype's `name` |

### attachWorkflows

Attach `workflow` to converted doctypes that have a matching machine.

Joins on `pascalToSnake` of the GraphQL type name (`Resource` → `resource`). A `doctypeNames` remap does not change the join — the machine is keyed by the SQL doctype.

**Signature:**

```typescript
export declare function attachWorkflows(doctypes: ConvertedGraphQLDoctype[], machines: readonly StateMachineConfig[]): ConvertedGraphQLDoctype[];
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| doctypes | `ConvertedGraphQLDoctype[]` |  |
| machines | `readonly StateMachineConfig[]` |  |

### buildAggregateDoctype

Derive the aggregate doctype for a converted entity.

Returns `undefined` when no identity column can be found — a natural-key table whose key the converter refuses to guess and whose author has not declared one, or a foreign PostGraphile endpoint that has left the Relay identifier occupying `id` (Stonecrop's own preset moves it to `nodeId`). That is deliberate: an aggregate with an empty `fields` array is a valid doctype that renders a table with no columns, which looks like a data problem rather than a generation one. Emitting nothing and saying so is the loud failure.

Identity resolves the same way `getRecordIdField` resolves it — the declared `primaryKey`, then the conventional `id` — so an aggregate is always keyed on the column the client will later ask for. `declaredIdentity` overrides both: SDL cannot express which `UNIQUE` column is the key, so for a natural-key table the answer only exists in the authored file, and the caller that read it passes the fieldname back.

**Signature:**

```typescript
export declare function buildAggregateDoctype(doctype: ConvertedGraphQLDoctype, declaredIdentity?: string): ConvertedGraphQLDoctype | undefined;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| doctype | `ConvertedGraphQLDoctype` | a converted entity doctype, as returned by `convertGraphQLSchema` |
| declaredIdentity | `string` | fieldname the authored doctype declares as its `primaryKey`, when the caller has read one. Must name a field the converter emitted; the caller checks that, because only it can say whether a missing one is a dropped column or a typo. |

### buildScalarMap

Build a merged scalar map from the built-in maps and user-provided custom scalars. Precedence (highest to lowest): customScalars → GQL_SCALAR_MAP → WELL_KNOWN_SCALARS

**Signature:**

```typescript
export declare function buildScalarMap(customScalars?: Record<string, Partial<FieldTemplate>>): Record<string, FieldTemplate>;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| customScalars | `Record<string, Partial<FieldTemplate>>` | User-provided scalar overrides |

### camelToLabel

Converts camelCase to Title Case label

**Signature:**

```typescript
export declare function camelToLabel(camelCase: string): string;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| camelCase | `string` | Camel case string |

### camelToSnake

Converts camelCase to snake_case

**Signature:**

```typescript
export declare function camelToSnake(camelCase: string): string;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| camelCase | `string` | Camel case string |

### classifyFieldType

Classify a single GraphQL field into a Stonecrop field definition.

Classification rules (in order):

1. Scalar types → the component the merged scalar map names

2. Enum types → `ADropdown` with the enum's values as options

3. Object types that are entities → `AFormLink` with the entity's slug as `doctype`

4. Object types that are Connections → `ATable` linking the node type's slug, `noneOrMany`

5. List of entity type → `ATable` linking the item type's slug, `noneOrMany`

6. Anything else → `ATextInput` with `_unmapped: true`

**Signature:**

```typescript
export declare function classifyFieldType(fieldName: string, field: GraphQLField<unknown, unknown>, entityTypes: Set<string>, options?: GraphQLConversionOptions): GraphQLConversionFieldMeta;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| fieldName | `string` | The GraphQL field name |
| field | `GraphQLField<unknown, unknown>` | The GraphQL field definition |
| entityTypes | `Set<string>` | Set of type names classified as entities |
| options | `GraphQLConversionOptions` | Conversion options (for custom scalars, unmapped meta, etc.) |

### componentCategory

Resolve a component's semantic category, or `undefined` for an unknown (custom) component — callers treat that as "no opinion" and use their own default.

**Signature:**

```typescript
export declare function componentCategory(component?: string): ComponentCategory | undefined;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| component | `string` |  |

### componentLinkExpansion

Resolve a component's link expansion, or `undefined` for an absent/unmapped component.

**Signature:**

```typescript
export declare function componentLinkExpansion(component?: string): LinkExpansion | undefined;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| component | `string` |  |

### componentParts

Resolve the parts a component edits, or `undefined` for one that edits a single value.

**Signature:**

```typescript
export declare function componentParts(component?: string): readonly string[] | undefined;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| component | `string` |  |

### componentTakesParts

Whether a field rendered by this component may declare `parts`: a component Stonecrop ships only when `COMPONENT_PARTS` names its parts, and an app's own component always. An app's component is how a field reads other fields of its record (a lines table reading the order's delivery date), and `parts` is the one way to read them that works for a record not yet saved.

**Signature:**

```typescript
export declare function componentTakesParts(component: string): boolean;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| component | `string` | the field's component; a table with none renders as `ATable` |

### convertGraphQLSchema

Convert a GraphQL schema to Stonecrop doctype schemas.

Accepts either an `IntrospectionQuery` result object or an SDL string. Entity types are identified using heuristics (or a custom `isEntityType` function) and converted to `DoctypeMeta`-compatible JSON objects.

**Signature:**

```typescript
export declare function convertGraphQLSchema(source: IntrospectionSource, options?: GraphQLConversionOptions): ConvertedGraphQLDoctype[];
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| source | `IntrospectionSource` | GraphQL introspection result or SDL string |
| options | `GraphQLConversionOptions` | Conversion options for controlling output format and behavior |

### defaultIsEntityField

Default heuristic to filter fields on entity types. Skips internal fields that don't represent meaningful data.

**Signature:**

```typescript
export declare function defaultIsEntityField(fieldName: string, _field: GraphQLField<unknown, unknown>, parentType: GraphQLObjectType): boolean;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| fieldName | `string` | The GraphQL field name |
| _field | `GraphQLField<unknown, unknown>` | The GraphQL field definition (unused in default implementation) |
| parentType | `GraphQLObjectType` | The parent entity type, whose interfaces declare its Relay identifier |

### defaultIsEntityType

Default heuristic to determine if a GraphQL object type represents an entity. An entity type becomes a Stonecrop doctype.

This heuristic excludes:

- Introspection types (`__*`)

- Root operation types (`Query`, `Mutation`, `Subscription`)

- Types with synthetic suffixes (e.g., `*Connection`, `*Edge`, `*Input`)

- Types starting with `Node` interface marker (exact match only)

**Signature:**

```typescript
export declare function defaultIsEntityType(typeName: string, type: GraphQLObjectType): boolean;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| typeName | `string` | The GraphQL type name |
| type | `GraphQLObjectType` | The GraphQL object type definition |

### fetchWorkflowMachines

Fetch FSM definitions from a GraphQL endpoint.

Reads `allStateMachines` and the states, events, and transitions on each row. That table is the inventory: a host allow-list such as `listWorkflowEntityTypes` is only the fallback for a server that does not expose the catalog.

**Signature:**

```typescript
export declare function fetchWorkflowMachines(endpoint: string, headers?: Record<string, string>): Promise<StateMachineConfig[]>;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| endpoint | `string` |  |
| headers | `Record<string, string>` |  |

### flattenFields

Recursively flatten Fieldset containers into a flat array of non-container fields. Fieldset entries are replaced by their children; all other fields pass through.

A fieldset is a layout grouping, not a scope: every field inside one is a field of the doctype, with a column of its own and a name a link can bind to. Anything asking "what does this doctype declare" must therefore descend, and the two ways to get that wrong point opposite ways — the SELECT builder would omit real columns, while a validator would report a working declaration as broken.

Lives here rather than in the adapter because both sides need it: the middleware builds SQL from it, and `DoctypeMeta`'s own validation asks the same question at the load gate. It sat in the adapter while the validator hand-rolled a top-level-only scan, and that is exactly the second failure this comment names — a `displayField` inside a fieldset was rejected at authoring time and would have worked at runtime.

A module of its own, importing nothing at runtime, because callers need the descent without needing the rest of `field.ts` — which defines the Zod schemas, so a runtime edge to it is a runtime edge to Zod. Zod reaching a Nitro SSR entry collides with the `process` Nitro imports there and takes the server down with a `SyntaxError` per request, which no build reports. `field.ts` still calls this and `index.ts` still exports it, so nothing outside moves.

Generic over the field shape, so the same walk serves authored `DoctypeField`s and the resolved fields a form renders (AForm words its errors from every field it holds, fieldset children included). Any entry with `kind: 'fieldset'` is replaced by its `schema`, which holds fields of the same shape.

**Signature:**

```typescript
export declare function flattenFields<F extends {
    kind: string;
}>(fields: readonly F[]): Exclude<F, {
    kind: 'fieldset';
}>[];
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| fields | `readonly F[]` | the doctype's top-level fields |

### formatDoctypeDrift

Render a drift report as human-readable lines. Empty when generation agrees with the doctype.

**Signature:**

```typescript
export declare function formatDoctypeDrift(drift: DoctypeDrift): string[];
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| drift | `DoctypeDrift` | a report from `mergeIntrospectedDoctype` |

### fromMachineConfig

Adapt `GET_MACHINE_CONFIG` JSON to `StateMachineConfig`.

**Signature:**

```typescript
export declare function fromMachineConfig(doctype: string, config: MachineConfigJson): StateMachineConfig;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| doctype | `string` |  |
| config | `MachineConfigJson` |  |

### fromStonecropBridge

Adapt the live Stonecrop bridge query result to `StateMachineConfig`.

**Signature:**

```typescript
export declare function fromStonecropBridge(payload: StonecropBridgeWorkflow): StateMachineConfig;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| payload | `StonecropBridgeWorkflow` |  |

### getDisplayField

Resolve the field a doctype nominates as its display text, or `undefined` when the nomination does not name a readable column.

This is the single definition of "is this a usable `displayField`". Both sides depend on it: `DoctypeMeta` refuses a bad nomination at the load gate, and the adapter builds a SELECT from the field it returns. Call this; never re-derive the rule, or the gate and the query will disagree about which nominations are legal — which they did, in both directions at once.

Two things disqualify a nomination, and both are the doctype saying so itself:

- it names no field at all, fieldset children included

- it names a `computed` field, which is declared precisely to state it has no column, so a SELECT built from it would reference a column the database does not have

**Signature:**

```typescript
export declare function getDisplayField(fields: readonly DoctypeField[], displayField: string | undefined): ValueField | undefined;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| fields | `readonly DoctypeField[]` | the doctype's top-level fields |
| displayField | `string \| undefined` | the nominated fieldname |

### getDoctypeSlug

The one string a doctype is addressed by.

A doctype carries two names — `name` (`OrderItem`) and `slug` (`order-item`) — and every registry must agree on which one keys it. Three implementations had drifted apart: the adapter's registry is keyed by `name` and its `getMeta` also scans for a matching `slug`, so it accepts **either**; the client's registry is keyed by a slug it derives itself and accepts **only** that; and `Doctype.fromObject` dropped an authored `slug` on the floor and re-derived one regardless. The adapter's accepted set was therefore a strict superset of the client's, and a link target written as the Name booted the server, passed its reference check, served rows over GraphQL, and was silently dropped by the client — an expanding child table rendering as one empty text input, with nothing logged.

Resolving through this in both runtimes is what makes the two answers the same answer. It is the derivation only; a *lookup* still belongs to whichever registry owns the corpus, because the two corpora legitimately differ (a client registers lazily, and a client-only host has no adapter at all).

An authored `slug` wins over the derived one because the authored doctype is the source of truth: generation verifies a file and never overwrites it, so a doctype that states its own slug means it. Deriving unconditionally is what `fromObject` did, and it made an authored `slug` a silent no-op on one side of the wire while the other honoured it.

**Signature:**

```typescript
export declare function getDoctypeSlug(doctype: {
    name: string;
    slug?: string;
}): string;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| doctype | `{ name: string; slug?: string; }` | anything carrying a doctype's `name` and optional authored `slug` |

### getPrimaryKeyField

Find the field a doctype marks as its primary key, or `undefined` when none is marked.

This is the single definition of "which field identifies a record". Both sides depend on it: the middleware builds the SQL identity predicate from it, and the client resolves a record's route/store key from it. Call this; never re-derive the rule at the call site, or the two will drift and the client will key records by a column the server never queried.

Two deliberate rules, both matching the shape `primaryKey` actually has:

- Fieldset children are **included**, via `flattenFields`. A fieldset is layout, not scope: its children are fields of the doctype with columns of their own, which is why the adapter's SELECT already descends and why `getDisplayField` does too. Scanning top level only did not *refuse* a nested declaration — it ignored one, so an author marked identity and nothing honoured it and nothing said so.

- The **first** match in document order wins. Identity is single-valued by design — a doctype describes the API surface, and mapping a composite database key onto one identity there is the adapter's job — so a doctype declaring several is malformed rather than composite. `DoctypeMeta` rejects that at the load gate; this stays total for callers holding fields that never went through it.

**Signature:**

```typescript
export declare function getPrimaryKeyField(fields: readonly DoctypeField[]): ValueField | undefined;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| fields | `readonly DoctypeField[]` | the doctype's fields; fieldset children are descended into |

### getRecordIdentity

Resolve a record's identity value using the doctype's declared primary key.

Falls back to `record.id` when the doctype declares no `primaryKey`. That fallback is load-bearing, not defensive: surrogate-key doctypes carry an `id` column and never mark a primary key, and PostGraphile renames a single-column `id` PK to `rowId` — so the declared field and `id` are both real sources, in that order.

**Signature:**

```typescript
export declare function getRecordIdentity(fields: readonly DoctypeField[], record: Record<string, unknown>): string | undefined;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| fields | `readonly DoctypeField[]` | the doctype's top-level fields |
| record | `Record<string, unknown>` | the record to read the identity from |

### getRecordIdField

The name of the field a record is identified by: the declared `primaryKey`, or `id` when the doctype declares none.

The `id` fallback is load-bearing, not defensive — a surrogate-key doctype carries an `id` column and marks no primary key, so "nothing declared" means `id`, not "no identity".

This exists because that one-line rule had been restated at four sites — the client's `Doctype.recordIdField`, both nuxt hosts' `recordLookupField`, and the Postgres adapter — and the fourth had omitted the fallback, so a doctype the client keyed by `id` was one the adapter could not look up at all. Call this; a fifth restatement is how they diverge again.

The returned name is not guaranteed to be a declared field: a doctype that declares no `primaryKey` and no `id` yields `'id'` regardless. An adapter that must build a SQL predicate from it has to confirm the field exists and say so when it does not, because selecting a column the doctype never declared returns nothing rather than failing.

**Signature:**

```typescript
export declare function getRecordIdField(fields: readonly DoctypeField[]): string;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| fields | `readonly DoctypeField[]` | the doctype's top-level fields |

### hasBadgeOptions

Whether field options carry any badge mapping.

**Signature:**

```typescript
export declare function hasBadgeOptions(options: FieldOptions | undefined): boolean;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| options | `FieldOptions \| undefined` |  |

### inferFieldKind

Which of the three field shapes an entry has, read from the entry's own structure.

The single definition of that question. It had three copies before this — the parser's `injectKind`, `stripFieldKind`'s agreement check, and the docbuilder's own `isValueField` in another package — each free to drift, and drift here re-types a field rather than throwing: a value field read as a fieldset loses its column, a fieldset read as a value field loses every child.

Deliberately **shape-only**: a declared `kind` is ignored. Two callers depend on that. The stripper compares this against the declaration to decide whether removing it is lossless, which it cannot do if this honours it. The docbuilder reads raw JSON off disk and classifies entries to decide which to render as editable rows — and `kind` is Stonecrop's own discriminant, not something a doctype author writes, so a tool reading a file has no business consulting it.

`injectKind` is the one place a declaration still wins, and only to leave an already-parsed object untouched on its way back through.

**Signature:**

```typescript
export declare function inferFieldKind(field: unknown): DoctypeField['kind'];
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| field | `unknown` | a field entry, authored or parsed |

### isActionAllowedInState

Whether a workflow action may run from `currentState`.

Single source of truth for the "is this action available here" rule, shared by the frontend (`getAvailableTransitions`) and the server-side dispatch guard so the two can never disagree. Empty or absent `allowedStates` means the action is available in ALL states — a plain `allowedStates.includes(currentState)` would wrongly block such actions everywhere.

**Signature:**

```typescript
export declare function isActionAllowedInState(action: {
    allowedStates?: string[] | null;
}, currentState: string): boolean;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| action | `{ allowedStates?: string[] \| null; }` |  |
| currentState | `string` |  |

### isActionAllowedOnNewRecord

Whether a workflow action may run on a record not created yet.

A record not created yet is in no state, so the server-side dispatch guard runs two kinds of action on it: a self-transition, which creates it, and an action that declares no `allowedStates` and does not move the record, which never reads a state. This is that rule for the frontend (`getAvailableTransitions`, `getAvailableCommands`); a test against the guard keeps the two in step.

**Signature:**

```typescript
export declare function isActionAllowedOnNewRecord(action: {
    allowedStates?: string[] | null;
    nextState?: string | null;
    selfTransition?: boolean | null;
}): boolean;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| action | `{ allowedStates?: string[] \| null; nextState?: string \| null; selfTransition?: boolean \| null; }` |  |

### isBadgeDescriptor

True when `value` is a resolved badge descriptor for ACell / ADropdown.

**Signature:**

```typescript
export declare function isBadgeDescriptor(value: unknown): value is BadgeDescriptor;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| value | `unknown` |  |

### isSelectChoiceMap

True when `options` is a Select choice map (`{ Open: "warning", ... }` or `{ choices: [...], badges: {...} }`), not a quantity/currency/code config bag.

**Signature:**

```typescript
export declare function isSelectChoiceMap(options: FieldOptions | undefined): options is Record<string, BadgeSpec>;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| options | `FieldOptions \| undefined` |  |

### isSelectOptions

True when `options` uses the structured SelectOptions shape.

**Signature:**

```typescript
export declare function isSelectOptions(options: FieldOptions | undefined): options is SelectOptions;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| options | `FieldOptions \| undefined` |  |

### linkDisplayFieldname

Build the payload key for a link field's display text (e.g. `customerId__display`).

**Signature:**

```typescript
export declare function linkDisplayFieldname(fieldname: string): string;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| fieldname | `string` |  |

### lookupBadge

Resolve a stored choice value to a badge descriptor using field options.

**Signature:**

```typescript
export declare function lookupBadge(options: FieldOptions | undefined, key: string | undefined): BadgeDescriptor | undefined;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| options | `FieldOptions \| undefined` |  |
| key | `string \| undefined` |  |

### machinesFromCatalog

Map a page of state-machine rows onto `StateMachineConfig`.

Inactive machines and inactive transitions are omitted. Event descriptions become action labels.

**Signature:**

```typescript
export declare function machinesFromCatalog(nodes: readonly StateMachineCatalogNode[]): StateMachineConfig[];
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| nodes | `readonly StateMachineCatalogNode[]` |  |

### machineToWorkflow

Map a normalized machine onto Stonecrop `WorkflowMeta`.

**Signature:**

```typescript
export declare function machineToWorkflow(machine: StateMachineConfig): WorkflowMeta;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| machine | `StateMachineConfig` |  |

### mergeIntrospectedDoctype

Verify an authored doctype against freshly generated output and stamp provenance.

**Signature:**

```typescript
export declare function mergeIntrospectedDoctype(authored: AuthoredDoctype, generated: ConvertedGraphQLDoctype, options?: MergeOptions): MergeResult;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| authored | `AuthoredDoctype` | the doctype as it exists on disk; every key not named below is preserved verbatim |
| generated | `ConvertedGraphQLDoctype` | `convertGraphQLSchema` output for the corresponding GraphQL type. For a `subset` merge this is the **entity**, whose fields are the set the subset is curated from |
| options | `MergeOptions` | see `MergeOptions` |

### normalizeFieldKind

Recursively injects the `kind` discriminant into a raw field object and, for fieldsets, into each of its nested `schema` children — mirroring exactly what Zod's `preprocess` does at every level of the discriminated union.

Table `columns` are `ColumnSchema` entries, not `DoctypeField`s, so they are left untouched — the Zod table schema validates them with a plain passthrough and never injects `kind` there either.

Needed because `Doctype.fromObject` constructs a Doctype without running Zod, yet the registry's `resolveFields` gates link and fieldset handling on `field.kind`. Without this, a JSON-authored link resolves to a flat scalar and a fieldset's children are dropped.

**Signature:**

```typescript
export declare function normalizeFieldKind(field: unknown): unknown;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| field | `unknown` |  |

### parseDoctype

Parse and validate a doctype, throwing on failure

**Signature:**

```typescript
export declare function parseDoctype(data: unknown): DoctypeMeta;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| data | `unknown` | Data to parse |

### parseField

Parse and validate a field, throwing on failure

**Signature:**

```typescript
export declare function parseField(data: unknown): import('./field').DoctypeField;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| data | `unknown` | Data to parse |

### partsPatch

The fields to set after a field's component edits its value: one per part that changed. A part left alone keeps exactly what the record holds, and anything the component derives (a stock quantity, a conversion factor) is no part, so it is never written.

**Signature:**

```typescript
export declare function partsPatch(parts: Readonly<Record<string, string>>, record: Readonly<Record<string, unknown>>, value: Readonly<Record<string, unknown>>): Record<string, unknown>;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| parts | `Readonly<Record<string, string>>` | the field's `parts`: the field holding each part, keyed by part |
| record | `Readonly<Record<string, unknown>>` | the record before the edit |
| value | `Readonly<Record<string, unknown>>` | the component's edited value, keyed by part |

### pascalToSnake

Convert PascalCase to snake_case (e.g., for deriving table names from type names)

**Signature:**

```typescript
export declare function pascalToSnake(pascal: string): string;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| pascal | `string` | PascalCase string |

### planGeneration

Expand converted entities into the set of doctype files to write.

Each table yields two: the entity, whose fields carry every column and which backs the record form, and its aggregate — the collection view. They are written as peers, one file each, with no key relating them.

Separate from the CLI because the pairing of a file to its verification basis is the part that is easy to get wrong and impossible to notice: getting it wrong does not throw, it just reports drift that is not there, forever.

**Signature:**

```typescript
export declare function planGeneration(entities: readonly ConvertedGraphQLDoctype[], options?: GenerationPlanOptions): GenerationPlanEntry[];
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| entities | `readonly ConvertedGraphQLDoctype[]` | `convertGraphQLSchema` output |
| options | `GenerationPlanOptions` | see `GenerationPlanOptions` |

### readParts

A field's value, read part by part from the fields its `parts` names.

**Signature:**

```typescript
export declare function readParts(parts: Readonly<Record<string, string>>, record: Readonly<Record<string, unknown>>): Record<string, unknown>;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| parts | `Readonly<Record<string, string>>` | the field's `parts`: the field holding each part, keyed by part |
| record | `Readonly<Record<string, unknown>>` | the record holding those fields |

### resolveLinkRenderMode

Decide how a *declared* link (one with a `LinkDeclaration`) renders.

Two independent axes: the **component** picks inline vs expand, and when expanding the **cardinality** picks record vs table (many → table). The declaration's component wins over the field's, matching the precedence the resolver already uses for the rendered component.

This is the single definition of "does this link expand", on both sides of the wire: the client builds its nested schema from it, and the server must still SELECT an `inline` link's FK column. Call it; never re-derive the rule at the call site, or the two will drift and the client will render a table for a column the server never selected.

**Signature:**

```typescript
export declare function resolveLinkRenderMode(link: {
    component?: string;
    cardinality?: string;
}, fieldComponent?: string): LinkRenderMode;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| link | `{ component?: string; cardinality?: string; }` | the link declaration (only `component` and `cardinality` are consulted) |
| fieldComponent | `string` | the linked field's own `component`, used when the declaration names none |

### selectChoices

Dropdown / filter choice strings.

**Signature:**

```typescript
export declare function selectChoices(options: FieldOptions | undefined): string[];
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| options | `FieldOptions \| undefined` |  |

### snakeToCamel

Converts snake_case to camelCase

**Signature:**

```typescript
export declare function snakeToCamel(snakeCase: string): string;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| snakeCase | `string` | Snake case string |

### snakeToLabel

Converts snake_case to Title Case label

**Signature:**

```typescript
export declare function snakeToLabel(snakeCase: string): string;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| snakeCase | `string` | Snake case string |

### stripFieldKind

Remove the `kind` discriminant from a field, recursing into a fieldset's children.

The outbound half of the boundary `normalizeFieldKind` owns inbound. `kind` is a discriminated-union tag the parser synthesizes, not something an author writes, so nothing that *writes* a doctype should put it on disk — the generator and the docbuilder's save both call this. Without it the two round-trip asymmetrically: every save adds a key the file never had.

Strips only when `injectKind` would restore exactly what was removed. A fieldset carrying no `schema` re-infers as a plain field, so its `kind` is kept rather than silently re-typing the document; `DoctypeMeta` requires `schema` on a fieldset, so that shape is already invalid and belongs to the load gate, not here.

Table `columns` are `ColumnSchema` entries rather than `DoctypeField`s and never carry an injected `kind`, so they are passed through untouched — the same asymmetry `injectKind` has.

**Signature:**

```typescript
export declare function stripFieldKind(field: unknown): unknown;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| field | `unknown` | a field object, as held in memory after parsing |

### toPascalCase

Convert table name to PascalCase doctype name

**Signature:**

```typescript
export declare function toPascalCase(tableName: string): string;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| tableName | `string` | SQL table name (snake_case) |

### toSlug

Convert to kebab-case slug

**Signature:**

```typescript
export declare function toSlug(name: string): string;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| name | `string` | Name to convert |

### unwrapInlineLinks

Reduce a record's *inline* link values to the ids that get persisted.

The adapter returns an inline link as `{ id, displayText }`, so that is what a record holds everywhere it is read — the store, a list row, a form field. A column takes the id alone, so this is the single definition of the shape a record leaves in, and it belongs at the boundary a record crosses on its way to the server, never on the way into the store.

Doing it on the way in destroys the text the adapter looked up: nothing else holds it, so the field that resolved a moment ago renders its raw id, and the same record then renders differently depending on whether anything had edited the form yet. That is the bug this exists to prevent, and its damage is a wrong render, not a throw.

Only *inline* links may be reduced. An inline link's value is indistinguishable by inspection from an expanded one (`{ id, ...the whole target record }`), so `component` — which states which of the two a field is — is what tells them apart, via `componentLinkExpansion`. Reducing an expanded link would send the id in place of the record.

A fieldset's children are the record's own keys, since a fieldset is layout, so they are reduced where every other field is.

A record also carries the rows of each relation its doctype declares in `links`, under the key the read path writes them to (`link.fieldname ?? key`), and each row is a record of the target doctype. Given `resolve`, those rows are reduced by the target doctype in turn, so a link picked inside a row leaves as its id too. A relation rendered as a picker is a link field, reduced above, never a record to descend into; `resolveLinkRenderMode` decides which, as it does for the read path.

**Signature:**

```typescript
export declare function unwrapInlineLinks(meta: DoctypeMeta, record: Record<string, any>, resolve?: (target: string) => DoctypeMeta | undefined): Record<string, any>;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| meta | `DoctypeMeta` | the record's doctype |
| record | `Record<string, any>` | the record to reduce; not mutated |
| resolve | `(target: string) => DoctypeMeta \| undefined` | finds a relation's target doctype by the `target` it declares; without it only the record's own fields are reduced, and a relation whose target it does not find keeps its rows as they came |

### validateDoctype

Validate a doctype definition

**Signature:**

```typescript
export declare function validateDoctype(data: unknown): ValidationResult;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| data | `unknown` | Data to validate |

### validateField

Validate a field definition against the DoctypeField discriminated union

**Signature:**

```typescript
export declare function validateField(data: unknown): ValidationResult;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| data | `unknown` | Data to validate |

## Interfaces

### BadgeDescriptor

Resolved badge for rendering. Returned by `format` or built from an options map.

**Definition:**

```typescript
export interface BadgeDescriptor {
  color?: string;
  label: string;
  variant?: BadgeVariant;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| color? | `string` | A CSS color painted over the variant's background, text and accent |
| label | `string` | Text the badge shows |
| variant? | `BadgeVariant` | Semantic variant, painted with the theme's `--sc-badge-{variant}-*` tokens |

### BadgeSpecObject

Per-choice badge configuration in a Select options map.

**Definition:**

```typescript
export interface BadgeSpecObject {
  color?: string;
  label?: string;
  variant?: BadgeVariant;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| color? | `string` | A CSS color painted over the variant's background, text and accent |
| label? | `string` | Text the badge shows; the choice value when omitted |
| variant? | `BadgeVariant` | Semantic variant, painted with the theme's `--sc-badge-{variant}-*` tokens |

### ColumnSchema

Authoring contract for doctype field declarations that can be rendered as table columns. Pass a `ColumnSchema[]` array to ATable's `:schema` prop; `schemaToColumns` converts it to `TableColumn[]` internally — callers working from a doctype schema never need to construct `TableColumn` directly.

Notes on specific properties:

- `align` uses an explicit string union rather than `CanvasTextAlign` — this package is used server-side by the CLI where browser DOM types are absent. The values are identical.

- `format` is a serialized function string; the table store's `getFormattedValue` deserializes it via `Function(...)`. `TableColumn.format` widens this to also accept a live function.

- `mask` is absent — it is function-typed only and cannot be serialized to JSON. It lives exclusively on `TableColumn`.

- `modalComponent` is string-only — functions cannot appear in schema JSON. `TableColumn` widens this to also accept a factory function.

**Definition:**

```typescript
export interface ColumnSchema {
  align?: 'left' | 'right' | 'center' | 'start' | 'end';
  cellComponent?: string;
  cellComponentProps?: Record<string, any>;
  colspan?: number;
  component?: string;
  doctype?: string;
  edit?: boolean;
  fieldname: string;
  filterable?: boolean;
  filterComponent?: string;
  filterOptions?: any[];
  filterType?: 'text' | 'select' | 'number' | 'date' | 'dateRange' | 'checkbox' | 'component';
  format?: string;
  ganttComponent?: string;
  hidden?: boolean;
  isGantt?: boolean;
  label?: string;
  modalComponent?: string;
  modalComponentExtraProps?: Record<string, any>;
  options?: FieldOptions;
  pinned?: boolean;
  resizable?: boolean;
  sortable?: boolean;
  width?: string;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| align? | `'left' \| 'right' \| 'center' \| 'start' \| 'end'` | Horizontal text alignment for the column cell and header. |
| cellComponent? | `string` | Registered component name rendered inside the table cell instead of the default display. When absent, the table renders the value as plain text in a `<td>`. An app's own component receives the cell's display value as `value`, every entry of `cellComponentProps`, and the table's `store` with the cell's `rowIndex` and `colIndex`, so a cell that acts on its row can read it as `store.rows[rowIndex]`. `'ABadge'` instead receives the stored value with the column's `options` (or the badge descriptor its `format` returns), and no `store`, `rowIndex` or `colIndex`. |
| cellComponentProps? | `Record<string, any>` | Additional props passed to `cellComponent`. Only applicable when `cellComponent` is set. |
| colspan? | `number` | Number of columns this Gantt bar spans across. When absent, the bar stretches to cover all non-pinned columns in the table. Only applicable for Gantt tables. |
| component? | `string` | Rendering component (e.g. `'ATextInput'`, `'ANumericInput'`, `'ADate'`). Default cell formatting and filter widgets derive from its `ComponentCategory`. Optional here, unlike `ValueField.component`: absence is what marks an entry as non-scalar (a nested table or fieldset), which `schemaToColumns` excludes — it has no column equivalent. |
| doctype? | `string` | Target doctype slug — marks this column as a link. When set and no `cellComponent` is given, `schemaToColumns` copies it to `TableColumn.linkDoctype`, which ACell uses to resolve a bare id to display text. |
| edit? | `boolean` | Whether the column cell is editable in the table. |
| fieldname | `string` | Unique identifier for the field within its doctype. Maps to `name` on `TableColumn`. |
| filterable? | `boolean` | When `true`, a filter control is rendered in the column header. |
| filterComponent? | `string` | Registered component name used when `filterType` is `'component'`. |
| filterOptions? | `any[]` | Static option list for `filterType: 'select'`. When absent, options are derived from the unique values present in the column's rows. |
| filterType? | `'text' \| 'select' \| 'number' \| 'date' \| 'dateRange' \| 'checkbox' \| 'component'` | The type of filter control to render. When absent, a default is derived from the `component`'s `ComponentCategory` (`boolean` → `checkbox`, `date` → `date`, `datetime` → `dateRange`, `select` → `select`, `number` → `number`, everything else — including an unknown component — → `text`). |
| format? | `string` | Serialized function string used to format the cell value for display. Deserialized at render time by the table store's `getFormattedValue`. May return a plain string, HTML, or a `BadgeDescriptor`. `TableColumn.format` widens this to also accept a live function. |
| ganttComponent? | `string` | Registered component name used to render Gantt bars in this column. Only applicable for Gantt tables. |
| hidden? | `boolean` | When `true`, the field is excluded from the derived columns by `schemaToColumns`. |
| isGantt? | `boolean` | When `true`, this column is treated as a Gantt bar column. Only applicable for Gantt tables. |
| label? | `string` | Human-readable column header. When absent, ATable assigns labels alphabetically (A, B, C, …). |
| modalComponent? | `string` | Registered component name rendered in the cell's modal editor. String-only — functions cannot appear in schema JSON. `TableColumn.modalComponent` widens this to also accept a factory function. The modal component automatically receives `colIndex` and `rowIndex` (the current cell's column and row indexes) and `store` (the table data store). |
| modalComponentExtraProps? | `Record<string, any>` | Extra props passed to `modalComponent` in addition to the standard cell props. Only applicable when `modalComponent` is set. |
| options? | `FieldOptions` | Type-specific field options — Select choices, badge maps, quantity/currency config, etc. Spreads through `schemaToColumns` to `TableColumn`. |
| pinned? | `boolean` | When `true`, the column is pinned to the left side of the table. |
| resizable? | `boolean` | When `true`, the column can be resized by dragging the header edge. |
| sortable? | `boolean` | When `true`, clicking the column header sorts the table by this column. |
| width? | `string` | CSS width of the column (e.g. `'20ch'`, `'200px'`). |

### ConvertedGraphQLDoctype

Output of GraphQL schema conversion — one per entity type.

**Definition:**

```typescript
export interface ConvertedGraphQLDoctype {
  _graphqlTypeName?: string;
  fields: ValueField[];
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| _graphqlTypeName? | `string` | Original GraphQL type name (for debugging/reference) |
| fields | `ValueField[]` | Field definitions — GraphQL conversion metadata stripped; same shape as DoctypeMeta.fields |

### DataClient

Interface for data clients that fetch doctype metadata and records. Implemented by stonecrop/graphql-client's StonecropClient. Custom implementations can use any backend (REST, local storage, etc.).

**Definition:**

```typescript
export interface DataClient {
  getMeta(context: DoctypeContext): Promise<M | null>;
  getRecord(doctype: T, recordId: string, options: GetRecordOptions): Promise<GetRecordResult>;
  getRecords(doctype: T, options: GetRecordsOptions): Promise<GetRecordsResult>;
  runAction(doctype: T, action: string, args: unknown[]): Promise<ActionDispatchResult>;
}
```

### DoctypeContext

Context for identifying what doctype/record we're working with.

**Definition:**

```typescript
export interface DoctypeContext {
  doctype: string;
  recordId?: string;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| doctype | `string` | Doctype name (e.g., 'Task', 'Customer') |
| recordId? | `string` | Optional record ID for viewing/editing a specific record |

### DoctypeDrift

What generation found that the authored doctype does not agree with. Every bucket is advisory — nothing here is applied automatically.

**Definition:**

```typescript
export interface DoctypeDrift {
  componentDrift: string[];
  doctype: string;
  identityDrift: string[];
  mode: 'clean' | 'partial';
  omitted: string[];
  orphan: string[];
  reason?: string;
  requiredDrift: string[];
  tagged: string[];
  workflowDrift: string[];
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| componentDrift | `string[]` | `fieldname: authored=… schema=…` where the chosen component differs from the scalar mapping. |
| doctype | `string` | The authored doctype's name. |
| identityDrift | `string[]` | Identity properties that differ. These are the ones a human must adjudicate. |
| mode | `'clean' \| 'partial'` | `clean` — the authored primary key is the one generation would derive. `partial` — the doctype declares an identity generation cannot derive, so identity was left alone. |
| omitted | `string[]` | Schema fields absent from the doctype. Usually deliberate curation, occasionally an oversight. |
| orphan | `string[]` | Authored fields with no matching schema field — app components, fieldsets, or stale entries. |
| reason? | `string` | Why the mode is `partial`, when it is. |
| requiredDrift | `string[]` | `fieldname: authored=… schema=…` where nullability disagrees. |
| tagged | `string[]` | Fieldnames confirmed against the schema and stamped. |
| workflowDrift | `string[]` | Workflow structure disagreements between authored and generated FSM mapping. |

### DoctypeRef

Base interface for doctype metadata passed to DataClient methods. Only requires properties needed for record fetching.

**Definition:**

```typescript
export interface DoctypeRef {
  name: string;
  slug?: string;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| name | `string` | Doctype name (e.g., 'Task', 'Customer') |
| slug? | `string` | URL-friendly slug (e.g., 'task', 'customer') |

### FieldsetField

A layout container that groups other fields. Resolves to a nested AForm.

**Definition:**

```typescript
export interface FieldsetField {
  collapsible?: boolean;
  component?: string;
  fieldname: string;
  kind: 'fieldset';
  label?: string;
  mode?: InteractionMode;
  schema: DoctypeField[];
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| collapsible? | `boolean` | Whether the fieldset can be collapsed |
| component? | `string` | Vue component to render this fieldset. AForm renders `'AFieldset'` when none is declared. |
| fieldname | `string` | Unique identifier for this fieldset within its doctype |
| kind | `'fieldset'` | Discriminator — identifies this as a fieldset container |
| label? | `string` | Human-readable label for the fieldset legend |
| mode? | `InteractionMode` | Interaction mode for all children inside this fieldset |
| schema | `DoctypeField[]` | Nested field definitions — resolved recursively by resolveSchema |

### GenerationPlanEntry

One file the generator will write, and what that file is verified against.

`basis` exists because the two are not always the same document. An aggregate is written from its own one-field generation but verified against the **entity**, since its purpose is to carry fewer columns than the table — checking it against itself reports every curated column as one the table had dropped.

**Definition:**

```typescript
export interface GenerationPlanEntry {
  basis: ConvertedGraphQLDoctype;
  generated: ConvertedGraphQLDoctype;
  subset: boolean;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| basis | `ConvertedGraphQLDoctype` | The doctype whose fields an existing file on disk is verified against. |
| generated | `ConvertedGraphQLDoctype` | The doctype to write. |
| subset | `boolean` | Whether the file is a curated subset of `basis` — passed through to `MergeOptions.subset`. |

### GenerationPlanOptions

Options for `planGeneration`.

**Definition:**

```typescript
export interface GenerationPlanOptions {
  identity?: Record<string, string>;
  noAggregates?: boolean;
  onWarning?: (message: string) => void;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| identity? | `Record<string, string>` | Identity the authored doctype on disk declares, keyed by doctype `name`. SDL cannot say which `UNIQUE` column is a table's key, so for a natural-key table the converter derives nothing and the answer exists only in the file. Without this the aggregate is unreachable: generation says "declare a primaryKey and re-run", and re-running after declaring one changes nothing, because planning never reads the file. Passed in rather than read here so this stays a pure function of its inputs; the CLI owns the IO. The plan is then a function of the schema *and* what is already on disk. |
| noAggregates? | `boolean` | Emit only the entity doctypes, skipping their aggregates. Defaults to `false`. |
| onWarning? | `(message: string) => void` | Called with an advisory message for each entity that yields no aggregate. |

### GetRecordOptions

Options for fetching a single record

**Definition:**

```typescript
export interface GetRecordOptions {
  includeNested?: boolean | string[];
  maxDepth?: number;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| includeNested? | `boolean \| string[]` | Include nested link sub-selections: `true` includes all descendant links, a `string[]` only the named links, and `false` or omitted scalar fields only (the default). |
| maxDepth? | `number` | Maximum depth for recursive sub-selections. No default — unlimited when omitted. |

### GetRecordResult

Result from getRecord - includes the record data

**Definition:**

```typescript
export interface GetRecordResult {
  record: Record<string, unknown> | null;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| record | `Record<string, unknown> \| null` | The record data, or null if not found |

### GetRecordsOptions

Options for fetching multiple records

**Definition:**

```typescript
export interface GetRecordsOptions {
  filters?: Record<string, unknown>;
  includeTotal?: boolean;
  limit?: number;
  offset?: number;
  orderBy?: string;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| filters? | `Record<string, unknown>` | Filter expression (field-value pairs) |
| includeTotal? | `boolean` | Ask the backend for the total matching the filters as well as the page. Off by default because it costs a second query — a full scan on Postgres — and knowing *whether* more exist (`hasMore`) is what a list view actually needs. Turn it on for a "showing 20 of 4,312" style display. |
| limit? | `number` | Maximum number of records to return |
| offset? | `number` | Number of records to skip |
| orderBy? | `string` | A field and a direction, `FIELD_ASC` or `FIELD_DESC`; the field as the doctype spells it (e.g. 'name_ASC') |

### GetRecordsResult

Result from getRecords — a page of records, and enough to tell that it is one.

A bare array used to be returned here, which claimed to be the whole collection. It is not: a limit always applies, so a caller could not distinguish a complete list from a truncated one. That is the entire reason this type exists.

**Definition:**

```typescript
export interface GetRecordsResult {
  count?: number;
  data: Record<string, unknown>[];
  hasMore: boolean;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| count? | `number` | Total records matching the filters, ignoring limit/offset. Present only when the caller asked for it via `includeTotal` — counting is a full scan on most backends, so it is never computed speculatively. |
| data | `Record<string, unknown>[]` | The records in this page |
| hasMore | `boolean` | Whether the backend holds further records beyond this page |

### GraphQLConversionFieldMeta

Extended field metadata with optional GraphQL conversion metadata. Only present when `includeUnmappedMeta` is enabled.

**Definition:**

```typescript
export interface GraphQLConversionFieldMeta {
  _graphqlType?: string;
  _isLink?: boolean;
  _unmapped?: boolean;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| _graphqlType? | `string` | Original GraphQL type name (for debugging/reference) |
| _isLink? | `boolean` | Marks relationship fields that belong in `links`, not `fields` |
| _unmapped? | `boolean` | Marks fields that couldn't be automatically mapped |

### GraphQLConversionOptions

Options for converting a GraphQL schema to Stonecrop doctype schemas. All hooks are optional — sensible defaults are provided for common GraphQL patterns.

**Definition:**

```typescript
export interface GraphQLConversionOptions {
  classifyField?: (fieldName: string, field: GraphQLField<unknown, unknown>, parentType: GraphQLObjectType) => Omit<Partial<ValueField>, 'kind'> | null;
  customScalars?: Record<string, Partial<FieldTemplate>>;
  doctypeNames?: Record<string, string>;
  exclude?: string[];
  include?: string[];
  includeUnmappedMeta?: boolean;
  isEntityField?: (fieldName: string, field: GraphQLField<unknown, unknown>, parentType: GraphQLObjectType) => boolean;
  isEntityType?: (typeName: string, type: GraphQLObjectType) => boolean;
  onWarning?: (message: string) => void;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| classifyField? | `(fieldName: string, field: GraphQLField<unknown, unknown>, parentType: GraphQLObjectType) => Omit<Partial<ValueField>, 'kind'> \| null` | Escape hatch: fully override the classification of a specific field. When this returns a non-null value, it is used as the field definition (merged with the field name). Return `null` to fall through to default classification. |
| customScalars? | `Record<string, Partial<FieldTemplate>>` | Map custom or non-standard GraphQL scalar types to the component that renders them. Merged with the built-in scalar maps (GQL_SCALAR_MAP + WELL_KNOWN_SCALARS). User-provided entries take highest precedence. |
| doctypeNames? | `Record<string, string>` | Emit a doctype under a different name than its GraphQL type. Key is the GraphQL type name, value is the doctype `name`; `slug` is derived from the value. This exists for the case where a doctype is not one-to-one with a table — a second view over an existing type, say, distinguished only by presentation. Without it the converter can only ever name a doctype after its type. Keep it consistent with the middleware's `tables` option, which maps the resulting doctype name to its SQL target. |
| exclude? | `string[]` | GraphQL type names to exclude from conversion. Applied after `isEntityType` filtering. |
| include? | `string[]` | Whitelist of GraphQL type names to convert. When provided, only these types are considered (after `isEntityType` filtering). |
| includeUnmappedMeta? | `boolean` | Include `_graphqlType` and `_unmapped` metadata on converted fields. Useful for debugging conversions. Defaults to `false`. |
| isEntityField? | `(fieldName: string, field: GraphQLField<unknown, unknown>, parentType: GraphQLObjectType) => boolean` | Custom function to filter which fields on an entity type are included. When provided, replaces the default field filter. The default filter excludes `nodeId`, `__typename`, and `clientMutationId`. |
| isEntityType? | `(typeName: string, type: GraphQLObjectType) => boolean` | Custom function to determine if a GraphQL object type represents an entity (→ doctype). When provided, replaces the default heuristic entirely. The default heuristic excludes types matching synthetic patterns: `*Connection`, `*Edge`, `*Input`, `*Patch`, `*Payload`, `*Condition`, `*Filter`, `*OrderBy`, `*Aggregate`, `Query`, `Mutation`, `Subscription`, `__*`. |
| onWarning? | `(message: string) => void` | Called with any advisory message raised during conversion — currently only the un-normalized-PostGraphile warning. Left to the caller so the library never writes to the console itself. |

### MachineConfigJson

XState-compatible JSON from `GET_MACHINE_CONFIG`.

**Definition:**

```typescript
export interface MachineConfigJson {
  context?: unknown;
  id?: string;
  initial?: string;
  states?: Record<string, {
        on?: {
            target?: string;
            event?: string;
            guard?: string;
            actions?: unknown;
        }[];
        type?: string;
        meta?: {
            label?: string;
        };
    }>;
  version?: string;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| context? | `unknown` |  |
| id? | `string` |  |
| initial? | `string` |  |
| states? | `Record<string, { on?: { target?: string; event?: string; guard?: string; actions?: unknown; }[]; type?: string; meta?: { label?: string; }; }>` |  |
| version? | `string` |  |

### MergeOptions

How to verify the authored doctype against the schema.

**Definition:**

```typescript
export interface MergeOptions {
  subset?: boolean;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| subset? | `boolean` | The authored doctype is a curated **subset** of the schema's columns rather than a model of all of them — an aggregate being the case this exists for. This changes what counts as drift in both directions, so `generated` must be passed the *entity's* full field set, not the subset's. A column the author added to an aggregate is then confirmed against the real table (so a genuinely dropped column still reports as an orphan), while the columns deliberately left out stop reporting as omissions. Without it an aggregate reports phantom drift on every run, which both spams `--check` and buries the one finding that matters. |

### MergeResult

Outcome of a merge: the doctype to write, plus what generation disagreed with.

**Definition:**

```typescript
export interface MergeResult {
  doctype: AuthoredDoctype;
  drift: DoctypeDrift;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| doctype | `AuthoredDoctype` | The authored doctype with `source` markers added and nothing else changed. |
| drift | `DoctypeDrift` | Advisory report. Never applied. |

### SelectOptions

Select field options when choices carry badge colors.

**Definition:**

```typescript
export interface SelectOptions {
  badges?: Record<string, BadgeSpec>;
  choices: string[];
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| badges? | `Record<string, BadgeSpec>` | A badge per choice, keyed by the choice's stored value; a choice without one shows as plain text |
| choices | `string[]` | The stored values a field can take, in the order a dropdown lists them |

### StateMachineCatalogNode

One page of `allStateMachines`, including the states, events, and transitions PostGraphile nests on each machine. This is the inventory. `listWorkflowEntityTypes` is a host allow-list and is not.

**Definition:**

```typescript
export interface StateMachineCatalogNode {
  doctype: string;
  initialState: string;
  isActive?: boolean | null;
  stateMachineEventsByMachineId?: {
        nodes?: {
            eventType: string;
            description?: string | null;
        }[] | null;
    } | null;
  stateMachineStatesByMachineId?: {
        nodes?: {
            stateKey: string;
            displayName?: string | null;
        }[] | null;
    } | null;
  stateMachineTransitionsByMachineId?: {
        nodes?: {
            sourceStateKey: string;
            targetStateKey: string;
            eventType?: string | null;
            isActive?: boolean | null;
        }[] | null;
    } | null;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| doctype | `string` |  |
| initialState | `string` |  |
| isActive? | `boolean \| null` |  |
| stateMachineEventsByMachineId? | `{ nodes?: { eventType: string; description?: string \| null; }[] \| null; } \| null` |  |
| stateMachineStatesByMachineId? | `{ nodes?: { stateKey: string; displayName?: string \| null; }[] \| null; } \| null` |  |
| stateMachineTransitionsByMachineId? | `{ nodes?: { sourceStateKey: string; targetStateKey: string; eventType?: string \| null; isActive?: boolean \| null; }[] \| null; } \| null` |  |

### StateMachineConfig

Normalized machine shape both adapters produce before mapping to `WorkflowMeta`.

**Definition:**

```typescript
export interface StateMachineConfig {
  doctype: string;
  initialState: string;
  states: {
        key: string;
        name?: string;
    }[];
  transitions: {
        from: string;
        to: string;
        event?: string;
        description?: string;
    }[];
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| doctype | `string` | SQL doctype name (snake_case), e.g. `registered_function`. |
| initialState | `string` |  |
| states | `{ key: string; name?: string; }[]` |  |
| transitions | `{ from: string; to: string; event?: string; description?: string; }[]` |  |

### StonecropBridgeWorkflow

Payload returned by Orpin's `getStonecropWorkflowMeta` GraphQL query.

**Definition:**

```typescript
export interface StonecropBridgeWorkflow {
  entityType: string;
  events?: {
        type: string;
        description?: string | null;
    }[] | null;
  initialState: string;
  machineId?: string;
  states?: {
        key: string;
        name?: string;
        type?: string;
    }[] | null;
  transitions?: {
        from: string;
        to: string;
        event: string;
        priority?: number | null;
    }[] | null;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| entityType | `string` |  |
| events? | `{ type: string; description?: string \| null; }[] \| null` |  |
| initialState | `string` |  |
| machineId? | `string` |  |
| states? | `{ key: string; name?: string; type?: string; }[] \| null` |  |
| transitions? | `{ from: string; to: string; event: string; priority?: number \| null; }[] \| null` |  |

### TableField

An inline table whose columns are defined directly in the schema (no linked doctype). Use when the table data does not warrant a separate doctype.

**Definition:**

```typescript
export interface TableField {
  columns: ColumnSchema[];
  component?: string;
  config?: TableViewConfig;
  fieldname: string;
  kind: 'table';
  label?: string;
  mode?: InteractionMode;
  parts?: Record<string, string>;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| columns | `ColumnSchema[]` | Column definitions — use ColumnSchema (fieldname key) from stonecrop/schema |
| component? | `string` | Vue component to render this table. Defaults to `'ATable'` in resolveSchema. |
| config? | `TableViewConfig` | View configuration — defaults to `{ view: 'list' }` in resolveSchema when absent |
| fieldname | `string` | Unique identifier for this table within its doctype |
| kind | `'table'` | Discriminator — identifies this as an inline table |
| label? | `string` | Human-readable label |
| mode? | `InteractionMode` | Interaction mode for all cells inside this table |
| parts? | `Record<string, string>` | For an app's own table component, the other fields of the record it reads, keyed by part, as on a value field: a lines table showing each line's due date declares `{ deliveryDate: 'deliveryDate' }` to read the order's. The rows still arrive as `rows`. |

### ValidationError

Validation error with path information

**Definition:**

```typescript
export interface ValidationError {
  message: string;
  path: PropertyKey[];
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| message | `string` | Error message |
| path | `PropertyKey[]` | Path to the invalid property |

### ValidationResult

Result of a validation operation

**Definition:**

```typescript
export interface ValidationResult {
  errors: ValidationError[];
  success: boolean;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| errors | `ValidationError[]` | List of validation errors (empty if success) |
| success | `boolean` | Whether validation passed |

### ValueField

A field that holds a scalar value, a link to another record, or a select choice. The most common kind of field. `component` determines how it renders; the attributes below carry everything else that is not a rendering concern.

**Definition:**

```typescript
export interface ValueField {
  align?: 'left' | 'center' | 'right' | 'start' | 'end';
  cardinality?: 'atMostOne' | 'one' | 'noneOrMany' | 'atLeastOne';
  component: string;
  computed?: boolean;
  config?: TableViewConfig;
  doctype?: string;
  edit?: boolean;
  fieldname: string;
  format?: string;
  height?: string;
  hidden?: boolean;
  kind: 'field';
  label?: string;
  language?: string;
  mask?: string;
  mode?: InteractionMode;
  options?: FieldOptions;
  parts?: Record<string, string>;
  primaryKey?: boolean;
  readOnly?: boolean;
  required?: boolean;
  source?: 'introspected';
  validation?: FieldValidation;
  width?: string;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| align? | `'left' \| 'center' \| 'right' \| 'start' \| 'end'` | Text alignment |
| cardinality? | `'atMostOne' \| 'one' \| 'noneOrMany' \| 'atLeastOne'` | Cardinality for Link fields — authoritative value on LinkDeclaration takes precedence |
| component | `string` | Vue component that renders this field — the primary (and only) rendering axis. Required: there is nothing left to derive it from, and a field without one has nothing to render it. Any string is valid; naming a custom component is how an app renders a field Stonecrop ships no widget for. See `CANONICAL_COMPONENTS` for the set Stonecrop provides. |
| computed? | `boolean` | True for a computed/display field with no backing DB column — excluded from SQL SELECT. |
| config? | `TableViewConfig` | View configuration when this link field expands to a table (`ATable`). |
| doctype? | `string` | Target doctype slug. Presence is what makes a field a link. How it renders is decided by `component`, not by this: `AFormLink` renders an inline id-picker, while `AForm`/`ATable` expand the target (see `linkRenderMode`). Expansion metadata — backlink, fetch strategy, authoritative cardinality — lives in the doctype's `links` map, which is additive and never required for a plain foreign key. |
| edit? | `boolean` | Whether the field is editable in table cell context |
| fieldname | `string` | Unique identifier for this field within its doctype |
| format? | `string` | Serialized display formatter — distinct from `mask` (input). Spreads through `schemaToColumns` to `ColumnSchema.format`; deserialized at render time by ATable's `getFormattedValue`. Returns a plain string, HTML, or a `BadgeDescriptor` for badge cells. When a descriptor is returned it wins over any badge map on `options`. |
| height? | `string` | CSS height (e.g. `"100%"`, `"40vh"`), for fields that fill the viewport |
| hidden? | `boolean` | Whether the field is hidden from the UI |
| kind | `'field'` | Discriminator — identifies this as a value-holding field |
| label? | `string` | Human-readable label |
| language? | `string` | Editor language for code fields (e.g. `'json'`, `'typescript'`) — the only thing distinguishing a JSON editor from a code editor, since both render with `ACodeEditor`. |
| mask? | `string` | Input mask pattern or serialized function |
| mode? | `InteractionMode` | Per-field interaction mode override |
| options? | `FieldOptions` | Type-specific options: Select choices, Decimal precision config, etc. A link's target is not here — it is `doctype`. |
| parts? | `Record<string, string>` | For a component that edits a value made of several parts, the field holding each part, keyed by part: `{ qty: 'quantity', uom: 'uom' }` for `AQuantityInput`. One part is this field itself; the others are fields of the same record, which several fields may share (an order's totals share its currency). The component reads each part from its field and writes it back there. An app's own component names whatever parts it reads, under names of its own choosing: a chart following its plan's range declares `{ start: 'startDate', end: 'endDate' }`. Its value is then those parts, read from the record the form edits, saved or not; this field itself is a part only when the component names it. |
| primaryKey? | `boolean` | True for the field that identifies the record's primary-key column. |
| readOnly? | `boolean` | Whether the field is read-only |
| required? | `boolean` | Whether the field is required |
| source? | `'introspected'` | Provenance marker — stamped only by the GraphQL converter; absence means hand-authored. When present, the docbuilder freezes the field's identity set (`fieldname`, `primaryKey`, `required`, `options`, `cardinality`, `doctype`), since `fieldname` is the GraphQL/column binding and `doctype` is the FK's target. `component` is deliberately **not** frozen: it chooses the widget, which is an authoring decision the database has no opinion about. |
| validation? | `FieldValidation` | Validation configuration |
| width? | `string` | CSS width (e.g. `"40ch"`, `"200px"`) |

## Type Aliases

### ActionDefinition

Action definition type inferred from Zod schema

**Definition:**

```typescript
export type ActionDefinition = z.infer<typeof ActionDefinition>;
```

### ActionDispatchResult

Result of dispatching an action to its server handler.

**Definition:**

```typescript
export type ActionDispatchResult = {
    success: boolean;
    data: unknown;
    error: string | null;
    record: Record<string, unknown> | null;
    droppedFields?: string[] | null;
};
```

### AuthoredDoctype

A doctype as it exists on disk: a plain object that may carry keys this package does not model (`handler` on an action, `filterFunction` on a field, whatever an app has added). Typing it loosely is what lets the merge round-trip those keys untouched instead of dropping them.

**Definition:**

```typescript
export type AuthoredDoctype = Record<string, unknown>;
```

### BadgePresentation

Where ABadge paints the same descriptor.

**Definition:**

```typescript
export type BadgePresentation = 'cell-fill' | 'input-accent';
```

### BadgeSpec

Value in a choice→badge map: shorthand variant or object form.

**Definition:**

```typescript
export type BadgeSpec = BadgeVariant | BadgeSpecObject;
```

### BadgeVariant

Semantic badge variant. Maps to theme tokens `--sc-badge-{variant}-*`.

**Definition:**

```typescript
export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'brand';
```

### Cardinality

Cardinality type inferred from Zod schema

**Definition:**

```typescript
export type Cardinality = z.infer<typeof Cardinality>;
```

### ComponentCategory

Semantic category for a rendering component.

`component` is the primary field axis, so the runtime consumers that need to know what a field *means* (atable cell formatting / filter widgets, record-default init) derive it from here. This is the single source of "what kind of value does this component render", keyed by the canonical registered component names — each consumer maps the category to its own concern (filter widget, default value, …).

**Definition:**

```typescript
export type ComponentCategory = 'text' | 'number' | 'boolean' | 'date' | 'datetime' | 'time' | 'duration' | 'select' | 'code' | 'link' | 'attach' | 'quantity' | 'currency' | 'semver' | 'richtext';
```

### CustomFetch

Custom fetch strategy type

**Definition:**

```typescript
export type CustomFetch = z.infer<typeof CustomFetch>;
```

### DoctypeField

Union of all authoring-time field variants. Use `kind` to discriminate: `'field'` | `'fieldset'` | `'table'`.

**Definition:**

```typescript
export type DoctypeField = ValueField | FieldsetField | TableField;
```

### DoctypeMeta

Doctype metadata type inferred from Zod schema

**Definition:**

```typescript
export type DoctypeMeta = z.infer<typeof DoctypeMeta>;
```

### FetchStrategy

Fetch strategy type

**Definition:**

```typescript
export type FetchStrategy = z.infer<typeof FetchStrategy>;
```

### FieldOptions

Field options type inferred from Zod schema

**Definition:**

```typescript
export type FieldOptions = z.infer<typeof FieldOptions>;
```

### FieldValidation

Field validation type inferred from Zod schema

**Definition:**

```typescript
export type FieldValidation = z.infer<typeof FieldValidation>;
```

### InteractionMode

Controls the level of user interaction for a field, container, or table.

- `'edit'` — field is fully interactive; user can change the value

- `'read'` — field is non-interactive but displayed with form chrome (input outline, etc.)

- `'display'` — field is non-interactive and displayed as plain text; no form chrome

Applied at authoring time via `mode` on any `DoctypeField` variant. Propagated through `resolveSchema()` into the resolved output types. Nested `AForm` and `ATable` components inherit `mode` from their parent unless overridden at the field level.

**Definition:**

```typescript
export type InteractionMode = 'edit' | 'read' | 'display';
```

### IntrospectionSource

Input source for the GraphQL schema converter. Accepts either a standard GraphQL introspection result or an SDL string.

- `IntrospectionQuery`: The raw result of a GraphQL introspection query (from any server)

- `string`: An SDL (Schema Definition Language) string

Note: URL fetching is intentionally not supported in the library API. Use the CLI (`stonecrop-schema generate --endpoint <url>`) for endpoint fetching, or fetch the introspection result yourself and pass it in.

**Definition:**

```typescript
export type IntrospectionSource = IntrospectionQuery | string;
```

### LazyFetch

Lazy fetch strategy type

**Definition:**

```typescript
export type LazyFetch = z.infer<typeof LazyFetch>;
```

### LinkDeclaration

Link declaration type inferred from Zod schema

**Definition:**

```typescript
export type LinkDeclaration = z.infer<typeof LinkDeclaration>;
```

### LinkExpansion

Whether a link component expands its target doctype, or renders the link inline.

This is the *only* axis the component decides. It deliberately does not choose between an embedded record and an embedded table: `cardinality` states whether the value is a scalar or an array, which is a fact about the data rather than a rendering preference, so a component must not be able to override it (an `AForm` over a `noneOrMany` link would be handed an array it cannot render). Component names encode both axes — `AFormLink`/`ATableLink` are the inline pair, `AForm`/`ATable` the expanding pair — but only the inline/expand half is authoritative.

**Definition:**

```typescript
export type LinkExpansion = 'inline' | 'expand';
```

### LinkRenderMode

How a link field renders.

- `inline` — a scalar id-picker; the target is *not* expanded (the field keeps its own value and carries a `doctype` prop for async display-text resolution and navigation).

- `record` — the target doctype is resolved and embedded as a nested form.

- `table` — the target doctype is resolved and embedded as a child table.

**Definition:**

```typescript
export type LinkRenderMode = 'inline' | 'record' | 'table';
```

### SerializedFunction

Serialized function type - a function serialized to a string. Used for custom fetch handlers.

**Definition:**

```typescript
export type SerializedFunction = string;
```

### SyncFetch

Sync fetch strategy type

**Definition:**

```typescript
export type SyncFetch = z.infer<typeof SyncFetch>;
```

### TableViewConfig

Table view configuration type inferred from Zod schema

**Definition:**

```typescript
export type TableViewConfig = z.infer<typeof TableViewConfig>;
```

### TriggerDefinition

Trigger definition type inferred from Zod schema

**Definition:**

```typescript
export type TriggerDefinition = z.infer<typeof TriggerDefinition>;
```

### WorkflowLayout

Workflow layout type inferred from Zod schema

**Definition:**

```typescript
export type WorkflowLayout = z.infer<typeof WorkflowLayout>;
```

### WorkflowMeta

Workflow metadata type inferred from Zod schema

**Definition:**

```typescript
export type WorkflowMeta = z.infer<typeof WorkflowMeta>;
```

## Variables

### ActionDefinition

Action definition within a workflow

**Type:**

```typescript
export const ActionDefinition: z.ZodObject<{
    label: z.ZodString;
    requiredFields: z.ZodOptional<z.ZodArray<z.ZodString>>;
    allowedStates: z.ZodOptional<z.ZodArray<z.ZodString>>;
    nextState: z.ZodOptional<z.ZodString>;
    stateless: z.ZodOptional<z.ZodBoolean>;
    selfTransition: z.ZodOptional<z.ZodBoolean>;
    clientHandler: z.ZodOptional<z.ZodString>;
}, z.core.$strip>
```

### CANONICAL_COMPONENTS

Every component Stonecrop ships with that can render a value field, sorted by name.

The union of the two maps above is the definition, not a copy of it: a shipped component either categorises a value (`COMPONENT_CATEGORY`) or is one of the link containers that has no value of its own (`COMPONENT_LINK_EXPANSION`'s `AForm`/`ATable`). `AFieldset` is absent by the same rule — it is a `kind: 'fieldset'` container, so it is never a value field's component.

`component` is an **open** axis: any string is valid, and naming a custom component is how an app renders a field Stonecrop ships no widget for. This list is therefore the set to *suggest* to an author, and to check first-party data against — never a set to validate arbitrary input against.

**Type:**

```typescript
export const CANONICAL_COMPONENTS: readonly string[]
```

### Cardinality

Cardinality for relationship links.

**Type:**

```typescript
export const Cardinality: z.ZodEnum<{
    noneOrMany: "noneOrMany";
    atLeastOne: "atLeastOne";
    atMostOne: "atMostOne";
    one: "one";
}>
```

### COMPONENT_CATEGORY

Canonical component → semantic category. Only the components Stonecrop ships with appear here; custom/unknown component names have no category and consumers fall back to their default.

**Type:**

```typescript
export const COMPONENT_CATEGORY: Record<string, ComponentCategory>
```

### COMPONENT_LINK_EXPANSION

Canonical link component → expansion. Only components Stonecrop ships with appear here; an unmapped (custom) component has none, and callers treat that as `expand` — the behaviour that predates this map, so a custom component can never silently collapse a link to a picker.

**Type:**

```typescript
export const COMPONENT_LINK_EXPANSION: Record<string, LinkExpansion>
```

### COMPONENT_PARTS

The parts of its value each component edits, each held in a field of the record (a field's `parts` names which). Any other component Stonecrop ships edits a single value, so its field declares no parts. An app's own component is in neither list: it may declare whatever parts it reads, since only the app knows what its component needs (`componentTakesParts`).

**Type:**

```typescript
export const COMPONENT_PARTS: Record<string, readonly string[]>
```

### CustomFetch

Custom fetch strategy - uses a custom handler function.

**Type:**

```typescript
export const CustomFetch: z.ZodObject<{
    method: z.ZodLiteral<"custom">;
    handler: z.ZodString;
}, z.core.$strip>
```

### DoctypeFieldSchema

Zod runtime validation schema for the DoctypeField discriminated union. Validates all three field variants: `'field'`, `'fieldset'`, `'table'`.

**Type:**

```typescript
export const DoctypeFieldSchema: z.ZodType<DoctypeField, unknown, z.core.$ZodTypeInternals<DoctypeField, unknown>>
```

### DoctypeMeta

Doctype metadata - complete definition of a doctype

**Type:**

```typescript
export const DoctypeMeta: z.ZodObject<{
    name: z.ZodString;
    slug: z.ZodOptional<z.ZodString>;
    displayField: z.ZodOptional<z.ZodString>;
    route: z.ZodOptional<z.ZodString>;
    fields: z.ZodArray<z.ZodType<DoctypeField, unknown, z.core.$ZodTypeInternals<DoctypeField, unknown>>>;
    links: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject<{
        target: z.ZodString;
        cardinality: z.ZodEnum<{
            noneOrMany: "noneOrMany";
            atLeastOne: "atLeastOne";
            atMostOne: "atMostOne";
            one: "one";
        }>;
        backlink: z.ZodOptional<z.ZodString>;
        component: z.ZodOptional<z.ZodString>;
        fieldname: z.ZodOptional<z.ZodString>;
        fetch: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
            method: z.ZodLiteral<"sync">;
            limit: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>, z.ZodObject<{
            method: z.ZodLiteral<"lazy">;
        }, z.core.$strip>, z.ZodObject<{
            method: z.ZodLiteral<"custom">;
            handler: z.ZodString;
        }, z.core.$strip>], "method">>;
        orderBy: z.ZodOptional<z.ZodObject<{
            fieldname: z.ZodString;
            direction: z.ZodOptional<z.ZodEnum<{
                asc: "asc";
                desc: "desc";
            }>>;
        }, z.core.$strict>>;
        blockWorkflows: z.ZodOptional<z.ZodBoolean>;
    }, z.core.$strip>>>;
    workflow: z.ZodOptional<z.ZodObject<{
        states: z.ZodOptional<z.ZodArray<z.ZodString>>;
        actions: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject<{
            label: z.ZodString;
            requiredFields: z.ZodOptional<z.ZodArray<z.ZodString>>;
            allowedStates: z.ZodOptional<z.ZodArray<z.ZodString>>;
            nextState: z.ZodOptional<z.ZodString>;
            stateless: z.ZodOptional<z.ZodBoolean>;
            selfTransition: z.ZodOptional<z.ZodBoolean>;
            clientHandler: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
        triggers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject<{
            label: z.ZodOptional<z.ZodString>;
            on: z.ZodArray<z.ZodString>;
            clientHandler: z.ZodString;
        }, z.core.$strip>>>;
        layout: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject<{
            position: z.ZodOptional<z.ZodObject<{
                x: z.ZodNumber;
                y: z.ZodNumber;
            }, z.core.$strip>>;
            targetPosition: z.ZodOptional<z.ZodEnum<{
                left: "left";
                right: "right";
                top: "top";
                bottom: "bottom";
            }>>;
            sourcePosition: z.ZodOptional<z.ZodEnum<{
                left: "left";
                right: "right";
                top: "top";
                bottom: "bottom";
            }>>;
        }, z.core.$strip>>>;
    }, z.core.$strip>>;
    inherits: z.ZodOptional<z.ZodString>;
    defaults: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, z.core.$strip>
```

### FetchStrategy

Fetch strategy for link data loading.

- sync: fetched in the initial query

- lazy: fetched on demand in a separate query

- custom: uses a custom handler function

**Type:**

```typescript
export const FetchStrategy: z.ZodDiscriminatedUnion<[z.ZodObject<{
    method: z.ZodLiteral<"sync">;
    limit: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>, z.ZodObject<{
    method: z.ZodLiteral<"lazy">;
}, z.core.$strip>, z.ZodObject<{
    method: z.ZodLiteral<"custom">;
    handler: z.ZodString;
}, z.core.$strip>], "method">
```

### FieldOptions

Field options - flexible bag for component-specific configuration. Each component reads its own shape: a dropdown takes an array of choices (["Draft", "Submitted", "Cancelled"]), or  choices: [...], badges:  Open: "warning", ...  , or a bare badge map.

Deliberately *not* a bare string: a string once meant "link target", which made the value's shape encode its meaning. That job belongs to `ValueField.doctype`, leaving this a plain choices-or-config bag.

**Type:**

```typescript
export const FieldOptions: z.ZodUnion<readonly [z.ZodArray<z.ZodString>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>
```

### FieldsetFieldSchema

Zod runtime validation schema for FieldsetField. Recursive — FieldsetField.schema is validated against DoctypeFieldSchema.

**Type:**

```typescript
export const FieldsetFieldSchema: z.ZodObject<{
    kind: z.ZodLiteral<"fieldset">;
    fieldname: z.ZodString;
    component: z.ZodOptional<z.ZodString>;
    label: z.ZodOptional<z.ZodString>;
    collapsible: z.ZodOptional<z.ZodBoolean>;
    mode: z.ZodOptional<z.ZodEnum<{
        edit: "edit";
        read: "read";
        display: "display";
    }>>;
    schema: z.ZodLazy<z.ZodArray<z.ZodType<DoctypeField, unknown, z.core.$ZodTypeInternals<DoctypeField, unknown>>>>;
}, z.core.$strip>
```

### FieldValidation

Validation configuration for form fields

**Type:**

```typescript
export const FieldValidation: z.ZodObject<{
    errorMessage: z.ZodString;
}, z.core.$loose>
```

### GQL_SCALAR_MAP

Mapping from standard GraphQL scalar types to Stonecrop field types. These are defined by the GraphQL specification and are always available.

**Type:**

```typescript
export const GQL_SCALAR_MAP: Record<string, FieldTemplate>
```

### INTERNAL_SCALARS

Set of scalar type names that are internal to GraphQL servers and should be skipped during field conversion (they don't represent meaningful data fields).

**Type:**

```typescript
export const INTERNAL_SCALARS: Set<string>
```

### INTROSPECTED_IDENTITY_PROPS

The field properties a `source: 'introspected'` marker freezes — the ones the database owns.

This is the single definition of the identity set. The docbuilder greys these inputs on an introspected field, and the converter's merge refuses to rewrite them. Stating it twice is how the two drift, so both read this constant.

Everything absent from this list is author-owned, `component` most importantly: it chooses the widget, which is an authoring decision the database has no opinion about.

**Type:**

```typescript
export const INTROSPECTED_IDENTITY_PROPS: readonly ["fieldname", "primaryKey", "required", "options", "cardinality", "doctype"]
```

### LazyFetch

Lazy fetch strategy - data is fetched on demand in a separate query.

**Type:**

```typescript
export const LazyFetch: z.ZodObject<{
    method: z.ZodLiteral<"lazy">;
}, z.core.$strip>
```

### LINK_DISPLAY_SUFFIX

Suffix appended to a link fieldname for its pre-resolved display text in record payloads.

**Type:**

```typescript
export const LINK_DISPLAY_SUFFIX: 
```

### LinkDeclaration

Link declaration - describes a relationship from one doctype to another.

**Type:**

```typescript
export const LinkDeclaration: z.ZodObject<{
    target: z.ZodString;
    cardinality: z.ZodEnum<{
        noneOrMany: "noneOrMany";
        atLeastOne: "atLeastOne";
        atMostOne: "atMostOne";
        one: "one";
    }>;
    backlink: z.ZodOptional<z.ZodString>;
    component: z.ZodOptional<z.ZodString>;
    fieldname: z.ZodOptional<z.ZodString>;
    fetch: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        method: z.ZodLiteral<"sync">;
        limit: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>, z.ZodObject<{
        method: z.ZodLiteral<"lazy">;
    }, z.core.$strip>, z.ZodObject<{
        method: z.ZodLiteral<"custom">;
        handler: z.ZodString;
    }, z.core.$strip>], "method">>;
    orderBy: z.ZodOptional<z.ZodObject<{
        fieldname: z.ZodString;
        direction: z.ZodOptional<z.ZodEnum<{
            asc: "asc";
            desc: "desc";
        }>>;
    }, z.core.$strict>>;
    blockWorkflows: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>
```

### SyncFetch

Sync fetch strategy - data is fetched in the initial query.

**Type:**

```typescript
export const SyncFetch: z.ZodObject<{
    method: z.ZodLiteral<"sync">;
    limit: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>
```

### TableFieldSchema

Zod runtime validation schema for TableField.

**Type:**

```typescript
export const TableFieldSchema: z.ZodObject<{
    kind: z.ZodLiteral<"table">;
    fieldname: z.ZodString;
    component: z.ZodOptional<z.ZodString>;
    label: z.ZodOptional<z.ZodString>;
    columns: z.ZodArray<z.ZodObject<{
        fieldname: z.ZodString;
    }, z.core.$loose>>;
    config: z.ZodOptional<z.ZodObject<{
        view: z.ZodOptional<z.ZodEnum<{
            list: "list";
            uncounted: "uncounted";
            "list-expansion": "list-expansion";
            tree: "tree";
            gantt: "gantt";
            "tree-gantt": "tree-gantt";
        }>>;
        fullWidth: z.ZodOptional<z.ZodBoolean>;
        defaultTreeExpansion: z.ZodOptional<z.ZodEnum<{
            root: "root";
            branch: "branch";
            leaf: "leaf";
        }>>;
        dependencyGraph: z.ZodOptional<z.ZodBoolean>;
        addable: z.ZodOptional<z.ZodBoolean>;
    }, z.core.$strip>>;
    mode: z.ZodOptional<z.ZodEnum<{
        edit: "edit";
        read: "read";
        display: "display";
    }>>;
    parts: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, z.core.$strip>
```

### TableViewConfig

JSON-safe view configuration for table fields in doctype authoring.

This is the authoring-time subset of `@stonecrop/atable`'s `TableConfig`. It covers the view discriminator and structural options that can be expressed in static JSON. `rowActions` (which requires function-typed handlers) stays in the runtime `TableConfig`.

**Type:**

```typescript
export const TableViewConfig: z.ZodObject<{
    view: z.ZodOptional<z.ZodEnum<{
        list: "list";
        uncounted: "uncounted";
        "list-expansion": "list-expansion";
        tree: "tree";
        gantt: "gantt";
        "tree-gantt": "tree-gantt";
    }>>;
    fullWidth: z.ZodOptional<z.ZodBoolean>;
    defaultTreeExpansion: z.ZodOptional<z.ZodEnum<{
        root: "root";
        branch: "branch";
        leaf: "leaf";
    }>>;
    dependencyGraph: z.ZodOptional<z.ZodBoolean>;
    addable: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>
```

### TriggerDefinition

Reactive field-validation trigger — advisory, client-side only.

A Trigger is a docbuilder-authored validator: when any field in `on` is edited, its `clientHandler` runs (client-side, no rollback) and may flag a field inline to block save in the UI. It is deliberately a **sibling** to `ActionDefinition`, not a member of it — a reactive validator is not a user-invoked action, so it lives in the `triggers` map on `WorkflowMeta` and never appears to action readers (transition/command dropdowns, the FSM graph).

The two bindings are independent: `on` is the fire-set (which fields' edits run it), while the `setError(field, msg)` call inside `clientHandler` chooses which field displays the error. Leave the message out, `setError(field)`, to show that field's own `validation.errorMessage`.

**Type:**

```typescript
export const TriggerDefinition: z.ZodObject<{
    label: z.ZodOptional<z.ZodString>;
    on: z.ZodArray<z.ZodString>;
    clientHandler: z.ZodString;
}, z.core.$strip>
```

### ValueFieldSchema

Zod runtime validation schema for ValueField.

**Type:**

```typescript
export const ValueFieldSchema: z.ZodObject<{
    kind: z.ZodLiteral<"field">;
    fieldname: z.ZodString;
    component: z.ZodString;
    primaryKey: z.ZodOptional<z.ZodBoolean>;
    computed: z.ZodOptional<z.ZodBoolean>;
    language: z.ZodOptional<z.ZodString>;
    doctype: z.ZodOptional<z.ZodString>;
    label: z.ZodOptional<z.ZodString>;
    width: z.ZodOptional<z.ZodString>;
    height: z.ZodOptional<z.ZodString>;
    align: z.ZodOptional<z.ZodEnum<{
        left: "left";
        right: "right";
        center: "center";
        start: "start";
        end: "end";
    }>>;
    edit: z.ZodOptional<z.ZodBoolean>;
    mask: z.ZodOptional<z.ZodString>;
    format: z.ZodOptional<z.ZodString>;
    mode: z.ZodOptional<z.ZodEnum<{
        edit: "edit";
        read: "read";
        display: "display";
    }>>;
    options: z.ZodOptional<z.ZodUnion<readonly [z.ZodArray<z.ZodString>, z.ZodRecord<z.ZodString, z.ZodUnknown>]>>;
    parts: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    required: z.ZodOptional<z.ZodBoolean>;
    readOnly: z.ZodOptional<z.ZodBoolean>;
    hidden: z.ZodOptional<z.ZodBoolean>;
    default: z.ZodOptional<z.ZodNever>;
    validation: z.ZodOptional<z.ZodObject<{
        errorMessage: z.ZodString;
    }, z.core.$loose>>;
    cardinality: z.ZodOptional<z.ZodEnum<{
        noneOrMany: "noneOrMany";
        atLeastOne: "atLeastOne";
        atMostOne: "atMostOne";
        one: "one";
    }>>;
    source: z.ZodOptional<z.ZodLiteral<"introspected">>;
    config: z.ZodOptional<z.ZodObject<{
        view: z.ZodOptional<z.ZodEnum<{
            list: "list";
            uncounted: "uncounted";
            "list-expansion": "list-expansion";
            tree: "tree";
            gantt: "gantt";
            "tree-gantt": "tree-gantt";
        }>>;
        fullWidth: z.ZodOptional<z.ZodBoolean>;
        defaultTreeExpansion: z.ZodOptional<z.ZodEnum<{
            root: "root";
            branch: "branch";
            leaf: "leaf";
        }>>;
        dependencyGraph: z.ZodOptional<z.ZodBoolean>;
        addable: z.ZodOptional<z.ZodBoolean>;
    }, z.core.$strip>>;
}, z.core.$strip>
```

### WELL_KNOWN_SCALARS

Mapping from well-known custom GraphQL scalars to Stonecrop field types. These cover scalars commonly used across GraphQL servers (PostGraphile, Hasura, etc.) without baking in knowledge of any specific server.

Entries here have lower precedence than `customScalars` from options, but higher precedence than unknown/unmapped scalars.

**Type:**

```typescript
export const WELL_KNOWN_SCALARS: Record<string, FieldTemplate>
```

### WorkflowLayout

DocBuilder graph layout — node positions for the workflow-state graph, keyed by state name. Pure authoring view-state: persisted in the doctype JSON so an author's manual arrangement survives reloads, but — exactly like `WorkflowMeta`'s `triggers` — it is client-only and never mirrored into the runtime GraphQL SDL (see the WorkflowMeta type in the host SDLs, which expose only `states`/`actions`). The shape mirrors VueFlow's node fields; `position` is the node's canvas coordinate and `targetPosition`/`sourcePosition` are the handle sides.

**Type:**

```typescript
export const WorkflowLayout: z.ZodRecord<z.ZodString, z.ZodObject<{
    position: z.ZodOptional<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
    }, z.core.$strip>>;
    targetPosition: z.ZodOptional<z.ZodEnum<{
        left: "left";
        right: "right";
        top: "top";
        bottom: "bottom";
    }>>;
    sourcePosition: z.ZodOptional<z.ZodEnum<{
        left: "left";
        right: "right";
        top: "top";
        bottom: "bottom";
    }>>;
}, z.core.$strip>>
```

### WorkflowMeta

Workflow metadata - states and actions for a doctype

**Type:**

```typescript
export const WorkflowMeta: z.ZodObject<{
    states: z.ZodOptional<z.ZodArray<z.ZodString>>;
    actions: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject<{
        label: z.ZodString;
        requiredFields: z.ZodOptional<z.ZodArray<z.ZodString>>;
        allowedStates: z.ZodOptional<z.ZodArray<z.ZodString>>;
        nextState: z.ZodOptional<z.ZodString>;
        stateless: z.ZodOptional<z.ZodBoolean>;
        selfTransition: z.ZodOptional<z.ZodBoolean>;
        clientHandler: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    triggers: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject<{
        label: z.ZodOptional<z.ZodString>;
        on: z.ZodArray<z.ZodString>;
        clientHandler: z.ZodString;
    }, z.core.$strip>>>;
    layout: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodObject<{
        position: z.ZodOptional<z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
        }, z.core.$strip>>;
        targetPosition: z.ZodOptional<z.ZodEnum<{
            left: "left";
            right: "right";
            top: "top";
            bottom: "bottom";
        }>>;
        sourcePosition: z.ZodOptional<z.ZodEnum<{
            left: "left";
            right: "right";
            top: "top";
            bottom: "bottom";
        }>>;
    }, z.core.$strip>>>;
}, z.core.$strip>
```

