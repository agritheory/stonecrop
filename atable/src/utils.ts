import type { RowActionsConfig, RowActionType, TableConfig, TreeGanttTableConfig, TreeTableConfig } from './types'

/** Whether a table's config draws a tree, with or without Gantt bars. @internal */
export const isTreeConfig = (config: TableConfig): config is TreeTableConfig | TreeGanttTableConfig =>
	config.view === 'tree' || config.view === 'tree-gantt'

export const isHtmlString = (htmlString: string) => {
	const $document = new DOMParser().parseFromString(htmlString, 'text/html')
	return Array.from($document.body.childNodes).some(node => node.nodeType === 1)
}

export {
	formatCurrencyCell as formatCurrency,
	formatQuantityCell as formatQuantity,
	formatRichTextCell as formatRichText,
} from '@stonecrop/utilities'

export const generateHash = (length = 8) => {
	return Array.from({ length }, () => Math.floor(Math.random() * 16).toString(16)).join('')
}

/** Every row action, in the order a row's actions are shown. @internal */
export const rowActionTypes: RowActionType[] = [
	'open',
	'moveUp',
	'moveDown',
	'duplicate',
	'addChild',
	'addSibling',
	'insertAbove',
	'insertBelow',
	'add',
	'delete',
	'move',
]

const treeRowActions = new Set<RowActionType>(['addChild', 'addSibling'])
const listRowActions = new Set<RowActionType>(['add', 'insertAbove', 'insertBelow', 'moveUp', 'moveDown'])

// A tree table offers Add Child and Add Sibling in place of Add, Insert Above, Insert Below, Move Up and Move Down,
// and no other table offers them.
const notOfferedBy = (config: TableConfig) => (isTreeConfig(config) ? listRowActions : treeRowActions)

/**
 * The row actions a table's config chooses that its view offers, in the order they are shown.
 * @internal
 */
export const offeredRowActions = (config: TableConfig): RowActionType[] =>
	chosenRowActions(config.rowActions).filter(type => !notOfferedBy(config).has(type))

/**
 * The row actions a table's config chooses that its view doesn't offer, for a console error naming them.
 * @internal
 */
export const rowActionsTheViewLacks = (config: TableConfig): RowActionType[] =>
	config.rowActions?.enabled ? chosenRowActions(config.rowActions).filter(type => notOfferedBy(config).has(type)) : []

/**
 * The row actions a table's config chooses, in the order they are shown: each one set to `true`, or to options
 * that don't turn it off. Only the actions listed are offered, so a config that lists none offers none.
 * @internal
 */
export const chosenRowActions = (config?: RowActionsConfig): RowActionType[] =>
	rowActionTypes.filter(type => {
		const action = config?.actions?.[type]
		if (action === undefined || action === null || action === false) return false
		return typeof action !== 'object' || action.enabled !== false
	})
