import type { ResolvedField, ResolvedLink, ResolvedScalar, ResolvedTable, ResolvedFieldset } from '@stonecrop/aform'
import { resolvedFieldsToColumns } from '@stonecrop/aform'
import type { DoctypeField, LinkDeclaration, TableViewConfig, ValueField } from '@stonecrop/schema'
import { componentLinkExpansion, resolveLinkRenderMode, toSlug } from '@stonecrop/schema'
import { Router } from 'vue-router'

import { checkPrefill, composeNewRecord } from './compose-new-record'
import Doctype from './doctype'
import { expandedLink, linksByFieldname } from './record-fields'
import type { ComposeNewRecordOptions, ComposeNewRecordResult, DefaultsData, DefaultsSource } from './types/defaults'
import { RouteContext } from './types/registry'

/**
 * Stonecrop Registry class
 * @public
 */
export default class Registry {
	/**
	 * The root Registry instance
	 */
	static _root: Registry

	/**
	 * The name of the Registry instance
	 *
	 * @defaultValue 'Registry'
	 */
	readonly name: string = 'Registry'

	/**
	 * The registry property contains a collection of doctypes
	 *
	 * @defaultValue `{}`
	 * @see {@link Doctype}
	 */
	readonly registry: Record<string, Doctype> = {}

	/**
	 * Reverse index: backlink fieldname → list of \{ doctype slug, link fieldname \}.
	 * Multiple doctypes can declare a link with the same backlink name, so each key
	 * maps to an array. Built at schema load time for O(1) ancestor lookups.
	 *
	 * @defaultValue `new Map()`
	 * @internal
	 */
	private _ancestorIndex: Map<string, Array<{ slug: string; fieldname: string }>> = new Map()

	/**
	 * Whether the ancestor index needs rebuilding
	 *
	 * @defaultValue `true`
	 * @internal
	 */
	private _ancestorIndexDirty: boolean = true

	/**
	 * The app's starting values for each doctype, by slug: one registration per doctype (functions allowed).
	 * @internal
	 */
	private registeredDefaults = new Map<string, DefaultsSource>()

	/**
	 * Values held for each doctype's next new record, by slug, until its form takes them.
	 * @internal
	 */
	private prefilledDrafts = new Map<string, { [field: string]: DefaultsData }>()

	/**
	 * The Vue router instance
	 * @see {@link https://router.vuejs.org/}
	 */
	readonly router?: Router

	/**
	 * Creates a new Registry instance (singleton pattern)
	 * @param router - Optional Vue router instance for route management
	 * @param getMeta - Optional function to fetch doctype metadata from an API
	 */
	constructor(router?: Router, getMeta?: (routeContext: RouteContext) => Doctype | Promise<Doctype>) {
		if (Registry._root) {
			return Registry._root
		}
		Registry._root = this
		this.router = router
		this.getMeta = getMeta
		return this
	}

	/**
	 * The getMeta function fetches doctype metadata from an API based on route context
	 * @see {@link Doctype}
	 */
	getMeta?: (routeContext: RouteContext) => Doctype | Promise<Doctype>

	/**
	 * Get doctype metadata
	 * @param doctype - The doctype to fetch metadata for
	 * @returns The doctype metadata
	 * @see {@link Doctype}
	 */
	addDoctype(doctype: Doctype) {
		if (!(doctype.slug in this.registry)) {
			this.registry[doctype.slug] = doctype
			this._ancestorIndexDirty = true
		}

		// Field triggers are registered imperatively, by the app, via the FieldTriggerEngine's own
		// `registerDoctypeActions`. A doctype used to be able to declare them too, but that path
		// could not survive the wire — neither the Zod gate nor the SDL carries such a map — so it
		// only ever worked for a host bypassing both, and it left two public `runAction` methods
		// meaning opposite things. Registering here would also overwrite an app's imperative
		// registration, since `registerDoctypeActions` sets the maps even when handed nothing.

		if (doctype.component && this.router && !this.router.hasRoute(doctype.doctype)) {
			this.router.addRoute({
				path: `/${doctype.slug}`,
				name: doctype.slug,
				component: doctype.component,
			})
		}
	}

	/**
	 * Resolve a Doctype's authoring schema into a rendered schema array suitable for AForm.
	 *
	 * Transforms `DoctypeField[]` (authoring space) → `ResolvedField[]` (rendering space):
	 *
	 * - `kind: 'field'` (not Link) → `ResolvedScalar`
	 *
	 * - `kind: 'field'` (Link, no declaration) → `ResolvedScalar` with `component: 'AFormLink'`
	 *
	 * - `kind: 'field'` (Link, `noneOrMany`/`atLeastOne`) → `ResolvedTable`
	 *
	 * - `kind: 'field'` (Link, `one`/`atMostOne`) → `ResolvedLink`
	 *
	 * - `kind: 'fieldset'` → `ResolvedFieldset` (children resolved recursively)
	 *
	 * - `kind: 'table'` → `ResolvedTable` (columns as `ColumnSchema[]`)
	 *
	 * Circular references are protected against via the `visited` set.
	 *
	 * @param doctype - The doctype to resolve
	 * @param visited - Internal — set of already-visited doctype slugs for cycle detection
	 * @returns A resolved schema array ready for AForm
	 *
	 * @public
	 */
	resolveSchema(doctype: Doctype, visited?: Set<string>): ResolvedField[] {
		const seen = visited ?? new Set<string>()
		const slug = doctype.slug

		// Prevent circular resolution — return all ValueField entries as scalars (link not expanded)
		if (seen.has(slug)) {
			const fallback: DoctypeField[] = doctype.schema ? doctype.schema.toArray() : []
			return fallback
				.filter((f): f is ValueField => f.kind === 'field')
				.map(({ cardinality: _c, ...rest }): ResolvedScalar => rest)
		}
		seen.add(slug)

		const schemaArray: DoctypeField[] = doctype.schema ? doctype.schema.toArray() : []

		const result = this.resolveFields(schemaArray, linksByFieldname(doctype), seen)
		seen.delete(slug)
		return result
	}

	/**
	 * Recursively resolve a `DoctypeField[]`, fieldset children included, using the provided link context.
	 * @internal
	 */
	private resolveFields(
		fields: DoctypeField[],
		links: Map<string, LinkDeclaration>,
		visited: Set<string>
	): ResolvedField[] {
		const resolved: ResolvedField[] = []

		for (const field of fields) {
			// A field is a link when it carries `doctype` (the marker) or has a LinkDeclaration.
			const linkDecl = field.kind === 'field' ? links.get(field.fieldname) : undefined
			if (field.kind === 'field' && (linkDecl || field.doctype)) {
				const link = linkDecl
				// The declaration's target wins over the field's own `doctype`.
				const linkTarget = link?.target ?? field.doctype
				const expanded = expandedLink(this, field, links)

				if (!expanded) {
					const { cardinality: _c, ...rest } = field
					// An undeclared link, or a declared one whose component renders an inline picker,
					// stays a scalar: the target is not expanded, it only needs the slug for async
					// display-text resolution and navigation.
					if (!link || resolveLinkRenderMode(link, field.component) === 'inline') {
						resolved.push({
							...rest,
							component: rest.component || 'AFormLink',
							...(linkTarget !== undefined ? { doctype: linkTarget } : {}),
						})
					} else {
						// Target not registered — copy as scalar
						resolved.push({ ...rest })
					}
					continue
				}

				const childSchema = this.resolveSchema(expanded.target, new Set(visited))
				const { options: _opt, cardinality: _card, kind: _kind, ...fieldRest } = field

				if (expanded.mode === 'table') {
					resolved.push(
						this.buildTableConfig(field, childSchema, expanded.link.component, expanded.target.recordIdField)
					)
				} else {
					const linkEntry: ResolvedLink = {
						...fieldRest,
						kind: 'link',
						label: fieldRest.label || field.fieldname,
						component: expanded.link.component || fieldRest.component || 'AForm',
						schema: childSchema,
					}
					resolved.push(linkEntry)
				}
			} else if (field.kind === 'fieldset') {
				const resolvedChildren = this.resolveFields(field.schema, links, visited)
				const { schema: _s, ...fieldRest } = field
				const fieldsetEntry: ResolvedFieldset = {
					...fieldRest,
					schema: resolvedChildren,
				}
				resolved.push(fieldsetEntry)
			} else if (field.kind === 'table') {
				// Inline table — columns become ColumnSchema[], add default config
				const { columns, config, ...fieldRest } = field
				const tableEntry: ResolvedTable = {
					...fieldRest,
					kind: 'table',
					component: fieldRest.component || 'ATable',
					schema: columns,
					config: config ?? { view: 'list' },
				}
				resolved.push(tableEntry)
			} else {
				// Scalar field (kind: 'field', not a link) — strip cardinality.
				// A link-rendering component with nothing to point at renders an empty picker (or an
				// empty embedded form), which is indistinguishable from "the record has no value".
				// Link-ness comes from `doctype`/`links`, so this is a field that named a link
				// component and forgot the target.
				if (field.kind === 'field' && componentLinkExpansion(field.component)) {
					console.warn(
						`[Stonecrop] Field "${field.fieldname}" renders with "${field.component}", which is a link component, ` +
							`but the field is not a link: it has no \`doctype\` and no \`links\` declaration. It will render ` +
							`as a plain field. Add \`"doctype": "<doctype-slug>"\` to the field definition.`
					)
				}
				const { cardinality: _c, ...rest } = field
				resolved.push({ ...rest })
			}
		}

		return resolved
	}

	/**
	 * Build a `ResolvedTable` from a resolved Link field with many cardinality.
	 * Columns come from {@link @stonecrop/aform#resolvedFieldsToColumns}, the shared definition of
	 * which resolved fields a cell can render. The table's `identityField` is the row doctype's key.
	 * @internal
	 */
	private buildTableConfig(
		field: ValueField,
		childSchema: ResolvedField[],
		component: string | undefined,
		identityField: string
	): ResolvedTable {
		const columns = resolvedFieldsToColumns(childSchema)

		const config: TableViewConfig = field.config
			? { fullWidth: true, ...field.config }
			: { view: 'list', fullWidth: true }
		const { options: _opt, cardinality: _card, ...fieldRest } = field

		return {
			...fieldRest,
			kind: 'table',
			label: fieldRest.label || field.fieldname,
			component: component || fieldRest.component || 'ATable',
			schema: columns,
			config,
			identityField,
		}
	}

	/**
	 * The shape of a new record before any starting value: the containers its fields need, and no values.
	 * Narrows by `kind` discriminator for precise branch selection.
	 *
	 * - `kind: 'table'` → `[]`
	 *
	 * - `kind: 'link'` → the embedded record, built the same way
	 *
	 * - `kind: 'fieldset'` → its children, at the top level of the record: a fieldset is layout
	 *
	 * - `kind: 'field'` → no key at all
	 *
	 * Starting values (the doctype's `defaults` and the app's) are laid over this.
	 *
	 * @param schema - The resolved schema array to derive the record from
	 * @returns A plain object holding each table and embedded record, and no field values
	 * @public
	 */
	initializeRecord(schema: ResolvedField[]): Record<string, any> {
		const record: Record<string, any> = {}

		for (const field of schema) {
			if (field.kind === 'table') {
				record[field.fieldname] = []
			} else if (field.kind === 'link') {
				record[field.fieldname] = this.initializeRecord(field.schema)
			} else if (field.kind === 'fieldset') {
				Object.assign(record, this.initializeRecord(field.schema))
			}
			// A plain field gets no value, so a save leaves its column to the database's default. Never seed an
			// empty one: an insert stores `''`, 0, false or null over that default.
		}

		return record
	}

	/**
	 * Get a registered doctype by slug
	 * @param slug - The doctype slug to look up
	 * @returns The Doctype instance if found, or undefined
	 * @public
	 */
	getDoctype(slug: string): Doctype | undefined {
		return this.registry[slug]
	}

	/**
	 * Get all links declared on a doctype.
	 *
	 * @param doctypeSlug - The doctype slug to get links for
	 * @returns Array of link declarations with fieldname, or empty array if none
	 *
	 * @example
	 * ```ts
	 * const links = registry.getDescendantLinks('recipe')
	 * // [{ fieldname: 'tasks', target: 'recipe-task', cardinality: 'noneOrMany', backlink: 'recipe' }]
	 * ```
	 *
	 * @public
	 */
	getDescendantLinks(doctypeSlug: string): Array<LinkDeclaration & { fieldname: string }> {
		const doctype = this.registry[doctypeSlug]
		if (!doctype?.links) return []

		return Object.entries(doctype.links).map(([fieldname, link]) =>
			Object.assign({}, link, {
				fieldname,
			})
		)
	}

	/**
	 * Get links on other doctypes that target the given doctype.
	 *
	 * @param doctypeSlug - The doctype slug to find ancestor links for
	 * @returns Array of link declarations with fieldname and declaring doctype slug, or empty array
	 *
	 * @example
	 * ```ts
	 * const ancestors = registry.getAncestorLinks('recipe-task')
	 * // [{ fieldname: 'tasks', target: 'recipe-task', cardinality: 'noneOrMany', backlink: 'recipe', doctype: 'recipe' }]
	 * ```
	 *
	 * @public
	 */
	getAncestorLinks(doctypeSlug: string): Array<LinkDeclaration & { fieldname: string; doctype: string }> {
		this._ensureAncestorIndex()

		const results: Array<LinkDeclaration & { fieldname: string; doctype: string }> = []

		for (const [_backlink, entries] of this._ancestorIndex) {
			for (const { slug: declaringSlug, fieldname } of entries) {
				const declaringDoctype = this.registry[declaringSlug]
				if (!declaringDoctype?.links) continue

				const link = declaringDoctype.links[fieldname]
				if (link?.target === doctypeSlug) {
					results.push({
						...link,
						fieldname,
						doctype: declaringSlug,
					})
				}
			}
		}

		return results
	}

	/**
	 * Ensure the ancestor index is up to date
	 * @internal
	 */
	private _ensureAncestorIndex(): void {
		if (!this._ancestorIndexDirty) return
		this._ancestorIndexDirty = false
		this._ancestorIndex.clear()

		for (const [slug, doctype] of Object.entries(this.registry)) {
			if (!doctype.links) continue
			for (const [fieldname, link] of Object.entries(doctype.links)) {
				if (link.backlink) {
					const existing = this._ancestorIndex.get(link.backlink)
					if (existing) {
						existing.push({ slug, fieldname })
					} else {
						this._ancestorIndex.set(link.backlink, [{ slug, fieldname }])
					}
				}
			}
		}
	}

	/**
	 * Register the app's starting values for a doctype, by its name or its slug (typically from app bootstrap).
	 * Either one is keyed the way {@link Doctype.slug} is, so `'OrderItem'` and `'order-item'` register for the
	 * same doctype, whether or not it has been added yet.
	 *
	 * They apply over the doctype's own `defaults` for every new record, and a function here runs for each one, so
	 * it can work out what a doctype file cannot (today's date, a value looked up for the user's company). A doctype
	 * takes one registration: a second replaces the first, with a warning.
	 * @public
	 */
	registerDefaults(doctype: string, source: DefaultsSource): void {
		const slug = toSlug(doctype)
		if (this.registeredDefaults.has(slug)) {
			console.warn(
				`[stonecrop] Defaults for "${slug}" were registered again; the new registration replaces the old one.`
			)
		}
		this.registeredDefaults.set(slug, source)
	}

	/**
	 * @internal
	 */
	getRegisteredDefaults(slug: string): DefaultsSource | undefined {
		return this.registeredDefaults.get(slug)
	}

	/**
	 * Hold values for a doctype's next new record, by any name it is registered under, so its form opens filled in;
	 * the caller then opens that form. The doctype must be registered already, and so must every doctype its tables
	 * and embedded records hold, or what they hold is copied unchecked. The values are checked against its fields and
	 * copied; values its fields cannot hold, or anything that is not plain data, throw and change nothing. A field
	 * given as `undefined` is skipped, and a later call for the same doctype replaces an earlier one.
	 * @public
	 */
	prefillDraft(doctype: string, values: Record<string, unknown>): void {
		const target = this.getDoctype(toSlug(doctype))
		if (!target) throw new Error(`Couldn't open a new ${doctype}: no doctype by that name is registered.`)
		this.prefilledDrafts.set(target.slug, checkPrefill(this, target, values))
	}

	/**
	 * Take the values held for a doctype's next new record, by any name it is registered under, so no later form
	 * opens with them. Desktop passes them to {@link Registry.composeNewRecord} as `prefill`.
	 * @public
	 */
	takePrefill(doctype: string): { [field: string]: DefaultsData } | undefined {
		const slug = this.getDoctype(toSlug(doctype))?.slug ?? toSlug(doctype)
		const values = this.prefilledDrafts.get(slug)
		this.prefilledDrafts.delete(slug)
		return values
	}

	/**
	 * Compose a new record, once, from every starting value. See {@link composeNewRecord}.
	 * @public
	 */
	composeNewRecord(doctype: Doctype, options?: ComposeNewRecordOptions): Promise<ComposeNewRecordResult> {
		return composeNewRecord(this, doctype, options)
	}

	// TODO: should we allow clearing the registry at all?
	// clear() {
	// 	this.registry = {}
	// 	if (this.router) {
	// 		const routes = this.router.getRoutes()
	// 		for (const route of routes) {
	// 			if (route.name) {
	// 				this.router.removeRoute(route.name)
	// 			}
	// 		}
	// 	}
	// }
}
