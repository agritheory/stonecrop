import { defineStore } from 'pinia'
import { componentCategory } from '@stonecrop/schema'
import type { BadgeDescriptor } from '@stonecrop/schema'
import { compareSemver, formatTimeOfDay, fromISODate, parseTimeOfDay } from '@stonecrop/utilities'
import { Temporal } from 'temporal-polyfill'
import { type CSSProperties, computed, ref, toRaw, watch } from 'vue'

import { linkSearchableText } from '../linkSearchableText'
import type {
	CellContext,
	ConnectionHandle,
	ConnectionPath,
	GanttBarInfo,
	GanttDragEvent,
	TableColumn,
	TableConfig,
	TableDisplay,
	CellShellBounds,
	TableModal,
	TableRow,
} from '../types'
import { resolveFilterType } from '../resolveFilterType'
import { isTableTuplePickerModal, tableTuplePickerModalComponent } from '../tuplePickerModal'
import {
	formatCurrency,
	formatQuantity,
	formatRichText,
	generateHash,
	isTreeConfig,
	offeredRowActions,
	rowActionsTheViewLacks,
} from '../utils'

/**
 * Represents the state of a single filter
 * @public
 */
export interface FilterState {
	/** The main filter value */
	value: any
	/** Start value for date range filters */
	startValue?: any
	/** End value for date range filters */
	endValue?: any
}

/**
 * Record mapping column indices to their filter states
 * @public
 */
export type FilterStateRecord = Record<number, FilterState>

// Quantity and currency columns, as their component declares, hold composite values (see `QuantityValue` and
// `CurrencyValue` in `@stonecrop/aform`). Rows may be entered in one unit but compared in a common baseline:
// `stockQty` for quantities, `baseAmount` for currencies, or the entered `qty` or `amount` when baseline figures are
// missing. An emptied one has neither, and compares as a blank cell does. Other cells compare as they are.
function comparableValue(cellValue: unknown, column: TableColumn): unknown {
	const category = componentCategory(column.component)
	// A rich-text document compares by the text it shows, not as `[object Object]`.
	if (category === 'richtext') return formatRichText(cellValue)
	if (category !== 'quantity' && category !== 'currency') return cellValue
	const field = (key: string) =>
		cellValue !== null && typeof cellValue === 'object' && key in cellValue ? Reflect.get(cellValue, key) : undefined
	return category === 'quantity' ? (field('stockQty') ?? field('qty')) : (field('baseAmount') ?? field('amount'))
}

/**
 * The id of a Gantt bar, from the row and column its cell sits in. Arrows name their bars by it.
 * @internal
 */
export const ganttBarId = (rowIndex: number, colIndex: number) => `gantt-bar-row-${rowIndex}-col-${colIndex}`

/** The row and column a Gantt bar's id names, or undefined for an id `ganttBarId` did not make. */
const parseGanttBarId = (barId: string): { rowIndex: number; colIndex: number } | undefined => {
	const match = /^gantt-bar-row-(\d+)-col-(\d+)$/.exec(barId)
	return match ? { rowIndex: Number(match[1]), colIndex: Number(match[2]) } : undefined
}

/**
 * The id of the handle at one end of a Gantt bar.
 * @internal
 */
export const ganttHandleId = (barId: string, side: 'left' | 'right') => `${barId}-connection-${side}`

/** The id of the arrow between two handles. */
const connectionPathId = (fromHandleId: string, toHandleId: string) => `connection-${fromHandleId}-${toHandleId}`

function isNodeOpen(rowIndex: number, treeDisplay: TableDisplay[]): boolean {
	const row = treeDisplay[rowIndex]
	if (row.isRoot) {
		return true // Root nodes are always open
	}

	if (row.parent === null || row.parent === undefined) {
		return true
	}

	const parentIndex = row.parent
	if (parentIndex < 0 || parentIndex >= treeDisplay.length) {
		return false
	}

	const parent = treeDisplay[parentIndex]
	// Node is open if parent's children are open AND parent itself is open
	return (parent.childrenOpen || false) && isNodeOpen(parentIndex, treeDisplay)
}

/**
 * The `YYYY-MM-DD` day a date cell shows as: a day column's day, a date-time's day in the user's zone,
 * and for a column declaring no date component, the UTC day its value parses to. Undefined when the
 * cell holds no date.
 */
function dayOfCell(cellValue: unknown, column: TableColumn): string | undefined {
	const category = componentCategory(column.component)
	if (category === 'date') return fromISODate(String(cellValue))?.toString()

	const epochMilliseconds = new Date(String(cellValue)).getTime()
	if (isNaN(epochMilliseconds)) return undefined
	// Not the user's zone for an undeclared value: a bare `YYYY-MM-DD` parses as UTC midnight, a day early west of UTC.
	const zone = category === 'datetime' ? Temporal.Now.timeZoneId() : 'UTC'
	return Temporal.Instant.fromEpochMilliseconds(epochMilliseconds).toZonedDateTimeISO(zone).toPlainDate().toString()
}

/**
 * Whether a time cell matches a text filter. The cell is searched as it shows (`2:05 PM`, so `PM` finds the
 * afternoon), and a filter that reads as a time also finds the same time however it is written (`14:05`).
 */
function timeCellMatches(cellValue: unknown, filterText: string): boolean {
	const time = typeof cellValue === 'string' ? parseTimeOfDay(cellValue) : undefined
	if (!time) return false
	if (formatTimeOfDay(time).toLowerCase().includes(filterText.trim().toLowerCase())) return true
	const wanted = parseTimeOfDay(filterText)
	return wanted !== undefined && Temporal.PlainTime.compare(time, wanted) === 0
}

function applyFilter(cellValue: any, filter: FilterState, column: TableColumn): boolean {
	const filterType = resolveFilterType(column)
	const value = filter.value

	if (!value && filterType !== 'dateRange' && filterType !== 'checkbox') return true

	switch (filterType) {
		case 'text': {
			// A time column with its own `format` shows its own text, so it keeps the plain text filter, as its cell
			// keeps its own editing.
			if (!column.linkDoctype && !column.format && componentCategory(column.component) === 'time') {
				return timeCellMatches(cellValue, String(value))
			}
			const searchableText = column.linkDoctype
				? linkSearchableText(cellValue)
				: componentCategory(column.component) === 'richtext'
					? formatRichText(cellValue)
					: typeof cellValue === 'object' && cellValue !== null
						? Object.values(cellValue).join(' ')
						: String(cellValue || '')
			return searchableText.toLowerCase().includes(String(value).toLowerCase())
		}

		case 'number': {
			const numValue = Number(comparableValue(cellValue, column))
			const filterNum = Number(value)
			return !isNaN(numValue) && !isNaN(filterNum) && numValue === filterNum
		}

		case 'select':
			return cellValue === value

		case 'checkbox':
			// For checkbox filter, if checked (true), show only truthy values
			// If unchecked (false/undefined), show all values
			if (value === true) {
				return !!cellValue
			}
			return true

		case 'date':
			return dayOfCell(cellValue, column) === String(value)

		case 'dateRange': {
			const startValue = filter.startValue
			const endValue = filter.endValue
			if (!startValue && !endValue) return true

			const cellDay = dayOfCell(cellValue, column)
			if (cellDay === undefined) return false
			// `YYYY-MM-DD` days compare in date order as strings, and both ends are included.
			if (startValue && cellDay < String(startValue)) return false
			if (endValue && cellDay > String(endValue)) return false

			return true
		}

		default:
			return true
	}
}

/**
 * Compute the CSS indentation for a tree-table cell. Pure helper (captures no store state);
 * imported directly by cell components rather than exposed on the store's public return.
 * @internal
 */
export function getIndent(colIndex: number, indentLevel?: number): string {
	if (indentLevel && colIndex === 0 && indentLevel > 0) {
		return `${indentLevel}ch`
	} else {
		return 'inherit'
	}
}

/**
 * The tree rows `matches` together with every ancestor of each, in table order. A `parent` that isn't a row
 * index is ignored, and a parent cycle stops the walk at the first row seen twice.
 * @internal
 */
function withAncestors(
	rows: TableRow[],
	matches: Array<{ originalIndex: number }>
): Array<TableRow & { originalIndex: number }> {
	const shown = new Set<number>()
	for (const match of matches) {
		let index: number | null | undefined = match.originalIndex
		while (
			typeof index === 'number' &&
			Number.isInteger(index) &&
			index >= 0 &&
			index < rows.length &&
			!shown.has(index)
		) {
			shown.add(index)
			index = rows[index].parent
		}
	}
	const kept: Array<TableRow & { originalIndex: number }> = []
	rows.forEach((row, originalIndex) => {
		if (shown.has(originalIndex)) kept.push({ ...row, originalIndex })
	})
	return kept
}

/**
 * Sort tree rows among their siblings, keeping every row directly under its parent. Rows are grouped by
 * `parent` (an original row index), each group is sorted with `compare`, and the tree is walked depth-first.
 * A row whose parent isn't among `rows` (a parent index that names no row) is treated as a root.
 * @internal
 */
function sortTree<T extends TableRow & { originalIndex: number }>(rows: T[], compare: (a: T, b: T) => number): T[] {
	const present = new Set(rows.map(row => row.originalIndex))

	const children = new Map<number, T[]>()
	const roots: T[] = []
	for (const row of rows) {
		const parent = row.parent
		if (parent === null || parent === undefined || !present.has(parent)) {
			roots.push(row)
		} else {
			const siblings = children.get(parent)
			if (siblings) siblings.push(row)
			else children.set(parent, [row])
		}
	}

	const sorted: T[] = []
	const visited = new Set<number>()
	const visit = (siblings: T[]) => {
		for (const row of siblings.toSorted(compare)) {
			if (visited.has(row.originalIndex)) continue
			visited.add(row.originalIndex)
			sorted.push(row)
			const rowChildren = children.get(row.originalIndex)
			if (rowChildren) visit(rowChildren)
		}
	}
	visit(roots)

	// Rows caught in a parent cycle are never reached from a root; keep them rather than drop them.
	if (sorted.length < rows.length) {
		visit(rows.filter(row => !visited.has(row.originalIndex)))
	}

	return sorted
}

/**
 * Create a table store
 * @param initData - Initial data for the table store
 * @returns table store instance
 * @public
 */
export const createTableStore = (initData: {
	columns: TableColumn[]
	rows: TableRow[]
	id?: string
	config?: TableConfig
	identityField?: string
	modal?: TableModal
	linkResolver?: ((doctype: string, id: string) => Promise<string | undefined>) | null
}) => {
	const id = initData.id || generateHash()
	const linkResolver = initData.linkResolver ?? null
	const createStore = defineStore(`table-${id}`, () => {
		const createDisplayObject = () => {
			const defaultDisplay: TableDisplay[] = [Object.assign({}, { rowModified: false })]

			// TODO: (typing) is this type correct for the parent set?
			const parents = new Set<string | number>()
			for (let rowIndex = 0; rowIndex < rows.value.length; rowIndex++) {
				const row = rows.value[rowIndex]
				if (row.parent !== null && row.parent !== undefined) {
					parents.add(row.parent)
				}
			}

			// Helper function to check if a row has gantt data
			const hasGanttData = (rowIndex: number): boolean => {
				return rows.value[rowIndex]?.gantt !== undefined
			}

			// Helper function to check if any descendant has gantt data
			const hasGanttDescendant = (rowIndex: number): boolean => {
				for (let i = 0; i < rows.value.length; i++) {
					if (rows.value[i].parent === rowIndex) {
						if (hasGanttData(i) || hasGanttDescendant(i)) {
							return true
						}
					}
				}
				return false
			}

			// Helper function to determine if children should be open based on expansion mode
			const shouldChildrenBeOpen = (rowIndex: number): boolean => {
				const currentConfig = config.value
				const expansionMode = isTreeConfig(currentConfig) ? currentConfig.defaultTreeExpansion : undefined

				if (!expansionMode) return true // Default behavior - start expanded (leaf mode)

				switch (expansionMode) {
					case 'root':
						return false // Only root nodes are visible, all children start collapsed
					case 'branch':
						// Only expand if this node leads to gantt nodes OR if this node itself has gantt data AND has gantt children
						return hasGanttDescendant(rowIndex)
					case 'leaf':
						return true // All nodes should be expanded
					default:
						return true // Default to expanded if unknown mode
				}
			}

			for (let rowIndex = 0; rowIndex < rows.value.length; rowIndex++) {
				const row = rows.value[rowIndex]
				const isRootNode = row.parent === null || row.parent === undefined
				const isParentNode = parents.has(rowIndex)

				defaultDisplay[rowIndex] = {
					childrenOpen: shouldChildrenBeOpen(rowIndex),
					expanded: false,
					indent: row.indent || 0,
					isParent: isParentNode,
					isRoot: isRootNode,
					rowModified: false,
					open: isRootNode, // This will be recalculated later for non-root nodes
					parent: row.parent,
				}
			}

			return defaultDisplay
		}

		// state
		const columns = ref(initData.columns)
		const rows = ref(initData.rows)
		const config = ref<TableConfig>(initData.config || {})
		// The field that holds a row's identity, as the table's `identityField` names it.
		const identityField = ref(initData.identityField)

		// Each row has a key the table gives it, held in `rowKeys` in the same order as `rows`, and the state the table
		// keeps per row is kept by that key, so it follows its row through every action and every hand-back.
		let lastKey = 0
		const newKey = () => `row-${++lastKey}`
		const rowKeys = ref<string[]>(initData.rows.map(() => newKey()))
		// A row written straight into `rows`, past the store's functions, gets a key when it is first read by key, and
		// before the table draws it.
		const addMissingKeys = () => {
			const missing = rows.value.length - rowKeys.value.length
			if (missing > 0) rowKeys.value = [...rowKeys.value, ...Array.from({ length: missing }, () => newKey())]
		}
		watch(
			() => rows.value.length,
			length => {
				addMissingKeys()
				if (rowKeys.value.length > length) rowKeys.value = rowKeys.value.slice(0, length)
			}
		)
		const keyAt = (rowIndex: number) => {
			addMissingKeys()
			return rowKeys.value[rowIndex]
		}

		// Track row modifications and expand states separately from the computed display
		const rowModifications = ref<Record<string, boolean>>({})
		const rowExpandStates = ref<Record<string, { childrenOpen?: boolean; expanded?: boolean }>>({})

		const table = computed(() => {
			const tableData: Record<string, any> = {}
			for (const [colIndex, column] of columns.value.entries()) {
				for (const [rowIndex, row] of rows.value.entries()) {
					tableData[`${colIndex}:${rowIndex}`] = row[column.name]
				}
			}
			return tableData
		})

		const display = computed({
			get: () => {
				const baseDisplay = createDisplayObject()

				// Apply persistent modifications and expand states
				for (let i = 0; i < baseDisplay.length; i++) {
					const key = rowKeys.value[i]
					if (rowModifications.value[key]) {
						baseDisplay[i].rowModified = rowModifications.value[key]
					}
					const expandState = rowExpandStates.value[key]
					if (expandState) {
						if (expandState.childrenOpen !== undefined) {
							baseDisplay[i].childrenOpen = expandState.childrenOpen
						}
						if (expandState.expanded !== undefined) {
							baseDisplay[i].expanded = expandState.expanded
						}
					}
				}

				// Calculate 'open' property for tree view based on parent's childrenOpen state
				if (isTreeView.value) {
					// Helper function to check if all ancestors are open

					for (let i = 0; i < baseDisplay.length; i++) {
						const row = baseDisplay[i]
						if (!row.isRoot) {
							baseDisplay[i].open = isNodeOpen(i, baseDisplay)
						}
					}
				}

				return baseDisplay
			},
			set: (newDisplay: TableDisplay[]) => {
				// Only update if the new display is different from the current one; also avoids recursive updates
				if (JSON.stringify(newDisplay) !== JSON.stringify(display.value)) {
					display.value = newDisplay
				}
			},
		})

		const modal = ref<TableModal>(initData.modal || { visible: false })
		const updates = ref<Record<string, string>>({})
		const ganttBars = ref<GanttBarInfo[]>([])
		const connectionHandles = ref<ConnectionHandle[]>([])
		const connectionPaths = ref<ConnectionPath[]>([])
		const sortState = ref<{ column: number | null; direction: 'asc' | 'desc' | null }>({
			column: null,
			direction: null,
		})
		const filterState = ref<FilterStateRecord>({})

		// getters
		const hasPinnedColumns = computed(() => columns.value.some(col => col.pinned))
		const isGanttView = computed(() => config.value.view === 'gantt' || config.value.view === 'tree-gantt')
		const isTreeView = computed(() => isTreeConfig(config.value))
		const isDependencyGraphEnabled = computed(() => {
			const currentConfig = config.value
			return currentConfig.view === 'gantt' || currentConfig.view === 'tree-gantt'
				? currentConfig.dependencyGraph !== false
				: true
		})

		const numberedRowWidth = computed(() => {
			const indent = Math.ceil(rows.value.length / 100 + 1)
			return `${indent}ch`
		})

		const zeroColumn = computed(() =>
			config.value.view ? ['list', 'tree', 'tree-gantt', 'list-expansion'].includes(config.value.view) : false
		)

		// Whether rows show a row-actions column: row actions are on and the config chooses at least one the view
		// offers, as a column of buttons that open an empty menu would offer something that does nothing (#634).
		const hasRowActions = computed(
			() => !!config.value.rowActions?.enabled && offeredRowActions(config.value).length > 0
		)

		// Actions the config lists that its view doesn't offer are left out of the menu and named once in the console,
		// whether the config is replaced or changed in place.
		const lackingRowActions = computed(() => rowActionsTheViewLacks(config.value).join(', '))
		watch(
			lackingRowActions,
			lacking => {
				if (!lacking) return
				console.error(
					isTreeView.value
						? `ATable: a tree table doesn't offer the row actions ${lacking}; it offers addChild and addSibling.`
						: `ATable: only a tree table offers the row actions ${lacking}.`
				)
			},
			{ immediate: true }
		)

		// How many cells one rendered row spans: data columns, the index/chevron column (`zeroColumn`) and the
		// row-actions column when shown (`hasRowActions`). Every full-width row (empty state, footer,
		// expanded panel) reads this.
		const columnCount = computed(
			() => columns.value.length + (zeroColumn.value ? 1 : 0) + (hasRowActions.value ? 1 : 0)
		)

		// How the active sort orders two rows, or null when no sort is active.
		const sortCompare = computed(() => {
			if (sortState.value.column === null || !sortState.value.direction) return null
			const column = columns.value[sortState.value.column]
			const direction = sortState.value.direction

			const compare = (a: TableRow, b: TableRow) => {
				let aVal = comparableValue(a[column.name], column)
				let bVal = comparableValue(b[column.name], column)

				if (aVal === null || aVal === undefined) aVal = ''
				if (bVal === null || bVal === undefined) bVal = ''

				// By version precedence, the order the `semver` Postgres type sorts in: 1.2.0 before 1.10.0.
				if (componentCategory(column.component) === 'semver') {
					const cmp = compareSemver(String(aVal), String(bVal))
					return direction === 'asc' ? cmp : -cmp
				}

				const aNum = Number(aVal)
				const bNum = Number(bVal)
				const isNumeric = !isNaN(aNum) && !isNaN(bNum) && aVal !== '' && bVal !== ''

				if (isNumeric) {
					return direction === 'asc' ? aNum - bNum : bNum - aNum
				} else {
					const aStr = String(aVal).toLowerCase()
					const bStr = String(bVal).toLowerCase()
					return direction === 'asc' ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr)
				}
			}
			return compare
		})

		const filteredRows = computed(() => {
			let filtered: Array<TableRow & { originalIndex: number }> = rows.value.map((row, originalIndex) => ({
				...row,
				originalIndex,
			}))

			// Apply filters
			Object.entries(filterState.value).forEach(([colIndexStr, filter]) => {
				const colIndex = parseInt(colIndexStr)
				const column = columns.value[colIndex]

				if (!column) return

				// Skip if filter has no value (except for dateRange and checkbox which can have different value structures)
				const hasFilterValue =
					filter.value ||
					filter.startValue ||
					filter.endValue ||
					(resolveFilterType(column) === 'checkbox' && filter.value !== undefined)

				if (!hasFilterValue) return

				filtered = filtered.filter(row => {
					const cellValue = row[column.name]
					return applyFilter(cellValue, filter, column)
				})
			})

			// A tree row shows under its parent and is indented as one of its rows, so a match whose parent the
			// filter hides would read as one of the rows above it. Keep every match's ancestors, in table order.
			if (isTreeView.value && filtered.length < rows.value.length) {
				filtered = withAncestors(rows.value, filtered)
			}

			// Apply sorting if active
			const compare = sortCompare.value
			if (compare) {
				filtered = isTreeView.value ? sortTree(filtered, compare) : filtered.toSorted(compare)
			}

			return filtered
		})

		// actions
		const getCellData = (colIndex: number, rowIndex: number): any => table.value[`${colIndex}:${rowIndex}`]
		const setCellData = (colIndex: number, rowIndex: number, value: any) => {
			const index = `${colIndex}:${rowIndex}`
			const col = columns.value[colIndex]

			if (table.value[index] !== value) {
				rowModifications.value[keyAt(rowIndex)] = true
			}

			table.value[index] = value
			// Create a new row object to ensure reactivity
			rows.value[rowIndex] = {
				...rows.value[rowIndex],
				[col.name]: value,
			}
		}

		// A row's identity, read from the field the table declares: never guessed from a field's name.
		const identityOf = (row: TableRow): string | undefined => {
			const field = identityField.value
			const value = field ? row[field] : undefined
			return value === undefined || value === null || value === '' ? undefined : String(value)
		}

		// Drop the state kept for rows that are gone.
		const dropStateOfGoneRows = () => {
			const present = new Set(rowKeys.value)
			const keep = <T>(byKey: Record<string, T>) =>
				Object.fromEntries(Object.entries(byKey).filter(([key]) => present.has(key)))
			rowModifications.value = keep(rowModifications.value)
			rowExpandStates.value = keep(rowExpandStates.value)
		}

		/**
		 * The key each of `newRows` takes from the rows held now: the key of the same row object; failing that, of the
		 * row with its identity; failing that, for a row without an identity, the key of the row held at the same place
		 * when that row had no identity either and no row took its key. A row with an identity not held before, such as a
		 * new row just saved, is matched by place only while `noRowMoved` holds. Any other row gets a new key.
		 */
		const matchKeys = (newRows: TableRow[]): string[] => {
			const held = rows.value.map((row, index) => ({ row: toRaw(row), key: keyAt(index), identity: identityOf(row) }))
			// An identity names the first row held with it; a later row sharing it is matched only as the same object.
			const byIdentity = new Map<string, string>()
			for (const { identity, key } of held) {
				if (identity !== undefined && !byIdentity.has(identity)) byIdentity.set(identity, key)
			}
			const byObject = new Map(held.map(({ row, key }) => [row, key]))
			const taken = new Set<string>()
			const take = (key: string | undefined) =>
				key !== undefined && !taken.has(key) ? (taken.add(key), key) : undefined
			const seen = new Set<string>()
			// The same row object is the surest match, so it is taken first; then identity; and place last, so a row matched
			// by place never takes a key one of the others holds.
			const sameObjects = newRows.map(row => take(byObject.get(toRaw(row))))
			// Of rows sharing an identity, one still in its place is matched before the first one held.
			const sureMatches = newRows.map((row, index) => {
				const identity = identityOf(row)
				const inPlace = identity !== undefined && held[index]?.identity === identity
				return sameObjects[index] ?? (inPlace ? take(held[index].key) : undefined)
			})
			const matched = newRows.map((row, index) => {
				const identity = identityOf(row)
				if (identity === undefined) return sureMatches[index]
				if (seen.has(identity)) {
					console.error(
						`ATable: rows share the identity "${identity}" in "${identityField.value}"; each row's identity must be unique.`
					)
				}
				seen.add(identity)
				return sureMatches[index] ?? take(byIdentity.get(identity))
			})
			const keepsPlaces = noRowMoved(held, matched)
			return matched.map((key, index) => {
				if (key !== undefined) return key
				const heldHere = held[index]
				const bothWithoutIdentity = heldHere?.identity === undefined && identityOf(newRows[index]) === undefined
				return (keepsPlaces || bothWithoutIdentity ? take(heldHere?.key) : undefined) ?? newKey()
			})
		}

		/**
		 * TEMPORARY, not the intended design: a stopgap until a new row has its identity before its first save (#669,
		 * decision record 0002). Until then a row whose identity is new to the table is matched by its place, when as many
		 * rows came back as were held and every row the table knows is in its own place. Two new rows that come back in the
		 * other order are therefore taken for each other. When saved rows were held and none came back, the rows are
		 * another record's, and a row with an identity is not matched by place.
		 */
		const noRowMoved = (held: { key: string; identity?: string }[], matched: (string | undefined)[]) => {
			const anotherRecord =
				held.some(({ identity }) => identity !== undefined) && matched.every(key => key === undefined)
			return (
				!anotherRecord &&
				held.length === matched.length &&
				matched.every((key, index) => key === undefined || key === held[index].key)
			)
		}

		/**
		 * Replace the rows with the ones the app hands in, each keeping the state of the row it matches.
		 * @param newRows - The rows the table holds from now on
		 */
		const updateRows = (newRows: TableRow[]) => {
			const pickerKey = modal.value.rowIndex === undefined ? undefined : keyAt(modal.value.rowIndex)
			rowKeys.value = matchKeys(newRows)
			rows.value = newRows
			dropStateOfGoneRows()
			if (pickerKey !== undefined) {
				const pickerRow = rowKeys.value.indexOf(pickerKey)
				if (pickerRow < 0) modal.value.visible = false
				else modal.value.rowIndex = pickerRow
			}
		}

		const setCellText = (colIndex: number, rowIndex: number, value: string) => {
			const index = `${colIndex}:${rowIndex}`

			if (table.value[index] !== value) {
				rowModifications.value[keyAt(rowIndex)] = true
				updates.value[index] = value
			}
		}

		const getHeaderCellStyle = (column: TableColumn): CSSProperties => {
			const isLastCol = columns.value.indexOf(column) === columns.value.length - 1

			// if the table is full width, the last column should not be resizable;
			// ref: https://github.com/agritheory/stonecrop/pull/196#issuecomment-2503762641

			const isResizable = config.value.fullWidth ? column.resizable && !isLastCol : column.resizable

			return {
				width: column.width || '40ch',
				textAlign: column.align || 'center',
				...(isResizable && {
					resize: 'horizontal',
					overflow: 'hidden',
					whiteSpace: 'nowrap',
				}),
			}
		}

		const resizeColumn = (colIndex: number, newWidth: number) => {
			if (colIndex < 0 || colIndex >= columns.value.length) return

			const minWidth = 40
			const finalWidth = Math.max(newWidth, minWidth)

			columns.value[colIndex] = {
				...columns.value[colIndex],
				width: `${finalWidth}px`,
			}
		}

		const isRowGantt = (rowIndex: number) => {
			const row = rows.value[rowIndex]
			return isGanttView.value && row.gantt !== undefined
		}

		const isRowVisible = (rowIndex: number) => {
			return !isTreeView.value || display.value[rowIndex].isRoot || display.value[rowIndex].open
		}

		const getRowExpandSymbol = (rowIndex: number) => {
			if (!isTreeView.value && config.value.view !== 'list-expansion') {
				return ''
			}

			// Only a row with rows under it has anything to open or close: a top-level row with none gets no arrow (#624).
			if (isTreeView.value && display.value[rowIndex].isParent) {
				return display.value[rowIndex].childrenOpen ? '▼' : '►'
			}

			if (config.value.view === 'list-expansion') {
				return display.value[rowIndex].expanded ? '▼' : '►'
			}

			return ''
		}

		const toggleRowExpand = (rowIndex: number) => {
			if (isTreeView.value) {
				// A row with nothing under it shows no arrow, and clicking its cell opens and closes nothing.
				if (!display.value[rowIndex]?.isParent) return

				const currentState = rowExpandStates.value[keyAt(rowIndex)] || {}
				const currentChildrenOpen = currentState.childrenOpen ?? display.value[rowIndex].childrenOpen
				const newChildrenOpen = !currentChildrenOpen

				rowExpandStates.value[keyAt(rowIndex)] = {
					...currentState,
					childrenOpen: newChildrenOpen,
				}

				// If we're closing, recursively close all descendant nodes
				if (!newChildrenOpen) {
					closeDescendants(rowIndex)
				}
			} else if (config.value.view === 'list-expansion') {
				const currentState = rowExpandStates.value[keyAt(rowIndex)] || {}
				const currentExpanded = currentState.expanded ?? display.value[rowIndex].expanded
				rowExpandStates.value[keyAt(rowIndex)] = {
					...currentState,
					expanded: !currentExpanded,
				}
			}
		}

		const closeDescendants = (parentRowIndex: number) => {
			for (let index = 0; index < rows.value.length; index++) {
				if (display.value[index].parent === parentRowIndex) {
					const childState = rowExpandStates.value[keyAt(index)] || {}
					rowExpandStates.value[keyAt(index)] = {
						...childState,
						childrenOpen: false,
					}
					// Recursively close this child's descendants
					closeDescendants(index)
				}
			}
		}

		const getCellDisplayValue = (colIndex: number, rowIndex: number) => {
			const cellData = getCellData(colIndex, rowIndex)
			return getFormattedValue(colIndex, rowIndex, cellData)
		}

		const getFormattedValue = (colIndex: number, rowIndex: number, value: any) => {
			const column = columns.value[colIndex]
			const row = rows.value[rowIndex]
			const format = column.format

			if (!format) {
				// Default cell formatting comes from the component's category; anything without an
				// opinion (including an unknown component) renders the raw value.
				const category = componentCategory(column.component)
				if (category === 'boolean') return value ? '✓' : '✗'
				if (category === 'date') {
					return value != null ? (fromISODate(String(value))?.toLocaleString() ?? 'Invalid Date') : value
				}
				if (category === 'datetime') return value != null ? new Date(String(value)).toLocaleString() : value
				if (category === 'time') {
					if (value == null || value === '') return value
					const time = parseTimeOfDay(String(value))
					return time ? formatTimeOfDay(time) : 'Invalid Time'
				}
				if (category === 'quantity') return formatQuantity(value)
				if (category === 'currency') return formatCurrency(value)
				if (category === 'richtext') return formatRichText(value)
				return value
			}

			if (typeof format === 'function') {
				return format(value, { table: table.value, row, column })
			} else if (typeof format === 'string') {
				// parse format function from string. The alias keeps the declaration on one line so the
				// disable directive below stays attached to the Function call it covers.
				type DeserializedFormat = (value: any, context?: CellContext) => string | BadgeDescriptor
				// oxlint-disable-next-line @typescript-eslint/no-implied-eval
				const formatFn: DeserializedFormat = Function(`"use strict";return (${format})`)()
				return formatFn(value, { table: table.value, row, column })
			}

			return value
		}

		const closeModal = (event: MouseEvent) => {
			if (!(event.target instanceof Node)) {
				// if the target is not a node, it's probably a custom click event to Document or Window
				// err on the side of closing the modal in that case
				if (modal.value.visible) modal.value.visible = false
			} else if (!modal.value.parent?.contains(event.target)) {
				if (modal.value.visible) modal.value.visible = false
			}
		}

		/** Opens a cell-anchored overlay in {@link ACellShell} (positioned like legacy {@link ATableModal}). */
		const openCellShell = (
			colIndex: number,
			rowIndex: number,
			cell: HTMLTableCellElement,
			bounds: CellShellBounds,
			component: string,
			componentProps: Record<string, unknown> = {}
		) => {
			const parent = cell.closest('.atable-container')
			modal.value = {
				visible: true,
				colIndex,
				rowIndex,
				cell,
				parent: parent instanceof HTMLElement ? parent : undefined,
				left: bounds.left,
				bottom: bounds.bottom,
				width: bounds.width,
				height: bounds.height,
				component,
				componentProps,
			}
		}

		const closeCellShell = () => {
			if (modal.value.visible) modal.value.visible = false
		}

		const openTuplePicker = (
			colIndex: number,
			rowIndex: number,
			cell: HTMLTableCellElement,
			bounds: CellShellBounds
		) => {
			openCellShell(
				colIndex,
				rowIndex,
				cell,
				bounds,
				tableTuplePickerModalComponent(columns.value[colIndex]?.component)
			)
		}

		const closeTuplePicker = () => {
			if (isTableTuplePickerModal(modal.value)) closeCellShell()
		}

		const closeOverlays = (event: MouseEvent) => {
			closeModal(event)
		}

		const updateGanttBar = (event: GanttDragEvent) => {
			// update the local gantt bar cache
			const ganttBar = rows.value[event.rowIndex]?.gantt
			if (ganttBar) {
				if (event.type === 'resize') {
					if (event.edge === 'start') {
						ganttBar.startIndex = event.newStart
						ganttBar.endIndex = event.end
						ganttBar.colspan = ganttBar.endIndex - ganttBar.startIndex
					} else if (event.edge === 'end') {
						ganttBar.startIndex = event.start
						ganttBar.endIndex = event.newEnd
						ganttBar.colspan = ganttBar.endIndex - ganttBar.startIndex
					}
				} else if (event.type === 'bar') {
					ganttBar.startIndex = event.newStart
					ganttBar.endIndex = event.newEnd
					ganttBar.colspan = ganttBar.endIndex - ganttBar.startIndex
				}
			}
		}

		const registerGanttBar = (barInfo: GanttBarInfo) => {
			const existingIndex = ganttBars.value.findIndex(bar => bar.id === barInfo.id)
			if (existingIndex >= 0) {
				// @ts-expect-error TODO: for some reason, the IDE is expecting an unref'd value
				ganttBars.value[existingIndex] = barInfo
			} else {
				// @ts-expect-error TODO: for some reason, the IDE is expecting an unref'd value
				ganttBars.value.push(barInfo)
			}
		}

		const unregisterGanttBar = (barId: string) => {
			const index = ganttBars.value.findIndex(bar => bar.id === barId)
			if (index >= 0) {
				ganttBars.value.splice(index, 1)
			}
		}

		const registerConnectionHandle = (handleInfo: ConnectionHandle) => {
			const existingIndex = connectionHandles.value.findIndex(handle => handle.id === handleInfo.id)
			if (existingIndex >= 0) {
				// @ts-expect-error TODO: for some reason, the IDE is expecting an unref'd value
				connectionHandles.value[existingIndex] = handleInfo
			} else {
				// @ts-expect-error TODO: for some reason, the IDE is expecting an unref'd value
				connectionHandles.value.push(handleInfo)
			}
		}

		const unregisterConnectionHandle = (handleId: string) => {
			const index = connectionHandles.value.findIndex(handle => handle.id === handleId)
			if (index >= 0) {
				connectionHandles.value.splice(index, 1)
			}
		}

		const createConnection = (
			fromHandleId: string,
			toHandleId: string,
			options?: { style?: ConnectionPath['style']; label?: string }
		) => {
			const fromHandle = connectionHandles.value.find(h => h.id === fromHandleId)
			const toHandle = connectionHandles.value.find(h => h.id === toHandleId)

			if (!fromHandle || !toHandle) {
				console.warn('Cannot create connection: handle not found')
				return null
			}

			const connection: ConnectionPath = {
				id: connectionPathId(fromHandleId, toHandleId),
				from: {
					barId: fromHandle.barId,
					side: fromHandle.side,
				},
				to: {
					barId: toHandle.barId,
					side: toHandle.side,
				},
				style: options?.style,
				label: options?.label,
			}

			connectionPaths.value.push(connection)
			return connection
		}

		const deleteConnection = (connectionId: string) => {
			const index = connectionPaths.value.findIndex(conn => conn.id === connectionId)
			if (index >= 0) {
				connectionPaths.value.splice(index, 1)
				return true
			}
			return false
		}

		const getConnectionsForBar = (barId: string) => {
			return connectionPaths.value.filter(conn => conn.from.barId === barId || conn.to.barId === barId)
		}

		const getHandlesForBar = (barId: string) => {
			return connectionHandles.value.filter(handle => handle.barId === barId)
		}

		const sortByColumn = (colIndex: number) => {
			const column = columns.value[colIndex]
			if (column.sortable === false) return

			// A header click cycles ascending → descending → unsorted, so the rows can return to the
			// order they came in (e.g. the order an order's lines were entered in).
			if (sortState.value.column === colIndex && sortState.value.direction === 'desc') {
				sortState.value.column = null
				sortState.value.direction = null
				return
			}

			const newDirection: 'asc' | 'desc' =
				sortState.value.column === colIndex && sortState.value.direction === 'asc' ? 'desc' : 'asc'

			sortState.value.column = colIndex
			sortState.value.direction = newDirection

			// Note: The actual sorting is now handled in the filteredRows computed property
			// This ensures that sorting works on filtered data without modifying the original rows
		}

		const setFilter = (colIndex: number, filter: FilterState) => {
			if (!filter.value && !filter.startValue && !filter.endValue) {
				// Remove filter if empty
				delete filterState.value[colIndex]
			} else {
				filterState.value[colIndex] = filter
			}
		}

		const clearFilter = (colIndex: number) => {
			delete filterState.value[colIndex]
		}

		// Row action methods

		/**
		 * Renumber what points at rows by their places after rows were added, removed or moved: tree
		 * rows' `parent`, the open picker's row (the picker closes if its row is removed) and the bars a
		 * Gantt arrow joins, and move each row's key with it, giving a new row a key. Without it, a row
		 * added above a tree's later rows leaves them naming the row before their parent as theirs, and an
		 * arrow joins the bars of whichever rows took its rows' places.
		 *
		 * Only a tree table's `parent` names a row: in any other view it is the app's own data, and is
		 * left as it is. A row whose parent was removed moves up to that parent's own parent, and every
		 * row under a removed row shifts left by the indent between the removed row and its child, so a
		 * tree indented 2 per level stays 2 per level.
		 * Rows are replaced rather than changed in place, as they are the host's own objects.
		 * @param newIndexOf - A row's index before the change to its index after, or undefined for a
		 * removed row
		 * @param before - The rows before the change; used to lift the children of a removed row
		 */
		const reindexRows = (newIndexOf: (oldIndex: number) => number | undefined, before: TableRow[] = []) => {
			const oldParentOf = (oldIndex: number) => {
				const parent = before[oldIndex]?.parent
				return typeof parent === 'number' ? parent : undefined
			}

			// The nearest ancestor that is still there, by its index after the change.
			const keptAncestor = (oldIndex: number) => {
				let ancestor: number | undefined = oldIndex
				const seen = new Set<number>()
				while (ancestor !== undefined && newIndexOf(ancestor) === undefined && !seen.has(ancestor)) {
					seen.add(ancestor)
					ancestor = oldParentOf(ancestor)
				}
				return ancestor === undefined ? undefined : newIndexOf(ancestor)
			}

			// How far a removed row's subtree shifts left: the indent between it and its child. A row
			// without `indent` is drawn at 0, so it counts as 0 here too.
			const indentGap = (removed: number) => {
				const child = before.findIndex((_, oldIndex) => oldParentOf(oldIndex) === removed)
				return child < 0 ? 0 : (before[child].indent || 0) - (before[removed]?.indent || 0)
			}

			// How far a row shifts left: the gaps of all its removed ancestors, from its parent up, so a
			// grandchild of a removed row stays one level below its parent.
			const lostIndent = (oldParent: number) => {
				let lost = 0
				const seen = new Set<number>()
				for (let ancestor: number | undefined = oldParent; ancestor !== undefined && !seen.has(ancestor);) {
					seen.add(ancestor)
					if (newIndexOf(ancestor) === undefined) lost += indentGap(ancestor)
					ancestor = oldParentOf(ancestor)
				}
				return lost
			}

			if (isTreeView.value)
				rows.value.forEach((row, index) => {
					if (typeof row.parent !== 'number') return
					const kept = keptAncestor(row.parent)
					// In a parent cycle, the walk can end at the row itself, which would make it its own parent.
					const parent = kept === index ? undefined : kept
					const lost = lostIndent(row.parent)
					if (parent === row.parent && lost === 0) return
					const renumbered: TableRow = { ...row, parent }
					if (parent === undefined) delete renumbered.parent
					if (lost && row.indent) renumbered.indent = Math.max(0, row.indent - lost)
					rows.value[index] = renumbered
				})

			// Each row's key moves with it, and a new row gets one; the state kept by key needs nothing more.
			const movedKeys: (string | undefined)[] = Array.from({ length: rows.value.length })
			rowKeys.value.forEach((key, oldIndex) => {
				const newIndex = newIndexOf(oldIndex)
				if (newIndex !== undefined) movedKeys[newIndex] = key
			})
			// A row written straight into `rows` before the action can leave `movedKeys` longer than the rows.
			rowKeys.value = movedKeys.slice(0, rows.value.length).map(key => key ?? newKey())
			dropStateOfGoneRows()
			if (modal.value.rowIndex !== undefined) {
				const pickerRow = newIndexOf(modal.value.rowIndex)
				if (pickerRow === undefined) modal.value.visible = false
				else modal.value.rowIndex = pickerRow
			}

			// An arrow names its bars by id, and a bar's id carries its row's index. An arrow to a removed row's bar goes
			// with the row, rather than join the bar of the row that takes its place.
			const renumberBar = (barId: string) => {
				const bar = parseGanttBarId(barId)
				if (!bar) return barId
				const rowIndex = newIndexOf(bar.rowIndex)
				return rowIndex === undefined ? undefined : ganttBarId(rowIndex, bar.colIndex)
			}
			connectionPaths.value = connectionPaths.value.flatMap(connection => {
				const fromBarId = renumberBar(connection.from.barId)
				const toBarId = renumberBar(connection.to.barId)
				if (fromBarId === undefined || toBarId === undefined) return []
				if (fromBarId === connection.from.barId && toBarId === connection.to.barId) return [connection]
				const from = { ...connection.from, barId: fromBarId }
				const to = { ...connection.to, barId: toBarId }
				const connectionId = connectionPathId(ganttHandleId(fromBarId, from.side), ganttHandleId(toBarId, to.side))
				return [{ ...connection, id: connectionId, from, to }]
			})
		}

		/**
		 * Renumber after one row was put in at `index`, pushing the rows from there down by one. The
		 * new row's own parent, like every other row's, names a row by its index before the insert.
		 */
		const reindexAfterInsert = (index: number) => reindexRows(oldIndex => (oldIndex >= index ? oldIndex + 1 : oldIndex))

		/**
		 * Add a new row to the table.
		 *
		 * On a tree table, rows after the new one keep their parents. The new row has the parent
		 * `rowData` gives it, if any, by that row's index before the insert.
		 * @param rowData - Optional partial row data to initialize the new row with
		 * @param position - Where to insert the row: 'start', 'end', or a specific index
		 * @returns The index of the newly added row
		 */
		const addRow = (rowData?: Partial<TableRow>, position: 'start' | 'end' | number = 'end'): number => {
			// Only what the caller gives: a column nobody filled in has no value, so a save leaves it to the database's
			// default. Never seed `''`, which an insert stores over that default and a date cell shows as "Invalid Date".
			const newRow: TableRow = { ...rowData }

			let insertIndex: number
			if (position === 'start') {
				insertIndex = 0
			} else if (position === 'end') {
				insertIndex = rows.value.length
			} else {
				insertIndex = Math.max(0, Math.min(position, rows.value.length))
			}
			rows.value.splice(insertIndex, 0, newRow)
			reindexAfterInsert(insertIndex)

			return insertIndex
		}

		/**
		 * Delete a row from the table.
		 *
		 * On a tree table, the deleted row's children move up to its own parent.
		 * @param rowIndex - The index of the row to delete
		 * @returns The deleted row, or null if the index was invalid
		 */
		const deleteRow = (rowIndex: number): TableRow | null => {
			if (rowIndex < 0 || rowIndex >= rows.value.length) {
				return null
			}

			const before = [...rows.value]
			const [deletedRow] = rows.value.splice(rowIndex, 1)
			reindexRows(
				oldIndex => (oldIndex === rowIndex ? undefined : oldIndex > rowIndex ? oldIndex - 1 : oldIndex),
				before
			)

			return deletedRow
		}

		// The index just past a tree row and every row under it, where the row's own group goes on.
		const afterRowsUnder = (rowIndex: number) => {
			const isUnder = (index: number) => {
				const seen = new Set<number>()
				for (let parent = rows.value[index].parent; typeof parent === 'number' && !seen.has(parent);) {
					if (parent === rowIndex) return true
					seen.add(parent)
					parent = rows.value[parent]?.parent
				}
				return false
			}
			let last = rowIndex
			rows.value.forEach((_, index) => {
				if (index > last && isUnder(index)) last = index
			})
			return last + 1
		}

		// A new child's indent, kept in step with the tree as Delete keeps it: the indent of the row's first child, or
		// the row's own indent plus the step between it and its parent. A child of a top-level row with no children
		// gets none, as nothing gives the step.
		const childIndent = (rowIndex: number): number | undefined => {
			const row = rows.value[rowIndex]
			const firstChild = rows.value.find(candidate => candidate.parent === rowIndex)
			if (firstChild) return firstChild.indent
			const parent = typeof row.parent === 'number' ? rows.value[row.parent] : undefined
			if (!parent || (row.indent === undefined && parent.indent === undefined)) return undefined
			return Math.max(0, 2 * (row.indent || 0) - (parent.indent || 0))
		}

		// A tree action called on another table adds nothing, and says so in the console.
		const offTree = (action: string) => {
			if (isTreeView.value) return false
			console.error(`ATable: ${action} is for tree tables; this table added nothing.`)
			return true
		}

		/**
		 * Add a row as a tree row's last child, after every row under it, and expand the row so the new one shows.
		 * Its indent follows the tree's: its siblings', or the row's own plus the step between the row and its parent;
		 * a first child of a top-level row gets none.
		 * @param rowIndex - The index of the row to add a child to
		 * @param rowData - Optional partial row data to initialize the new row with; it wins over the parent and indent
		 * @returns The index of the new row, or -1 if the index was invalid or the table isn't a tree (with a console
		 * error)
		 */
		const addChildRow = (rowIndex: number, rowData?: Partial<TableRow>): number => {
			if (offTree('addChildRow') || rowIndex < 0 || rowIndex >= rows.value.length) return -1
			const indent = childIndent(rowIndex)
			const newIndex = addRow(
				{ parent: rowIndex, ...(indent === undefined ? {} : { indent }), ...rowData },
				afterRowsUnder(rowIndex)
			)
			rowExpandStates.value[keyAt(rowIndex)] = { ...rowExpandStates.value[keyAt(rowIndex)], childrenOpen: true }
			return newIndex
		}

		/**
		 * Add a row in a tree row's own group, after the row and every row under it, with the row's indent.
		 * @param rowIndex - The index of the row to add a sibling to
		 * @param rowData - Optional partial row data to initialize the new row with; it wins over the parent and indent
		 * @returns The index of the new row, or -1 if the index was invalid or the table isn't a tree (with a console
		 * error)
		 */
		const addSiblingRow = (rowIndex: number, rowData?: Partial<TableRow>): number => {
			if (offTree('addSiblingRow') || rowIndex < 0 || rowIndex >= rows.value.length) return -1
			const { parent, indent } = rows.value[rowIndex]
			return addRow(
				{
					...(typeof parent === 'number' ? { parent } : {}),
					...(indent === undefined ? {} : { indent }),
					...rowData,
				},
				afterRowsUnder(rowIndex)
			)
		}

		/**
		 * Duplicate a row in the table.
		 *
		 * The copy goes under the same parent, right after the original, or on a tree table after the original and
		 * every row under it; the original's children stay with it.
		 * @param rowIndex - The index of the row to duplicate
		 * @returns The index of the new duplicated row, or -1 if the index was invalid
		 */
		const duplicateRow = (rowIndex: number): number => {
			if (rowIndex < 0 || rowIndex >= rows.value.length) {
				return -1
			}

			// Deep clone the row data. The copy is a new row, so it takes no identity.
			const originalRow = rows.value[rowIndex]
			const duplicatedRow: TableRow = JSON.parse(JSON.stringify(originalRow))
			if (identityField.value) delete duplicatedRow[identityField.value]

			const newIndex = isTreeView.value ? afterRowsUnder(rowIndex) : rowIndex + 1
			rows.value.splice(newIndex, 0, duplicatedRow)
			reindexAfterInsert(newIndex)

			return newIndex
		}

		/**
		 * Insert a new row above the specified row.
		 * @param rowIndex - The index of the row to insert above
		 * @param rowData - Optional partial row data to initialize the new row with
		 * @returns The index of the newly inserted row
		 */
		const insertRowAbove = (rowIndex: number, rowData?: Partial<TableRow>): number => {
			const insertIndex = Math.max(0, rowIndex)
			return addRow(rowData, insertIndex)
		}

		/**
		 * Insert a new row below the specified row.
		 * @param rowIndex - The index of the row to insert below
		 * @param rowData - Optional partial row data to initialize the new row with
		 * @returns The index of the newly inserted row
		 */
		const insertRowBelow = (rowIndex: number, rowData?: Partial<TableRow>): number => {
			const insertIndex = Math.min(rowIndex + 1, rows.value.length)
			return addRow(rowData, insertIndex)
		}

		/**
		 * Move a row from one position to another.
		 *
		 * On a tree table, every row keeps its parent, the moved row included.
		 * @param fromIndex - The current index of the row to move
		 * @param toIndex - The target index to move the row to
		 * @returns true if the move was successful, false otherwise
		 */
		const moveRow = (fromIndex: number, toIndex: number): boolean => {
			// Validate indices
			if (
				fromIndex < 0 ||
				fromIndex >= rows.value.length ||
				toIndex < 0 ||
				toIndex >= rows.value.length ||
				fromIndex === toIndex
			) {
				return false
			}

			const [movedRow] = rows.value.splice(fromIndex, 1)
			rows.value.splice(toIndex, 0, movedRow)

			reindexRows(oldIndex => {
				if (oldIndex === fromIndex) return toIndex
				// Moving down: rows between shift up. Moving up: rows between shift down.
				if (fromIndex < toIndex && oldIndex > fromIndex && oldIndex <= toIndex) return oldIndex - 1
				if (fromIndex > toIndex && oldIndex >= toIndex && oldIndex < fromIndex) return oldIndex + 1
				return oldIndex
			})

			return true
		}

		/**
		 * Make the order a sort shows the rows' own order, and clear the sort.
		 *
		 * A row action that places a row (insert, add, move) has to work in the order the rows are
		 * shown, and a sort would carry the row straight off to wherever it sorts. So the shown
		 * order is kept and the sort lifted: the rows stay where they are on screen. On a list, rows a
		 * filter hides keep their places and the shown rows are reordered among the places they hold; on a
		 * tree, the hidden rows are ordered with the rest, so each stays under its parent.
		 *
		 * What points at rows by their places follows them: a tree row's `parent`, and the bars a
		 * Gantt arrow joins, whose ids carry their row's index.
		 * @param rowIndex - A row's index before the reorder
		 * @returns That row's index after it (the same index when no sort is active)
		 */
		const applySortOrder = (rowIndex: number): number => {
			if (sortState.value.column === null || !sortState.value.direction) return rowIndex

			// On a tree, every row is ordered the way the sort orders the tree, the rows a filter hides too: each
			// under its parent, siblings sorted. Reordering only the shown rows among their places would leave a
			// hidden row where it was while the rows around it move, so it would read as another parent's row.
			const compare = sortCompare.value
			const shownOrder =
				isTreeView.value && compare
					? sortTree(
							rows.value.map((row, originalIndex) => ({ ...row, originalIndex })),
							compare
						).map(row => row.originalIndex)
					: filteredRows.value.map(row => row.originalIndex)
			const slots = shownOrder.toSorted((a, b) => a - b)
			// newIndexOf[old] = new: the nth shown row takes the nth of the places the shown rows hold.
			const newIndexOf = rows.value.map((_, i) => i)
			shownOrder.forEach((oldIndex, n) => (newIndexOf[oldIndex] = slots[n]))

			const reordered: TableRow[] = [...rows.value]
			newIndexOf.forEach((newIndex, oldIndex) => (reordered[newIndex] = rows.value[oldIndex]))

			rows.value = reordered
			reindexRows(oldIndex => newIndexOf[oldIndex] ?? oldIndex)
			sortState.value = { column: null, direction: null }

			return newIndexOf[rowIndex] ?? rowIndex
		}

		/**
		 * The index of the row shown next to a row, above (`-1`) or below (`1`) it, after any filter
		 * and sort; `-1` when the row is shown first (or last) or isn't shown.
		 */
		const shownNeighbour = (rowIndex: number, step: -1 | 1): number => {
			const shown = filteredRows.value
			const position = shown.findIndex(row => row.originalIndex === rowIndex)
			if (position < 0) return -1
			return shown[position + step]?.originalIndex ?? -1
		}

		return {
			// state
			columns,
			config,
			connectionHandles,
			connectionPaths,
			display,
			filterState,
			ganttBars,
			identityField,
			modal,
			rowKeys,
			rows,
			sortState,
			table,
			updates,

			// getters
			columnCount,
			hasRowActions,
			filteredRows,
			hasPinnedColumns,
			isGanttView,
			isTreeView,
			isDependencyGraphEnabled,
			numberedRowWidth,
			zeroColumn,

			// resolver
			linkResolver,

			// actions
			addChildRow,
			addRow,
			addSiblingRow,
			applySortOrder,
			clearFilter,
			closeModal,
			closeCellShell,
			closeOverlays,
			createConnection,
			deleteConnection,
			deleteRow,
			duplicateRow,
			getCellData,
			getCellDisplayValue,
			getConnectionsForBar,
			getFormattedValue,
			getHandlesForBar,
			getHeaderCellStyle,
			getRowExpandSymbol,
			insertRowAbove,
			insertRowBelow,
			isRowGantt,
			openCellShell,
			openTuplePicker,
			closeTuplePicker,
			isRowVisible,
			moveRow,
			registerConnectionHandle,
			registerGanttBar,
			resizeColumn,
			setCellData,
			setCellText,
			setFilter,
			shownNeighbour,
			sortByColumn,
			toggleRowExpand,
			unregisterConnectionHandle,
			unregisterGanttBar,
			updateGanttBar,
			updateRows,
		}
	})

	return createStore()
}
