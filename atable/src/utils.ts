import type { RowActionsConfig, RowActionType } from './types'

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
	'insertAbove',
	'insertBelow',
	'add',
	'delete',
	'move',
]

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
