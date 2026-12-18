import { parse } from 'graphql'
import type { GraphQLInputObjectType, GraphQLSchema } from 'graphql'
import type { GraphileConfig } from 'postgraphile/graphile-build'
import { Pool, type PoolClient } from 'pg'
import { makeSchema } from 'postgraphile'
import { PostGraphileAmberPreset } from 'postgraphile/presets/amber'
import { execute, hookArgs } from 'postgraphile/grafast'
import { makePgService, makeWithPgClientViaPgClientAlreadyInTransaction } from 'postgraphile/adaptors/pg'
import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach, inject, vi } from 'vite-plus/test'

import { snakeToCamel } from '@stonecrop/schema'

import { createStonecropPlugin } from '../../src/plugin/postgraphile'
import type { ActionHandler } from '../../src/plugin/postgraphile'
import { loadDoctypesFromObject, clearRegistry } from '../../src/registry/doctypes'

// ---------------------------------------------------------------------------
// Server-side effects, as a database author would register them
// ---------------------------------------------------------------------------
// Keyed [doctype name][action key]. Nothing in the doctypes below names any of these — the
// routing lives here, on the server, which is the whole point of the seam.

/** Records ids `ScItem.publish`'s effect ran against — its return value is empty by design. */
const publishCalls: string[] = []
/** Records ids `ScItemHandled.save` ran against, `(new)` for a record not created yet. */
const handledSaveCalls: string[] = []

const actionHandlers: Record<string, Record<string, ActionHandler>> = {
	ScOrder: {
		// Reports `ctx.args`, not `ctx.data` — the way every FAB handler reads its payload.
		echoLink({ args }) {
			const first = (args as Array<{ data?: Record<string, unknown> }>)[0]
			return Promise.resolve({ seenCustomerId: first?.data?.customerId, seenTitle: first?.data?.title })
		},
	},
	ScPartyWithOrders: {
		echoOrders({ args }) {
			const first = (args as Array<{ data?: { orders?: Array<Record<string, unknown>> } }>)[0]
			return Promise.resolve({ seenOrderCustomerIds: first?.data?.orders?.map(order => order.customerId) })
		},
	},
	ScItem: {
		// Real SQL through the request's client, so it runs inside the test's rolled-back
		// transaction like every other write in this file.
		async recalculate({ pgClient, recordId, data, currentState }) {
			const suffix = typeof data.suffix === 'string' ? data.suffix : ''
			const { rows } = await pgClient.query<{ id: number; name: string; status: string }>({
				text: `UPDATE sc_item SET name = upper(name) || $2 WHERE id::text = $1 RETURNING id, name, status`,
				values: [String(recordId), suffix],
			})
			// `seenState` proves the guard's read is handed down rather than re-queried.
			return { ...rows[0], seenState: currentState }
		},
		// Returns nothing on purpose: the assertion is that the doctype's own transition still
		// applies when an effect is present. Because the return is empty, the result payload
		// cannot show that this ran — `publishCalls` is the oracle for that half.
		async publish({ pgClient, recordId }) {
			await pgClient.query({
				text: `UPDATE sc_item SET name = name || ' (published)' WHERE id::text = $1`,
				values: [String(recordId)],
			})
			publishCalls.push(String(recordId))
			return undefined
		},
		explode() {
			return Promise.reject(new Error('handler blew up'))
		},
		// Writes first, then fails. The write is the oracle for rollback: without a transaction
		// around the action it stays committed even though the action reports failure.
		async writeThenExplode({ pgClient, recordId }) {
			await pgClient.query({
				text: `UPDATE sc_item SET name = 'SHOULD NOT SURVIVE' WHERE id::text = $1`,
				values: [String(recordId)],
			})
			throw new Error('blew up after writing')
		},
	},
	// A save the way FAB's handlers write one: its own UPDATE, then `SELECT *` with the keys
	// camelCased, so a day comes back as whatever `pg` parsed it into.
	ScPeriodHandled: {
		async save({ pgClient, recordId, data }) {
			await pgClient.query({
				text: `UPDATE sc_period SET name = $2 WHERE id::text = $1`,
				values: [String(recordId), data.name],
			})
			const { rows } = await pgClient.query<Record<string, unknown>>({
				text: `SELECT * FROM sc_period WHERE id::text = $1`,
				values: [String(recordId)],
			})
			return Object.fromEntries(Object.entries(rows[0]).map(([column, value]) => [snakeToCamel(column), value]))
		},
	},
	// A save declared as a self-transition whose handler creates as well as updates. It marks the
	// name, so a row shows whether the handler wrote it or the adapter's own write did.
	ScItemHandled: {
		async save({ pgClient, recordId, data }) {
			handledSaveCalls.push(recordId == null ? '(new)' : String(recordId))
			const name = `${String(data.name)} (handled)`
			const { rows } =
				recordId == null
					? await pgClient.query<Record<string, unknown>>({
							text: `INSERT INTO sc_item (name) VALUES ($1) RETURNING id, name, status`,
							values: [name],
						})
					: await pgClient.query<Record<string, unknown>>({
							text: `UPDATE sc_item SET name = $2 WHERE id::text = $1 RETURNING id, name, status`,
							values: [String(recordId), name],
						})
			return rows[0]
		},
	},
	// Creates the row but replies without its key, so nothing can be read back.
	ScItemHandledKeyless: {
		async save({ pgClient, data }) {
			const { rows } = await pgClient.query<Record<string, unknown>>({
				text: `INSERT INTO sc_item (name) VALUES ($1) RETURNING name, status`,
				values: [String(data.name)],
			})
			return rows[0]
		},
	},
	ScSignal: {
		// Touches no record and needs no primary key.
		async ping({ pgClient }) {
			const { rows } = await pgClient.query<{ n: number }>({ text: `SELECT count(*)::int AS n FROM sc_item` })
			return { itemCount: rows[0]?.n }
		},
	},
}

// ---------------------------------------------------------------------------
// Per-suite setup
// ---------------------------------------------------------------------------

let pool: Pool
let schema: GraphQLSchema
let cappedSchema: GraphQLSchema
let cappedResolvedPreset: GraphileConfig.ResolvedPreset
let resolvedPreset: GraphileConfig.ResolvedPreset
let releasePgService: (() => void | PromiseLike<void>) | undefined

beforeAll(async () => {
	const databaseUrl = inject('testDatabaseUrl')

	loadDoctypesFromObject({
		ScItem: {
			name: 'ScItem',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
				{ kind: 'field', fieldname: 'status', component: 'ATextInput', label: 'Status' },
			],
			links: {
				tags: {
					target: 'ScTag',
					cardinality: 'noneOrMany' as const,
					backlink: 'item_id',
					fetch: { method: 'sync' as const },
				},
				notes: {
					target: 'ScNote',
					cardinality: 'noneOrMany' as const,
					backlink: 'item_id',
					fetch: { method: 'lazy' as const },
				},
			},
			workflow: {
				states: ['Draft', 'Active'],
				actions: {
					submit: { label: 'Submit', allowedStates: ['Draft'], nextState: 'Active' },
					// The self-transition: persists field data in place, and creates the record
					// when there is none. No `allowedStates` — a save is allowed from any state,
					// and a record being created is in none.
					save: { label: 'Save', selfTransition: true },
					// Stateless commands: no nextState, no selfTransition. Only a registered
					// `actionHandlers` entry can make one of these do anything.
					recalculate: { label: 'Recalculate', stateless: true, allowedStates: ['Draft'] },
					unwired: { label: 'Unwired', stateless: true },
					explode: { label: 'Explode', stateless: true },
					writeThenExplode: { label: 'Write Then Explode', stateless: true },
					// A transition that also carries an effect — the guard/effect split in one action.
					publish: { label: 'Publish', allowedStates: ['Draft'], nextState: 'Active' },
				},
			},
		},
		// Backed by sc_draft, whose single row has `status` NULL. `start` declares no
		// `allowedStates`, so it is allowed from any state — including none at all. That makes it
		// the control against a missing record, which must be refused despite the same absent guard.
		ScDraft: {
			name: 'ScDraft',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
				{ kind: 'field', fieldname: 'status', component: 'ATextInput', label: 'Status' },
			],
			workflow: {
				states: ['Draft', 'Active'],
				actions: {
					start: { label: 'Start', nextState: 'Active' },
				},
			},
		},
		// The primary key is declared INSIDE a fieldset. A fieldset is layout, not scope, so `code`
		// is a real column of sc_code and `columnBackedFields` already puts it in the SELECT — only
		// identity resolution stopped at the top level, and it neither honoured the declaration nor
		// refused it. Backed by sc_code, which is natural-keyed with no `id` column at all, so the
		// `id` fallback cannot mask which field was actually resolved.
		ScNestedKey: {
			name: 'ScNestedKey',
			fields: [
				{
					kind: 'fieldset',
					fieldname: 'identity_fieldset',
					component: 'AFieldset',
					schema: [
						{ kind: 'field', fieldname: 'code', component: 'ATextInput', primaryKey: true, label: 'Code' },
						{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
						{ kind: 'field', fieldname: 'status', component: 'ATextInput', label: 'Status' },
					],
				},
			],
		},
		// Declares no `primaryKey` but carries an `id` field, which is what a surrogate-keyed
		// doctype looks like — the shape `getRecordIdField`'s `id` fallback exists for. Backed by
		// sc_draft through the `tables` override so it can be read without a second table.
		ScSurrogate: {
			name: 'ScSurrogate',
			// The only fixture here with a slug, so it is what exercises the handler-registration
			// check's slug branch: `getMeta` matches a slug, but dispatch looks handlers up by name.
			slug: 'sc-surrogate',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
				{ kind: 'field', fieldname: 'status', component: 'ATextInput', label: 'Status' },
			],
		},
		// Declares `item_id` as its identity over sc_note, where two rows share item_id = 1. The
		// column is a plain FK with no unique constraint, which is what a mis-declared natural key
		// looks like in practice — nothing in the schema refuses it, and a lookup silently returns
		// whichever of the two rows came last.
		ScAmbiguous: {
			name: 'ScAmbiguous',
			fields: [
				{ kind: 'field', fieldname: 'item_id', component: 'ATextInput', primaryKey: true, label: 'Item ID' },
				{ kind: 'field', fieldname: 'body', component: 'ATextInput', label: 'Body' },
			],
		},
		// No `primaryKey`, no `id` field, and no `sc_signal` table exists. A record-less command
		// must reach its handler anyway: nothing about it consults a key or a row. It doubles as
		// the doctype whose identity genuinely cannot be resolved — see stonecropRecord below.
		ScSignal: {
			name: 'ScSignal',
			fields: [{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' }],
			workflow: {
				actions: {
					ping: { label: 'Ping', stateless: true },
				},
			},
		},
		ScTag: {
			name: 'ScTag',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
				{ kind: 'field', fieldname: 'item_id', component: 'ATextInput', label: 'Item ID' },
			],
		},
		ScNote: {
			name: 'ScNote',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'body', component: 'ATextInput', label: 'Body' },
				{ kind: 'field', fieldname: 'item_id', component: 'ATextInput', label: 'Item ID' },
			],
		},
		ScWidget: {
			name: 'ScWidget',
			fields: [
				{ fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{
					fieldname: 'basicInfo_fieldset',

					component: 'AFieldset',
					schema: [
						{ fieldname: 'itemName', component: 'ATextInput', label: 'Name' },
						{ fieldname: 'itemColor', component: 'ATextInput', label: 'Color' },
					],
				},
			],
		},
		ScPart: {
			name: 'ScPart',
			fields: [
				{ fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ fieldname: 'gadget_id', component: 'ATextInput', label: 'Gadget ID' },
				{ fieldname: 'partName', component: 'ATextInput', label: 'Part Name' },
			],
		},
		ScGadget: {
			name: 'ScGadget',
			fields: [
				{ fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{
					fieldname: 'info_fieldset',

					component: 'AFieldset',
					schema: [
						{ fieldname: 'gadgetName', component: 'ATextInput', label: 'Name' },
						// An expanding reverse relation (noneOrMany + backlink), not a forward FK:
						// there is no `parts` column on sc_gadget, so it must not reach the SELECT.
						{ fieldname: 'parts', component: 'ATable', doctype: 'ScPart' },
					],
				},
			],
			links: {
				parts: {
					target: 'ScPart',
					cardinality: 'noneOrMany' as const,
					backlink: 'gadget_id',
					fetch: { method: 'sync' as const },
				},
			},
		},
		// One-side link fixtures. Both map onto sc_tag (id, label, item_id -> sc_item.id), which
		// differ only in render mode — the axis the expansion loop has to respect.
		ScLinkExpand: {
			name: 'ScLinkExpand',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
				{ kind: 'field', fieldname: 'itemId', component: 'ATextInput', label: 'Item' },
			],
			links: {
				// `component: AForm` makes this expand, so `getColumnSelections` omits item_id from the
				// payload SELECT — and the expansion still has to find the value somewhere.
				itemId: {
					target: 'ScItem',
					cardinality: 'one' as const,
					component: 'AForm',
					fetch: { method: 'sync' as const },
				},
			},
			// Present so the write path can be pointed at an expanding link, whose read value is a
			// nested record while its column holds a scalar foreign key.
			workflow: { actions: { save: { label: 'Save', selfTransition: true } } },
		},
		// The same expanding link, declared by the field's own `doctype` rather than a `links` entry.
		ScLinkExpandByField: {
			name: 'ScLinkExpandByField',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
				{ kind: 'field', fieldname: 'itemId', component: 'AForm', doctype: 'ScItem', label: 'Item' },
			],
			workflow: { actions: { save: { label: 'Save', selfTransition: true } } },
		},
		ScLinkInline: {
			name: 'ScLinkInline',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
				// AFormLink is a picker: the field keeps its own id and must survive the read.
				{ kind: 'field', fieldname: 'itemId', component: 'AFormLink', label: 'Item' },
			],
			links: {
				itemId: { target: 'ScItem', cardinality: 'one' as const, fetch: { method: 'sync' as const } },
			},
		},
		// The declaration names its own `fieldname`, so the map key and the bound field differ —
		// the one shape where `link.fieldname ?? key` is not a tautology.
		ScLinkAliased: {
			name: 'ScLinkAliased',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
				{ kind: 'field', fieldname: 'itemId', component: 'ATextInput', label: 'Item' },
			],
			links: {
				item: {
					target: 'ScItem',
					cardinality: 'one' as const,
					component: 'AForm',
					fieldname: 'itemId',
					fetch: { method: 'sync' as const },
				},
			},
		},
		// No `fetch`, so a one-side link defaults to `lazy` — the only shape that can tell the two
		// forms of `includeNested` apart.
		ScLinkLazy: {
			name: 'ScLinkLazy',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
				{ kind: 'field', fieldname: 'itemId', component: 'ATextInput', label: 'Item' },
			],
			links: {
				itemId: { target: 'ScItem', cardinality: 'one' as const, component: 'AForm' },
			},
		},
		// Row-cap fixtures. Three doctypes over the one 64-child table, differing only in how the
		// link declares its fetch — which is the axis the cap used to key off by accident.
		ScBulkChild: {
			name: 'ScBulkChild',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
				{ kind: 'field', fieldname: 'bulk_id', component: 'ATextInput', label: 'Bulk ID' },
			],
		},
		// Declares no `fetch` at all. A many-side link defaults to `sync`, so this and ScBulkSync
		// below resolve to the same strategy and must read the same rows.
		ScBulk: {
			name: 'ScBulk',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
			],
			links: {
				children: { target: 'ScBulkChild', cardinality: 'noneOrMany' as const, backlink: 'bulk_id' },
			},
		},
		ScBulkSync: {
			name: 'ScBulkSync',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
			],
			links: {
				children: {
					target: 'ScBulkChild',
					cardinality: 'noneOrMany' as const,
					backlink: 'bulk_id',
					fetch: { method: 'sync' as const },
				},
			},
		},
		// An author-declared cap, under a key that differs from the field it binds — so what the
		// truncation report names is unambiguous rather than accidentally identical.
		ScBulkCapped: {
			name: 'ScBulkCapped',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
			],
			links: {
				kids: {
					target: 'ScBulkChild',
					cardinality: 'noneOrMany' as const,
					backlink: 'bulk_id',
					fieldname: 'children',
					fetch: { method: 'sync' as const, limit: 10 },
				},
			},
		},
		// Ordered-link fixtures over the one table whose ids run against its positions, differing only
		// in the order their link names.
		ScLinedLine: {
			name: 'ScLinedLine',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'position', component: 'ANumericInput', label: 'Position' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
				{ kind: 'field', fieldname: 'lined_id', component: 'ATextInput', label: 'Lined ID' },
			],
		},
		ScLined: {
			name: 'ScLined',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
			],
			links: {
				lines: {
					target: 'ScLinedLine',
					cardinality: 'noneOrMany' as const,
					backlink: 'lined_id',
					orderBy: { fieldname: 'position' },
				},
			},
		},
		ScLinedDescending: {
			name: 'ScLinedDescending',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
			],
			links: {
				lines: {
					target: 'ScLinedLine',
					cardinality: 'noneOrMany' as const,
					backlink: 'lined_id',
					orderBy: { fieldname: 'position', direction: 'desc' as const },
				},
			},
		},
		ScLinedUnordered: {
			name: 'ScLinedUnordered',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
			],
			links: {
				lines: { target: 'ScLinedLine', cardinality: 'noneOrMany' as const, backlink: 'lined_id' },
			},
		},
		ScLinedCapped: {
			name: 'ScLinedCapped',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
			],
			links: {
				lines: {
					target: 'ScLinedLine',
					cardinality: 'noneOrMany' as const,
					backlink: 'lined_id',
					orderBy: { fieldname: 'position' },
					fetch: { method: 'sync' as const, limit: 2 },
				},
			},
		},
		// Lines sharing one position, the first of them last in the heap: only the identity tie-break
		// reads them in id order.
		ScTiedLine: {
			name: 'ScTiedLine',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'position', component: 'ANumericInput', label: 'Position' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
				{ kind: 'field', fieldname: 'lined_id', component: 'ATextInput', label: 'Lined ID' },
			],
		},
		ScLinedTied: {
			name: 'ScLinedTied',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
			],
			links: {
				lines: {
					target: 'ScTiedLine',
					cardinality: 'noneOrMany' as const,
					backlink: 'lined_id',
					orderBy: { fieldname: 'position' },
				},
			},
		},
		ScRanked: {
			name: 'ScRanked',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'rank', component: 'ATextInput', label: 'Rank' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
			],
		},
		// The lines with a computed field, which has no column to sort by.
		ScLinedLineShown: {
			name: 'ScLinedLineShown',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'position', component: 'ANumericInput', label: 'Position' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
				{ kind: 'field', fieldname: 'shown', component: 'ATextInput', computed: true, label: 'Shown' },
			],
		},
		ScProduct: {
			name: 'ScProduct',
			fields: [
				{ fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{
					fieldname: 'info_fieldset',

					component: 'AFieldset',
					schema: [
						{ fieldname: 'productName', component: 'ATextInput', label: 'Name' },
						{ fieldname: 'price', component: 'ANumericInput', label: 'Price' },
						{ fieldname: 'priceDisplay', component: 'ATextInput', computed: true, label: 'Formatted Price' },
					],
				},
			],
		},
		ScParty: {
			name: 'ScParty',
			slug: 'sc-party',
			displayField: 'partyName',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'partyName', component: 'ATextInput', label: 'Party Name' },
			],
		},
		ScOrder: {
			name: 'ScOrder',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{
					kind: 'field',
					fieldname: 'customerId',
					component: 'AFormLink',
					doctype: 'sc-party',
					label: 'Customer',
				},
				{ kind: 'field', fieldname: 'title', component: 'ATextInput', label: 'Title' },
			],
			// Present so the read shape and the write shape can be compared on one doctype that
			// carries an inline link. `echoLink` is a stateless command, so it reaches its handler
			// without writing — the only way to see what the envelope handed the handler.
			workflow: {
				actions: { save: { label: 'Save', selfTransition: true }, echoLink: { label: 'Echo Link' } },
			},
		},
		// Temporal fixtures. A period is named by the day it starts, so a link to one displays a date.
		ScPeriod: {
			name: 'ScPeriod',
			displayField: 'startsOn',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
				{ kind: 'field', fieldname: 'startsOn', component: 'ADate', label: 'Starts On' },
				{ kind: 'field', fieldname: 'openedAt', component: 'ADateTime', label: 'Opened At' },
			],
			workflow: { actions: { save: { label: 'Save', selfTransition: true } } },
		},
		// sc_period saved by a registered handler, as every FAB save is: no `selfTransition`.
		ScPeriodHandled: {
			name: 'ScPeriodHandled',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
				{ kind: 'field', fieldname: 'startsOn', component: 'ADate', label: 'Starts On' },
			],
			workflow: { actions: { save: { label: 'Save', stateless: true } } },
		},
		// sc_item saved by a registered handler on a Save declared as a self-transition limited to a state.
		ScItemHandled: {
			name: 'ScItemHandled',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
				{ kind: 'field', fieldname: 'status', component: 'ATextInput', label: 'Status' },
			],
			workflow: {
				states: ['Draft', 'Active'],
				actions: { save: { label: 'Save', selfTransition: true, allowedStates: ['Draft'] } },
			},
		},
		// sc_item read without its key: no field declares `primaryKey` and none is named `id`.
		ScItemUnkeyed: {
			name: 'ScItemUnkeyed',
			fields: [
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
				{ kind: 'field', fieldname: 'status', component: 'ATextInput', label: 'Status' },
			],
			workflow: { actions: { save: { label: 'Save', selfTransition: true } } },
		},
		// sc_item keyed by a field that is also a link, so a written record's key comes back enriched.
		ScItemLinkKeyed: {
			name: 'ScItemLinkKeyed',
			fields: [
				{
					kind: 'field',
					fieldname: 'id',
					component: 'AFormLink',
					doctype: 'ScPeriod',
					primaryKey: true,
					label: 'ID',
				},
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
				{ kind: 'field', fieldname: 'status', component: 'ATextInput', label: 'Status' },
			],
			workflow: { actions: { save: { label: 'Save', selfTransition: true } } },
		},
		ScItemHandledKeyless: {
			name: 'ScItemHandledKeyless',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
				{ kind: 'field', fieldname: 'status', component: 'ATextInput', label: 'Status' },
			],
			workflow: { actions: { save: { label: 'Save', selfTransition: true } } },
		},
		// Reads sc_period's list of zone-free timestamps, which no other period fixture declares.
		ScPeriodReviews: {
			name: 'ScPeriodReviews',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'reviewedAt', component: 'ATextInput', label: 'Reviewed At' },
			],
		},
		ScRun: {
			name: 'ScRun',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
				{ kind: 'field', fieldname: 'took', component: 'ADuration', label: 'Took' },
				{ kind: 'field', fieldname: 'laps', component: 'ATextInput', label: 'Laps' },
			],
			workflow: { actions: { save: { label: 'Save', selfTransition: true } } },
		},
		ScShape: {
			name: 'ScShape',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'label', component: 'ATextInput', label: 'Label' },
				{ kind: 'field', fieldname: 'settings', component: 'ATextInput', label: 'Settings' },
				{ kind: 'field', fieldname: 'raw', component: 'ATextInput', label: 'Raw' },
				{ kind: 'field', fieldname: 'events', component: 'ATextInput', label: 'Events' },
				{ kind: 'field', fieldname: 'tags', component: 'ATextInput', label: 'Tags' },
				{ kind: 'field', fieldname: 'seenAt', component: 'ATextInput', label: 'Seen At' },
				{ kind: 'field', fieldname: 'took', component: 'ADuration', label: 'Took' },
				{ kind: 'field', fieldname: 'laps', component: 'ATextInput', label: 'Laps' },
				{ kind: 'field', fieldname: 'ruler', component: 'ATextInput', label: 'Ruler' },
				{ kind: 'field', fieldname: 'span', component: 'ATextInput', label: 'Span' },
				{ kind: 'field', fieldname: 'validDuring', component: 'ATextInput', label: 'Valid During' },
				{ kind: 'field', fieldname: 'season', component: 'ATextInput', label: 'Season' },
				{ kind: 'field', fieldname: 'pair', component: 'ATextInput', label: 'Pair' },
				{ kind: 'field', fieldname: 'pairs', component: 'ATextInput', label: 'Pairs' },
				{ kind: 'field', fieldname: 'windows', component: 'ATextInput', label: 'Windows' },
				{ kind: 'field', fieldname: 'blob', component: 'ATextInput', label: 'Blob' },
				{ kind: 'field', fieldname: 'ratio', component: 'ANumericInput', label: 'Ratio' },
			],
			workflow: { actions: { save: { label: 'Save', selfTransition: true } } },
		},
		ScLine: {
			name: 'ScLine',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'lineNo', component: 'ANumericInput', label: 'Line No' },
				{ kind: 'field', fieldname: 'quantity', component: 'ANumericInput', label: 'Quantity' },
				{ kind: 'field', fieldname: 'rate', component: 'ANumericInput', label: 'Rate' },
				{ kind: 'field', fieldname: 'amount', component: 'ANumericInput', label: 'Amount' },
			],
			workflow: { actions: { save: { label: 'Save', selfTransition: true } } },
		},
		ScPeriodEntry: {
			name: 'ScPeriodEntry',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'periodId', component: 'AFormLink', doctype: 'ScPeriod', label: 'Period' },
				{ kind: 'field', fieldname: 'bookedOn', component: 'ADate', label: 'Booked On' },
			],
		},
		ScPeriodWithEntries: {
			name: 'ScPeriodWithEntries',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'startsOn', component: 'ADate', label: 'Starts On' },
			],
			links: {
				entries: {
					target: 'ScPeriodEntry',
					cardinality: 'noneOrMany' as const,
					backlink: 'periodId',
					fetch: { method: 'sync' as const },
				},
			},
		},
		ScPeriodEntryWithPeriod: {
			name: 'ScPeriodEntryWithPeriod',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'periodId', component: 'ATextInput', label: 'Period' },
			],
			links: {
				periodId: {
					target: 'ScPeriod',
					cardinality: 'one' as const,
					component: 'AForm',
					fetch: { method: 'sync' as const },
				},
			},
		},
		// Reads sc_party, expanding its orders. The expanded ScOrder rows carry `customerId`,
		// an inline link — so a nested record is a place enrichment has to reach as well.
		ScPartyWithOrders: {
			name: 'ScPartyWithOrders',
			displayField: 'partyName',
			fields: [
				{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
				{ kind: 'field', fieldname: 'partyName', component: 'ATextInput', label: 'Party Name' },
			],
			links: {
				orders: {
					target: 'ScOrder',
					cardinality: 'noneOrMany' as const,
					backlink: 'customerId',
					component: 'ATable',
					fetch: { method: 'sync' as const },
				},
			},
			// `echoOrders` is a stateless command, so it shows what the envelope handed the handler
			// for the rows of a relation.
			workflow: { actions: { echoOrders: { label: 'Echo Orders' } } },
		},
	})

	pool = new Pool({ connectionString: databaseUrl, max: 1 })

	const pgService = makePgService({ connectionString: databaseUrl })
	releasePgService = pgService.release
	const result = await makeSchema({
		extends: [PostGraphileAmberPreset],
		// Handlers are inert for every action that does not name one, so the transition suites
		// above and below are unaffected by their presence.
		plugins: [
			createStonecropPlugin({
				actionHandlers,
				tables: {
					ScSurrogate: 'sc_draft',
					ScNestedKey: 'sc_code',
					ScAmbiguous: 'sc_note',
					ScLinkExpand: 'sc_tag',
					ScLinkExpandByField: 'sc_tag',
					ScLinkInline: 'sc_tag',
					ScLinkAliased: 'sc_tag',
					ScLinkLazy: 'sc_tag',
					ScBulkSync: 'sc_bulk',
					ScBulkCapped: 'sc_bulk',
					ScLinedDescending: 'sc_lined',
					ScLinedUnordered: 'sc_lined',
					ScLinedCapped: 'sc_lined',
					ScLinedUnknownField: 'sc_lined',
					ScLinedTied: 'sc_lined',
					ScLinedLineShown: 'sc_lined_line',
					ScPartyWithOrders: 'sc_party',
					ScPeriodWithEntries: 'sc_period',
					ScPeriodReviews: 'sc_period',
					ScPeriodHandled: 'sc_period',
					ScItemHandled: 'sc_item',
					ScItemHandledKeyless: 'sc_item',
					ScItemUnkeyed: 'sc_item',
					ScItemLinkKeyed: 'sc_item',
					ScPeriodEntryWithPeriod: 'sc_period_entry',
				},
			}),
		],
		pgServices: [pgService],
	})
	schema = result.schema
	resolvedPreset = result.resolvedPreset

	// A second schema whose only difference is a deliberately tiny default row cap. Building it
	// here rather than in its own file keeps the single PGlite instance this file already owns.
	const cappedResult = await makeSchema({
		extends: [PostGraphileAmberPreset],
		plugins: [createStonecropPlugin({ actionHandlers, defaultRecordLimit: 1 })],
		pgServices: [pgService],
	})
	cappedSchema = cappedResult.schema
	cappedResolvedPreset = cappedResult.resolvedPreset
}, 60_000)

afterAll(async () => {
	clearRegistry()
	await pool?.end()
	await releasePgService?.()
})

// ---------------------------------------------------------------------------
// Helper: run a GraphQL query inside a rolled-back transaction
// ---------------------------------------------------------------------------

/**
 * Run several documents against ONE connection inside a single rolled-back transaction, so a
 * later read can observe what an earlier mutation wrote. `runQuery` opens and discards its own
 * transaction per call, which makes a write invisible to the next call by construction.
 */
/**
 * Like `runSequence`, but also records every SQL statement the middleware issues on the
 * connection. PGlite is single-connection, so a genuine two-transaction lock test would block
 * forever rather than fail; reading the statements the dispatcher emits is the strongest oracle
 * available here for transaction and locking behaviour.
 */
async function runSequenceCapturingSql(
	queries: string[]
): Promise<{ results: Record<string, unknown>[]; sql: string[] }> {
	const sql: string[] = []
	const client: PoolClient = await pool.connect()
	const originalQuery = client.query.bind(client)
	;(client as any).query = (config: any, ...rest: any[]) => {
		sql.push(typeof config === 'string' ? config : String(config?.text ?? ''))
		return (originalQuery as any)(config, ...rest)
	}
	await client.query('BEGIN')
	const results: Record<string, unknown>[] = []
	try {
		const withPgClient = makeWithPgClientViaPgClientAlreadyInTransaction(client, true)
		for (const query of queries) {
			// oxlint-disable-next-line eslint/no-await-in-loop -- one pooled client in one transaction; concurrent queries are impossible
			const args = await hookArgs({
				schema,
				document: parse(query),
				variableValues: {},
				contextValue: Object.create(null) as Record<string, unknown>,
				resolvedPreset,
				requestContext: {},
			})
			args.contextValue.withPgClient = withPgClient
			// oxlint-disable-next-line eslint/no-await-in-loop -- the assertions read the captured SQL in order
			results.push((await execute(args)) as Record<string, unknown>)
		}
	} finally {
		// A connection whose ROLLBACK failed is in an unknown state, so it is discarded, not pooled.
		// One release either way: pg-pool throws on a second, which would hide the first failure.
		let discardReason: Error | undefined
		try {
			await client.query('ROLLBACK')
		} catch {
			discardReason = new Error('rollback failed')
		}
		client.release(discardReason)
	}
	return { results, sql }
}

async function runSequence(queries: string[]): Promise<Record<string, unknown>[]> {
	const client: PoolClient = await pool.connect()
	await client.query('BEGIN')
	const results: Record<string, unknown>[] = []
	try {
		const withPgClient = makeWithPgClientViaPgClientAlreadyInTransaction(client, true)
		for (const query of queries) {
			// oxlint-disable-next-line eslint/no-await-in-loop -- one pooled client in one transaction; concurrent queries are impossible
			const args = await hookArgs({
				schema,
				document: parse(query),
				variableValues: {},
				contextValue: Object.create(null) as Record<string, unknown>,
				resolvedPreset,
				requestContext: {},
			})
			args.contextValue.withPgClient = withPgClient
			// oxlint-disable-next-line eslint/no-await-in-loop -- the assertions read the captured SQL in order
			results.push((await execute(args)) as Record<string, unknown>)
		}
	} finally {
		// A connection whose ROLLBACK failed is in an unknown state, so it is discarded, not pooled.
		// One release either way: pg-pool throws on a second, which would hide the first failure.
		let discardReason: Error | undefined
		try {
			await client.query('ROLLBACK')
		} catch {
			discardReason = new Error('rollback failed')
		}
		client.release(discardReason)
	}
	return results
}

/**
 * Like `runSequence`, with the connection's time zone set first and, optionally, one SQL read on the
 * same connection after the documents. A zone-free column converts through that setting, so a test
 * of the conversion needs a database zone unlike both UTC and the reader's.
 */
async function runSequenceInDatabaseZone(
	databaseZone: string,
	queries: string[],
	sqlAfter?: string
): Promise<{ results: Record<string, unknown>[]; rows: Record<string, unknown>[] }> {
	const client: PoolClient = await pool.connect()
	await client.query('BEGIN')
	// Transaction-local, so the pooled connection goes back in its own zone.
	await client.query(`SELECT set_config('TimeZone', $1, true)`, [databaseZone])
	const results: Record<string, unknown>[] = []
	try {
		const withPgClient = makeWithPgClientViaPgClientAlreadyInTransaction(client, true)
		for (const query of queries) {
			// oxlint-disable-next-line eslint/no-await-in-loop -- one pooled client in one transaction; concurrent queries are impossible
			const args = await hookArgs({
				schema,
				document: parse(query),
				variableValues: {},
				contextValue: Object.create(null) as Record<string, unknown>,
				resolvedPreset,
				requestContext: {},
			})
			args.contextValue.withPgClient = withPgClient
			// oxlint-disable-next-line eslint/no-await-in-loop -- the SQL read after these must see every write
			results.push((await execute(args)) as Record<string, unknown>)
		}
		const { rows } = sqlAfter ? await client.query(sqlAfter) : { rows: [] }
		return { results, rows }
	} finally {
		// A connection whose ROLLBACK failed is in an unknown state, so it is discarded, not pooled.
		// One release either way: pg-pool throws on a second, which would hide the first failure.
		let discardReason: Error | undefined
		try {
			await client.query('ROLLBACK')
		} catch {
			discardReason = new Error('rollback failed')
		}
		client.release(discardReason)
	}
}

async function runQuery(
	query: string,
	variables?: Record<string, unknown>,
	against?: { schema: GraphQLSchema; resolvedPreset: GraphileConfig.ResolvedPreset }
): Promise<Record<string, unknown>> {
	const client: PoolClient = await pool.connect()
	await client.query('BEGIN')
	let queryResult: Record<string, unknown> = {}
	try {
		const withPgClient = makeWithPgClientViaPgClientAlreadyInTransaction(client, true)
		const args = await hookArgs({
			schema: against?.schema ?? schema,
			document: parse(query),
			variableValues: variables ?? {},
			contextValue: Object.create(null) as Record<string, unknown>,
			resolvedPreset: against?.resolvedPreset ?? resolvedPreset,
			requestContext: {},
		})
		// Override the pool-based withPgClient with our in-transaction version so all
		// SQL runs inside one rollback-able transaction.
		args.contextValue.withPgClient = withPgClient
		queryResult = (await execute(args)) as Record<string, unknown>
	} finally {
		// A connection whose ROLLBACK failed is in an unknown state, so it is discarded, not pooled,
		// and the already-fetched result is still returned. One release either way: pg-pool throws
		// on a second, which would lose that result.
		let discardReason: Error | undefined
		try {
			await client.query('ROLLBACK')
		} catch {
			discardReason = new Error('rollback failed')
		}
		client.release(discardReason)
	}
	return queryResult
}

// ===========================================================================
// stonecropRecord
// ===========================================================================

describe('stonecropRecord', { tags: ['integration', 'graphql'] }, () => {
	it('fetches a record by id', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScItem", id: "1") { doctype data } }`)
		const record = (result as any).data?.stonecropRecord
		expect(record?.doctype).toBe('ScItem')
		expect(record?.data?.name).toBe('Alpha')
	})

	it('returns null data for a missing id', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScItem", id: "9999") { doctype data } }`)
		const record = (result as any).data?.stonecropRecord
		expect(record?.data).toBeNull()
	})

	// The key is compared by its own type so its index is used; an id that type cannot hold is not
	// one any row has, so it is a miss, not a failed query.
	it.each(['abc', '', '1.5'])('returns null data for an id the key column cannot hold (%j)', async id => {
		const result = await runQuery(
			`query { stonecropRecord(doctype: "ScItem", id: ${JSON.stringify(id)}) { doctype data } }`
		)
		expect((result as any).errors).toBeUndefined()
		expect((result as any).data?.stonecropRecord?.data).toBeNull()
	})

	// `01` converts to the key 1, but the server serves record 1 as `1`. Read, save and submit must
	// agree that `01` names no record: a read that misses while a write lands would save or move a
	// record the client was just told does not exist.
	it('treats an id spelled differently from how the server serves it as missing, on read and on write', async () => {
		const [read, save, submit, after] = await runSequence([
			`query { stonecropRecord(doctype: "ScItem", id: "01") { data } }`,
			`mutation { stonecropAction(doctype: "ScItem", action: "save", args: [{ id: "01", data: { name: "Renamed" } }]) { success error } }`,
			`mutation { stonecropAction(doctype: "ScItem", action: "submit", args: [{ id: "01" }]) { success error record } }`,
			`query { stonecropRecord(doctype: "ScItem", id: "1") { data } }`,
		])
		expect((read as any).data?.stonecropRecord?.data).toBeNull()

		const saved = (save as any).data?.stonecropAction
		expect(saved?.success).toBe(false)
		expect(saved?.error).toBe('Save failed: record 01 no longer exists.')

		const submitted = (submit as any).data?.stonecropAction
		expect(submitted?.success).toBe(false)
		expect(submitted?.error).toContain('does not exist')

		// The oracle that matters: record 1 is neither renamed nor moved out of Draft.
		const record = (after as any).data?.stonecropRecord?.data
		expect(record?.name).toBe('Alpha')
		expect(record?.status).toBe('Draft')
	})

	// The tests above pass whether the key is compared by its type or as text; only the plan tells
	// them apart. `"id"::text = $1` cannot be answered from the primary key's index, so with
	// sequential scans priced out the planner still has to scan the table, and the plan says so.
	it('finds a row by its id through the key index, on read, save and submit', async () => {
		const { sql } = await runSequenceCapturingSql([
			`query { stonecropRecord(doctype: "ScItem", id: "1") { data } }`,
			`mutation { stonecropAction(doctype: "ScItem", action: "save", args: [{ id: "1", data: { name: "Renamed" } }]) { success } }`,
			`mutation { stonecropAction(doctype: "ScItem", action: "submit", args: [{ id: "1" }]) { success } }`,
		])
		const byId = sql.filter(text => text.includes('WHERE "id"'))
		expect(byId.length).toBeGreaterThan(0)

		const client = await pool.connect()
		try {
			await client.query('BEGIN')
			await client.query('SET LOCAL enable_seqscan = off')
			for (const text of byId) {
				// oxlint-disable-next-line eslint/no-await-in-loop -- one pooled client; each plan is read in turn
				const { rows } = await client.query<{ 'QUERY PLAN': string }>(`EXPLAIN (GENERIC_PLAN) ${text}`)
				const plan = rows.map(row => row['QUERY PLAN']).join('\n')
				expect(plan, text).not.toContain('Seq Scan')
			}
		} finally {
			await client.query('ROLLBACK')
			client.release()
		}
	})

	it('includes sync-linked records when strategy is sync', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScItem", id: "1") { data } }`)
		const data = (result as any).data?.stonecropRecord?.data
		expect(Array.isArray(data?.tags)).toBe(true)
		expect(data.tags.length).toBe(2)
		expect(data.tags[0].label).toBe('urgent')
	})

	it('returns unknownLinks for requested links not in doctype', async () => {
		const result = await runQuery(
			`query { stonecropRecord(doctype: "ScItem", id: "1", options: { includeNested: ["missing"] }) { data unknownLinks } }`
		)
		const record = (result as any).data?.stonecropRecord
		expect(record?.unknownLinks).toContain('missing')
	})

	// A doctype that declares no `primaryKey` used to be unfetchable here: the adapter resolved the
	// key field with no `id` fallback and answered `data: null`, while the client resolved the same
	// doctype's identity to `id` and keyed records by it. Both sides silent, and disagreeing.
	it('fetches a record from a doctype that declares no primaryKey, via the id fallback', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScSurrogate", id: "1") { doctype data } }`)
		const record = (result as any).data?.stonecropRecord
		expect(record?.doctype).toBe('ScSurrogate')
		expect(record?.data?.name).toBe('Stateless Row')
	})

	// The identity declaration sits inside a fieldset. `getRecordIdField` resolves it there, but the
	// adapter then looked that name up among top-level fields only, found nothing, and could not
	// resolve an identity at all — the two halves of one question disagreeing, which is the failure
	// keeping a single definition is meant to prevent.
	it('fetches a record whose primaryKey is declared inside a fieldset', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScNestedKey", id: "ALPHA") { doctype data } }`)
		const record = (result as any).data?.stonecropRecord
		expect(record?.doctype).toBe('ScNestedKey')
		expect(record?.data?.name).toBe('Alpha Region')
		expect(record?.data?.code).toBe('ALPHA')
	})

	// A declared key the database does not enforce as unique used to return an arbitrary row —
	// `rowByPk` keeps whichever of the matching rows came last, with nothing to say a choice was
	// made. Two rows of sc_note share item_id = 1, so this is that case exactly.
	it('refuses to answer when the declared identity matches more than one row', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScAmbiguous", id: "1") { doctype data } }`)
		expect((result as any).data?.stonecropRecord).toBeNull()
		const message = String((result as any).errors?.[0]?.message ?? '')
		expect(message).toContain('ScAmbiguous')
		expect(message).toContain('item_id')
		expect(message).toContain('not unique')
	})

	// The control for the case above: a genuinely unique declared key must not trip the check, and
	// an id matching exactly one row still resolves normally.
	it('answers normally when the declared identity matches one row', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScAmbiguous", id: "2") { doctype data } }`)
		expect((result as any).errors).toBeUndefined()
		expect((result as any).data?.stonecropRecord?.data?.body).toBe('Third note')
	})

	// The fallback is not unconditional: with neither a declared key nor an `id` field there is no
	// column to match against, and answering `data: null` would report a misconfigured doctype as
	// an absent record. The error has to name the doctype and both repairs.
	it('errors, rather than reporting not-found, when no identity field can be resolved', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScSignal", id: "1") { doctype data } }`)
		expect((result as any).data?.stonecropRecord).toBeNull()
		const message = String((result as any).errors?.[0]?.message ?? '')
		expect(message).toContain('ScSignal')
		expect(message).toContain('primaryKey')
		expect(message).toContain('`id`')
	})
})

// ===========================================================================
// stonecropRecords
// ===========================================================================

describe('stonecropRecords', { tags: ['integration', 'graphql'] }, () => {
	it('returns all records when no filters given', async () => {
		const result = await runQuery(`query { stonecropRecords(doctype: "ScItem") { hasMore data } }`)
		const records = (result as any).data?.stonecropRecords
		expect(records?.data.length).toBe(3)
		expect(records?.hasMore).toBe(false)
	})

	it('filters by a field value', async () => {
		const result = await runQuery(
			`query { stonecropRecords(doctype: "ScItem", filters: { status: "Active" }) { hasMore data } }`
		)
		const records = (result as any).data?.stonecropRecords
		expect(records?.data.length).toBe(1)
		expect(records?.data[0].name).toBe('Beta')
		expect(records?.hasMore).toBe(false)
	})

	// A limited read is a page, and a page is only meaningful against a fixed order. `stonecropRecords`
	// emits ORDER BY only when the caller passes `orderBy`, and ATable's pagination footer — with
	// Desktop's list fetcher behind it — passes none. Two pages over an unordered result set are two
	// independent scans of heap order, and an UPDATE between them moves that row to the heap tail:
	// the row it displaced is never shown to the user, and nothing in the payload says so.
	//
	// Asserted on the statement rather than by paging twice and diffing the rows: whether the heap
	// actually shifts depends on page fill, so a behavioural test would pass by luck on a small
	// fixture while the guarantee stayed missing.
	it('orders a limited read, so two pages cannot skip or repeat a row', async () => {
		const { sql } = await runSequenceCapturingSql([
			`query { stonecropRecords(doctype: "ScItem", limit: 2, offset: 0) { data } }`,
		])
		const listQuery = sql.find(text => text.includes('FROM "sc_item"') && text.includes('LIMIT'))
		expect(listQuery).toBeDefined()
		expect(listQuery).toContain('ORDER BY')
	})

	it('respects limit and offset, and reports that more remain', async () => {
		const result = await runQuery(`query { stonecropRecords(doctype: "ScItem", limit: 1, offset: 1) { hasMore data } }`)
		const records = (result as any).data?.stonecropRecords
		expect(records?.data.length).toBe(1)
		// 3 rows, skip 1, take 1 — so one remains behind this page and the extra probe row finds it.
		expect(records?.hasMore).toBe(true)
	})

	it('withholds the total unless the query asks for it', async () => {
		// The count is a second query and a full scan on Postgres. It used to run on every list
		// read and be discarded by the client, which paid for it on the wire and dropped it.
		const withoutTotal = await runQuery(`query { stonecropRecords(doctype: "ScItem", limit: 1) { count data } }`)
		expect((withoutTotal as any).data?.stonecropRecords?.count).toBeNull()

		const withTotal = await runQuery(
			`query { stonecropRecords(doctype: "ScItem", limit: 1, includeTotal: true) { count data } }`
		)
		const records = (withTotal as any).data?.stonecropRecords
		// The total is of the whole filtered set, not of the page.
		expect(records?.data.length).toBe(1)
		expect(records?.count).toBe(3)
	})

	it('counts the filtered set, not the table, when a total is requested', async () => {
		const result = await runQuery(
			`query { stonecropRecords(doctype: "ScItem", filters: { status: "Active" }, includeTotal: true) { count data } }`
		)
		expect((result as any).data?.stonecropRecords?.count).toBe(1)
	})

	it('caps an unqualified list at the configured default and says the list is partial', async () => {
		// Omitting `limit` used to emit no LIMIT at all, so an unqualified list query returned the
		// whole table. The only guard against that lived in the scaffold's fetch helper — the wrong
		// layer, and absent from any host that wrote its own.
		const capped = await runQuery(`query { stonecropRecords(doctype: "ScItem") { hasMore data } }`, undefined, {
			schema: cappedSchema,
			resolvedPreset: cappedResolvedPreset,
		})
		const cappedRecords = (capped as any).data?.stonecropRecords
		expect(cappedRecords?.data.length).toBe(1)

		// The uncapped schema is the control: same query, same data, no truncation. Without it a
		// broken query returning one row would read as a working cap.
		const full = await runQuery(`query { stonecropRecords(doctype: "ScItem") { hasMore data } }`)
		const fullRecords = (full as any).data?.stonecropRecords
		expect(fullRecords?.data.length).toBeGreaterThan(1)

		// The pair is the whole point: a capped page and a complete one must not look alike.
		// Asserting both directions is what makes this fail if hasMore were hardcoded either way.
		expect(cappedRecords?.hasMore).toBe(true)
		expect(fullRecords?.hasMore).toBe(false)
	})

	it('lets an explicit limit override the default cap', async () => {
		const result = await runQuery(`query { stonecropRecords(doctype: "ScItem", limit: 2) { data } }`, undefined, {
			schema: cappedSchema,
			resolvedPreset: cappedResolvedPreset,
		})
		expect((result as any).data?.stonecropRecords?.data.length).toBe(2)
	})

	it('orders results by a column', async () => {
		const result = await runQuery(`query { stonecropRecords(doctype: "ScItem", orderBy: "name_DESC") { data } }`)
		const data = (result as any).data?.stonecropRecords?.data
		expect(data[0].name).toBe('Gamma')
	})

	// `position` is both a fieldname and a column, and the select returns it as text under that name.
	// An unqualified ORDER BY resolved to that text, so 10 sorted before 9.
	it('orders a number field by its value, not its text', async () => {
		const result = await runQuery(
			`query { stonecropRecords(doctype: "ScLinedLine", orderBy: "position_ASC") { data } }`
		)
		const labels = (result as any).data?.stonecropRecords?.data.map((line: any) => line.label)
		expect(labels).toEqual(['first', 'second', 'third'])
	})

	// The identity breaks ties and orders an unordered page; it is compared as a number too.
	it('pages by identity as a number', async () => {
		const result = await runQuery(`query { stonecropRecords(doctype: "ScBulkChild", limit: 10) { data } }`)
		const labels = (result as any).data?.stonecropRecords?.data.map((child: any) => child.label)
		expect(labels).toEqual(Array.from({ length: 10 }, (_, i) => `child ${i + 1}`))
	})

	// The fixture's tied lines sit in the heap as second, third, first.
	it('breaks ties in the named order by identity', async () => {
		const result = await runQuery(`query { stonecropRecords(doctype: "ScTiedLine", orderBy: "position_ASC") { data } }`)
		const labels = (result as any).data?.stonecropRecords?.data.map((line: any) => line.label)
		expect(labels).toEqual(['first', 'second', 'third'])
	})

	const listLabels = async (doctype: string, orderBy: string) => {
		const result = await runQuery(`query { stonecropRecords(doctype: "${doctype}", orderBy: "${orderBy}") { data } }`)
		return {
			labels: ((result as any).data?.stonecropRecords?.data ?? []).map((row: any) => row.label),
			error: String((result as any).errors?.[0]?.message ?? ''),
		}
	}

	// Declared order is low, high, medium; as text it would be high, low, medium.
	it('orders an enum field in its declared order', async () => {
		expect((await listLabels('ScRanked', 'rank_ASC')).labels).toEqual(['low', 'high', 'medium'])
	})

	// The field is everything before the last underscore. The three lines share a parent, so identity
	// breaks the tie, ascending under a descending order.
	it('reads a field whose name holds underscores', async () => {
		const { labels, error } = await listLabels('ScLinedLine', 'lined_id_DESC')
		expect(error).toBe('')
		expect(labels).toEqual(['third', 'first', 'second'])
	})

	it('refuses a direction other than ASC or DESC', async () => {
		const { labels, error } = await listLabels('ScLinedLine', 'position_UP')
		expect(labels).toEqual([])
		expect(error).toContain('Invalid orderBy direction')
	})

	// The field name becomes SQL, so only a declared field may reach it.
	it('refuses a field the doctype does not declare, whatever it holds', async () => {
		const { labels, error } = await listLabels('ScLinedLine', 'position\\" DESC; SELECT 1 --_ASC')
		expect(labels).toEqual([])
		expect(error).toContain('Unknown orderBy field')
	})

	// A computed field has no column, so it is refused by name before the query reaches Postgres.
	it('refuses an order by a computed field', async () => {
		const result = await runQuery(
			`query { stonecropRecords(doctype: "ScLinedLineShown", orderBy: "shown_ASC") { data } }`
		)
		const message = String((result as any).errors?.[0]?.message ?? '')
		expect(message).toContain('Unknown orderBy field: "shown"')
		expect(message).not.toContain('does not exist')
	})
})

// ===========================================================================
// Lazy link retrieval
// ===========================================================================

describe('lazy link retrieval via stonecropRecords', { tags: ['integration', 'graphql'] }, () => {
	it('does not include lazy links in stonecropRecord by default', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScItem", id: "1") { data } }`)
		const data = (result as any).data?.stonecropRecord?.data
		// 'notes' is declared lazy; it should not be present in the default fetch
		expect(data).not.toHaveProperty('notes')
	})

	it('retrieves lazy-linked records via stonecropRecords with backlink filter', async () => {
		// Simulate a client-side lazy load: fetch notes for item 1 via backlink filter
		const result = await runQuery(
			`query { stonecropRecords(doctype: "ScNote", filters: { item_id: "1" }, includeTotal: true) { count data } }`
		)
		const records = (result as any).data?.stonecropRecords
		expect(records?.count).toBe(2)
		expect(records?.data.length).toBe(2)
		expect(records?.data.map((n: any) => n.body).toSorted()).toEqual(['First note', 'Second note'])
	})

	it('lazy link data matches what sync-fetch would have merged', async () => {
		// Fetch item 1 with explicit includeNested to force notes inclusion
		const syncResult = await runQuery(
			`query { stonecropRecord(doctype: "ScItem", id: "1", options: { includeNested: ["notes"] }) { data } }`
		)
		const syncData = (syncResult as any).data?.stonecropRecord?.data

		// Fetch same data lazily
		const lazyResult = await runQuery(
			`query { stonecropRecords(doctype: "ScNote", filters: { item_id: "1" }) { data } }`
		)
		const lazyData = (lazyResult as any).data?.stonecropRecords?.data

		// The data contents should match
		expect(syncData?.notes?.map((n: any) => n.body).toSorted()).toEqual(lazyData?.map((n: any) => n.body).toSorted())
	})
})

// ===========================================================================
// Saving and creating — the self-transition write path
// ===========================================================================

describe('self-transition data write', { tags: ['integration', 'graphql'] }, () => {
	// Saves through the adapter: its own `writeData`, which saves and creates (a backend without one
	// declines to save), and a Save with a registered handler, which writes instead of it.
	it('persists field data for a save against an existing record', async () => {
		const [action, read] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItem", action: "save", args: [{ id: "1", data: { name: "Renamed" } }]) { success error data } }`,
			`query { stonecropRecord(doctype: "ScItem", id: "1") { data } }`,
		])
		expect((action as any).data?.stonecropAction?.error).toBeNull()
		expect((action as any).data?.stonecropAction?.success).toBe(true)
		// The row itself, not just the echoed payload — the result could be right while nothing landed.
		expect((read as any).data?.stonecropRecord?.data?.name).toBe('Renamed')
	})

	// The client files a save's `record` as the whole record, so one missing the sync-fetched `tags`
	// a read carries empties the child table until the next read.
	it('replies to a save with the record a read of it returns', async () => {
		const [action, read] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItem", action: "save", args: [{ id: "1", data: { name: "Renamed" } }]) { record } }`,
			`query { stonecropRecord(doctype: "ScItem", id: "1") { data } }`,
		])
		expect((action as any).data?.stonecropAction?.record).toEqual((read as any).data?.stonecropRecord?.data)
	})

	// Creating is the same request with no id. There is no create action and no create mutation:
	// `save` upserts, and the absence of an id is the whole signal.
	it('creates the record when no id is dispatched', async () => {
		const [action, list] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItem", action: "save", args: [{ data: { name: "Minted" } }]) { success error data } }`,
			`query { stonecropRecords(doctype: "ScItem", filters: { name: "Minted" }) { data } }`,
		])
		expect((action as any).data?.stonecropAction?.error).toBeNull()
		const created = (action as any).data?.stonecropAction?.data
		expect(created?.name).toBe('Minted')
		// Identity must come back, or the client files the record nowhere and the create is lost.
		expect(created?.id).toBeDefined()
		expect((list as any).data?.stonecropRecords?.data.length).toBe(1)
	})

	// The client's contract is that an id means update and its absence means create
	// (`client-action.ts`: `...(isDraft ? {} : { id: recordId })`). The guard's read collapses
	// "no id dispatched" and "id dispatched, no such row" into the same `null`, so a save against
	// a record someone else deleted lands on the create branch — minting a *new* row under a new
	// identity and reporting success. The client then follows the settled id and nobody learns the
	// original is gone. Silent, and wrong.
	it('refuses to create when an id was dispatched but matched no row', async () => {
		const [action, list] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItem", action: "save", args: [{ id: "9999", data: { name: "Ghost" } }]) { success error } }`,
			`query { stonecropRecords(doctype: "ScItem", filters: { name: "Ghost" }) { data } }`,
		])
		const result = (action as any).data?.stonecropAction
		expect(result?.success).toBe(false)
		// Naming the id is the difference between a usable report and "something went wrong".
		expect(result?.error).toBe('Save failed: record 9999 no longer exists.')
		// The oracle that matters: the envelope could say failure while a row was still written.
		expect((list as any).data?.stonecropRecords?.data.length).toBe(0)
	})

	// With no key to file the created record under, the page stays on its draft and the next save
	// creates a second row.
	it('refuses to save a doctype with no identity field, and writes nothing', async () => {
		const [action, list] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItemUnkeyed", action: "save", args: [{ data: { name: "Unkeyed" } }]) { success error } }`,
			`query { stonecropRecords(doctype: "ScItem", filters: { name: "Unkeyed" }) { data } }`,
		])
		const result = (action as any).data?.stonecropAction
		expect(result?.success).toBe(false)
		expect(String(result?.error)).toContain('has no identity field')
		expect((list as any).data?.stonecropRecords?.data.length).toBe(0)
	})

	// A key that is also a link is read before links are expanded into `{ id, displayText }`, which no
	// read can look up, so this save is read back rather than refused.
	it('replies with the record when its key field is a link', async () => {
		const [action] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItemLinkKeyed", action: "save", args: [{ id: "1", data: { name: "Linked" } }]) { success error record } }`,
		])
		const result = (action as any).data?.stonecropAction
		expect(result?.error).toBeNull()
		expect(result?.record?.name).toBe('Linked')
	})

	describe('with a registered handler', () => {
		beforeEach(() => {
			handledSaveCalls.length = 0
		})

		it('creates the record through the handler when no id is dispatched', async () => {
			const [action, handled, plain] = await runSequence([
				`mutation { stonecropAction(doctype: "ScItemHandled", action: "save", args: [{ data: { name: "Minted" } }]) { success error record } }`,
				`query { stonecropRecords(doctype: "ScItemHandled", filters: { name: "Minted (handled)" }) { data } }`,
				`query { stonecropRecords(doctype: "ScItemHandled", filters: { name: "Minted" }) { data } }`,
			])
			const result = (action as any).data?.stonecropAction
			expect(result?.error).toBeNull()
			// Read back by the identity the handler replied with, so the client files the new record.
			expect(result?.record?.name).toBe('Minted (handled)')
			expect(result?.record?.id).toBeDefined()
			expect(handledSaveCalls).toEqual(['(new)'])
			expect((handled as any).data?.stonecropRecords?.data.length).toBe(1)
			// The adapter's own insert did not run beside the handler's.
			expect((plain as any).data?.stonecropRecords?.data.length).toBe(0)
		})

		it('lets the handler be the write on a saved record', async () => {
			const [action, read] = await runSequence([
				`mutation { stonecropAction(doctype: "ScItemHandled", action: "save", args: [{ id: "1", data: { name: "Renamed" } }]) { success error record } }`,
				`query { stonecropRecord(doctype: "ScItemHandled", id: "1") { data } }`,
			])
			expect((action as any).data?.stonecropAction?.error).toBeNull()
			expect(handledSaveCalls).toEqual(['1'])
			// The adapter's own write would have put "Renamed" back over the handler's value.
			expect((read as any).data?.stonecropRecord?.data?.name).toBe('Renamed (handled)')
		})

		// With no record back the page stays on the draft, and its next save creates a second row.
		it('fails a save whose handler replies without the key, and keeps nothing it wrote', async () => {
			const [action, list] = await runSequence([
				`mutation { stonecropAction(doctype: "ScItemHandledKeyless", action: "save", args: [{ data: { name: "Keyless" } }]) { success error record } }`,
				`query { stonecropRecords(doctype: "ScItemHandledKeyless", filters: { name: "Keyless" }) { data } }`,
			])
			const result = (action as any).data?.stonecropAction
			expect(result?.success).toBe(false)
			expect(result?.error).toBe('Save failed: the server did not say which record it saved.')
			expect((list as any).data?.stonecropRecords?.data.length).toBe(0)
		})

		it('refuses an id that matched no row before the handler runs', async () => {
			const [action, list] = await runSequence([
				`mutation { stonecropAction(doctype: "ScItemHandled", action: "save", args: [{ id: "9999", data: { name: "Ghost" } }]) { success error } }`,
				`query { stonecropRecords(doctype: "ScItemHandled", filters: { name: "Ghost (handled)" }) { data } }`,
			])
			const result = (action as any).data?.stonecropAction
			expect(result?.success).toBe(false)
			expect(result?.error).toBe('Save failed: record 9999 no longer exists.')
			expect(handledSaveCalls).toEqual([])
			expect((list as any).data?.stonecropRecords?.data.length).toBe(0)
		})

		it('still refuses a saved record outside the states its save allows', async () => {
			const [action, read] = await runSequence([
				`mutation { stonecropAction(doctype: "ScItemHandled", action: "save", args: [{ id: "2", data: { name: "Renamed" } }]) { success error } }`,
				`query { stonecropRecord(doctype: "ScItemHandled", id: "2") { data } }`,
			])
			expect((action as any).data?.stonecropAction?.success).toBe(false)
			expect(handledSaveCalls).toEqual([])
			expect((read as any).data?.stonecropRecord?.data?.name).toBe('Beta')
		})
	})

	// The doctype owns state everywhere except creation, where `transition.ts` says the initial
	// state is the backend's to set. The column default is the backend setting it — nothing reads
	// `workflow.states`, which is an unordered array with no initial marker to read.
	it('takes the initial state from the column default, never from the doctype', async () => {
		const [action] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItem", action: "save", args: [{ data: { name: "Defaulted" } }]) { data } }`,
		])
		expect((action as any).data?.stonecropAction?.data?.status).toBe('Draft')
	})

	// A save is a self-transition: it stays in the current state by definition. Letting a patch
	// carry `status` would let any client bypass `allowedStates` entirely by writing the column
	// the guard reads.
	it('refuses to move the workflow state through the data patch', async () => {
		const [, read] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItem", action: "save", args: [{ id: "1", data: { name: "Still Draft", status: "Active" } }]) { success droppedFields } }`,
			`query { stonecropRecord(doctype: "ScItem", id: "1") { data } }`,
		])
		const record = (read as any).data?.stonecropRecord?.data
		expect(record?.name).toBe('Still Draft')
		expect(record?.status).toBe('Draft')
	})

	// Column identifiers come from the doctype, never from the request — which is what makes the
	// patch untrusted input safe to build SQL from. A key naming no column has nowhere to go.
	it('drops a key that names no column, and says which', async () => {
		const [action] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItem", action: "save", args: [{ id: "1", data: { name: "Kept", bogus: "x" } }]) { success droppedFields data } }`,
		])
		const result = (action as any).data?.stonecropAction
		expect(result?.success).toBe(true)
		expect(result?.data?.name).toBe('Kept')
		// Silence here is data loss the user is told was saved.
		expect(result?.droppedFields).toContain('bogus')
	})

	// The read returns an expanding link as a nested record; the column under it holds a scalar
	// foreign key. A client that reads, edits and writes back sends the nested form straight into
	// a uuid column — so the shape is checked, not just the name.
	it('drops an expanded relation payload but writes the scalar foreign key', async () => {
		const [expanded, scalar] = await runSequence([
			`mutation { stonecropAction(doctype: "ScLinkExpand", action: "save", args: [{ id: "1", data: { itemId: { id: 2, name: "Beta" } } }]) { success droppedFields } }`,
			`mutation { stonecropAction(doctype: "ScLinkExpand", action: "save", args: [{ id: "1", data: { itemId: "2" } }]) { success droppedFields } }`,
		])
		expect((expanded as any).data?.stonecropAction?.droppedFields).toContain('itemId')
		expect((scalar as any).data?.stonecropAction?.success).toBe(true)
		expect((scalar as any).data?.stonecropAction?.droppedFields).toBeNull()
	})

	it('drops an expanded record for a field declaring its doctype, rather than refusing the save', async () => {
		const [expanded] = await runSequence([
			`mutation { stonecropAction(doctype: "ScLinkExpandByField", action: "save", args: [{ id: "1", data: { label: "kept", itemId: { id: 2, name: "Beta" } } }]) { success error droppedFields } }`,
		])
		expect((expanded as any).data?.stonecropAction).toMatchObject({
			success: true,
			error: null,
			droppedFields: ['itemId'],
		})
	})

	// The read serves an expanding link's key as the linked record, so the stored row the save compares
	// against has to carry the key itself, or an empty link never counts as unchanged.
	it('writes nothing when a record whose expanding link is empty is saved back unchanged', async () => {
		const unchanged = { id: 3, label: 'approved', itemId: null }
		const {
			results: [emptied, read, saved],
			rows: [logged],
		} = await runSequenceInDatabaseZone(
			'UTC',
			[
				`mutation { stonecropAction(doctype: "ScLinkExpand", action: "save", args: [{ id: "3", data: { itemId: null } }]) { success error } }`,
				`query { stonecropRecord(doctype: "ScLinkExpand", id: "3") { data } }`,
				`mutation { stonecropAction(doctype: "ScLinkExpand", action: "save", args: [{ id: "3", data: { label: "approved", itemId: null } }]) { success error data } }`,
			],
			`SELECT count(*)::int AS writes FROM sc_tag_write_log WHERE tag_id = 3`
		)
		expect((emptied as any).data.stonecropAction).toMatchObject({ success: true, error: null })
		expect((read as any).data.stonecropRecord.data).toEqual(unchanged)
		// The reply is the stored record, without the key column read to compare the link.
		expect((saved as any).data.stonecropAction).toEqual({
			success: true,
			error: null,
			data: { id: 3, label: 'approved' },
		})
		expect(logged).toEqual({ writes: 1 })
	})

	// `sc_line.line_no` is an identity generated always and `amount` is generated from quantity and
	// rate: Postgres refuses any statement that sets either. A record read back carries both, so a
	// client that edits one and saves it sends them back.
	it('saves a record carrying the columns the database generates, and leaves them to it', async () => {
		const [action, read] = await runSequence([
			`mutation { stonecropAction(doctype: "ScLine", action: "save", args: [{ id: "1", data: { lineNo: 1, quantity: 3, rate: 5, amount: 10 } }]) { success error droppedFields } }`,
			`query { stonecropRecord(doctype: "ScLine", id: "1") { data } }`,
		])
		const result = (action as any).data?.stonecropAction
		expect(result?.error).toBeNull()
		expect(result?.droppedFields).toEqual(expect.arrayContaining(['lineNo', 'amount']))
		const record = (read as any).data?.stonecropRecord?.data
		expect(record?.quantity).toBe(3)
		// The database's value, not the stale one the patch carried.
		expect(record?.amount).toBe(15)
		expect(record?.lineNo).toBe(1)
	})

	it('creates a record carrying them, and the database fills them', async () => {
		const [action] = await runSequence([
			`mutation { stonecropAction(doctype: "ScLine", action: "save", args: [{ data: { lineNo: 99, quantity: 2, rate: 4, amount: 0 } }]) { success error data } }`,
		])
		const result = (action as any).data?.stonecropAction
		expect(result?.error).toBeNull()
		expect(result?.data?.amount).toBe(8)
		// The identity's own next value, which a rolled-back test still consumes, so only "not ours".
		expect(typeof result?.data?.lineNo).toBe('number')
		expect(result?.data?.lineNo).not.toBe(99)
	})

	// PostGraphile's own create and update read the same marks, so the two never disagree about
	// which columns a write may set.
	it('keeps them out of PostGraphile’s own create and update inputs', () => {
		for (const typeName of ['ScLineInput', 'ScLinePatch']) {
			const fields = Object.keys((schema.getType(typeName) as GraphQLInputObjectType).getFields())
			expect(fields).toEqual(expect.arrayContaining(['quantity', 'rate']))
			expect(fields).not.toContain('lineNo')
			expect(fields).not.toContain('amount')
		}
	})
})

// ===========================================================================
// Temporal columns
// ===========================================================================

describe('temporal columns', { tags: ['integration', 'graphql'] }, () => {
	const hostRead = `query { scPeriodByRowId(rowId: 1) { rowId name startsOn openedAt } }`
	// PostGraphile serves a zone-free `timestamp` as bare clock text. Stonecrop serves the moment that
	// text names in the database's zone, which is UTC here (globalSetup pins it; checked below).
	const inDatabaseZone = (host: { openedAt: string }) => ({ ...host, openedAt: `${host.openedAt}+00:00` })
	const readHost = async () => inDatabaseZone(((await runQuery(hostRead)) as any).data.scPeriodByRowId)

	// A date-time as a browser reads it, with `new Date`, written back as the UTC moment it names.
	const momentOf = (value: unknown) => {
		const date = value instanceof Date ? value : new Date(String(value))
		return Number.isNaN(date.getTime()) ? `unreadable: ${String(value)}` : date.toISOString()
	}

	it('runs the fixture database in UTC', async () => {
		const { rows } = await pool.query(`SELECT current_setting('TimeZone') AS zone`)
		expect(rows[0].zone).toBe('UTC')
	})

	// Serialized, because the client receives JSON and a result object can still hold a Date.
	const serialize = (result: unknown): any => JSON.parse(JSON.stringify(result))
	const readRecord = async (doctype: string) =>
		serialize(await runQuery(`query { stonecropRecord(doctype: "${doctype}", id: "1") { data } }`)).data.stonecropRecord
			.data

	// A period record in the host's vocabulary. The id is compared too: it is text until decoded, so it
	// is what shows a read path that skips decoding, where a date reads the same either way.
	const asHost = (period: { id: unknown; name: unknown; startsOn: unknown; openedAt: unknown }) => ({
		rowId: period.id,
		name: period.name,
		startsOn: period.startsOn,
		openedAt: period.openedAt,
	})

	// Pinned zones, because `pg` parses into the reading process's own zone and CI runs in UTC.
	describe.each(['Asia/Kolkata', 'America/New_York'])('read in %s', zone => {
		beforeEach(() => vi.stubEnv('TZ', zone))
		afterEach(() => vi.unstubAllEnvs())

		it('reads a date column as the day it holds', async () => {
			expect((await readRecord('ScPeriod')).startsOn).toBe('2026-01-01')
		})

		it('reads the values PostGraphile serves for the same row', async () => {
			expect(asHost(await readRecord('ScPeriod'))).toEqual(await readHost())
		})

		it('lists the values PostGraphile serves for the same row', async () => {
			const list = serialize(await runQuery(`query { stonecropRecords(doctype: "ScPeriod") { data } }`))
			expect(list.data.stonecropRecords.data.map(asHost)).toEqual([await readHost()])
		})

		it('replies to a save with the values PostGraphile serves', async () => {
			const [save, host] = await runSequence([
				`mutation { stonecropAction(doctype: "ScPeriod", action: "save", args: [{ id: "1", data: { name: "Renamed" } }]) { data } }`,
				hostRead,
			])
			expect(asHost(serialize(save).data.stonecropAction.data)).toEqual(
				inDatabaseZone((host as any).data.scPeriodByRowId)
			)
		})

		// A save whose every key is dropped writes nothing and reads the record back instead.
		it('replies to a save with nothing to write with the values PostGraphile serves', async () => {
			const [save] = await runSequence([
				`mutation { stonecropAction(doctype: "ScPeriod", action: "save", args: [{ id: "1", data: { undeclared: "x" } }]) { data } }`,
			])
			expect(asHost(serialize(save).data.stonecropAction.data)).toEqual(await readHost())
		})

		it('replies to a create with the values PostGraphile serves', async () => {
			const [create, host] = await runSequence([
				`mutation { stonecropAction(doctype: "ScPeriod", action: "save", args: [{ data: { name: "Q2", startsOn: "2026-04-01", openedAt: "2026-04-01T09:00:00.000000" } }]) { data } }`,
				`query { allScPeriods { nodes { rowId name startsOn openedAt } } }`,
			])
			const hostCreated = (host as any).data.allScPeriods.nodes.filter((node: { name: string }) => node.name === 'Q2')
			expect([asHost(serialize(create).data.stonecropAction.data)]).toEqual(hostCreated.map(inDatabaseZone))
		})

		it('reads child rows with the values PostGraphile serves', async () => {
			const hostEntry = ((await runQuery(`query { scPeriodEntryByRowId(rowId: 1) { rowId bookedOn } }`)) as any).data
				.scPeriodEntryByRowId
			const period = await readRecord('ScPeriodWithEntries')
			expect(
				period.entries.map((entry: { id: unknown; bookedOn: unknown }) => ({
					rowId: entry.id,
					bookedOn: entry.bookedOn,
				}))
			).toEqual([hostEntry])
		})

		it('reads an expanded link with the values PostGraphile serves', async () => {
			expect(asHost((await readRecord('ScPeriodEntryWithPeriod')).periodId)).toEqual(await readHost())
		})

		// The row is moved off its values first: a save writes only what changed, so saving the read back
		// onto the row it came from would write nothing and prove nothing.
		it('writes a read back as the values it came from', async () => {
			const before = await readHost()
			const period = await readRecord('ScPeriod')
			const [moved, movedRow, save, after] = await runSequence([
				`mutation { stonecropAction(doctype: "ScPeriod", action: "save", args: [{ id: "1", data: { startsOn: "2030-05-05", openedAt: "2030-05-05T05:05:05.000Z" } }]) { success error } }`,
				hostRead,
				`mutation { stonecropAction(doctype: "ScPeriod", action: "save", args: [{ id: "1", data: { startsOn: ${JSON.stringify(period.startsOn)}, openedAt: ${JSON.stringify(period.openedAt)} } }]) { success error } }`,
				hostRead,
			])
			expect((moved as any).data?.stonecropAction?.success).toBe(true)
			expect((movedRow as any).data.scPeriodByRowId.startsOn).toBe('2030-05-05')
			expect((save as any).data?.stonecropAction?.success).toBe(true)
			expect(inDatabaseZone((after as any).data.scPeriodByRowId)).toEqual(before)
		})

		// `opened_at` is a zone-free `timestamp`. ADateTime sends the moment the user picked, in UTC,
		// and reads a value back with `new Date`, in the user's zone; the save must keep that moment.
		const picked = () => new Date(2026, 0, 1, 9, 0, 0).toISOString()

		it('reads a saved date-time back as the moment the user picked', async () => {
			const sent = picked()
			const [save, read] = await runSequence([
				`mutation { stonecropAction(doctype: "ScPeriod", action: "save", args: [{ id: "1", data: { openedAt: "${sent}" } }]) { data } }`,
				`query { stonecropRecord(doctype: "ScPeriod", id: "1") { data } }`,
			])
			expect(momentOf(serialize(save).data.stonecropAction.data.openedAt)).toBe(sent)
			expect(momentOf(serialize(read).data.stonecropRecord.data.openedAt)).toBe(sent)
		})

		it('reads a created date-time back as the moment the user picked', async () => {
			const sent = picked()
			const [create, list] = await runSequence([
				`mutation { stonecropAction(doctype: "ScPeriod", action: "save", args: [{ data: { name: "Q2", startsOn: "2026-04-01", openedAt: "${sent}" } }]) { data } }`,
				`query { stonecropRecords(doctype: "ScPeriod") { data } }`,
			])
			const created = serialize(list).data.stonecropRecords.data.filter((row: { name: string }) => row.name === 'Q2')
			expect(created).toHaveLength(1)
			expect(momentOf(serialize(create).data.stonecropAction.data.openedAt)).toBe(sent)
			expect(momentOf(created[0].openedAt)).toBe(sent)
		})

		// Postgres's own cast between `timestamp` and `timestamptz` goes through the database's zone.
		// Tokyo is neither UTC nor the reader's zone, so converting through either of those fails here.
		it('stores a date-time as Postgres converts it through the database zone', async () => {
			const sent = picked()
			const {
				results: [save, read],
				rows: [stored],
			} = await runSequenceInDatabaseZone(
				'Asia/Tokyo',
				[
					`mutation { stonecropAction(doctype: "ScPeriod", action: "save", args: [{ id: "1", data: { openedAt: "${sent}" } }]) { success error } }`,
					`query { stonecropRecord(doctype: "ScPeriod", id: "1") { data } }`,
				],
				`SELECT opened_at::timestamptz AS moment FROM sc_period WHERE id = 1`
			)
			expect((save as any).data.stonecropAction).toEqual({ success: true, error: null })
			expect(momentOf(stored.moment)).toBe(sent)
			expect(momentOf(serialize(read).data.stonecropRecord.data.openedAt)).toBe(sent)
		})

		it('creates a date-time as Postgres converts it through the database zone', async () => {
			const sent = picked()
			const {
				results: [create],
				rows: [stored],
			} = await runSequenceInDatabaseZone(
				'Asia/Tokyo',
				[
					`mutation { stonecropAction(doctype: "ScPeriod", action: "save", args: [{ data: { name: "Q2", startsOn: "2026-04-01", openedAt: "${sent}" } }]) { success error data } }`,
				],
				`SELECT opened_at::timestamptz AS moment FROM sc_period WHERE name = 'Q2'`
			)
			expect((create as any).data.stonecropAction).toMatchObject({ success: true, error: null })
			expect(momentOf(stored.moment)).toBe(sent)
			expect(momentOf(serialize(create).data.stonecropAction.data.openedAt)).toBe(sent)
		})
	})

	it('reads a list of zone-free timestamps as the moments Postgres converts them to', async () => {
		const {
			results: [read],
			rows: [stored],
		} = await runSequenceInDatabaseZone(
			'Asia/Tokyo',
			[`query { stonecropRecord(doctype: "ScPeriodReviews", id: "1") { data } }`],
			`SELECT reviewed_at::timestamptz[] AS moments FROM sc_period WHERE id = 1`
		)
		const expected = (stored.moments as Date[]).map(moment => moment.toISOString())
		expect(expected).toHaveLength(2)
		expect(serialize(read).data.stonecropRecord.data.reviewedAt.map(momentOf)).toEqual(expected)
	})

	// The seeded `2026-01-01 09:00`, read in Tokyo (+09:00, no daylight saving), names this moment.
	it('filters a date-time by the moment it names in the database zone', async () => {
		const {
			results: [list],
		} = await runSequenceInDatabaseZone('Asia/Tokyo', [
			`query { stonecropRecords(doctype: "ScPeriod", filters: { openedAt: "2026-01-01T00:00:00.000Z" }) { data } }`,
		])
		expect(serialize(list).data.stonecropRecords.data.map((row: { id: unknown }) => row.id)).toEqual([1])
	})

	it('displays a link by a date display field as PostGraphile serves it', async () => {
		const host = await readHost()
		const entry = await readRecord('ScPeriodEntry')
		expect(entry.periodId).toEqual({ id: host.rowId, displayText: host.startsOn })
	})
})

// ===========================================================================
// Interval columns
// ===========================================================================

// A duration is an ISO 8601 duration whatever the backend, as a day is `YYYY-MM-DD`: not PostGraphile's
// object, which every other backend would have to imitate, and not a number, which Postgres reads as seconds.
describe('interval columns', { tags: ['integration', 'graphql'] }, () => {
	const readRun = async (id: number) =>
		(await runSequence([`query { stonecropRecord(doctype: "ScRun", id: "${id}") { data } }`]))[0] as any

	it('reads an interval as the ISO 8601 duration it holds', async () => {
		expect((await readRun(1)).data.stonecropRecord.data.took).toBe('P1DT2H30M')
	})

	it('reads months and a fraction of a second', async () => {
		expect((await readRun(3)).data.stonecropRecord.data.took).toBe('P1Y2MT1.5S')
	})

	it('reads a list of intervals as ISO 8601 durations', async () => {
		expect((await readRun(1)).data.stonecropRecord.data.laps).toEqual(['PT1M30S', 'P1M2D'])
	})

	// Postgres signs each part apart, and no ISO 8601 duration can hold "a day less an hour".
	it('refuses an interval whose parts differ in sign, naming its column', async () => {
		const result = await readRun(2)
		expect(result.data?.stonecropRecord ?? null).toBeNull()
		expect(String(result.errors?.[0]?.message)).toContain('"took" from "sc_run"')
	})

	it('saves an ISO 8601 duration as that interval, and reads it back unchanged', async () => {
		const {
			results: [save, read],
			rows: [stored],
		} = await runSequenceInDatabaseZone(
			'UTC',
			[
				`mutation { stonecropAction(doctype: "ScRun", action: "save", args: [{ id: "1", data: { took: "PT1H" } }]) { success error data } }`,
				`query { stonecropRecord(doctype: "ScRun", id: "1") { data } }`,
			],
			`SELECT took = interval '1 hour' AS exact FROM sc_run WHERE id = 1`
		)
		expect((save as any).data.stonecropAction).toMatchObject({ success: true, error: null })
		expect(stored.exact).toBe(true)
		expect((save as any).data.stonecropAction.data.took).toBe('PT1H')
		expect((read as any).data.stonecropRecord.data.took).toBe('PT1H')
	})

	it('creates a record with an ISO 8601 duration', async () => {
		const {
			results: [create],
			rows: [stored],
		} = await runSequenceInDatabaseZone(
			'UTC',
			[
				`mutation { stonecropAction(doctype: "ScRun", action: "save", args: [{ data: { label: "new", took: "P1DT12H15S" } }]) { success error data } }`,
			],
			`SELECT took = interval '1 day 12:00:15' AS exact FROM sc_run WHERE label = 'new'`
		)
		expect((create as any).data.stonecropAction).toMatchObject({ success: true, error: null })
		expect(stored.exact).toBe(true)
		expect((create as any).data.stonecropAction.data.took).toBe('P1DT12H15S')
	})
})

// ===========================================================================
// Structured columns
// ===========================================================================

// JSON, lists and ranges read as the objects and arrays PostGraphile decodes them into, so a save writes
// such a value back as the column holds it. Each write is checked in SQL, never through the adapter's own
// read, which shares the codecs under test.
describe('structured columns', { tags: ['integration', 'graphql'] }, () => {
	// A value as a GraphQL literal, since the `args` scalar takes one.
	const graphqlLiteral = (value: unknown): string =>
		Array.isArray(value)
			? `[${value.map(graphqlLiteral).join(', ')}]`
			: value !== null && typeof value === 'object'
				? `{ ${Object.entries(value)
						.map(([key, entry]) => `${key}: ${graphqlLiteral(entry)}`)
						.join(', ')} }`
				: JSON.stringify(value)
	const saveShape = (id: string | undefined, data: Record<string, unknown>) =>
		`mutation { stonecropAction(doctype: "ScShape", action: "save", args: [{ ${id === undefined ? '' : `id: "${id}", `}data: ${graphqlLiteral(data)} }]) { success error droppedFields } }`
	const readShape = async (id: number): Promise<Record<string, unknown>> =>
		JSON.parse(JSON.stringify(await runQuery(`query { stonecropRecord(doctype: "ScShape", id: "${id}") { data } }`)))
			.data.stonecropRecord.data
	const writesTo = (id: number) =>
		`SELECT count(*) FILTER (WHERE kind = 'row')::int AS rows, count(*) FILTER (WHERE kind = 'took')::int AS took FROM sc_shape_write_log WHERE shape_id = ${id}`

	// [what, field, value sent, SQL true when the column holds it]
	const writes: [string, string, unknown, string][] = [
		['a jsonb object', 'settings', { level: 7 }, `settings = '{"level": 7}'::jsonb`],
		[
			'a nested jsonb object',
			'settings',
			{ nested: { a: [1, { b: null }] } },
			`settings = '{"nested": {"a": [1, {"b": null}]}}'::jsonb`,
		],
		['a jsonb array', 'settings', [1, 'two'], `settings = '[1, "two"]'::jsonb`],
		['a jsonb number', 'settings', 5, `settings = '5'::jsonb`],
		['a json object', 'raw', { b: 2 }, `raw::jsonb = '{"b": 2}'::jsonb`],
		['a list of text', 'tags', ['x', 'y'], `tags = ARRAY['x', 'y']`],
		['a list of jsonb', 'events', [{ x: 2 }, { y: 3 }], `events = ARRAY['{"x": 2}', '{"y": 3}']::jsonb[]`],
		['a list of ISO 8601 durations', 'laps', ['PT1M', 'P1D'], `laps = ARRAY['1 minute', '1 day']::interval[]`],
		[
			'an integer range',
			'span',
			{ start: { value: 2, inclusive: true }, end: { value: 5, inclusive: false } },
			`span = '[2,5)'::int4range`,
		],
		[
			'a date range open at its end',
			'season',
			{ start: { value: '2026-02-01', inclusive: true }, end: null },
			`season = '[2026-02-01,)'::daterange`,
		],
		[
			'a timestamp range',
			'validDuring',
			{
				start: { value: '2026-03-01T08:00:00', inclusive: true },
				end: { value: '2026-03-02T08:00:00', inclusive: true },
			},
			`valid_during = '[2026-03-01 08:00, 2026-03-02 08:00]'::tsrange`,
		],
		['a composite', 'pair', { a: 3, b: 'z' }, `pair = ROW(3, 'z')::sc_pair`],
		['a list of composites', 'pairs', [{ a: 4, b: null }], `pairs = ARRAY[ROW(4, NULL)]::sc_pair[]`],
		[
			'a list of timestamp ranges',
			'windows',
			[{ start: { value: '2026-05-01T00:00:00', inclusive: true }, end: null }, null],
			`windows IS NOT DISTINCT FROM ARRAY['[2026-05-01 00:00,)', NULL]::tsrange[]`,
		],
		[
			'a timestamp range as a read serves it',
			'validDuring',
			{
				empty: false,
				start: { value: '2026-03-01T08:00:00', inclusive: true },
				end: { value: '2026-03-02T08:00:00', inclusive: true },
			},
			`valid_during = '[2026-03-01 08:00, 2026-03-02 08:00]'::tsrange`,
		],
		['an empty integer range', 'span', { empty: true }, `isempty(span)`],
		['an empty timestamp range', 'validDuring', { empty: true }, `isempty(valid_during)`],
		[
			'a list of timestamp ranges holding an empty one',
			'windows',
			[{ empty: true }, null],
			`windows IS NOT DISTINCT FROM ARRAY['empty', NULL]::tsrange[]`,
		],
	]

	it.each(writes)('saves %s', async (_, field, value, holds) => {
		const {
			results: [save],
			rows: [stored],
		} = await runSequenceInDatabaseZone(
			'UTC',
			[saveShape('1', { [field]: value })],
			`SELECT ${holds} AS holds FROM sc_shape WHERE id = 1`
		)
		expect((save as any).data.stonecropAction).toMatchObject({ success: true, error: null, droppedFields: null })
		expect(stored.holds).toBe(true)
	})

	it.each(writes)('creates a record with %s', async (_, field, value, holds) => {
		const {
			results: [create],
			rows: [stored],
		} = await runSequenceInDatabaseZone(
			'UTC',
			[saveShape(undefined, { label: 'created', [field]: value })],
			`SELECT ${holds} AS holds FROM sc_shape WHERE label = 'created'`
		)
		expect((create as any).data.stonecropAction).toMatchObject({ success: true, error: null, droppedFields: null })
		expect(stored.holds).toBe(true)
	})

	// 04:30 UTC is 10:00 in Kolkata (+05:30), a zone unlike both UTC and the test process's own.
	it.each([
		['saves', '1', `id = 1`],
		['creates', undefined, `label = 'created'`],
	])('%s a list of moments as the clock readings they name in the database zone', async (_, id, row) => {
		const {
			results: [save],
			rows: [stored],
		} = await runSequenceInDatabaseZone(
			'Asia/Kolkata',
			[saveShape(id, { label: 'created', seenAt: ['2026-01-05T04:30:00.000Z'] })],
			`SELECT seen_at = ARRAY['2026-01-05 10:00:00']::timestamp[] AS holds FROM sc_shape WHERE ${row}`
		)
		expect((save as any).data.stonecropAction).toMatchObject({ success: true, error: null, droppedFields: null })
		expect(stored.holds).toBe(true)
	})

	// A bound the read cannot serve comes back as no bound at all, so writing the read back would turn
	// `[-infinity, …)` into `(, …)`, a different range.
	it('edits one bound of a range and keeps the other bound infinite', async () => {
		const validDuring = (await readShape(2)).validDuring as { end: { value: string } }
		validDuring.end.value = '2026-07-01T00:00:00'
		const {
			results: [save],
			rows: [stored],
		} = await runSequenceInDatabaseZone(
			'UTC',
			[saveShape('2', { validDuring })],
			`SELECT valid_during = '[-infinity, 2026-07-01 00:00)'::tsrange AS holds FROM sc_shape WHERE id = 2`
		)
		expect((save as any).data.stonecropAction).toMatchObject({ success: true, error: null })
		expect(stored.holds).toBe(true)
	})

	// A list is written whole, so editing one range in it writes the others as the read served them.
	it('edits one range in a list and keeps the others, an infinite bound and a NULL range included', async () => {
		const windows = (await readShape(2)).windows as [unknown, unknown, { end: { value: string } }]
		windows[2].end.value = '2026-04-01T00:00:00'
		const {
			results: [save],
			rows: [stored],
		} = await runSequenceInDatabaseZone(
			'UTC',
			[saveShape('2', { windows })],
			`SELECT windows IS NOT DISTINCT FROM ARRAY[NULL, '[-infinity, 2026-01-01 00:00)', '[2026-02-01 00:00, 2026-04-01 00:00)']::tsrange[] AS holds FROM sc_shape WHERE id = 2`
		)
		expect((save as any).data.stonecropAction).toMatchObject({ success: true, error: null })
		expect(stored.holds).toBe(true)
	})

	it('reads a NULL range as null, alone and in a list', async () => {
		expect((await readShape(2)).windows).toEqual([
			null,
			{
				empty: false,
				start: { value: '-infinity', inclusive: true },
				end: { value: '2026-01-01T00:00:00.000000', inclusive: false },
			},
			{
				empty: false,
				start: { value: '2026-02-01T00:00:00.000000', inclusive: true },
				end: { value: '2026-03-01T00:00:00.000000', inclusive: false },
			},
		])
		const shape = await readShape(3)
		expect(shape.validDuring).toBeNull()
		expect(shape.season).toBeNull()
		expect(shape.windows).toBeNull()
	})

	// An empty range has no bounds, as one with no bounds has, so only the read's own flag tells them apart.
	it('reads an empty range as empty, a date or time range included, and tells it from one with no bounds', async () => {
		expect((await readShape(2)).span).toEqual({ empty: true })
		const {
			results: [save, read],
		} = await runSequenceInDatabaseZone('UTC', [
			saveShape('1', {
				validDuring: { empty: true },
				season: { empty: false, start: null, end: null },
				windows: [{ empty: true }, null],
			}),
			`query { stonecropRecord(doctype: "ScShape", id: "1") { data } }`,
		])
		expect((save as any).data.stonecropAction).toMatchObject({ success: true, error: null })
		const record = (read as any).data.stonecropRecord.data
		expect(record.validDuring).toEqual({ empty: true })
		expect(record.season).toEqual({ empty: false, start: null, end: null })
		expect(record.windows).toEqual([{ empty: true }, null])
	})

	it('reads a negative fraction of a second exactly', async () => {
		const shape = await readShape(3)
		expect(shape.took).toBe('-PT1.5S')
		expect(shape.laps).toEqual(['-P1D', '-PT1.5S'])
	})

	// Postgres refuses an ISO 8601 duration signed as a whole (`-P1D`), the way Temporal writes one.
	it.each([
		['alone', { took: '-P1D' }, `took = interval '-1 day'`],
		['in a list', { laps: ['-PT1H', 'PT2M'] }, `laps = ARRAY['-1 hour', '2 minutes']::interval[]`],
	])('saves a negative interval %s', async (_, data, holds) => {
		const {
			results: [save],
			rows: [stored],
		} = await runSequenceInDatabaseZone(
			'UTC',
			[saveShape('1', data)],
			`SELECT ${holds} AS holds FROM sc_shape WHERE id = 1`
		)
		expect((save as any).data.stonecropAction).toMatchObject({ success: true, error: null, droppedFields: null })
		expect(stored.holds).toBe(true)
	})

	it.each([
		['a range with no bounds named', 'span', {}],
		['a range named by other keys', 'span', { lower: 1, upper: 5 }],
		['a list sent as text', 'tags', 'x,y'],
		['a list of lists', 'tags', [['x'], ['y']]],
		['a line, which no read serves as it is', 'ruler', '{2,-1,0}'],
		['an object for a text field', 'label', { text: 'x' }],
		['a range bound with no value', 'span', { start: { value: null, inclusive: true }, end: null }],
		['a composite missing a field', 'pair', { a: 5 }],
		['a composite named by other keys', 'pair', { aa: 5, bb: 'y' }],
		['a composite holding an object', 'pair', { a: { n: 1 }, b: 'x' }],
		['a list of composites, one missing a field', 'pairs', [{ a: 5 }]],
		['a list of ranges, one with no bounds named', 'windows', [{}]],
		['a list of ranges, one named by other keys', 'windows', [{ lower: 1, upper: 2 }]],
	])('refuses %s, naming the field', async (_, field, value) => {
		const [save] = await runSequence([saveShape('1', { [field]: value })])
		const result = (save as any).data.stonecropAction
		expect(result.success).toBe(false)
		expect(String(result.error)).toContain(`"${field}"`)
	})

	it('writes nothing when a read is saved back unchanged', async () => {
		const shape = await readShape(1)
		const {
			results: [save],
			rows: [logged],
		} = await runSequenceInDatabaseZone('UTC', [saveShape('1', shape)], writesTo(1))
		expect((save as any).data.stonecropAction).toMatchObject({ success: true, error: null })
		expect(logged).toEqual({ rows: 0, took: 0 })
	})

	it('writes only the column that changed, so an update naming another column does not fire', async () => {
		const shape = await readShape(1)
		const {
			results: [save],
			rows: [logged],
		} = await runSequenceInDatabaseZone('UTC', [saveShape('1', { ...shape, label: 'relabelled' })], writesTo(1))
		expect((save as any).data.stonecropAction).toMatchObject({ success: true, error: null })
		expect(logged).toEqual({ rows: 1, took: 0 })
	})

	// The values a read loses: kept as stored, because nothing about them changed.
	it('leaves every value a read cannot serve as it was when the read is saved back', async () => {
		const shape = await readShape(2)
		const {
			results: [save],
			rows: [stored],
		} = await runSequenceInDatabaseZone(
			'UTC',
			[saveShape('2', shape)],
			`SELECT span = 'empty'::int4range AND seen_at = ARRAY['infinity', '2026-01-01 00:00:00']::timestamp[]
				AND valid_during = '[-infinity, 2026-06-01 00:00)'::tsrange AND season = '[-infinity, infinity)'::daterange
				AND blob = '\\x0102'::bytea AND ratio = 'NaN'::float8
				AS holds FROM sc_shape WHERE id = 2`
		)
		expect((save as any).data.stonecropAction).toMatchObject({ success: true, error: null })
		expect(stored.holds).toBe(true)
	})

	// The code editor sends JSON as text.
	it('saves JSON text as the value it names', async () => {
		const {
			results: [save],
			rows: [stored],
		} = await runSequenceInDatabaseZone(
			'UTC',
			[saveShape('1', { settings: '{"level": 9}' })],
			`SELECT settings = '{"level": 9}'::jsonb AS holds FROM sc_shape WHERE id = 1`
		)
		expect((save as any).data.stonecropAction).toMatchObject({ success: true, error: null })
		expect(stored.holds).toBe(true)
	})
})

// ===========================================================================
// Link fields via stonecropRecord/stonecropRecords ({ id, displayText } enrichment)
// ===========================================================================

describe('link fields ({ id, displayText })', { tags: ['integration', 'graphql'] }, () => {
	it('returns customerId as { id, displayText } on stonecropRecord', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScOrder", id: "1") { data } }`)
		const data = (result as any).data?.stonecropRecord?.data
		expect(data.customerId).toEqual({ id: 1, displayText: 'Acme Corp' })
	})

	it('returns customerId as { id, displayText } on each stonecropRecords row', async () => {
		const result = await runQuery(`query { stonecropRecords(doctype: "ScOrder") { data } }`)
		const rows = (result as any).data?.stonecropRecords?.data as Array<Record<string, unknown>>
		expect(rows[0]?.customerId).toEqual({ id: 1, displayText: 'Acme Corp' })
		expect(rows[1]?.customerId).toEqual({ id: 2, displayText: 'Globex' })
	})

	// A save is a self-transition — a read of the same record through the same doctype — and the
	// client files its result straight into the store (`Stonecrop.dispatchAction`). So the field it
	// returns has to have the shape the read path returns, or every write silently reverts the
	// record to the pre-enrichment shape and the next render pays the per-link client round trip
	// this enrichment exists to remove.
	it('returns customerId in the shape a read returns it, after a save', async () => {
		const [action, read] = await runSequence([
			`mutation { stonecropAction(doctype: "ScOrder", action: "save", args: [{ id: "1", data: { title: "Renamed" } }]) { success error data } }`,
			`query { stonecropRecord(doctype: "ScOrder", id: "1") { data } }`,
		])
		expect((action as any).data?.stonecropAction?.error).toBeNull()
		const written = (action as any).data?.stonecropAction?.data
		const readBack = (read as any).data?.stonecropRecord?.data
		// The read path is the oracle, asserted separately so a regression there cannot make this
		// test pass by making both sides equally wrong.
		expect(readBack.customerId).toEqual({ id: 1, displayText: 'Acme Corp' })
		expect(written.customerId).toEqual(readBack.customerId)
	})

	// The create branch is a separate statement with its own RETURNING, so a fix applied only to
	// the update path leaves this one answering the old shape.
	it('returns customerId in the shape a read returns it, after a create', async () => {
		const [action] = await runSequence([
			`mutation { stonecropAction(doctype: "ScOrder", action: "save", args: [{ data: { customerId: "1", title: "Minted" } }]) { success error data } }`,
		])
		expect((action as any).data?.stonecropAction?.error).toBeNull()
		expect((action as any).data?.stonecropAction?.data?.customerId).toEqual({ id: 1, displayText: 'Acme Corp' })
	})

	// The client holds an inline link as `{ id, displayText }` and sends it back that way. The
	// reduction to a column value happens at dispatch, so no client needs to know the column.
	it('writes the id when a save sends an inline link as the object the read returned', async () => {
		const [action, read] = await runSequence([
			`mutation { stonecropAction(doctype: "ScOrder", action: "save", args: [{ id: "1", data: { customerId: { id: "2", displayText: "STALE" } } }]) { success error } }`,
			`query { stonecropRecord(doctype: "ScOrder", id: "1") { data } }`,
		])
		expect((action as any).data?.stonecropAction?.error).toBeNull()
		// The row, not the echo. Unreduced, `partitionPatch` drops the object and the column keeps 1.
		// `displayText` is re-derived, so the stale text the client sent cannot reach storage.
		expect((read as any).data?.stonecropRecord?.data?.customerId).toEqual({ id: 2, displayText: 'Globex' })
	})

	// The path FAB takes: 82 of its handlers read `ctx.args`, and none read `ctx.data`.
	it('hands a registered handler the reduced envelope, not the object the client sent', async () => {
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScOrder", action: "echoLink", args: [{ id: "1", data: { customerId: { id: "2", displayText: "STALE" } } }]) { success error data } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.error).toBeNull()
		expect(action?.data?.seenCustomerId).toBe('2')
	})

	// Each row of a relation is a record of the target doctype, so a link picked inside a row is
	// reduced by that doctype's fields, as the record's own links are.
	it("hands a handler a relation's rows with their inline links reduced", async () => {
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScPartyWithOrders", action: "echoOrders", args: [{ id: "1", data: { orders: [{ title: "A", customerId: { id: "2", displayText: "STALE" } }, { title: "B", customerId: "1" }] } }]) { success error data } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.error).toBeNull()
		expect(action?.data?.seenOrderCustomerIds).toEqual(['2', '1'])
	})

	// Keyed on the doctype's declaration, never on the value looking like `{ id, ... }`.
	it('leaves an object alone on a field the doctype does not declare as a link', async () => {
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScOrder", action: "echoLink", args: [{ id: "1", data: { title: { id: "not-a-link" } } }]) { success error data } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.error).toBeNull()
		expect(action?.data?.seenTitle).toEqual({ id: 'not-a-link' })
	})

	// Enrichment runs over the parent rows a doctype-group read collected, and an expanded child is
	// not one of them. So a nested record's own link fields come back as bare ids while the very
	// same doctype, read at the top level, returns them enriched — one payload, two shapes for one
	// field, decided by nesting depth.
	it.fails('enriches link fields on expanded child records too', async () => {
		const result = await runQuery(
			`query { stonecropRecord(doctype: "ScPartyWithOrders", id: "1", options: { includeNested: true }) { data } }`
		)
		const orders = (result as any).data?.stonecropRecord?.data?.orders as Array<Record<string, unknown>>
		expect(orders?.length).toBeGreaterThan(0)
		expect(orders[0]?.customerId).toEqual({ id: 1, displayText: 'Acme Corp' })
	})
})

// ===========================================================================
// Many-side link row cap
// ===========================================================================

describe('many-side link row cap', { tags: ['integration', 'graphql'] }, () => {
	// The bug this suite exists for: the cap was `fetch?.method === 'sync' ? fetch.limit : isMany ? 50
	// : undefined`, where `method === 'sync'` is a *type narrowing* (only SyncFetch carries `limit`)
	// that someone also hung a default off. Writing the word `sync` — the very method a many-side
	// link already defaults to — therefore removed the cap.
	it('reads the same rows whether or not the link declares the method it already defaults to', async () => {
		const [implicit, explicit] = await Promise.all([
			runQuery(`query { stonecropRecord(doctype: "ScBulk", id: "1") { data } }`),
			runQuery(`query { stonecropRecord(doctype: "ScBulkSync", id: "1") { data } }`),
		])
		const implicitChildren = (implicit as any).data?.stonecropRecord?.data?.children
		const explicitChildren = (explicit as any).data?.stonecropRecord?.data?.children
		// Asserted against the fixture's own size, not against each other: two reads that agree on
		// the wrong number would pass an equality check.
		expect(implicitChildren?.length).toBe(64)
		expect(explicitChildren?.length).toBe(64)
	})

	it('applies the server default row cap to a link and says the link is partial', async () => {
		const capped = await runQuery(
			`query { stonecropRecord(doctype: "ScBulk", id: "1") { data truncatedLinks } }`,
			undefined,
			{
				schema: cappedSchema,
				resolvedPreset: cappedResolvedPreset,
			}
		)
		const record = (capped as any).data?.stonecropRecord
		expect(record?.data?.children.length).toBe(1)
		expect(record?.truncatedLinks).toContain('children')
	})

	// The control. Without it a link that returned everything and reported truncation anyway would
	// look identical to a working cap from the test above.
	it('reports no truncation when the whole relation fits under the cap', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScBulk", id: "1") { data truncatedLinks } }`)
		const record = (result as any).data?.stonecropRecord
		expect(record?.data?.children.length).toBe(64)
		expect(record?.truncatedLinks).toBeNull()
	})

	// An author-declared limit truncates just as silently as the old hard-coded one did, so it is
	// reported the same way. The key is `kids` and the bound field is `children`: the report names
	// the field, because that is the key the client reads the rows off and guards on.
	it('reports an author-declared limit that truncates, naming the bound field', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScBulkCapped", id: "1") { data truncatedLinks } }`)
		const record = (result as any).data?.stonecropRecord
		expect(record?.data?.children.length).toBe(10)
		expect(record?.truncatedLinks).toEqual(['children'])
	})

	// `truncatedLinks` says the tail was cut. It cannot say the head keeps changing — and without a
	// fixed order that is exactly what a capped relation does: an arbitrary ten of the children,
	// re-drawn whenever a child row is updated and moves in the heap. Asserted on the emitted
	// statement for the same reason the list-order test is: whether the heap actually shifts depends
	// on page fill, so a behavioural check would pass by luck on a small fixture.
	it('orders a capped relation, so the children it keeps are always the same ones', async () => {
		const { sql } = await runSequenceCapturingSql([
			`query { stonecropRecord(doctype: "ScBulkCapped", id: "1") { data truncatedLinks } }`,
		])
		const childQuery = sql.find(text => text.includes('FROM "sc_bulk_child"') && text.includes('LIMIT'))
		expect(childQuery).toBeDefined()
		expect(childQuery).toMatch(/ORDER BY .* LIMIT/)
	})

	// The ten it keeps are the first ten by identity as a number. Each column is selected as text
	// under its fieldname, and `id` is both, so an unqualified ORDER BY sorted the text: 1, 10, 11, …
	it('keeps the first children by identity, compared as numbers', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScBulkCapped", id: "1") { data } }`)
		const labels = (result as any).data?.stonecropRecord?.data?.children.map((child: any) => child.label)
		expect(labels).toEqual(Array.from({ length: 10 }, (_, i) => `child ${i + 1}`))
	})

	const lineLabels = async (doctype: string) => {
		const result = await runQuery(`query { stonecropRecord(doctype: "${doctype}", id: "1") { data truncatedLinks } }`)
		const record = (result as any).data?.stonecropRecord
		return {
			labels: (record?.data?.lines ?? []).map((line: any) => line.label),
			record,
			errors: (result as any).errors,
		}
	}

	// Rows that keep their own position, such as an order's lines, read in the order their link names.
	// The fixture's ids run against its positions, so identity order cannot pass for it.
	it('reads a link in the order it names', async () => {
		expect((await lineLabels('ScLined')).labels).toEqual(['first', 'second', 'third'])
		expect((await lineLabels('ScLinedDescending')).labels).toEqual(['third', 'second', 'first'])
	})

	// The control: a link that names no order still reads in identity order.
	it('reads a link that names no order in identity order', async () => {
		expect((await lineLabels('ScLinedUnordered')).labels).toEqual(['third', 'first', 'second'])
	})

	// A cap keeps the head of the order the link names, so the rows kept are the first ones the
	// author arranged, not the oldest.
	it('keeps the head of the named order when the link is capped', async () => {
		const { labels, record } = await lineLabels('ScLinedCapped')
		expect(labels).toEqual(['first', 'second'])
		expect(record?.truncatedLinks).toEqual(['lines'])
	})

	// The fixture's tied lines sit in the heap as second, third, first.
	it('breaks ties in the order a link names by identity', async () => {
		expect((await lineLabels('ScLinedTied')).labels).toEqual(['first', 'second', 'third'])
	})

	// Building the schema refuses such a link, so this one is registered after the build, as a host
	// that loads doctypes later would; the read still refuses it by name. Put right afterwards, since
	// every later schema build checks the whole registry.
	it('refuses a link order naming a field the target lacks', async () => {
		const linkOrderedBy = (fieldname: string) => ({
			ScLinedUnknownField: {
				name: 'ScLinedUnknownField',
				fields: [
					{ kind: 'field', fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
					{ kind: 'field', fieldname: 'name', component: 'ATextInput', label: 'Name' },
				],
				links: {
					lines: {
						target: 'ScLinedLine',
						cardinality: 'noneOrMany' as const,
						backlink: 'lined_id',
						orderBy: { fieldname },
					},
				},
			},
		})
		loadDoctypesFromObject(linkOrderedBy('rank'))
		try {
			const { record, errors } = await lineLabels('ScLinedUnknownField')
			expect(record).toBeNull()
			const message = String(errors?.[0]?.message ?? '')
			expect(message).toContain('rank')
			expect(message).toContain('ScLinedLine')
		} finally {
			loadDoctypesFromObject(linkOrderedBy('position'))
		}
	})
})

// ===========================================================================
// stonecropAction
// ===========================================================================

describe('stonecropAction', { tags: ['integration', 'graphql'] }, () => {
	it('applies the guarded transition when the action is allowed in the current state', async () => {
		// ScItem 1 ('Alpha') seeds in 'Draft'; submit is allowed from Draft and lands in Active.
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScItem", action: "submit", args: [{ id: "1" }]) { success data error } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.success).toBe(true)
		expect(action?.data?.state).toBe('Active')
		expect(action?.error).toBeNull()
	})

	it('rejects the action when the current state is not in allowedStates', async () => {
		// ScItem 2 ('Beta') seeds in 'Active'; submit is only allowed from 'Draft', so the
		// server must refuse the transition — the guard is the security boundary, not the client.
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScItem", action: "submit", args: [{ id: "2" }]) { success error } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.success).toBe(false)
		expect(action?.error).toContain('not allowed')
	})

	it('reports a missing record as missing, not as a state violation', async () => {
		// sc_item holds ids 1-3. Before the backend could answer "no such row", this read a state
		// of '' and failed the `allowedStates: ['Draft']` guard, blaming the workflow for what is
		// actually a bad id.
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScItem", action: "submit", args: [{ id: "999" }]) { success data error } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.success).toBe(false)
		expect(action?.error).toContain('does not exist')
		expect(action?.error).not.toContain('not allowed')
	})

	it('still transitions a row that exists with a NULL status', async () => {
		// The control for the case above, and the reason absence needed its own answer rather than
		// a tighter falsy check. sc_draft row 1 exists with `status` NULL; `start` declares no
		// allowedStates. Same guard, same empty state — opposite outcome, decided only by whether
		// the row is there.
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScDraft", action: "start", args: [{ id: "1" }]) { success data error } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.error).toBeNull()
		expect(action?.success).toBe(true)
		expect(action?.data?.state).toBe('Active')
	})

	it('refuses the same unguarded action on a row that is not there', async () => {
		// Identical action and identical (absent) guard as the test above — only the row differs.
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScDraft", action: "start", args: [{ id: "999" }]) { success error } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.success).toBe(false)
		expect(action?.error).toContain('does not exist')
	})

	it('returns error for an unknown action', async () => {
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScItem", action: "nonexistent") { success error } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.success).toBe(false)
		expect(typeof action?.error).toBe('string')
	})
})

// ===========================================================================
// stonecropAction — server-side effects (actionHandlers)
// ===========================================================================

describe('stonecropAction with registered effects', { tags: ['integration', 'graphql'] }, () => {
	it('executes a stateless command through its registered handler', async () => {
		// `recalculate` declares no nextState and no selfTransition, so the doctype alone gives
		// it nothing to apply. It runs only because the adapter registered an effect for it.
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScItem", action: "recalculate", args: [{ id: "1", data: { suffix: "!" } }]) { success data error } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.error).toBeNull()
		expect(action?.success).toBe(true)
		// The handler's SQL really ran against the row ('Alpha' -> 'ALPHA!'), and its return is
		// the payload the client writes back.
		expect(action?.data?.name).toBe('ALPHA!')
		// The record envelope reached the handler, and so did the state the guard had read.
		expect(action?.data?.seenState).toBe('Draft')
	})

	it('refuses the command from a disallowed state without running the handler', async () => {
		// ScItem 2 ('Beta') seeds 'Active'; recalculate is allowed only from 'Draft'. If the
		// handler had run, `name` would come back uppercased.
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScItem", action: "recalculate", args: [{ id: "2" }]) { success data error } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.success).toBe(false)
		expect(action?.error).toContain('not allowed')
		expect(action?.data).toBeNull()

		const after = await runQuery(`query { stonecropRecord(doctype: "ScItem", id: "2") { data } }`)
		expect((after as any).data?.stonecropRecord?.data?.name).toBe('Beta')
	})

	it('applies the doctype transition as well when the action carries both', async () => {
		// `publish` has a nextState AND a handler, so both halves must be observed: the state
		// payload proves the transition was not displaced, and `publishCalls` proves the effect
		// ran (its empty return leaves no trace in the payload).
		publishCalls.length = 0
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScItem", action: "publish", args: [{ id: "1" }]) { success data error } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.success).toBe(true)
		expect(action?.data?.state).toBe('Active')
		expect(publishCalls).toEqual(['1'])
	})

	it('reports a throwing handler as a failed action, naming it', async () => {
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScItem", action: "explode", args: [{ id: "1" }]) { success data error } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.success).toBe(false)
		expect(action?.error).toContain('Explode')
		expect(action?.error).toContain('handler blew up')
	})

	it("rolls back a failed handler's own writes, not just the state change", async () => {
		// The action is atomic or it is not. Before the dispatcher opened a transaction, the guard
		// read, the handler and the state write were three autocommit statements: a handler that
		// wrote and then threw kept its write while the action reported failure.
		const [mutation, readBack] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItem", action: "writeThenExplode", args: [{ id: "1" }]) { success error } }`,
			`query { stonecropRecord(doctype: "ScItem", id: "1") { data } }`,
		])
		expect((mutation as any).data?.stonecropAction?.success).toBe(false)
		expect((readBack as any).data?.stonecropRecord?.data?.name).not.toBe('SHOULD NOT SURVIVE')
	})

	it("commits a successful handler's writes, so the rollback test is not vacuous", async () => {
		// The control. Without it, a read-back that simply cannot see handler writes would make the
		// rollback assertion above pass no matter what the transaction did.
		const [mutation, readBack] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItem", action: "recalculate", args: [{ id: "1", data: { suffix: "-OK" } }]) { success error } }`,
			`query { stonecropRecord(doctype: "ScItem", id: "1") { data } }`,
		])
		expect((mutation as any).data?.stonecropAction?.success).toBe(true)
		expect((readBack as any).data?.stonecropRecord?.data?.name).toContain('-OK')
	})

	it('locks the guarded row FOR UPDATE inside a transaction that wraps the whole action', async () => {
		// The check-then-act race this closes: two concurrent approvals both read PENDING, both pass
		// the guard, and both write. FOR UPDATE makes the second wait for the first to finish.
		//
		// Asserted on the statements the dispatcher actually issued, not on the source.
		const { sql } = await runSequenceCapturingSql([
			`mutation { stonecropAction(doctype: "ScItem", action: "submit", args: [{ id: "1" }]) { success error } }`,
		])
		const guardRead = sql.find(t => t.includes('SELECT "status"'))
		expect(guardRead).toBeDefined()
		expect(guardRead).toContain('FOR UPDATE')

		// A lock is only worth anything if something holds it open past the read. These tests run
		// inside their own transaction, so the dispatcher nests via savepoint rather than BEGIN.
		expect(sql.some(t => /savepoint/i.test(t))).toBe(true)
	})

	it('undoes the action with a rollback when it fails, rather than committing it', async () => {
		const { sql } = await runSequenceCapturingSql([
			`mutation { stonecropAction(doctype: "ScItem", action: "writeThenExplode", args: [{ id: "1" }]) { success error } }`,
		])
		expect(sql.some(t => /rollback to savepoint/i.test(t))).toBe(true)
	})

	it('still fails loudly for a command with no handler registered', async () => {
		// The control for the first case: same shape, no registration. The error names both
		// repairs because the two live with different authors.
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScItem", action: "unwired", args: [{ id: "1" }]) { success error } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.success).toBe(false)
		expect(action?.error).toContain('nothing was executed')
		expect(action?.error).toContain('register a server-side handler')
	})

	it('runs a record-less command on a doctype with no primary key and no table', async () => {
		// ScSignal declares no `primaryKey` and `sc_signal` does not exist. Neither matters:
		// nothing about this action reads or writes a row, so nothing resolves a key column.
		const result = await runQuery(
			`mutation { stonecropAction(doctype: "ScSignal", action: "ping") { success data error } }`
		)
		const action = (result as any).data?.stonecropAction
		expect(action?.error).toBeNull()
		expect(action?.success).toBe(true)
		expect(action?.data?.itemCount).toBe(3)
	})
})

// ===========================================================================
// stonecropAction — the record an action replies with
// ===========================================================================

// The client files `record` as the whole record, so it must be what a read of the record returns,
// whoever wrote it. `data` stays the handler's own return, verbatim.
describe('the record an action replies with', { tags: ['integration', 'graphql'] }, () => {
	const serialize = (result: unknown): any => JSON.parse(JSON.stringify(result))
	const readOf = (doctype: string, id: string) =>
		`query { stonecropRecord(doctype: "${doctype}", id: "${id}") { data } }`

	// `pg` parses a date into the reading process's midnight, so a handler's raw row shows the day
	// only in UTC. Pinned east of it, where the raw row names the day before.
	describe('in Asia/Kolkata', () => {
		beforeEach(() => vi.stubEnv('TZ', 'Asia/Kolkata'))
		afterEach(() => vi.unstubAllEnvs())

		it("replies to a handler's save with the record a read returns, and data as the handler returned it", async () => {
			const [save, read] = await runSequence([
				`mutation { stonecropAction(doctype: "ScPeriodHandled", action: "save", args: [{ id: "1", data: { name: "Renamed" } }]) { success data record } }`,
				readOf('ScPeriodHandled', '1'),
			])
			const action = serialize(save).data.stonecropAction
			expect(action.success).toBe(true)
			expect(action.record).toEqual(serialize(read).data.stonecropRecord.data)
			expect(action.record.startsOn).toBe('2026-01-01')
			expect(action.data.startsOn).toBe('2025-12-31T18:30:00.000Z')
		})
	})

	it('replies to a save with the child rows a read returns', async () => {
		const [save, read] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItem", action: "save", args: [{ id: "1", data: { name: "Renamed" } }]) { record } }`,
			readOf('ScItem', '1'),
		])
		const record = serialize(save).data.stonecropAction.record
		expect(record.tags).toHaveLength(2)
		expect(record).toEqual(serialize(read).data.stonecropRecord.data)
	})

	it('replies to a transition with the whole record, not only its new state', async () => {
		const [submit, read] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItem", action: "submit", args: [{ id: "1" }]) { data record } }`,
			readOf('ScItem', '1'),
		])
		const action = serialize(submit).data.stonecropAction
		expect(action.data).toEqual({ state: 'Active' })
		expect(action.record.status).toBe('Active')
		expect(action.record).toEqual(serialize(read).data.stonecropRecord.data)
	})

	it("replies to a handler's command with the record its writes left", async () => {
		const [command, read] = await runSequence([
			`mutation { stonecropAction(doctype: "ScItem", action: "recalculate", args: [{ id: "1", data: { suffix: "!" } }]) { data record } }`,
			readOf('ScItem', '1'),
		])
		const action = serialize(command).data.stonecropAction
		expect(action.data.seenState).toBe('Draft')
		expect(action.record.name).toBe('ALPHA!')
		expect(action.record).toEqual(serialize(read).data.stonecropRecord.data)
	})

	it('replies to a create with the record a read of it returns', async () => {
		const [create, list] = await runSequence([
			`mutation { stonecropAction(doctype: "ScPeriod", action: "save", args: [{ data: { name: "Q2", startsOn: "2026-04-01", openedAt: "2026-04-01T09:00:00.000000" } }]) { record } }`,
			`query { stonecropRecords(doctype: "ScPeriod") { data } }`,
		])
		const created = serialize(list).data.stonecropRecords.data.filter(
			(period: { name: string }) => period.name === 'Q2'
		)
		expect([serialize(create).data.stonecropAction.record]).toEqual(created)
	})

	it('replies with no record to a command that targets none', async () => {
		const result = serialize(
			await runQuery(`mutation { stonecropAction(doctype: "ScSignal", action: "ping") { success data record } }`)
		)
		expect(result.data.stonecropAction).toEqual({ success: true, data: { itemCount: 3 }, record: null })
	})

	it('replies with no record when the action fails', async () => {
		const result = serialize(
			await runQuery(
				`mutation { stonecropAction(doctype: "ScItem", action: "explode", args: [{ id: "1" }]) { success record } }`
			)
		)
		expect(result.data.stonecropAction).toEqual({ success: false, record: null })
	})
})

// ===========================================================================
// stonecropMeta
// ===========================================================================

describe('stonecropMeta', { tags: ['integration', 'graphql'] }, () => {
	it('returns doctype metadata', async () => {
		const result = await runQuery(`query { stonecropMeta(doctype: "ScItem") { name slug } }`)
		const meta = (result as any).data?.stonecropMeta
		expect(meta?.name).toBe('ScItem')
	})

	it('returns null for unknown doctype', async () => {
		const result = await runQuery(`query { stonecropMeta(doctype: "DoesNotExist") { name } }`)
		expect((result as any).data?.stonecropMeta).toBeNull()
	})
})

// ===========================================================================
// Fieldset container fields
// ===========================================================================

describe('Fieldset container fields', { tags: ['integration', 'graphql'] }, () => {
	it('fetches records and returns fieldset child data', async () => {
		const result = await runQuery(`query { stonecropRecords(doctype: "ScWidget") { data } }`)
		const records = (result as any).data?.stonecropRecords
		expect((result as any).errors).toBeUndefined()
		expect(records?.data).toHaveLength(2)
		expect(records?.data[0].itemName).toBe('Widget A')
		expect(records?.data[0].itemColor).toBe('blue')
	})

	it('fetches a single record with fieldset children via stonecropRecord', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScWidget", id: "1") { data } }`)
		expect((result as any).errors).toBeUndefined()
		const data = (result as any).data?.stonecropRecord?.data
		expect(data?.itemName).toBe('Widget A')
		expect(data?.itemColor).toBe('blue')
	})

	it('filters records by a fieldset child field', async () => {
		const result = await runQuery(
			`query { stonecropRecords(doctype: "ScWidget", filters: { itemColor: "blue" }) { data } }`
		)
		expect((result as any).errors).toBeUndefined()
		const records = (result as any).data?.stonecropRecords
		expect(records?.data).toHaveLength(1)
		expect(records?.data[0].itemName).toBe('Widget A')
	})

	it('orders records by a fieldset child field', async () => {
		const result = await runQuery(`query { stonecropRecords(doctype: "ScWidget", orderBy: "itemName_DESC") { data } }`)
		expect((result as any).errors).toBeUndefined()
		const data = (result as any).data?.stonecropRecords?.data
		expect(data[0].itemName).toBe('Widget B')
		expect(data[1].itemName).toBe('Widget A')
	})

	it('excludes Link fields inside a fieldset from the SELECT column list', async () => {
		// ScGadget has a `parts` Link field nested inside a Fieldset.
		// If collectColumns incorrectly includes it, this query throws
		// "column parts does not exist" — it should return cleanly instead.
		const result = await runQuery(`query { stonecropRecords(doctype: "ScGadget") { data } }`)
		expect((result as any).errors).toBeUndefined()
		const records = (result as any).data?.stonecropRecords
		expect(records?.data[0].gadgetName).toBe('Gadget One')
		expect(records?.data[0].parts).toBeUndefined()
	})

	it('excludes Display fields inside a fieldset from the SELECT column list', async () => {
		// ScProduct has a `priceDisplay` Display field inside a Fieldset.
		// sc_product has no price_display column — if collectColumns includes Display fields,
		// this throws "column price_display does not exist".
		const result = await runQuery(`query { stonecropRecords(doctype: "ScProduct") { data } }`)
		expect((result as any).errors).toBeUndefined()
		const records = (result as any).data?.stonecropRecords
		expect(records?.data).toHaveLength(1)
		expect(records?.data[0].productName).toBe('Product A')
		expect(records?.data[0].price).toBe(100)
		expect(records?.data[0].priceDisplay).toBeUndefined()
	})

	it('rejects a filter by fieldset container name', async () => {
		// basicInfo_fieldset is a Fieldset container in ScWidget — it has no DB column.
		// knownFields must be built from flattenFields so container names are never
		// accepted as filter fields. Before the fix, this would attempt a WHERE clause
		// on a non-existent column.
		const result = await runQuery(
			`query { stonecropRecords(doctype: "ScWidget", filters: { basicInfo_fieldset: "anything" }) { data } }`
		)
		const errors = (result as any).errors
		expect(errors).toBeDefined()
		expect(errors[0].message).toContain('Unknown filter field')
	})
})

// ===========================================================================
// actionHandlers registration — verified at schema build
// ===========================================================================

describe('actionHandlers registration', { tags: ['integration', 'graphql'] }, () => {
	// Each case builds its own schema, because the check runs during schema construction. The
	// doctypes registered in beforeAll are what it validates against.
	const buildWith = async (handlers: Record<string, Record<string, ActionHandler>>) => {
		const pgService = makePgService({ connectionString: inject('testDatabaseUrl') })
		try {
			await makeSchema({
				extends: [PostGraphileAmberPreset],
				plugins: [createStonecropPlugin({ actionHandlers: handlers })],
				pgServices: [pgService],
			})
		} finally {
			await pgService.release?.()
		}
	}

	const noop: ActionHandler = () => Promise.resolve(undefined)

	it('accepts a handler naming a real doctype and a real action', async () => {
		await expect(buildWith({ ScItem: { recalculate: noop } })).resolves.toBeUndefined()
	})

	it('refuses a handler for a doctype nothing registers', async () => {
		// The rename case: the doctype was renamed and its handlers were left behind. At dispatch
		// this is invisible — an action with a nextState still transitions and still reports
		// success, with the effect silently skipped.
		await expect(buildWith({ ScRenamed: { submit: noop } })).rejects.toThrow(
			/"ScRenamed": no doctype by that name is registered/
		)
	})

	it('refuses a handler for an action the doctype does not declare', async () => {
		await expect(buildWith({ ScItem: { recalculte: noop } })).rejects.toThrow(
			/"ScItem\.recalculte": the doctype declares no action by that key/
		)
	})

	it('refuses a slug-keyed registration, which resolves but could never fire', async () => {
		// `getMeta` falls back to matching a slug, so this names a real doctype — but dispatch reads
		// `actionHandlers[meta.name]`, so it would never be found. Reported as its own case because
		// the repair is to re-key it, not to add the doctype.
		await expect(buildWith({ 'sc-surrogate': { anything: noop } })).rejects.toThrow(
			/matches the doctype named "ScSurrogate" by slug/
		)
	})

	it('reports every offender at once', async () => {
		// A consumer with a rename to repair should see the whole list, not fix one and rebuild.
		await expect(buildWith({ ScGone: { a: noop }, ScItem: { b: noop, c: noop } })).rejects.toThrow(
			/3 registered action handlers cannot be reached/
		)
	})
})

// ===========================================================================
// Cross-doctype references — verified at schema build
// ===========================================================================

// ===========================================================================
// One-side link expansion — render mode decides whether a link expands at all.
//
// `resolveLinkRenderMode` is the single definition of that, consumed by the client resolver and
// by the SELECT column builder. The expansion loop used to not consult it, which broke both
// render modes in opposite directions: the expanding one could never resolve (its FK column is
// deliberately absent from the payload SELECT, so the read found `undefined`), and the inline one
// was expanded when it should not be, replacing a picker's id with the whole target record.
//
// sc_tag row 1 is ('urgent', item_id 1) and sc_item row 1 is 'Alpha'.
// ===========================================================================

describe('one-side link expansion', { tags: ['integration', 'graphql'] }, () => {
	it('expands a record-mode link whose FK column the payload SELECT omits', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScLinkExpand", id: "1") { data } }`)
		expect((result as any).errors).toBeUndefined()
		const data = (result as any).data?.stonecropRecord?.data
		// Not `null`: the relation exists and item_id is 1. Before the render-mode fix this was
		// null for every record of every doctype declaring an expanding one-side link.
		expect(data.itemId).toMatchObject({ id: 1, name: 'Alpha' })
	})

	it('leaves an inline link as the scalar id the picker needs', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScLinkInline", id: "1") { data } }`)
		expect((result as any).errors).toBeUndefined()
		const data = (result as any).data?.stonecropRecord?.data
		// An object here means the picker was handed a record where it expects an id to resolve
		// display text from.
		expect(data.itemId).toBe(1)
	})

	it('binds and returns an aliased link under its declared fieldname, not the map key', async () => {
		// ScLinkAliased keys the declaration `item` but binds field `itemId`. Both halves of the
		// one rule are load-bearing here: the FK is read via `fieldname ?? key`, and the result is
		// written under that same resolved name — which is where the client looks for it.
		const result = await runQuery(`query { stonecropRecord(doctype: "ScLinkAliased", id: "1") { data } }`)
		expect((result as any).errors).toBeUndefined()
		const data = (result as any).data?.stonecropRecord?.data
		expect(data.itemId).toMatchObject({ id: 1, name: 'Alpha' })
		// The map key must not become a payload field of its own.
		expect(data.item).toBeUndefined()
	})

	it('keeps the internal FK alias out of the payload', async () => {
		const result = await runQuery(`query { stonecropRecord(doctype: "ScLinkExpand", id: "1") { data } }`)
		const data = (result as any).data?.stonecropRecord?.data
		expect(Object.keys(data).filter(k => k.startsWith('__stonecropLinkFk_'))).toEqual([])
	})
})

// ===========================================================================
// includeNested — the boolean and the name list must mean the same thing.
//
// `includeNested: true` is the documented form and the one `DataClient` describes, but a lazy link
// was admitted by the `shouldInclude` gate and then dropped again a few lines later by a second
// test that only ever consulted the name list — `null` for the boolean form. The result was a
// partial record with nothing to say so.
//
// The three cases below are the whole truth table of that gate.
// ===========================================================================

describe('includeNested', { tags: ['integration', 'graphql'] }, () => {
	it('expands a lazy link when asked with the boolean', async () => {
		const result = await runQuery(
			`query { stonecropRecord(doctype: "ScLinkLazy", id: "1", options: { includeNested: true }) { data } }`
		)
		expect((result as any).errors).toBeUndefined()
		const data = (result as any).data?.stonecropRecord?.data
		expect(data.itemId).toMatchObject({ id: 1, name: 'Alpha' })
	})

	it('expands a lazy link when asked by name', async () => {
		// The control: this form always worked, which is what made the boolean's silence look like
		// "there is nothing there" rather than "the request was dropped".
		const result = await runQuery(
			`query { stonecropRecord(doctype: "ScLinkLazy", id: "1", options: { includeNested: ["itemId"] }) { data } }`
		)
		expect((result as any).errors).toBeUndefined()
		const data = (result as any).data?.stonecropRecord?.data
		expect(data.itemId).toMatchObject({ id: 1, name: 'Alpha' })
	})

	it('leaves a lazy link alone when nothing asked for it', async () => {
		// The half that must not change: `lazy` means "not in the initial query". Removing the
		// second guard must widen what an explicit request reaches, not make every link eager.
		const result = await runQuery(`query { stonecropRecord(doctype: "ScLinkLazy", id: "1") { data } }`)
		expect((result as any).errors).toBeUndefined()
		const data = (result as any).data?.stonecropRecord?.data
		expect(data.itemId).toBeUndefined()
	})
})

/** ScColumnless with its link bound to a field that either has a column or, when computed, does not. */
const columnless = (computed: boolean) => ({
	ScColumnless: {
		slug: 'sc-columnless',
		fields: [
			{ kind: 'field' as const, fieldname: 'id', component: 'ATextInput', primaryKey: true, label: 'ID' },
			{
				kind: 'field' as const,
				fieldname: 'virtualRef',
				component: 'ATextInput',
				label: 'Virtual',
				...(computed ? { computed: true } : {}),
			},
		],
		links: { virtualRef: { target: 'ScItem', cardinality: 'one' as const } },
	},
})

describe('doctype reference resolution', { tags: ['integration', 'graphql'] }, () => {
	const build = async () => {
		const pgService = makePgService({ connectionString: inject('testDatabaseUrl') })
		try {
			await makeSchema({
				extends: [PostGraphileAmberPreset],
				plugins: [createStonecropPlugin({})],
				pgServices: [pgService],
			})
		} finally {
			await pgService.release?.()
		}
	}

	it('accepts the registered doctypes, whose links all resolve', async () => {
		await expect(build()).resolves.toBeUndefined()
	})

	it('refuses a link whose target nothing registers, then accepts it once repaired', async () => {
		// The harm is silent without this: the link read is `getMeta(link.target)` followed by
		// `if (!targetMeta) continue`, so a typo drops the relation from the response and reads on
		// the wire as a record that legitimately has none.
		loadDoctypesFromObject({
			ScDangling: {
				slug: 'sc-dangling',
				fields: [],
				links: { orphan: { target: 'sc-nonesuch', cardinality: 'noneOrMany', backlink: 'danglingId' } },
			},
		})
		await expect(build()).rejects.toThrow(
			/ScDangling\.links\.orphan\.target: Link references unknown doctype: sc-nonesuch/
		)

		// Registering the target repairs it. This is the positive control — the same registry that
		// just failed now builds — and it is also how this case cleans up after itself, since the
		// registry is shared across the file and there is no removeDoctype.
		loadDoctypesFromObject({ ScNonesuch: { slug: 'sc-nonesuch', fields: [] } })
		await expect(build()).resolves.toBeUndefined()
	})

	it('refuses a link bound to a field with no column, before any read can fail on it', async () => {
		// Observed directly before this check existed: the read answered `column "virtual_ref" does
		// not exist` and returned null for the *whole record*, not merely the link — one malformed
		// declaration took down every read of the doctype, at runtime, with no mention of the link.
		loadDoctypesFromObject(columnless(true))
		await expect(build()).rejects.toThrow(/ScColumnless\.links\.virtualRef: .*no database column/)

		// Same name, same link, but the field now has a column — repairs it and cleans up.
		loadDoctypesFromObject(columnless(false))
		await expect(build()).resolves.toBeUndefined()
	})

	// Every read of the doctype would fail on it, naming the target rather than the link, so the build
	// names the link; the heading claims nothing about silence, since this one is anything but silent.
	it('refuses a link ordered by a field the target lacks, then accepts it once repaired', async () => {
		const orderedBy = (fieldname: string) => ({
			ScLinedOrderTypo: {
				slug: 'sc-lined-order-typo',
				fields: [],
				links: {
					lines: { target: 'ScLinedLine', cardinality: 'noneOrMany', backlink: 'lined_id', orderBy: { fieldname } },
				},
			},
		})
		loadDoctypesFromObject(orderedBy('postion'))
		const refusal = build()
		await expect(refusal).rejects.toThrow(
			/ScLinedOrderTypo\.links\.lines\.orderBy\.fieldname: Link "lines" orders its rows by "postion"/
		)
		await expect(refusal).rejects.not.toThrow(/silently/)

		loadDoctypesFromObject(orderedBy('position'))
		await expect(build()).resolves.toBeUndefined()
	})
})

// Every suite above shares `pool`'s single connection, so a server that answers one step late after
// a failure would fail the test after the failing one, under that test's name (#544).
describe('the test database after a failed query', { tags: ['integration'] }, () => {
	it('answers the next query on the same connection with its own result', async () => {
		const client = await pool.connect()
		try {
			await client.query('BEGIN')
			await expect(client.query('SELECT missing_column FROM sc_item WHERE id = $1', [1])).rejects.toThrow(
				/missing_column/
			)
			await client.query('ROLLBACK')

			const { rows } = await client.query<{ answer: number }>('SELECT $1::int AS answer', [42])
			expect(rows).toEqual([{ answer: 42 }])
		} finally {
			client.release()
		}
	})
})
