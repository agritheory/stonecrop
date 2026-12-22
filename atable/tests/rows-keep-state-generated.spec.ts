import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { createTableStore } from '../src/stores/table'
import type { TableRow } from '../src/types'

type Store = ReturnType<typeof createTableStore>
type Fate = 'kept' | 'saved' | 'dropped'
type Arrival = 'none' | 'top' | 'end'
type Order = 'held' | 'answer first' | 'reversed'
type Delivery = 'copies' | 'same objects'
type Case = { fates: Fate[]; arrival: Arrival; blank: boolean; order: Order; delivery: Delivery; stateOn: number }

const columns = [
	{ name: 'who', label: 'Who' },
	{ name: 'note', label: 'Note' },
]
const savedRows: TableRow[] = [
	{ id: '1', who: 'S1' },
	{ id: '2', who: 'S2' },
]

const fateLists = (length: number): Fate[][] =>
	length === 0
		? [[]]
		: fateLists(length - 1).flatMap(rest => (['kept', 'saved', 'dropped'] as Fate[]).map(fate => [fate].concat(rest)))

const cases: Case[] = []
for (let unsaved = 0; unsaved <= 3; unsaved++) {
	for (const fates of fateLists(unsaved)) {
		for (const arrival of ['none', 'top', 'end'] as Arrival[]) {
			for (const blank of [false, true]) {
				for (const order of ['held', 'answer first', 'reversed'] as Order[]) {
					for (const delivery of ['copies', 'same objects'] as Delivery[]) {
						cases.push({ fates, arrival, blank, order, delivery, stateOn: cases.length % (savedRows.length + unsaved) })
					}
				}
			}
		}
	}
}

const describeCase = (handBack: TableRow[], held: TableRow[]) =>
	`held [${held.map(row => row.who).join(', ')}], handed back [${handBack.map(row => `${row.who}${row.id ? `#${row.id}` : ''}`).join(', ')}]`

/** The rows held: two saved rows, then the case's unsaved rows, added through the table as a user adds them. */
const holdRows = (unsaved: number) => {
	const store = createTableStore({
		columns,
		rows: savedRows.map(row => ({ ...row })),
		config: { view: 'list-expansion' },
		identityField: 'id',
	})
	for (let index = 1; index <= unsaved; index++) store.addRow({ who: `U${index}` }, 'end')
	return store
}

/** The rows an app hands back for the case, built from the rows the table holds. */
const handBackFor = (store: Store, testCase: Case): TableRow[] => {
	const unsavedFate = new Map(store.rows.slice(savedRows.length).map((row, index) => [row, testCase.fates[index]]))
	const back: TableRow[] = []
	for (const row of store.rows) {
		const fate = unsavedFate.get(row) ?? 'kept'
		if (fate === 'dropped') continue
		if (fate === 'saved') back.push({ ...row, id: `9${row.who}` })
		else back.push(testCase.delivery === 'same objects' ? row : { ...row })
	}
	if (testCase.arrival === 'top') back.unshift({ id: '30', who: 'X' })
	if (testCase.arrival === 'end') back.push({ id: '30', who: 'X' })
	if (testCase.blank) back.push({ who: 'B' })
	if (testCase.order === 'answer first') return [...back.filter(row => row.id), ...back.filter(row => !row.id)]
	if (testCase.order === 'reversed') return back.toReversed()
	return back
}

// Guards "never worse than matching every row by position", not "never on another row": where position matching puts a
// row's state on another row, this test lets it.
describe('in every generated hand-back, rows with an identity keep their state, and other state moves only where position matching moves it', () => {
	beforeEach(() => {
		setActivePinia(createPinia())
		vi.spyOn(console, 'error').mockImplementation(() => {})
	})

	it(`holds for all ${cases.length} cases`, () => {
		const broken: string[] = []
		for (const testCase of cases) {
			setActivePinia(createPinia())
			const store = holdRows(testCase.fates.length)
			const held = store.rows.map((row: TableRow, index: number) => ({
				row,
				key: store.rowKeys[index],
				id: row.id as string | undefined,
				who: row.who as string,
			}))
			const target = held[testCase.stateOn]
			store.toggleRowExpand(testCase.stateOn)
			store.modal.visible = true
			store.modal.rowIndex = testCase.stateOn
			store.modal.colIndex = 1

			const handBack = handBackFor(store, testCase)
			const label = describeCase(
				handBack,
				held.map(entry => entry.row)
			)
			store.updateRows(handBack)
			const keys: string[] = handBack.map((_, index) => store.rowKeys[index])
			const breaks = (message: string) => broken.push(`${label}: ${message}`)

			if (new Set(keys).size !== keys.length) breaks('two rows share a key')
			// Each row's state is the state of the held row whose key it takes; `who` says which row the user sees it as.
			handBack.forEach((row, index) => {
				const from = held.find(entry => entry.key === keys[index])
				if (!from) return
				if (from.who === row.who) return
				// Another row's state: only where matching by position puts it too, and never a saved row's state.
				const wherePositionPutsIt =
					from.id === undefined &&
					held.indexOf(from) === index &&
					(row.id === undefined || handBack.length === held.length)
				if (!wherePositionPutsIt) breaks(`${row.who} took the state of ${from.who}`)
			})
			for (const entry of held) {
				const back = handBack.findIndex(row => (entry.id !== undefined ? row.id === entry.id : row === entry.row))
				if (back >= 0 && keys[back] !== entry.key) breaks(`${entry.who} lost its state`)
				// An unsaved row back in its place keeps its state, as a copy too.
				const place = held.indexOf(entry)
				const backInPlace = handBack[place]?.who === entry.who && handBack[place].id === undefined
				if (entry.id === undefined && backInPlace && keys[place] !== entry.key)
					breaks(`${entry.who} lost its state in place`)
			}

			// What the user sees follows the key: the open panel and the picker are on the row holding the target's key, or closed.
			const targetAt = keys.indexOf(target.key)
			const panels = handBack.filter((_, index) => store.display[index]?.expanded).map(row => row.who)
			const panelShouldBeOn = targetAt < 0 ? [] : [handBack[targetAt].who]
			if (panels.join() !== panelShouldBeOn.join())
				breaks(`the panel opened on ${target.who} shows on [${panels.join(', ')}]`)
			const pickerOn = store.modal.visible ? store.modal.rowIndex : undefined
			if (pickerOn !== (targetAt < 0 ? undefined : targetAt))
				breaks(`the picker opened on ${target.who} is at ${pickerOn}`)
		}
		expect(broken).toEqual([])
	})
})
